// BK-IC Member Recruitment Application (2-Step Official Form), Waitlist & Secure 3-Round Status Tracker Page
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Clock,
  Calendar,
  MapPin,
  Copy,
  Check,
  AlertCircle,
  Bell,
  Search,
  ExternalLink,
  Mail,
  FileCheck2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { extractAcademicYear } from '../utils/academicYear';
import { getRecruitmentPhase, formatVNDateDisplay } from '../utils/recruitmentSchedule';
import { PageHeroBanner } from '../components/layout/PageHeroBanner';
import { PageContentCanvas } from '../components/layout/PageContentCanvas';
import { ScrollReveal } from '../components/effects/ScrollReveal';
import { ActivityCountdown } from '../components/activities/ActivityCountdown';
import type { ApplicationStatus } from '../types';

const DUT_FACULTY_SUGGESTIONS = [
  'Khoa Công nghệ Thông tin',
  'Khoa Điện tử và Trí tuệ nhân tạo',
  'Khoa Điện tử - Viễn thông',
  'Khoa Điện',
  'Khoa Cơ khí',
  'Khoa Cơ khí Giao thông',
  'Khoa Quản lý Dự án',
  'Khoa Kiến trúc',
  'Khoa Xây dựng Dân dụng & Công nghiệp',
  'Khoa Xây dựng Cầu - Đường',
  'Khoa Xây dựng Công trình Thủy',
  'Khoa Hóa',
  'Khoa Môi trường',
  'Khoa Khoa học Công nghệ Tiên tiến (FAST)',
  'Khoa Công nghệ Nhiệt - Điện lạnh'
];

interface TrackedApplication {
  id: string;
  fullName: string;
  studentId: string;
  faculty: string;
  classId: string;
  status: ApplicationStatus;
  submittedAt: string;
  recruitmentBatch?: string;
  interview?: {
    date: string;
    time: string;
    location: string;
    notes?: string;
  } | null;
}

const EMPTY_FORM = {
  // Phần 1 / 2 — Thông tin cá nhân
  fullName: '',
  studentId: '',
  gender: '' as '' | 'Nam' | 'Nữ',
  classId: '',
  major: '',
  faculty: '',
  school: 'Trường Đại học Bách khoa – Đại học Đà Nẵng',
  dateOfBirth: '',
  address: '',
  email: '',
  phone: '',
  facebookUrl: '',
  // Phần 2 / 2 — KỸ NĂNG, THÀNH TỰU
  skills: '',
  featuredProject: '',
  motivation: ''
};

const LAST_SUBMITTED_STORAGE_KEY = 'bkic_last_submitted_application';

type SubmittedApplicationReceipt = {
  code: string;
  studentId: string;
  email: string;
  message: string;
  emailSent?: boolean;
};

function loadSavedReceipt(): SubmittedApplicationReceipt | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(LAST_SUBMITTED_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.code === 'string' && typeof parsed.studentId === 'string') {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export const JoinPage: React.FC = () => {
  const { submitApplication, siteSettings } = useApp();
  const [searchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'track' ? 'track' : 'apply';
  const [activeTab, setActiveTab] = useState<'apply' | 'track'>(initialTab);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  // 2-Step Application Form State (matching BK-IC official CV form)
  const [formStep, setFormStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitErrorCode, setSubmitErrorCode] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<SubmittedApplicationReceipt | null>(() => loadSavedReceipt());
  const [copiedCode, setCopiedCode] = useState(false);

  const persistSubmittedResult = (receipt: SubmittedApplicationReceipt | null) => {
    setSubmittedResult(receipt);
    if (typeof window !== 'undefined') {
      try {
        if (receipt) {
          window.sessionStorage.setItem(LAST_SUBMITTED_STORAGE_KEY, JSON.stringify(receipt));
        } else {
          window.sessionStorage.removeItem(LAST_SUBMITTED_STORAGE_KEY);
        }
      } catch {
        // ignore storage errors
      }
    }
  };

  // Waitlist State (for closed / scheduled / expired phases)
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistName, setWaitlistName] = useState('');
  const [waitlistMssv, setWaitlistMssv] = useState('');
  const [waitlistSubmitting, setWaitlistSubmitting] = useState(false);
  const [waitlistFeedback, setWaitlistFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Secure Tracker State (MSSV + Application Code)
  const [trackStudentId, setTrackStudentId] = useState(() => searchParams.get('mssv') || '');
  const [trackCode, setTrackCode] = useState(() => searchParams.get('code') || '');
  const [isTracking, setIsTracking] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackedApp, setTrackedApp] = useState<TrackedApplication | null>(null);

  const phaseInfo = getRecruitmentPhase(siteSettings, new Date(nowTick));
  const fanpageUrl = siteSettings.recruitmentFanpageUrl || 'https://www.facebook.com/dut.bkic';
  const backupFormUrl = siteSettings.recruitmentFormUrl?.trim() || '';

  const performTrackLookup = async (mssv: string, code: string) => {
    setTrackError(null);
    setTrackedApp(null);
    if (!mssv.trim() || !code.trim()) {
      setTrackError('Vui lòng nhập đầy đủ cả MSSV và Mã hồ sơ để tra cứu.');
      return;
    }
    setIsTracking(true);
    try {
      const res = await api.cms.trackApplication({
        studentId: mssv.trim(),
        applicationCode: code.trim()
      });
      setTrackedApp(res.application);
    } catch (err: any) {
      setTrackError(err?.message || 'Không tìm thấy hồ sơ phù hợp. Vui lòng kiểm tra lại MSSV và Mã hồ sơ.');
    } finally {
      setIsTracking(false);
    }
  };

  useEffect(() => {
    const qTab = searchParams.get('tab');
    const qCode = searchParams.get('code');
    const qMssv = searchParams.get('mssv');
    if (qTab === 'track') {
      setActiveTab('track');
      if (qCode && qMssv) {
        setTrackCode(qCode);
        setTrackStudentId(qMssv);
        performTrackLookup(qMssv, qCode);
      }
    }
  }, [searchParams]);

  const validatePart1 = (): string | null => {
    if (!formData.fullName.trim()) return 'Vui lòng nhập Họ và tên.';
    if (!formData.studentId.trim()) return 'Vui lòng nhập Mã số sinh viên.';
    if (!formData.gender) return 'Vui lòng chọn Giới tính (Nam hoặc Nữ).';
    if (!formData.classId.trim()) return 'Vui lòng nhập Lớp sinh hoạt.';
    if (!formData.major.trim()) return 'Vui lòng nhập Ngành học.';
    if (!formData.faculty.trim()) return 'Vui lòng nhập Khoa.';
    if (!formData.school.trim()) return 'Vui lòng nhập Trường.';
    if (!formData.dateOfBirth.trim()) return 'Vui lòng chọn Ngày tháng năm sinh.';
    if (!formData.address.trim()) return 'Vui lòng nhập Địa chỉ.';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      return 'Vui lòng nhập địa chỉ Email hợp lệ.';
    }
    if (!formData.phone.trim() || !/^[0-9+\-\s().]{8,20}$/.test(formData.phone.trim())) {
      return 'Vui lòng nhập Số điện thoại liên lạc hợp lệ (8–20 ký tự số).';
    }
    if (!formData.facebookUrl.trim()) return 'Vui lòng nhập Link Facebook của bạn.';
    return null;
  };

  const handleNextStep = () => {
    setSubmitError(null);
    setSubmitErrorCode(null);
    const err = validatePart1();
    if (err) {
      setSubmitError(err);
      return;
    }
    setFormStep(2);
    window.scrollTo({ top: 220, behavior: 'smooth' });
  };

  const handleApplicationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitErrorCode(null);

    if (formStep === 1) {
      handleNextStep();
      return;
    }

    const part1Err = validatePart1();
    if (part1Err) {
      setFormStep(1);
      setSubmitError(part1Err);
      return;
    }

    if (!formData.skills.trim()) {
      setSubmitError('Vui lòng liệt kê những kỹ năng mềm mà bạn có (*).');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitApplication({
        fullName: formData.fullName.trim(),
        studentId: formData.studentId.trim(),
        gender: formData.gender,
        classId: formData.classId.trim(),
        academicYear: extractAcademicYear(formData.classId),
        major: formData.major.trim(),
        faculty: formData.faculty.trim(),
        school: formData.school.trim(),
        dateOfBirth: formData.dateOfBirth.trim(),
        address: formData.address.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        facebookUrl: formData.facebookUrl.trim(),
        skills: formData.skills.trim(),
        featuredProject: formData.featuredProject.trim() || undefined,
        motivation: formData.motivation.trim()
      });

      persistSubmittedResult({
        code: result.application.id,
        studentId: result.application.studentId,
        email: result.application.email,
        message: result.message,
        emailSent: result.emailDelivery?.deliveryMethod === 'smtp' && result.emailDelivery?.success
      });
      window.scrollTo({ top: 180, behavior: 'smooth' });

      try {
        confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      } catch {
        // optional celebration effect
      }
    } catch (err: any) {
      setSubmitErrorCode(err?.data?.code || err?.code || null);
      setSubmitError(err?.message || 'Không thể gửi đơn ứng tuyển vào lúc này. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistFeedback(null);
    if (!waitlistEmail.trim()) {
      setWaitlistFeedback({ type: 'error', text: 'Vui lòng nhập địa chỉ email của bạn.' });
      return;
    }

    setWaitlistSubmitting(true);
    try {
      const res = await api.cms.joinRecruitmentWaitlist({
        email: waitlistEmail.trim(),
        fullName: waitlistName.trim() || undefined,
        studentId: waitlistMssv.trim() || undefined
      });
      setWaitlistFeedback({ type: 'success', text: res.message });
      setWaitlistEmail('');
      setWaitlistName('');
      setWaitlistMssv('');
    } catch (err: any) {
      setWaitlistFeedback({
        type: 'error',
        text: err?.message || 'Không thể đăng ký nhận thông báo. Vui lòng kiểm tra lại email.'
      });
    } finally {
      setWaitlistSubmitting(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // clipboard fallback ignored
    }
  };

  const renderTrackerStepper = (app: TrackedApplication) => {
    const normalized = app.status === 'under_review' ? 'interview_invited' : app.status;
    const isInvited = normalized === 'interview_invited';
    const isApproved = normalized === 'approved';
    const isRejected = normalized === 'rejected';

    const steps = [
      {
        num: '01',
        title: 'Nộp hồ sơ trực tuyến',
        desc: `Đã tiếp nhận ngày ${new Date(app.submittedAt).toLocaleDateString('vi-VN')}`,
        state: 'done' as const
      },
      {
        num: '02',
        title: 'Phỏng vấn trực tiếp',
        desc: isInvited
          ? 'Đã duyệt — Xem lịch bên dưới'
          : isApproved
            ? 'Đã hoàn thành phỏng vấn'
            : isRejected
              ? 'Kết thúc quá trình xét tuyển'
              : 'Đang chờ BCN xét duyệt hồ sơ',
        state: isApproved ? ('done' as const) : isInvited ? ('active' as const) : ('upcoming' as const)
      },
      {
        num: '03',
        title: 'Công nhận Thành viên',
        desc: isApproved
          ? 'Chúc mừng bạn đã trúng tuyển!'
          : isRejected
            ? 'Chưa phù hợp đợt tuyển này'
            : 'Chờ kết quả sau phỏng vấn',
        state: isApproved ? ('done' as const) : isRejected ? ('rejected' as const) : ('upcoming' as const)
      }
    ];

    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {steps.map(step => {
          const cardStyles =
            step.state === 'done'
              ? 'border-emerald-200 bg-emerald-50/70'
              : step.state === 'active'
                ? 'border-[#38BDF8] bg-[#F0F8FF] ring-1 ring-[#38BDF8]/30'
                : step.state === 'rejected'
                  ? 'border-rose-200 bg-rose-50/60'
                  : 'border-slate-200 bg-white';
          const badgeStyles =
            step.state === 'done'
              ? 'bg-emerald-600 text-white'
              : step.state === 'active'
                ? 'bg-[#0284C7] text-white'
                : step.state === 'rejected'
                  ? 'bg-rose-500 text-white'
                  : 'bg-slate-200 text-slate-600';

          return (
            <div key={step.num} className={`rounded-2xl border p-4 space-y-2 ${cardStyles}`}>
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${badgeStyles}`}>
                  Vòng {step.num}
                </span>
                {step.state === 'done' && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                {step.state === 'active' && <Clock className="h-4 w-4 text-[#0284C7]" />}
              </div>
              <div className="font-bold text-sm text-[#0F172A]">{step.title}</div>
              <div className="text-xs text-slate-600 leading-relaxed">{step.desc}</div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen text-[#334155] selection:bg-sky-100 selection:text-[#0284C7] overflow-x-clip">
      <PageHeroBanner
        breadcrumbs={[{ label: 'Tuyển thành viên' }]}
        eyebrow={siteSettings.recruitmentTitle || 'CỔNG TUYỂN THÀNH VIÊN • BK-IC DUT'}
        title="Gia nhập Bách Khoa"
        titleHighlight="Innovation Club"
        subtitle="Ứng tuyển trực tuyến vào BK-IC — môi trường đổi mới sáng tạo, công nghệ và khởi nghiệp dành cho sinh viên Trường ĐH Bách khoa – ĐHĐN."
        actions={
          <div className="inline-flex p-1 bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl shadow-xs">
            <button
              type="button"
              onClick={() => setActiveTab('apply')}
              className={`px-4 sm:px-5 py-2.5 text-sm font-bold rounded-xl transition duration-200 cursor-pointer ${
                activeTab === 'apply'
                  ? 'bg-gradient-to-r from-white via-slate-100 to-sky-50 text-[#075985] shadow-xs'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Nộp đơn Ứng tuyển
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('track')}
              className={`px-4 sm:px-5 py-2.5 text-sm font-bold rounded-xl transition duration-200 cursor-pointer ${
                activeTab === 'track'
                  ? 'bg-gradient-to-r from-white via-slate-100 to-sky-50 text-[#075985] shadow-xs'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Tra cứu Hồ sơ
            </button>
          </div>
        }
      />

      <PageContentCanvas className="max-w-4xl">
        {/* TAB 1: APPLICATION / SCHEDULED / WAITLIST */}
        {activeTab === 'apply' && (
          <ScrollReveal direction="up" distance={20} duration={0.6}>
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-10 shadow-xs space-y-8">
              {phaseInfo.phase !== 'open' ? (
                <div className="space-y-8 py-2">
                  {/* Status Header */}
                  <div className="text-center space-y-4 max-w-xl mx-auto">
                    {phaseInfo.phase === 'scheduled' ? (
                      <>
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E0F2FE] text-[#075985] text-xs font-bold uppercase tracking-wider">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Sắp mở đợt tuyển thành viên</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                          {siteSettings.recruitmentTitle || 'Đợt tuyển thành viên mới sắp mở đơn!'}
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                          Cổng nộp đơn sẽ tự động mở vào lúc <strong>00:00 ngày {formatVNDateDisplay(siteSettings.recruitmentStartDate)}</strong> (giờ Việt Nam)
                          {siteSettings.recruitmentDeadline
                            ? ` và kéo dài đến hết ngày ${formatVNDateDisplay(siteSettings.recruitmentDeadline)}.`
                            : '.'}
                        </p>
                        {phaseInfo.startIso && (
                          <div className="pt-2 max-w-md mx-auto">
                            <ActivityCountdown
                              deadlineIso={phaseInfo.startIso}
                              label="Thời gian còn lại đến lúc mở cổng nộp đơn"
                              expiredLabel="Cổng nộp đơn đã mở!"
                              onExpire={() => setNowTick(Date.now())}
                            />
                          </div>
                        )}
                      </>
                    ) : phaseInfo.phase === 'expired' ? (
                      <>
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Đã hết hạn nhận hồ sơ</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                          Đợt tuyển thành viên vừa kết thúc
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                          Cảm ơn các bạn sinh viên đã quan tâm. Nếu bạn đã nộp hồ sơ, hãy dùng mục <strong>Tra cứu Hồ sơ</strong> để xem tiến độ phỏng vấn nhé.
                        </p>
                      </>
                    ) : (
                      <>
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider">
                          <Clock className="h-3.5 w-3.5" />
                          <span>Đợt tuyển đang đóng</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                          Chưa mở đợt tuyển thành viên mới
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                          Hiện tại chưa đến thời gian tiếp nhận hồ sơ mới. Để lại email bên dưới để nhận thông báo sớm nhất ngay khi BK-IC mở đơn!
                        </p>
                      </>
                    )}
                  </div>

                  {/* Early-Interest Waitlist Card */}
                  <div className="max-w-xl mx-auto rounded-2xl border border-[#BAE6FD] bg-[#F0F8FF]/80 p-5 sm:p-6 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="h-9 w-9 rounded-xl bg-[#0284C7] text-white flex items-center justify-center shrink-0">
                        <Bell className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-[#075985]">
                          Đăng ký nhận thông báo khi mở tuyển
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                          Chúng mình sẽ gửi email thông báo ngay khi cổng nộp đơn chính thức mở.
                        </p>
                      </div>
                    </div>

                    {waitlistFeedback && (
                      <div
                        className={`rounded-xl p-3 text-sm flex items-start gap-2 ${
                          waitlistFeedback.type === 'success'
                            ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                            : 'bg-rose-50 border border-rose-200 text-rose-700'
                        }`}
                      >
                        {waitlistFeedback.type === 'success' ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                        )}
                        <span>{waitlistFeedback.text}</span>
                      </div>
                    )}

                    <form onSubmit={handleWaitlistSubmit} className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Họ và tên (tùy chọn)"
                          value={waitlistName}
                          onChange={e => setWaitlistName(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="MSSV (tùy chọn)"
                          value={waitlistMssv}
                          onChange={e => setWaitlistMssv(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-800 focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="email"
                          required
                          placeholder="Nhập email của bạn (vd: ten@dut.udn.vn) *"
                          value={waitlistEmail}
                          onChange={e => setWaitlistEmail(e.target.value)}
                          className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={waitlistSubmitting}
                          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0284C7] text-white text-sm font-bold hover:bg-[#075985] transition disabled:opacity-60 cursor-pointer shrink-0"
                        >
                          {waitlistSubmitting ? 'Đang lưu...' : 'Nhận thông báo sớm'}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Secondary Actions */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                    <a
                      href={fanpageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#075985] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#0284C7] transition"
                    >
                      <span>Theo dõi Fanpage BK-IC</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveTab('track')}
                      className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                    >
                      <Search className="h-4 w-4" />
                      <span>Tra cứu hồ sơ đã nộp</span>
                    </button>
                  </div>
                </div>
              ) : submittedResult ? (
                <div className="text-center py-6 space-y-6 max-w-lg mx-auto">
                  <div className="h-14 w-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                      CẢM ƠN CÁC BẠN ĐÃ ĐIỀN ĐƠN
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      Cảm ơn các bạn đã quan tâm và dành thời gian cho Câu lạc bộ BK-IC. Mong rằng chúng ta sẽ đồng hành cùng nhau trong thời gian sắp tới!
                    </p>
                  </div>

                  {/* Application Code Copy Box */}
                  <div className="rounded-2xl bg-[#F0F8FF] border border-[#7DD3FC] p-5 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                      Mã hồ sơ tra cứu của bạn (hãy lưu lại)
                    </div>
                    <div className="flex items-center justify-center gap-3">
                      <span className="font-mono text-2xl sm:text-3xl font-black text-[#075985] tracking-wider">
                        {submittedResult.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyCode(submittedResult.code)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-[#BAE6FD] text-xs font-semibold text-[#075985] hover:bg-[#E0F2FE] transition cursor-pointer"
                      >
                        {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedCode ? 'Đã sao chép' : 'Sao chép'}</span>
                      </button>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center justify-center gap-1.5 pt-1">
                      <Mail className="h-3.5 w-3.5 text-[#0284C7]" />
                      <span>
                        {submittedResult.emailSent
                          ? `Đã gửi email xác nhận đến ${submittedResult.email}`
                          : `Hãy chụp màn hình hoặc lưu lại mã hồ sơ cùng MSSV ${submittedResult.studentId}`}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const mssv = submittedResult.studentId;
                        const code = submittedResult.code;
                        persistSubmittedResult(null);
                        setTrackStudentId(mssv);
                        setTrackCode(code);
                        setActiveTab('track');
                        performTrackLookup(mssv, code);
                      }}
                      className="w-full sm:w-auto min-h-[46px] rounded-xl bg-[#0284C7] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#075985] transition cursor-pointer"
                    >
                      Xem tiến độ hồ sơ ngay
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        persistSubmittedResult(null);
                        setFormStep(1);
                        setFormData(EMPTY_FORM);
                      }}
                      className="w-full sm:w-auto min-h-[46px] rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                    >
                      Nộp hồ sơ khác
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApplicationSubmit} className="space-y-7">
                  {/* Open Campaign Banner */}
                  <div className="rounded-2xl bg-[#F0F8FF] border border-[#BAE6FD] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-wider">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Đang mở tiếp nhận hồ sơ trực tuyến</span>
                      </div>
                      <p className="text-sm text-[#075985]">
                        Hồ sơ ứng tuyển chung vào <strong>BK-IC</strong> (không chia ban). Ứng viên vượt qua Vòng 1 sẽ nhận <strong>email mời phỏng vấn trực tiếp</strong>.
                      </p>
                    </div>
                    {phaseInfo.deadlineIso && (
                      <div className="shrink-0">
                        <ActivityCountdown
                          deadlineIso={phaseInfo.deadlineIso}
                          compact={true}
                          onExpire={() => setNowTick(Date.now())}
                        />
                      </div>
                    )}
                  </div>

                  {/* 2-Part Progress Indicator */}
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitError(null);
                        setFormStep(1);
                      }}
                      className={`text-left rounded-2xl border p-3.5 sm:p-4 transition cursor-pointer ${
                        formStep === 1
                          ? 'border-[#0284C7] bg-[#F0F8FF] shadow-xs'
                          : 'border-emerald-200 bg-emerald-50/50 hover:border-emerald-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                            formStep === 1 ? 'bg-[#0284C7] text-white' : 'bg-emerald-600 text-white'
                          }`}
                        >
                          Phần 1 / 2
                        </span>
                        {formStep === 2 && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                      </div>
                      <div className="text-sm font-extrabold text-[#0F172A]">Thông tin cá nhân</div>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextStep}
                      className={`text-left rounded-2xl border p-3.5 sm:p-4 transition cursor-pointer ${
                        formStep === 2
                          ? 'border-[#0284C7] bg-[#F0F8FF] shadow-xs'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                            formStep === 2 ? 'bg-[#0284C7] text-white' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          Phần 2 / 2
                        </span>
                      </div>
                      <div className="text-sm font-extrabold text-[#0F172A]">Kỹ năng, Thành tựu</div>
                    </button>
                  </div>

                  {submitError && (
                    <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700 flex items-start gap-2.5">
                      <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-500" />
                      <div className="space-y-1">
                        <div>{submitError}</div>
                        {submitErrorCode === 'DUPLICATE_APPLICATION' && (
                          <button
                            type="button"
                            onClick={() => {
                              setTrackStudentId(formData.studentId);
                              setActiveTab('track');
                            }}
                            className="text-xs font-bold text-[#0284C7] underline cursor-pointer"
                          >
                            Chuyển sang tab Tra cứu Hồ sơ →
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ====================================================
                      PHẦN 1 / 2 — THÔNG TIN CÁ NHÂN (12 trường chuẩn Form)
                  ==================================================== */}
                  {formStep === 1 && (
                    <div className="space-y-5">
                      <div className="border-b border-slate-100 pb-2.5">
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0284C7]">
                          Phần 1 / 2
                        </span>
                        <h3 className="text-xl font-extrabold text-[#0F172A]">
                          Thông tin cá nhân &amp; Liên hệ
                        </h3>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* 1. Họ và tên * */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Họ và tên <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Nguyễn Văn An"
                            value={formData.fullName}
                            onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 2. Mã số sinh viên * */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Mã số sinh viên <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Ví dụ: 102250342"
                            value={formData.studentId}
                            onChange={e => setFormData({ ...formData, studentId: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 3. Giới tính * */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Giới tính <span className="text-rose-500">*</span>
                          </label>
                          <div className="grid grid-cols-2 gap-2.5">
                            {(['Nam', 'Nữ'] as const).map(opt => (
                              <label
                                key={opt}
                                className={`flex items-center justify-center gap-2 min-h-[42px] rounded-xl border px-3.5 py-2 text-sm font-semibold cursor-pointer transition ${
                                  formData.gender === opt
                                    ? 'border-[#0284C7] bg-[#F0F8FF] text-[#075985]'
                                    : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="gender"
                                  value={opt}
                                  checked={formData.gender === opt}
                                  onChange={() => setFormData({ ...formData, gender: opt })}
                                  className="text-[#0284C7] focus:ring-[#0284C7] h-4 w-4"
                                />
                                <span>{opt}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* 4. Lớp sinh hoạt * */}
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-sm font-semibold text-slate-800">
                              Lớp sinh hoạt <span className="text-rose-500">*</span>
                            </label>
                            {formData.classId.trim() && (
                              <span className="text-xs font-bold text-[#0284C7] bg-[#F0F8FF] border border-[#BAE6FD] px-2 py-0.5 rounded-md">
                                Khóa {extractAcademicYear(formData.classId)}
                              </span>
                            )}
                          </div>
                          <input
                            type="text"
                            required
                            placeholder="VD: 25T_KHDL, 24T_CLC..."
                            value={formData.classId}
                            onChange={e => setFormData({ ...formData, classId: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 5. Ngành * */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Ngành <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="VD: Khoa học Dữ liệu & Trí tuệ nhân tạo"
                            value={formData.major}
                            onChange={e => setFormData({ ...formData, major: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 6. Khoa * (free input + DUT autocomplete suggestions) */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Khoa <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            list="dut-faculty-list"
                            placeholder="VD: Khoa Công nghệ Thông tin"
                            value={formData.faculty}
                            onChange={e => setFormData({ ...formData, faculty: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                          <datalist id="dut-faculty-list">
                            {DUT_FACULTY_SUGGESTIONS.map(f => (
                              <option key={f} value={f} />
                            ))}
                          </datalist>
                        </div>

                        {/* 7. Trường * */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Trường <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Trường Đại học Bách khoa – Đại học Đà Nẵng"
                            value={formData.school}
                            onChange={e => setFormData({ ...formData, school: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 8. Ngày tháng năm sinh * */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Ngày tháng năm sinh <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="date"
                            required
                            value={formData.dateOfBirth}
                            onChange={e => setFormData({ ...formData, dateOfBirth: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 9. Địa chỉ * */}
                        <div className="sm:col-span-2">
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Địa chỉ <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                            value={formData.address}
                            onChange={e => setFormData({ ...formData, address: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 10. Email * */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Email <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="an.nv@dut.udn.vn hoặc Gmail cá nhân"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 11. Số điện thoại liên lạc * */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Số điện thoại liên lạc <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="tel"
                            required
                            placeholder="0901 234 567"
                            value={formData.phone}
                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>

                        {/* 12. Link Facebook của bạn * */}
                        <div className="sm:col-span-2">
                          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                            Link Facebook của bạn <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="https://www.facebook.com/..."
                            value={formData.facebookUrl}
                            onChange={e => setFormData({ ...formData, facebookUrl: e.target.value })}
                            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#0284C7] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-xs sm:text-sm text-slate-500">
                          (<span className="text-rose-500">*</span>) Biểu thị câu hỏi bắt buộc
                        </span>
                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-7 py-3 text-sm font-bold text-white shadow-md shadow-sky-500/20 hover:bg-[#075985] transition cursor-pointer"
                        >
                          <span>Tiếp tục sang Phần 2: Kỹ năng, Thành tựu</span>
                          <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ====================================================
                      PHẦN 2 / 2 — KỸ NĂNG, THÀNH TỰU (3 câu hỏi chuẩn Form)
                  ==================================================== */}
                  {formStep === 2 && (
                    <div className="space-y-5">
                      <div className="border-b border-slate-100 pb-2.5">
                        <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#0284C7]">
                          Phần 2 / 2
                        </span>
                        <h3 className="text-xl font-extrabold text-[#0F172A]">
                          KỸ NĂNG, THÀNH TỰU
                        </h3>
                      </div>

                      {/* 13. Kỹ năng mềm * */}
                      <div>
                        <label className="block text-sm font-semibold text-slate-800 mb-1">
                          Hãy liệt kê những kỹ năng mềm mà bạn có <span className="text-rose-500">*</span>
                        </label>
                        <p className="text-xs text-slate-500 mb-2">
                          Ví dụ: Kỹ năng Thuyết trình, Kỹ năng Lãnh đạo,...
                        </p>
                        <textarea
                          required
                          rows={4}
                          placeholder="Chia sẻ các kỹ năng mềm, thế mạnh làm việc nhóm hoặc giao tiếp của bạn..."
                          value={formData.skills}
                          onChange={e => setFormData({ ...formData, skills: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-800 leading-relaxed focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>

                      {/* 14. Dự án đã từng tham gia (tùy chọn) */}
                      <div>
                        <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                          Hãy chia sẻ về một dự án đã từng tham gia mà bạn cảm thấy thú vị nhất. Hãy nêu rõ vai trò của bạn trong dự án đó và bài học bạn có được.
                        </label>
                        <textarea
                          rows={5}
                          placeholder="Kể về dự án, cuộc thi, hoạt động học thuật hoặc tình nguyện ấn tượng nhất với bạn (không bắt buộc)..."
                          value={formData.featuredProject}
                          onChange={e => setFormData({ ...formData, featuredProject: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-800 leading-relaxed focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>

                      {/* 15. Động lực vào BK-IC (tùy chọn) */}
                      <div>
                        <label className="block text-sm font-semibold text-slate-800 mb-1.5">
                          Điều gì đã thúc đẩy bạn đăng ký vào Câu lạc bộ BK-IC?
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Chia sẻ ngắn gọn điều khiến bạn muốn đồng hành cùng BK-IC (không bắt buộc)..."
                          value={formData.motivation}
                          onChange={e => setFormData({ ...formData, motivation: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 p-3.5 text-sm text-slate-800 leading-relaxed focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>

                      {/* Closing Thank-You Note (matching Google Form bottom section) */}
                      <div className="rounded-2xl bg-[#F0F8FF]/70 border border-[#BAE6FD] p-4 space-y-1">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-[#075985]">
                          CẢM ƠN CÁC BẠN ĐÃ ĐIỀN ĐƠN
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          Cảm ơn các bạn đã quan tâm và dành thời gian cho Câu lạc bộ BK-IC. Mong rằng chúng ta sẽ đồng hành cùng nhau trong thời gian sắp tới!
                        </p>
                      </div>

                      {/* Submit Footer */}
                      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setSubmitError(null);
                              setFormStep(1);
                              window.scrollTo({ top: 220, behavior: 'smooth' });
                            }}
                            className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                          >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Quay lại Phần 1</span>
                          </button>
                          {backupFormUrl && (
                            <a
                              href={backupFormUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-[#0284C7] font-semibold hover:underline text-center sm:text-left"
                            >
                              Hoặc mở biểu mẫu dự phòng
                            </a>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] px-8 py-3 text-sm font-bold text-white shadow-md shadow-sky-500/20 hover:bg-[#075985] transition disabled:opacity-60 cursor-pointer"
                        >
                          <FileCheck2 className="h-4 w-4" />
                          <span>{isSubmitting ? 'Đang gửi hồ sơ...' : 'Gửi đơn Ứng tuyển'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </ScrollReveal>
        )}

        {/* TAB 2: SECURE APPLICATION TRACKER */}
        {activeTab === 'track' && (
          <ScrollReveal direction="up" distance={20} duration={0.6}>
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-10 shadow-xs space-y-6">
              <div className="max-w-lg mx-auto text-center space-y-2">
                <h2 className="text-2xl font-extrabold text-[#0F172A]">
                  Tra cứu Tiến độ Hồ sơ Ứng tuyển
                </h2>
                <p className="text-sm text-slate-600">
                  Nhập <strong>MSSV</strong> và <strong>Mã hồ sơ</strong> (được gửi trong email xác nhận) để xem trạng thái xét duyệt và lịch phỏng vấn trực tiếp.
                </p>
              </div>

              <form
                onSubmit={e => {
                  e.preventDefault();
                  performTrackLookup(trackStudentId, trackCode);
                }}
                className="max-w-xl mx-auto grid grid-cols-1 sm:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  required
                  placeholder="MSSV (vd: 102250342)"
                  value={trackStudentId}
                  onChange={e => setTrackStudentId(e.target.value)}
                  className="sm:col-span-5 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-800 focus:border-[#0284C7] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Mã hồ sơ (vd: BKIC-26-A7K9)"
                  value={trackCode}
                  onChange={e => setTrackCode(e.target.value.toUpperCase())}
                  className="sm:col-span-4 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono uppercase text-slate-800 focus:border-[#0284C7] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isTracking}
                  className="sm:col-span-3 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#075985] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0284C7] transition disabled:opacity-60 cursor-pointer"
                >
                  <Search className="h-4 w-4" />
                  <span>{isTracking ? 'Đang tìm...' : 'Tra cứu'}</span>
                </button>
              </form>

              {trackError && (
                <div className="max-w-xl mx-auto rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 flex items-start gap-2.5">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-500" />
                  <span>{trackError}</span>
                </div>
              )}

              {trackedApp && (
                <div className="max-w-2xl mx-auto pt-2 space-y-5">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div>
                        <div className="text-xs font-mono font-bold text-[#0284C7]">{trackedApp.id}</div>
                        <h3 className="text-xl font-extrabold text-[#0F172A]">{trackedApp.fullName}</h3>
                        <div className="text-xs text-slate-500 mt-0.5">
                          MSSV: <span className="font-mono font-semibold text-slate-700">{trackedApp.studentId}</span> · {trackedApp.faculty} ({trackedApp.classId})
                        </div>
                      </div>
                      <span
                        className={`self-start sm:self-center text-xs font-bold px-3.5 py-1.5 rounded-full ${
                          trackedApp.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : trackedApp.status === 'interview_invited' || trackedApp.status === 'under_review'
                              ? 'bg-[#E0F2FE] text-[#075985] border border-[#7DD3FC]'
                              : trackedApp.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {trackedApp.status === 'approved'
                          ? 'Đã trúng tuyển chính thức'
                          : trackedApp.status === 'interview_invited' || trackedApp.status === 'under_review'
                            ? 'Mời phỏng vấn trực tiếp'
                            : trackedApp.status === 'rejected'
                              ? 'Chưa phù hợp đợt này'
                              : 'Đang chờ xét duyệt Vòng 1'}
                      </span>
                    </div>

                    {/* 3-Round Stepper */}
                    {renderTrackerStepper(trackedApp)}

                    {/* Highlighted In-Person Interview Schedule Card (hidden if rejected) */}
                    {trackedApp.interview && trackedApp.status !== 'rejected' && (
                      <div className="rounded-2xl border border-[#7DD3FC] bg-gradient-to-br from-[#F0F8FF] to-white p-5 space-y-3">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-[#075985]">
                          <Calendar className="h-4 w-4 text-[#0284C7]" />
                          <span>
                            {trackedApp.status === 'approved'
                              ? 'Thông tin buổi phỏng vấn trực tiếp đã tham dự'
                              : 'Thông tin Lịch Phỏng vấn Trực tiếp'}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          <div className="flex items-start gap-2">
                            <Clock className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
                            <div>
                              <div className="text-xs text-slate-500">Ngày &amp; Giờ phỏng vấn</div>
                              <div className="font-bold text-[#0F172A]">
                                {formatVNDateDisplay(trackedApp.interview.date)} · {trackedApp.interview.time}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin className="h-4 w-4 text-[#0284C7] shrink-0 mt-0.5" />
                            <div>
                              <div className="text-xs text-slate-500">Địa điểm trực tiếp</div>
                              <div className="font-bold text-[#0F172A]">{trackedApp.interview.location}</div>
                            </div>
                          </div>
                        </div>
                        {trackedApp.interview.notes && (
                          <div className="rounded-xl bg-white/90 border border-[#BAE6FD] p-3 text-xs sm:text-sm text-slate-700">
                            <strong className="text-[#075985]">Lưu ý chuẩn bị:</strong> {trackedApp.interview.notes}
                          </div>
                        )}
                      </div>
                    )}

                    {trackedApp.status === 'approved' && (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
                        Chúc mừng bạn đã trở thành thành viên chính thức của BK-IC! Vui lòng kiểm tra hộp thư email đã đăng ký để bấm liên kết kích hoạt tài khoản BK-IC Digital Hub.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </ScrollReveal>
        )}
      </PageContentCanvas>
    </div>
  );
};
