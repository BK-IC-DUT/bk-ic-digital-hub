// BK-IC Digital Hub — Bright Minimalist User-Centered Navigation Bar
// Audience-first menu: Về BK-IC | Hoạt động | Tin tức | Hợp tác + Prominent Tham gia CTA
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
  ArrowRight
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

  // Snappy scroll detection with hysteresis deadband (0px layout shift)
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

  useEffect(() => {
    setMobileMenuOpen(false);
    setActivitiesDropdown(false);
    setPartnershipDropdown(false);
  }, [location.pathname]);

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

  const activitySubItems = [
    { to: '/activities/sinh-hoat', label: 'Sinh hoạt nội bộ' },
    { to: '/activities/workshop', label: 'Workshop thường niên' },
    { to: '/activities/cuoc-thi', label: 'Cuộc thi sáng tạo' },
    { to: '/activities/du-an', label: 'Dự án đồng hành' },
    { to: '/activities/bk-shark', label: 'Sân khấu BK SHARK' },
    { to: '/activities/tuyen-thanh-vien', label: 'Tuyển thành viên' }
  ];

  const partnershipSubItems = [
    { to: '/partnership', label: 'Tổng quan hợp tác' },
    { to: '/partnership#criteria', label: '7 Hình thức hợp tác' },
    { to: '/partnership#benefits', label: 'Quyền lợi đồng hành' },
    { to: '/partnership#process', label: 'Quy trình kết nối' },
    { to: '/partnership#request-form', label: 'Gửi đề xuất hợp tác' }
  ];

  const isAboutActive = location.pathname === '/about';
  const isActivitiesActive = location.pathname.startsWith('/activities');
  const isNewsActive = location.pathname === '/news';
  const isPartnershipActive = location.pathname.startsWith('/partnership');

  return (
    <>
      <header
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
        className="sticky top-0 z-50 w-full h-[calc(4rem+env(safe-area-inset-top,0px))] pointer-events-none"
      >
        <div
          className={`mx-auto pointer-events-auto flex h-16 items-center transition-[width,border-radius,padding,transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none will-change-[width,border-radius,padding] ${
            scrolled
              ? 'w-[100%] translate-y-0 rounded-[0px] border border-b-[#BAE6FD]/80 border-t-transparent border-x-transparent bg-white/95 lg:backdrop-blur-xl shadow-xs px-5 sm:px-8 lg:px-12'
              : 'w-[94%] sm:w-[88%] lg:w-[82%] translate-y-2 rounded-2xl border border-[#BAE6FD]/80 bg-white/90 lg:backdrop-blur-xl shadow-md shadow-sky-900/5 px-5 sm:px-7 lg:px-8'
          }`}
        >
          {/* DESKTOP VIEW (>= 1024px) */}
          <div className="hidden lg:grid grid-cols-[1fr_auto_1fr] w-full h-full items-center">
            {/* LEFT: BK-IC Official Logo */}
            <div className="flex items-center justify-start h-full">
              <Logo showSubtitle={false} size="md" />
            </div>

            {/* CENTER: Audience-First Navigation */}
            <nav className="flex items-center justify-center shrink-0 gap-1 xl:gap-2 text-[17px] font-semibold text-[#334155] px-2">
              <NavLink
                to="/about"
                className={`px-3.5 py-2 rounded-xl transition-colors ${
                  isAboutActive
                    ? 'text-[#0284C7] bg-[#F0F8FF]'
                    : 'text-[#334155] hover:text-[#0284C7] hover:bg-[#F0F8FF]/60'
                }`}
              >
                Về BK-IC
              </NavLink>

              {/* Hoạt động */}
              <div
                ref={activitiesRef}
                className="relative"
                onMouseEnter={() => setActivitiesDropdown(true)}
                onMouseLeave={() => setActivitiesDropdown(false)}
              >
                <button
                  type="button"
                  onClick={() => setActivitiesDropdown(!activitiesDropdown)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors cursor-pointer ${
                    isActivitiesActive
                      ? 'text-[#0284C7] bg-[#F0F8FF]'
                      : 'text-[#334155] hover:text-[#0284C7] hover:bg-[#F0F8FF]/60'
                  }`}
                >
                  <span>Hoạt động</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      activitiesDropdown ? 'rotate-180 text-[#0284C7]' : 'text-slate-400'
                    }`}
                  />
                </button>

                {activitiesDropdown && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-60 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="rounded-2xl border border-[#BAE6FD]/80 bg-white p-2 shadow-xl shadow-sky-900/10 space-y-0.5">
                      {activitySubItems.map((item) => {
                        const isSubActive = location.pathname === item.to;
                        return (
                          <Link
                            key={item.to}
                            to={item.to}
                            onClick={() => setActivitiesDropdown(false)}
                            className={`block rounded-xl px-3.5 py-2.5 text-base font-semibold transition ${
                              isSubActive
                                ? 'bg-[#0284C7] text-white'
                                : 'text-[#334155] hover:bg-[#F0F8FF] hover:text-[#0284C7]'
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <NavLink
                to="/news"
                className={`px-3.5 py-2 rounded-xl transition-colors ${
                  isNewsActive
                    ? 'text-[#0284C7] bg-[#F0F8FF]'
                    : 'text-[#334155] hover:text-[#0284C7] hover:bg-[#F0F8FF]/60'
                }`}
              >
                Tin tức
              </NavLink>

              {/* Hợp tác */}
              <div
                ref={partnershipRef}
                className="relative"
                onMouseEnter={() => setPartnershipDropdown(true)}
                onMouseLeave={() => setPartnershipDropdown(false)}
              >
                <button
                  type="button"
                  onClick={() => setPartnershipDropdown(!partnershipDropdown)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-colors cursor-pointer ${
                    isPartnershipActive
                      ? 'text-[#0284C7] bg-[#F0F8FF]'
                      : 'text-[#334155] hover:text-[#0284C7] hover:bg-[#F0F8FF]/60'
                  }`}
                >
                  <span>Hợp tác</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${
                      partnershipDropdown ? 'rotate-180 text-[#0284C7]' : 'text-slate-400'
                    }`}
                  />
                </button>

                {partnershipDropdown && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 w-60 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="rounded-2xl border border-[#BAE6FD]/80 bg-white p-2 shadow-xl shadow-sky-900/10 space-y-0.5">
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
                            className={`block rounded-xl px-3.5 py-2.5 text-base font-semibold transition ${
                              isSubActive
                                ? 'bg-[#0284C7] text-white'
                                : 'text-[#334155] hover:bg-[#F0F8FF] hover:text-[#0284C7]'
                            }`}
                          >
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </nav>

            {/* RIGHT: Prominent Tham gia CTA + Member/Admin Login */}
            <div className="flex items-center justify-end h-full">
              <div className="shrink-0 flex items-center gap-2.5">
                {currentUser ? (
                  <div className="flex items-center gap-2.5">
                    <div className="hidden xl:flex flex-col items-end text-right">
                      <span className="text-sm font-bold text-[#0F172A] leading-tight">
                        {currentUser.fullName}
                      </span>
                      <span className="text-[13px] text-[#0284C7] font-semibold">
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
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#075985]"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>Quản trị</span>
                      </Link>
                    ) : (
                      <Link
                        to="/portal"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#075985]"
                      >
                        <UserIcon className="h-4 w-4" />
                        <span>Portal</span>
                      </Link>
                    )}

                    <button
                      onClick={logout}
                      className="rounded-xl p-2 text-slate-400 hover:bg-[#F0F8FF] hover:text-[#075985] transition cursor-pointer"
                      title="Đăng xuất"
                    >
                      <LogIn className="h-4 w-4 rotate-180" />
                    </button>
                  </div>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="px-3.5 py-2 rounded-xl text-base font-semibold text-[#334155] hover:text-[#0284C7] hover:bg-[#F0F8FF] transition"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      to="/activities/tuyen-thanh-vien"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#38BDF8] hover:from-[#075985] hover:to-[#0284C7] px-5 py-2.5 text-base font-bold text-white shadow-sm shadow-sky-500/20 transition-all group"
                    >
                      <span>Tham gia</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* MOBILE VIEW (< 1024px) */}
          <div className="flex lg:hidden w-full h-full items-center justify-between">
            <Logo showSubtitle={false} size="md" />

            <div className="flex items-center gap-2">
              {currentUser ? (
                <Link
                  to={currentRole === 'admin' || currentRole === 'sysadmin' ? '/admin' : '/portal'}
                  className="rounded-xl p-2 text-[#0284C7] bg-[#F0F8FF] border border-[#BAE6FD]"
                  title="Mở Portal"
                >
                  <UserIcon className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  to="/activities/tuyen-thanh-vien"
                  className="rounded-xl bg-[#0284C7] px-3.5 py-2 text-sm font-bold text-white hover:bg-[#075985] transition"
                >
                  Tham gia
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="rounded-xl p-2 text-[#334155] hover:bg-[#F0F8FF] transition cursor-pointer"
                aria-label="Mở menu điều hướng"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-40 bg-[#075985]/25 backdrop-blur-xs lg:hidden animate-in fade-in duration-200">
          <div
            style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))' }}
            className="h-full max-w-sm ml-auto bg-white p-6 shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-250 border-l border-[#BAE6FD]"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <span className="text-sm font-bold uppercase tracking-wider text-[#075985]">
                  Điều hướng BK-IC
                </span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-[#F0F8FF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2">
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block p-3 rounded-xl text-lg font-semibold transition ${
                    isAboutActive ? 'bg-[#F0F8FF] text-[#0284C7]' : 'text-[#0F172A] hover:bg-[#F0F8FF]/60'
                  }`}
                >
                  Về BK-IC
                </Link>

                <div className="rounded-xl border border-[#E0F2FE] bg-[#F0F8FF]/50 p-2.5 space-y-1">
                  <Link
                    to="/activities"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block p-2 rounded-lg text-lg font-semibold ${
                      isActivitiesActive ? 'text-[#0284C7]' : 'text-[#0F172A]'
                    }`}
                  >
                    Hoạt động
                  </Link>
                  <div className="pl-2 pt-1 space-y-0.5 border-t border-[#BAE6FD]/60">
                    {activitySubItems.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`block px-3 py-2 rounded-lg text-base transition ${
                          location.pathname === item.to
                            ? 'bg-[#0284C7] text-white font-semibold'
                            : 'text-[#334155] hover:bg-white hover:text-[#0284C7]'
                        }`}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <Link
                  to="/news"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block p-3 rounded-xl text-lg font-semibold transition ${
                    isNewsActive ? 'bg-[#F0F8FF] text-[#0284C7]' : 'text-[#0F172A] hover:bg-[#F0F8FF]/60'
                  }`}
                >
                  Tin tức
                </Link>

                <Link
                  to="/partnership"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block p-3 rounded-xl text-lg font-semibold transition ${
                    isPartnershipActive ? 'bg-[#F0F8FF] text-[#0284C7]' : 'text-[#0F172A] hover:bg-[#F0F8FF]/60'
                  }`}
                >
                  Hợp tác
                </Link>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100 space-y-2.5">
              {currentUser ? (
                <>
                  <Link
                    to={currentRole === 'admin' || currentRole === 'sysadmin' ? '/admin' : '/portal'}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-3 text-center bg-[#0284C7] text-white rounded-xl text-base font-bold"
                  >
                    {currentRole === 'admin' || currentRole === 'sysadmin' ? 'Mở Bảng Quản trị' : 'Mở Member Portal'}
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="block w-full py-2.5 text-center border border-slate-200 text-[#334155] rounded-xl text-base font-semibold cursor-pointer"
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/activities/tuyen-thanh-vien"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-3 text-center bg-gradient-to-r from-[#0284C7] to-[#38BDF8] text-white rounded-xl text-base font-bold"
                  >
                    Tham gia BK-IC
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-2.5 text-center border border-[#BAE6FD] bg-[#F0F8FF] text-[#075985] rounded-xl text-base font-semibold"
                  >
                    Đăng nhập Thành viên
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
