// BK-IC Digital Hub — 1Hub-Inspired Structured Innovation Ecosystem Footer
import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShieldCheck, MapPin, Mail, Phone, ArrowUpRight } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      className="relative overflow-hidden bg-[#060C1A] text-slate-300 border-t border-slate-800/80"
    >
      {/* Top Hairline Brand Accent */}
      <div className="h-1 w-full bg-gradient-to-r from-[#075985] via-[#0284C7] to-[#38BDF8]" />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:py-16 sm:px-6 lg:px-8 relative z-10">
        {/* Main 4-Column Architectural Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          {/* Col 1: Brand Identity & Official Contact (4 cols) */}
          <div className="md:col-span-5 lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl overflow-hidden border border-white/20 bg-white p-0.5 shadow-sm">
                <img
                  src="/images/bkic/bkic_logo.jpg"
                  alt="BK-IC Official Logo"
                  className="h-full w-full object-contain rounded-lg"
                />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5 leading-none">
                  <span className="text-xl font-black tracking-tight text-white">
                    BK<span className="text-[#38BDF8]">-</span>IC
                  </span>
                  <span className="text-[10px] font-mono font-bold tracking-wider text-[#38BDF8] bg-white/10 border border-white/15 px-1.5 py-0.5 rounded">
                    DUT
                  </span>
                </div>
                <span className="mt-1 text-xs text-slate-400">
                  Bách Khoa Innovation Club
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
              Câu lạc bộ Khởi nghiệp và Đổi mới Sáng tạo trực thuộc Đoàn Thanh niên – Hội Sinh viên Trường Đại học Bách khoa, Đại học Đà Nẵng.
            </p>

            <div className="pt-2 text-xs text-slate-400 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#38BDF8] shrink-0 mt-0.5" />
                <span>54 Nguyễn Lương Bằng, P. Hòa Khánh Bắc, Q. Liên Chiểu, TP. Đà Nẵng</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#38BDF8] shrink-0" />
                <a href="mailto:bkic.dut@gmail.com" className="text-slate-200 hover:text-[#38BDF8] font-medium transition">
                  bkic.dut@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#38BDF8] shrink-0" />
                <span className="text-slate-200 font-medium font-mono">0913.423.377</span>
              </div>
            </div>
          </div>

          {/* Col 2: Hệ sinh thái / Sitemap (2 cols) */}
          <div className="md:col-span-3 lg:col-span-2 space-y-3.5">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
              Hệ sinh thái
            </div>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-slate-400">
              <li>
                <Link to="/" className="hover:text-white transition">Trang chủ</Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white transition">Về chúng tôi</Link>
              </li>
              <li>
                <Link to="/partnership" className="hover:text-white transition">Hợp tác &amp; Ươm tạo</Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-white transition">Tin tức &amp; Báo chí</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">Cổng Thành viên</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Chương trình & Hoạt động (3 cols) */}
          <div className="md:col-span-4 lg:col-span-3 space-y-3.5">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
              Chương trình
            </div>
            <ul className="space-y-2.5 text-xs sm:text-[13px] text-slate-400">
              <li>
                <Link to="/activities/sinh-hoat" className="hover:text-white transition">Sinh hoạt định kỳ</Link>
              </li>
              <li>
                <Link to="/activities/workshop" className="hover:text-white transition">Workshop công nghệ</Link>
              </li>
              <li>
                <Link to="/activities/cuoc-thi" className="hover:text-white transition">Cuộc thi sáng tạo</Link>
              </li>
              <li>
                <Link to="/activities/du-an" className="hover:text-white transition">Dự án đồng hành</Link>
              </li>
              <li>
                <Link to="/activities/bk-shark" className="hover:text-white transition">Sân khấu BK SHARK</Link>
              </li>
              <li>
                <Link to="/activities/tuyen-thanh-vien" className="hover:text-white transition">Tuyển thành viên</Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Kênh kết nối & Xác thực (3 cols) */}
          <div className="md:col-span-12 lg:col-span-3 space-y-3.5">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#38BDF8]">
              Kết nối chính thức
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              <a
                href="https://www.facebook.com/dut.bkic"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition hover:border-[#38BDF8]/60 hover:bg-white/[0.08]"
              >
                <div className="flex items-center gap-2.5">
                  <svg className="h-4 w-4 fill-[#38BDF8] shrink-0" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <div>
                    <div className="text-xs font-bold text-white leading-tight">Fanpage BK-IC</div>
                    <div className="text-[11px] text-slate-400">facebook.com/dut.bkic</div>
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#38BDF8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>

              <a
                href="https://www.tiktok.com/@clb.bkic?is_from_webapp=1&sender_device=pc"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition hover:border-[#38BDF8]/60 hover:bg-white/[0.08]"
              >
                <div className="flex items-center gap-2.5">
                  <svg className="h-4 w-4 fill-white shrink-0" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.85.12V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.5 6.3 6.3 0 0 0 1.96-4.52V8.78a8.16 8.16 0 0 0 4.81 1.56v-3.5a4.88 4.88 0 0 1-1-.15z" />
                  </svg>
                  <div>
                    <div className="text-xs font-bold text-white leading-tight">TikTok BK-IC</div>
                    <div className="text-[11px] text-slate-400">@clb.bkic</div>
                  </div>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#38BDF8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>

            <div className="pt-2 space-y-1.5 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                <span>Xác thực Báo Đà Nẵng (04/04/2026)</span>
              </div>
              <a
                href="https://dut.udn.vn/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition"
              >
                <span>Trường ĐH Bách khoa – ĐHĐN</span>
                <ExternalLink className="h-3 w-3 text-slate-500" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Ecosystem Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} BK-IC • Bách Khoa Innovation Club (DUT).
          </div>
          <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
            <span>INNOVATION</span>
            <span className="text-[#0284C7]">•</span>
            <span>ENTREPRENEURSHIP</span>
            <span className="text-[#0284C7]">•</span>
            <span>COMMUNITY</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
