// BK-IC Digital Hub — Antigravity-Inspired Homepage
// Centered Monumental Hero + Interactive Particle Field + Scroll-Driven Expanding Visual Stage
import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { HubOverviewSection } from '../components/home/HubOverviewSection';
import { NewsSection } from '../components/home/NewsSection';
import { CompetitionSection } from '../components/home/CompetitionSection';
import { FeaturedActivitiesSection } from '../components/home/FeaturedActivitiesSection';
import { PartnersSection } from '../components/home/PartnersSection';
import { GlowingLightTrails } from '../components/effects/GlowingLightTrails';
import { TechGridParticles } from '../components/effects/TechGridParticles';
import { HeroToNewsTransition } from '../components/effects/HeroToNewsTransition';

const HERO_SCENES = [
  {
    id: 'launch',
    label: 'Lễ ra mắt BK-IC',
    caption: 'Không gian Khởi nghiệp & Đổi mới Sáng tạo Trường ĐH Bách khoa – ĐHĐN',
    image: '/images/bkic/bkic_launch.jpg',
    to: '/about'
  },
  {
    id: 'bkshark',
    label: 'BK SHARK 2026',
    caption: '35 Đội thi • 138 Sinh viên • 04 Buổi tập huấn thực chiến',
    image: '/images/bkic/bkshark_auditorium.jpg',
    to: '/activities/bk-shark'
  },
  {
    id: 'gen1',
    label: 'Cộng đồng GEN 1',
    caption: '30 Thành viên sáng lập thuộc 03 Ban chuyên trách (BCN, BĐH, BTV)',
    image: '/images/bkic/bkic_team_gen1.jpg',
    to: '/about#album'
  }
];

export const HomePage: React.FC = () => {
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  // Antigravity-inspired scroll-linked expansion on the showcase stage
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'center center']
  });
  const stageScale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.5], [0.85, 1]);

  const currentScene = HERO_SCENES[activeSceneIdx];

  return (
    <div className="min-h-screen bg-transparent text-[#334155] selection:bg-[#E0F2FE] selection:text-[#075985] overflow-x-clip">
      {/* ========================================================================= */}
      {/* 1. ANTIGRAVITY-INSPIRED CENTERED HERO (Global Particle Canvas Behind)     */}
      {/* ========================================================================= */}
      <section
        id="hero"
        className="relative bg-gradient-to-b from-transparent via-transparent to-[#F0F8FF]/45 pt-14 sm:pt-22 lg:pt-28 pb-10 sm:pb-16 overflow-hidden"
      >
        {/* Soft Ambient Luminous Halo */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[780px] h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.14)_0%,rgba(224,242,254,0.08)_50%,transparent_75%)] pointer-events-none z-0" />

        {/* Centered Editorial Copy */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#BAE6FD] shadow-2xs"
          >
            <img
              src="/images/bkic/bkic_logo.jpg"
              alt="BK-IC"
              className="h-5 w-5 rounded-full object-contain"
            />
            <span className="text-xs sm:text-sm font-semibold text-[#075985]">
              Bách Khoa Innovation Club • DUT
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="text-5xl sm:text-7xl lg:text-[82px] font-black tracking-[-0.04em] leading-[1.03] text-[#0F172A]"
          >
            Khơi nguồn ý tưởng.
            <span className="block bg-gradient-to-r from-[#075985] via-[#0284C7] to-[#38BDF8] bg-clip-text text-transparent pb-1">
              Kiến tạo tương lai.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="text-lg sm:text-xl text-[#334155] font-normal leading-relaxed max-w-2xl mx-auto"
          >
            Hệ sinh thái đổi mới sáng tạo và khởi nghiệp sinh viên Trường Đại học Bách khoa – Đại học Đà Nẵng.
          </motion.p>

          {/* Iconic Antigravity Pill CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center justify-center gap-3.5 pt-2"
          >
            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0F172A] hover:bg-[#0284C7] text-white text-sm sm:text-base font-semibold shadow-lg shadow-slate-900/10 transition-all duration-250 group"
            >
              <span>Tìm hiểu BK-IC</span>
              <ArrowRight className="h-4.5 w-4.5 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              to="/activities/tuyen-thanh-vien"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 hover:border-[#0284C7] text-[#0F172A] hover:text-[#0284C7] text-sm sm:text-base font-semibold transition-all duration-250 group"
            >
              <span>Tham gia cùng chúng tôi</span>
              <ArrowUpRight className="h-4.5 w-4.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </motion.div>
        </div>

        {/* ===================================================================== */}
        {/* SCROLL-DRIVEN EXPANDING VISUAL SHOWCASE STAGE                         */}
        {/* ===================================================================== */}
        <div ref={stageRef} className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-14 sm:mt-18">
          <motion.div
            style={{ scale: stageScale, opacity: stageOpacity }}
            className="rounded-[28px] sm:rounded-[36px] bg-white p-2 sm:p-3 border border-[#BAE6FD]/80 shadow-2xl shadow-sky-900/10"
          >
            <div className="relative aspect-[16/9] sm:aspect-[21/10] w-full rounded-[22px] sm:rounded-[28px] overflow-hidden bg-[#F0F8FF]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentScene.id}
                  src={currentScene.image}
                  alt={currentScene.label}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>

              <div className="absolute inset-0 bg-gradient-to-t from-[#075985]/80 via-transparent to-transparent pointer-events-none" />

              {/* Bottom Caption & Scene Switcher Pills */}
              <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-7 right-4 sm:right-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <Link to={currentScene.to} className="group text-white max-w-xl">
                  <div className="text-lg sm:text-2xl font-black leading-snug group-hover:text-[#BAE6FD] transition">
                    {currentScene.label}
                  </div>
                  <div className="text-xs sm:text-sm text-sky-100/95 mt-0.5">
                    {currentScene.caption}
                  </div>
                </Link>

                <div className="flex flex-wrap items-center gap-1.5 bg-white/15 backdrop-blur-md p-1.5 rounded-full border border-white/25 w-fit">
                  {HERO_SCENES.map((scene, idx) => (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setActiveSceneIdx(idx)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                        idx === activeSceneIdx
                          ? 'bg-white text-[#075985] shadow-xs'
                          : 'text-white/90 hover:bg-white/15'
                      }`}
                    >
                      {scene.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Clean Verified Metrics Row */}
          <div className="mt-10 grid grid-cols-3 gap-6 max-w-2xl mx-auto text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-black text-[#0F172A] font-mono">30</div>
              <div className="text-xs sm:text-sm text-slate-500 mt-1">Thành viên GEN 1</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-[#0284C7] font-mono">35</div>
              <div className="text-xs sm:text-sm text-slate-500 mt-1">Đội thi BK SHARK</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-black text-[#075985] font-mono">05</div>
              <div className="text-xs sm:text-sm text-slate-500 mt-1">Lĩnh vực trọng tâm</div>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Luminous Transition */}
      <HeroToNewsTransition />

      {/* ========================================================================= */}
      {/* 2. MAIN NARRATIVE SECTIONS (Translucent Canvas So Particles Stay Visible) */}
      {/* ========================================================================= */}
      <div
        className="relative bg-white -mt-1"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.25)' }}
      >
        <TechGridParticles density="subtle" showGrid={true} showParticles={false} />
        <GlowingLightTrails variant="ambient-trails" opacity={0.1} />

        <div className="relative z-10">
          {/* 1. STICKY-SCROLL NARRATIVE SHOWCASE: 4 FOCUS DOMAINS */}
          <HubOverviewSection />

          {/* 2. KINETIC EDITORIAL GALLERY: FEATURED ACTIVITIES */}
          <FeaturedActivitiesSection />

          {/* 3. CLEAN SHOWCASE CAROUSEL: COMPETITIONS */}
          <div className="bg-gradient-to-b from-[#F0F8FF]/45 via-[#F0F8FF]/25 to-transparent">
            <CompetitionSection />
          </div>

          {/* 4. DEEPMIND / ANTIGRAVITY TYPOGRAPHIC NEWS FEED */}
          <NewsSection />

          {/* 5. PARTNERS & DUAL-AUDIENCE HORIZON */}
          <PartnersSection />
        </div>
      </div>
    </div>
  );
};
