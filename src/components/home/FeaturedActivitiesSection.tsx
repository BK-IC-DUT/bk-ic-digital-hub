// BK-IC Digital Hub — Featured Activities Section Component (1Hub-Inspired Editorial Layout)
import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowUpRight } from 'lucide-react';
import { SectionHeading } from '../editorial/SectionHeading';
import { ActivityCard } from './ActivityCard';
import { ScrollReveal } from '../effects/ScrollReveal';
import { HOME_ACTIVITIES_DATA, type ActivityItem } from '../../data/homeData';

interface FeaturedActivitiesSectionProps {
  items?: ActivityItem[];
}

export const FeaturedActivitiesSection: React.FC<FeaturedActivitiesSectionProps> = ({
  items = HOME_ACTIVITIES_DATA
}) => {
  const featuredItems = items.filter((act) => act.featured);
  const leadItem = featuredItems[0];
  const supportingItems = featuredItems.slice(1, 4);

  return (
    <section
      id="activities"
      className="relative py-14 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24"
    >
      {/* Section Header */}
      <ScrollReveal direction="up" distance={18} duration={0.55}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200/90">
          <SectionHeading
            eyebrow="02 / CHƯƠNG TRÌNH & SỰ KIỆN"
            title="Hoạt động Nổi bật"
          />

          <Link
            to="/activities"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0284C7] hover:text-[#075985] transition shrink-0 pb-1 group"
          >
            <span>Tất cả hoạt động</span>
            <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </ScrollReveal>

      {/* Asymmetric Editorial Grid */}
      <div className="mt-8">
        {featuredItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {leadItem && (
              <div className="lg:col-span-7">
                <ScrollReveal direction="up" distance={20} delay={0.08} duration={0.6} className="h-full">
                  <ActivityCard item={leadItem} variant="lead" />
                </ScrollReveal>
              </div>
            )}

            {supportingItems.length > 0 && (
              <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                {supportingItems.map((item, idx) => (
                  <ScrollReveal
                    key={item.id}
                    direction="up"
                    distance={18}
                    delay={0.12 + idx * 0.08}
                    duration={0.55}
                  >
                    <ActivityCard item={item} variant="compact" />
                  </ScrollReveal>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center space-y-2">
            <Calendar className="h-7 w-7 text-[#0284C7] mx-auto" />
            <h3 className="text-sm font-bold text-[#0F172A]">Chưa có hoạt động nổi bật</h3>
            <p className="text-xs text-slate-500">Lịch sự kiện và workshop mới sẽ được cập nhật sớm.</p>
          </div>
        )}
      </div>
    </section>
  );
};
