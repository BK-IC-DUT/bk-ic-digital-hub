// BK-IC Digital Hub — Minimalist Student Capability Development (Title-Only + Click-to-Open Modal)
import React, { useState } from 'react';
import { STUDENT_CAPABILITY_GROUPS } from '../../data/partnershipData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';
import { vn } from '../../utils/vietnameseTypography';

export const PartnershipCapabilities: React.FC = () => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section className="py-14 md:py-20 bg-white/35 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F0F8FF] border border-[#BAE6FD] text-[13px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985]">
            <span>NỀN TẢNG BỒI DƯỠNG</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F172A] tracking-tight leading-[1.14] text-balance">
            {vn('Định hướng Phát triển Năng lực Sinh viên')}
          </h2>
        </div>

        {/* 2 Minimal Title-Only Capability Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {STUDENT_CAPABILITY_GROUPS.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() =>
                setSelectedDetail({
                  eyebrow: group.category,
                  title: group.title,
                  description: group.description,
                  points: group.skills,
                  highlight: 'Định hướng bồi dưỡng thông qua sinh hoạt chuyên môn, workshop và đấu trường khởi nghiệp thực tế.'
                })
              }
              className="group text-left flex flex-col justify-between p-6 sm:p-8 rounded-2xl bg-white border border-slate-200/90 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all duration-200 space-y-6 cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-xs font-mono font-bold tracking-wider text-[#075985] bg-[#F0F8FF] border border-[#BAE6FD] px-2.5 py-0.5 rounded uppercase">
                  {group.category}
                </span>
                <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold">
                  →
                </span>
              </div>

              <div className="space-y-2">
                <h3 className="text-2xl font-black text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug text-balance">
                  {vn(group.title)}
                </h3>
                <div className="text-sm font-semibold text-[#0284C7]">
                  Xem {group.skills.length} nội dung rèn luyện
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
