// BK-IC About Page — 1Hub-Inspired Institutional Dossier
// Sections: Intro, Milestone Timeline, Vision & Mission, 5 Focus Fields, Core Values, GEN 1 Member Archive
import React, { useEffect } from 'react';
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
  { id: 'intro', num: '01', label: 'Giới thiệu' },
  { id: 'story', num: '02', label: 'Hành trình' },
  { id: 'vision-mission', num: '03', label: 'Tầm nhìn & Sứ mệnh' },
  { id: 'fields', num: '04', label: 'Lĩnh vực' },
  { id: 'why-join', num: '05', label: 'Giá trị cốt lõi' },
  { id: 'album', num: '06', label: 'Thành viên GEN 1' }
];

export const AboutPage: React.FC = () => {
  const location = useLocation();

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
      />

      {/* 2. Quick-Jump Section Rail */}
      <div
        style={{ top: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
        className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-[#BAE6FD]/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 no-scrollbar">
            {ABOUT_ANCHORS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-[#334155] hover:text-[#0284C7] hover:bg-[#F0F8FF] transition whitespace-nowrap cursor-pointer shrink-0"
              >
                <span className="font-mono text-xs font-bold text-[#0284C7]">{item.num}</span>
                <span>{item.label}</span>
              </button>
            ))}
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
