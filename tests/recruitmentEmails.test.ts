// Unit tests for BK-IC Branded Recruitment Email Templates
import assert from 'assert';
import {
  clearEmailOutbox,
  getEmailOutbox,
  sendRecruitmentConfirmationEmail,
  sendRecruitmentInterviewInviteEmail,
  sendRecruitmentWelcomeEmail,
  sendRecruitmentRejectionEmail,
  sendRecruitmentWaitlistOpenEmail
} from '../server/services/emailService.ts';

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
  console.log('====================================================');
  console.log('BK-IC RECRUITMENT EMAIL TEMPLATES TESTS');
  console.log('====================================================');

  clearEmailOutbox();

  await test('1. sendRecruitmentConfirmationEmail records confirmation with code & tracking URL', async () => {
    const res = await sendRecruitmentConfirmationEmail({
      to: 'ungvien1@dut.udn.vn',
      fullName: 'Nguyễn Minh An',
      applicationCode: 'BKIC-26-A7K9',
      studentId: '102250111',
      trackingUrl: 'https://bkic.studio/join?tab=track&code=BKIC-26-A7K9&mssv=102250111',
      batchName: 'Đợt Tuyển Thành Viên BK-IC 2026'
    });
    assert.ok(res.success || res.deliveryMethod === 'outbox_fallback');
    const latest = getEmailOutbox()[0];
    assert.strictEqual(latest.type, 'recruitment_confirmation');
    assert.strictEqual(latest.to, 'ungvien1@dut.udn.vn');
    assert.ok(latest.htmlContent.includes('BKIC-26-A7K9'));
    assert.ok(
      latest.htmlContent.includes('https://bkic.studio/join?tab=track&amp;code=BKIC-26-A7K9&amp;mssv=102250111')
    );
  });

  await test('2. sendRecruitmentInterviewInviteEmail includes in-person date, time, location & notes', async () => {
    await sendRecruitmentInterviewInviteEmail({
      to: 'ungvien1@dut.udn.vn',
      fullName: 'Nguyễn Minh An',
      applicationCode: 'BKIC-26-A7K9',
      date: '2027-01-18',
      time: '08:30 - 09:00',
      location: 'Phòng A102, Trường ĐH Bách khoa – ĐHĐN',
      notes: 'Vui lòng mang theo thẻ sinh viên và đến trước 10 phút.',
      trackingUrl: 'https://bkic.studio/join?tab=track&code=BKIC-26-A7K9&mssv=102250111'
    });
    const latest = getEmailOutbox()[0];
    assert.strictEqual(latest.type, 'recruitment_interview');
    assert.ok(latest.htmlContent.includes('18/01/2027'));
    assert.ok(latest.htmlContent.includes('08:30 - 09:00'));
    assert.ok(latest.htmlContent.includes('Phòng A102'));
    assert.ok(latest.htmlContent.includes('thẻ sinh viên'));
  });

  await test('3. sendRecruitmentWelcomeEmail includes 72h activation link & login recovery note', async () => {
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
    await sendRecruitmentWelcomeEmail({
      to: 'ungvien1@dut.udn.vn',
      fullName: 'Nguyễn Minh An',
      unitName: 'Ban Thành viên (BTV)',
      activationLink: 'https://bkic.studio/reset-password?token=abc123',
      loginUrl: 'https://bkic.studio/login',
      expiresAt
    });
    const latest = getEmailOutbox()[0];
    assert.strictEqual(latest.type, 'recruitment_welcome');
    assert.ok(latest.htmlContent.includes('https://bkic.studio/reset-password?token=abc123'));
    assert.ok(latest.htmlContent.includes('72 giờ'));
    assert.ok(latest.htmlContent.includes('https://bkic.studio/login'));
    assert.ok(latest.htmlContent.includes('Ban Thành viên (BTV)'));
  });

  await test('4. sendRecruitmentRejectionEmail sends polite notice with Fanpage link', async () => {
    await sendRecruitmentRejectionEmail({
      to: 'ungvien2@dut.udn.vn',
      fullName: 'Trần Gia Bảo',
      applicationCode: 'BKIC-26-B8M2',
      fanpageUrl: 'https://www.facebook.com/dut.bkic'
    });
    const latest = getEmailOutbox()[0];
    assert.strictEqual(latest.type, 'recruitment_result');
    assert.ok(latest.htmlContent.includes('Trần Gia Bảo'));
    assert.ok(latest.htmlContent.includes('https://www.facebook.com/dut.bkic'));
  });

  await test('5. sendRecruitmentWaitlistOpenEmail includes batch title, deadline & apply URL', async () => {
    await sendRecruitmentWaitlistOpenEmail({
      to: 'waitlist@dut.udn.vn',
      fullName: 'Lê Thu Hà',
      batchTitle: 'Đợt Tuyển Thành Viên BK-IC — Khóa 2027',
      deadline: '2027-01-25',
      applyUrl: 'https://bkic.studio/join'
    });
    const latest = getEmailOutbox()[0];
    assert.strictEqual(latest.type, 'recruitment_waitlist');
    assert.ok(latest.htmlContent.includes('Đợt Tuyển Thành Viên BK-IC — Khóa 2027'));
    assert.ok(latest.htmlContent.includes('25/01/2027'));
    assert.ok(latest.htmlContent.includes('https://bkic.studio/join'));
  });

  clearEmailOutbox();
  console.log(`RESULT: ${passed}/${total} passed`);
  if (passed !== total) process.exit(1);
}

run();
