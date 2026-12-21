// BK-IC Digital Hub — Antigravity-Inspired Minimalist Pure-White & Ice-Blue Footer
// Clean airy links + iconic colossal subtle watermark wordmark at bottom
import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      className="relative overflow-hidden bg-gradient-to-b from-white/55 via-[#F8FCFF]/65 to-[#F0F8FF]/75 text-[#334155] border-t border-slate-200/80"
    >
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:pt-16 sm:pb-10 sm:px-6 lg:px-8 relative z-10">
        {/* Top Clean Responsive Row: Brand full-width on mobile, 2 link columns side-by-side */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-x-6 gap-y-8 sm:gap-10 pb-10 sm:pb-14">
          {/* Col 1: Brand & Verified Contact */}
          <div className="col-span-2 md:col-span-5 space-y-4 sm:space-y-5">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-white p-0.5">
                <img
                  src="/images/bkic/bkic_logo.jpg"
                  alt="BK-IC Official Logo"
                  className="h-full w-full object-contain rounded-lg"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-[#0F172A]">
                  BK<span className="text-[#0284C7]">-</span>IC
                </span>
                <span className="text-xs sm:text-sm font-mono font-semibold text-[#075985] bg-[#E0F2FE] px-2 py-0.5 rounded-full">
                  DUT
                </span>
              </div>
            </div>

            <p className="text-sm sm:text-[17px] text-[#334155]/90 leading-relaxed max-w-sm">
              Câu lạc bộ Khởi nghiệp và Đổi mới Sáng tạo – Trường Đại học Bách khoa, Đại học Đà Nẵng.
            </p>

            <div className="space-y-1.5 sm:space-y-2 text-sm sm:text-base text-[#334155]">
              <div className="flex items-start gap-2.5">
                <span>54 Nguyễn Lương Bằng, Liên Chiểu, Đà Nẵng</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <a href="mailto:bkic.dut@gmail.com" className="hover:text-[#0284C7] font-medium transition">
                  bkic.dut@gmail.com
                </a>
                <span className="font-mono font-medium text-slate-600">0913.423.377</span>
              </div>
            </div>
          </div>

          {/* Col 2: Khám phá */}
          <div className="col-span-1 md:col-span-3 space-y-3 sm:space-y-4">
            <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
              Khám phá
            </div>
            <ul className="space-y-2.5 sm:space-y-3 text-sm sm:text-[17px] font-medium text-[#0F172A]">
              <li><Link to="/about" className="hover:text-[#0284C7] transition">Về BK-IC</Link></li>
              <li><Link to="/activities" className="hover:text-[#0284C7] transition">Hoạt động</Link></li>
              <li><Link to="/news" className="hover:text-[#0284C7] transition">Tin tức</Link></li>
              <li><Link to="/partnership" className="hover:text-[#0284C7] transition">Hợp tác</Link></li>
              <li><Link to="/activities/tuyen-thanh-vien" className="hover:text-[#0284C7] transition">Tham gia</Link></li>
            </ul>
          </div>

          {/* Col 3: Kết nối */}
          <div className="col-span-1 md:col-span-4 space-y-3 sm:space-y-4">
            <div className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-slate-400">
              Kết nối
            </div>
            <ul className="space-y-2.5 sm:space-y-3 text-sm sm:text-[17px] font-medium text-[#0F172A]">
              <li>
                <a
                  href="https://www.facebook.com/dut.bkic"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#0284C7] transition group"
                >
                  <span>Facebook Fanpage</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.tiktok.com/@clb.bkic?is_from_webapp=1&sender_device=pc"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#0284C7] transition group"
                >
                  <span>TikTok @clb.bkic</span>
                </a>
              </li>
              <li>
                <a
                  href="https://dut.udn.vn/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#0284C7] transition group"
                >
                  <span>ĐH Bách khoa – ĐHĐN</span>
                </a>
              </li>
              <li>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-[#0284C7] hover:text-[#075985] transition"
                >
                  <span>Cổng Thành viên</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Iconic Antigravity Colossal Watermark Wordmark */}
        <div
          aria-hidden="true"
          className="select-none pointer-events-none overflow-hidden py-2 border-t border-slate-200/70"
        >
          <div className="text-[15vw] sm:text-[13vw] lg:text-[148px] font-black tracking-[-0.05em] leading-[0.88] text-center bg-gradient-to-b from-[#075985]/14 via-[#0284C7]/10 to-transparent bg-clip-text text-transparent">
            BK-IC DUT
          </div>
        </div>

        {/* Minimal Legal Row */}
        <div className="pt-3 sm:pt-4 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-2 text-xs sm:text-base text-slate-400 text-center sm:text-left">
          <span>&copy; {new Date().getFullYear()} Bách Khoa Innovation Club.</span>
          <span>Đoàn Thanh niên – Hội Sinh viên Trường ĐH Bách khoa, ĐHĐN</span>
        </div>
      </div>
    </footer>
  );
};
