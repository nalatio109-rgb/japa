import React, { useEffect, useState } from 'react';
import { ShoppingBag, Calendar, Menu, X, ReceiptText } from 'lucide-react';
import type { PageRoute } from '../types';
import { JAPA_INFO, formatVND } from '../data/menuData';
import { JapaOfficialLogo } from './FanpageMotifs';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  ordersCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  cartCount,
  cartTotal,
  onOpenCart,
  ordersCount,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen]);

  const navLinks: { id: PageRoute; label: string; jp: string }[] = [
    { id: 'home', label: 'Trang Chủ', jp: 'ホーム' },
    { id: 'menu', label: 'Thực Đơn & Đặt Món', jp: 'お品書き' },
    { id: 'about', label: 'Giới Thiệu', jp: '物語' },
    { id: 'reserve', label: 'Đặt Bàn', jp: 'ご予約' },
  ];

  const handleNav = (id: PageRoute) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled || currentPage !== 'home'
            ? 'bg-[#0A0605] border-b border-[#D49B27]/25 py-2.5 shadow-2xl shadow-black/80'
            : 'bg-gradient-to-b from-[#0A0605]/95 via-[#0A0605]/65 to-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Official Transparent PNG Logo */}
          <button
            onClick={() => handleNav('home')}
            className="flex items-center gap-3.5 group cursor-pointer text-left"
          >
            <JapaOfficialLogo className="h-9 sm:h-11 shrink-0 transition-transform duration-300 group-hover:scale-[1.03]" />
            <div className="hidden 2xl:block pl-3.5 border-l border-[#D49B27]/30 shrink-0">
              <p className="text-[10px] tracking-[0.22em] text-[#F7D774] uppercase font-medium">
                Japanese Cuisine &bull; Fusion
              </p>
              <p className="text-[11px] text-[#B8AA99] mt-0.5">{JAPA_INFO.shortAddress}</p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6 shrink-0">
            {navLinks.map((link) => {
              const active = currentPage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`group relative py-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#F7D774]' : 'text-[#F5F2EB] hover:text-[#F7D774]'
                  }`}
                >
                  <span className="block font-display text-[17px] tracking-wide font-medium">
                    {link.label}
                  </span>
                  <span
                    className={`absolute left-0 bottom-0 h-[2px] bg-gradient-to-r from-[#B91C1C] via-[#F7D774] to-transparent transition-all duration-300 ${
                      active ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              onClick={() => handleNav('orders')}
              title="Đơn hàng & Đặt bàn của tôi"
              className={`relative flex items-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                currentPage === 'orders'
                  ? 'border-[#F7D774] text-[#F7D774] bg-[#D49B27]/12'
                  : 'border-[#D49B27]/30 text-[#F5F2EB] hover:border-[#F7D774] hover:text-[#F7D774]'
              }`}
            >
              <ReceiptText className="w-4 h-4 shrink-0" />
              <span className="hidden xl:inline">Đơn Của Tôi</span>
              {ordersCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-[#F7D774] text-[#0A0605] font-bold rounded-full leading-none">
                  {ordersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => handleNav('reserve')}
              className="hidden md:flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium tracking-wider uppercase border border-[#D49B27]/55 text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] transition-all duration-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Calendar className="w-3.5 h-3.5 shrink-0" />
              <span>Đặt Bàn</span>
            </button>

            <button
              onClick={onOpenCart}
              aria-label="Mở giỏ hàng"
              className="relative flex items-center gap-2 px-3.5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-medium tracking-wide transition-all duration-300 cursor-pointer shadow-lg shadow-[#B91C1C]/30 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">
                {cartCount > 0 ? formatVND(cartTotal) : 'Giỏ Hàng'}
              </span>
              {cartCount > 0 && (
                <span className="min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-[#FDE68A] text-[#991B1B] text-[11px] font-bold">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 text-[#F5F2EB] border border-[#D49B27]/35 hover:border-[#F7D774] cursor-pointer"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Navigation Drawer (Right -> Left) */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-50 lg:hidden transition-[visibility] duration-[380ms] ${
          mobileMenuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute inset-0 bg-black/65 backdrop-blur-xs transition-opacity duration-[380ms] ease-out ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Sliding Drawer Panel */}
        <aside
          className={`relative ml-auto h-full w-[86vw] max-w-sm bg-[#0A0605]/98 backdrop-blur-xl border-l border-[#D49B27]/25 shadow-2xl shadow-black/90 flex flex-col p-5 sm:p-6 transform-gpu transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#D49B27]/25 pb-3.5 sm:pb-4">
            <JapaOfficialLogo className="h-8 sm:h-9" />
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="p-2 text-[#F7D774] border border-[#D49B27]/40 hover:border-[#F7D774] cursor-pointer transition-colors"
              aria-label="Đóng menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex flex-col gap-4 sm:gap-5 mt-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNav(link.id)}
                className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-3 text-left cursor-pointer"
              >
                <span
                  className={`font-display text-lg sm:text-2xl leading-snug ${
                    currentPage === link.id ? 'text-[#F7D774]' : 'text-[#F5F2EB]'
                  }`}
                >
                  {link.label}
                </span>
                <span className="font-jp text-[11px] sm:text-xs text-[#B8AA99] shrink-0">
                  {link.jp}
                </span>
              </button>
            ))}
            <button
              onClick={() => handleNav('orders')}
              className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-3 text-left cursor-pointer"
            >
              <span
                className={`font-display text-lg sm:text-2xl leading-snug ${
                  currentPage === 'orders' ? 'text-[#F7D774]' : 'text-[#F5F2EB]'
                }`}
              >
                Đơn Hàng &amp; Đặt Bàn ({ordersCount})
              </span>
              <span className="font-jp text-[11px] sm:text-xs text-[#B8AA99] shrink-0">履歴</span>
            </button>
          </nav>
        </aside>
      </div>
    </>
  );
};
