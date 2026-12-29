// Integration tests for BK-IC Recruitment & Waitlist Backend APIs
process.env.DISABLE_FIRESTORE_SYNC = '1';
import assert from 'assert';
import fs from 'fs';
import path from 'path';
import http from 'http';
import express from 'express';
import { cmsRouter } from '../server/routes/cms.ts';
import { db } from '../server/db.ts';
import { clearEmailOutbox, getEmailOutbox } from '../server/services/emailService.ts';

const DB_FILE = path.resolve(process.cwd(), 'data/db.json');
const originalDbRaw = fs.readFileSync(DB_FILE, 'utf-8');

let activeActor: any = null;

function createTestServer() {
  const app = express();
  app.use(express.json());
  // Inject test auth user + normal session when activeActor is set
  app.use((req, _res, next) => {
    if (activeActor) {
      req.user = activeActor;
      req.session = {
        token: 'test-token',
        userId: activeActor.id,
        role: activeActor.role,
        unit: activeActor.unit,
        createdAt: Date.now(),
        expiresAt: Date.now() + 3600_000,
        isRecoverySession: false,
        mustChangePassword: false
      } as any;
    }
    next();
  });
  app.use('/api', cmsRouter);
  return app;
}

async function reqJson(baseUrl: string, method: string, urlPath: string, body?: any) {
  const res = await fetch(`${baseUrl}${urlPath}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const data = await res.json();
  return { status: res.status, data };
}

let passed = 0;
let total = 0;

async function test(name: string, fn: () => Promise<void>) {
  total++;
  try {
    await fn();
    passed++;
    console.log(`[PASS] ${name}`);
  } catch (err: any) {
    console.error(`[FAIL] ${name}: ${err?.message || err}`);
    process.exitCode = 1;
  }
}

async function run() {
  const app = createTestServer();
  const server = http.createServer(app);
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as any;
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  const sysadminUser = { id: 'usr-1792903694464', fullName: 'Nguyễn Hoàng Long', role: 'sysadmin', unit: 'BTV', email: 'hoanglong280907@gmail.com' };
  const bcnAdminUser = { id: 'usr-1792983281484', fullName: 'Phạm Lê Tú', role: 'admin', unit: 'BN', email: 'bcn@dut.udn.vn' };
  const btvOrdinaryMember = { id: 'usr-btv-test', fullName: 'Thành viên BTV', role: 'member', unit: 'BTV', email: 'btv@dut.udn.vn' };
  const bdhLeader = { id: 'usr-bdh-lead', fullName: 'Trưởng ban BĐH', role: 'leader', unit: 'BDH', email: 'bdh@dut.udn.vn' };

  try {
    console.log('====================================================');
    console.log('BK-IC RECRUITMENT & WAITLIST API INTEGRATION TESTS');
    console.log('====================================================');

    clearEmailOutbox();
    const store = db.get();
    store.applications = [];
    store.recruitmentWaitlist = [];

    // 1. Closed & scheduled window rejection
    await test('1. POST /api/applications rejects when closed and when scheduled in future', async () => {
      activeActor = null;
      store.siteSettings.recruitmentStatus = 'closed';
      const closedRes = await reqJson(baseUrl, 'POST', '/api/applications', {
        fullName: 'Test Closed',
        studentId: '102259901',
        email: 'closed@dut.udn.vn',
        phone: '0901111111',
        faculty: 'Khoa Công nghệ Thông tin',
        classId: '25T_CLC',
        motivation: 'Muốn tham gia học hỏi'
      });
      assert.strictEqual(closedRes.status, 403);

      store.siteSettings.recruitmentStatus = 'open';
      store.siteSettings.recruitmentStartDate = '2099-01-15';
      store.siteSettings.recruitmentDeadline = '2099-02-01';
      const schedRes = await reqJson(baseUrl, 'POST', '/api/applications', {
        fullName: 'Test Scheduled',
        studentId: '102259902',
        email: 'sched@dut.udn.vn',
        phone: '0901111112',
        faculty: 'Khoa Công nghệ Thông tin',
        classId: '25T_CLC',
        motivation: 'Muốn tham gia'
      });
      assert.strictEqual(schedRes.status, 403);
      assert.ok(schedRes.data.message.includes('15/01/2099'), `Expected scheduled date in message: ${schedRes.data.message}`);
    });

    // Open recruitment window
    store.siteSettings.recruitmentStatus = 'open';
    store.siteSettings.recruitmentStartDate = '2026-01-01';
    store.siteSettings.recruitmentDeadline = '2099-12-31';
    store.siteSettings.recruitmentBatchId = 'batch-2026-test';
    store.siteSettings.recruitmentTitle = 'Đợt Tuyển Gen 2026';

    let app1Code = '';
    let app2Code = '';

    // 2. Submit unified no-ban 2-part application matching official Google Form + confirmation email
    await test('2. POST /api/applications accepts official 2-part CV form & sends confirmation email', async () => {
      activeActor = null;
      clearEmailOutbox();
      const res = await reqJson(baseUrl, 'POST', '/api/applications', {
        fullName: 'Nguyễn Minh An',
        studentId: '102259001',
        gender: 'Nam',
        classId: '25T_KHDL',
        major: 'Khoa học Dữ liệu và Trí tuệ nhân tạo',
        faculty: 'Khoa Điện tử và Trí tuệ nhân tạo',
        school: 'Trường Đại học Bách khoa – Đại học Đà Nẵng',
        dateOfBirth: '2007-05-14',
        address: '54 Nguyễn Lương Bằng, Liên Chiểu, Đà Nẵng',
        email: 'minhan.test@dut.udn.vn',
        phone: '0905123456',
        facebookUrl: 'www.facebook.com/minhan.dut',
        skills: 'Kỹ năng Thuyết trình, Kỹ năng Lãnh đạo, Làm việc nhóm',
        featuredProject: 'Dự án IoT giám sát môi trường — vai trò lập trình backend, học được cách phối hợp phần cứng và phần mềm.',
        motivation: 'Đam mê công nghệ và khởi nghiệp cùng các bạn sinh viên Bách khoa.'
      });
      assert.strictEqual(res.status, 200, JSON.stringify(res.data));
      assert.strictEqual(res.data.success, true);
      app1Code = res.data.application.id;
      assert.ok(/^BKIC-\d{2}-[A-Z2-9]{4}$/.test(app1Code), `Unexpected code format: ${app1Code}`);
      assert.strictEqual(res.data.application.gender, 'Nam');
      assert.strictEqual(res.data.application.facebookUrl, 'https://www.facebook.com/minhan.dut');
      assert.strictEqual(res.data.application.recruitmentBatchId, 'batch-2026-test');
      assert.strictEqual(res.data.application.status, 'pending');
      assert.ok(getEmailOutbox().some(e => e.type === 'recruitment_confirmation' && e.to === 'minhan.test@dut.udn.vn'));
    });

    // 3. Duplicate prevention survives recruitmentTitle typo edit
    await test('3. Duplicate MSSV/email blocked with 409 even after recruitmentTitle typo edit', async () => {
      activeActor = null;
      store.siteSettings.recruitmentTitle = 'Đợt Tuyển Gen 2026 (Đã sửa lỗi chính tả)';
      const dupMssv = await reqJson(baseUrl, 'POST', '/api/applications', {
        fullName: 'Nguyễn Minh An 2',
        studentId: '102259001',
        gender: 'Nam',
        classId: '25T_KHDL',
        major: 'CNTT',
        faculty: 'Khoa Công nghệ Thông tin',
        school: 'ĐH Bách khoa Đà Nẵng',
        dateOfBirth: '2007-01-01',
        address: 'Đà Nẵng',
        email: 'other.test@dut.udn.vn',
        phone: '0905123457',
        facebookUrl: 'https://facebook.com/other',
        skills: 'Thuyết trình'
      });
      assert.strictEqual(dupMssv.status, 409);
      assert.strictEqual(dupMssv.data.code, 'DUPLICATE_APPLICATION');
      assert.ok(!dupMssv.data.message.includes(app1Code), '409 duplicate error must NEVER leak existing applicationCode');

      const dupMember = await reqJson(baseUrl, 'POST', '/api/applications', {
        fullName: 'Nguyễn Hoàng Long',
        studentId: '102250342',
        gender: 'Nam',
        classId: '25T_KHDL',
        major: 'KHDL',
        faculty: 'Khoa Điện tử và Trí tuệ nhân tạo',
        school: 'ĐH Bách khoa Đà Nẵng',
        dateOfBirth: '2007-09-28',
        address: 'Đà Nẵng',
        email: 'hoanglong280907@gmail.com',
        phone: '0945667379',
        facebookUrl: 'https://facebook.com/nhlong',
        skills: 'Lãnh đạo'
      });
      assert.strictEqual(dupMember.status, 409);
    });

    // Submit second applicant (with optional featuredProject & motivation empty, matching Google Form)
    await test('4. Second distinct applicant succeeds with optional Part 2 questions blank', async () => {
      activeActor = null;
      const res = await reqJson(baseUrl, 'POST', '/api/applications', {
        fullName: 'Trần Gia Bảo',
        studentId: '102259002',
        gender: 'Nữ',
        classId: '24T_CLC',
        major: 'Công nghệ Thông tin',
        faculty: 'Khoa Công nghệ Thông tin',
        school: 'Trường ĐH Bách khoa – ĐHĐN',
        dateOfBirth: '2006-03-22',
        address: 'Hải Châu, Đà Nẵng',
        email: 'giabao.test@dut.udn.vn',
        phone: '0905222333',
        facebookUrl: 'https://facebook.com/giabao',
        skills: 'Giao tiếp, quản lý thời gian'
      });
      assert.strictEqual(res.status, 200, JSON.stringify(res.data));
      app2Code = res.data.application.id;
    });

    // 5. Public tracker security & sanitization
    await test('5. POST /api/applications/track requires MSSV + code and strips PII & internal notes', async () => {
      activeActor = null;
      const missingRes = await reqJson(baseUrl, 'POST', '/api/applications/track', { studentId: '102259001' });
      assert.strictEqual(missingRes.status, 400);

      const wrongCode = await reqJson(baseUrl, 'POST', '/api/applications/track', { studentId: '102259001', applicationCode: 'BKIC-26-ZZZZ' });
      assert.strictEqual(wrongCode.status, 404);

      const okRes = await reqJson(baseUrl, 'POST', '/api/applications/track', {
        studentId: '102259001',
        applicationCode: app1Code.toLowerCase()
      });
      assert.strictEqual(okRes.status, 200);
      assert.strictEqual(okRes.data.application.id, app1Code);
      assert.strictEqual(okRes.data.application.email, undefined);
      assert.strictEqual(okRes.data.application.phone, undefined);
      assert.strictEqual(okRes.data.application.reviewNotes, undefined);
    });

    // 6. Strict RBAC: BTV ordinary member & BDH leader get 403 across all admin recruitment endpoints
    await test('6. RBAC blocks ordinary BTV member & BDH leader while allowing BCN & SysAdmin', async () => {
      for (const unauthorized of [btvOrdinaryMember, bdhLeader]) {
        activeActor = unauthorized;
        assert.strictEqual((await reqJson(baseUrl, 'GET', '/api/applications')).status, 403);
        assert.strictEqual((await reqJson(baseUrl, 'PATCH', `/api/applications/${app1Code}`, { reviewNotes: 'hack' })).status, 403);
        assert.strictEqual((await reqJson(baseUrl, 'POST', '/api/applications/bulk-invite-interview', { applicationIds: [app1Code], interview: { date: '2027-01-20', time: '09:00', location: 'A102' } })).status, 403);
        assert.strictEqual((await reqJson(baseUrl, 'POST', `/api/applications/${app1Code}/convert-to-member`, { unit: 'BN' })).status, 403);
        assert.strictEqual((await reqJson(baseUrl, 'GET', '/api/recruitment/waitlist')).status, 403);
        assert.strictEqual((await reqJson(baseUrl, 'POST', '/api/recruitment/waitlist/notify')).status, 403);
        assert.strictEqual((await reqJson(baseUrl, 'DELETE', `/api/applications/${app1Code}`)).status, 403);
      }

      activeActor = sysadminUser;
      const listRes = await reqJson(baseUrl, 'GET', '/api/applications');
      assert.strictEqual(listRes.status, 200);
      assert.strictEqual(listRes.data.stats.total, 2);
      assert.strictEqual(listRes.data.stats.pending, 2);

      activeActor = bcnAdminUser;
      assert.strictEqual((await reqJson(baseUrl, 'GET', '/api/applications')).status, 200);
    });

    // 7. PATCH interview invitation & public tracker visibility of schedule
    await test('7. PATCH /api/applications/:id persists interview schedule, sends email & exposes schedule in tracker', async () => {
      activeActor = sysadminUser;
      clearEmailOutbox();
      // Reject missing location
      const badPatch = await reqJson(baseUrl, 'PATCH', `/api/applications/${app1Code}`, {
        status: 'interview_invited',
        interview: { date: '2027-01-20', time: '08:30', location: '' }
      });
      assert.strictEqual(badPatch.status, 400);

      const okPatch = await reqJson(baseUrl, 'PATCH', `/api/applications/${app1Code}`, {
        status: 'interview_invited',
        reviewNotes: 'Hồ sơ rất tốt, ưu tiên hỏi sâu về dự án.',
        interview: {
          date: '2027-01-20',
          time: '08:30 - 09:00',
          location: 'Phòng A102 - ĐH Bách khoa ĐHĐN',
          notes: 'Mang theo thẻ sinh viên'
        },
        sendEmail: true
      });
      assert.strictEqual(okPatch.status, 200, JSON.stringify(okPatch.data));
      assert.strictEqual(okPatch.data.application.status, 'interview_invited');
      assert.strictEqual(okPatch.data.application.interview.location, 'Phòng A102 - ĐH Bách khoa ĐHĐN');
      assert.ok(getEmailOutbox().some(e => e.type === 'recruitment_interview' && e.to === 'minhan.test@dut.udn.vn'));

      // Check public tracker shows interview schedule but still hides reviewNotes
      activeActor = null;
      const trackRes = await reqJson(baseUrl, 'POST', '/api/applications/track', {
        studentId: '102259001',
        applicationCode: app1Code
      });
      assert.strictEqual(trackRes.status, 200);
      assert.strictEqual(trackRes.data.application.status, 'interview_invited');
      assert.strictEqual(trackRes.data.application.interview.location, 'Phòng A102 - ĐH Bách khoa ĐHĐN');
      assert.strictEqual(trackRes.data.application.reviewNotes, undefined);
    });

    // 8. Convert to member defaults to BTV, 72h token, welcome email, idempotent + resend-welcome
    await test('8. convert-to-member defaults to BTV with 72h activation token, idempotent & resend-welcome works', async () => {
      activeActor = bcnAdminUser;
      clearEmailOutbox();
      const usersBefore = store.users.length;
      const conv1 = await reqJson(baseUrl, 'POST', `/api/applications/${app1Code}/convert-to-member`, {});
      assert.strictEqual(conv1.status, 200, JSON.stringify(conv1.data));
      assert.strictEqual(conv1.data.member.unit, 'BTV');
      assert.strictEqual(conv1.data.member.resetTokenHash, undefined, 'member response must be sanitized (no resetTokenHash)');
      assert.strictEqual(conv1.data.member.passwordHash, undefined, 'member response must be sanitized (no passwordHash)');
      assert.ok(conv1.data.application && conv1.data.application.status === 'approved');
      assert.ok(conv1.data.inviteLink && conv1.data.inviteLink.includes('/reset-password?token='));
      assert.strictEqual(store.users.length, usersBefore + 1);
      assert.ok(getEmailOutbox().some(e => e.type === 'recruitment_welcome' && e.to === 'minhan.test@dut.udn.vn'));

      // Verify 72h token TTL on created user
      const createdUser = store.users.find(u => u.id === conv1.data.member.id)!;
      const ttlHours = (new Date(createdUser.resetTokenExpiresAt!).getTime() - Date.now()) / (60 * 60 * 1000);
      assert.ok(ttlHours >= 71.5 && ttlHours <= 72.5, `Expected ~72h TTL, got ${ttlHours}`);

      // Repeat convert is idempotent (no duplicate user)
      const conv2 = await reqJson(baseUrl, 'POST', `/api/applications/${app1Code}/convert-to-member`, { unit: 'BTV' });
      assert.strictEqual(conv2.status, 200);
      assert.strictEqual(store.users.length, usersBefore + 1);

      // Resend welcome works
      clearEmailOutbox();
      const resend = await reqJson(baseUrl, 'POST', `/api/applications/${app1Code}/resend-welcome`, {});
      assert.strictEqual(resend.status, 200);
      assert.ok(getEmailOutbox().some(e => e.type === 'recruitment_welcome' && e.to === 'minhan.test@dut.udn.vn'));
    });

    // 9. Bulk invite skips already-approved apps and invites pending ones
    await test('9. bulk-invite-interview skips approved applications & invites pending ones', async () => {
      activeActor = sysadminUser;
      clearEmailOutbox();
      const bulk = await reqJson(baseUrl, 'POST', '/api/applications/bulk-invite-interview', {
        applicationIds: [app1Code, app2Code],
        interview: {
          date: '2027-01-21',
          time: '14:00 - 15:30',
          location: 'Phòng C201 - ĐH Bách khoa ĐHĐN',
          notes: 'Phỏng vấn trực tiếp nhóm chiều'
        },
        sendEmail: true
      });
      assert.strictEqual(bulk.status, 200, JSON.stringify(bulk.data));
      assert.strictEqual(bulk.data.invitedCount, 1);
      assert.strictEqual(bulk.data.skippedCount, 1);
      assert.ok(getEmailOutbox().some(e => e.type === 'recruitment_interview' && e.to === 'giabao.test@dut.udn.vn'));
      assert.ok(!getEmailOutbox().some(e => e.to === 'minhan.test@dut.udn.vn'));
    });

    // 10. Rejection with optional thank-you email & legacy under_review tracker compatibility
    await test('10. Rejection email works and legacy under_review tracks cleanly', async () => {
      activeActor = sysadminUser;
      clearEmailOutbox();
      const rej = await reqJson(baseUrl, 'PATCH', `/api/applications/${app2Code}`, {
        status: 'rejected',
        reviewNotes: 'Hẹn đợt sau',
        sendEmail: true
      });
      assert.strictEqual(rej.status, 200);
      assert.strictEqual(rej.data.application.status, 'rejected');
      assert.ok(getEmailOutbox().some(e => e.type === 'recruitment_result' && e.to === 'giabao.test@dut.udn.vn'));

      // Legacy under_review application compatibility
      store.applications.push({
        id: 'app-legacy-123',
        fullName: 'Cựu Ứng Viên',
        studentId: '102249999',
        email: 'legacy@dut.udn.vn',
        phone: '0900000000',
        faculty: 'Khoa CNTT',
        classId: '24T1',
        academicYear: '24',
        motivation: 'Legacy',
        skills: '',
        status: 'under_review',
        submittedAt: '2026-10-01T00:00:00.000Z'
      });
      activeActor = null;
      const legacyTrack = await reqJson(baseUrl, 'POST', '/api/applications/track', {
        studentId: '102249999',
        applicationCode: 'app-legacy-123'
      });
      assert.strictEqual(legacyTrack.status, 200);
      assert.strictEqual(legacyTrack.data.application.status, 'interview_invited');
    });

    // 11. Waitlist signup deduplication + notify idempotency across recruitmentTitle edit
    await test('11. Waitlist deduplicates and notifies once per recruitmentBatchId', async () => {
      activeActor = null;
      const w1 = await reqJson(baseUrl, 'POST', '/api/recruitment/waitlist', {
        email: 'waitlist.test@dut.udn.vn',
        fullName: 'Lê Thu Hà',
        studentId: '102259555'
      });
      assert.strictEqual(w1.status, 200);

      const wDup = await reqJson(baseUrl, 'POST', '/api/recruitment/waitlist', {
        email: 'WAITLIST.TEST@dut.udn.vn'
      });
      assert.strictEqual(wDup.status, 200);
      assert.strictEqual(store.recruitmentWaitlist?.length, 1);

      activeActor = sysadminUser;
      clearEmailOutbox();
      const notify1 = await reqJson(baseUrl, 'POST', '/api/recruitment/waitlist/notify', {});
      assert.strictEqual(notify1.status, 200);
      assert.strictEqual(notify1.data.notifiedCount, 1);
      assert.ok(getEmailOutbox().some(e => e.type === 'recruitment_waitlist' && e.to === 'waitlist.test@dut.udn.vn'));

      // Edit title typo -> must NOT re-notify same recruitmentBatchId
      store.siteSettings.recruitmentTitle = 'Đợt Tuyển Gen 2026 — Bản Mới';
      clearEmailOutbox();
      const notify2 = await reqJson(baseUrl, 'POST', '/api/recruitment/waitlist/notify', {});
      assert.strictEqual(notify2.status, 200);
      assert.strictEqual(notify2.data.notifiedCount, 0);
      assert.strictEqual(getEmailOutbox().length, 0);
    });

    // 12. Security regressions: javascript: Facebook URL rejected, expired phase preserved on GET /settings
    await test('12. Security regressions: blocks javascript: Facebook URL & preserves expired phase', async () => {
      activeActor = null;
      const xssApp = await reqJson(baseUrl, 'POST', '/api/applications', {
        fullName: 'Test XSS',
        studentId: '102259777',
        gender: 'Nam',
        classId: '25T1',
        major: 'CNTT',
        faculty: 'Khoa CNTT',
        school: 'ĐH Bách khoa',
        dateOfBirth: '2007-01-01',
        address: 'Đà Nẵng',
        email: 'xss.test@dut.udn.vn',
        phone: '0905999888',
        facebookUrl: 'javascript:alert(1)',
        skills: 'Thuyết trình'
      });
      assert.strictEqual(xssApp.status, 400);

      // Expired window must NOT flip recruitmentStatus to 'closed' on GET /api/settings
      store.siteSettings.recruitmentStatus = 'open';
      store.siteSettings.recruitmentStartDate = '2025-01-01';
      store.siteSettings.recruitmentDeadline = '2025-01-15';
      const settingsRes = await reqJson(baseUrl, 'GET', '/api/settings');
      assert.strictEqual(settingsRes.status, 200);
      assert.strictEqual(settingsRes.data.settings.recruitmentStatus, 'open');
      const expSubmit = await reqJson(baseUrl, 'POST', '/api/applications', {
        fullName: 'Late Student',
        studentId: '102259778',
        email: 'late@dut.udn.vn',
        phone: '0905999889',
        faculty: 'Khoa CNTT',
        classId: '25T1',
        motivation: 'Late'
      });
      assert.strictEqual(expSubmit.status, 403);
      assert.strictEqual(expSubmit.data.code, 'RECRUITMENT_EXPIRED');
      assert.strictEqual(store.siteSettings.recruitmentStatus, 'open');
    });

    // 13. Campus Wi-Fi NAT scalability: 8 distinct students from same IP all succeed + auditLogs capped at <= 500
    await test('13. Campus Wi-Fi NAT burst: 8 distinct students from same IP succeed & auditLogs cap <= 500', async () => {
      activeActor = null;
      store.siteSettings.recruitmentStatus = 'open';
      store.siteSettings.recruitmentStartDate = '2026-01-01';
      store.siteSettings.recruitmentDeadline = '2099-12-31';

      for (let i = 1; i <= 8; i++) {
        const burstRes = await reqJson(baseUrl, 'POST', '/api/applications', {
          fullName: `Sinh viên DUT ${i}`,
          studentId: `10225800${i}`,
          gender: i % 2 === 0 ? 'Nữ' : 'Nam',
          classId: '25T_CLC',
          major: 'Công nghệ Thông tin',
          faculty: 'Khoa Công nghệ Thông tin',
          school: 'Trường ĐH Bách khoa – ĐHĐN',
          dateOfBirth: '2007-04-10',
          address: 'Đà Nẵng',
          email: `burst${i}.test@dut.udn.vn`,
          phone: `090510000${i}`,
          facebookUrl: `https://facebook.com/dutstudent${i}`,
          skills: 'Làm việc nhóm, thuyết trình'
        });
        assert.strictEqual(burstRes.status, 200, `Burst student ${i} failed: ${JSON.stringify(burstRes.data)}`);
      }

      // Verify auditLogs cap prevents Firestore 1 MiB overflow
      const fakeLogs = Array.from({ length: 700 }, (_, idx) => ({
        id: `audit-cap-${idx}`,
        timestamp: new Date().toISOString(),
        actorName: 'Test',
        action: 'Test',
        targetType: 'System',
        targetId: 'cap',
        details: 'x'.repeat(200)
      }));
      const mockDb: any = { users: [], auditLogs: fakeLogs, notifications: fakeLogs };
      (db as any).normalizeData(mockDb);
      assert.strictEqual(mockDb.auditLogs.length, 500);
      assert.strictEqual(mockDb.notifications.length, 500);
    });

    console.log(`RESULT: ${passed}/${total} passed`);
    if (passed !== total) process.exit(1);
  } finally {
    server.close();
    (server as any).closeAllConnections?.();
    clearEmailOutbox();
    // Restore original data/db.json cleanly so workspace DB is never mutated by tests
    fs.writeFileSync(DB_FILE, originalDbRaw, 'utf-8');
    db.reload();
  }
}

run();
