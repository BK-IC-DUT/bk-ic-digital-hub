# BK-IC Recruitment System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build BK-IC's complete 3-round member recruitment portal (unified no-ban application form, scheduled auto-open/close in Vietnam timezone, secure `MSSV + code` tracker, BCN/SysAdmin-only review & single/bulk in-person interview email invitations, 1-click BTV onboarding with 72h activation email, and closed/scheduled waitlist).

**Architecture:** Extend the existing Express (`server/routes/cms.ts`, `server/services/emailService.ts`, `server/middleware/auth.ts`, `server/db.ts`) + React/Vite (`JoinPage`, `RecruitmentTab`, `AdminApplicationsPage`, `AdminSettingsPage`, `AppContext`, `api.ts`) monolith. All state persists atomically in `data/db.json` and auto-syncs to Cloud Firestore via `firestoreSync.ts`, with SMTP + Admin Outbox fallback for every email.

**Tech Stack:** TypeScript, Express, React 19, Vite, Tailwind CSS, Nodemailer (`dispatchEmail`), Firebase Admin Firestore (`firestoreSync`), `tsx` + Node `assert` test runner.

**Spec:** [docs/superpowers/specs/2026-12-27-recruitment-system-design.md](../specs/2026-12-27-recruitment-system-design.md)

## Global Constraints

- Only **BCN (`unit === 'BN'` or `role === 'admin'`)** and **SysAdmin (`role === 'sysadmin'`)** may access any recruitment admin endpoint or admin UI screen; ordinary BTV members and BĐH leaders must receive `403` on backend and be hidden/blocked on frontend.
- Public applicants never choose a club unit/ban (`interestTrack` is optional and defaults to `'Thành viên BK-IC'`).
- Public recruitment status and start/deadline checks must use Vietnam time (`Asia/Ho_Chi_Minh`) on both frontend and backend across 4 phases: `closed`, `scheduled`, `open`, `expired`.
- Public application lookup (`POST /api/applications/track`) requires BOTH `studentId` and `applicationCode` in request body and must NEVER return `email`, `phone`, or internal `reviewNotes`.
- Onboarding activation links expire in **72 hours** (`72 * 60 * 60 * 1000` ms); existing password-reset flows remain strictly **15 minutes**.
- Email failures or unconfigured SMTP must NEVER abort a database status change or member conversion; record delivery status (`smtp` vs `outbox_fallback`) in `emailHistory` and return `emailDelivery` to the caller.
- Public UI must follow BK-IC light sky/white palette (`#FFFFFF`, `#F0F8FF`, `#E0F2FE`, `#0284C7`, `#075985`) with zero browser `alert()` dialogs and full mobile responsiveness.

## Review Focus

1. **Ordinary BTV member / newly onboarded recruit calling recruitment admin APIs**: Must receive `403 Forbidden` on `GET/PATCH/DELETE /api/applications`, `bulk-invite-interview`, `convert-to-member`, `resend-welcome`, and `GET/POST /api/recruitment/waitlist*` (tested in Task 1 & Task 3).
2. **Vietnam timezone midnight boundary (00:00–06:59 +07:00)**: When UTC date is still the previous day, `getRecruitmentPhase` and `POST /api/applications` must evaluate `Asia/Ho_Chi_Minh` date so scheduled openings open at `00:00+07:00`, not `07:00+07:00` (tested in Task 1 & Task 3).
3. **Editing `recruitmentTitle` mid-campaign**: Changing `siteSettings.recruitmentTitle` while `recruitmentBatchId` stays unchanged must preserve duplicate blocking for earlier applicants and prevent re-emailing already-notified waitlist subscribers (tested in Task 3).
4. **Legacy `under_review` applications in existing DB snapshots**: Applications stored with `status: 'under_review'` (and missing `recruitmentBatchId` / `emailHistory`) must render cleanly as Vòng 2 in both public tracker and Admin UI and be eligible for onboarding/updates (tested in Task 3).
5. **Re-converting an already-approved application or converting when a member with same email/studentId exists**: `convert-to-member` must stay idempotent without creating duplicate `User` rows, and `bulk-invite-interview` must skip already `approved` applications (tested in Task 3).

---

### Task 1: Shared Recruitment Types, 4-State Schedule Helper, RBAC Middleware & 72h Token Support

**Files:**
- Create: `src/utils/recruitmentSchedule.ts`
- Modify: `src/types/index.ts`
- Modify: `server/middleware/auth.ts`
- Modify: `server/services/authSecurity.ts`
- Modify: `server/routes/auth.ts`
- Modify: `src/pages/auth/ResetPasswordPage.tsx`
- Modify: `server/db.ts`
- Test: `tests/recruitmentCore.test.ts`

**Interfaces:**
- Consumes: `SiteSettings`, `User`, `UserRole` (`src/types/index.ts`), `isAdminRole` (`server/middleware/auth.ts`).
- Produces:
  - `ApplicationStatus`, `InterviewSchedule`, `ApplicationEmailLog`, `Application`, `RecruitmentWaitlistEntry`, `SiteSettings.recruitmentBatchId` (`src/types/index.ts`)
  - `RecruitmentPhase = 'closed' | 'scheduled' | 'open' | 'expired'` and `getRecruitmentPhase(settings: Pick<SiteSettings, 'recruitmentStatus' | 'recruitmentStartDate' | 'recruitmentDeadline'>, nowDate?: Date): { phase: RecruitmentPhase; todayVN: string; startIso?: string; deadlineIso?: string }` (`src/utils/recruitmentSchedule.ts`)
  - `requireRecruitmentAdmin(req, res, next)` (`server/middleware/auth.ts`)
  - `generateSecureResetToken(ttlMs?: number)` (`server/services/authSecurity.ts`, default `15 * 60 * 1000`)
  - `DatabaseSchema.recruitmentWaitlist: RecruitmentWaitlistEntry[]` and default `siteSettings.recruitmentBatchId` normalization (`server/db.ts`)

- [ ] **Step 1: Write failing unit tests in `tests/recruitmentCore.test.ts`**

Cover:
1. `getRecruitmentPhase` with `nowDate = new Date('2027-01-09T17:30:00.000Z')` (which is `2027-01-10 00:30` VN time!):
   - `recruitmentStatus: 'closed'` -> `phase === 'closed'`
   - `recruitmentStatus: 'open'`, `recruitmentStartDate: '2027-01-11'` -> `phase === 'scheduled'`, `startIso === '2027-01-11T00:00:00+07:00'`
   - `recruitmentStatus: 'open'`, `recruitmentStartDate: '2027-01-10'`, `recruitmentDeadline: '2027-01-20'` -> `phase === 'open'`, `todayVN === '2027-01-10'`, `deadlineIso === '2027-01-20T23:59:59+07:00'`
   - `recruitmentStatus: 'open'`, `recruitmentDeadline: '2027-01-09'` -> `phase === 'expired'`
2. `requireRecruitmentAdmin`:
   - Allows `{ role: 'sysadmin', unit: 'BTV' }`, `{ role: 'admin', unit: 'BN' }`, `{ role: 'member', unit: 'BN' }`
   - Rejects with `403` for `{ role: 'member', unit: 'BTV' }`, `{ role: 'leader', unit: 'BTV' }`, `{ role: 'leader', unit: 'BDH' }`, `{ role: 'member', unit: 'BDH' }`
3. `generateSecureResetToken()`:
   - Default TTL is ~15 minutes (`14–16` min from now)
   - `generateSecureResetToken(72 * 60 * 60 * 1000)` expires ~72 hours from now (`71–73` hours)
4. `db.normalizeData`: initializes missing `recruitmentWaitlist` to `[]` and missing `siteSettings.recruitmentBatchId` to non-empty string `'batch-2026-01'`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx tests/recruitmentCore.test.ts`
Expected: FAIL (module/exports not found).

- [ ] **Step 3: Implement shared types, schedule helper, middleware, token TTL & DB normalization**

1. `src/types/index.ts`: extend `ApplicationStatus`, add `InterviewSchedule`, `ApplicationEmailLog`, `RecruitmentWaitlistEntry`, extend `Application` (make `interestTrack?: string`, add `recruitmentBatchId?`, `recruitmentBatch?`, `interview?`, `reviewedAt?`, `convertedUserId?`, `emailHistory?`), add `recruitmentBatchId?: string` to `SiteSettings`.
2. `src/utils/recruitmentSchedule.ts`: implement `getVNDateString(date?: Date): string` using `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' })` and `getRecruitmentPhase(...)`.
3. `server/middleware/auth.ts`: export `requireRecruitmentAdmin` allowing only `isAdminRole(req.user.role) || req.user.unit === 'BN'`.
4. `server/services/authSecurity.ts`: update `generateSecureResetToken(ttlMs: number = 15 * 60 * 1000)` to compute `expiresAt` from `ttlMs`.
5. `server/routes/auth.ts` & `src/pages/auth/ResetPasswordPage.tsx`: update expired-token message so it does not hardcode "(thời hạn tối đa 15 phút)" when a token has expired (say "Liên kết thiết lập/đặt lại mật khẩu đã hết hạn hoặc đã được sử dụng. Vui lòng gửi yêu cầu mới hoặc sử dụng Quên mật khẩu trên trang đăng nhập.").
6. `server/db.ts`: add `recruitmentWaitlist?: RecruitmentWaitlistEntry[]` to `DatabaseSchema`, set default `recruitmentBatchId: 'batch-2026-01'` in `INITIAL_SITE_SETTINGS` and `normalizeData`, initialize `data.recruitmentWaitlist = Array.isArray(data.recruitmentWaitlist) ? data.recruitmentWaitlist : []`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx tsx tests/recruitmentCore.test.ts && npx tsc --noEmit`
Expected: ALL PASS, 0 TypeScript errors.

---

### Task 2: Branded Recruitment Email Templates (`server/services/emailService.ts`)

**Files:**
- Modify: `server/services/emailService.ts`
- Test: `tests/recruitmentEmails.test.ts`

**Interfaces:**
- Consumes: `dispatchEmail`, `getEmailOutbox`, `clearEmailOutbox` (`server/services/emailService.ts`).
- Produces:
  - Extended `OutboxEmail['type']` adding `'recruitment_confirmation' | 'recruitment_interview' | 'recruitment_welcome' | 'recruitment_result' | 'recruitment_waitlist'`
  - `sendRecruitmentConfirmationEmail(params: { to: string; fullName: string; applicationCode: string; studentId: string; trackingUrl: string; batchName?: string })`
  - `sendRecruitmentInterviewInviteEmail(params: { to: string; fullName: string; applicationCode: string; date: string; time: string; location: string; notes?: string; trackingUrl: string })`
  - `sendRecruitmentWelcomeEmail(params: { to: string; fullName: string; unitName: string; activationLink: string; loginUrl: string; expiresAt: string })`
  - `sendRecruitmentRejectionEmail(params: { to: string; fullName: string; applicationCode: string; fanpageUrl: string })`
  - `sendRecruitmentWaitlistOpenEmail(params: { to: string; fullName?: string; batchTitle: string; deadline?: string; applyUrl: string })`

- [ ] **Step 1: Write failing tests in `tests/recruitmentEmails.test.ts`**

Call each of the 5 senders (in local outbox fallback mode) after `clearEmailOutbox()`, then assert `getEmailOutbox()` contains 5 entries with matching `type`, `to`, and key content in `htmlContent` (application code & tracking link; interview date/time/location/notes; activation link + `72 giờ` + login fallback; courteous rejection + fanpage URL; batch title + deadline + apply URL).

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx tests/recruitmentEmails.test.ts`
Expected: FAIL (exported functions do not exist).

- [ ] **Step 3: Implement the 5 recruitment email functions in `server/services/emailService.ts`**

Use BK-IC blue/white email layout consistent with existing `sendAccountInviteEmail` / `sendPasswordResetEmail`, passing through `dispatchEmail()` so SMTP and Admin Outbox fallback work automatically.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx tests/recruitmentEmails.test.ts`
Expected: ALL PASS.

---

### Task 3: Recruitment & Waitlist Backend API (`server/routes/cms.ts`)

**Files:**
- Modify: `server/routes/cms.ts`
- Test: `tests/recruitmentApi.test.ts`

**Interfaces:**
- Consumes: `requireRecruitmentAdmin` (Task 1), `getRecruitmentPhase` (Task 1), `generateSecureResetToken` (Task 1), all 5 recruitment email senders (Task 2), `checkRateLimit`, `getPublicAppUrl`, `isValidEmailFormat`.
- Produces: Express endpoints mounted under `/api`:
  - `POST /api/applications`
  - `POST /api/applications/track`
  - `GET /api/applications`
  - `PATCH /api/applications/:id`
  - `POST /api/applications/bulk-invite-interview`
  - `POST /api/applications/:id/convert-to-member`
  - `POST /api/applications/:id/resend-welcome`
  - `DELETE /api/applications/:id`
  - `POST /api/recruitment/waitlist`
  - `GET /api/recruitment/waitlist`
  - `POST /api/recruitment/waitlist/notify`
  - `PATCH /api/settings` (preserves/updates `recruitmentBatchId` & `recruitmentStartDate`)

- [ ] **Step 1: Write failing API integration tests in `tests/recruitmentApi.test.ts`**

Spin up an ephemeral Express app mounting `cmsRouter` with a lightweight test auth injector (restoring `db` snapshot in `finally` so `data/db.json` is never polluted!), testing:
1. Closed / scheduled / expired window rejects `POST /api/applications` with `403` and distinct Vietnamese messages (including "sắp mở vào ngày ..." for `scheduled`).
2. Open window accepts `POST /api/applications` WITHOUT `interestTrack`, generates `BKIC-YY-XXXX`, defaults `interestTrack` to `'Thành viên BK-IC'`, stamps `recruitmentBatchId`, sends confirmation email into outbox.
3. Duplicate `studentId` or `email` in same `recruitmentBatchId` returns `409` — even AFTER `siteSettings.recruitmentTitle` is edited for a typo! Existing active club member email/MSSV also returns `409`.
4. `POST /api/applications/track` rejects missing code/MSSV (`400`) or mismatched pair (`404`); returns sanitized object WITHOUT `email`, `phone`, or `reviewNotes`; includes `interview` once invited; maps legacy `under_review` cleanly.
5. RBAC enforcement: `member:BTV` and `leader:BDH` receive `403` on `GET /api/applications`, `PATCH /api/applications/:id`, `bulk-invite-interview`, `convert-to-member`, `resend-welcome`, `DELETE /api/applications/:id`, `GET /api/recruitment/waitlist`, `POST /api/recruitment/waitlist/notify`; `sysadmin:BTV` and `admin:BN` receive `200`.
6. `PATCH /api/applications/:id`: persists `reviewNotes`, transitions to `interview_invited` (validates date/time/location required), sends `recruitment_interview` email, supports resending updated schedule, and supports `rejected` with optional `sendEmail: true` (`recruitment_result`).
7. `POST /api/applications/bulk-invite-interview`: invites multiple `pending` applications, skips already `approved` applications, sends individual emails, returns counts.
8. `POST /api/applications/:id/convert-to-member` & `POST /api/applications/:id/resend-welcome`: defaults `unit` to `'BTV'`, creates user with 72h `resetTokenExpiresAt`, sends `recruitment_welcome` email, is idempotent on repeat call (does not duplicate `store.users`), and `resend-welcome` refreshes 72h token & re-emails.
9. Waitlist: `POST /api/recruitment/waitlist` deduplicates email; `POST /api/recruitment/waitlist/notify` rejects when closed (`400`), sends once per `recruitmentBatchId` when open, and does NOT re-send if called again or after `recruitmentTitle` typo edit.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx tests/recruitmentApi.test.ts`
Expected: FAIL (new routes/behaviors not implemented).

- [ ] **Step 3: Implement all recruitment & waitlist endpoints in `server/routes/cms.ts`**

Add helper `generateApplicationCode(existingIds: Set<string>): string` (`BKIC-<YY>-<4 safe alphanum>` using `crypto.randomBytes`), wire `requireRecruitmentAdmin`, `getRecruitmentPhase`, `checkRateLimit`, duplicate checks, email calls with graceful outbox fallback + `emailHistory` logging, and `db.save()`. Also ensure `PATCH /api/settings` accepts `recruitmentBatchId` and preserves it when omitted.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx tests/recruitmentApi.test.ts && npx tsc --noEmit`
Expected: ALL PASS.

---

### Task 4: Frontend API Client & AppContext Persistence

**Files:**
- Modify: `src/services/api.ts`
- Modify: `src/context/AppContext.tsx`

**Interfaces:**
- Consumes: Task 1 types & Task 3 endpoints.
- Produces:
  - `api.cms.trackApplication(payload: { studentId: string; applicationCode: string })`
  - `api.cms.updateApplication(id: string, payload: { status?: ApplicationStatus; reviewNotes?: string; interview?: { date: string; time: string; location: string; notes?: string }; sendEmail?: boolean; resendInterviewEmail?: boolean })`
  - `api.cms.bulkInviteInterview(payload: { applicationIds: string[]; interview: { date: string; time: string; location: string; notes?: string }; sendEmail?: boolean })`
  - `api.cms.resendApplicationWelcome(id: string)`
  - `api.cms.deleteApplication(id: string)`
  - `api.cms.joinRecruitmentWaitlist(payload: { email: string; fullName?: string; studentId?: string })`
  - `api.cms.getRecruitmentWaitlist()`
  - `api.cms.notifyRecruitmentWaitlist()`
  - Updated `AppContext` actions: `submitApplication` (returns `{ application, message, emailDelivery }`, no `alert()`), `updateApplication` (persists via `PATCH`, reloads applications & audit logs), `bulkInviteInterview`, `convertApplicationToMember` (returns `{ member, inviteLink, emailDelivery, message }`, no `alert()`), `resendApplicationWelcome`, `deleteApplication`.

- [ ] **Step 1: Add typed recruitment & waitlist methods in `src/services/api.ts`**

Ensure `api.cms.getApplications` also types optional `stats`, and `api.cms.convertApplicant` accepts `{ unit: UnitId; position?: string; sendEmail?: boolean }` and returns `{ success, message, member, inviteLink?, emailDelivery? }`.

- [ ] **Step 2: Wire real backend calls in `src/context/AppContext.tsx`**

Replace the state-only `updateApplicationStatus` stub with a real `PATCH /api/applications/:id` call (keeping `updateApplicationStatus` as a backwards-compatible wrapper if needed, plus full `updateApplication`, `bulkInviteInterview`, `resendApplicationWelcome`, `deleteApplication`), and remove blocking browser `alert()` calls from `submitApplication` & `convertApplicationToMember`.

- [ ] **Step 3: Verify type check**

Run: `npx tsc --noEmit`
Expected: 0 errors (fixing any call sites in `JoinPage.tsx` / `AdminApplicationsPage.tsx` in Tasks 5–6 or keeping signatures compatible).

---

### Task 5: Public Recruitment Portal UX (`ActivityCountdown`, `JoinPage`, `RecruitmentTab`)

**Files:**
- Modify: `src/components/activities/ActivityCountdown.tsx`
- Modify: `src/pages/JoinPage.tsx`
- Modify: `src/pages/activities/tabs/RecruitmentTab.tsx`

**Interfaces:**
- Consumes: `getRecruitmentPhase` (Task 1), `api.cms.trackApplication`, `api.cms.joinRecruitmentWaitlist`, `AppContext.submitApplication` (Task 4).
- Produces: Redesigned public `/join` (4-phase banner, no-ban form, Waitlist form, secure `MSSV + code` 3-round stepper tracker) and updated `/activities/tuyen-thanh-vien`.

- [ ] **Step 1: Upgrade `ActivityCountdown.tsx` with optional `expiredLabel` prop**

Keep existing defaults (`expiredLabel = 'Đã hết hạn đăng ký'`, `label = 'Thời gian còn lại để nộp hồ sơ'`) so all competition cards keep identical behavior while recruitment scheduled countdown can pass `expiredLabel="Cổng nộp đơn đã mở!"`.

- [ ] **Step 2: Rebuild `src/pages/JoinPage.tsx`**

Implement per spec Section 4.6.1:
- Sync URL query params `?tab=track&code=...&mssv=...` on mount.
- Compute `recruitmentPhase` via `getRecruitmentPhase(siteSettings)` (re-evaluate on `ActivityCountdown` `onExpire` so the form unlocks automatically right at `00:00+07:00`!).
- **When `closed` / `scheduled` / `expired`**: render phase-specific status card (with countdown to `startIso` for `scheduled`) + compact **Waitlist signup form** (`email`, optional `fullName`, optional `studentId`) with inline success/error feedback + Fanpage button + "Tra cứu hồ sơ đã nộp" switch.
- **When `open`**: render 2-section unified form (**no ban/track selector**):
  1. Thông tin sinh viên (Họ tên*, MSSV*, Email*, SĐT/Zalo*, Khoa* including `Khoa Điện tử và Trí tuệ nhân tạo`, Lớp sinh hoạt* with live Khóa auto-detection).
  2. Giới thiệu & Động lực (Lý do gia nhập BK-IC*, Kỹ năng/thế mạnh, Link GitHub/Portfolio/CV).
  - If `siteSettings.recruitmentFormUrl` is non-empty, show subtle optional backup link underneath without redirecting.
  - Inline error alert (handles 409 duplicate cleanly) and celebratory success card with copyable `BKIC-YY-XXXX` code, email delivery note, and 1-click jump to pre-filled Tracker tab.
- **Tracker Tab**: 2 inputs (`MSSV*` and `Mã hồ sơ*`), calls `api.cms.trackApplication`, displays 3-round horizontal/mobile-vertical stepper (`1. Tiếp nhận hồ sơ` → `2. Phỏng vấn trực tiếp` → `3. Kết quả`) + highlighted **Lịch Phỏng vấn Trực tiếp** card when `interview` is present.
- Use BK-IC `#0284C7` / `#075985` / `#F0F8FF` palette throughout.

- [ ] **Step 3: Update `src/pages/activities/tabs/RecruitmentTab.tsx`**

- Switch status check to `getRecruitmentPhase(siteSettings)` (supports `scheduled` countdown banner with `startIso` and `open` countdown with `deadlineIso`).
- Change the 3 club unit detail modals' CTA from `"Ứng tuyển ban này"` to `"Nộp đơn Ứng tuyển"` with note explaining general recruitment first.
- When `closed` / `scheduled` / `expired`, show a clear CTA to `/join` ("Đăng ký nhận thông báo mở tuyển") alongside Fanpage link.

- [ ] **Step 4: Verify type check & existing activities tests**

Run: `npx tsc --noEmit && npx tsx tests/activitiesHubRoutingAndTabs.test.ts`
Expected: PASS.

---

### Task 6: Admin Recruitment Console, RBAC UI Guard & Settings Consolidation

**Files:**
- Modify: `src/components/admin/AdminLayout.tsx`
- Modify: `src/pages/admin/AdminApplicationsPage.tsx`
- Modify: `src/pages/admin/AdminSettingsPage.tsx`
- Modify: `src/pages/admin/AdminContentPage.tsx`

**Interfaces:**
- Consumes: `api.cms` waitlist/application methods & `AppContext` recruitment actions (Task 4), `getRecruitmentPhase` (Task 1).
- Produces: Complete BCN/SysAdmin recruitment workflow UI & consolidated campaign scheduling settings.

- [ ] **Step 1: Restrict `/admin/applications` navigation in `src/components/admin/AdminLayout.tsx`**

Filter `adminNav` so `{ to: '/admin/applications', ... }` is only shown when `currentRole === 'admin' || currentRole === 'sysadmin' || currentUser.role === 'admin' || currentUser.role === 'sysadmin' || currentUser.unit === 'BN'`.

- [ ] **Step 2: Upgrade `src/pages/admin/AdminApplicationsPage.tsx`**

Implement per spec Section 4.6.3:
- Access guard banner if `currentUser` is not BCN/Admin/SysAdmin.
- 4 KPI cards (Tổng hồ sơ, Chờ duyệt Vòng 1, Mời phỏng vấn Vòng 2, Đã kết nạp Vòng 3) + 2 view tabs (`Hồ sơ ứng tuyển` and `Danh sách chờ (Waitlist)`).
- **Applications tab**: filter by Status (`all`, `pending`, `interview_invited`, `approved`, `rejected`) + Faculty + search (name/MSSV/code/email); multi-select checkboxes + **"Duyệt & Mời phỏng vấn hàng loạt (N)"** modal (shared date, time, room/location, notes, sendEmail toggle) showing batch delivery summary; clean toast notifications (no `alert()`).
- **Review & Action modal**:
  - Applicant details, motivation, skills, portfolio link, and **Lịch sử email đã gửi** list.
  - **Vòng 2 — Lên lịch & Gửi email mời phỏng vấn trực tiếp**: date, time, location, notes inputs + `sendEmail` checkbox + submit button ("Duyệt & Gửi email mời PV" or "Cập nhật lịch & Gửi lại email").
  - **Vòng 3 — Kết nạp Thành viên Chính thức**: unit select defaulting to `BTV` (options: `BTV`, `BDH`, `BN`), `sendEmail` checkbox (default on), button **"Kết nạp Thành viên"**, showing copyable 72h activation link + email status; for already-`approved` records, show **"Gửi lại email kích hoạt Portal"** button.
  - Internal review notes save button, **Từ chối** confirmation with optional *"Gửi email cảm ơn"* checkbox, and **Xóa hồ sơ** button with confirmation.
- **CSV Export**: updated columns (`Mã hồ sơ, Họ tên, MSSV, Email, SĐT, Khoa, Lớp, Trạng thái, Lịch phỏng vấn, Ngày nộp`).
- **Waitlist tab**: table of waitlist subscribers + notified status badge + Export CSV + **"Gửi thông báo mở tuyển"** button (enabled when `getRecruitmentPhase(siteSettings).phase === 'open'`).

- [ ] **Step 3: Upgrade `src/pages/admin/AdminSettingsPage.tsx` & clean duplicate block in `src/pages/admin/AdminContentPage.tsx`**

- `AdminSettingsPage.tsx`: show live 4-phase recruitment badge (`Đang đóng` / `Sắp mở theo lịch` / `Đang mở đơn` / `Đã kết thúc`) via `getRecruitmentPhase`, show current `recruitmentBatchId` with a **"Tạo đợt tuyển mới"** button (generates fresh `batch-YYYY-MM-XXXX` ID), validate `recruitmentStartDate <= recruitmentDeadline` when both set, and relabel `recruitmentFormUrl` as *"Liên kết biểu mẫu dự phòng (tùy chọn — để trống để dùng cổng nộp đơn trên website)"*.
- `AdminContentPage.tsx`: replace the partial 2-field recruitment block (which lacked `recruitmentStartDate` and `recruitmentBatchId`) with an info card linking directly to `/admin/settings` so recruitment configuration has a single source of truth.

- [ ] **Step 4: Full Verification Gate**

Run:
```bash
npx tsc --noEmit && npm run build && npx tsx tests/recruitmentCore.test.ts && npx tsx tests/recruitmentEmails.test.ts && npx tsx tests/recruitmentApi.test.ts && npx tsx tests/homepageAndClubUpdate.test.ts && npx tsx tests/navbarAndHeroTransition.test.ts && npx tsx tests/performanceAndPwa.test.ts && npx tsx tests/activitiesHubRoutingAndTabs.test.ts
```
Expected: TypeScript 0 errors, Vite production build succeeds, ALL 7 test suites PASS 100%, and `git diff data/db.json` confirms test runs left `data/db.json` untouched.
