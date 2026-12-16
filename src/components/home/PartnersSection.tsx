// BK-IC Digital Hub — Antigravity-Inspired Minimalist Partners & Dual-Audience Horizon
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { PartnerLogoCard } from './PartnerLogoCard';
import { HOME_PARTNERS_DATA, type PartnerItem } from '../../data/homeData';

interface PartnersSectionProps {
  partners?: PartnerItem[];
}

const CATEGORIES: Array<PartnerItem['category']> = [
  'Đơn vị bảo trợ',
  'Đối tác chiến lược',
  'Dự án đồng hành'
];

export const PartnersSection: React.FC<PartnersSectionProps> = ({
  partners = HOME_PARTNERS_DATA
}) => {
  return (
    <section
      id="partners"
      className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24 border-t border-slate-200/70"
    >
      {/* Clean Minimal Partners Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
        <span className="text-sm sm:text-base font-mono font-semibold uppercase tracking-[0.14em] text-[#0284C7]">
          Hệ sinh thái kết nối
        </span>
        <h2 className="text-4xl sm:text-6xl font-black tracking-[-0.03em] leading-[1.08] text-[#0F172A]">
          Mạng lưới Đồng hành
        </h2>
      </div>

      {/* Verified Partner Showcase */}
      <div className="space-y-10">
        {CATEGORIES.map((category) => {
          const categoryPartners = partners
            .filter((p) => p.category === category)
            .sort((a, b) => a.displayOrder - b.displayOrder);

          if (categoryPartners.length === 0) return null;

          return (
            <div key={category} className="space-y-4 text-center">
              <div className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
                {category}
              </div>
              <div className="flex flex-wrap items-stretch justify-center gap-5 max-w-4xl mx-auto">
                {categoryPartners.map((partner) => (
                  <div key={partner.id} className="w-full sm:w-[290px] max-w-[320px]">
                    <PartnerLogoCard partner={partner} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Expansive Antigravity Dual-Audience Horizon */}
      <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* For Students */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.25 }}
          className="rounded-[32px] bg-[#F0F8FF] border border-[#BAE6FD]/80 p-8 sm:p-12 flex flex-col justify-between space-y-8"
        >
          <div className="space-y-3">
            <span className="text-sm font-mono font-bold uppercase tracking-[0.14em] text-[#0284C7]">
              Dành cho Sinh viên Bách khoa
            </span>
            <h3 className="text-3xl sm:text-5xl font-black tracking-tight text-[#0F172A] leading-[1.12]">
              Bắt đầu hành trình sáng tạo cùng BK-IC.
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/activities/tuyen-thanh-vien"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0F172A] hover:bg-[#0284C7] text-white text-base sm:text-lg font-semibold transition group"
            >
              <span>Tham gia ngay</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/partnership#request-form"
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white border border-[#BAE6FD] hover:border-[#0284C7] text-[#075985] text-base sm:text-lg font-semibold transition"
            >
              <span>Gửi dự án</span>
            </Link>
          </div>
        </motion.div>

        {/* For Enterprises & Experts */}
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ duration: 0.25 }}
          className="rounded-[32px] bg-gradient-to-br from-[#0284C7] to-[#075985] text-white p-8 sm:p-12 flex flex-col justify-between space-y-8 shadow-xl shadow-sky-900/10"
        >
          <div className="space-y-3">
            <span className="text-sm font-mono font-bold uppercase tracking-[0.14em] text-[#BAE6FD]">
              Dành cho Doanh nghiệp &amp; Chuyên gia
            </span>
            <h3 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-[1.12]">
              Đồng hành cùng thế hệ kỹ sư trẻ.
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/partnership"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#E0F2FE] text-[#075985] text-base sm:text-lg font-semibold transition group"
            >
              <span>Kết nối hợp tác</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <a
              href="mailto:bkic.dut@gmail.com"
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white/15 border border-white/25 hover:bg-white/25 text-white text-base sm:text-lg font-medium transition"
            >
              <span>bkic.dut@gmail.com</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
