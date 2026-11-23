// BK-IC About Page — Section 04: Minimalist 5 Fields of Activity (Title-Only + Click-to-Open Modal)
import React, { useState } from 'react';
import { ArrowUpRight, Lightbulb, Cpu, Rocket, Handshake, BookOpen } from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

interface FieldItem {
  id: string;
  num: string;
  title: string;
  points: string[];
  image: string;
  badge: string;
  linkText: string;
  linkTo: string;
  icon: React.ComponentType<{ className?: string }>;
  colSpanClass: string;
}

const FIELDS: FieldItem[] = [
  {
    id: 'startup-innovation',
    num: '01',
    title: 'Khởi nghiệp & Đổi mới sáng tạo',
    points: [
      'Phát triển tư duy khởi nghiệp và tinh thần đổi mới sáng tạo.',
      'Hỗ trợ hình thành, hoàn thiện ý tưởng và mô hình kinh doanh.',
      'Tổ chức sân chơi, cuộc thi tìm kiếm tài năng khởi nghiệp.'
    ],
    image: '/images/bkic/bkshark_ecosim_pitch.jpg',
    badge: 'KHỞI NGHIỆP & ĐMST',
    linkText: 'Khám phá cuộc thi',
    linkTo: '/activities/cuoc-thi',
    icon: Lightbulb,
    colSpanClass: 'lg:col-span-2'
  },
  {
    id: 'research-technology',
    num: '02',
    title: 'Nghiên cứu & Phát triển công nghệ',
    points: [
      'Thúc đẩy nghiên cứu khoa học và sáng tạo kỹ thuật sinh viên.',
      'Hỗ trợ thiết kế sản phẩm mẫu, mô hình và giải pháp công nghệ.',
      'Chuyển hóa kết quả nghiên cứu thành ứng dụng thực tế.'
    ],
    image: '/images/bkic/bkdn_students.jpg',
    badge: 'NGHIÊN CỨU & CÔNG NGHỆ',
    linkText: 'Dự án công nghệ',
    linkTo: '/activities/du-an',
    icon: Cpu,
    colSpanClass: 'lg:col-span-2'
  },
  {
    id: 'incubation-projects',
    num: '03',
    title: 'Ươm tạo & Phát triển dự án',
    points: [
      'Bảo trợ và đồng hành cùng các nhóm dự án tiềm năng.',
      'Kết nối mentor, chuyên gia kỹ thuật và nguồn lực hỗ trợ.',
      'Chuẩn hóa hồ sơ dự án, chiến lược phát triển sản phẩm.'
    ],
    image: '/images/bkic/bkshark_auditorium.jpg',
    badge: 'ƯƠM TẠO DỰ ÁN',
    linkText: 'Dự án đồng hành',
    linkTo: '/activities/du-an',
    icon: Rocket,
    colSpanClass: 'lg:col-span-2'
  },
  {
    id: 'enterprise-transfer',
    num: '04',
    title: 'Kết nối Doanh nghiệp & Chuyển giao',
    points: [
      'Gắn kết sinh viên với doanh nghiệp và mạng lưới khởi nghiệp.',
      'Mở rộng cơ hội hợp tác bài toán thực tế, thực tập và việc làm.',
      'Đưa các giải pháp công nghệ sinh viên tiếp cận thị trường.'
    ],
    image: '/images/bkic/bkshark_danangbooth.jpg',
    badge: 'KẾT NỐI DOANH NGHIỆP',
    linkText: 'Cổng kết nối đối tác',
    linkTo: '/partnership',
    icon: Handshake,
    colSpanClass: 'lg:col-span-3'
  },
  {
    id: 'training-workforce',
    num: '05',
    title: 'Đào tạo & Phát triển nhân lực',
    points: [
      'Tổ chức khóa tập huấn, workshop chuyên đề và talkshow.',
      'Trang bị kỹ năng quản trị dự án, pitching và phát triển sản phẩm.',
      'Xây dựng đội ngũ sinh viên năng động, có tư duy làm chủ.'
    ],
    image: '/images/bkic/startup_training.jpg',
    badge: 'ĐÀO TẠO & PHÁT TRIỂN',
    linkText: 'Chuỗi Workshop',
    linkTo: '/activities/workshop',
    icon: BookOpen,
    colSpanClass: 'lg:col-span-3'
  }
];

export const AboutFieldsSection: React.FC = () => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section id="fields" className="relative scroll-mt-32 py-12 sm:py-16 border-b border-slate-200/90">
      <SectionHeading
        eyebrow="04 / LĨNH VỰC HOẠT ĐỘNG"
        title="5 Lĩnh vực Trọng tâm"
      />

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
        {FIELDS.map((field) => {
          const Icon = field.icon;
          return (
            <button
              key={field.id}
              type="button"
              onClick={() =>
                setSelectedDetail({
                  eyebrow: `LĨNH VỰC ${field.num} / 05`,
                  badge: field.badge,
                  title: field.title,
                  image: field.image,
                  points: field.points,
                  primaryAction: { label: field.linkText, to: field.linkTo }
                })
              }
              className={`group text-left rounded-2xl border border-slate-200/90 bg-white p-4 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer ${field.colSpanClass}`}
            >
              <div className="relative h-40 w-full rounded-xl overflow-hidden bg-slate-100">
                <img
                  src={field.image}
                  alt={field.title}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />

                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="h-7 w-7 rounded-lg bg-white/95 text-[#075985] flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="h-6 w-6 rounded-md bg-slate-950/70 text-[#38BDF8] font-mono text-[11px] font-bold flex items-center justify-center">
                    {field.num}
                  </span>
                </div>
              </div>

              <div className="pt-4 px-1 flex items-center justify-between gap-3">
                <h3 className="text-base font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                  {field.title}
                </h3>
                <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] shrink-0 transition" />
              </div>
            </button>
          );
        })}
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
