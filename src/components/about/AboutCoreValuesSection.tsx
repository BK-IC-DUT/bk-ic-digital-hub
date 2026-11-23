// BK-IC About Page — Section 05: Minimalist Core Values (Title-Only + Click-to-Open Modal)
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, GraduationCap, Rocket, Users, TrendingUp, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

interface WhyJoinCardItem {
  id: string;
  num: string;
  title: string;
  englishTitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  colSpanClass: string;
}

const WHY_JOIN_ITEMS: WhyJoinCardItem[] = [
  {
    id: 'creative-mindset',
    num: '01',
    title: 'Khởi mở tư duy sáng tạo',
    englishTitle: 'CREATIVE MINDSET',
    description: 'Tiếp cận tư duy khởi nghiệp và phương pháp giải quyết vấn đề sáng tạo. Học cách biến ý tưởng từ con số 0 thành giải pháp có giá trị thực tiễn.',
    icon: Sparkles,
    colSpanClass: 'lg:col-span-2'
  },
  {
    id: 'professional-development',
    num: '02',
    title: 'Phát triển năng lực chuyên môn',
    englishTitle: 'PROFESSIONAL GROWTH',
    description: 'Tham gia các chương trình đào tạo, workshop kỹ thuật chuyên sâu và buổi chia sẻ từ các chuyên gia, giảng viên và doanh nhân giàu kinh nghiệm.',
    icon: GraduationCap,
    colSpanClass: 'lg:col-span-2'
  },
  {
    id: 'hands-on-experience',
    num: '03',
    title: 'Trải nghiệm dự án thực chiến',
    englishTitle: 'HANDS-ON PROJECTS',
    description: 'Trực tiếp tham gia nghiên cứu, phát triển sản phẩm mẫu (MVP) và vận hành các dự án khởi nghiệp tiềm năng ngay từ ghế giảng đường.',
    icon: Rocket,
    colSpanClass: 'lg:col-span-2'
  },
  {
    id: 'networking-opportunities',
    num: '04',
    title: 'Mở rộng mạng lưới kết nối',
    englishTitle: 'ECOSYSTEM NETWORK',
    description: 'Đồng hành cùng cộng đồng sinh viên cùng chí hướng, kết nối với mentor, cựu sinh viên thành công và các doanh nghiệp công nghệ.',
    icon: Users,
    colSpanClass: 'lg:col-span-3'
  },
  {
    id: 'career-opportunities',
    num: '05',
    title: 'Cơ hội học bổng & nghề nghiệp',
    englishTitle: 'CAREER ACCELERATION',
    description: 'Tiếp cận các cơ hội thực tập, việc làm, học bổng và chương trình ươm tạo khởi nghiệp từ nhà trường cùng các đối tác.',
    icon: TrendingUp,
    colSpanClass: 'lg:col-span-3'
  }
];

export const AboutCoreValuesSection: React.FC = () => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section id="why-join" className="relative scroll-mt-32 py-12 sm:py-16 border-b border-slate-200/90">
      <span id="core-values" className="absolute -top-32" />

      <SectionHeading
        eyebrow="05 / GIÁ TRỊ CỐT LÕI"
        title="Tại sao nên gia nhập BK-IC?"
      />

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-stretch">
        {WHY_JOIN_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                setSelectedDetail({
                  eyebrow: `${item.num} / 05 • ${item.englishTitle}`,
                  title: item.title,
                  description: item.description,
                  primaryAction: { label: 'Cổng tuyển thành viên', to: '/activities/tuyen-thanh-vien' }
                })
              }
              className={`group text-left rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all duration-200 flex flex-col justify-between space-y-5 cursor-pointer ${item.colSpanClass}`}
            >
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-xl bg-[#F0F8FF] border border-[#BAE6FD] text-[#075985] flex items-center justify-center group-hover:bg-[#0284C7] group-hover:text-white group-hover:border-[#0284C7] transition-colors">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-mono font-bold text-[#0284C7]">{item.num}</span>
              </div>

              <div className="flex items-end justify-between gap-3">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                  {item.title}
                </h3>
                <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] shrink-0 transition" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Minimal Recruitment CTA */}
      <div className="mt-8 rounded-2xl border border-[#BAE6FD] bg-[#F0F8FF] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <span className="text-[11px] font-mono font-bold tracking-[0.14em] text-[#075985] uppercase">
            GIA NHẬP THẾ HỆ TIẾP THEO
          </span>
          <h4 className="text-base sm:text-lg font-black text-[#0F172A]">
            Sẵn sàng thử thách bản thân cùng BK-IC?
          </h4>
        </div>
        <Link
          to="/activities/tuyen-thanh-vien"
          className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#075985] hover:bg-[#0284C7] text-white text-xs sm:text-sm font-bold transition"
        >
          <span>Cổng tuyển thành viên</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
