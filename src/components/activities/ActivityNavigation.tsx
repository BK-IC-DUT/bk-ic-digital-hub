// BK-IC Sticky Activity Navigation Component
// 6-Tab sticky navigation with smooth motion indicator & mobile horizontal scroll
import React, { useRef, useEffect, useCallback } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';

export interface ActivityTabItem {
  id: string;
  label: string;
  to: string;
  aliases?: string[];
}

export const ACTIVITY_TABS: ActivityTabItem[] = [
  {
    id: 'sinh-hoat',
    label: 'Sinh hoạt nội bộ',
    to: '/activities/sinh-hoat',
    aliases: ['/activities/internal']
  },
  {
    id: 'workshop',
    label: 'Workshop',
    to: '/activities/workshop',
    aliases: ['/activities/workshops']
  },
  {
    id: 'cuoc-thi',
    label: 'Cuộc thi sáng tạo',
    to: '/activities/cuoc-thi',
    aliases: ['/activities/competitions']
  },
  {
    id: 'du-an',
    label: 'Dự án đồng hành',
    to: '/activities/du-an',
    aliases: ['/activities/companion-projects']
  },
  {
    id: 'bk-shark',
    label: 'BK Shark',
    to: '/activities/bk-shark',
    aliases: []
  },
  {
    id: 'tuyen-thanh-vien',
    label: 'Tuyển thành viên',
    to: '/activities/tuyen-thanh-vien',
    aliases: ['/activities/recruitment']
  }
];

export const ActivityNavigation: React.FC = () => {
  const location = useLocation();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const activeTabRef = useRef<HTMLAnchorElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isFirstRenderRef = useRef(true);

  // Bring the page back to the start of the tab content (tab bar pinned under the navbar)
  const scrollToContentStart = useCallback(() => {
    const sentinel = sentinelRef.current;
    const rail = railRef.current;
    if (!sentinel || !rail) return;
    const stickyTop = parseFloat(window.getComputedStyle(rail).top) || 0;
    const target = sentinel.getBoundingClientRect().top + window.scrollY - stickyTop;
    if (window.scrollY > target) {
      window.scrollTo({ top: target, left: 0, behavior: 'smooth' });
    }
  }, []);

  // Switching tabs (from this bar or the navbar dropdown) restarts reading from the top of the new tab
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    scrollToContentStart();
  }, [location.pathname, scrollToContentStart]);

  // Auto-scroll active tab into horizontal view on mobile without triggering vertical page scroll
  useEffect(() => {
    if (activeTabRef.current && navContainerRef.current) {
      const container = navContainerRef.current;
      const element = activeTabRef.current;
      const elementRect = element.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      if (elementRect.left < containerRect.left || elementRect.right > containerRect.right) {
        const scrollOffset =
          element.offsetLeft - container.clientWidth / 2 + element.clientWidth / 2;
        container.scrollTo({ left: Math.max(0, scrollOffset), behavior: 'smooth' });
      }
    }
  }, [location.pathname]);

  const isTabActive = (tab: ActivityTabItem) => {
    if (location.pathname === tab.to) return true;
    if (tab.aliases && tab.aliases.some((alias) => location.pathname.startsWith(alias))) return true;
    return false;
  };

  return (
    <>
      {/* Marks where the tab bar sits before it becomes sticky */}
      <div ref={sentinelRef} aria-hidden="true" />
    <div
      ref={railRef}
      data-tab-rail
      style={{ top: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
      className="sticky top-16 z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#BAE6FD]/80"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          ref={navContainerRef}
          className="relative flex items-center lg:justify-center gap-1 overflow-x-auto no-scrollbar scroll-smooth py-2.5"
        >
          {ACTIVITY_TABS.map((tab) => {
            const active = isTabActive(tab);

            return (
              <NavLink
                key={tab.id}
                ref={active ? activeTabRef : undefined}
                to={tab.to}
                preventScrollReset={true}
                onClick={scrollToContentStart}
                className={`relative flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-sm sm:text-base font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#075985]'
                    : 'text-[#475569] hover:text-[#0284C7] hover:bg-[#F0F8FF]'
                }`}
              >
                {/* Motion Sliding Pill Indicator */}
                {active && (
                  <motion.div
                    layoutId="activeActivityTab"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                    className="absolute inset-0 rounded-full bg-[#E0F2FE] -z-10"
                  />
                )}

                <span>{tab.label}</span>
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 -translate-x-1/2 -bottom-[10px] h-[3px] rounded-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all duration-300 ${
                    active ? 'w-8 opacity-100' : 'w-0 opacity-0'
                  }`}
                />
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
    </>
  );
};

