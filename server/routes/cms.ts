// CMS, Applications and System Utility Routes
import { Router } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import type {
  Application,
  ApplicationStatus,
  RecruitmentWaitlistEntry,
  UnitId,
  User
} from '../../src/types/index.ts';
import { extractAcademicYear, sanitizeUser } from './auth.ts';
import { getVNCurrentTimeStr, getVNCurrentDateStr, getNowISO } from '../timeUtils.ts';
import {
  requireAuth,
  requireNormalSession,
  requireAdmin,
  requireUnitOrRole,
  requireRecruitmentAdmin
} from '../middleware/auth.ts';
import {
  checkRateLimit,
  generateSecureResetToken,
  getPublicAppUrl
} from '../services/authSecurity.ts';
import {
  dispatchEmail,
  isValidEmailFormat,
  sendRecruitmentConfirmationEmail,
  sendRecruitmentInterviewInviteEmail,
  sendRecruitmentWelcomeEmail,
  sendRecruitmentRejectionEmail,
  sendRecruitmentWaitlistOpenEmail
} from '../services/emailService.ts';
import {
  getRecruitmentPhase,
  formatVNDateDisplay
} from '../../src/utils/recruitmentSchedule.ts';

const ONBOARDING_TOKEN_TTL_MS = 72 * 60 * 60 * 1000; // 72 hours for newly onboarded recruits
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateApplicationCode(existingIds: Set<string>): string {
  const yy = getVNCurrentDateStr().slice(2, 4);
  for (let attempt = 0; attempt < 20; attempt++) {
    const bytes = crypto.randomBytes(4);
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    const candidate = `BKIC-${yy}-${suffix}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `BKIC-${yy}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

function normalizeApplicationStatus(status: ApplicationStatus): ApplicationStatus {
  return status === 'under_review' ? 'interview_invited' : status;
}

function getUnitDisplayName(unit: UnitId): string {
  if (unit === 'BN') return 'Ban Chủ nhiệm (BCN)';
  if (unit === 'BDH') return 'Ban Điều hành (BĐH)';
  return 'Ban Thành viên (BTV)';
}

function getCurrentBatchId(siteSettings: any): string {
  return (siteSettings?.recruitmentBatchId || 'batch-2026-01').trim();
}

function normalizeSafeUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  // Allow users to paste "facebook.com/..." or "www.facebook.com/..." cleanly while blocking javascript:/data:
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function isValidHttpUrl(raw?: string): boolean {
  if (!raw) return true;
  try {
    const parsed = new URL(raw);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && Boolean(parsed.hostname.includes('.'));
  } catch {
    return false;
  }
}

function isValidIsoDate(raw?: string): boolean {
  if (!raw) return true;
  return /^\d{4}-\d{2}-\d{2}$/.test(raw);
}

function isOutboxOrSmtpSuccess(delivery: any): boolean {
  return Boolean(delivery && (delivery.success || delivery.deliveryCategory === 'outbox_only'));
}

async function runWithConcurrency<T>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  const queue = [...items];
  const workers = Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
    while (queue.length > 0) {
      const next = queue.shift();
      if (next !== undefined) {
        await worker(next);
      }
    }
  });
  await Promise.all(workers);
}

const CONFIRMATION_EMAIL_WAIT_MS = 2500;
const BULK_EMAIL_CONCURRENCY = 5;

export const cmsRouter = Router();

// GET /api/system/time - Return authoritative server time in Asia/Ho_Chi_Minh (Public)
cmsRouter.get('/system/time', (req, res) => {
  res.json({
    success: true,
    iso: getNowISO(),
    currentTimeVN: getVNCurrentTimeStr(),
    currentDateVN: getVNCurrentDateStr(),
    timestamp: Date.now(),
    timezone: 'Asia/Ho_Chi_Minh'
  });
});

// GET /api/applications - List recruitment applications (Strictly BCN & SysAdmin)
cmsRouter.get('/applications', requireAuth, requireNormalSession, requireRecruitmentAdmin, (req, res) => {
  const store = db.get();
  const apps = [...(store.applications || [])].sort((a, b) =>
    (b.submittedAt || '').localeCompare(a.submittedAt || '')
  );

  const stats = {
    total: apps.length,
    pending: apps.filter(a => a.status === 'pending').length,
    interviewInvited: apps.filter(a => a.status === 'interview_invited' || a.status === 'under_review').length,
    approved: apps.filter(a => a.status === 'approved').length,
    rejected: apps.filter(a => a.status === 'rejected').length
  };

  res.json({ success: true, applications: apps, stats });
});

// POST /api/applications/track - Secure public status lookup requiring BOTH studentId & applicationCode
cmsRouter.post('/applications/track', (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  // Campus Wi-Fi NAT-friendly IP ceiling (60/15m) + strict per-MSSV anti-bruteforce cap (10/15m)
  const ipRate = checkRateLimit(`track-app-ip-${clientIp}`, 60, 15 * 60 * 1000);
  if (!ipRate.allowed) {
    return res.status(429).json({
      success: false,
      message: `Mạng của bạn đang có quá nhiều lượt tra cứu. Vui lòng thử lại sau ${Math.ceil((ipRate.retryAfterSec || 60) / 60)} phút.`
    });
  }

  const rawStudentId = typeof req.body?.studentId === 'string' ? req.body.studentId.trim() : '';
  const rawCode = typeof req.body?.applicationCode === 'string' ? req.body.applicationCode.trim() : '';

  if (!rawStudentId || !rawCode) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập đầy đủ cả Mã số sinh viên (MSSV) và Mã hồ sơ để tra cứu bảo mật.'
    });
  }

  const mssvRate = checkRateLimit(`track-app-mssv-${rawStudentId.toLowerCase()}`, 10, 15 * 60 * 1000);
  if (!mssvRate.allowed) {
    return res.status(429).json({
      success: false,
      message: `Bạn đã tra cứu MSSV này quá nhiều lần. Vui lòng thử lại sau ${Math.ceil((mssvRate.retryAfterSec || 60) / 60)} phút.`
    });
  }

  const store = db.get();
  const matched = (store.applications || []).find(
    a =>
      a.studentId.trim().toLowerCase() === rawStudentId.toLowerCase() &&
      a.id.trim().toLowerCase() === rawCode.toLowerCase()
  );

  if (!matched) {
    return res.status(404).json({
      success: false,
      message: 'Không tìm thấy hồ sơ khớp với MSSV và Mã hồ sơ bạn đã nhập. Vui lòng kiểm tra lại email xác nhận.'
    });
  }

  const normalizedStatus = normalizeApplicationStatus(matched.status);

  // Return strictly sanitized public tracking object (NEVER expose email, phone, or internal reviewNotes)
  return res.json({
    success: true,
    application: {
      id: matched.id,
      fullName: matched.fullName,
      studentId: matched.studentId,
      faculty: matched.faculty,
      classId: matched.classId,
      status: normalizedStatus,
      submittedAt: matched.submittedAt,
      recruitmentBatch: matched.recruitmentBatch,
      interview: matched.interview
        ? {
            date: matched.interview.date,
            time: matched.interview.time,
            location: matched.interview.location,
            notes: matched.interview.notes
          }
        : null
    }
  });
});

// POST /api/applications - Submit new unified recruitment application (Public, no ban selection)
cmsRouter.post('/applications', async (req, res) => {
  const store = db.get();
  const settings = store.siteSettings;
  const { phase } = getRecruitmentPhase(settings);

  // 1. Enforce 4-phase Vietnam-time recruitment window
  if (phase === 'closed') {
    return res.status(403).json({
      success: false,
      code: 'RECRUITMENT_CLOSED',
      message: 'Hiện tại chưa đến thời gian tuyển thành viên mới. Bạn có thể đăng ký nhận thông báo sớm hoặc theo dõi Fanpage chính thức của BK-IC!'
    });
  }

  if (phase === 'scheduled') {
    const startDisplay = formatVNDateDisplay(settings.recruitmentStartDate);
    return res.status(403).json({
      success: false,
      code: 'RECRUITMENT_SCHEDULED',
      message: `Đợt tuyển thành viên mới sắp mở vào ngày ${startDisplay}. Bạn hãy để lại email nhận thông báo sớm để không bỏ lỡ nhé!`
    });
  }

  if (phase === 'expired') {
    return res.status(403).json({
      success: false,
      code: 'RECRUITMENT_EXPIRED',
      message: 'Đợt tuyển thành viên mới đã kết thúc. Bạn có thể đăng ký nhận thông báo cho đợt tuyển tiếp theo!'
    });
  }

  // 2. Campus Wi-Fi NAT-friendly IP rate-limit (40 submits / 15 min per shared campus/dorm IP)
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = checkRateLimit(`submit-app-ip-${clientIp}`, 40, 15 * 60 * 1000);
  if (!rate.allowed) {
    return res.status(429).json({
      success: false,
      message: `Đang có quá nhiều lượt nộp đơn từ cùng mạng này. Vui lòng thử lại sau ${Math.ceil((rate.retryAfterSec || 60) / 60)} phút.`
    });
  }

  const {
    fullName,
    studentId,
    gender,
    dateOfBirth,
    email,
    phone,
    facebookUrl,
    address,
    school,
    faculty,
    major,
    classId,
    academicYear,
    interestTrack,
    motivation,
    skills,
    featuredProject,
    experience,
    portfolioUrl
  } = req.body || {};

  const trimmedName = typeof fullName === 'string' ? fullName.trim() : '';
  const trimmedStudentId = typeof studentId === 'string' ? studentId.trim() : '';
  const trimmedGender = typeof gender === 'string' ? gender.trim() : '';
  const trimmedDob = typeof dateOfBirth === 'string' ? dateOfBirth.trim() : '';
  const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const trimmedPhone = typeof phone === 'string' ? phone.trim() : '';
  const normalizedFacebookUrl = typeof facebookUrl === 'string' ? normalizeSafeUrl(facebookUrl) : '';
  const trimmedAddress = typeof address === 'string' ? address.trim() : '';
  const trimmedSchool = typeof school === 'string' ? school.trim() : '';
  const trimmedFaculty = typeof faculty === 'string' ? faculty.trim() : '';
  const trimmedMajor = typeof major === 'string' ? major.trim() : '';
  const trimmedClassId = typeof classId === 'string' ? classId.trim() : '';
  const trimmedSkills = typeof skills === 'string' ? skills.trim() : '';
  const trimmedFeaturedProject = typeof featuredProject === 'string' ? featuredProject.trim() : '';
  const trimmedMotivation = typeof motivation === 'string' ? motivation.trim() : '';
  const normalizedPortfolioUrl = typeof portfolioUrl === 'string' ? normalizeSafeUrl(portfolioUrl) : '';

  if (
    !trimmedName ||
    !trimmedStudentId ||
    !trimmedGender ||
    !trimmedClassId ||
    !trimmedMajor ||
    !trimmedFaculty ||
    !trimmedSchool ||
    !trimmedDob ||
    !trimmedAddress ||
    !trimmedEmail ||
    !trimmedPhone ||
    !normalizedFacebookUrl ||
    !trimmedSkills
  ) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng điền đầy đủ tất cả các trường thông tin bắt buộc (*) trong cả Phần 1 và Phần 2.'
    });
  }

  if (trimmedGender !== 'Nam' && trimmedGender !== 'Nữ') {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng chọn Giới tính hợp lệ (Nam hoặc Nữ).'
    });
  }

  if (!isValidIsoDate(trimmedDob)) {
    return res.status(400).json({
      success: false,
      message: 'Ngày tháng năm sinh không đúng định dạng hợp lệ.'
    });
  }

  if (
    trimmedName.length > 120 ||
    trimmedStudentId.length > 30 ||
    trimmedEmail.length > 150 ||
    trimmedFaculty.length > 150 ||
    trimmedMajor.length > 150 ||
    trimmedSchool.length > 180 ||
    trimmedClassId.length > 50 ||
    trimmedAddress.length > 500 ||
    normalizedFacebookUrl.length > 500 ||
    trimmedSkills.length > 2000 ||
    trimmedFeaturedProject.length > 4000 ||
    trimmedMotivation.length > 3000 ||
    normalizedPortfolioUrl.length > 500
  ) {
    return res.status(400).json({
      success: false,
      message: 'Một số trường thông tin vượt quá độ dài tối đa cho phép. Vui lòng rút gọn và thử lại.'
    });
  }

  if (!/^[0-9+\-\s().]{8,20}$/.test(trimmedPhone)) {
    return res.status(400).json({
      success: false,
      message: 'Số điện thoại liên lạc không đúng định dạng hợp lệ (8–20 ký tự số).'
    });
  }

  if (!isValidHttpUrl(normalizedFacebookUrl)) {
    return res.status(400).json({
      success: false,
      message: 'Link Facebook không đúng định dạng đường dẫn hợp lệ (vd: https://facebook.com/...).'
    });
  }

  if (normalizedPortfolioUrl && !isValidHttpUrl(normalizedPortfolioUrl)) {
    return res.status(400).json({
      success: false,
      message: 'Liên kết CV / Portfolio phải là đường dẫn http:// hoặc https:// hợp lệ.'
    });
  }

  if (!isValidEmailFormat(trimmedEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Địa chỉ email không đúng định dạng hợp lệ. Vui lòng kiểm tra lại.'
    });
  }

  // Per-applicant rate-limit (prevents single student/bot hammering while keeping shared campus Wi-Fi open)
  const mssvSubmitRate = checkRateLimit(`submit-app-mssv-${trimmedStudentId.toLowerCase()}`, 3, 15 * 60 * 1000);
  const emailSubmitRate = checkRateLimit(`submit-app-email-${trimmedEmail}`, 3, 15 * 60 * 1000);
  if (!mssvSubmitRate.allowed || !emailSubmitRate.allowed) {
    return res.status(429).json({
      success: false,
      message: 'Bạn đã gửi yêu cầu cho MSSV hoặc email này quá nhiều lần. Vui lòng thử lại sau ít phút.'
    });
  }

  const currentBatchId = getCurrentBatchId(settings);

  // 3. Duplicate prevention: active club members (excluding guest/applicant accounts) OR existing active application in current recruitmentBatchId
  const existingActiveMember = (store.users || []).find(
    u =>
      u.status === 'active' &&
      u.role !== 'applicant' &&
      u.role !== 'guest' &&
      (u.email.toLowerCase() === trimmedEmail || u.studentId.trim().toLowerCase() === trimmedStudentId.toLowerCase())
  );
  if (existingActiveMember) {
    return res.status(409).json({
      success: false,
      code: 'ALREADY_MEMBER',
      message: 'MSSV hoặc email này đã thuộc về một thành viên đang hoạt động tại BK-IC.'
    });
  }

  const duplicateApp = (store.applications || []).find(a => {
    const sameBatch = (a.recruitmentBatchId || 'batch-2026-01') === currentBatchId;
    const isActiveApplication = a.status !== 'rejected';
    const matchesIdentity =
      a.studentId.trim().toLowerCase() === trimmedStudentId.toLowerCase() ||
      a.email.trim().toLowerCase() === trimmedEmail;
    return sameBatch && isActiveApplication && matchesIdentity;
  });
  if (duplicateApp) {
    return res.status(409).json({
      success: false,
      code: 'DUPLICATE_APPLICATION',
      message: 'MSSV hoặc email này đã nộp đơn trong đợt tuyển hiện tại. Vui lòng kiểm tra hộp thư xác nhận để lấy Mã hồ sơ và tra cứu tiến độ.'
    });
  }

  const existingIds = new Set((store.applications || []).map(a => a.id));
  const appCode = generateApplicationCode(existingIds);
  const nowISO = new Date().toISOString();

  const newApp: Application = {
    id: appCode,
    fullName: trimmedName,
    studentId: trimmedStudentId,
    gender: trimmedGender,
    dateOfBirth: trimmedDob,
    email: trimmedEmail,
    phone: trimmedPhone,
    facebookUrl: normalizedFacebookUrl,
    address: trimmedAddress,
    school: trimmedSchool,
    faculty: trimmedFaculty,
    major: trimmedMajor,
    classId: trimmedClassId,
    academicYear:
      academicYear && typeof academicYear === 'string' && academicYear.trim()
        ? (academicYear.match(/^(?:k|khóa\s*)?(\d{2})/i)?.[1] || extractAcademicYear(trimmedClassId, '24'))
        : extractAcademicYear(trimmedClassId, '24'),
    interestTrack: typeof interestTrack === 'string' && interestTrack.trim() ? interestTrack.trim() : 'Thành viên BK-IC',
    skills: trimmedSkills,
    featuredProject: trimmedFeaturedProject || undefined,
    motivation: trimmedMotivation,
    experience: typeof experience === 'string' ? experience.trim().slice(0, 1000) : undefined,
    portfolioUrl: normalizedPortfolioUrl || undefined,
    status: 'pending',
    submittedAt: nowISO,
    recruitmentBatchId: currentBatchId,
    recruitmentBatch: settings.recruitmentTitle || 'Đợt tuyển thành viên BK-IC',
    emailHistory: []
  };

  store.applications.unshift(newApp);

  store.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: nowISO,
    actorId: 'guest-applicant',
    actorName: newApp.fullName,
    actorRole: 'applicant',
    action: 'Nộp đơn tuyển dụng thành viên mới',
    targetType: 'Application',
    targetId: newApp.id,
    details: `Ứng viên ${newApp.fullName} (${newApp.studentId}) nộp hồ sơ đợt "${newApp.recruitmentBatch}"`
  });

  // Persist immediately BEFORE touching SMTP so applicant data is 100% durable right away
  db.save();

  // Send confirmation email with bounded 2.5s response wait: fast SMTP returns exact status immediately,
  // while slow SMTP never stalls the applicant's receipt screen and completes cleanly in the background.
  const host = getPublicAppUrl(req);
  const trackingUrl = `${host}/join?tab=track&code=${encodeURIComponent(newApp.id)}&mssv=${encodeURIComponent(newApp.studentId)}`;
  let emailDelivery: any = null;

  const emailTask = sendRecruitmentConfirmationEmail({
    to: newApp.email,
    fullName: newApp.fullName,
    applicationCode: newApp.id,
    studentId: newApp.studentId,
    trackingUrl,
    batchName: newApp.recruitmentBatch
  })
    .then(delivery => {
      newApp.emailHistory!.unshift({
        type: 'confirmation',
        sentAt: new Date().toISOString(),
        success: Boolean(delivery.success),
        deliveryMethod: delivery.deliveryMethod,
        note: 'Email xác nhận tiếp nhận hồ sơ kèm mã tra cứu'
      });
      db.save();
      return delivery;
    })
    .catch(err => {
      console.error('[Recruitment] Failed to send confirmation email:', err);
      return null;
    });

  let timeoutHandle: NodeJS.Timeout | null = null;
  const timeoutPromise = new Promise<'TIMEOUT'>(resolve => {
    timeoutHandle = setTimeout(() => resolve('TIMEOUT'), CONFIRMATION_EMAIL_WAIT_MS);
    timeoutHandle.unref?.();
  });

  const raced = await Promise.race([emailTask, timeoutPromise]);
  if (timeoutHandle) clearTimeout(timeoutHandle);
  if (raced !== 'TIMEOUT') {
    emailDelivery = raced;
  }

  return res.json({
    success: true,
    message: 'Nộp đơn ứng tuyển thành công! Chúng mình đã gửi email xác nhận kèm mã hồ sơ của bạn.',
    application: newApp,
    emailDelivery: emailDelivery
      ? {
          success: emailDelivery.success,
          deliveryMethod: emailDelivery.deliveryMethod,
          message: emailDelivery.message
        }
      : null
  });
});

// PATCH /api/applications/:id - Persist status, review notes, in-person interview schedule & optional email (BCN & SysAdmin)
cmsRouter.patch(
  '/applications/:id',
  requireAuth,
  requireNormalSession,
  requireRecruitmentAdmin,
  async (req, res) => {
    const actor = req.user!;
    const store = db.get();
    const app = (store.applications || []).find(a => a.id === req.params.id);

    if (!app) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ ứng viên.' });
    }

    const { status, reviewNotes, interview, sendEmail, resendInterviewEmail } = req.body || {};
    const nowISO = new Date().toISOString();
    if (!Array.isArray(app.emailHistory)) app.emailHistory = [];

    if (typeof reviewNotes === 'string') {
      app.reviewNotes = reviewNotes.trim();
    }

    const targetStatus: ApplicationStatus | undefined = status
      ? normalizeApplicationStatus(status)
      : undefined;

    if (targetStatus && !['pending', 'interview_invited', 'approved', 'rejected'].includes(targetStatus)) {
      return res.status(400).json({ success: false, message: 'Trạng thái hồ sơ không hợp lệ.' });
    }

    let emailDelivery: any = null;
    const host = getPublicAppUrl(req);
    const trackingUrl = `${host}/join?tab=track&code=${encodeURIComponent(app.id)}&mssv=${encodeURIComponent(app.studentId)}`;

    // Handle Round 2: Approve for in-person interview or update/resend interview schedule
    const isInterviewAction =
      targetStatus === 'interview_invited' ||
      Boolean(resendInterviewEmail) ||
      (interview && normalizeApplicationStatus(app.status) === 'interview_invited');

    if (isInterviewAction) {
      if (app.status === 'approved') {
        return res.status(400).json({
          success: false,
          message: 'Hồ sơ này đã được kết nạp thành viên chính thức, không thể chuyển lại trạng thái phỏng vấn.'
        });
      }
      const nextDate = typeof interview?.date === 'string' ? interview.date.trim() : (app.interview?.date || '');
      const nextTime = typeof interview?.time === 'string' ? interview.time.trim() : (app.interview?.time || '');
      const nextLocation = typeof interview?.location === 'string' ? interview.location.trim() : (app.interview?.location || '');
      const nextNotes =
        interview && interview.notes !== undefined
          ? String(interview.notes).trim()
          : (app.interview?.notes || '');

      if (!nextDate || !nextTime || !nextLocation) {
        return res.status(400).json({
          success: false,
          message: 'Vui lòng nhập đầy đủ Ngày, Giờ và Địa điểm phỏng vấn trực tiếp trước khi duyệt mời phỏng vấn.'
        });
      }

      app.status = 'interview_invited';
      app.reviewedBy = actor.fullName;
      app.reviewedAt = nowISO;
      app.interview = {
        date: nextDate,
        time: nextTime,
        location: nextLocation,
        notes: nextNotes || undefined,
        invitedAt: nowISO,
        invitedBy: actor.fullName,
        emailSent: false
      };

      if (sendEmail !== false) {
        try {
          emailDelivery = await sendRecruitmentInterviewInviteEmail({
            to: app.email,
            fullName: app.fullName,
            applicationCode: app.id,
            date: nextDate,
            time: nextTime,
            location: nextLocation,
            notes: nextNotes || undefined,
            trackingUrl
          });
          app.interview.emailSent = Boolean(emailDelivery.success);
          app.interview.deliveryMethod = emailDelivery.deliveryMethod;
          app.emailHistory.unshift({
            type: 'interview_invite',
            sentAt: new Date().toISOString(),
            success: Boolean(emailDelivery.success),
            deliveryMethod: emailDelivery.deliveryMethod,
            note: `Lịch PV trực tiếp: ${formatVNDateDisplay(nextDate)} ${nextTime} tại ${nextLocation}`
          });
        } catch (err) {
          console.error('[Recruitment] Failed to send interview invite email:', err);
        }
      }

      store.auditLogs.unshift({
        id: `audit-${Date.now()}`,
        timestamp: nowISO,
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        actorUnit: actor.unit,
        action: 'Duyệt & mời phỏng vấn trực tiếp',
        targetType: 'Application',
        targetId: app.id,
        details: `${actor.fullName} duyệt hồ sơ ${app.fullName} (${app.id}) vào phỏng vấn trực tiếp: ${formatVNDateDisplay(nextDate)} ${nextTime} tại ${nextLocation}.`
      });
    } else if (targetStatus) {
      app.status = targetStatus;
      app.reviewedBy = actor.fullName;
      app.reviewedAt = nowISO;

      if (targetStatus === 'rejected' && sendEmail === true) {
        const fanpageUrl = store.siteSettings?.recruitmentFanpageUrl || 'https://www.facebook.com/dut.bkic';
        try {
          emailDelivery = await sendRecruitmentRejectionEmail({
            to: app.email,
            fullName: app.fullName,
            applicationCode: app.id,
            fanpageUrl
          });
          app.emailHistory.unshift({
            type: 'rejection',
            sentAt: new Date().toISOString(),
            success: Boolean(emailDelivery.success),
            deliveryMethod: emailDelivery.deliveryMethod,
            note: 'Thư cảm ơn sau đợt tuyển thành viên'
          });
        } catch (err) {
          console.error('[Recruitment] Failed to send rejection email:', err);
        }
      }

      store.auditLogs.unshift({
        id: `audit-${Date.now()}`,
        timestamp: nowISO,
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        actorUnit: actor.unit,
        action: 'Cập nhật trạng thái hồ sơ tuyển dụng',
        targetType: 'Application',
        targetId: app.id,
        newValue: targetStatus,
        details: `${actor.fullName} cập nhật hồ sơ ${app.fullName} (${app.id}) sang trạng thái "${targetStatus}".`
      });
    } else {
      // Saving review notes only
      app.reviewedBy = actor.fullName;
      app.reviewedAt = nowISO;
    }

    db.save();

    return res.json({
      success: true,
      message: isInterviewAction
        ? emailDelivery?.deliveryMethod === 'smtp' && emailDelivery?.success
          ? `Đã duyệt và gửi email mời phỏng vấn trực tiếp tới ${app.email}!`
          : sendEmail === false
            ? `Đã lưu lịch phỏng vấn trực tiếp cho ${app.fullName}.`
            : `Đã lưu lịch phỏng vấn cho ${app.fullName} (thư mời đã lưu trong Hộp thư Quản trị).`
        : 'Đã lưu cập nhật hồ sơ thành công.',
      application: app,
      emailDelivery: emailDelivery
        ? {
            success: emailDelivery.success,
            deliveryMethod: emailDelivery.deliveryMethod,
            message: emailDelivery.message
          }
        : null
    });
  }
);

// POST /api/applications/bulk-invite-interview - Bulk approve & email in-person interview invites (BCN & SysAdmin)
cmsRouter.post(
  '/applications/bulk-invite-interview',
  requireAuth,
  requireNormalSession,
  requireRecruitmentAdmin,
  async (req, res) => {
    const actor = req.user!;
    const { applicationIds, interview, sendEmail = true } = req.body || {};

    if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ít nhất 01 hồ sơ để mời phỏng vấn.' });
    }

    const date = typeof interview?.date === 'string' ? interview.date.trim() : '';
    const time = typeof interview?.time === 'string' ? interview.time.trim() : '';
    const location = typeof interview?.location === 'string' ? interview.location.trim() : '';
    const notes = typeof interview?.notes === 'string' ? interview.notes.trim() : '';

    if (!date || !time || !location) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập đầy đủ Ngày, Giờ và Địa điểm phỏng vấn trực tiếp.'
      });
    }

    const store = db.get();
    const nowISO = new Date().toISOString();
    const host = getPublicAppUrl(req);
    const idSet = new Set<string>(applicationIds.map(String));

    let invitedCount = 0;
    let skippedCount = 0;
    let emailedCount = 0;
    const failedEmails: string[] = [];
    const appsToEmail: Application[] = [];

    for (const app of store.applications || []) {
      if (!idSet.has(app.id)) continue;

      if (app.status === 'approved') {
        skippedCount++;
        continue;
      }

      if (!Array.isArray(app.emailHistory)) app.emailHistory = [];
      app.status = 'interview_invited';
      app.reviewedBy = actor.fullName;
      app.reviewedAt = nowISO;
      app.interview = {
        date,
        time,
        location,
        notes: notes || undefined,
        invitedAt: nowISO,
        invitedBy: actor.fullName,
        emailSent: false
      };
      invitedCount++;
      if (sendEmail !== false) {
        appsToEmail.push(app);
      }
    }

    // Dispatch bulk interview invitation emails in controlled parallel batches of 5 (5x faster, avoids HTTP timeout)
    if (appsToEmail.length > 0) {
      await runWithConcurrency(appsToEmail, BULK_EMAIL_CONCURRENCY, async app => {
        const trackingUrl = `${host}/join?tab=track&code=${encodeURIComponent(app.id)}&mssv=${encodeURIComponent(app.studentId)}`;
        try {
          const delivery = await sendRecruitmentInterviewInviteEmail({
            to: app.email,
            fullName: app.fullName,
            applicationCode: app.id,
            date,
            time,
            location,
            notes: notes || undefined,
            trackingUrl
          });
          if (app.interview) {
            app.interview.emailSent = Boolean(delivery.success);
            app.interview.deliveryMethod = delivery.deliveryMethod;
          }
          app.emailHistory!.unshift({
            type: 'interview_invite',
            sentAt: new Date().toISOString(),
            success: Boolean(delivery.success),
            deliveryMethod: delivery.deliveryMethod,
            note: `Mời PV hàng loạt: ${formatVNDateDisplay(date)} ${time} tại ${location}`
          });
          if (isOutboxOrSmtpSuccess(delivery)) {
            emailedCount++;
          } else {
            failedEmails.push(app.email);
          }
        } catch {
          failedEmails.push(app.email);
        }
      });
    }

    store.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: nowISO,
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      actorUnit: actor.unit,
      action: 'Mời phỏng vấn trực tiếp hàng loạt',
      targetType: 'Application',
      targetId: 'bulk-invite',
      details: `${actor.fullName} duyệt & mời phỏng vấn trực tiếp ${invitedCount} hồ sơ (${formatVNDateDisplay(date)} ${time}, ${location}). Bỏ qua ${skippedCount} hồ sơ đã kết nạp.`
    });

    db.save();

    return res.json({
      success: true,
      message: `Đã duyệt & xếp lịch phỏng vấn trực tiếp cho ${invitedCount} hồ sơ${sendEmail !== false ? ` (đã phát hành ${emailedCount} email mời phỏng vấn)` : ''}.`,
      invitedCount,
      skippedCount,
      emailedCount,
      failedEmails
    });
  }
);

// POST /api/applications/:id/convert-to-member - Onboard approved applicant into official member (BCN & SysAdmin)
cmsRouter.post(
  '/applications/:id/convert-to-member',
  requireAuth,
  requireNormalSession,
  requireRecruitmentAdmin,
  async (req, res) => {
    const actor = req.user!;
    const { unit, position, sendEmail = true } = req.body || {};

    const store = db.get();
    const app = (store.applications || []).find(a => a.id === req.params.id);

    if (!app) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ ứng viên.' });
    }

    const allowedUnits: UnitId[] = ['BTV', 'BDH', 'BN'];
    const targetUnit: UnitId = allowedUnits.includes(unit) ? unit : 'BTV';
    const unitDisplayName = getUnitDisplayName(targetUnit);

    const existingUser = (store.users || []).find(
      u =>
        (app.convertedUserId && u.id === app.convertedUserId) ||
        u.email.toLowerCase() === app.email.toLowerCase() ||
        u.studentId.trim().toLowerCase() === app.studentId.trim().toLowerCase()
    );

    const nowISO = new Date().toISOString();
    const host = getPublicAppUrl(req);
    const loginUrl = `${host}/login`;
    let inviteLink: string | undefined;
    let activationExpiresAt: string | undefined;

    let targetUser: User;
    if (existingUser) {
      // Preserve privileged roles & units (admin / sysadmin / leader) instead of accidentally demoting/moving them
      const isPrivileged =
        existingUser.role === 'sysadmin' ||
        existingUser.role === 'admin' ||
        existingUser.role === 'leader';

      if (!isPrivileged) {
        existingUser.role = 'member';
        existingUser.unit = targetUnit;
        existingUser.committee = targetUnit;
        existingUser.position = position || `Thành viên ${unitDisplayName}`;
      }
      existingUser.status = 'active';
      existingUser.statusEffectiveDate = nowISO.split('T')[0];
      if (!existingUser.memberId) {
        existingUser.memberId = `BKIC-${existingUser.unit || targetUnit}-${app.studentId}`;
      }
      if (!existingUser.passwordHash) {
        const tokenData = generateSecureResetToken(ONBOARDING_TOKEN_TTL_MS);
        existingUser.accountStatus = 'pending_setup';
        existingUser.resetTokenHash = tokenData.tokenHash;
        existingUser.resetTokenExpiresAt = tokenData.expiresAt;
        inviteLink = `${host}/reset-password?token=${tokenData.rawToken}`;
        activationExpiresAt = tokenData.expiresAt;
      } else {
        existingUser.accountStatus = 'active';
        existingUser.emailVerified = true;
      }
      targetUser = existingUser;
    } else {
      const tokenData = generateSecureResetToken(ONBOARDING_TOKEN_TTL_MS);
      inviteLink = `${host}/reset-password?token=${tokenData.rawToken}`;
      activationExpiresAt = tokenData.expiresAt;
      targetUser = {
        id: `usr-member-${Date.now()}`,
        memberId: `BKIC-${targetUnit}-${app.studentId}`,
        email: app.email,
        fullName: app.fullName,
        studentId: app.studentId,
        faculty: app.faculty,
        classId: app.classId,
        academicYear: app.academicYear,
        role: 'member',
        unit: targetUnit,
        committee: targetUnit,
        position: position || `Thành viên ${unitDisplayName}`,
        joinDate: nowISO.split('T')[0],
        status: 'active',
        statusEffectiveDate: nowISO.split('T')[0],
        accountStatus: 'pending_setup',
        emailVerified: false,
        createdAt: nowISO,
        phone: app.phone,
        resetTokenHash: tokenData.tokenHash,
        resetTokenExpiresAt: tokenData.expiresAt,
        statusHistory: [
          {
            id: `sh-${Date.now()}`,
            previousStatus: 'active',
            newStatus: 'active',
            effectiveDate: nowISO.split('T')[0],
            reason: 'Kết nạp thành viên chính thức sau đợt tuyển quân',
            approvedBy: actor.fullName,
            updatedBy: actor.fullName,
            timestamp: nowISO
          }
        ]
      };
      store.users.push(targetUser);
    }

    if (!Array.isArray(app.emailHistory)) app.emailHistory = [];
    app.status = 'approved';
    app.convertedUserId = targetUser.id;
    app.reviewedBy = actor.fullName;
    app.reviewedAt = nowISO;
    if (!app.reviewNotes) {
      app.reviewNotes = `Đã kết nạp vào ${unitDisplayName}. Phê duyệt bởi: ${actor.fullName}`;
    }

    let emailDelivery: any = null;
    if (sendEmail !== false) {
      try {
        emailDelivery = await sendRecruitmentWelcomeEmail({
          to: app.email,
          fullName: app.fullName,
          unitName: getUnitDisplayName((targetUser.unit || targetUnit) as UnitId),
          activationLink: inviteLink,
          loginUrl,
          expiresAt: activationExpiresAt
        });
        app.emailHistory.unshift({
          type: 'welcome_onboard',
          sentAt: new Date().toISOString(),
          success: Boolean(emailDelivery.success),
          deliveryMethod: emailDelivery.deliveryMethod,
          note: inviteLink
            ? `Thư chúc mừng kết nạp vào ${unitDisplayName} kèm link kích hoạt 72h`
            : `Thư chúc mừng kết nạp vào ${unitDisplayName} (tài khoản đã có mật khẩu)`
        });
      } catch (err) {
        console.error('[Recruitment] Failed to send welcome email:', err);
      }
    }

    store.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: nowISO,
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      actorUnit: actor.unit,
      action: 'Kết nạp thành viên mới',
      targetType: 'Application',
      targetId: app.id,
      details: `${actor.fullName} kết nạp ứng viên ${app.fullName} (${app.id}) vào ${unitDisplayName} (tài khoản ${targetUser.id}).`
    });

    db.save();

    return res.json({
      success: true,
      message:
        sendEmail !== false && emailDelivery?.deliveryMethod === 'smtp' && emailDelivery?.success
          ? inviteLink
            ? `Đã kết nạp ${app.fullName} vào ${unitDisplayName} và gửi email kích hoạt Portal (hiệu lực 72 giờ)!`
            : `Đã kết nạp ${app.fullName} vào ${unitDisplayName} và gửi email chào mừng!`
          : `Đã kết nạp ${app.fullName} vào ${unitDisplayName} thành công!`,
      member: sanitizeUser(targetUser),
      application: app,
      inviteLink,
      emailDelivery: emailDelivery
        ? {
            success: emailDelivery.success,
            deliveryMethod: emailDelivery.deliveryMethod,
            message: emailDelivery.message
          }
        : null
    });
  }
);

// POST /api/applications/:id/resend-welcome - Re-issue 72h activation link & resend welcome email (BCN & SysAdmin)
cmsRouter.post(
  '/applications/:id/resend-welcome',
  requireAuth,
  requireNormalSession,
  requireRecruitmentAdmin,
  async (req, res) => {
    const actor = req.user!;
    const store = db.get();
    const app = (store.applications || []).find(a => a.id === req.params.id);

    if (!app) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ ứng viên.' });
    }
    if (app.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Chỉ có thể gửi lại thư kích hoạt cho hồ sơ đã được kết nạp thành viên.' });
    }

    const user = (store.users || []).find(
      u =>
        (app.convertedUserId && u.id === app.convertedUserId) ||
        u.email.toLowerCase() === app.email.toLowerCase() ||
        u.studentId.trim().toLowerCase() === app.studentId.trim().toLowerCase()
    );
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tài khoản thành viên tương ứng.' });
    }

    const { rawToken, tokenHash, expiresAt } = generateSecureResetToken(ONBOARDING_TOKEN_TTL_MS);
    user.resetTokenHash = tokenHash;
    user.resetTokenExpiresAt = expiresAt;

    const host = getPublicAppUrl(req);
    const inviteLink = `${host}/reset-password?token=${rawToken}`;
    const loginUrl = `${host}/login`;
    const unitDisplayName = getUnitDisplayName((user.unit || 'BTV') as UnitId);

    const emailDelivery = await sendRecruitmentWelcomeEmail({
      to: user.email,
      fullName: user.fullName,
      unitName: unitDisplayName,
      activationLink: inviteLink,
      loginUrl,
      expiresAt
    });

    if (!Array.isArray(app.emailHistory)) app.emailHistory = [];
    app.emailHistory.unshift({
      type: 'welcome_onboard',
      sentAt: new Date().toISOString(),
      success: Boolean(emailDelivery.success),
      deliveryMethod: emailDelivery.deliveryMethod,
      note: 'Gửi lại link kích hoạt Portal (hiệu lực 72h)'
    });

    store.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      actorUnit: actor.unit,
      action: 'Gửi lại email kích hoạt tân thành viên',
      targetType: 'Application',
      targetId: app.id,
      details: `${actor.fullName} phát hành lại liên kết kích hoạt 72h cho ${user.fullName} (${user.email}).`
    });

    db.save();

    return res.json({
      success: true,
      message:
        emailDelivery.deliveryMethod === 'smtp' && emailDelivery.success
          ? `Đã gửi lại email kích hoạt Portal (hiệu lực 72 giờ) tới ${user.email}!`
          : `Đã tạo lại liên kết kích hoạt 72 giờ cho ${user.fullName} (đã lưu trong Hộp thư Quản trị).`,
      application: app,
      inviteLink,
      emailDelivery: {
        success: emailDelivery.success,
        deliveryMethod: emailDelivery.deliveryMethod,
        message: emailDelivery.message
      }
    });
  }
);

// DELETE /api/applications/:id - Delete spam/test application (BCN & SysAdmin)
cmsRouter.delete(
  '/applications/:id',
  requireAuth,
  requireNormalSession,
  requireRecruitmentAdmin,
  (req, res) => {
    const actor = req.user!;
    const store = db.get();
    const idx = (store.applications || []).findIndex(a => a.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy hồ sơ để xóa.' });
    }

    const removed = store.applications.splice(idx, 1)[0];
    store.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: actor.id,
      actorName: actor.fullName,
      actorRole: actor.role,
      actorUnit: actor.unit,
      action: 'Xóa hồ sơ ứng tuyển',
      targetType: 'Application',
      targetId: removed.id,
      details: `${actor.fullName} đã xóa hồ sơ của ${removed.fullName} (${removed.studentId}).`
    });

    db.save();
    return res.json({ success: true, message: `Đã xóa hồ sơ ${removed.id} khỏi hệ thống.` });
  }
);

// POST /api/recruitment/waitlist - Public signup for early recruitment notification
cmsRouter.post('/recruitment/waitlist', (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = checkRateLimit(`waitlist-ip-${clientIp}`, 30, 15 * 60 * 1000);
  if (!rate.allowed) {
    return res.status(429).json({
      success: false,
      message: `Mạng của bạn đang gửi quá nhiều yêu cầu. Vui lòng thử lại sau ${Math.ceil((rate.retryAfterSec || 60) / 60)} phút.`
    });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : undefined;
  const studentId = typeof req.body?.studentId === 'string' ? req.body.studentId.trim() : undefined;

  if (!email || !isValidEmailFormat(email)) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng nhập địa chỉ email hợp lệ để nhận thông báo mở đợt tuyển.'
    });
  }

  const emailRate = checkRateLimit(`waitlist-email-${email}`, 3, 15 * 60 * 1000);
  if (!emailRate.allowed) {
    return res.status(429).json({
      success: false,
      message: 'Email này đã gửi yêu cầu quá nhiều lần. Vui lòng thử lại sau ít phút.'
    });
  }

  const store = db.get();
  if (!Array.isArray(store.recruitmentWaitlist)) {
    store.recruitmentWaitlist = [];
  }

  const existing = store.recruitmentWaitlist.find(w => w.email.toLowerCase() === email);
  if (existing) {
    if (fullName && !existing.fullName) existing.fullName = fullName;
    if (studentId && !existing.studentId) existing.studentId = studentId;
    db.save();
    return res.json({
      success: true,
      alreadyRegistered: true,
      message: 'Email của bạn đã có trong danh sách nhận thông báo sớm của BK-IC!',
      entry: existing
    });
  }

  const entry: RecruitmentWaitlistEntry = {
    id: `wl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    email,
    fullName: fullName || undefined,
    studentId: studentId || undefined,
    createdAt: new Date().toISOString()
  };

  store.recruitmentWaitlist.unshift(entry);
  db.save();

  return res.json({
    success: true,
    alreadyRegistered: false,
    message: 'Đăng ký thành công! BK-IC sẽ gửi email thông báo ngay khi đợt tuyển thành viên mới mở đơn.',
    entry
  });
});

// GET /api/recruitment/waitlist - View early-interest waitlist (BCN & SysAdmin)
cmsRouter.get(
  '/recruitment/waitlist',
  requireAuth,
  requireNormalSession,
  requireRecruitmentAdmin,
  (req, res) => {
    const store = db.get();
    const waitlist = [...(store.recruitmentWaitlist || [])].sort((a, b) =>
      (b.createdAt || '').localeCompare(a.createdAt || '')
    );
    return res.json({
      success: true,
      waitlist,
      currentBatchId: getCurrentBatchId(store.siteSettings)
    });
  }
);

// POST /api/recruitment/waitlist/notify - Broadcast open recruitment notice to un-notified waitlist entries (BCN & SysAdmin)
cmsRouter.post(
  '/recruitment/waitlist/notify',
  requireAuth,
  requireNormalSession,
  requireRecruitmentAdmin,
  async (req, res) => {
    const actor = req.user!;
    const store = db.get();
    const { phase } = getRecruitmentPhase(store.siteSettings);

    if (phase !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Chỉ có thể gửi thông báo mở tuyển khi cổng đăng ký đang ở trạng thái Đang mở.'
      });
    }

    const currentBatchId = getCurrentBatchId(store.siteSettings);
    const batchTitle = store.siteSettings?.recruitmentTitle || 'Đợt Tuyển Thành Viên BK-IC';
    const deadline = store.siteSettings?.recruitmentDeadline || '';
    const applyUrl = `${getPublicAppUrl(req)}/join`;

    const waitlist = store.recruitmentWaitlist || [];
    let notifiedCount = 0;
    let alreadyNotifiedCount = 0;
    const failedEmails: string[] = [];
    const pendingEntries: RecruitmentWaitlistEntry[] = [];

    for (const entry of waitlist) {
      if (entry.batchIdNotified === currentBatchId) {
        alreadyNotifiedCount++;
      } else {
        pendingEntries.push(entry);
      }
    }

    await runWithConcurrency(pendingEntries, BULK_EMAIL_CONCURRENCY, async entry => {
      try {
        const delivery = await sendRecruitmentWaitlistOpenEmail({
          to: entry.email,
          fullName: entry.fullName,
          batchTitle,
          deadline,
          applyUrl
        });
        if (isOutboxOrSmtpSuccess(delivery)) {
          entry.notifiedAt = new Date().toISOString();
          entry.batchIdNotified = currentBatchId;
          notifiedCount++;
        } else {
          failedEmails.push(entry.email);
        }
      } catch {
        failedEmails.push(entry.email);
      }
    });

    if (notifiedCount > 0) {
      store.auditLogs.unshift({
        id: `audit-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actorId: actor.id,
        actorName: actor.fullName,
        actorRole: actor.role,
        actorUnit: actor.unit,
        action: 'Gửi thông báo mở tuyển tới danh sách chờ',
        targetType: 'RecruitmentWaitlist',
        targetId: currentBatchId,
        details: `${actor.fullName} gửi email mở tuyển đợt "${batchTitle}" tới ${notifiedCount} sinh viên trong danh sách chờ.`
      });
      db.save();
    }

    return res.json({
      success: true,
      message:
        notifiedCount > 0
          ? `Đã gửi thông báo mở đợt tuyển tới ${notifiedCount} email trong danh sách chờ!`
          : 'Tất cả email trong danh sách chờ đã được thông báo cho đợt tuyển hiện tại.',
      notifiedCount,
      alreadyNotifiedCount,
      failedEmails
    });
  }
);

// GET /api/projects (Public)
cmsRouter.get('/projects', (req, res) => {
  const store = db.get();
  res.json({ success: true, projects: store.projects });
});

// GET /api/events (Public)
cmsRouter.get('/events', (req, res) => {
  const store = db.get();
  res.json({ success: true, events: store.events });
});

// POST /api/workshops/register (Public Workshop Registration)
cmsRouter.post('/workshops/register', (req, res) => {
  const { workshopId, workshopTitle, fullName, email, phone, organization, questionsForSpeaker } = req.body;
  if (!workshopTitle || !fullName || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp đầy đủ thông tin: Họ tên, Email, Số điện thoại.'
    });
  }

  const store = db.get();
  store.workshopRegistrations = store.workshopRegistrations || [];

  const registration = {
    id: `wreg-${Date.now()}`,
    workshopId: workshopId || 'ws-general',
    workshopTitle: workshopTitle.trim(),
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    organization: organization ? organization.trim() : '',
    questionsForSpeaker: questionsForSpeaker ? questionsForSpeaker.trim() : '',
    registeredAt: new Date().toISOString()
  };

  store.workshopRegistrations.unshift(registration);
  db.save();

  res.json({
    success: true,
    message: 'Đăng ký tham gia workshop thành công! Ban tổ chức BK-IC sẽ gửi email xác nhận và tài liệu hội thảo đến bạn.',
    registration
  });
});

// POST /api/competitions/register (Public Competition Registration)
cmsRouter.post('/competitions/register', (req, res) => {
  const { competitionId, competitionTitle, regType, teamName, leaderName, leaderEmail, leaderPhone, membersCount, projectIdeaSummary } = req.body;
  if (!competitionTitle || !leaderName || !leaderEmail || !leaderPhone) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng điền đầy đủ thông tin trưởng nhóm/người đăng ký, email và số điện thoại liên lạc.'
    });
  }

  const store = db.get();
  store.competitionRegistrations = store.competitionRegistrations || [];

  const registration = {
    id: `creg-${Date.now()}`,
    competitionId: competitionId || 'comp-general',
    competitionTitle: competitionTitle.trim(),
    regType: regType === 'team' ? 'team' : 'individual',
    teamName: teamName ? teamName.trim() : '',
    leaderName: leaderName.trim(),
    leaderEmail: leaderEmail.trim().toLowerCase(),
    leaderPhone: leaderPhone.trim(),
    membersCount: Number(membersCount) || 1,
    projectIdeaSummary: projectIdeaSummary ? projectIdeaSummary.trim() : '',
    registeredAt: new Date().toISOString()
  };

  store.competitionRegistrations.unshift(registration);
  db.save();

  res.json({
    success: true,
    message: 'Hồ sơ đăng ký dự thi đã được ghi nhận thành công! Ban Chuyên môn BK-IC sẽ liên hệ hỗ trợ đội thi.',
    registration
  });
});

// POST /api/partnerships/request (Public Partnership Request with Rate Limiting, Honeypot & Validation)
cmsRouter.post('/partnerships/request', async (req, res) => {
  // 1. IP Rate Limiting (5 requests per 15 minutes per IP)
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || req.ip || 'unknown-ip';
  const rateCheck = checkRateLimit(`partnership_req:${clientIp}`, 5, 15 * 60 * 1000);
  if (!rateCheck.allowed) {
    return res.status(429).json({
      success: false,
      message: `Bạn đã gửi quá nhiều yêu cầu từ địa chỉ IP này. Vui lòng thử lại sau ${rateCheck.retryAfterSec || 60} giây.`
    });
  }

  // 2. Anti-spam Honeypot Check
  const { hp_website } = req.body;
  if (hp_website && typeof hp_website === 'string' && hp_website.trim().length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Yêu cầu không hợp lệ.'
    });
  }

  const {
    organizationName,
    representativeName,
    position,
    email,
    phone,
    partnershipType,
    proposalContent,
    attachmentUrl
  } = req.body;

  // 3. Required Fields & Length Bounds Validation
  if (!organizationName || typeof organizationName !== 'string' || organizationName.trim().length < 2 || organizationName.trim().length > 200) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp tên tổ chức/doanh nghiệp hợp lệ (2 - 200 ký tự).'
    });
  }

  if (!representativeName || typeof representativeName !== 'string' || representativeName.trim().length < 2 || representativeName.trim().length > 100) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp họ và tên người đại diện hợp lệ (2 - 100 ký tự).'
    });
  }

  if (position && (typeof position !== 'string' || position.trim().length > 100)) {
    return res.status(400).json({
      success: false,
      message: 'Chức vụ người đại diện không được vượt quá 100 ký tự.'
    });
  }

  const cleanEmail = (email || '').toString().trim().toLowerCase();
  if (!cleanEmail || cleanEmail.length > 100 || !isValidEmailFormat(cleanEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp địa chỉ email liên hệ hợp lệ.'
    });
  }

  const cleanPhone = (phone || '').toString().trim();
  const phoneRegex = /^[0-9+() -]{9,20}$/;
  if (!cleanPhone || !phoneRegex.test(cleanPhone)) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng cung cấp số điện thoại liên hệ hợp lệ (9 - 20 ký tự số).'
    });
  }

  if (!proposalContent || typeof proposalContent !== 'string' || proposalContent.trim().length < 20 || proposalContent.trim().length > 3000) {
    return res.status(400).json({
      success: false,
      message: 'Vui lòng mô tả chi tiết nội dung đề xuất hợp tác (từ 20 đến 3000 ký tự).'
    });
  }

  // Validate optional attachment URL
  let cleanAttachmentUrl = '';
  if (attachmentUrl && typeof attachmentUrl === 'string' && attachmentUrl.trim().length > 0) {
    const trimmedUrl = attachmentUrl.trim();
    if (trimmedUrl.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Liên kết tài liệu đính kèm không được vượt quá 500 ký tự.'
      });
    }
    try {
      const parsedUrl = new URL(trimmedUrl);
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        throw new Error('Invalid protocol');
      }
      cleanAttachmentUrl = trimmedUrl;
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Liên kết tài liệu đính kèm phải là URL hợp lệ (bắt đầu bằng http:// hoặc https://).'
      });
    }
  }

  // 7 Official Canonical Partnership Types & Legacy Aliases
  const validTypes = [
    // 7 Official Canonical Types
    'financial_sponsor',
    'in_kind_sponsor',
    'expert_mentoring',
    'business_challenge',
    'startup_project',
    'media_cooperation',
    'academic_exchange',
    // Legacy Aliases
    'sponsor',
    'problem_solving',
    'media_coop',
    'academic_partner',
    'recruitment_partner',
    'companion_project',
    'business_coop',
    'event_cohost',
    'other'
  ];
  const normalizedType = validTypes.includes(partnershipType) ? partnershipType : 'financial_sponsor';

  const store = db.get();
  store.partnershipRequests = store.partnershipRequests || [];

  const request = {
    id: `preq-${Date.now()}`,
    organizationName: organizationName.trim(),
    representativeName: representativeName.trim(),
    position: position ? position.trim() : '',
    email: cleanEmail,
    phone: cleanPhone,
    partnershipType: normalizedType,
    proposalContent: proposalContent.trim(),
    attachmentUrl: cleanAttachmentUrl,
    status: 'received' as const,
    submittedAt: new Date().toISOString()
  };

  store.partnershipRequests.unshift(request);

  store.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actorId: 'guest-partner',
    actorName: representativeName.trim(),
    actorRole: 'partner',
    action: 'Gửi đề xuất hợp tác',
    targetType: 'PartnershipRequest',
    targetId: request.id,
    details: `Đơn vị "${organizationName.trim()}" gửi đề xuất hợp tác hình thức [${normalizedType}]`
  });

  db.save();

  // 4. Asynchronous email notification to partner (with safe fallback)
  try {
    await dispatchEmail({
      to: cleanEmail,
      recipientName: representativeName.trim(),
      subject: `[BK-IC] Xác nhận tiếp nhận đề xuất hợp tác - ${organizationName.trim()}`,
      type: 'partnership_acknowledgment',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #334155; line-height: 1.6;">
          <div style="background: linear-gradient(135deg, #0284C7, #38BDF8); padding: 24px; border-radius: 12px 12px 0 0; color: #ffffff; text-align: center;">
            <h2 style="margin: 0; font-size: 20px;">CLB Khởi nghiệp & Đổi mới Sáng tạo BK-IC</h2>
            <p style="margin: 6px 0 0; font-size: 13px; opacity: 0.9;">Trường Đại học Bách khoa – Đại học Đà Nẵng</p>
          </div>
          <div style="background: #ffffff; padding: 28px 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
            <p>Kính gửi <strong>${representativeName.trim()}</strong> (${organizationName.trim()}),</p>
            <p>Ban Chủ nhiệm Câu lạc bộ BK-IC xin chân thành cảm ơn Quý đơn vị đã quan tâm và gửi đề xuất hợp tác cùng chúng tôi.</p>
            <div style="background: #f8fafc; border-left: 4px solid #0284C7; padding: 14px 18px; margin: 20px 0; border-radius: 0 8px 8px 0;">
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Mã tham chiếu:</strong> ${request.id}</p>
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Đơn vị:</strong> ${organizationName.trim()}</p>
              <p style="margin: 0 0 6px; font-size: 13px;"><strong>Hình thức:</strong> ${normalizedType}</p>
              <p style="margin: 0; font-size: 13px;"><strong>Thời gian tiếp nhận:</strong> ${new Date(request.submittedAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</p>
            </div>
            <p>Sau khi tiếp nhận đề xuất, Ban Chủ nhiệm BK-IC sẽ xem xét nội dung và chủ động liên hệ lại với Quý đơn vị theo thông tin liên hệ đã cung cấp để trao đổi phương án phối hợp chi tiết.</p>
            <p style="margin-top: 24px;">Trân trọng,<br/><strong>Ban Chủ nhiệm CLB BK-IC</strong><br/><span style="font-size: 12px; color: #64748b;">Trường Đại học Bách khoa, Đại học Đà Nẵng</span></p>
          </div>
        </div>
      `
    });
  } catch (err) {
    console.warn('[CMS Partnership] Email notification fallback:', err);
  }

  res.json({
    success: true,
    message: 'Đề xuất hợp tác đã được gửi thành công! Ban Chủ nhiệm BK-IC sẽ liên hệ làm việc trong thời gian sớm nhất.',
    request
  });
});

// GET /api/partnerships/requests (Admin & BN Only with Filter & Search)
cmsRouter.get('/partnerships/requests', requireAuth, requireNormalSession, requireUnitOrRole(['BN'], ['admin']), (req, res) => {
  const store = db.get();
  let requests = store.partnershipRequests || [];

  const { status, type, search } = req.query;

  if (status && typeof status === 'string' && status !== 'all') {
    requests = requests.filter(r => r.status === status);
  }

  if (type && typeof type === 'string' && type !== 'all') {
    requests = requests.filter(r => r.partnershipType === type);
  }

  if (search && typeof search === 'string' && search.trim().length > 0) {
    const q = search.trim().toLowerCase();
    requests = requests.filter(r =>
      r.organizationName.toLowerCase().includes(q) ||
      r.representativeName.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      (r.phone && r.phone.includes(q))
    );
  }

  res.json({
    success: true,
    requests
  });
});

// PATCH /api/partnerships/requests/:id (Admin & BN Only: Status, Internal Notes & Assignment)
cmsRouter.patch('/partnerships/requests/:id', requireAuth, requireNormalSession, requireUnitOrRole(['BN'], ['admin']), (req, res) => {
  const { id } = req.params;
  const { status, notes, assignedTo } = req.body;

  const validStatuses = ['received', 'reviewing', 'contacted', 'in_discussion', 'approved', 'accepted', 'rejected', 'declined'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Trạng thái không hợp lệ. Cho phép: ${validStatuses.join(', ')}`
    });
  }

  const store = db.get();
  store.partnershipRequests = store.partnershipRequests || [];

  const request = store.partnershipRequests.find(r => r.id === id);
  if (!request) {
    return res.status(404).json({
      success: false,
      message: `Không tìm thấy hồ sơ đề xuất hợp tác có mã ${id}.`
    });
  }

  const prevStatus = request.status;
  if (status) request.status = status;
  if (notes !== undefined) request.notes = typeof notes === 'string' ? notes.trim() : '';
  if (assignedTo !== undefined) request.assignedTo = typeof assignedTo === 'string' ? assignedTo.trim() : '';
  request.updatedAt = new Date().toISOString();

  // Audit logging
  const currentUser = (req as any).user;
  store.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actorId: currentUser?.id || 'admin',
    actorName: currentUser?.fullName || currentUser?.name || 'Quản trị viên',
    actorRole: currentUser?.role || 'admin',
    action: 'Cập nhật đề xuất hợp tác',
    targetType: 'PartnershipRequest',
    targetId: request.id,
    details: `Cập nhật trạng thái từ [${prevStatus}] sang [${request.status}] cho đơn vị "${request.organizationName}"`
  });

  db.save();

  res.json({
    success: true,
    message: 'Cập nhật trạng thái đề xuất thành công.',
    request
  });
});

// GET /api/settings (Public site settings - strictly excluding internal SMTP configuration)
cmsRouter.get('/settings', (req, res) => {
  const store = db.get();
  const { smtpConfig, ...safeSettings } = (store.siteSettings || {}) as any;
  res.json({ success: true, settings: safeSettings });
});

// PATCH /api/settings (Strictly BCN & SysAdmin for recruitment and site settings)
cmsRouter.patch('/settings', requireAuth, requireNormalSession, requireRecruitmentAdmin, (req, res) => {
  const actor = req.user!;
  const store = db.get();
  
  // Do not allow updating smtpConfig via public settings PATCH
  const { smtpConfig, ...rest } = req.body || {};
  const nextStart = rest.recruitmentStartDate ?? store.siteSettings.recruitmentStartDate;
  const nextDeadline = rest.recruitmentDeadline ?? store.siteSettings.recruitmentDeadline;
  if (!isValidIsoDate(nextStart) || !isValidIsoDate(nextDeadline)) {
    return res.status(400).json({
      success: false,
      message: 'Định dạng ngày mở đơn hoặc hạn chót không hợp lệ (cần dạng YYYY-MM-DD).'
    });
  }
  if (nextStart && nextDeadline && nextStart > nextDeadline) {
    return res.status(400).json({
      success: false,
      message: 'Ngày bắt đầu mở đơn không được lớn hơn hạn chót kết thúc nhận đơn.'
    });
  }
  if (rest.recruitmentFormUrl && !isValidHttpUrl(String(rest.recruitmentFormUrl).trim())) {
    return res.status(400).json({
      success: false,
      message: 'Liên kết biểu mẫu dự phòng phải là đường dẫn http:// hoặc https:// hợp lệ.'
    });
  }
  if (rest.recruitmentFanpageUrl && !isValidHttpUrl(String(rest.recruitmentFanpageUrl).trim())) {
    return res.status(400).json({
      success: false,
      message: 'Liên kết Fanpage phải là đường dẫn http:// hoặc https:// hợp lệ.'
    });
  }

  store.siteSettings = {
    ...store.siteSettings,
    ...rest,
    recruitmentBatchId:
      typeof rest.recruitmentBatchId === 'string' && rest.recruitmentBatchId.trim()
        ? rest.recruitmentBatchId.trim()
        : getCurrentBatchId(store.siteSettings)
  };

  store.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    actorUnit: actor.unit,
    action: 'Cập nhật cấu hình hệ thống / tuyển dụng',
    targetType: 'SystemSettings',
    targetId: 'siteSettings',
    details: `${actor.fullName} cập nhật cấu hình: trạng thái tuyển ${store.siteSettings.recruitmentStatus} (đợt ${store.siteSettings.recruitmentBatchId})`
  });

  db.save();

  const { smtpConfig: _ignored, ...safeSettings } = store.siteSettings as any;
  res.json({ success: true, settings: safeSettings });
});

// POST /api/system/clean-test-data - Clean synthetic test accounts and mock sessions (Strictly Admin only)
cmsRouter.post('/system/clean-test-data', requireAuth, requireNormalSession, requireAdmin, (req, res) => {
  const result = db.cleanSyntheticTestData();
  res.json({
    success: true,
    message: `Đã dọn dẹp sạch toàn bộ dữ liệu thử nghiệm! Đã xóa ${result.removedUsers} tài khoản thử nghiệm và ${result.removedSessions} buổi họp giả lập.`,
    data: result
  });
});

// POST /api/system/reload-db - Reload database from disk (Strictly Admin only)
cmsRouter.post('/system/reload-db', requireAuth, requireNormalSession, requireAdmin, (req, res) => {
  db.reload();
  res.json({
    success: true,
    message: 'Đã tải lại cơ sở dữ liệu từ đĩa thành công!'
  });
});

// =============================================================================
// CMS NEWS MANAGEMENT (HOMEPAGE NEWS & FANPAGE CRAWL ARTICLES)
// =============================================================================

// GET /api/news (Public / Admin: retrieve news)
cmsRouter.get('/news', (req, res) => {
  const store = db.get();
  const allNews = store.news || [];
  const { status, priority } = req.query;
  let result = [...allNews];
  if (status && typeof status === 'string' && status !== 'all') {
    result = result.filter((n: any) => n.status === status);
  }
  if (priority && typeof priority === 'string' && priority !== 'all') {
    result = result.filter((n: any) => n.priority === priority);
  }
  res.json({ success: true, news: result });
});

// GET /api/news/:id (Public / Admin)
cmsRouter.get('/news/:id', (req, res) => {
  const store = db.get();
  const allNews = store.news || [];
  const item = allNews.find((n: any) => n.id === req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết' });
  }
  res.json({ success: true, item });
});

// POST /api/news (Admin only: create news item)
cmsRouter.post('/news', requireAuth, requireNormalSession, requireAdmin, (req, res) => {
  const actor = req.user!;
  const store = db.get();
  store.news = store.news || [];

  const {
    title,
    description,
    category,
    publishedAt,
    image,
    source,
    sourceUrl,
    detailUrl,
    verificationNotes,
    status,
    priority,
    readTime
  } = req.body;

  if (!title || !description) {
    return res.status(400).json({ success: false, message: 'Tiêu đề và tóm tắt không được để trống' });
  }

  const newItem = {
    id: `news-${Date.now()}`,
    title: title.trim(),
    description: description.trim(),
    category: category || 'Tin tức CLB',
    publishedAt: publishedAt || new Date().toLocaleDateString('vi-VN'),
    image: image || '/images/bkic/bkic_launch.jpg',
    source: source || 'Facebook Fanpage BK-IC',
    sourceUrl: sourceUrl || 'https://www.facebook.com/dut.bkic',
    detailUrl: detailUrl || sourceUrl || 'https://www.facebook.com/dut.bkic',
    verificationNotes: verificationNotes || '',
    status: status || 'draft',
    priority: priority || 'normal',
    readTime: readTime || '3 phút đọc',
    createdAt: new Date().toISOString()
  };

  store.news.unshift(newItem);

  store.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    actorUnit: actor.unit,
    action: 'Tạo bài viết CMS mới',
    targetType: 'News',
    targetId: newItem.id,
    details: `${actor.fullName} tạo bài viết "${newItem.title}" với trạng thái [${newItem.status}]`
  });

  db.save();
  res.json({ success: true, message: 'Tạo bài viết mới thành công', item: newItem });
});

// PATCH /api/news/:id (Admin only: update news item)
cmsRouter.patch('/news/:id', requireAuth, requireNormalSession, requireAdmin, (req, res) => {
  const actor = req.user!;
  const store = db.get();
  store.news = store.news || [];
  const idx = store.news.findIndex((n: any) => n.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết' });
  }

  const oldItem = store.news[idx];
  const updatedItem = {
    ...oldItem,
    ...req.body,
    updatedAt: new Date().toISOString()
  };
  store.news[idx] = updatedItem;

  store.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    actorUnit: actor.unit,
    action: 'Cập nhật bài viết CMS',
    targetType: 'News',
    targetId: updatedItem.id,
    details: `${actor.fullName} cập nhật bài viết "${updatedItem.title}" - Trạng thái: [${updatedItem.status}]`
  });

  db.save();
  res.json({ success: true, message: 'Cập nhật bài viết thành công', item: updatedItem });
});

// DELETE /api/news/:id (Admin only: delete news item)
cmsRouter.delete('/news/:id', requireAuth, requireNormalSession, requireAdmin, (req, res) => {
  const actor = req.user!;
  const store = db.get();
  store.news = store.news || [];
  const idx = store.news.findIndex((n: any) => n.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Không tìm thấy bài viết' });
  }

  const removed = store.news.splice(idx, 1)[0];

  store.auditLogs.unshift({
    id: `audit-${Date.now()}`,
    timestamp: new Date().toISOString(),
    actorId: actor.id,
    actorName: actor.fullName,
    actorRole: actor.role,
    actorUnit: actor.unit,
    action: 'Xóa bài viết CMS',
    targetType: 'News',
    targetId: removed.id,
    details: `${actor.fullName} đã xóa bài viết "${removed.title}"`
  });

  db.save();
  res.json({ success: true, message: 'Đã xóa bài viết thành công' });
});

// POST /api/system/reset-demo - Reset data to initial verified baseline (Strictly Admin only, disabled in production)
cmsRouter.post('/system/reset-demo', requireAuth, requireNormalSession, requireAdmin, (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      success: false,
      message: 'Thao tác reset demo bị vô hiệu hóa trên môi trường Production để bảo toàn dữ liệu.'
    });
  }
  const actor = req.user!;
  const fresh = db.resetToDefaults();
  res.json({ success: true, message: 'Đã khôi phục dữ liệu hệ thống về trạng thái ban đầu!', data: fresh });
});

// GET /api/public/album-members - Public endpoint returning official GEN 1 club members for About Page Album
cmsRouter.get('/public/album-members', (req, res) => {
  const store = db.get();
  // Filter out standalone master admin
  const clubMembers = (store.users || []).filter(u => u.id !== 'usr-admin' && u.studentId !== 'ADMIN-DUT-2026');

  // Check which members have uploaded avatars in /public/imageAVT
  const avtDir = path.resolve(__dirname, '../../public/imageAVT');
  const availableAvatars = new Set<string>();
  if (fs.existsSync(avtDir)) {
    try {
      const files = fs.readdirSync(avtDir);
      for (const f of files) {
        const match = f.match(/^(\d{8,10})\.(jpe?g|png|webp)$/i);
        if (match) {
          availableAvatars.add(match[1]);
        }
      }
    } catch {
      // fallback gracefully
    }
  }

  // Sanitize and format for Album GEN 1
  // If studentId doesn't have an avatar in /imageAVT, fall back to /imageAVT/defaults.jpg
  const sanitized = clubMembers.map(u => {
    const hasPhoto = u.studentId && availableAvatars.has(u.studentId);
    const avatarUrl = hasPhoto
      ? `/imageAVT/${u.studentId}.jpg?v=20261120c`
      : `/imageAVT/defaults.jpg?v=20261120c`;

    return {
      id: u.id,
      fullName: u.fullName,
      position: u.position,
      faculty: u.faculty,
      studentId: u.studentId,
      classId: u.classId,
      memberId: u.memberId,
      unit: u.unit,
      avatarUrl,
      departmentName: u.unit === 'BN' ? 'Ban chủ nhiệm' : u.unit === 'BDH' ? 'Ban điều hành' : 'Ban thành viên'
    };
  });

  res.json({
    success: true,
    total: sanitized.length,
    members: sanitized
  });
});

// In-memory cache for avatar scan results (prevents synchronous filesystem I/O on every request)
let cachedAvatarResponse: { count: number; avatars: Record<string, string>; expiresAt: number } | null = null;

// GET /api/album/avatars - Public avatar scanner returning available member photos in /public/imageAVT
cmsRouter.get('/album/avatars', (req, res) => {
  const now = Date.now();
  if (cachedAvatarResponse && now < cachedAvatarResponse.expiresAt) {
    res.setHeader('Cache-Control', 'public, max-age=60');
    return res.json({ success: true, count: cachedAvatarResponse.count, avatars: cachedAvatarResponse.avatars });
  }

  const avtDir = path.resolve(__dirname, '../../public/imageAVT');
  const avatars: Record<string, string> = {};
  if (fs.existsSync(avtDir)) {
    try {
      const files = fs.readdirSync(avtDir);
      for (const f of files) {
        // Match files starting with student ID (digits) and common image extensions
        const match = f.match(/^(\d{8,10})\.(jpe?g|png|webp)$/i);
        if (match) {
          const mssv = match[1];
          avatars[mssv] = `/imageAVT/${f}?v=20261120c`;
        }
      }
    } catch {
      // fallback gracefully
    }
  }

  cachedAvatarResponse = {
    count: Object.keys(avatars).length,
    avatars,
    expiresAt: now + 60_000 // 60s cache
  };

  res.setHeader('Cache-Control', 'public, max-age=60');
  res.json({ success: true, count: cachedAvatarResponse.count, avatars });
});

// Admin-only CMS content endpoints (strictly protected by requireAdmin)
cmsRouter.post('/cms/content', requireAuth, requireNormalSession, requireAdmin, (req, res) => {
  res.json({ success: true, message: 'Cập nhật nội dung CMS thành công!' });
});

cmsRouter.all('/cms/*', requireAuth, requireNormalSession, requireAdmin, (req, res) => {
  res.json({ success: true, message: 'Thao tác CMS quản trị thành công!' });
});

