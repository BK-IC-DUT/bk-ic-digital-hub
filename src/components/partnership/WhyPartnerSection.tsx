// BK-IC Digital Hub — Minimalist Companion Project Benefits (Title-Only + Click-to-Open Modal)
import React, { useState } from 'react';
import { COMPANION_BENEFITS } from '../../data/partnershipData';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';

export const WhyPartnerSection: React.FC = () => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section id="benefits" className="py-14 md:py-20 bg-white/35 relative scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Minimal Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F0F8FF] border border-[#BAE6FD] text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985]">
            <Sparkles className="h-3.5 w-3.5 text-[#0284C7]" />
            <span>QUYỀN LỢI ĐỒNG HÀNH</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#0F172A] tracking-tight">
            Quyền lợi khi Đồng hành cùng BK-IC
          </h2>
        </div>

        {/* 5 Title-Only Benefit Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {COMPANION_BENEFITS.map((item) => {
            const Icon = item.icon;
            const isPrimary = item.isPrimary;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setSelectedDetail({
                    eyebrow: item.badge,
                    title: item.title,
                    description: item.description,
                    points: item.details,
                    highlight: 'Bảo trợ & hỗ trợ 100% phi lợi nhuận dành cho sinh viên Bách khoa.'
                  })
                }
                className={`group text-left relative p-6 rounded-2xl border transition-all duration-200 flex flex-col justify-between space-y-5 cursor-pointer ${
                  isPrimary
                    ? 'bg-[#F0F8FF] border-[#7DD3FC] hover:border-[#0284C7]'
                    : 'bg-white border-slate-200/90 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`h-10 w-10 rounded-xl flex items-center justify-center transition-colors ${
                      isPrimary
                        ? 'bg-[#075985] text-white'
                        : 'bg-[#F0F8FF] border border-[#BAE6FD] text-[#075985] group-hover:bg-[#0284C7] group-hover:text-white group-hover:border-[#0284C7]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <span
                    className={`text-[10px] font-mono font-bold tracking-wider px-2 py-0.5 rounded ${
                      isPrimary
                        ? 'bg-[#075985] text-white'
                        : 'text-[#075985] bg-[#F0F8FF] border border-[#BAE6FD]'
                    }`}
                  >
                    {item.badge}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug">
                    {item.title}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#0284C7] shrink-0 transition" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
