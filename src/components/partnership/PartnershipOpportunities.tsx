// BK-IC Digital Hub — Minimalist 7 Partnership Models, 4 Criteria & 5 Tech Fields (Title-Only + Modal)
import React, { useState } from 'react';
import {
  Target,
  Cpu,
  Sparkles,
  Handshake,
  Banknote,
  Package,
  UserCheck,
  Briefcase,
  Rocket,
  Megaphone,
  GraduationCap,
  ArrowUpRight
} from 'lucide-react';
import { COMPANION_CRITERIA, COMPANION_FIELDS } from '../../data/partnershipData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

interface PartnershipOpportunitiesProps {
  onSelectType?: (typeKey: string) => void;
  selectedType?: string;
  onRequestClick?: () => void;
}

const PARTNERSHIP_MODELS = [
  {
    id: 'financial',
    num: '01',
    title: 'Tài trợ tài chính',
    desc: 'Đồng hành ngân sách cho các cuộc thi khởi nghiệp, đấu trường BK SHARK và giải thưởng khuyến khích sinh viên sáng tạo.',
    icon: Banknote
  },
  {
    id: 'in-kind',
    num: '02',
    title: 'Tài trợ hiện vật',
    desc: 'Hỗ trợ thiết bị kỹ thuật, phần mềm bản quyền, hạ tầng cloud, không gian và học liệu cho các nhóm dự án sinh viên.',
    icon: Package
  },
  {
    id: 'mentoring',
    num: '03',
    title: 'Cố vấn chuyên môn',
    desc: 'Tham gia ban giám khảo, mentor hướng dẫn công nghệ, quản trị sản phẩm và hoàn thiện mô hình kinh doanh cho sinh viên.',
    icon: UserCheck
  },
  {
    id: 'enterprise-challenge',
    num: '04',
    title: 'Kết nối bài toán doanh nghiệp',
    desc: 'Đặt bài toán thực tế từ doanh nghiệp để các nhóm sinh viên kỹ thuật nghiên cứu, phát triển và đề xuất giải pháp ứng dụng.',
    icon: Briefcase
  },
  {
    id: 'startup-project',
    num: '05',
    title: 'Hợp tác dự án khởi nghiệp',
    desc: 'Đồng ươm tạo, thử nghiệm sản phẩm mẫu (MVP) và kết nối nguồn lực thương mại hóa các dự án tiềm năng.',
    icon: Rocket
  },
  {
    id: 'media',
    num: '06',
    title: 'Hợp tác truyền thông',
    desc: 'Phối hợp lan tỏa sự kiện công nghệ, diễn đàn đổi mới sáng tạo và cơ hội nghề nghiệp trong cộng đồng sinh viên Bách khoa.',
    icon: Megaphone
  },
  {
    id: 'academic',
    num: '07',
    title: 'Hợp tác học thuật',
    desc: 'Tổ chức workshop chuyên sâu, hội thảo nghiên cứu khoa học cùng giảng viên, phòng lab và viện nghiên cứu.',
    icon: GraduationCap
  }
];

export const PartnershipOpportunities: React.FC<PartnershipOpportunitiesProps> = ({
  onRequestClick
}) => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section id="criteria" className="py-14 md:py-20 bg-[#F0F8FF]/50 border-y border-slate-200/80 relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* 1. 7 Ecosystem Partnership Models (Title-Only Tiles) */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/90">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#BAE6FD] text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985]">
                <Handshake className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>HÌNH THỨC HỢP TÁC</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                7 Phương thức Kết nối cùng BK-IC
              </h2>
            </div>

            {onRequestClick && (
              <button
                type="button"
                onClick={onRequestClick}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#075985] hover:bg-[#0284C7] text-white text-xs font-bold transition shrink-0 cursor-pointer"
              >
                <span>Gửi đề xuất</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {PARTNERSHIP_MODELS.map((model) => {
              const Icon = model.icon;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      eyebrow: `HÌNH THỨC ${model.num} / 07`,
                      title: model.title,
                      description: model.desc,
                      primaryAction: onRequestClick
                        ? { label: 'Gửi đề xuất hợp tác', onClick: onRequestClick }
                        : undefined
                    })
                  }
                  className="group text-left rounded-2xl bg-white border border-slate-200/90 p-5 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-4 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-9 w-9 rounded-xl bg-[#F0F8FF] border border-[#BAE6FD] text-[#075985] flex items-center justify-center group-hover:bg-[#0284C7] group-hover:text-white group-hover:border-[#0284C7] transition-colors">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#0284C7]">{model.num}</span>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                      {model.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] shrink-0 transition" />
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onRequestClick}
              className="rounded-2xl bg-[#075985] hover:bg-[#0284C7] text-white p-5 transition-colors flex flex-col justify-between text-left cursor-pointer group space-y-4"
            >
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#BAE6FD]">
                ĐỀ XUẤT RIÊNG
              </span>
              <div className="flex items-end justify-between gap-2">
                <h3 className="text-sm sm:text-base font-black leading-snug">
                  Kết nối theo nhu cầu đơn vị
                </h3>
                <ArrowUpRight className="h-4 w-4 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </button>
          </div>
        </div>

        {/* 2. 4 Intake Criteria (Title-Only Tiles) */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#BAE6FD] text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985]">
              <Target className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>TIÊU CHÍ TIẾP NHẬN</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
              Tiêu chí Vườn ươm Dự án
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {COMPANION_CRITERIA.map((criterion) => {
              const Icon = criterion.icon;
              return (
                <button
                  key={criterion.id}
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      eyebrow: 'TIÊU CHÍ XÉT CHỌN',
                      badge: criterion.tag,
                      title: criterion.title,
                      description: criterion.description,
                      primaryAction: onRequestClick
                        ? { label: 'Nộp hồ sơ dự án', onClick: onRequestClick }
                        : undefined
                    })
                  }
                  className="group text-left flex flex-col justify-between p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all space-y-4 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold tracking-wider text-[#075985] bg-[#F0F8FF] border border-[#BAE6FD] px-2 py-0.5 rounded uppercase">
                      {criterion.tag}
                    </span>
                    <div className="h-8 w-8 rounded-lg bg-[#F0F8FF] text-[#0284C7] flex items-center justify-center">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                      {criterion.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] shrink-0 transition" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. 5 Focus Tech Fields (Title-Only Tiles) */}
        <div className="p-6 sm:p-7 rounded-2xl bg-white border border-slate-200/90 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F0F8FF] text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985] border border-[#BAE6FD]">
              <Cpu className="h-3.5 w-3.5 text-[#0284C7]" />
              <span>5 LĨNH VỰC CÔNG NGHỆ ƯU TIÊN</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {COMPANION_FIELDS.map((field) => {
              const Icon = field.icon;
              return (
                <button
                  key={field.id}
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      eyebrow: 'LĨNH VỰC CÔNG NGHỆ',
                      title: field.name,
                      description: field.description,
                      primaryAction: onRequestClick
                        ? { label: 'Nộp hồ sơ dự án', onClick: onRequestClick }
                        : undefined
                    })
                  }
                  className="group text-left p-4 rounded-xl bg-[#F0F8FF]/40 border border-slate-200/80 hover:border-[#0284C7] hover:bg-white transition flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-8 rounded-lg bg-[#E0F2FE] text-[#075985] flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h4 className="text-sm font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors truncate">
                      {field.name}
                    </h4>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] shrink-0 transition" />
                </button>
              );
            })}

            <button
              type="button"
              onClick={() =>
                setSelectedDetail({
                  eyebrow: 'LĨNH VỰC MỞ RỘNG',
                  title: 'Lĩnh vực Đột phá Khác',
                  description: 'BK-IC luôn sẵn sàng tiếp nhận mọi giải pháp công nghệ sáng tạo xuất phát từ bài toán thực tế của sinh viên Bách khoa.',
                  primaryAction: onRequestClick
                    ? { label: 'Gửi ý tưởng ngay', onClick: onRequestClick }
                    : undefined
                })
              }
              className="group text-left p-4 rounded-xl bg-[#F0F8FF]/60 border border-dashed border-[#7DD3FC] hover:border-[#0284C7] transition flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4.5 w-4.5 text-[#0284C7] shrink-0" />
                <h4 className="text-sm font-bold text-[#075985]">Lĩnh vực Đột phá Khác</h4>
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#0284C7] shrink-0" />
            </button>
          </div>
        </div>
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
