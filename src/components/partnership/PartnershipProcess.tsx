// BK-IC Digital Hub — Minimalist 4-Step Incubation Roadmap (Title-Only + Click-to-Open Modal)
import React, { useState } from 'react';
import { COMPANION_PROCESS_STEPS } from '../../data/partnershipData';
import { DetailInfoModal, type DetailInfoData } from '../common/DetailInfoModal';
import { vn } from '../../utils/vietnameseTypography';

export const PartnershipProcess: React.FC = () => {
  const [selectedDetail, setSelectedDetail] = useState<DetailInfoData | null>(null);

  return (
    <section className="py-14 md:py-20 bg-white/35 relative" id="process">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Minimal Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F0F8FF] border border-[#BAE6FD] text-[13px] font-mono font-bold uppercase tracking-[0.14em] text-[#075985]">
            <span>LỘ TRÌNH ƯƠM TẠO</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0F172A] tracking-tight">
            {vn('Quy trình 4 Bước Đồng hành')}
          </h2>
        </div>

        {/* 4 Title-Only Step Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COMPANION_PROCESS_STEPS.map((step) => (
            <button
              key={step.step}
              type="button"
              onClick={() =>
                setSelectedDetail({
                  eyebrow: `BƯỚC 0${step.step} / 04`,
                  title: step.title,
                  description: step.description,
                  highlight: step.detail
                })
              }
              className="group text-left flex flex-col justify-between p-6 rounded-2xl bg-white border border-slate-200/90 hover:border-[#0284C7] hover:shadow-md hover:shadow-sky-900/5 transition-all duration-200 space-y-5 cursor-pointer"
            >
              <div className="flex items-center justify-between w-full">
                <div className="h-9 w-9 rounded-xl bg-[#075985] group-hover:bg-[#0284C7] text-white font-black flex items-center justify-center text-sm shrink-0 font-mono transition-colors">
                  0{step.step}
                </div>
                <span aria-hidden="true" className="text-slate-300 group-hover:text-[#0284C7] group-hover:translate-x-0.5 transition-all font-semibold">
                  →
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors leading-snug text-balance">
                {vn(step.title)}
              </h3>
            </button>
          ))}
        </div>
      </div>

      <DetailInfoModal data={selectedDetail} onClose={() => setSelectedDetail(null)} />
    </section>
  );
};
