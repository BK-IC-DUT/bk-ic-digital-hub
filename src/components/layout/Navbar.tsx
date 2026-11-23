// BK-IC Digital Hub — 1Hub-Inspired Architectural Navigation Bar
// Smooth top-to-scrolled transition with hysteresis deadband, BK-IC official palette & iOS safe-area support
import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Logo } from '../brand/Logo';
import { getUnitShortName } from '../../utils/unitDisplay';
import {
  Menu,
  X,
  User as UserIcon,
  ShieldCheck,
  LogIn,
  ChevronDown,
  ArrowUpRight
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activitiesDropdown, setActivitiesDropdown] = useState(false);
  const [partnershipDropdown, setPartnershipDropdown] = useState(false);

  const activitiesRef = useRef<HTMLDivElement>(null);
  const partnershipRef = useRef<HTMLDivElement>(null);

  const { currentUser, currentRole, logout } = useApp();
  const location = useLocation();

  // Immediate scroll detection with hysteresis deadband
  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => {
        if (!prev && window.scrollY > 14) {
          return true;
        }
        if (prev && y <= 5) {
          return false;
        }
        return prev;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setActivitiesDropdown(false);
    setPartnershipDropdown(false);
  }, [location.pathname]);

  // Click outside & Escape key listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (activitiesRef.current && !activitiesRef.current.contains(event.target as Node)) {
        setActivitiesDropdown(false);
      }
      if (partnershipRef.current && !partnershipRef.current.contains(event.target as Node)) {
        setPartnershipDropdown(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActivitiesDropdown(false);
        setPartnershipDropdown(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // 6 Official Activity Subcategories
  const activitySubItems = [
    { to: '/activities/sinh-hoat', label: 'Sinh hoạt nội bộ', desc: 'Lịch sinh hoạt thứ Ba hàng tuần' },
    { to: '/activities/workshop', label: 'Workshop thường niên', desc: 'Tập huấn chuyên môn & công nghệ' },
    { to: '/activities/cuoc-thi', label: 'Cuộc thi sáng tạo', desc: 'Sân chơi công nghệ & khởi nghiệp' },
    { to: '/activities/du-an', label: 'Dự án đồng hành', desc: 'Các dự án sinh viên được bảo trợ' },
    { to: '/activities/bk-shark', label: 'Sân khấu BK SHARK', desc: 'Đấu trường gọi vốn & pitching' },
    { to: '/activities/tuyen-thanh-vien', label: 'Tuyển thành viên', desc: 'Cơ hội gia nhập cộng đồng BK-IC' }
  ];

  // Partnership Subcategories
  const partnershipSubItems = [
    { to: '/partnership', label: 'Vườn ươm dự án', desc: 'Tổng quan chương trình đồng hành' },
    { to: '/partnership#benefits', label: 'Quyền lợi hỗ trợ', desc: 'Cố vấn, không gian & kết nối' },
    { to: '/partnership#criteria', label: 'Tiêu chí & Hình thức', desc: 'Lĩnh vực ưu tiên & hợp tác đối tác' },
    { to: '/partnership#process', label: 'Lộ trình ươm tạo', desc: 'Quy trình 4 bước minh bạch' },
    { to: '/partnership#request-form', label: 'Nộp hồ sơ dự án', desc: 'Gửi đề xuất hợp tác trực tuyến' }
  ];

  const isAboutActive = location.pathname === '/about';
  const isActivitiesActive = location.pathname.startsWith('/activities');
  const isPartnershipActive = location.pathname.startsWith('/partnership');
  const isNewsActive = location.pathname === '/news';
  const isLoginActive = location.pathname === '/login';

  return (
    <>
      <header
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        className="sticky top-0 z-50 w-full h-[calc(4rem+env(safe-area-inset-top,0px))] pointer-events-none"
      >
        <div
          className={`mx-auto pointer-events-auto flex h-16 items-center transition-[width,border-radius,padding,transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none will-change-[width,border-radius,padding] ${
            scrolled
              ? 'w-[100%] translate-y-0 rounded-[0px] border border-b-slate-200/90 border-t-transparent border-x-transparent bg-white/95 backdrop-blur-xl shadow-xs px-5 sm:px-8 lg:px-12'
              : 'w-[94%] sm:w-[88%] lg:w-[80%] translate-y-2.5 rounded-[20px] border border-slate-200/90 bg-white/95 backdrop-blur-xl shadow-lg shadow-slate-900/5 px-5 sm:px-7 lg:px-8'
          }`}
        >
          {/* ========================================================================= */}
          {/* DESKTOP VIEW (>= 1024px)                                                 */}
          {/* ========================================================================= */}
          <div className="hidden lg:grid grid-cols-[1fr_auto_1fr] w-full h-full items-center">
            {/* LEFT: Brand Logo */}
            <div className="flex items-center justify-start h-full">
              <div className="shrink-0 flex items-center">
                <Logo showSubtitle={false} size="md" />
              </div>
            </div>

            {/* CENTER: Clean Hub Navigation */}
            <nav className="flex items-center justify-center shrink-0 gap-1 xl:gap-2 text-[14px] font-semibold text-[#334155] px-2">
              {/* 1. Về chúng tôi */}
              <NavLink
                to="/about"
                className={`group relative px-3.5 py-2 rounded-lg transition-colors duration-200 ${
                  isAboutActive
                    ? 'text-[#0284C7] bg-[#F0F8FF]'
                    : 'text-[#334155] hover:text-[#0284C7] hover:bg-slate-50'
                }`}
              >
                <span>Về chúng tôi</span>
              </NavLink>

              {/* 2. Hoạt động (Dropdown) */}
              <div
                ref={activitiesRef}
                className="relative"
                onMouseEnter={() => setActivitiesDropdown(true)}
                onMouseLeave={() => setActivitiesDropdown(false)}
              >
                <button
                  type="button"
                  onClick={() => setActivitiesDropdown(!activitiesDropdown)}
                  className={`group relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-colors duration-200 cursor-pointer ${
                    isActivitiesActive
                      ? 'text-[#0284C7] bg-[#F0F8FF]'
                      : 'text-[#334155] hover:text-[#0284C7] hover:bg-slate-50'
                  }`}
                >
                  <span>Hoạt động</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      activitiesDropdown ? 'rotate-180 text-[#0284C7]' : 'text-slate-400 group-hover:text-[#0284C7]'
                    }`}
                  />
                </button>

                {activitiesDropdown && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-72 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 space-y-0.5">
                      {activitySubItems.map((item) => {
                        const isSubActive = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setActivitiesDropdown(false)}
                            className={`block rounded-lg px-3 py-2 transition ${
                              isSubActive
                                ? 'bg-[#075985] text-white'
                                : 'text-[#0F172A] hover:bg-[#F0F8FF] hover:text-[#075985]'
                            }`}
                          >
                            <div className="text-xs font-bold leading-snug">{item.label}</div>
                            <div className={`text-[11px] font-normal mt-0.5 ${isSubActive ? 'text-sky-200' : 'text-slate-500'}`}>
                              {item.desc}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Hợp tác (Dropdown) */}
              <div
                ref={partnershipRef}
                className="relative"
                onMouseEnter={() => setPartnershipDropdown(true)}
                onMouseLeave={() => setPartnershipDropdown(false)}
              >
                <button
                  type="button"
                  onClick={() => setPartnershipDropdown(!partnershipDropdown)}
                  className={`group relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-colors duration-200 cursor-pointer ${
                    isPartnershipActive
                      ? 'text-[#0284C7] bg-[#F0F8FF]'
                      : 'text-[#334155] hover:text-[#0284C7] hover:bg-slate-50'
                  }`}
                >
                  <span>Hợp tác</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-200 ${
                      partnershipDropdown ? 'rotate-180 text-[#0284C7]' : 'text-slate-400 group-hover:text-[#0284C7]'
                    }`}
                  />
                </button>

                {partnershipDropdown && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-72 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="rounded-xl border border-slate-200 bg-white p-2 shadow-xl shadow-slate-900/10 space-y-0.5">
                      {partnershipSubItems.map((item) => {
                        const isSubActive =
                          location.pathname + location.hash === item.to ||
                          (item.to === '/partnership' && location.pathname === '/partnership' && !location.hash);
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => {
                              setPartnershipDropdown(false);
                              if (item.to.includes('#')) {
                                const id = item.to.split('#')[1];
                                setTimeout(() => {
                                  const el = document.getElementById(id);
                                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                                }, 50);
                              }
                            }}
                            className={`block rounded-lg px-3 py-2 transition ${
                              isSubActive
                                ? 'bg-[#075985] text-white'
                                : 'text-[#0F172A] hover:bg-[#F0F8FF] hover:text-[#075985]'
                            }`}
                          >
                            <div className="text-xs font-bold leading-snug">{item.label}</div>
                            <div className={`text-[11px] font-normal mt-0.5 ${isSubActive ? 'text-sky-200' : 'text-slate-500'}`}>
                              {item.desc}
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 4. Tin tức */}
              <NavLink
                to="/news"
                className={`group relative px-3.5 py-2 rounded-lg transition-colors duration-200 ${
                  isNewsActive
                    ? 'text-[#0284C7] bg-[#F0F8FF]'
                    : 'text-[#334155] hover:text-[#0284C7] hover:bg-slate-50'
                }`}
              >
                <span>Tin tức</span>
              </NavLink>
            </nav>

            {/* RIGHT: Auth / Portal Actions */}
            <div className="flex items-center justify-end h-full">
              <div className="shrink-0 flex items-center gap-2.5">
                {currentUser ? (
                  <div className="flex items-center gap-2.5">
                    <div className="hidden xl:flex flex-col items-end text-right">
                      <span className="text-xs font-bold text-[#0F172A] leading-tight">
                        {currentUser.fullName}
                      </span>
                      <span className="text-[10px] text-[#0284C7] font-semibold">
                        {currentRole === 'admin'
                          ? 'BCN (Admin)'
                          : currentRole === 'leader'
                            ? `Trưởng ${getUnitShortName(currentUser.unit)}`
                            : currentRole === 'member'
                              ? `Thành viên (${getUnitShortName(currentUser.unit)})`
                              : 'Ứng viên'}
                      </span>
                    </div>

                    {currentRole === 'admin' || currentRole === 'sysadmin' ? (
                      <Link
                        to="/admin"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#075985] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0284C7] shadow-xs"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span className="hidden sm:inline">Quản trị</span>
                      </Link>
                    ) : (
                      <Link
                        to="/portal"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#075985] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0284C7] shadow-xs"
                      >
                        <UserIcon className="h-4 w-4" />
                        <span>Member Portal</span>
                      </Link>
                    )}

                    <button
                      onClick={logout}
                      className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
                      title="Đăng xuất khỏi hệ thống"
                    >
                      <LogIn className="h-4 w-4 rotate-180" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Link
                      to="/partnership#request-form"
                      className="hidden xl:inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] hover:border-[#0284C7] hover:text-[#0284C7] transition"
                    >
                      <span>Gửi dự án</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/login"
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4.5 py-2 text-xs font-bold transition shadow-xs ${
                        isLoginActive
                          ? 'bg-[#0284C7] text-white ring-2 ring-[#38BDF8]/40'
                          : 'bg-[#075985] text-white hover:bg-[#0284C7]'
                      }`}
                    >
                      <span>Đăng nhập</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* MOBILE VIEW (< 1024px)                                                   */}
          {/* ========================================================================= */}
          <div className="flex lg:hidden w-full h-full items-center justify-between">
            <div className="shrink-0 flex items-center">
              <Logo showSubtitle={false} size="md" />
            </div>

            <div className="flex items-center gap-2">
              {currentUser ? (
                <Link
                  to={currentRole === 'admin' || currentRole === 'sysadmin' ? '/admin' : '/portal'}
                  className="rounded-xl p-2 text-[#075985] bg-[#F0F8FF] border border-[#BAE6FD] hover:bg-[#E0F2FE] transition"
                  title="Mở Portal"
                >
                  <UserIcon className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="rounded-xl bg-[#075985] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7] transition shadow-xs"
                >
                  Đăng nhập
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* MOBILE DRAWER NAVIGATION                                                  */}
      {/* ========================================================================= */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 sm:top-20 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden animate-in fade-in duration-200">
          <div
            style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
            className="h-full max-w-sm ml-auto bg-white p-6 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250 border-l border-slate-200"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#075985]">
                  BK-IC Navigation
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block p-3 rounded-xl text-sm font-semibold transition ${
                    isAboutActive
                      ? 'bg-[#F0F8FF] text-[#075985] font-bold border border-[#BAE6FD]'
                      : 'text-[#0F172A] hover:bg-slate-50'
                  }`}
                >
                  Về chúng tôi
                </Link>

                {/* Hoạt động */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-2 space-y-1">
                  <Link
                    to="/activities"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block p-2 rounded-lg text-sm font-semibold transition ${
                      isActivitiesActive ? 'text-[#0284C7] font-bold' : 'text-[#0F172A] hover:text-[#0284C7]'
                    }`}
                  >
                    Hoạt động
                  </Link>

                  <div className="pl-2 pt-1 space-y-0.5 border-t border-slate-200/70">
                    {activitySubItems.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block px-2.5 py-2 rounded-lg text-xs transition ${
                          location.pathname === item.to
                            ? 'bg-[#075985] text-white font-bold'
                            : 'text-slate-600 hover:text-[#075985] hover:bg-white'
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Hợp tác */}
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-2 space-y-1">
                  <Link
                    to="/partnership"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block p-2 rounded-lg text-sm font-semibold transition ${
                      isPartnershipActive ? 'text-[#0284C7] font-bold' : 'text-[#0F172A] hover:text-[#0284C7]'
                    }`}
                  >
                    Hợp tác
                  </Link>

                  <div className="pl-2 pt-1 space-y-0.5 border-t border-slate-200/70">
                    {partnershipSubItems.map((item) => {
                      const isSubActive =
                        location.pathname + location.hash === item.to ||
                        (item.to === '/partnership' && location.pathname === '/partnership' && !location.hash);
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => {
                            setMobileMenuOpen(false);
                            if (item.to.includes('#')) {
                              const id = item.to.split('#')[1];
                              setTimeout(() => {
                                const el = document.getElementById(id);
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                              }, 50);
                            }
                          }}
                          className={`block px-2.5 py-2 rounded-lg text-xs transition ${
                            isSubActive
                              ? 'bg-[#075985] text-white font-bold'
                              : 'text-slate-600 hover:text-[#075985] hover:bg-white'
                          }`}
                        >
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>

                <Link
                  to="/news"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block p-3 rounded-xl text-sm font-semibold transition ${
                    isNewsActive
                      ? 'bg-[#F0F8FF] text-[#075985] font-bold border border-[#BAE6FD]'
                      : 'text-[#0F172A] hover:bg-slate-50'
                  }`}
                >
                  Tin tức &amp; Báo chí
                </Link>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 space-y-3">
              {currentUser ? (
                <div className="space-y-2">
                  <div className="text-xs text-slate-500">
                    Đang đăng nhập: <strong className="text-[#0F172A]">{currentUser.fullName}</strong>
                  </div>
                  {currentRole === 'admin' || currentRole === 'sysadmin' ? (
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full py-2.5 text-center bg-[#075985] text-white rounded-xl text-xs font-bold"
                    >
                      Mở Bảng Quản trị
                    </Link>
                  ) : (
                    <Link
                      to="/portal"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block w-full py-2.5 text-center bg-[#075985] text-white rounded-xl text-xs font-bold"
                    >
                      Mở Member Portal
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full py-2 text-center border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link
                    to="/partnership#request-form"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-2.5 text-center border border-[#0284C7] text-[#075985] bg-[#F0F8FF] rounded-xl text-xs font-bold"
                  >
                    Gửi đề xuất dự án / hợp tác
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-3 text-center bg-[#075985] text-white rounded-xl text-xs font-bold hover:bg-[#0284C7] transition shadow-xs"
                  >
                    Đăng nhập Thành viên BK-IC
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
