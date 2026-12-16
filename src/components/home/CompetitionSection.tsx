// BK-IC Digital Hub — Competitions Section Component (1Hub-Inspired Clean Arena Showcase)
import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { CompetitionCarousel } from './CompetitionCarousel';
import { ScrollReveal } from '../effects/ScrollReveal';
import { HOME_COMPETITIONS_DATA, sortCompetitions, type CompetitionItem } from '../../data/homeData';

interface CompetitionSectionProps {
  items?: CompetitionItem[];
}

export const CompetitionSection: React.FC<CompetitionSectionProps> = ({
  items = HOME_COMPETITIONS_DATA
}) => {
  const sortedItems = sortCompetitions(items);

  return (
    <section
      id="competitions"
      className="relative py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24"
    >
      {/* Section Header */}
      <ScrollReveal direction="up" distance={18} duration={0.55}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/90">
          <SectionHeading
            eyebrow="03 / ĐẤU TRƯỜNG & CUỘC THI"
            title="Cuộc thi Sáng tạo & Khởi nghiệp"
            className="max-w-3xl"
          />

          <Link
            to="/activities/cuoc-thi"
            className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-[#0284C7] hover:text-[#075985] transition shrink-0 pb-1 group"
          >
            <span>Tất cả cuộc thi</span>
            <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </ScrollReveal>

      {/* Carousel or Empty State */}
      <ScrollReveal direction="up" distance={22} delay={0.1} duration={0.6} className="mt-8">
        {sortedItems.length > 0 ? (
          <CompetitionCarousel items={sortedItems} />
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F0F8FF]/40 p-12 text-center space-y-2">
            <Trophy className="h-7 w-7 text-[#0284C7] mx-auto" />
            <h3 className="text-base font-bold text-[#0F172A]">Hiện chưa có cuộc thi mở đơn</h3>
            <p className="text-sm text-slate-500">Các cuộc thi mới sẽ được cập nhật sớm trên hệ thống.</p>
          </div>
        )}
      </ScrollReveal>
    </section>
  );
};
