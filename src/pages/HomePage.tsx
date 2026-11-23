// BK-IC Digital Hub — Public Homepage (1Hub-Inspired Innovation & Entrepreneurship Hub)
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CalendarClock } from 'lucide-react';
import { HubOverviewSection } from '../components/home/HubOverviewSection';
import { NewsSection } from '../components/home/NewsSection';
import { CompetitionSection } from '../components/home/CompetitionSection';
import { FeaturedActivitiesSection } from '../components/home/FeaturedActivitiesSection';
import { PartnersSection } from '../components/home/PartnersSection';
import { GlowingLightTrails } from '../components/effects/GlowingLightTrails';
import { TechGridParticles } from '../components/effects/TechGridParticles';
import { ScrollReveal } from '../components/effects/ScrollReveal';
import { HeroToNewsTransition } from '../components/effects/HeroToNewsTransition';

const VERIFIED_HERO_METRICS = [
  { value: '30', label: 'Thành viên GEN 1' },
  { value: '35', label: 'Đội thi BK SHARK' },
  { value: '05', label: 'Lĩnh vực trọng tâm' },
  { value: '03', label: 'Ban chuyên trách' }
];

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen text-[#334155] selection:bg-[#E0F2FE] selection:text-[#075985] overflow-x-clip">
      {/* ========================================================================= */}
      {/* 1. INNOVATION HUB HERO SECTION (Split Editorial + Visual Bento Showcase)  */}
      {/* ========================================================================= */}
      <section
        id="hero"
        className="relative bg-gradient-to-b from-[#050C1F] via-[#071936] to-[#070D22] text-white pt-14 sm:pt-20 pb-8 sm:pb-12 overflow-hidden"
      >
        {/* Masked Architectural Grid & Restrained Light Layer */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 45%, rgba(0,0,0,0.25) 78%, rgba(0,0,0,0) 100%)',
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 45%, rgba(0,0,0,0.25) 78%, rgba(0,0,0,0) 100%)'
          }}
        >
          <TechGridParticles density="subtle" showParticles={false} />
          <div className="absolute top-0 left-1/3 w-[900px] h-[460px] bg-[radial-gradient(ellipse_at_top,rgba(2,132,199,0.32)_0%,rgba(56,189,248,0.10)_45%,transparent_75%)] pointer-events-none" />
          <div className="absolute top-1/2 -translate-y-1/2 inset-x-0 pointer-events-none z-10 opacity-40">
            <GlowingLightTrails variant="hero-flow" />
          </div>
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* LEFT COLUMN: Crisp Editorial Messaging, CTAs & Verified Metrics (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <ScrollReveal direction="down" distance={14} duration={0.55}>
                <div className="inline-flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/10 border border-white/15 text-[11px] font-mono font-bold tracking-[0.12em] text-[#BAE6FD] uppercase">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                    <span>BACHKHOA INNOVATION &amp; ENTREPRENEURSHIP CLUB</span>
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                    DUT • EST. 2026
                  </span>
                </div>
              </ScrollReveal>

              <ScrollReveal direction="up" distance={22} delay={0.08} duration={0.65}>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-[66px] font-black tracking-[-0.03em] leading-[1.06] text-white">
                  Kiến tạo Đổi mới,{' '}
                  <span className="text-[#38BDF8] block sm:inline">
                    Lan tỏa Công nghệ.
                  </span>
                </h1>
              </ScrollReveal>

              <ScrollReveal direction="up" distance={16} delay={0.16} duration={0.6}>
                <p className="text-sm sm:text-lg text-slate-300 font-normal leading-relaxed max-w-xl">
                  Hệ sinh thái kết nối sinh viên Đại học Bách khoa – ĐHĐN với cố vấn chuyên môn, dự án nghiên cứu ứng dụng và mạng lưới khởi nghiệp đổi mới sáng tạo.
                </p>
              </ScrollReveal>

              {/* Clear Dual CTAs */}
              <ScrollReveal direction="up" distance={14} delay={0.22} duration={0.55}>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    to="/activities"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#075985] text-xs sm:text-sm font-bold hover:bg-[#38BDF8] hover:text-[#050C1F] transition-all duration-200 shadow-lg shadow-black/20 group"
                  >
                    <span>Khám phá chương trình</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    to="/partnership"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/[0.06] border border-white/20 text-white text-xs sm:text-sm font-semibold hover:border-[#38BDF8] hover:bg-white/10 transition-all duration-200 group"
                  >
                    <span>Hợp tác &amp; Doanh nghiệp</span>
                    <ArrowUpRight className="h-4 w-4 text-[#38BDF8] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </Link>
                </div>
              </ScrollReveal>

              {/* Verified Metrics Rail */}
              <ScrollReveal direction="up" distance={14} delay={0.28} duration={0.55}>
                <div className="pt-6 mt-2 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
                  {VERIFIED_HERO_METRICS.map((metric) => (
                    <div key={metric.label} className="space-y-0.5">
                      <div className="text-2xl sm:text-3xl font-black font-mono text-white tracking-tight">
                        {metric.value}
                      </div>
                      <div className="text-[11px] font-medium text-slate-400">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            </div>

            {/* RIGHT COLUMN: Visual Bento Mosaic with Real BK-IC Activity Photography (5 cols) */}
            <div className="lg:col-span-5">
              <ScrollReveal direction="up" distance={24} delay={0.18} duration={0.7}>
                <div className="grid grid-cols-2 gap-3">
                  {/* Top Featured Photo */}
                  <Link
                    to="/about"
                    className="col-span-2 group relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/15 bg-slate-900 block"
                  >
                    <img
                      src="/images/bkic/bkic_launch.jpg"
                      alt="Lễ ra mắt Câu lạc bộ Khởi nghiệp và Đổi mới Sáng tạo BK-IC"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050C1F]/90 via-[#050C1F]/25 to-transparent" />
                    <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#050C1F]/75 backdrop-blur-md border border-white/15 text-[10px] font-mono font-bold text-[#38BDF8] uppercase">
                      <CalendarClock className="h-3 w-3" />
                      <span>SINH HOẠT THỨ 3 • 17:30</span>
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#BAE6FD] block">
                          ĐOÀN TN – HỘI SV ĐH BÁCH KHOA
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-white leading-snug">
                          Ra mắt Hệ sinh thái Khởi nghiệp BK-IC
                        </span>
                      </div>
                      <span className="h-7 w-7 rounded-lg bg-white/15 flex items-center justify-center text-white group-hover:bg-[#38BDF8] group-hover:text-[#050C1F] transition shrink-0">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>

                  {/* Bottom Left Photo: BK SHARK */}
                  <Link
                    to="/activities/bk-shark"
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-slate-900 block"
                  >
                    <img
                      src="/images/bkic/bkshark_auditorium.jpg"
                      alt="Cuộc thi Khởi nghiệp Sinh viên BK SHARK 2026"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050C1F]/90 via-[#050C1F]/20 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3">
                      <span className="text-[10px] font-mono text-[#38BDF8] font-bold block">BK SHARK 2026</span>
                      <span className="text-xs font-bold text-white line-clamp-1">35 Đội thi • 138 SV</span>
                    </div>
                  </Link>

                  {/* Bottom Right Photo: GEN 1 Team */}
                  <Link
                    to="/about#album"
                    className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/15 bg-slate-900 block"
                  >
                    <img
                      src="/images/bkic/bkic_team_gen1.jpg"
                      alt="Tập thể thành viên BK-IC GEN 1"
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050C1F]/90 via-[#050C1F]/20 to-transparent" />
                    <div className="absolute bottom-2.5 left-3 right-3">
                      <span className="text-[10px] font-mono text-[#38BDF8] font-bold block">GEN 1 ROSTER</span>
                      <span className="text-xs font-bold text-white line-clamp-1">Tập thể 30 Thành viên</span>
                    </div>
                  </Link>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Seamless Vertical Gradient Transition (Cosmic Navy -> Pure White) */}
      <HeroToNewsTransition />

      {/* ========================================================================= */}
      {/* 2. MAIN INNOVATION HUB CONTENT SECTIONS (Pure White Architectural Canvas) */}
      {/* ========================================================================= */}
      <div className="relative bg-white -mt-1">
        <TechGridParticles density="subtle" showGrid={true} showParticles={false} />
        <GlowingLightTrails variant="ambient-trails" opacity={0.18} />

        <div className="relative z-10">
          {/* 01. TỔNG QUAN HỆ SINH THÁI & 5 LĨNH VỰC HOẠT ĐỘNG */}
          <HubOverviewSection />

          {/* 02. CHƯƠNG TRÌNH & HOẠT ĐỘNG NỔI BẬT */}
          <div className="border-t border-slate-200/80 bg-[#F0F8FF]/35">
            <FeaturedActivitiesSection />
          </div>

          {/* 03. CUỘC THI SÁNG TẠO & KHỞI NGHIỆP */}
          <div className="border-t border-slate-200/80 bg-white">
            <CompetitionSection />
          </div>

          {/* 04. BẢN TIN & THÔNG BÁO MỚI NHẤT */}
          <div className="border-t border-slate-200/80 bg-[#F0F8FF]/35">
            <NewsSection />
          </div>

          {/* 05. ĐỐI TÁC, HỆ SINH THÁI & KẾT NỐI */}
          <div className="border-t border-slate-200/80 bg-white">
            <PartnersSection />
          </div>
        </div>
      </div>
    </div>
  );
};
