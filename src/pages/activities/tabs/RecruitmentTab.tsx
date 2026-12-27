// BK-IC Tab 6: Tuyển thành viên (Recruitment Hub)
// Dynamic recruitment status, 3 units overview, 4-round roadmap, FAQ accordion & JoinPage integration
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../../../context/AppContext';
import { ScrollReveal } from '../../../components/effects/ScrollReveal';
import { ActivityCountdown } from '../../../components/activities/ActivityCountdown';
import { DetailInfoModal, type DetailInfoData } from '../../../components/common/DetailInfoModal';
import { vn } from '../../../utils/vietnameseTypography';
import { getRecruitmentPhase, formatVNDateDisplay } from '../../../utils/recruitmentSchedule';
import { 
  CLUB_UNITS_DATA, 
  RECRUITMENT_ROADMAP_STEPS, 
  RECRUITMENT_FAQS
} from '../../../data/activitiesData';
import { ChevronDown } from 'lucide-react';

export const RecruitmentTab: React.FC = () => {
  const { siteSettings } = useApp();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const phaseInfo = getRecruitmentPhase(siteSettings, new Date(nowTick));
  const isOpen = phaseInfo.phase === 'open';
  const isScheduled = phaseInfo.phase === 'scheduled';
  const fanpageUrl = siteSettings.recruitmentFanpageUrl || 'https://www.facebook.com/dut.bkic';

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* SECTION 1: RECRUITMENT HERO & DYNAMIC STATUS */}
      <ScrollReveal direction="up" distance={20} duration={0.65}>
        <div className="rounded-3xl border border-sky-200/90 bg-gradient-to-br from-sky-50/70 via-white to-blue-50/40 p-6 sm:p-10 shadow-sm space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold bg-[#0284C7] text-white shadow-xs">
                <span>CỔNG TUYỂN QUÂN CHÍNH THỨC • BK-IC DUT</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#10182D] tracking-tight leading-tight">
                {vn('Trở thành một phần của BK-IC')}
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                {siteSettings.recruitmentDescription ||
                  'Gia nhập cộng đồng sinh viên đam mê công nghệ, ươm mầm các ý tưởng khởi nghiệp và cùng nhau kiến tạo những sản phẩm giải quyết bài toán thực tế.'}
              </p>

              {/* Status Banner */}
              <div className="pt-2">
                {isOpen ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-base text-emerald-900">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>Đợt Tuyển Thành Viên Mới Đang Mở Đơn!</span>
                    </div>
                    {siteSettings.recruitmentDeadline && (
                      <p className="text-slate-600">
                        Hạn chót tiếp nhận hồ sơ trực tuyến:{' '}
                        <span className="font-semibold text-slate-900">
                          {formatVNDateDisplay(siteSettings.recruitmentDeadline)}
                        </span>
                      </p>
                    )}
                    {phaseInfo.deadlineIso && (
                      <div className="pt-1">
                        <ActivityCountdown
                          deadlineIso={phaseInfo.deadlineIso}
                          compact={true}
                          onExpire={() => setNowTick(Date.now())}
                        />
                      </div>
                    )}
                  </div>
                ) : isScheduled ? (
                  <div className="p-4 rounded-2xl bg-[#F0F8FF] border border-[#7DD3FC] text-sm text-[#075985] space-y-2">
                    <div className="flex items-center gap-2 font-bold text-base text-[#075985]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#0284C7] animate-pulse" />
                      <span>
                        Sắp mở đợt tuyển vào ngày {formatVNDateDisplay(siteSettings.recruitmentStartDate)}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      Cổng nộp đơn sẽ tự động mở đúng 00:00 ngày {formatVNDateDisplay(siteSettings.recruitmentStartDate)}. Đăng ký nhận thông báo sớm để không bỏ lỡ!
                    </p>
                    {phaseInfo.startIso && (
                      <div className="pt-1">
                        <ActivityCountdown
                          deadlineIso={phaseInfo.startIso}
                          expiredLabel="Cổng nộp đơn đã mở!"
                          compact={true}
                          onExpire={() => setNowTick(Date.now())}
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-sm text-slate-700 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-slate-900">
                      <span>Đợt tuyển thành viên hiện đang đóng</span>
                    </div>
                    <p className="text-slate-500">
                      Để lại email nhận thông báo sớm tại cổng tuyển quân hoặc theo dõi Fanpage chính thức của BK-IC để cập nhật đợt tuyển tiếp theo!
                    </p>
                  </div>
                )}
              </div>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                {isOpen ? (
                  <Link
                    to="/join"
                    className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0284C7] text-white font-bold text-sm hover:bg-[#075985] transition shadow-xs"
                  >
                    <span>Nộp đơn Ứng tuyển Ngay</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/join"
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0284C7] text-white font-bold text-sm hover:bg-[#075985] transition shadow-xs"
                    >
                      <span>Đăng ký nhận thông báo mở tuyển</span>
                    </Link>
                    <a
                      href={fanpageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#BAE6FD] bg-white text-[#075985] font-semibold text-sm hover:bg-[#F0F8FF] transition"
                    >
                      <span>Theo dõi Fanpage BK-IC</span>
                    </a>
                  </>
                )}

                <Link
                  to="/join?tab=track"
                  className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 transition"
                >
                  <span>Tra cứu trạng thái hồ sơ</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Minimal Clickable Benefits Card -> Opens Detail Modal */}
            <button
              type="button"
              onClick={() =>
                setSelectedDetail({
                  eyebrow: 'QUYỀN LỢI THÀNH VIÊN • BK-IC DUT',
                  title: 'Quyền lợi Thành viên BK-IC',
                  description: 'Trở thành thành viên chính thức của BK-IC, sinh viên được tiếp cận hệ sinh thái học thuật, công nghệ và kết nối doanh nghiệp tại Trường ĐH Bách khoa – ĐHĐN.',
                  points: [
                    'Quyền làm việc tại Không gian Sáng tạo và phòng lab chế tạo Khu A.',
                    'Hỗ trợ kinh phí mua sắm linh kiện và vật tư chế tạo mẫu thử (prototype).',
                    'Được đào tạo 1-1 cùng giảng viên cố vấn và chuyên gia doanh nghiệp.',
                    'Cộng điểm rèn luyện và cơ hội thực tập tại các doanh nghiệp đối tác.'
                  ],
                  primaryAction: isOpen
                    ? { label: 'Nộp đơn Ứng tuyển Ngay', to: '/join' }
                    : { label: 'Theo dõi Fanpage BK-IC', href: fanpageUrl }
                })
              }
              className="group lg:col-span-4 text-left p-6 rounded-2xl bg-white border border-slate-200/90 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-6 cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-[#F0F8FF] text-[#075985] border border-[#BAE6FD]">
                  4 Quyền lợi nổi bật
                </span>
                <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold">
                  →
                </span>
              </div>

              <div className="space-y-2">
                <h4 className="text-xl font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug text-balance">
                  Quyền lợi Thành viên <span className="whitespace-nowrap">BK-IC</span>
                </h4>
                <div className="text-sm font-semibold text-[#0284C7]">
                  Bấm để xem chi tiết
                </div>
              </div>
            </button>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 2: CƠ CẤU 3 BAN CHUYÊN TRÁCH */}
      <ScrollReveal direction="up" distance={20} delay={0.08} duration={0.6}>
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-sm font-bold uppercase text-[#0284C7] tracking-wider">
              Cơ Cấu Tổ Chức
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#10182D]">
              {vn('Khám phá 3 Ban Chuyên Trách tại BK-IC')}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {CLUB_UNITS_DATA.map((unit) => (
              <button
                key={unit.id}
                type="button"
                onClick={() =>
                  setSelectedDetail({
                    eyebrow: unit.badge,
                    title: unit.fullName,
                    description: unit.roleDescription,
                    points: unit.keyResponsibilities,
                    highlight: `Kỹ năng phù hợp: ${unit.idealSkills.join(', ')} (Ứng viên ứng tuyển chung vào BK-IC trước, sau đó sẽ được định hướng vào ban phù hợp)`,
                    primaryAction: { label: isOpen ? 'Nộp đơn Ứng tuyển' : 'Đăng ký nhận thông báo', to: '/join' }
                  })
                }
                className="group text-left rounded-2xl border border-slate-200/90 bg-white p-6 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-5 cursor-pointer"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-mono font-bold bg-[#F0F8FF] text-[#075985] border border-[#BAE6FD] px-2.5 py-0.5 rounded-md">
                    {unit.badge}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold">
                    →
                  </span>
                </div>

                <h4 className="text-xl font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug text-balance">
                  {vn(unit.fullName)}
                </h4>
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 3: LỘ TRÌNH 3 VÒNG TUYỂN QUÂN (TITLE-ONLY + MODAL) */}
      <ScrollReveal direction="up" distance={20} delay={0.12} duration={0.6}>
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold uppercase text-[#0284C7] tracking-wider">
              Lộ Trình Tuyển Dụng
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] text-balance">
              {vn('Quy trình Tuyển quân 3 Vòng')}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {RECRUITMENT_ROADMAP_STEPS.map((step) => (
              <button
                key={step.step}
                type="button"
                onClick={() =>
                  setSelectedDetail({
                    eyebrow: `VÒNG ${step.step} / 03`,
                    title: step.title,
                    description: step.desc
                  })
                }
                className="group text-left p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-4 cursor-pointer"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-[#F0F8FF] text-[#0284C7] border border-[#BAE6FD]">
                    {step.step}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold">
                    →
                  </span>
                </div>
                <h4 className="text-base font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug text-balance">
                  {vn(step.title)}
                </h4>
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 4: FAQ ACCORDION */}
      <ScrollReveal direction="up" distance={20} delay={0.16} duration={0.6}>
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="space-y-1 pb-4 border-b border-slate-100">
            <span className="text-sm font-bold uppercase text-[#0284C7] tracking-wider">
              Giải Đáp Thắc Mắc
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#10182D]">
              {vn('Câu hỏi Thường gặp về Tuyển quân BK-IC')}
            </h3>
          </div>

          <div className="space-y-3">
            {RECRUITMENT_FAQS.map((faq, idx) => {
              const isOpenItem = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 overflow-hidden transition"
                >
                  <button
                    onClick={() => setOpenFaqIdx(isOpenItem ? null : idx)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left font-bold text-sm sm:text-base text-slate-800 hover:text-[#0284C7] transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpenItem ? 'rotate-180 text-[#0284C7]' : ''
                      }`}
                    />
                  </button>

                  {isOpenItem && (
                    <div className="px-4 sm:px-5 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 5: CTA VÀO QUY TRÌNH JOINPAGE */}
      <ScrollReveal direction="up" distance={20} delay={0.2} duration={0.6}>
        <div className="rounded-3xl border border-sky-200/80 bg-gradient-to-r from-sky-50 via-white to-blue-50 p-8 sm:p-10 text-center space-y-4 shadow-xs">
          <h3 className="text-2xl sm:text-3xl font-bold text-[#10182D]">
            {vn('Sẵn sàng Đồng hành cùng BK-IC?')}
          </h3>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            Hệ thống nộp đơn và tra cứu hồ sơ chính thức được đồng bộ hoàn toàn qua cổng tuyển quân của CLB.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/join"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-[#0284C7] text-white font-bold text-sm hover:bg-[#0369A1] transition shadow-xs"
            >
              <span>Truy cập Cổng nộp đơn ứng tuyển</span>
            </Link>
          </div>
        </div>
      </ScrollReveal>
      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </div>
  );
};

export default RecruitmentTab;

