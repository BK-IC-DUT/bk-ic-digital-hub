// BK-IC Digital Hub — Antigravity-Inspired Homepage
// Centered Monumental Hero + Interactive Particle Field + Scroll-Driven Expanding Visual Stage
import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { HubOverviewSection } from '../components/home/HubOverviewSection';
import { NewsSection } from '../components/home/NewsSection';
import { CompetitionSection } from '../components/home/CompetitionSection';
import { FeaturedActivitiesSection } from '../components/home/FeaturedActivitiesSection';
import { PartnersSection } from '../components/home/PartnersSection';
import { HeroToNewsTransition } from '../components/effects/HeroToNewsTransition';
import { vn } from '../utils/vietnameseTypography';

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
    label: 'Cộng đồng BK-IC',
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
        className="relative bg-gradient-to-b from-transparent via-transparent to-[#F0F8FF]/45 pt-10 sm:pt-22 lg:pt-28 pb-8 sm:pb-16 overflow-hidden"
      >
        {/* Soft Ambient Luminous Halo */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[780px] h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.14)_0%,rgba(224,242,254,0.08)_50%,transparent_75%)] pointer-events-none z-0" />

        {/* Centered Editorial Copy */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 sm:space-y-7">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#BAE6FD] shadow-2xs"
          >
            <img
              src="/images/bkic/bkic_logo.jpg"
              alt="BK-IC"
              className="h-4 w-4 sm:h-5 sm:w-5 rounded-full object-contain"
            />
            <span className="text-xs sm:text-base font-semibold text-[#075985]">
              Bách Khoa Innovation Club • DUT
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(2.25rem,5.4vw,4.75rem)] font-black tracking-[-0.035em] leading-[1.08] sm:leading-[1.06] text-[#0F172A] text-balance"
          >
            <span className="block">{vn('Khơi nguồn ý tưởng.')}</span>
            <span className="block bg-gradient-to-r from-[#075985] via-[#0284C7] to-[#38BDF8] bg-clip-text text-transparent pb-1">
              {vn('Kiến tạo tương lai.')}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="text-base sm:text-xl text-[#334155] font-normal leading-relaxed max-w-2xl mx-auto text-pretty"
          >
            Hệ sinh thái đổi mới sáng tạo và khởi nghiệp sinh viên{' '}
            <span className="whitespace-nowrap">Trường ĐH Bách khoa</span> –{' '}
            <span className="whitespace-nowrap">Đại học Đà Nẵng.</span>
          </motion.p>

          {/* Iconic Antigravity Pill CTAs (Full-width clean stack on phones, inline on sm+) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-3.5 pt-1 sm:pt-2 max-w-sm sm:max-w-none mx-auto"
          >
            <Link
              to="/about"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-[#0F172A] hover:bg-[#0284C7] text-white text-base sm:text-lg font-semibold shadow-lg shadow-slate-900/10 transition-all duration-250 group"
            >
              <span>Tìm hiểu BK-IC</span>
            </Link>

            <Link
              to="/activities/tuyen-thanh-vien"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 hover:border-[#0284C7] text-[#0F172A] hover:text-[#0284C7] text-base sm:text-lg font-semibold transition-all duration-250 group"
            >
              <span>Tham gia cùng chúng tôi</span>
            </Link>
          </motion.div>
        </div>

        {/* ===================================================================== */}
        {/* SCROLL-DRIVEN EXPANDING VISUAL SHOWCASE STAGE                         */}
        {/* ===================================================================== */}
        <div ref={stageRef} className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-9 sm:mt-16">
          <motion.div
            style={{ scale: stageScale, opacity: stageOpacity }}
            className="rounded-3xl sm:rounded-[36px] bg-white p-1.5 sm:p-3 border border-[#BAE6FD]/80 shadow-xl sm:shadow-2xl shadow-sky-900/10"
          >
            <div className="relative aspect-[4/3] sm:aspect-[21/10] w-full rounded-[20px] sm:rounded-[28px] overflow-hidden bg-[#F0F8FF]">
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

              <div className="absolute inset-0 bg-gradient-to-t from-[#075985]/85 via-[#075985]/20 to-transparent pointer-events-none" />

              {/* Bottom Caption & Desktop Scene Switcher Pills */}
              <div className="absolute bottom-3.5 sm:bottom-6 left-4 sm:left-7 right-4 sm:right-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <Link to={currentScene.to} className="group text-white max-w-xl">
                  <div className="text-lg sm:text-3xl font-black leading-snug group-hover:text-[#BAE6FD] transition">
                    {currentScene.label}
                  </div>
                  <div className="text-xs sm:text-base text-sky-100/95 mt-0.5 line-clamp-2">
                    {currentScene.caption}
                  </div>
                </Link>

                <div className="hidden md:flex flex-wrap items-center gap-1.5 bg-white/15 backdrop-blur-md p-1.5 rounded-full border border-white/25 w-fit">
                  {HERO_SCENES.map((scene, idx) => (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => setActiveSceneIdx(idx)}
                      className={`px-3.5 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer ${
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

            {/* Mobile Clean Segmented Scene Switcher Below Photo (Keeps photo unobstructed on phones) */}
            <div className="md:hidden grid grid-cols-3 gap-1 mt-2 p-1 rounded-2xl bg-[#F0F8FF] border border-[#BAE6FD]/70">
              {HERO_SCENES.map((scene, idx) => (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => setActiveSceneIdx(idx)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-bold leading-tight transition cursor-pointer ${
                    idx === activeSceneIdx
                      ? 'bg-white text-[#075985] shadow-xs'
                      : 'text-slate-500 hover:text-[#075985]'
                  }`}
                >
                  {scene.label}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Clean Verified Metrics Row (Frosted compact tiles on mobile, airy open row on desktop) */}
          <div className="mt-6 sm:mt-10 grid grid-cols-3 gap-2.5 sm:gap-6 max-w-2xl mx-auto text-center">
            <div className="rounded-2xl sm:rounded-none bg-white/85 sm:bg-transparent border border-[#BAE6FD]/70 sm:border-0 py-3 px-2 sm:p-0 shadow-2xs sm:shadow-none">
              <div className="text-2xl sm:text-5xl font-black text-[#0F172A] font-mono">30</div>
              <div className="text-xs sm:text-base text-slate-500 mt-0.5 sm:mt-1 leading-tight">Thành viên</div>
            </div>
            <div className="rounded-2xl sm:rounded-none bg-white/85 sm:bg-transparent border border-[#BAE6FD]/70 sm:border-0 py-3 px-2 sm:p-0 shadow-2xs sm:shadow-none">
              <div className="text-2xl sm:text-5xl font-black text-[#0284C7] font-mono">35</div>
              <div className="text-xs sm:text-base text-slate-500 mt-0.5 sm:mt-1 leading-tight">Đội <span className="whitespace-nowrap">BK SHARK</span></div>
            </div>
            <div className="rounded-2xl sm:rounded-none bg-white/85 sm:bg-transparent border border-[#BAE6FD]/70 sm:border-0 py-3 px-2 sm:p-0 shadow-2xs sm:shadow-none">
              <div className="text-2xl sm:text-5xl font-black text-[#075985] font-mono">05</div>
              <div className="text-xs sm:text-base text-slate-500 mt-0.5 sm:mt-1 leading-tight">Lĩnh vực</div>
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
