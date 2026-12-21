// BK-IC Digital Hub — Official Companion Project Platform
// Dedicated Incubator & Project Support for DUT Student Innovators & Research Teams
import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { PartnershipHero } from '../components/partnership/PartnershipHero';
import { PartnershipCapabilities } from '../components/partnership/PartnershipCapabilities';
import { WhyPartnerSection } from '../components/partnership/WhyPartnerSection';
import { PartnershipOpportunities } from '../components/partnership/PartnershipOpportunities';
import { PartnershipStories } from '../components/partnership/PartnershipStories';
import { PartnershipPartners } from '../components/partnership/PartnershipPartners';
import { PartnershipProcess } from '../components/partnership/PartnershipProcess';
import { PartnershipFAQ } from '../components/partnership/PartnershipFAQ';
import { PartnershipRequestForm } from '../components/partnership/PartnershipRequestForm';
import { PartnershipContact } from '../components/partnership/PartnershipContact';

const PARTNERSHIP_ANCHORS = [
  { id: 'benefits', label: 'Quyền lợi' },
  { id: 'criteria', label: 'Hình thức & Tiêu chí' },
  { id: 'track-record', label: 'Kết quả thực tế' },
  { id: 'process', label: 'Quy trình' },
  { id: 'faq', label: 'Hỏi đáp' },
  { id: 'request-form', label: 'Gửi đề xuất' }
];

export const PartnershipPage: React.FC = () => {
  const location = useLocation();
  const [activeId, setActiveId] = useState(PARTNERSHIP_ANCHORS[0].id);
  const railRef = useRef<HTMLDivElement>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 120;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  // Scroll-spy: highlight the section currently crossing the upper part of the viewport
  useEffect(() => {
    const sections = PARTNERSHIP_ANCHORS.map((item) => document.getElementById(item.id)).filter(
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

  // Handle URL hashes on mount or hash change
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      setTimeout(() => {
        scrollToSection(targetId);
      }, 100);
    }
  }, [location.hash]);

  // Smooth scroll helpers
  const scrollToForm = () => scrollToSection('request-form');
  const scrollToCriteria = () => scrollToSection('criteria');

  return (
    <div className="min-h-screen bg-transparent text-[#334155] selection:bg-[#E0F2FE] selection:text-[#075985] overflow-x-clip">
      {/* SECTION 1: HERO */}
      <PartnershipHero
        onRequestClick={scrollToForm}
        onExploreClick={scrollToCriteria}
      />

      {/* STICKY QUICK-JUMP SECTION RAIL (Matching AboutPage & ActivityNavigation) */}
      <div
        style={{ top: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
        className="sticky top-16 z-30 w-full bg-white/95 backdrop-blur-md border-b border-[#BAE6FD]/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={railRef}
            className="relative flex items-center lg:justify-center gap-1 overflow-x-auto py-2.5 no-scrollbar"
          >
            {PARTNERSHIP_ANCHORS.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-anchor={item.id}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => scrollToSection(item.id)}
                  className={`relative px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-sm sm:text-base font-semibold transition-colors duration-200 whitespace-nowrap cursor-pointer shrink-0 ${isActive
                      ? 'bg-[#E0F2FE] text-[#075985]'
                      : 'text-[#475569] hover:text-[#0284C7] hover:bg-[#F0F8FF]'
                    }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 -bottom-[10px] h-[3px] rounded-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all duration-300 ${isActive ? 'w-8 opacity-100' : 'w-0 opacity-0'
                      }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 2: 5 COMPANION VALUES & BENEFITS */}
      <WhyPartnerSection />

      {/* SECTION 4: STUDENT CAPABILITY DEVELOPMENT (Hard & Soft Skills) */}
      <PartnershipCapabilities />

      {/* SECTION 5: INTAKE CRITERIA & 5 TECH FOCUS FIELDS */}
      <PartnershipOpportunities onRequestClick={scrollToForm} />

      {/* SECTION 6: REAL TRACK RECORD (BK SHARK 2026 & TOP 7 PROJECTS) */}
      <PartnershipStories />

      {/* SECTION 7: INCUBATOR INTAKE STATUS & OPEN CALL */}
      <PartnershipPartners onRequestClick={scrollToForm} />

      {/* SECTION 8: 4-STEP INCUBATION ROADMAP */}
      <PartnershipProcess />

      {/* SECTION 9: FAQS FOR STUDENT FOUNDERS */}
      <PartnershipFAQ />

      {/* SECTION 10: DEDICATED PROJECT APPLICATION FORM */}
      <PartnershipRequestForm />

      {/* SECTION 11: OFFICIAL CONTACT INFORMATION */}
      <PartnershipContact onRequestClick={scrollToForm} />
    </div>
  );
};

export default PartnershipPage;
