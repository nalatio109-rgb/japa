import React, { useState } from 'react';
import { MapPin, Phone, Clock, Mail, ArrowRight, Check, ExternalLink, Lock } from 'lucide-react';
import type { PageRoute } from '../types';
import { JAPA_INFO } from '../data/menuData';
import { JapaOfficialLogo, SeigaihaCornerWaves } from './FanpageMotifs';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const nav = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#080504] border-t border-[#D49B27]/25 text-[#D8CFC2] relative overflow-hidden">
      <SeigaihaCornerWaves className="w-80 h-52 absolute right-0 bottom-0 opacity-75" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#D49B27]/15">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <JapaOfficialLogo className="h-12" />
            <div className="ribbon-crimson-left px-3.5 py-1.5 inline-block">
              <p className="font-display text-sm tracking-wide text-[#FFFFFF]">
                {JAPA_INFO.tagline}
              </p>
            </div>
            <p className="text-sm leading-relaxed text-[#B8AA99] max-w-sm">
              JAPA Restaurant — Sushi Fusion, Sashimi tươi sống, Wagyu A5, Japa Bowl, Cơm Trưa
              chuẩn Nhật &amp; Lẩu Nướng BBQ tại 187 Đường 30/4, Hải Châu, Đà Nẵng.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={JAPA_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs text-[#FDE68A] border border-[#D49B27]/40 hover:border-[#F7D774] hover:bg-[#D49B27]/10 px-3.5 py-2 bg-[#140D0A] transition-colors"
              >
                <span>Fanpage Facebook</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={JAPA_INFO.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs text-[#FDE68A] border border-[#D49B27]/40 hover:border-[#F7D774] hover:bg-[#D49B27]/10 px-3.5 py-2 bg-[#140D0A] transition-colors"
              >
                <span>TikTok JAPA</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={JAPA_INFO.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs text-[#FFFFFF] bg-[#B91C1C] hover:bg-[#991B1B] px-3.5 py-2 transition-colors"
              >
                <span>Zalo {JAPA_INFO.phone}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="font-display text-lg text-[#F7D774] tracking-wide">Khám Phá</h4>
            <ul className="space-y-2.5 text-sm">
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
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-display text-lg text-[#F7D774] tracking-wide">
              Liên Hệ JAPA Đà Nẵng
            </h4>
            <div className="space-y-3 text-sm text-[#D8CFC2]">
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

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="font-display text-lg text-[#F7D774] tracking-wide">
              Nhận Ưu Đãi JAPA
            </h4>
            <p className="text-xs leading-relaxed text-[#B8AA99]">
              Nhận thông báo chương trình tri ân (tặng Hàu nướng, Cá chim trắng) và mã giảm giá{' '}
              <strong className="text-[#FDE68A]">JAPA10</strong> (giảm 10%).
            </p>
            {subscribed ? (
              <div className="p-3.5 bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Cảm ơn quý khách! Mã JAPA10 đã sẵn sàng áp dụng.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email của quý khách..."
                  className="w-full bg-[#140D0A] border border-[#D49B27]/35 px-3.5 py-2.5 text-xs text-[#FFFFFF] placeholder:text-[#7E7163] focus:outline-none focus:border-[#F7D774]"
                />
                <button
                  type="submit"
                  className="px-3.5 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] transition-colors cursor-pointer"
                  aria-label="Đăng ký"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8C7E6E]">
          <p>
            &copy; {new Date().getFullYear()} {JAPA_INFO.brandName} &mdash; {JAPA_INFO.shortAddress}
          </p>
          <div className="flex items-center gap-4">
            <p className="font-jp tracking-[0.2em] text-[#D49B27]/85">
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
