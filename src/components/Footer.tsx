import React from 'react';
import { MapPin, Phone, Clock, Mail, ExternalLink, Lock } from 'lucide-react';
import type { PageRoute } from '../types';
import { JAPA_INFO } from '../data/menuData';
import { JapaOfficialLogo, SeigaihaCornerWaves } from './FanpageMotifs';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const nav = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#080504] border-t border-[#D49B27]/25 text-[#D8CFC2] relative overflow-hidden">
      <SeigaihaCornerWaves className="w-64 sm:w-80 h-40 sm:h-52 absolute right-0 bottom-0 opacity-60 sm:opacity-75" />

      {/* ==================== BALANCED MOBILE FOOTER (< 768px) ==================== */}
      <div className="relative md:hidden px-4 pt-9 pb-7 space-y-6">
        {/* Brand + Tagline + Socials */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <JapaOfficialLogo className="h-9" />
            <span className="font-jp text-[11px] tracking-[0.18em] text-[#D49B27]">食文化</span>
          </div>
          <p className="text-xs text-[#C7BEB0] leading-relaxed">
            {JAPA_INFO.tagline} &mdash; Sushi Fusion, Sashimi tươi sống, Wagyu A5 &amp; Lẩu Nướng
            BBQ tại Đà Nẵng.
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={JAPA_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-[#FDE68A] border border-[#D49B27]/40 bg-[#140D0A]"
            >
              <span>Facebook</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={JAPA_INFO.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-[#FDE68A] border border-[#D49B27]/40 bg-[#140D0A]"
            >
              <span>TikTok</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={JAPA_INFO.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] text-[#FFFFFF] bg-[#B91C1C]"
            >
              <span>Zalo {JAPA_INFO.phone}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* 2-Column Compact Grid: Khám Phá + Liên Hệ */}
        <div className="grid grid-cols-12 gap-4 pt-5 border-t border-[#D49B27]/15">
          <div className="col-span-5 space-y-2.5">
            <h4 className="font-display text-sm text-[#F7D774] tracking-wide">Khám Phá</h4>
            <ul className="space-y-2 text-xs text-[#C7BEB0]">
              {[
                { id: 'home' as PageRoute, label: 'Trang Chủ' },
                { id: 'menu' as PageRoute, label: 'Thực Đơn' },
                { id: 'about' as PageRoute, label: 'Giới Thiệu' },
                { id: 'reserve' as PageRoute, label: 'Đặt Bàn' },
                { id: 'orders' as PageRoute, label: 'Đơn Hàng' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => nav(item.id)}
                    className="hover:text-[#F7D774] transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-7 space-y-2.5">
            <h4 className="font-display text-sm text-[#F7D774] tracking-wide">Liên Hệ</h4>
            <div className="space-y-2 text-xs text-[#D8CFC2]">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#F7D774] shrink-0 mt-0.5" />
                <span>{JAPA_INFO.shortAddress}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#F7D774] shrink-0" />
                <span>{JAPA_INFO.shortHours}</span>
              </div>
              <a
                href={JAPA_INFO.phoneHref}
                className="flex items-center gap-1.5 text-[#FFFFFF] font-medium"
              >
                <Phone className="w-3.5 h-3.5 text-[#F7D774] shrink-0" />
                <span>{JAPA_INFO.phone}</span>
              </a>
              <a
                href={`mailto:${JAPA_INFO.email}`}
                className="flex items-center gap-1.5 text-[#C7BEB0] break-all"
              >
                <Mail className="w-3.5 h-3.5 text-[#F7D774] shrink-0" />
                <span>{JAPA_INFO.email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Admin */}
        <div className="pt-4 border-t border-white/8 flex items-center justify-between gap-2 text-[11px] text-[#8C7E6E]">
          <span>
            @Japa được bảo mật bởi{' '}
            <a
              href="https://latio.vn/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F7D774] hover:underline font-medium"
            >
              Latio
            </a>
          </span>
          <button
            onClick={() => nav('admin')}
            className="inline-flex items-center gap-1 text-[11px] text-[#7E7163] hover:text-[#F7D774] cursor-pointer"
          >
            <Lock className="w-3 h-3" />
            <span>Quản trị</span>
          </button>
        </div>
      </div>

      {/* ==================== DESKTOP FOOTER (>= 768px — UNCHANGED) ==================== */}
      <div className="relative hidden md:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-7 sm:gap-10 pb-8 sm:pb-12 border-b border-[#D49B27]/15">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            <JapaOfficialLogo className="h-10 sm:h-12" />
            <div className="ribbon-crimson-left px-3 py-1 sm:px-3.5 sm:py-1.5 inline-block">
              <p className="font-display text-xs sm:text-sm tracking-wide text-[#FFFFFF]">
                {JAPA_INFO.tagline}
              </p>
            </div>
            <p className="text-[13px] sm:text-sm leading-relaxed text-[#B8AA99] max-w-sm">
              JAPA Restaurant — Sushi Fusion, Sashimi tươi sống, Wagyu A5, Japa Bowl, Cơm Trưa
              chuẩn Nhật &amp; Lẩu Nướng BBQ tại 187 Đường 30/4, Hải Châu, Đà Nẵng.
            </p>
            <div className="flex flex-wrap gap-2 sm:gap-2.5">
              <a
                href={JAPA_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#FDE68A] border border-[#D49B27]/40 hover:border-[#F7D774] hover:bg-[#D49B27]/10 px-3 py-1.5 sm:px-3.5 sm:py-2 bg-[#140D0A] transition-colors"
              >
                <span>Fanpage Facebook</span>
                <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
              <a
                href={JAPA_INFO.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#FDE68A] border border-[#D49B27]/40 hover:border-[#F7D774] hover:bg-[#D49B27]/10 px-3 py-1.5 sm:px-3.5 sm:py-2 bg-[#140D0A] transition-colors"
              >
                <span>TikTok JAPA</span>
                <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
              <a
                href={JAPA_INFO.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#FFFFFF] bg-[#B91C1C] hover:bg-[#991B1B] px-3 py-1.5 sm:px-3.5 sm:py-2 transition-colors"
              >
                <span>Zalo {JAPA_INFO.phone}</span>
                <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3 space-y-3 sm:space-y-4">
            <h4 className="font-display text-base sm:text-lg text-[#F7D774] tracking-wide">Khám Phá</h4>
            <ul className="grid grid-cols-2 sm:block gap-y-2 gap-x-4 sm:space-y-2.5 text-[13px] sm:text-sm">
              {[
                { id: 'home' as PageRoute, label: 'Trang Chủ' },
                { id: 'menu' as PageRoute, label: 'Thực Đơn & Đặt Món' },
                { id: 'about' as PageRoute, label: 'Giới Thiệu JAPA' },
                { id: 'reserve' as PageRoute, label: 'Đặt Bàn Tặng Hàu Nướng' },
                { id: 'orders' as PageRoute, label: 'Tra Cứu Đơn Hàng' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => nav(item.id)}
                    className="text-[#C7BEB0] hover:text-[#F7D774] transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Hours */}
          <div className="lg:col-span-4 space-y-3 sm:space-y-4">
            <h4 className="font-display text-base sm:text-lg text-[#F7D774] tracking-wide">
              Liên Hệ JAPA Đà Nẵng
            </h4>
            <div className="space-y-2.5 sm:space-y-3 text-[13px] sm:text-sm text-[#D8CFC2]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F7D774] shrink-0 mt-0.5" />
                <span>{JAPA_INFO.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#F7D774] shrink-0 mt-0.5" />
                <div>
                  <p>Giờ phục vụ: {JAPA_INFO.shortHours}</p>
                  <p className="text-xs text-[#9C8F7E]">Phục vụ Cơm Trưa &bull; Tiệc Tối BBQ</p>
                </div>
              </div>
              <a
                href={JAPA_INFO.phoneHref}
                className="flex items-center gap-2.5 hover:text-[#F7D774] transition-colors font-medium text-[#FFFFFF]"
              >
                <Phone className="w-4 h-4 text-[#F7D774] shrink-0" />
                <span>Hotline / Zalo: {JAPA_INFO.phone}</span>
              </a>
              <a
                href={`mailto:${JAPA_INFO.email}`}
                className="flex items-center gap-2.5 hover:text-[#F7D774] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#F7D774] shrink-0" />
                <span>{JAPA_INFO.email}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3 text-[11px] sm:text-xs text-[#8C7E6E] text-center sm:text-left">
          <p>
            Japa được bảo mật bởi{' '}
            <a
              href="https://latio.vn/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F7D774] hover:underline font-medium"
            >
              Latio
            </a>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <p className="font-jp tracking-[0.12em] sm:tracking-[0.2em] text-[#D49B27]/85">
              食文化 &mdash; JAPA RESTAURANT JAPANESE CUISINE
            </p>
            <button
              onClick={() => nav('admin')}
              className="inline-flex items-center gap-1 text-[11px] text-[#7E7163] hover:text-[#F7D774] transition-colors cursor-pointer"
              title="Đăng nhập cổng quản trị"
            >
              <Lock className="w-3 h-3" />
              <span>Quản trị</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
