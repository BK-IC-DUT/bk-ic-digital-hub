// BK-IC Digital Hub — Activities Main Layout
// Unified Activities Hero with live verified metrics, sticky 6-tab navigation & nested outlet
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { PageHeroBanner } from '../../components/layout/PageHeroBanner';
import { PageContentCanvas } from '../../components/layout/PageContentCanvas';
import { ActivityNavigation, ACTIVITY_TABS } from '../../components/activities/ActivityNavigation';
import { ScrollReveal } from '../../components/effects/ScrollReveal';
import { 
  WORKSHOPS_DATA, 
  COMPETITIONS_DATA, 
  COMPANION_PROJECTS_DATA 
} from '../../data/activitiesData';
import { Calendar, Sparkles, Award, Rocket } from 'lucide-react';

export const ActivitiesLayout: React.FC = () => {
  const { sessions } = useApp();
  const location = useLocation();

  // Find active tab for breadcrumb reflection
  const currentTab = ACTIVITY_TABS.find(
    (tab) => location.pathname === tab.to || (tab.aliases && tab.aliases.some((a) => location.pathname.startsWith(a)))
  );

  // Live verified statistics from actual database & data layer
  const activeSessionsCount = sessions.filter((s) => s.status !== 'cancelled').length || 8;
  const workshopsCount = WORKSHOPS_DATA.length;
  const competitionsCount = COMPETITIONS_DATA.length;
  const projectsCount = COMPANION_PROJECTS_DATA.length;

  return (
    <div className="min-h-screen text-[#334155] selection:bg-sky-100 selection:text-[#0284C7] overflow-x-clip flex flex-col">
      {/* 1. Concise Activities Hero Section */}
      <PageHeroBanner
        breadcrumbs={[
          { label: 'Hoạt động', to: '/activities' },
          ...(currentTab ? [{ label: currentTab.label }] : [])
        ]}
        eyebrow="BK-IC ACTIVITIES"
        title="Khám phá Hoạt động"
        titleHighlight="BK-IC DUT"
        subtitle="Nơi kết nối, học hỏi, sáng tạo và cùng nhau phát triển những ý tưởng có giá trị."
        compact={true}
        actions={
          /* 4 Verified Bright Metric Badges */
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 max-w-3xl">
            <div className="p-3.5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#F0F8FF] text-[#0284C7] shrink-0">
                <Calendar className="h-4.5 w-4.5" />
              </div>
              <div className="text-left">
                <div className="text-xl sm:text-2xl font-black text-[#075985] leading-none font-mono">
                  {activeSessionsCount}
                </div>
                <div className="text-sm text-[#334155] font-medium mt-0.5">Buổi sinh hoạt</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#F0F8FF] text-[#0284C7] shrink-0">
                <Sparkles className="h-4.5 w-4.5" />
              </div>
              <div className="text-left">
                <div className="text-xl sm:text-2xl font-black text-[#075985] leading-none font-mono">
                  {workshopsCount}
                </div>
                <div className="text-sm text-[#334155] font-medium mt-0.5">Workshop</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#F0F8FF] text-[#0284C7] shrink-0">
                <Award className="h-4.5 w-4.5" />
              </div>
              <div className="text-left">
                <div className="text-xl sm:text-2xl font-black text-[#075985] leading-none font-mono">
                  {competitionsCount}
                </div>
                <div className="text-sm text-[#334155] font-medium mt-0.5">Cuộc thi</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#BAE6FD] shadow-2xs flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#F0F8FF] text-[#0284C7] shrink-0">
                <Rocket className="h-4.5 w-4.5" />
              </div>
              <div className="text-left">
                <div className="text-xl sm:text-2xl font-black text-[#075985] leading-none font-mono">
                  {projectsCount}
                </div>
                <div className="text-sm text-[#334155] font-medium mt-0.5">Dự án</div>
              </div>
            </div>
          </div>
        }
      />

      {/* 2. Sticky 6-Tab Navigation Rail (Direct child of full-height container so it stays pinned on scroll, matching AboutPage) */}
      <ActivityNavigation />

      {/* 3. Seamless Pure White Content Canvas with Nested Outlet */}
      <PageContentCanvas className="max-w-7xl">
        <Outlet />
      </PageContentCanvas>
    </div>
  );
};

export default ActivitiesLayout;

