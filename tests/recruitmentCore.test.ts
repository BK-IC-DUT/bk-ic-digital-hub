// Unit tests for BK-IC Recruitment Core: 4-state VN schedule, RBAC middleware, 72h token TTL & DB normalization
import assert from 'assert';
import { getRecruitmentPhase } from '../src/utils/recruitmentSchedule.ts';
import { requireRecruitmentAdmin } from '../server/middleware/auth.ts';
import { generateSecureResetToken } from '../server/services/authSecurity.ts';
import { db } from '../server/db.ts';

let passed = 0;
let total = 0;

function test(name: string, fn: () => void) {
  total++;
  try {
    fn();
    passed++;
    console.log(`[PASS] ${name}`);
  } catch (err: any) {
    console.error(`[FAIL] ${name}: ${err?.message || err}`);
    process.exitCode = 1;
  }
}

console.log('====================================================');
console.log('BK-IC RECRUITMENT CORE UNIT TESTS');
console.log('====================================================');

// 2027-01-09T17:30:00.000Z === 2027-01-10 00:30 Asia/Ho_Chi_Minh (VN midnight boundary!)
const vnMidnightJan10 = new Date('2027-01-09T17:30:00.000Z');

test('1. Closed status returns phase="closed"', () => {
  const res = getRecruitmentPhase(
    { recruitmentStatus: 'closed', recruitmentStartDate: '2027-01-01', recruitmentDeadline: '2027-01-31' },
    vnMidnightJan10
  );
  assert.strictEqual(res.phase, 'closed');
  assert.strictEqual(res.todayVN, '2027-01-10');
});

test('2. Future startDate in VN time returns phase="scheduled" with +07:00 startIso', () => {
  const res = getRecruitmentPhase(
    { recruitmentStatus: 'open', recruitmentStartDate: '2027-01-11', recruitmentDeadline: '2027-01-20' },
    vnMidnightJan10
  );
  assert.strictEqual(res.phase, 'scheduled');
  assert.strictEqual(res.startIso, '2027-01-11T00:00:00+07:00');
});

test('3. Exactly 00:30 VN on startDate returns phase="open" even when UTC is still previous day', () => {
  const res = getRecruitmentPhase(
    { recruitmentStatus: 'open', recruitmentStartDate: '2027-01-10', recruitmentDeadline: '2027-01-20' },
    vnMidnightJan10
  );
  assert.strictEqual(res.phase, 'open');
  assert.strictEqual(res.todayVN, '2027-01-10');
  assert.strictEqual(res.deadlineIso, '2027-01-20T23:59:59+07:00');
});

test('4. Past deadline in VN time returns phase="expired"', () => {
  const res = getRecruitmentPhase(
    { recruitmentStatus: 'open', recruitmentStartDate: '2027-01-01', recruitmentDeadline: '2027-01-09' },
    vnMidnightJan10
  );
  assert.strictEqual(res.phase, 'expired');
});

function runMiddleware(user: any): { status: number; nextCalled: boolean } {
  let status = 200;
  let nextCalled = false;
  const req: any = { user };
  const res: any = {
    status(code: number) {
      status = code;
      return { json: () => {} };
    }
  };
  requireRecruitmentAdmin(req, res, () => {
    nextCalled = true;
  });
  return { status, nextCalled };
}

test('5. requireRecruitmentAdmin allows sysadmin (BTV), admin (BN), and BN member', () => {
  assert.strictEqual(runMiddleware({ role: 'sysadmin', unit: 'BTV' }).nextCalled, true);
  assert.strictEqual(runMiddleware({ role: 'admin', unit: 'BN' }).nextCalled, true);
  assert.strictEqual(runMiddleware({ role: 'member', unit: 'BN' }).nextCalled, true);
});

test('6. requireRecruitmentAdmin blocks BTV ordinary member, BTV leader, BDH leader, BDH member, and unauthenticated', () => {
  assert.strictEqual(runMiddleware(undefined).status, 401);
  assert.strictEqual(runMiddleware({ role: 'member', unit: 'BTV' }).status, 403);
  assert.strictEqual(runMiddleware({ role: 'leader', unit: 'BTV' }).status, 403);
  assert.strictEqual(runMiddleware({ role: 'leader', unit: 'BDH' }).status, 403);
  assert.strictEqual(runMiddleware({ role: 'member', unit: 'BDH' }).status, 403);
});

test('7. generateSecureResetToken defaults to 15 min and supports custom 72h TTL', () => {
  const now = Date.now();
  const t15 = generateSecureResetToken();
  const diff15Min = (new Date(t15.expiresAt).getTime() - now) / (60 * 1000);
  assert.ok(diff15Min >= 14.5 && diff15Min <= 15.5, `Expected ~15 min, got ${diff15Min}`);

  const t72 = generateSecureResetToken(72 * 60 * 60 * 1000);
  const diff72Hrs = (new Date(t72.expiresAt).getTime() - now) / (60 * 60 * 1000);
  assert.ok(diff72Hrs >= 71.9 && diff72Hrs <= 72.1, `Expected ~72h, got ${diff72Hrs}`);
});

test('8. db.normalizeData initializes recruitmentWaitlist and default recruitmentBatchId', () => {
  const sample: any = { users: [], siteSettings: { recruitmentStatus: 'closed' } };
  (db as any).normalizeData(sample);
  assert.ok(Array.isArray(sample.recruitmentWaitlist));
  assert.strictEqual(sample.recruitmentWaitlist.length, 0);
  assert.ok(typeof sample.siteSettings.recruitmentBatchId === 'string' && sample.siteSettings.recruitmentBatchId.length > 0);
});

console.log(`RESULT: ${passed}/${total} passed`);
if (passed !== total) process.exit(1);
