// BK-IC About Page — Section 03: Minimalist Vision & Mission (Title-Only + Click-to-Open Modal)
import React, { useState } from 'react';
import { Compass, Target, TrendingUp, Users, Rocket, Sparkles, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

const MISSION_PILLARS = [
  {
    icon: Users,
    title: 'Kết nối (Connect)',
    desc: 'Xây dựng mạng lưới liên kết bền chặt giữa sinh viên, giảng viên, chuyên gia, cựu sinh viên và cộng đồng doanh nghiệp.'
  },
  {
    icon: Rocket,
    title: 'Ươm tạo (Incubate)',
    desc: 'Bảo trợ, cố vấn và đồng hành phát triển các ý tưởng sáng tạo cùng các dự án khởi nghiệp công nghệ tiềm năng.'
  },
  {
    icon: TrendingUp,
    title: 'Phát triển (Develop)',
    desc: 'Nâng cao năng lực nghiên cứu khoa học, tư duy đổi mới sáng tạo và kỹ năng khởi nghiệp thực chiến cho sinh viên.'
  },
  {
    icon: Sparkles,
    title: 'Lan tỏa (Impact)',
    desc: 'Thúc đẩy các giải pháp công nghệ có tính ứng dụng cao, tạo ra giá trị thiết thực và bền vững cho cộng đồng.'
  }
];

export const AboutVisionMissionSection: React.FC = () => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section id="vision-mission" className="relative scroll-mt-32 py-12 sm:py-16 border-b border-slate-200/90">
      <SectionHeading
        eyebrow="03 / TẦM NHÌN & SỨ MỆNH"
        title="Định hướng Chiến lược"
      />

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Minimal Deep Blue Vision Block (Click to read full Vision) */}
        <button
          type="button"
          onClick={() =>
            setSelectedDetail({
              eyebrow: 'TẦM NHÌN • VISION',
              title: 'Hệ sinh thái Đổi mới sáng tạo học đường',
              paragraphs: [
                'Trở thành trung tâm kết nối đổi mới sáng tạo và khởi nghiệp năng động trong môi trường đại học, gắn kết chặt chẽ tri thức học thuật với thực tiễn doanh nghiệp.',
                'Xây dựng cộng đồng ươm mầm các ý tưởng đột phá, chuyển hóa nghiên cứu khoa học thành sản phẩm công nghệ và khẳng định bản lĩnh sáng tạo của sinh viên Bách khoa.'
              ],
              highlight: 'Trọng tâm: Tri thức học thuật • Thực tiễn doanh nghiệp • Giá trị bền vững'
            })
          }
          className="group lg:col-span-5 text-left flex flex-col justify-between rounded-2xl bg-[#075985] hover:bg-[#064E75] text-white p-7 sm:p-8 border border-[#0284C7]/40 transition-colors cursor-pointer space-y-6"
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 rounded-xl bg-white/15 border border-white/20 text-[#38BDF8] flex items-center justify-center">
                <Compass className="h-5.5 w-5.5" />
              </div>
              <span className="text-[11px] font-mono font-bold tracking-[0.14em] text-[#BAE6FD] bg-white/10 px-2.5 py-1 rounded-md uppercase">
                TẦM NHÌN
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-snug">
              Hệ sinh thái Đổi mới sáng tạo học đường
            </h3>
          </div>

          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {['Tri thức học thuật', 'Thực tiễn doanh nghiệp', 'Giá trị bền vững'].map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-[#BAE6FD]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="pt-4 border-t border-white/15 inline-flex items-center gap-1.5 text-xs font-bold text-[#38BDF8]">
              <span>Xem nội dung chi tiết</span>
              <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </div>
          </div>
        </button>

        {/* Right: Minimal 4-Pillar Mission Matrix (Title-Only Cards -> Click for Details) */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="h-10 w-10 rounded-xl bg-[#F0F8FF] border border-[#BAE6FD] text-[#0284C7] flex items-center justify-center">
              <Target className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold tracking-[0.14em] text-[#0284C7] block uppercase">
                SỨ MỆNH • 4 TRỤ CỘT
              </span>
              <h3 className="text-lg sm:text-xl font-black text-[#0F172A]">
                Kết nối nguồn lực – Đồng hành sáng tạo
              </h3>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {MISSION_PILLARS.map((p, idx) => {
              const Icon = p.icon;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setSelectedDetail({
                      eyebrow: `SỨ MỆNH 0${idx + 1} / 04`,
                      title: p.title,
                      description: p.desc
                    })
                  }
                  className="group text-left rounded-xl border border-slate-200/80 bg-[#F0F8FF]/40 p-4 hover:bg-white hover:border-[#0284C7] transition-all flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-lg bg-[#E0F2FE] text-[#075985] flex items-center justify-center shrink-0 group-hover:bg-[#0284C7] group-hover:text-white transition-colors">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <h4 className="text-sm font-bold text-[#0F172A] group-hover:text-[#0284C7] transition-colors truncate">
                      {p.title}
                    </h4>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] shrink-0 transition" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
