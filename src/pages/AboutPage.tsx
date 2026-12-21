// BK-IC About Page — 1Hub-Inspired Institutional Dossier
// Sections: Intro, Milestone Timeline, Vision & Mission, 5 Focus Fields, Core Values, GEN 1 Member Archive
import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PageHeroBanner } from '../components/layout/PageHeroBanner';
import { PageContentCanvas } from '../components/layout/PageContentCanvas';
import { AboutHeroSection } from '../components/about/AboutHeroSection';
import { AboutStorySection } from '../components/about/AboutStorySection';
import { AboutVisionMissionSection } from '../components/about/AboutVisionMissionSection';
import { AboutFieldsSection } from '../components/about/AboutFieldsSection';
import { AboutCoreValuesSection } from '../components/about/AboutCoreValuesSection';
import { AboutMemberAlbumSection } from '../components/about/AboutMemberAlbumSection';

const ABOUT_ANCHORS = [
  { id: 'intro', label: 'Giới thiệu' },
  { id: 'story', label: 'Hành trình' },
  { id: 'vision-mission', label: 'Tầm nhìn & Sứ mệnh' },
  { id: 'fields', label: 'Lĩnh vực' },
  { id: 'why-join', label: 'Giá trị cốt lõi' },
  { id: 'album', label: 'Thành viên' }
];

export const AboutPage: React.FC = () => {
  const location = useLocation();
  const [activeId, setActiveId] = useState(ABOUT_ANCHORS[0].id);
  const railRef = useRef<HTMLDivElement>(null);

  // Scroll-spy: highlight the section currently crossing the upper part of the viewport
  useEffect(() => {
    const sections = ABOUT_ANCHORS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        }
      },
      { rootMargin: '-30% 0px -65% 0px' }
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Keep the active pill visible inside the horizontally scrollable rail (mobile)
  useEffect(() => {
    const rail = railRef.current;
    const pill = rail?.querySelector<HTMLElement>(`[data-anchor="${activeId}"]`);
    if (!rail || !pill) return;
    rail.scrollTo({
      left: pill.offsetLeft - (rail.clientWidth - pill.offsetWidth) / 2,
      behavior: 'smooth'
    });
  }, [activeId]);

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [location.hash, location.pathname]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen text-[#334155] selection:bg-[#E0F2FE] selection:text-[#075985] overflow-x-clip">
      {/* 1. Institutional Hero Banner */}
      <PageHeroBanner
        breadcrumbs={[{ label: 'Về chúng tôi' }]}
        eyebrow="HỒ SƠ TỔ CHỨC • BK-IC DUT"
        title="Bách Khoa"
        titleHighlight="Innovation Club"
        subtitle="Hệ sinh thái khởi nghiệp và đổi mới sáng tạo sinh viên trực thuộc Đoàn Thanh niên – Hội Sinh viên Trường Đại học Bách khoa, Đại học Đà Nẵng."
        compact={true}
        large={true}
      />

      {/* 2. Quick-Jump Section Rail */}
      <div
        style={{ top: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
        className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-[#BAE6FD]/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={railRef}
            className="relative flex items-center lg:justify-center gap-1 overflow-x-auto py-2.5 no-scrollbar"
          >
            {ABOUT_ANCHORS.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-anchor={item.id}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => scrollToSection(item.id)}
                  className={`relative px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-sm sm:text-base font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#E0F2FE] text-[#075985]'
                      : 'text-[#475569] hover:text-[#0284C7] hover:bg-[#F0F8FF]'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 -bottom-[10px] h-[3px] rounded-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all duration-300 ${
                      isActive ? 'w-8 opacity-100' : 'w-0 opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Pure White Content Canvas */}
      <PageContentCanvas>
        <AboutHeroSection />
        <AboutStorySection />
        <AboutVisionMissionSection />
        <AboutFieldsSection />
        <AboutCoreValuesSection />
        <AboutMemberAlbumSection />
      </PageContentCanvas>
    </div>
  );
};

export default AboutPage;
