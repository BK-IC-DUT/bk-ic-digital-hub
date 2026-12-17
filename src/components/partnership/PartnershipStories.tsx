// BK-IC Digital Hub — Minimalist Companion Project Track Record (Title-Only + Click-to-Open Modal)
// Real historical record: BK Shark 2026 Incubation & Top 7 Finalist Projects
import React, { useState } from 'react';
import { COMPANION_TRACK_RECORD } from '../../data/partnershipData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';
import { vn } from '../../utils/vietnameseTypography';

export const PartnershipStories: React.FC = () => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  const topProjects = [
    { name: 'DanangBooth', award: 'Quán quân', field: 'Du lịch thông minh & IoT', desc: 'Hệ sinh thái buồng chụp ảnh và quảng bá du lịch Đà Nẵng tích hợp công nghệ số.' },
    { name: '4Sight', award: 'Á quân', field: 'AI & Thị giác máy tính', desc: 'Giải pháp hỗ trợ thị giác nhân tạo ứng dụng AI cho người khiếm thị.' },
    { name: 'Kizuna Hub', award: 'Giải Ba', field: 'EdTech & Chuyển đổi số', desc: 'Nền tảng kết nối du học sinh và trao đổi văn hóa giáo dục đa quốc gia.' },
    { name: 'CarboX.MH', award: 'Top 7', field: 'Công nghệ Xanh & Môi trường', desc: 'Vật liệu hấp thụ carbon hiệu năng cao từ phế phẩm nông nghiệp.' },
    { name: 'DataStorm', award: 'Top 7', field: 'Fintech & Big Data', desc: 'Hệ thống phân tích và dự báo dữ liệu tài chính cho người trẻ.' },
    { name: 'Nexus & WaveX NextGen', award: 'Top 7', field: 'Phần cứng & IoT Tự động hóa', desc: 'Mạch điều khiển thông minh và module năng lượng thế hệ mới.' },
  ];

  return (
    <section className="py-14 md:py-20 bg-white/35 relative" id="track-record">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F0F8FF] border border-[#BAE6FD] text-[13px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985]">
            <span>KẾT QUẢ ĐÃ XÁC NHẬN</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F172A] tracking-tight leading-[1.14] text-balance">
            {vn(COMPANION_TRACK_RECORD.title)}
          </h2>
        </div>

        {/* Clean Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto text-center">
          <div className="p-5 rounded-2xl bg-[#F0F8FF] border border-[#BAE6FD]/80">
            <div className="text-3xl sm:text-4xl font-black text-[#0284C7] font-mono">35 Đội thi</div>
            <div className="text-sm text-slate-600 mt-1">140+ sinh viên 6 trường ĐH</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#F0F8FF] border border-[#BAE6FD]/80">
            <div className="text-3xl sm:text-4xl font-black text-[#075985] font-mono">04 Buổi</div>
            <div className="text-sm text-slate-600 mt-1">Tập huấn chuyên sâu cùng chuyên gia</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#F0F8FF] border border-[#BAE6FD]/80">
            <div className="text-3xl sm:text-4xl font-black text-[#0F172A] font-mono">Top 7 Dự án</div>
            <div className="text-sm text-slate-600 mt-1">Vinh danh Chung kết <span className="whitespace-nowrap">BK SHARK</span></div>
          </div>
        </div>

        {/* Minimal Title-Only Top Projects Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topProjects.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() =>
                setSelectedDetail({
                  eyebrow: `BK SHARK 2026 • ${p.field}`,
                  badge: p.award,
                  title: p.name,
                  description: p.desc,
                  points: COMPANION_TRACK_RECORD.highlights,
                  primaryAction: { label: 'Xem mùa giải BK SHARK 2026', to: '/activities/bk-shark/2026' }
                })
              }
              className="group text-left p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all flex flex-col justify-between space-y-4 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                  {p.award}
                </span>
                <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold">
                  →
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                  {p.name}
                </h3>
                <div className="text-xs font-semibold text-slate-500">{p.field}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
