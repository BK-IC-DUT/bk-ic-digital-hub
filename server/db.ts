// Persistent JSON Database Engine for BK-IC Digital Hub
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type {
  User,
  TrainingSession,
  AttendanceRecord,
  AttendanceRequest,
  Task,
  MonthlyEvaluation,
  Notification,
  ExportLog,
  AuditLog,
  Application,
  RecruitmentWaitlistEntry,
  InnovationProject,
  ClubEvent,
  ProvenanceArticle,
  SiteSettings,
  ClubUnit,
  PenaltyTicket,
  UnitId
} from '../src/types/index.ts';

import { loadCloudData, saveCloudData } from './services/firestoreSync.ts';
import { DEFAULT_QR_INTERVAL_SEC } from './timeUtils.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DecoupledFeedback {
  id: string;
  sessionId: string;
  sessionTitle: string;
  submissionToken: string; // Cryptographic opaque token for decoupling
  contentQuality: number; // 1-5
  delivery: number; // 1-5
  durationSuitability: number; // 1-5
  usefulness: number; // 1-5
  valuableTakeaway?: string;
  improvementSuggestion?: string;
  nextTopicIdea?: string;
  submittedAt: string;
  updatedAt?: string;

  // Identified Feedback Fields (Attributed to Member)
  memberId?: string;
  memberName?: string;
  studentId?: string;
  memberEmail?: string;
  unit?: UnitId;
  isAnonymous?: boolean;

  // Legacy backwards compatibility fields
  feedbackText?: string;
  authorHash?: string;
  usefulnessScore?: number;
  clarityScore?: number;
  organizationScore?: number;
}

export interface FeedbackEligibility {
  id: string;
  sessionId: string;
  memberId: string;
  hasSubmitted: boolean;
  submissionToken?: string;
  submittedAt?: string;
  updatedAt?: string;
  warningSentAt?: string;
  penaltyTicketId?: string;
}

export interface DatabaseSchema {
  units: ClubUnit[];
  users: User[];
  sessions: TrainingSession[];
  attendance: AttendanceRecord[];
  attendanceRecords?: AttendanceRecord[];
  attendanceRequests: AttendanceRequest[];
  feedbackEligibility: FeedbackEligibility[];
  feedbacks: DecoupledFeedback[];
  penaltyTickets: PenaltyTicket[];
  tasks: Task[];
  evaluations: MonthlyEvaluation[];
  notifications: Notification[];
  exportLogs: ExportLog[];
  auditLogs: AuditLog[];
  applications: Application[];
  recruitmentWaitlist?: RecruitmentWaitlistEntry[];
  projects: InnovationProject[];
  events: ClubEvent[];
  articles: ProvenanceArticle[];
  news?: any[];
  facebookSyncState?: { seenPostIds: number[]; lastRunAt?: string; lastError?: string | null };
  siteSettings: SiteSettings;
  workshopRegistrations?: any[];
  competitionRegistrations?: any[];
  partnershipRequests?: any[];
}

// 3 Main Units of BK-IC (Structure)
// Initial Homepage News Crawled from Official BK-IC Facebook Fanpage (Default status: draft)
export const INITIAL_NEWS = [
  {
    id: 'news-06',
    title: 'Workshop: Đổi mới sáng tạo có hệ thống với TRIZ App tích hợp AI',
    description: 'Workshop thực hành diễn ra 8h30–11h30, Thứ Bảy 26/12/2026 tại Trường Đại học Bách khoa – Đại học Đà Nẵng (54 Nguyễn Lương Bằng). Người tham dự xác định vấn đề theo tư duy thiết kế, phân tích mâu thuẫn hệ thống và tìm giải pháp theo nguyên tắc TRIZ trên TRIZ App có trợ lý AI, cùng TS. Doãn Minh Đăng và TS. Nguyễn Quang Như Quỳnh. Tham dự miễn phí, số lượng có hạn; đăng ký trước 23h59 ngày 22/12/2026 tại app.trizstudies.org/workshops/5.',
    category: 'Workshop',
    publishedAt: '16/12/2026',
    image: '/images/bkic/news_workshop_triz_ai.jpg',
    slug: 'workshop-doi-moi-sang-tao-co-he-thong-voi-triz-app-tich-hop-ai',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '2 phút đọc',
    status: 'draft',
    verificationNotes: 'Bài chia sẻ lại từ Viện Khoa học & Công nghệ Bách Khoa Đà Nẵng. Cần BCN xác nhận trước khi xuất bản; gỡ hoặc cập nhật sau khi hết hạn đăng ký 22/12/2026.',
    priority: 'high'
  },
  {
    id: 'news-07',
    title: 'Hội thảo “Xây dựng cơ sở dữ liệu thúc đẩy tăng trưởng doanh số doanh nghiệp”',
    description: 'Hội thảo thuộc khuôn khổ HUB Network Đà Nẵng, diễn ra 14:00–17:00, Thứ Ba 15/12/2026 tại Khu E, tầng 4, tòa nhà ICT1 – Công viên phần mềm Đà Nẵng số 2. Ba diễn giả đến từ WORKi.vn, Trung tâm Đổi mới Sáng tạo Đà Nẵng (DNIC) và Viện Đổi mới sáng tạo Quốc gia chia sẻ cách xây dựng, chuẩn hóa cơ sở dữ liệu cung – cầu công nghệ và biến dữ liệu thành cơ hội tăng trưởng cho doanh nghiệp.',
    category: 'Sự kiện',
    publishedAt: '12/12/2026',
    image: '/images/bkic/news_hoi_thao_du_lieu_hub_network.jpg',
    slug: 'hoi-thao-xay-dung-co-so-du-lieu-thuc-day-tang-truong-doanh-so',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '3 phút đọc',
    status: 'draft',
    verificationNotes: 'Sự kiện đã diễn ra ngày 15/12/2026. Cần BCN xác nhận vai trò của BK-IC và bổ sung kết quả/hình ảnh sau sự kiện.',
    priority: 'normal'
  },
  {
    id: 'news-08',
    title: 'Mở cổng nộp hồ sơ xét chọn “Sinh viên 5 tốt”, “Tập thể Sinh viên 5 tốt” cấp thành phố và “Giải thưởng 9/1” năm học 2025 – 2026',
    description: 'Từ ngày 04/12/2026 đến hết ngày 10/12/2026, Hội Sinh viên Việt Nam thành phố Đà Nẵng mở cổng nộp hồ sơ xét chọn danh hiệu “Sinh viên 5 tốt”, “Tập thể Sinh viên 5 tốt” cấp thành phố và “Giải thưởng 9/1” năm học 2025 – 2026. Danh hiệu dành cho sinh viên đạt đủ 5 tiêu chí: Đạo đức tốt, Học tập tốt, Thể lực tốt, Tình nguyện tốt và Hội nhập tốt.',
    category: 'Thông báo',
    publishedAt: '04/12/2026',
    image: '/images/bkic/news_sinh_vien_5_tot_2026.jpg',
    slug: 'mo-cong-nop-ho-so-sinh-vien-5-tot-va-giai-thuong-9-1-2025-2026',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '2 phút đọc',
    status: 'draft',
    verificationNotes: 'Bài chia sẻ lại từ Hội Sinh viên Đại học Bách khoa – ĐHĐN. Hạn nộp hồ sơ đã kết thúc ngày 10/12/2026; BCN cân nhắc có nên xuất bản.',
    priority: 'low'
  },
  {
    id: 'news-09',
    title: 'Chúc mừng thành viên BK-IC Đoàn Hoàng Thiên Phú đạt Giải Ba Cuộc thi Sáng tạo trẻ Quốc gia trong lĩnh vực Trí tuệ nhân tạo 2026',
    description: 'BK-IC chúc mừng Đoàn Hoàng Thiên Phú – sinh viên lớp 23T_DT3, thành viên CLB – cùng đội tuyển IT_YOUTH giành Giải Ba (Bảng C) tại Vòng Chung kết Cuộc thi Sáng tạo trẻ Quốc gia trong lĩnh vực Trí tuệ nhân tạo năm 2026 do Trung ương Đoàn TNCS Hồ Chí Minh tổ chức tại Hà Nội từ ngày 27–29/11/2026. Trong năm học, Thiên Phú còn giành Giải Nhất AI Cross-border Hackathon 2026, Startup Runway 2026, BK SHARK 2026 và BK Smart Campus 2026.',
    category: 'Thành tựu',
    publishedAt: '30/11/2026',
    image: '/images/bkic/news_giai_ba_sang_tao_tre_ai_2026.jpg',
    slug: 'doan-hoang-thien-phu-giai-ba-sang-tao-tre-quoc-gia-ai-2026',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '3 phút đọc',
    status: 'draft',
    verificationNotes: 'Cần BCN xác nhận quyền công khai thông tin cá nhân và hình ảnh.',
    priority: 'high'
  },
  {
    id: 'news-10',
    title: 'Dấu ấn rực rỡ của Phó Chủ nhiệm Nguyễn Thiện Quốc cùng dự án RespirAI',
    description: 'BK-IC chúc mừng anh Nguyễn Thiện Quốc – Phó Chủ nhiệm CLB nhiệm kỳ 2025 – 2026 – cùng nhóm nghiên cứu (Võ Hoàng, Ngô Quang Thắng) dưới sự hướng dẫn của ThS. Nguyễn Quang Tân và TS. Nguyễn Hồ Sĩ Hùng với dự án RespirAI – ống nghe thông minh tích hợp AI hỗ trợ phát hiện sớm dấu hiệu bất thường ở phổi, đạt độ chính xác 92,23%. Dự án có 02 công bố khoa học và 08 giải thưởng giai đoạn 2025 – 2026, trong đó có Giải Nhất Quốc tế CITX.C 2026 và Best Paper Presentation Award tại Hội nghị quốc tế AIEI 2026.',
    category: 'Thành tựu',
    publishedAt: '23/11/2026',
    image: '/images/bkic/news_respirai_thanh_tich.jpg',
    slug: 'dau-an-pho-chu-nhiem-nguyen-thien-quoc-cung-du-an-respirai',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '3 phút đọc',
    status: 'draft',
    verificationNotes: 'Cần BCN xác nhận quyền công khai thông tin cá nhân và hình ảnh.',
    priority: 'high'
  },
  {
    id: 'news-01',
    title: 'Chúc mừng thành viên BK-IC xuất sắc nhận học bổng Nitori',
    description: 'BK-IC chúc mừng Nguyễn Hoàng Long – thành viên CLB nhận Học bổng Quốc tế Nitori. Đây là sự ghi nhận cho những nỗ lực học tập, thành tích và tinh thần cống hiến của thành viên.',
    category: 'Thành tựu',
    publishedAt: '04/11/2026',
    image: '/images/bkic/news_nitori_scholarship.jpg',
    slug: 'chuc-mung-thanh-vien-nhan-hoc-bong-nitori',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '3 phút đọc',
    status: 'draft',
    verificationNotes: 'Cần BCN xác nhận quyền công khai thông tin cá nhân và hình ảnh.',
    priority: 'high'
  },
  {
    id: 'news-02',
    title: 'Phát động cuộc thi Ý tưởng sáng tạo chuyển đổi số thanh niên Liên Chiểu 2026',
    description: 'Ban Chấp hành Đoàn TNCS Hồ Chí Minh phường Liên Chiểu phối hợp cùng BK-IC phát động cuộc thi nhằm khuyến khích thanh niên đề xuất các giải pháp sáng tạo, ứng dụng công nghệ và giải quyết những vấn đề thực tiễn tại địa phương.',
    category: 'Cuộc thi',
    publishedAt: '26/09/2026',
    image: '/images/bkic/news_digital_transformation_lienchieu.jpg',
    slug: 'cuoc-thi-y-tuong-sang-tao-chuyen-doi-so-lien-chieu-2026',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '3 phút đọc',
    status: 'draft',
    verificationNotes: 'Cần BCN xác nhận kết quả và tình trạng tổ chức sau khi cuộc thi kết thúc.',
    priority: 'high'
  },
  {
    id: 'news-03',
    title: 'FIRST MEETING – Khởi động hành trình mới cùng BK-IC!',
    description: 'Bài đăng giới thiệu buổi gặp mặt đầu tiên, mở đầu hành trình hoạt động mới của BK-IC.',
    category: 'Hoạt động CLB',
    publishedAt: '08/09/2026',
    image: '/images/bkic/news_first_meeting.jpg',
    slug: 'first-meeting-khoi-dong-hanh-trinh-moi',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '2 phút đọc',
    status: 'draft',
    verificationNotes: 'Chưa đủ nội dung chi tiết. Cần bổ sung nội dung và hình ảnh gốc trước khi xuất bản.',
    priority: 'low'
  },
  {
    id: 'news-04',
    title: 'BK SHARK 2026 chính thức mở đơn đăng ký',
    description: 'Cuộc thi Khởi nghiệp trong sinh viên – BK SHARK 2026 do Trường Đại học Bách khoa – Đại học Đà Nẵng tổ chức, tạo môi trường để sinh viên phát triển ý tưởng, học hỏi từ chuyên gia và kết nối doanh nghiệp.',
    category: 'Cuộc thi',
    publishedAt: '15/04/2026',
    image: '/images/bkic/news_bkshark_2026_launch.jpg',
    slug: 'bk-shark-2026-chinh-thuc-mo-don-dang-ky',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '4 phút đọc',
    status: 'draft',
    verificationNotes: 'Cần xác nhận vai trò chính thức của BK-IC trong cuộc thi và trạng thái hiện tại của chương trình.',
    priority: 'high'
  },
  {
    id: 'news-05',
    title: 'Ra mắt Câu lạc bộ BK-IC: Kiến tạo bệ phóng cho thế hệ kỹ sư – doanh nhân tương lai',
    description: 'BK-IC chính thức ra mắt, đánh dấu sự khởi đầu của một tổ chức hướng đến thúc đẩy tinh thần khởi nghiệp và đổi mới sáng tạo trong cộng đồng sinh viên.',
    category: 'Tin tức CLB',
    publishedAt: '06/04/2026',
    image: '/images/bkic/news_bkic_launch_ceremony.jpg',
    slug: 'ra-mat-cau-lac-bo-bk-ic',
    detailUrl: 'https://www.facebook.com/dut.bkic',
    source: 'Facebook Fanpage BK-IC',
    sourceUrl: 'https://www.facebook.com/dut.bkic',
    readTime: '3 phút đọc',
    status: 'draft',
    verificationNotes: 'Cần BCN xác nhận nội dung và cách diễn đạt chính thức về sự kiện ra mắt.',
    priority: 'high'
  }
];

export const INITIAL_UNITS: ClubUnit[] = [
  {
    id: 'BN',
    name: 'Ban Chủ nhiệm',
    shortName: 'BCN',
    description: 'Quản lý chung và đưa ra quyết định phê duyệt cuối cùng theo thẩm quyền.',
    leaderName: 'Phạm Lê Tú'
  },
  {
    id: 'BDH',
    name: 'Ban Điều hành',
    shortName: 'BĐH',
    description: 'Tổ chức hoạt động, phối hợp giữa các ban và điều phối công việc theo phân quyền.',
    leaderName: 'Lê Anh Khoa'
  },
  {
    id: 'BTV',
    name: 'Ban Thành viên',
    shortName: 'BTV',
    description: 'Quản lý hồ sơ thành viên, theo dõi tình trạng thành viên và thực hiện các nghiệp vụ nhân sự, điểm danh theo quyền được giao.',
    leaderName: 'Nguyễn Hoàng Long'
  }
];

const MAX_AUDIT_LOGS = 500;
const MAX_NOTIFICATIONS = 500;
const MAX_EXPORT_LOGS = 200;

export const SYSADMIN_USER_ID = 'usr-1792903694464';
export const SYSADMIN_EMAIL = 'hoanglong280907@gmail.com';
export const SYSADMIN_STUDENT_ID = '102250342';
export const SYSADMIN_FULL_NAME = 'Nguyễn Hoàng Long';

// Primary System Admin User (Integrated into Nguyễn Hoàng Long's official club member account)
export const INITIAL_USERS: User[] = [
  {
    id: SYSADMIN_USER_ID,
    memberId: 'BKIC-BTV-102250342',
    email: SYSADMIN_EMAIL,
    fullName: SYSADMIN_FULL_NAME,
    studentId: SYSADMIN_STUDENT_ID,
    phone: '0945667379',
    faculty: 'Khoa Điện tử và Trí tuệ nhân tạo',
    classId: '25T_KHDL',
    academicYear: '25',
    role: 'sysadmin',
    unit: 'BTV',
    committee: 'BTV',
    position: 'Thành viên Ban Thành viên',
    joinDate: '2026-10-25',
    status: 'active',
    statusEffectiveDate: '2026-10-26',
    accountStatus: 'active',
    emailVerified: true,
    createdAt: '2026-10-25T04:48:14.463Z',
    statusHistory: [
      {
        id: 'sh-1792903694464',
        previousStatus: 'active',
        newStatus: 'active',
        effectiveDate: '2026-10-25',
        reason: 'Tài khoản thành viên kiêm Quản trị Hệ thống (SysAdmin) BK-IC',
        approvedBy: 'Ban Chủ nhiệm CLB',
        updatedBy: SYSADMIN_FULL_NAME,
        timestamp: '2026-10-25T04:48:14.463Z'
      }
    ]
  }
];

// Empty datasets ready for real user input
export const INITIAL_SESSIONS: TrainingSession[] = [];
export const INITIAL_ATTENDANCE: AttendanceRecord[] = [];
export const INITIAL_TASKS: Task[] = [];
export const INITIAL_EVALUATIONS: MonthlyEvaluation[] = [];
export const INITIAL_FEEDBACKS: DecoupledFeedback[] = [];
export const INITIAL_FEEDBACK_ELIGIBILITY: FeedbackEligibility[] = [];

export const INITIAL_SITE_SETTINGS: SiteSettings = {
  clubName: 'BK-IC',
  clubFullName: 'Bách Khoa Innovation Club',
  clubVietnameseName: 'Câu lạc bộ Khởi nghiệp và Đổi mới sáng tạo Trường Đại học Bách khoa – ĐHĐN',
  universityName: 'Trường Đại học Bách khoa – Đại học Đà Nẵng (DUT)',
  heroEyebrow: 'BACH KHOA INNOVATION CLUB · DA NANG',
  heroHeadline: 'Ý tưởng hôm nay. Tương lai ngày mai.',
  heroSubheadline: 'Nơi sinh viên Bách khoa gặp gỡ, học hỏi và cùng nhau biến những ý tưởng sáng tạo thành giải pháp mang giá trị thực tiễn.',
  heroTagline: 'Think. Build. Impact.',
  englishTagline: 'Empowering Student Innovation & Entrepreneurship at Danang University of Science and Technology',
  recruitmentStatus: 'closed',
  recruitmentBatchId: 'batch-2026-01',
  recruitmentDeadline: '2026-11-15',
  recruitmentStartDate: '',
  recruitmentFormUrl: '',
  recruitmentFanpageUrl: 'https://www.facebook.com/dut.bkic',
  recruitmentTitle: 'Đợt tuyển thành viên mới',
  recruitmentDescription: 'Gia nhập BK-IC để cùng nhau phát triển các dự án công nghệ, sáng tạo và khởi nghiệp.',
  contactEmail: 'bkic@dut.udn.vn',
  contactAddress: '54 Nguyễn Lương Bằng, Phường Hòa Khánh Bắc, Quận Liên Chiểu, TP. Đà Nẵng',
  isDemoMode: false
};

// Database Storage Manager
class DatabaseManager {
  private data: DatabaseSchema | null = null;

  constructor() {
    this.init();
  }

  private init() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      } else {
        // Clean up any stale temporary files from previous unexpected halts
        try {
          const files = fs.readdirSync(DATA_DIR);
          for (const f of files) {
            if (f.endsWith('.tmp')) {
              try { fs.unlinkSync(path.join(DATA_DIR, f)); } catch {}
            }
          }
        } catch {}
      }

      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        // Ensure units and users are non-empty
        if (!this.data || !Array.isArray(this.data.users) || this.data.users.length === 0) {
          const restored = this.restoreFromLatestBackup();
          if (!restored) {
            this.resetToDefaults();
          }
        } else {
          this.normalizeData(this.data);
          // Normalize emailVerified for active accounts with established password
          for (const u of this.data.users) {
            if (u.accountStatus === 'active' && u.passwordHash && !u.emailVerified) {
              u.emailVerified = true;
            }
          }
        }
      } else {
        const restored = this.restoreFromLatestBackup();
        if (!restored) {
          this.resetToDefaults();
        }
      }
    } catch (err) {
      console.error('Error initializing database, attempting to recover from backup:', err);
      const restored = this.restoreFromLatestBackup();
      if (!restored) {
        this.resetToDefaults();
      }
    }
  }

  private applySystemAdminMigration(data: any): boolean {
    if (!data || !Array.isArray(data.users)) return false;
    let mutated = false;

    // 1. Remove legacy standalone system admin account (usr-admin / admin.bkic@dut.udn.vn)
    const beforeLen = data.users.length;
    data.users = data.users.filter((u: any) => {
      if (!u) return false;
      const email = typeof u.email === 'string' ? u.email.toLowerCase() : '';
      return (
        u.id !== 'usr-admin' &&
        email !== 'admin.bkic@dut.udn.vn' &&
        u.studentId !== 'ADMIN-DUT-2026'
      );
    });
    if (data.users.length !== beforeLen) {
      mutated = true;
    }

    // 2. Ensure Nguyễn Hoàng Long holds the system administrator (sysadmin) role
    const sysAdminUser = data.users.find((u: any) => {
      if (!u) return false;
      const email = typeof u.email === 'string' ? u.email.toLowerCase() : '';
      return (
        u.id === SYSADMIN_USER_ID ||
        email === SYSADMIN_EMAIL ||
        u.studentId === SYSADMIN_STUDENT_ID
      );
    });

    if (sysAdminUser) {
      if (sysAdminUser.role !== 'sysadmin') {
        sysAdminUser.role = 'sysadmin';
        mutated = true;
      }
      if (!sysAdminUser.accountStatus || sysAdminUser.accountStatus === 'disabled') {
        sysAdminUser.accountStatus = 'active';
        mutated = true;
      }
      if (sysAdminUser.passwordHash && !sysAdminUser.emailVerified) {
        sysAdminUser.emailVerified = true;
        mutated = true;
      }
    }

    // 3. Reassign legacy usr-admin session PIC & notification ownership to Nguyễn Hoàng Long
    if (Array.isArray(data.sessions)) {
      for (const s of data.sessions) {
        if (s && s.personInChargeId === 'usr-admin') {
          s.personInChargeId = sysAdminUser?.id || SYSADMIN_USER_ID;
          s.personInChargeName = sysAdminUser?.fullName || SYSADMIN_FULL_NAME;
          mutated = true;
        }
      }
    }

    if (Array.isArray(data.notifications)) {
      for (const n of data.notifications) {
        if (n && n.recipientId === 'usr-admin') {
          n.recipientId = sysAdminUser?.id || SYSADMIN_USER_ID;
          n.recipientEmail = sysAdminUser?.email || SYSADMIN_EMAIL;
          mutated = true;
        }
      }
    }

    return mutated;
  }

  private normalizeData(data: any): boolean {
    if (!data) return false;
    data.units = Array.isArray(data.units) ? data.units : INITIAL_UNITS;
    data.users = Array.isArray(data.users) ? data.users : [];
    data.sessions = Array.isArray(data.sessions) ? data.sessions : [];
    for (const s of data.sessions) {
      if (s && (!s.qrIntervalSec || s.qrIntervalSec === 20)) {
        s.qrIntervalSec = DEFAULT_QR_INTERVAL_SEC;
      }
    }
    
    // Support both attendance and attendanceRecords keys
    if (!Array.isArray(data.attendance)) {
      data.attendance = Array.isArray(data.attendanceRecords) ? data.attendanceRecords : [];
    }
    data.attendanceRecords = data.attendance;
    
    data.attendanceRequests = Array.isArray(data.attendanceRequests) ? data.attendanceRequests : [];
    data.feedbackEligibility = Array.isArray(data.feedbackEligibility) ? data.feedbackEligibility : [];
    data.feedbacks = Array.isArray(data.feedbacks) ? data.feedbacks : [];
    data.penaltyTickets = Array.isArray(data.penaltyTickets) ? data.penaltyTickets : [];
    data.tasks = Array.isArray(data.tasks) ? data.tasks : [];
    data.evaluations = Array.isArray(data.evaluations) ? data.evaluations : [];
    data.notifications = Array.isArray(data.notifications) ? data.notifications.slice(0, MAX_NOTIFICATIONS) : [];
    data.exportLogs = Array.isArray(data.exportLogs) ? data.exportLogs.slice(0, MAX_EXPORT_LOGS) : [];
    data.auditLogs = Array.isArray(data.auditLogs) ? data.auditLogs.slice(0, MAX_AUDIT_LOGS) : [];
    data.applications = Array.isArray(data.applications) ? data.applications : [];
    data.recruitmentWaitlist = Array.isArray(data.recruitmentWaitlist) ? data.recruitmentWaitlist : [];
    data.projects = Array.isArray(data.projects) ? data.projects : [];
    data.events = Array.isArray(data.events) ? data.events : [];
    data.articles = Array.isArray(data.articles) ? data.articles : [];
    data.news = Array.isArray(data.news) && data.news.length > 0 ? data.news : [...INITIAL_NEWS];
    data.siteSettings = data.siteSettings || { ...INITIAL_SITE_SETTINGS };
    if (!data.siteSettings.recruitmentBatchId) {
      data.siteSettings.recruitmentBatchId = INITIAL_SITE_SETTINGS.recruitmentBatchId || 'batch-2026-01';
    }

    return this.applySystemAdminMigration(data);
  }

  private isWriting = false;
  private pendingWrite = false;

  public get(): DatabaseSchema {
    if (!this.data) {
      this.init();
    }
    return this.data!;
  }

  public async syncWithCloud(): Promise<void> {
    if (!this.data) {
      this.init();
    }
    const synced = await loadCloudData(this.data!);
    this.data = synced;
    const migrated = this.normalizeData(this.data);
    try {
      const serialized = JSON.stringify(this.data, null, 2);
      fs.writeFileSync(DB_FILE, serialized, 'utf-8');
    } catch (err) {
      console.error('[DatabaseManager] Failed to cache cloud data locally:', err);
    }
    if (migrated) {
      console.log('[DatabaseManager] Migrated legacy usr-admin -> Nguyễn Hoàng Long (sysadmin) and syncing back to Cloud Firestore.');
      this.save();
    }
  }

  public save(): void {
    if (!this.data) return;
    if (this.isWriting) {
      this.pendingWrite = true;
      return;
    }

    this.isWriting = true;
    let tempFile: string | null = null;
    try {
      // Keep unbounded log collections safely capped well below Firestore's 1 MiB document limit
      if (Array.isArray(this.data.auditLogs) && this.data.auditLogs.length > MAX_AUDIT_LOGS) {
        this.data.auditLogs = this.data.auditLogs.slice(0, MAX_AUDIT_LOGS);
      }
      if (Array.isArray(this.data.notifications) && this.data.notifications.length > MAX_NOTIFICATIONS) {
        this.data.notifications = this.data.notifications.slice(0, MAX_NOTIFICATIONS);
      }
      if (Array.isArray(this.data.exportLogs) && this.data.exportLogs.length > MAX_EXPORT_LOGS) {
        this.data.exportLogs = this.data.exportLogs.slice(0, MAX_EXPORT_LOGS);
      }

      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const serialized = JSON.stringify(this.data, null, 2);
      tempFile = `${DB_FILE}.${Date.now()}.${Math.random().toString(36).substring(2, 6)}.tmp`;
      fs.writeFileSync(tempFile, serialized, 'utf-8');
      fs.renameSync(tempFile, DB_FILE);
      tempFile = null;
      
      // Auto-create rotating backup periodically (at most once every 10 minutes)
      this.maybeCreatePeriodicBackup();

      // Asynchronously synchronize with Google Cloud Firestore
      saveCloudData(this.data);
    } catch (err) {
      console.error('Failed to persist database to file:', err);
      if (tempFile) {
        try {
          if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
        } catch {}
      }
    } finally {
      this.isWriting = false;
      if (this.pendingWrite) {
        this.pendingWrite = false;
        this.save();
      }
    }
  }

  private lastBackupTime = Date.now();

  private maybeCreatePeriodicBackup(): void {
    const now = Date.now();
    if (now - this.lastBackupTime > 10 * 60 * 1000) {
      this.lastBackupTime = now;
      this.createBackup();
    }
  }

  public createBackup(): string | null {
    try {
      if (!fs.existsSync(DB_FILE)) return null;
      const backupDir = path.join(DATA_DIR, 'backups');
      if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true });
      }
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const backupPath = path.join(backupDir, `db.backup.${timestamp}.json`);
      fs.copyFileSync(DB_FILE, backupPath);

      // Keep up to 30 most recent backups
      const files = fs.readdirSync(backupDir)
        .filter(f => f.startsWith('db.backup.') && f.endsWith('.json'))
        .sort()
        .reverse();
      
      if (files.length > 30) {
        for (const oldFile of files.slice(30)) {
          try {
            fs.unlinkSync(path.join(backupDir, oldFile));
          } catch {}
        }
      }

      return backupPath;
    } catch (err) {
      console.error('[DatabaseManager] Failed to create backup:', err);
      return null;
    }
  }

  public restoreFromLatestBackup(): boolean {
    try {
      const backupDir = path.join(DATA_DIR, 'backups');
      if (!fs.existsSync(backupDir)) return false;
      const files = fs.readdirSync(backupDir)
        .filter(f => f.startsWith('db.backup.') && f.endsWith('.json'))
        .sort()
        .reverse();

      if (files.length > 0) {
        const latest = path.join(backupDir, files[0]);
        console.log(`[DatabaseManager] Recovering database from latest backup: ${latest}`);
        const raw = fs.readFileSync(latest, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
          this.normalizeData(parsed);
          this.data = parsed;
          this.save();
          return true;
        }
      }
      return false;
    } catch (err) {
      console.error('[DatabaseManager] Failed to restore from backup:', err);
      return false;
    }
  }

  public reload(): void {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users)) {
          this.normalizeData(parsed);
          this.data = parsed;
          console.log('[DatabaseManager] Database reloaded successfully from disk.');
        }
      }
    } catch (err) {
      console.error('[DatabaseManager] Failed to reload database from disk:', err);
    }
  }

  public cleanSyntheticTestData(): { removedUsers: number; removedSessions: number } {
    if (!this.data) this.init();
    const data = this.data!;

    const initialUsersCount = data.users.length;
    const initialSessionsCount = data.sessions.length;

    // Keep ONLY admin and sysadmin accounts
    data.users = (data.users || []).filter(
      (u: any) => u.id === SYSADMIN_USER_ID || u.role === 'sysadmin' || u.role === 'admin'
    );

    // Reset sessions and all session-related collections
    data.sessions = [];
    data.attendance = [];
    data.attendanceRecords = [];
    data.attendanceRequests = [];
    data.feedbackEligibility = [];
    data.feedbacks = [];
    data.penaltyTickets = [];
    data.tasks = [];
    data.evaluations = [];
    data.notifications = [];
    data.applications = [];
    data.recruitmentWaitlist = [];
    data.exportLogs = [];
    data.projects = [];
    data.events = [];
    data.articles = [];

    // Ensure 3 units structure
    data.units = INITIAL_UNITS;

    // Clean audit logs
    data.auditLogs = [
      {
        id: `audit-clean-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actorId: SYSADMIN_USER_ID,
        actorName: SYSADMIN_FULL_NAME,
        actorRole: 'sysadmin',
        actorUnit: 'BTV',
        action: 'Dọn dẹp toàn bộ dữ liệu giả lập',
        targetType: 'System',
        targetId: 'BKIC-Hub-Clean',
        details: 'Đã xóa toàn bộ tài khoản thử nghiệm và buổi họp giả lập. Hệ thống sẵn sàng vận hành chính thức.'
      }
    ];

    this.save();
    console.log(`[DatabaseManager] Cleaned synthetic test data: removed ${initialUsersCount - data.users.length} users, ${initialSessionsCount} sessions.`);
    return {
      removedUsers: initialUsersCount - data.users.length,
      removedSessions: initialSessionsCount - data.sessions.length
    };
  }

  public resetToDefaults(): DatabaseSchema {
    this.data = {
      units: INITIAL_UNITS,
      users: INITIAL_USERS,
      sessions: [],
      attendance: [],
      attendanceRequests: [],
      feedbackEligibility: [],
      feedbacks: [],
      penaltyTickets: [],
      tasks: [],
      evaluations: [],
      notifications: [],
      exportLogs: [],
      auditLogs: [
        {
          id: 'audit-init-01',
          timestamp: '2026-04-04T08:00:00.000Z',
          actorId: SYSADMIN_USER_ID,
          actorName: SYSADMIN_FULL_NAME,
          actorRole: 'sysadmin',
          actorUnit: 'BTV',
          action: 'Khởi tạo hệ thống quản trị',
          targetType: 'System',
          targetId: 'BKIC-Hub-v2',
          details: 'Hệ thống sẵn sàng vận hành chính thức cho Câu lạc bộ Sáng tạo Khởi nghiệp BK-IC Trường ĐH Bách khoa - ĐHĐN.'
        }
      ],
      applications: [],
      recruitmentWaitlist: [],
      projects: [],
      events: [],
      articles: [],
      news: [...INITIAL_NEWS],
      siteSettings: INITIAL_SITE_SETTINGS
    };
    this.save();
    return this.data;
  }
}

export const db = new DatabaseManager();
