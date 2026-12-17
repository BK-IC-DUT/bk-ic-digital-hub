// BK-IC Tab 4: Dự án đồng hành (Incubator & Companion Projects for Students)
// Student-centric project incubation, mentorship, multi-disciplinary team building & project submission
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ScrollReveal } from '../../../components/effects/ScrollReveal';
import { PartnershipRequestModal } from '../../../components/activities/PartnershipRequestModal';
import { DetailInfoModal, type DetailInfoData } from '../../../components/common/DetailInfoModal';
import { vn } from '../../../utils/vietnameseTypography';
import {
  COMPANION_PROJECTS_DATA,
  PARTNERSHIP_MODELS
} from '../../../data/activitiesData';
import {
  COMPANION_FIELDS,
  PARTNERSHIP_PROCESS_STEPS
} from '../../../data/partnershipData';

export const CompanionProjectsTab: React.FC = () => {
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedPartnerType, setSelectedPartnerType] = useState('expert_mentoring');
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  const filteredProjects = COMPANION_PROJECTS_DATA.filter((p) => {
    const matchStage = stageFilter === 'all' || p.stage.includes(stageFilter);
    const matchSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.field.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.techStack.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchStage && matchSearch;
  });

  const openPartnerModal = (type: string) => {
    setSelectedPartnerType(type);
    setIsRequestModalOpen(true);
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* SECTION 1: VƯỜN ƯƠM DỰ ÁN SINH VIÊN */}
      <div className="space-y-6">
        <ScrollReveal direction="up" distance={20} duration={0.6}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase text-[#0284C7] tracking-wider">
                <span>Vườn Ươm Dự Án Sinh Viên BK-IC</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#075985] tracking-tight">
                {vn('Đồng hành cùng Sinh viên Từ Ý tưởng đến Sản phẩm Thực tiễn')}
              </h2>
            </div>

            <button
              onClick={() => openPartnerModal('expert_mentoring')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0284C7] text-white font-bold text-sm hover:bg-[#0369A1] transition shadow-xs self-start sm:self-auto shrink-0 cursor-pointer"
            >
              <span>Đăng ký Dự án Sinh viên</span>
            </button>
          </div>
        </ScrollReveal>

        {/* Project Grid or Student-Centric Open Call */}
        {COMPANION_PROJECTS_DATA.length > 0 ? (
          <>
            {/* Filter Bar */}
            <ScrollReveal direction="up" distance={16} delay={0.06} duration={0.5}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                  <button
                    onClick={() => setStageFilter('all')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                      stageFilter === 'all'
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Tất cả giai đoạn
                  </button>
                  <button
                    onClick={() => setStageFilter('Pilot')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                      stageFilter === 'Pilot'
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Thử nghiệm thực tế (Pilot)
                  </button>
                  <button
                    onClick={() => setStageFilter('MVP')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                      stageFilter === 'MVP'
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Nguyên mẫu MVP
                  </button>
                  <button
                    onClick={() => setStageFilter('Prototype')}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                      stageFilter === 'Prototype'
                        ? 'bg-[#0284C7] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Mẫu thử (Prototype)
                  </button>
                </div>

                <div className="relative max-w-xs w-full">
                  <input
                    type="text"
                    placeholder="Tìm dự án, công nghệ..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-4 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7]"
                  />
                </div>
              </div>
            </ScrollReveal>

            {filteredProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((p) => (
                  <div
                    key={p.id}
                    className="group flex flex-col justify-between h-full rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs hover:border-[#38BDF8] hover:shadow-xl hover:shadow-sky-500/10 hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="space-y-4">
                      {/* Category & Stage */}
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[13px] font-semibold bg-sky-50 text-[#0284C7] border border-sky-100">
                          {p.field}
                        </span>
                        <span className="text-[13px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                          • {p.stage}
                        </span>
                      </div>

                      {/* Title */}
                      <h4 className="text-lg font-bold text-[#10182D] leading-snug group-hover:text-[#0284C7] transition">
                        <Link to={`/activities/companion-projects/${p.slug}`}>
                          {p.title}
                        </Link>
                      </h4>

                      {/* Summary */}
                      <p className="text-sm text-[#5E6573] leading-relaxed line-clamp-3">
                        {p.summary}
                      </p>

                      {/* Tech Stack Pills */}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {p.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      {/* Metrics */}
                      {p.metrics && (
                        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-sm">
                          {p.metrics.map((m, i) => (
                            <div key={i} className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                              <span className="text-xs text-slate-400 block">{m.label}</span>
                              <span className="font-bold text-[#075985] text-sm">{m.value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* View Details Link */}
                    <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-sm text-slate-400 truncate max-w-[170px]" title={p.faculty}>
                        {p.leadName}
                      </span>
                      <Link
                        to={`/activities/companion-projects/${p.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-[#0284C7] hover:underline shrink-0"
                      >
                        <span>Hồ sơ dự án</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center space-y-3">
                <h4 className="text-base font-bold text-slate-700">Chưa có dự án nào trong phân loại này</h4>
                <p className="text-sm text-slate-500">
                  Hãy chọn lại bộ lọc hoặc gửi hồ sơ dự án sinh viên của bạn để BK-IC đồng hành ươm tạo.
                </p>
              </div>
            )}
          </>
        ) : (
          <ScrollReveal direction="up" distance={16} delay={0.06} duration={0.5}>
            <div className="rounded-3xl border border-sky-200/90 bg-gradient-to-br from-sky-50/70 via-white to-blue-50/50 p-7 sm:p-10 shadow-xs space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-3.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-sky-200 text-sm font-bold text-[#0284C7] shadow-2xs">
                    <span>ĐỢT TIẾP NHẬN DỰ ÁN ĐỒNG HÀNH NĂM HỌC 2026 – 2027</span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#10182D] leading-snug">
                    {vn('Bạn đang ấp ủ Ý tưởng Công nghệ hay Dự án Khởi nghiệp?')}
                  </h3>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    BK-IC đang nhận dự án từ sinh viên mọi Khoa của Trường ĐH Bách khoa – ĐHĐN, từ ý tưởng sơ khởi, đồ án, NCKH đến sản phẩm mẫu.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-1">
                      <span className="text-sm font-bold text-[#075985] block">01 • Kết nối Mentor &amp; Giảng viên</span>
                      <span className="text-[13px] text-slate-500 block leading-snug">
                        Định hướng chuyên môn và thẩm định tính khả thi.
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-1">
                      <span className="text-sm font-bold text-[#075985] block">02 • Ghép nhóm Liên ngành</span>
                      <span className="text-[13px] text-slate-500 block leading-snug">
                        Kết nối thành viên từ nhiều khoa.
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 space-y-1">
                      <span className="text-sm font-bold text-[#075985] block">03 • Bệ phóng Đi thi Lớn</span>
                      <span className="text-[13px] text-slate-500 block leading-snug">
                        Luyện Pitch Deck cho BK Shark và SV_STARTUP.
                      </span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 flex flex-col justify-center items-center text-center p-6 rounded-2xl bg-white border border-sky-100 shadow-xs space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-base sm:text-lg font-bold text-[#10182D]">
                      Đăng ký Ươm tạo Dự án Sinh viên
                    </h4>
                    <p className="text-sm text-slate-500">
                      Dành cho cá nhân hoặc nhóm 1 – 5 sinh viên.
                    </p>
                  </div>
                  <div className="w-full space-y-2">
                    <button
                      onClick={() => openPartnerModal('expert_mentoring')}
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0284C7] text-white font-bold text-sm hover:bg-[#0369A1] transition shadow-xs cursor-pointer"
                    >
                      <span>Nộp Đề xuất Dự án ngay</span>
                    </button>
                    <Link
                      to="/partnership"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:border-[#0284C7] hover:text-[#0284C7] font-semibold text-sm transition"
                    >
                      <span>Xem chi tiết Chương trình Đồng hành</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        )}
      </div>

      {/* SECTION 2: 3 CHƯƠNG TRÌNH ĐỒNG HÀNH & HỖ TRỢ SINH VIÊN */}
      <ScrollReveal direction="up" distance={20} delay={0.12} duration={0.6}>
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-sm font-bold uppercase text-[#0284C7] tracking-wider">
              Quyền Lợi Dành Cho Nhóm Sinh Viên
            </span>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#10182D]">
              {vn('3 Gói Đồng hành & Hỗ trợ Dự án Sinh viên Cùng BK-IC')}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {PARTNERSHIP_MODELS.map((model, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setSelectedDetail({
                    eyebrow: model.badge,
                    title: model.title,
                    description: model.desc,
                    points: model.benefits,
                    primaryAction: {
                      label: 'Đăng ký nhận hỗ trợ',
                      onClick: () => {
                        setSelectedDetail(null);
                        openPartnerModal(model.id);
                      }
                    }
                  })
                }
                className="group text-left rounded-2xl border border-slate-200/90 bg-white p-6 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-5 cursor-pointer"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-mono font-bold bg-[#F0F8FF] text-[#075985] border border-[#BAE6FD] px-2.5 py-0.5 rounded-md">
                    {model.badge}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold">
                    →
                  </span>
                </div>

                <h4 className="text-lg font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug text-balance">
                  {vn(model.title)}
                </h4>
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 3: 5 LĨNH VỰC ĐỀ TÀI SINH VIÊN ĐƯỢC ƯU TIÊN ƯƠM TẠO (TITLE-ONLY + MODAL) */}
      <ScrollReveal direction="up" distance={20} delay={0.16} duration={0.6}>
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 space-y-6">
          <div className="pb-4 border-b border-slate-100 space-y-1">
            <span className="text-xs font-mono font-bold uppercase text-[#0284C7] tracking-wider">
              Định Hướng Đề Tài Sinh Viên
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] text-balance">
              {vn('5 Lĩnh vực Công nghệ Trọng tâm')}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {COMPANION_FIELDS.map((field) => (
              <button
                key={field.id}
                type="button"
                onClick={() =>
                  setSelectedDetail({
                    eyebrow: 'LĨNH VỰC ƯU TIÊN',
                    title: field.name,
                    description: field.description,
                    primaryAction: {
                      label: 'Đăng ký dự án sinh viên',
                      onClick: () => {
                        setSelectedDetail(null);
                        openPartnerModal('expert_mentoring');
                      }
                    }
                  })
                }
                className="group text-left p-4 sm:p-5 rounded-xl border border-slate-200/80 bg-[#F0F8FF]/40 hover:bg-white hover:border-[#0284C7] transition flex items-center justify-between gap-3 cursor-pointer"
              >
                <h4 className="text-base font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                  {vn(field.name)}
                </h4>
                <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold shrink-0">
                  →
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => openPartnerModal('expert_mentoring')}
              className="group text-left p-4 sm:p-5 rounded-xl border border-dashed border-[#7DD3FC] bg-[#F0F8FF]/60 hover:border-[#0284C7] transition flex items-center justify-between gap-3 cursor-pointer"
            >
              <h4 className="text-base font-bold text-[#075985]">Ý tưởng Sáng tạo Khác</h4>
              <span aria-hidden="true" className="text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold shrink-0">
                →
              </span>
            </button>
          </div>
        </div>
      </ScrollReveal>

      {/* SECTION 4: LỘ TRÌNH 4 BƯỚC ĐỒNG HÀNH (TITLE-ONLY + MODAL) */}
      <ScrollReveal direction="up" distance={20} delay={0.2} duration={0.6}>
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold uppercase text-[#0284C7] tracking-wider">
              Quy Trình Tiếp Nhận
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-[#0F172A] text-balance">
              Lộ trình 4 Bước Đồng hành
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PARTNERSHIP_PROCESS_STEPS.map((step) => (
              <button
                key={step.step}
                type="button"
                onClick={() =>
                  setSelectedDetail({
                    eyebrow: `BƯỚC 0${step.step} / 04`,
                    title: step.title,
                    description: step.description
                  })
                }
                className="group text-left p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-4 cursor-pointer"
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-[#F0F8FF] text-[#0284C7] border border-[#BAE6FD]">
                    BƯỚC 0{step.step}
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

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />

      {/* Student Companion Project Request Modal */}
      <PartnershipRequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        defaultType={selectedPartnerType}
      />
    </div>
  );
};

export default CompanionProjectsTab;
