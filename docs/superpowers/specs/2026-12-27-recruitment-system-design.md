# Thiết kế Hệ thống Tuyển Thành Viên Trực Tuyến — BK-IC Digital Hub

- **Ngày:** 2026-12-27
- **Phạm vi:** Cổng nộp đơn, tra cứu hồ sơ, điều phối phỏng vấn trực tiếp qua email, kết nạp thành viên chính thức và danh sách chờ (Waitlist)
- **Trạng thái:** Đã rà soát kỹ thuật — Chờ phê duyệt trước khi lập kế hoạch triển khai

---

## 1. Bối cảnh & Mục tiêu (Intent & Why)

Website BK-IC hiện có sẵn khung tuyển thành viên cơ bản (`RecruitmentTab`, `JoinPage`, `AdminApplicationsPage`, `AdminSettingsPage`, `server/routes/cms.ts`), nhưng chưa thể vận hành thật cho một đợt tuyển quân do 4 vấn đề cốt lõi:
1. **Tra cứu hồ sơ bị hỏng với sinh viên chưa đăng nhập**: `GET /api/applications` chặn khách chưa đăng nhập nên danh sách đơn phía trình duyệt luôn rỗng, tra cứu luôn báo không tìm thấy.
2. **Thao tác duyệt / từ chối trong Admin không lưu xuống database**: `updateApplicationStatus` hiện chỉ cập nhật state tạm trên React, tải lại trang là mất.
3. **Lệch cấu trúc ban/mảng ứng tuyển**: Form đang yêu cầu chọn Ban (kể cả Ban Chủ nhiệm — không phù hợp với ứng viên mới), trong khi bộ lọc Admin lại lọc theo 4 mảng cũ.
4. **Chưa có email tự động ở bất kỳ bước nào**: Không gửi mã hồ sơ sau khi nộp đơn, không gửi thư mời phỏng vấn trực tiếp, và khi kết nạp thành viên mới chưa tự gửi link kích hoạt tài khoản Portal.

**Mục tiêu nghiệp vụ:** Xây dựng quy trình tuyển thành viên khép kín **3 vòng** ổn định trên `bkic.studio` (đồng bộ JSON + Cloud Firestore + SMTP/Admin Outbox), cho phép sinh viên ứng tuyển chung vào BK-IC (không chia ban), giúp **Ban Chủ nhiệm (BCN) & Quản trị Hệ thống (SysAdmin)** duyệt hồ sơ, gửi email mời **phỏng vấn trực tiếp** (đơn lẻ hoặc hàng loạt) và kết nạp thành viên chính thức trong một thao tác.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- **Ứng tuyển chung không chia ban**: Sinh viên nộp đơn trực tiếp vào BK-IC, không phải chọn Ban hay mảng chuyên môn trên form.
- **Chống nộp trùng & bảo vệ form công khai**: Chặn nộp trùng theo MSSV hoặc email trong cùng đợt tuyển (`recruitmentBatchId`) hoặc đã là thành viên đang hoạt động, kèm rate-limit và kiểm tra định dạng hợp lệ.
- **Tra cứu hồ sơ bảo mật cho sinh viên**: Tra cứu công khai bằng cặp **MSSV + Mã hồ sơ** (dạng dễ nhập `BKIC-26-XXXX`), hiển thị tiến độ 3 vòng và lịch phỏng vấn trực tiếp (nếu đã được duyệt), tuyệt đối không để lộ thông tin cá nhân của ứng viên khác.
- **Phân quyền quản trị chặt chẽ**: Chỉ **Ban Chủ nhiệm (BCN)** và **Quản trị Hệ thống (`sysadmin`)** được xem danh sách đơn, cập nhật trạng thái, gửi email mời phỏng vấn, quản lý danh sách chờ và kết nạp thành viên.
- **Lưu trữ bền vững & gửi email mời phỏng vấn trực tiếp**: Lưu thật mọi thay đổi trạng thái (`pending` → `interview_invited` → `approved` / `rejected`) vào `data/db.json` và Cloud Firestore; nhập lịch phỏng vấn trực tiếp (ngày, giờ, phòng/địa điểm tại DUT, lưu ý) khi duyệt **từng đơn hoặc nhiều đơn cùng lúc** và tự động gửi email mời phỏng vấn (hỗ trợ cập nhật lịch và gửi lại email).
- **Kết nạp liền mạch (1 nút bấm)**: Chuyển ứng viên trúng tuyển thành thành viên chính thức (mặc định vào **Ban Thành viên — BTV**, cho phép chọn BĐH/BCN), tự tạo tài khoản + link thiết lập mật khẩu **hiệu lực 72 giờ** và tự động gửi email chúc mừng kích hoạt Portal (kèm nút gửi lại email kích hoạt trên hồ sơ đã duyệt).
- **Cổng nộp đơn tự động theo lịch hẹn (4 trạng thái theo giờ Việt Nam `Asia/Ho_Chi_Minh`)**: BCN/SysAdmin cài đặt **Ngày bắt đầu mở đơn (`recruitmentStartDate`)** và **Hạn chót (`recruitmentDeadline`)** trong Cài đặt. Hệ thống tự nhận diện 4 trạng thái (đồng bộ giờ VN trên cả frontend lẫn backend, tránh lệch 0h–7h sáng UTC):
  1. **Đang đóng** (`recruitmentStatus === 'closed'`): Hiển thị thông báo đóng tuyển + form Waitlist.
  2. **Sắp mở theo lịch** (`recruitmentStatus === 'open'` và hôm nay `< recruitmentStartDate`): Hiển thị banner **"Sắp mở đợt tuyển"** kèm **đồng hồ đếm ngược tới 00:00 ngày mở đơn (giờ VN)** + form Waitlist; đúng ngày sẽ tự động mở cổng nộp đơn mà không cần canh bật tay.
  3. **Đang mở đơn** (`recruitmentStatus === 'open'` và trong khoảng `recruitmentStartDate`..`recruitmentDeadline`): Hiển thị form nộp đơn + đếm ngược tới hạn chót.
  4. **Đã hết hạn** (hôm nay `> recruitmentDeadline`): Tự động đóng cổng nộp đơn.
- **Danh sách chờ (Waitlist) khi đóng hoặc sắp mở tuyển**: Khi chưa mở đơn (đang đóng hoặc sắp mở), sinh viên có thể để lại email nhận thông báo sớm; BCN/SysAdmin xem danh sách, xuất CSV và bấm 1 nút gửi thông báo mở tuyển khi đợt mới bắt đầu.

### Non-Goals
- Không làm hệ thống tự chọn ca phỏng vấn có giới hạn chỗ ngồi (Applicant self-booking slots).
- Không làm phiếu chấm điểm nhiều giám khảo có trọng số (Multi-panel rubric scoring).
- Không tạo tài khoản đăng nhập riêng cho ứng viên trước khi trúng tuyển.
- Không lưu file PDF CV tải lên ổ cứng server (chỉ nhận link CV/Portfolio/GitHub tùy chọn để phù hợp hạ tầng Render stateless).

### Anti-Goals
- Tuyệt đối không trả danh sách hồ sơ hoặc email/SĐT ứng viên qua endpoint công khai không xác thực.
- Tuyệt đối không mở quyền API tuyển dụng cho thành viên thường (kể cả thành viên thuộc Ban Thành viên BTV hoặc tân thành viên vừa được kết nạp).
- Không để thao tác duyệt/kết nạp bị lỗi hoàn toàn khi SMTP tạm chưa cấu hình — luôn lưu trạng thái xuống DB, ghi nhận vào Admin Outbox (fallback hiện có của `emailService.ts`) và báo rõ trạng thái gửi thư.
- Không hiển thị form nộp đơn khi đợt tuyển đang đóng hoặc đã quá hạn theo múi giờ `Asia/Ho_Chi_Minh`.

---

## 3. Các hướng tiếp cận đã cân nhắc (Approaches)

1. **Hướng 1 — Cổng Tuyển Quân 3 Vòng Khép Kín + Lịch Phỏng Vấn Trực Tiếp Khi Duyệt *(Đã chọn)***
   - *Cách hoạt động*: Form ứng tuyển chung không chia ban; tra cứu hồ sơ bảo mật bằng MSSV + Mã hồ sơ; BCN/SysAdmin nhập lịch phỏng vấn trực tiếp (ngày, giờ, địa điểm, ghi chú) ngay khi duyệt 1 hoặc nhiều đơn để gửi email mời phỏng vấn; kết nạp 1 nút vào BTV kèm email kích hoạt Portal (hiệu lực 72h); thêm Waitlist khi đóng tuyển.
   - *Lý do chọn*: Gọn, khớp chính xác quy trình 3 vòng phỏng vấn trực tiếp của BK-IC, xử lý dứt điểm toàn bộ lỗi hiện có và thay thế Google Form + Excel rời rạc mà không làm phình giao diện quản trị.
2. **Hướng 2 — Mini-ATS (Tạo sẵn ca phỏng vấn giới hạn chỗ + chấm điểm nhiều giám khảo)**
   - *Đánh đổi*: Phù hợp khi quy mô rất lớn (>50 ứng viên, nhiều hội đồng song song), nhưng nặng về cấu hình; có thể mở rộng từ Hướng 1 sau này nếu cần.
3. **Hướng 3 — Hybrid Waitlist + Google Form ngoài**
   - *Đánh đổi*: Đổi câu hỏi nhanh nhưng vẫn phụ thuộc Google Sheets thủ công, không đồng bộ tra cứu hồ sơ và kết nạp thành viên.

---

## 4. Thiết kế Chi tiết

### 4.1. Phân quyền (RBAC — Quyết định đã chốt)
- **Đối tượng được phép quản trị tuyển dụng**: Chỉ **Ban Chủ nhiệm (BCN: `unit === 'BN'` hoặc `role === 'admin'`)** và **Quản trị Hệ thống (`role === 'sysadmin'`)**.
- **Backend**: Thêm middleware riêng `requireRecruitmentAdmin` trong `server/middleware/auth.ts` (kiểm tra `isAdminRole(req.user.role) || req.user.unit === 'BN'`), áp dụng cho toàn bộ endpoint quản trị tuyển dụng và waitlist trong `server/routes/cms.ts` (thay thế `requireUnitOrRole(['BN', 'BTV'], ['admin'])` cũ vốn vô tình mở quyền cho toàn bộ thành viên thường BTV).
- **Frontend**:
  - `AdminLayout.tsx`: Chỉ hiển thị mục menu **"Đơn Tuyển dụng"** cho `admin`, `sysadmin` hoặc `unit === 'BN'` (ẩn với `leader` BĐH/BTV).
  - `AdminApplicationsPage.tsx`: Thêm lớp chặn hiển thị rõ ràng nếu truy cập trực tiếp không đủ quyền.
  - `AppContext.tsx`: Giữ điều kiện chỉ gọi `reloadApplications()` khi `isAdminOrBN` (đã khớp 100%).

### 4.2. Mô hình Dữ liệu (`src/types/index.ts` & `server/db.ts`)

#### Trạng thái hồ sơ (`ApplicationStatus`)
```ts
export type ApplicationStatus =
  | 'pending'            // Vòng 1: Đã tiếp nhận, chờ duyệt
  | 'interview_invited'  // Vòng 2: Đã duyệt vào phỏng vấn trực tiếp (kèm lịch & email)
  | 'approved'           // Vòng 3: Đã trúng tuyển & công nhận thành viên chính thức
  | 'rejected'           // Chưa phù hợp đợt này
  | 'under_review';      // Legacy: giữ tương thích ngược, hiển thị tương đương 'interview_invited'
```

#### Cấu trúc `Application` (mở rộng tương thích ngược)
- Giữ toàn bộ trường cũ, chuyển `interestTrack?: string` thành tùy chọn (mặc định lưu `'Thành viên BK-IC'` cho hồ sơ mới).
- Bổ sung:
  - `recruitmentBatchId?: string` — mã đợt tuyển ổn định lúc nộp (lấy từ `siteSettings.recruitmentBatchId`).
  - `recruitmentBatch?: string` — tên hiển thị của đợt tuyển lúc nộp (lấy từ `siteSettings.recruitmentTitle`).
  - `interview?: { date: string; time: string; location: string; notes?: string; invitedAt: string; invitedBy: string; emailSent?: boolean; deliveryMethod?: 'smtp' | 'outbox_fallback' }`.
  - `reviewedAt?: string`.
  - `convertedUserId?: string`.
  - `emailHistory?: Array<{ type: 'confirmation' | 'interview_invite' | 'welcome_onboard' | 'rejection'; sentAt: string; success: boolean; deliveryMethod?: 'smtp' | 'outbox_fallback'; note?: string }>`.

#### Mã hồ sơ thân thiện
- Format: `BKIC-<YY>-<4 ký tự in hoa/số loại trừ 0,O,1,I>` (ví dụ `BKIC-26-K7M4`), đảm bảo duy nhất trong `store.applications`.

#### Định danh đợt tuyển ổn định *(Đề xuất kỹ thuật)*
- Thêm `recruitmentBatchId?: string` vào `SiteSettings` (trong `server/db.ts`, `normalizeData` tự gán mặc định ổn định như `'batch-2026-01'` nếu chưa có).
- Khi Admin sửa lỗi chính tả `recruitmentTitle` giữa đợt tuyển, `recruitmentBatchId` giữ nguyên nên **không làm hỏng kiểm tra nộp trùng** và **không gửi nhầm email Waitlist hai lần**.
- Trong `AdminSettingsPage.tsx`, có nút **"Bắt đầu đợt tuyển mới"** để tạo `recruitmentBatchId` mới (ví dụ `batch-YYYY-MM-<4 ký tự>`) khi mở mùa tuyển tiếp theo. Đồng thời đồng bộ/gỡ bỏ khối trùng lặp cấu hình tuyển quân bên `AdminContentPage.tsx` (hoặc dẫn link sang `AdminSettingsPage`) để tránh sửa lệch giữa 2 nơi.

#### Danh sách chờ (`RecruitmentWaitlistEntry`)
- Thêm `recruitmentWaitlist: RecruitmentWaitlistEntry[]` vào `DatabaseSchema` (`server/db.ts` khởi tạo `[]` trong `normalizeData`; `firestoreSync.ts` tự đồng bộ collection này):
```ts
export interface RecruitmentWaitlistEntry {
  id: string;
  email: string;
  fullName?: string;
  studentId?: string;
  createdAt: string;
  notifiedAt?: string;
  batchIdNotified?: string;
}
```

### 4.3. Thiết kế API Backend (`server/routes/cms.ts`)

| Endpoint | Quyền | Chức năng & Quy tắc |
|---|---|---|
| `POST /api/applications` | Công khai (Rate-limit 5 req/15 phút/IP) | Kiểm tra đợt tuyển đang mở (`recruitmentStatus === 'open'`, trong khoảng `recruitmentStartDate`..`recruitmentDeadline` theo `Asia/Ho_Chi_Minh`). Bắt buộc: `fullName`, `studentId`, `email` (hợp lệ), `phone`, `faculty`, `classId`, `motivation`. Không yêu cầu `interestTrack`. Chặn trùng (`409`) nếu `studentId` hoặc `email` đã có đơn ở trạng thái `pending`/`interview_invited`/`under_review`/`approved` trong cùng `recruitmentBatchId`, hoặc đã là thành viên `active` trong `store.users`. Tạo mã `BKIC-YY-XXXX`, lưu DB + AuditLog, gửi **Email xác nhận nộp đơn** và trả `{ success, message, application, emailDelivery }`. |
| `POST /api/applications/track` | Công khai (Rate-limit 20 req/15 phút/IP) | Nhận `{ studentId, applicationCode }` qua body (không truyền trên URL query). Khớp không phân biệt hoa/thường cả 2 trường. Chỉ trả dữ liệu công khai an toàn: `{ id, fullName, studentId, faculty, classId, status, submittedAt, recruitmentBatch, interview: interview ? { date, time, location, notes } : null }`. Tuyệt đối không trả `email`, `phone`, hay ghi chú nội bộ `reviewNotes`. |
| `GET /api/applications` | `requireRecruitmentAdmin` (BCN / SysAdmin) | Trả danh sách hồ sơ mới nhất trước + `stats: { total, pending, interviewInvited, approved, rejected }`. |
| `PATCH /api/applications/:id` | `requireRecruitmentAdmin` (BCN / SysAdmin) | Lưu thật cập nhật `status`, `reviewNotes`, `interview`, `sendEmail`, `resendInterviewEmail`. Khi chuyển sang `interview_invited` (hoặc cập nhật lịch & gửi lại): bắt buộc `interview.date`, `interview.time`, `interview.location`; lưu `interview` + gửi **Email mời phỏng vấn trực tiếp** (nếu `sendEmail !== false`). Khi chuyển sang `rejected` và `sendEmail === true`: gửi **Email cảm ơn**. Ghi `emailHistory`, `auditLogs` và `db.save()`. |
| `POST /api/applications/bulk-invite-interview` | `requireRecruitmentAdmin` (BCN / SysAdmin) | Nhận `{ applicationIds, interview: { date, time, location, notes? }, sendEmail? }`. Cập nhật lịch phỏng vấn trực tiếp cho tất cả đơn hợp lệ (bỏ qua đơn đã `approved`), gửi email riêng cho từng ứng viên, lưu DB 1 lần và trả báo cáo `{ invitedCount, emailedCount, failedEmails }`. |
| `POST /api/applications/:id/convert-to-member` | `requireRecruitmentAdmin` (BCN / SysAdmin) | Mặc định `unit = 'BTV'` (cho phép chọn `'BDH'` hoặc `'BN'`). Tạo hoặc cập nhật user (`accountStatus: 'pending_setup'`), phát hành token thiết lập mật khẩu 1 lần với **hiệu lực 72 giờ** (`generateSecureResetToken(72 * 60 * 60 * 1000)`) + link `${getPublicAppUrl(req)}/reset-password?token=...`, gửi **Email chúc mừng & kích hoạt Portal** (nếu `sendEmail !== false`), lưu `app.convertedUserId`, `app.status = 'approved'`, ghi `emailHistory` & `auditLogs`, trả `{ success, message, member, inviteLink, emailDelivery }`. |
| `POST /api/applications/:id/resend-welcome` | `requireRecruitmentAdmin` (BCN / SysAdmin) | Cho phép gửi lại email kích hoạt Portal (cấp lại token mới 72h) cho ứng viên đã `approved` nếu họ bỏ lỡ hoặc quá hạn link trước đó. |
| `DELETE /api/applications/:id` | `requireRecruitmentAdmin` (BCN / SysAdmin) | Xóa đơn rác/thử nghiệm và ghi AuditLog. |
| `POST /api/recruitment/waitlist` | Công khai (Rate-limit 5 req/15 phút/IP) | Lưu đăng ký nhận thông báo sớm (`email` bắt buộc, `fullName`/`studentId` tùy chọn), chống trùng email thân thiện. |
| `GET /api/recruitment/waitlist` | `requireRecruitmentAdmin` (BCN / SysAdmin) | Trả danh sách chờ. |
| `POST /api/recruitment/waitlist/notify` | `requireRecruitmentAdmin` (BCN / SysAdmin) | Chỉ chạy khi đợt tuyển đang `open`. Gửi email thông báo mở tuyển tới toàn bộ người chưa được báo cho `recruitmentBatchId` hiện tại, cập nhật `notifiedAt` & `batchIdNotified`, trả thống kê đã gửi. |

### 4.4. Thời hạn Link Kích Hoạt Tân Thành Viên *(Đề xuất kỹ thuật)*
- `generateSecureResetToken(ttlMs = 15 * 60 * 1000)` trong `server/services/authSecurity.ts`:
  - Giữ nguyên mặc định **15 phút** cho mọi luồng *Quên mật khẩu* hiện có (không ảnh hưởng bảo mật hay test hiện hữu).
  - Truyền riêng **`72 * 60 * 60 * 1000` (72 giờ)** cho email kích hoạt tài khoản tân thành viên sau khi kết nạp, để sinh viên có đủ 3 ngày mở mail và đặt mật khẩu.
- Cập nhật thông báo hết hạn trên `GET /api/auth/verify-reset-token` và `ResetPasswordPage.tsx` tránh cứng chữ "15 phút" khi token có thời hạn khác, đồng thời ghi chú trong email chào mừng rằng nếu link hết hạn sinh viên vẫn có thể bấm *"Quên mật khẩu?"* tại `/login` bất cứ lúc nào.

### 4.5. Hệ thống Email Tuyển Quân (`server/services/emailService.ts`)

Mở rộng `OutboxEmail['type']` và dùng chung `dispatchEmail()` hiện có (SMTP thật hoặc fallback Admin Outbox):
1. **`sendRecruitmentConfirmationEmail`**: Xác nhận đã nhận đơn, nổi bật **Mã hồ sơ**, tóm tắt 3 vòng tuyển, nút tới `/join?tab=track&code=...&mssv=...`.
2. **`sendRecruitmentInterviewInviteEmail`**: Thông báo **Đã qua Vòng 1 & Mời Phỏng vấn Trực tiếp**, khung nổi bật ghi rõ **Ngày – Giờ – Phòng/Địa điểm tại ĐH Bách khoa – Ghi chú chuẩn bị**.
3. **`sendRecruitmentWelcomeEmail`**: Chúc mừng trở thành **Thành viên chính thức BK-IC**, đơn vị tiếp nhận, nút **Thiết lập mật khẩu & Kích hoạt Portal (hiệu lực 72 giờ)** và hướng dẫn dự phòng nếu quá hạn.
4. **`sendRecruitmentRejectionEmail`**: Thư cảm ơn trân trọng, động viên tham gia các workshop/cuộc thi mở của BK-IC và hẹn đợt tuyển sau.
5. **`sendRecruitmentWaitlistOpenEmail`**: Thông báo mở đợt tuyển mới, hạn chót nhận hồ sơ và nút **Nộp đơn ngay**.

### 4.6. Giao diện Người dùng (Frontend)

#### 1. Trang Nộp Đơn & Tra Cứu (`src/pages/JoinPage.tsx`)
- Đồng bộ bảng màu xanh–trắng BK-IC (`#0284C7`, `#075985`, `#F0F8FF`, `#E0F2FE`), tối ưu mobile.
- Đọc query `?tab=track&code=...&mssv=...` để mở thẳng tab tra cứu và điền sẵn khi ứng viên bấm từ email.
- **Tab 1 — Nộp đơn ứng tuyển**:
  - *Khi đang đóng hoặc sắp mở theo lịch*: Nếu có lịch mở trong tương lai (`recruitmentStartDate > hôm nay giờ VN`), hiện banner **"Sắp mở đợt tuyển thành viên"** kèm ngày mở chính thức & **đồng hồ đếm ngược tới ngày mở đơn**; còn nếu đang đóng thì hiện thông báo chưa mở đợt tuyển. Cả hai trạng thái đều đi kèm **Form Đăng ký nhận thông báo sớm (Waitlist)** (Email*, Họ tên, MSSV tùy chọn) + nút Fanpage + nút chuyển sang Tra cứu hồ sơ đã nộp.
  - *Khi đang mở tuyển* (tự động mở đúng 00:00 ngày `recruitmentStartDate` giờ VN và tự đóng sau 23:59 ngày `recruitmentDeadline`): Luôn hiển thị **Cổng nộp đơn trực tiếp trên website BK-IC** (không chia ban), gồm 2 phần gọn:
    1. **Thông tin cá nhân & học tập**: Họ tên*, MSSV*, Email*, SĐT/Zalo*, Khoa* (đầy đủ các khoa DUT bao gồm `Khoa Điện tử và Trí tuệ nhân tạo`), Lớp sinh hoạt* (tự nhận Khóa).
    2. **Giới thiệu & Động lực**: Vì sao muốn gia nhập BK-IC*, Kỹ năng/thế mạnh đã tiếp cận (tùy chọn), Link CV/Portfolio/GitHub (tùy chọn).
  - *Nếu Admin có điền `recruitmentFormUrl` (tùy chọn dự phòng)*: chỉ hiện 1 liên kết phụ nhỏ bên dưới form (*"Hoặc mở biểu mẫu dự phòng"*), không chuyển hướng hay khóa form chính trên web.
  - Bỏ `alert()`; báo lỗi inline và màn hình thành công hiển thị **Mã hồ sơ sao chép nhanh**, trạng thái email xác nhận, và nút xem tiến độ ngay.
- **Tab 2 — Tra cứu trạng thái hồ sơ**:
  - Nhập **MSSV*** và **Mã hồ sơ*** (`POST /api/applications/track`).
  - Hiển thị **Thanh tiến trình 3 vòng** (`1. Nộp hồ sơ` → `2. Phỏng vấn trực tiếp` → `3. Kết quả`) + Thẻ **Lịch Phỏng vấn Trực tiếp** nổi bật (Ngày, Giờ, Phòng/Địa điểm, Lưu ý) khi đã được mời phỏng vấn.

#### 2. Tab Tuyển Thành Viên (`src/pages/activities/tabs/RecruitmentTab.tsx`)
- Đổi nhãn CTA trong modal chi tiết 3 ban từ `"Ứng tuyển ban này"` thành `"Nộp đơn Ứng tuyển"` và chú thích rõ sinh viên ứng tuyển chung vào BK-IC trước khi định hướng vào ban.
- Khi đóng tuyển, thêm nút phụ dẫn tới `/join` để đăng ký nhận thông báo sớm (Waitlist) song song với nút Fanpage.

#### 3. Trang Quản Trị Tuyển Dụng (`src/pages/admin/AdminApplicationsPage.tsx`)
- **4 thẻ KPI**: Tổng hồ sơ | Chờ duyệt (Vòng 1) | Mời phỏng vấn (Vòng 2) | Đã kết nạp (Vòng 3).
- **2 tab quản lý**: `Hồ sơ ứng tuyển` và `Danh sách chờ (Waitlist)`.
- **Tab Hồ sơ ứng tuyển**:
  - Lọc theo **Trạng thái**, **Khoa**, và tìm theo **Tên / MSSV / Mã hồ sơ / Email** (bỏ bộ lọc 4 mảng cũ).
  - Checkbox chọn nhiều hồ sơ + nút **"Duyệt & Mời phỏng vấn hàng loạt (N hồ sơ)"** nhập chung Ngày, Giờ, Phòng/Địa điểm, Lưu ý và gửi email đồng loạt.
  - **Modal Chi tiết & Xử lý hồ sơ**:
    - Thông tin ứng viên, động lực, kỹ năng, link portfolio và **Lịch sử email đã gửi**.
    - **Vòng 2 — Duyệt & Lên lịch Phỏng vấn Trực tiếp**: Ngày*, Giờ*, Phòng/Địa điểm tại DUT*, Lưu ý, checkbox gửi email (mặc định bật) → **"Duyệt & Gửi email mời phỏng vấn"** (hoặc **"Cập nhật lịch & Gửi lại email"**).
    - **Vòng 3 — Kết nạp Thành viên Chính thức**: chọn Ban tiếp nhận (**mặc định BTV**, cho phép đổi BĐH/BCN), checkbox gửi email chúc mừng + link kích hoạt 72h (mặc định bật) → **"Kết nạp Thành viên"**, hiển thị link kích hoạt sao chép nhanh; với đơn đã `approved`, hiển thị nút **"Gửi lại email kích hoạt Portal"**.
    - **Ghi chú & Từ chối**: lưu ghi chú nội bộ độc lập; bấm **"Từ chối"** kèm checkbox tùy chọn gửi email cảm ơn; có nút xóa đơn rác.
  - **Xuất CSV** cập nhật đầy đủ cột mới (Mã hồ sơ, Họ tên, MSSV, Email, SĐT, Khoa, Lớp, Trạng thái, Lịch phỏng vấn, Ngày nộp).
- **Tab Danh sách chờ (Waitlist)**: Xem danh sách email chờ, trạng thái đã báo tin cho đợt hiện tại hay chưa, Xuất CSV và nút **"Gửi thông báo mở tuyển"** (chỉ bật khi đợt tuyển đang `open`).

#### 4. Trang Cài đặt (`src/pages/admin/AdminSettingsPage.tsx`)
- Hiển thị mã đợt tuyển hiện tại (`recruitmentBatchId`) kèm nút **"Tạo đợt tuyển mới"** khi mở mùa tuyển mới.
- Cập nhật mô tả `recruitmentFormUrl` rõ ràng là **Liên kết biểu mẫu dự phòng (tùy chọn)** — để trống để dùng hoàn toàn cổng nộp đơn trực tiếp trên website BK-IC.

---

## 5. Ràng buộc & Điểm để lại cho Builder

### Các quyết định kỹ thuật mặc định đã chốt
- Phân quyền quản trị tuyển dụng giới hạn chặt cho **BCN + SysAdmin** thông qua `requireRecruitmentAdmin`.
- Link kích hoạt tân thành viên có hạn **72 giờ**, trong khi luồng Quên mật khẩu giữ nguyên **15 phút**.
- Dùng `recruitmentBatchId` ổn định để chống nộp trùng và tránh gửi trùng Waitlist.
- Dùng cổng nộp đơn trực tiếp trên website làm luồng chính; `recruitmentFormUrl` chỉ là liên kết dự phòng tùy chọn.

### Điểm để lại cho người triển khai (Builder)
- Bố cục chi tiết CSS/spacing, hiệu ứng chuyển động của modal, stepper 3 vòng, toast thông báo.
- Chi tiết helper xuất CSV và cấu trúc bộ test tự động kiểm tra toàn bộ API, phân quyền BCN/SysAdmin vs BTV thường, bảo mật tra cứu, gửi email/Outbox và tương thích dữ liệu cũ.
