// BK-IC Digital Hub — Activities Main Layout
// Unified Activities Hero, sticky 6-tab navigation & nested outlet
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { PageHeroBanner } from '../../components/layout/PageHeroBanner';
import { PageContentCanvas } from '../../components/layout/PageContentCanvas';
import { ActivityNavigation, ACTIVITY_TABS } from '../../components/activities/ActivityNavigation';

export const ActivitiesLayout: React.FC = () => {
  const location = useLocation();

  // Find active tab for breadcrumb reflection
  const currentTab = ACTIVITY_TABS.find(
    (tab) => location.pathname === tab.to || (tab.aliases && tab.aliases.some((a) => location.pathname.startsWith(a)))
  );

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
