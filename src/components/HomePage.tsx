import React from 'react';
import {
  ArrowRight,
  Calendar,
  ShoppingBag,
  Star,
  Plus,
  Gift,
  MapPin,
  Phone,
  Clock,
  BookOpen,
} from 'lucide-react';
import type { MenuItem, PageRoute } from '../types';
import { JAPA_INFO, MENU_ITEMS, formatVND } from '../data/menuData';
import {
  GoldKnotDivider,
  JapaOfficialLogo,
  SeigaihaCornerWaves,
} from './FanpageMotifs';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onSelectDish: (dish: MenuItem) => void;
  onQuickAdd: (dish: MenuItem) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectDish,
  onQuickAdd,
}) => {
  // Showcase real signature dishes with real photos from JAPA res
  const signatureIds = ['j33', 'j90', 'j40', 'j34', 'j96', 'j50'];
  const featuredDishes = signatureIds
    .map((id) => MENU_ITEMS.find((m) => m.id === id))
    .filter((m): m is MenuItem => Boolean(m));

  // Real Lunch Menu highlight (from Fanpage Post #1)
  const lunchIds = ['j148', 'j147', 'j140', 'j41', 'j44', 'j36'];
  const lunchHighlights = lunchIds
    .map((id) => MENU_ITEMS.find((m) => m.id === id))
    .filter((m): m is MenuItem => Boolean(m));

  const nav = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full bg-[#0A0605]">
      {/* ====================================================================
          1. PANORAMIC DIPTYCH HERO — EXACT STYLE OF FANPAGE POST #1
          Left: Real JAPA Sushi Garden Photo | Right: Dark Lacquer + Crimson Fade Ribbons + Metallic Gold Calligraphic Script + Seigaiha Waves + White Bottom Contact Bar
         ==================================================================== */}
      <section className="relative min-h-[94vh] flex flex-col justify-between overflow-hidden bg-[#0A0605] pt-20">
        {/* Background panoramic photo blending seamlessly into deep matte black-espresso lacquer */}
        <div className="absolute inset-0">
          <img
            src="/assets/dishes/hero-sushi-garden.jpg"
            alt="JAPA Restaurant — Sushi & Sashimi Đà Nẵng"
            className="w-full h-full object-cover object-left lg:object-center animate-ken-burns opacity-75"
          />
          {/* Deep dark lacquer vignette blending right-to-left like Post #1 diptych */}
          <div className="absolute inset-0 bg-gradient-to-l from-[#0A0605] via-[#0A0605]/92 to-[#0A0605]/35 lg:via-[#0A0605]/85" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0605] via-transparent to-[#0A0605]/65" />
        </div>

        {/* Golden Seigaiha Wave Corner Art (Bottom-Right — exact match to Post #1) */}
        <SeigaihaCornerWaves className="w-[340px] sm:w-[440px] h-[230px] sm:h-[290px] absolute right-0 bottom-10 z-10 opacity-90" />

        {/* Main Hero Diptych Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-auto py-12 lg:py-16 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Side: Framed peek of real JAPA sushi & glowing lantern badge on large screens */}
            <div className="hidden lg:flex lg:col-span-5 flex-col justify-end items-start space-y-5">
              <div className="bg-[#0A0605]/75 backdrop-blur-md border border-[#D49B27]/35 p-5 max-w-sm space-y-3 shadow-2xl">
                <div className="flex items-center gap-2 text-xs text-[#FDE68A] uppercase tracking-[0.2em]">
                  <span className="w-2 h-2 rounded-full bg-[#B91C1C] animate-pulse" />
                  <span>Đang mở cửa phục vụ</span>
                </div>
                <p className="font-display text-xl text-[#FFFFFF] italic leading-snug">
                  “Giữa những bộn bề của ngày dài, một bữa ăn chuẩn vị Nhật Bản luôn là khoảng thời
                  gian đáng mong đợi.”
                </p>
                <div className="flex items-center gap-4 pt-2 border-t border-white/10 text-xs text-[#B8AA99]">
                  <span className="text-[#F7D774] font-semibold">4.8 ★ Đà Nẵng</span>
                  <span>&bull;</span>
                  <span>129+ Ảnh Món Thật</span>
                </div>
              </div>
            </div>

            {/* Right Side: Exact Post #1 Typography Stack */}
            <div className="lg:col-span-7 space-y-5 animate-fade-up text-left lg:pl-6">
              {/* Top-right Official Logo Badge inside hero composition */}
              <div className="flex items-center justify-between gap-4">
                <p className="font-display text-2xl sm:text-3xl text-[#F5F2EB] tracking-wide font-normal">
                  Trải Nghiệm Ẩm Thực
                </p>
                <JapaOfficialLogo className="h-10 sm:h-12 hidden sm:block opacity-95" />
              </div>

              {/* Crimson Red Horizontal Gradient Bar #1 — "JAPA RESTAURANT" */}
              <div className="ribbon-crimson-left px-5 py-2.5 max-w-xl">
                <span className="font-display text-2xl sm:text-4xl tracking-[0.12em] text-[#FFFFFF] uppercase font-medium">
                  JAPA RESTAURANT
                </span>
              </div>

              {/* Second Crimson Highlight Ribbon (Right-strong like "Thưởng Thức Trọn Vẹn" in Post #1) */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <div className="ribbon-crimson-right px-6 py-2.5 inline-block shadow-lg shadow-[#B91C1C]/25">
                  <span className="font-display text-2xl sm:text-3xl text-[#FFFFFF] tracking-wide">
                    Thưởng Thức Trọn Vẹn
                  </span>
                </div>
              </div>

              {/* Giant Sweeping Metallic Gold Calligraphic Script — exact match to "Hương Vị" in Post #1 */}
              <div className="py-1">
                <h1 className="font-script text-gold-foil text-6xl sm:text-7xl lg:text-[84px] leading-[1.08] font-bold pr-4">
                  Hương Vị Nhật Bản
                </h1>
              </div>

              {/* Supporting copy matching Post #2 styling (clean white sans + warm gold bold-italic serif highlights) */}
              <p className="text-sm sm:text-base text-[#E7DFD3] leading-relaxed max-w-xl">
                Khám phá{' '}
                <strong className="font-editorial italic text-[#FDE68A] font-semibold">
                  Sashimi tươi sống mỗi ngày
                </strong>
                ,{' '}
                <strong className="font-editorial italic text-[#FDE68A] font-semibold">
                  Top Blade Wagyu A5
                </strong>
                ,{' '}
                <strong className="font-editorial italic text-[#FDE68A] font-semibold">
                  Japa Bowl &amp; Cơm Trưa Nhật
                </strong>{' '}
                tại không gian gỗ trầm ấm cúng số 187 Đường 30/4, Hải Châu, Đà Nẵng.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-3">
                <button
                  onClick={() => nav('menu')}
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] transition-all shadow-xl shadow-[#B91C1C]/35 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Xem Thực Đơn &amp; Đặt Món</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  onClick={() => nav('reserve')}
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 border border-[#F7D774]/70 bg-[#0A0605]/70 hover:bg-[#D49B27] hover:text-[#0A0605] text-[#FDE68A] text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Đặt Bàn Tặng Hàu Nướng</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Clean Contact Strip — Exact Match to Post #1 Bottom Bar */}
        <div className="relative z-10 border-t border-[#D49B27]/25 bg-[#0A0605]/92 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-center sm:justify-between gap-4 text-xs sm:text-sm text-[#F5F2EB]">
            <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8">
              <a
                href={JAPA_INFO.phoneHref}
                className="inline-flex items-center gap-2 hover:text-[#F7D774] transition-colors"
              >
                <span className="w-6 h-6 rounded-full border border-[#F5F2EB]/60 flex items-center justify-center">
                  <Phone className="w-3 h-3 text-[#F7D774]" />
                </span>
                <span className="font-medium tracking-wider">{JAPA_INFO.phone}</span>
              </a>
              <span className="inline-flex items-center gap-2">
                <span className="w-6 h-6 rounded-full border border-[#F5F2EB]/60 flex items-center justify-center">
                  <MapPin className="w-3 h-3 text-[#F7D774]" />
                </span>
                <span>{JAPA_INFO.shortAddress}</span>
              </span>
            </div>
            <span className="inline-flex items-center gap-2 text-[#FDE68A]">
              <Clock className="w-3.5 h-3.5" />
              <span>Giờ phục vụ: {JAPA_INFO.shortHours} hàng ngày</span>
            </span>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. SPECIAL PROMOTION BANNER — EXACT STYLE OF FANPAGE POST #2 (20/11)
          Warm dark wood backdrop, crimson brushstroke banner, gold bow/knot divider, gold italic serif highlights
         ==================================================================== */}
      <section className="relative py-16 lg:py-20 bg-japa-wood border-y border-[#D49B27]/20 overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5 relative z-10">
          <p className="font-editorial italic text-xl sm:text-2xl text-[#FFFFFF] tracking-wide">
            Ưu Đãi Đặc Biệt Tại JAPA Restaurant Đà Nẵng
          </p>

          {/* Brushstroke Crimson Banner (Post #2 Motif) */}
          <div className="ribbon-brush-crimson py-3 px-8 max-w-2xl mx-auto">
            <h2 className="font-editorial italic font-bold text-3xl sm:text-5xl text-[#FEF3C7] tracking-wide">
              Tặng Hàu Nướng Phô Mai
            </h2>
          </div>

          <GoldKnotDivider className="py-1" />

          <p className="text-sm sm:text-base text-[#F5F2EB] max-w-2xl mx-auto leading-relaxed">
            JAPA trân trọng gửi tặng{' '}
            <strong className="font-editorial italic text-[#FDE68A] text-lg font-semibold">
              phần Hàu Nướng Phô Mai béo ngậy
            </strong>{' '}
            cho quý khách{' '}
            <strong className="font-editorial italic text-[#FDE68A] text-lg font-semibold">
              đặt bàn trước qua Website / Zalo
            </strong>
            . Miễn phí giao hàng nội thành Đà Nẵng cho đơn từ{' '}
            <strong className="text-[#F7D774]">400.000₫</strong> và nhập mã{' '}
            <strong className="text-[#F7D774]">JAPA10</strong> giảm ngay 10%!
          </p>

          <div className="pt-2 flex flex-wrap justify-center gap-3.5">
            <button
              onClick={() => nav('reserve')}
              className="inline-flex items-center gap-2 px-7 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
            >
              <Gift className="w-4 h-4 text-[#FDE68A]" />
              <span>Đặt Bàn Nhận Quà Ngay</span>
            </button>
            <a
              href={JAPA_INFO.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 border border-[#D49B27]/60 text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] text-xs font-semibold uppercase tracking-[0.18em] transition-colors"
            >
              <span>Đặt Nhanh Qua Zalo ({JAPA_INFO.phone})</span>
            </a>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. SIGNATURE DISHES — EXACT CARD TEMPLATE OF FANPAGE POST #1 (PHOTOS 3–8)
          Matte dark stone card, real dish photography, crimson horizontal gradient fade-out ribbon with classical white serif dish name
         ==================================================================== */}
      <section className="relative py-20 lg:py-24 bg-japa-lacquer overflow-hidden">
        <SeigaihaCornerWaves className="w-96 h-60 absolute -right-10 bottom-0 opacity-65" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-2">
              <div className="ribbon-crimson-left px-4 py-1.5 inline-block">
                <span className="font-display text-sm sm:text-base tracking-[0.16em] text-[#FFFFFF] uppercase">
                  Tuyệt Tác Trứ Danh Tại JAPA
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl text-[#FFFFFF] leading-tight">
                Tinh Hoa{' '}
                <span className="font-script text-gold-foil text-5xl sm:text-6xl font-bold px-1">
                  Sashimi &amp; Wagyu A5
                </span>
              </h2>
            </div>

            <button
              onClick={() => nav('menu')}
              className="group self-start md:self-auto inline-flex items-center gap-2.5 px-6 py-3 border border-[#D49B27]/55 text-xs uppercase tracking-[0.18em] text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] transition-all cursor-pointer"
            >
              <span>Xem Đầy Đủ {MENU_ITEMS.length} Món Có Giá</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredDishes.map((dish) => (
              <article
                key={dish.id}
                className="group bg-[#120C09] border border-[#D49B27]/20 hover:border-[#F7D774]/60 transition-all duration-500 flex flex-col overflow-hidden shadow-xl shadow-black/50"
              >
                {/* Dish Image with Fanpage Post #1 Crimson Ribbon Overlay */}
                <div
                  onClick={() => onSelectDish(dish)}
                  className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-[#0A0605]"
                >
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#120C09] via-transparent to-black/35" />

                  {/* Top-left code & badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 bg-[#0A0605]/85 border border-[#D49B27]/45 text-[10px] font-mono text-[#F7D774]">
                      #{dish.code}
                    </span>
                    {dish.tags.includes('premium') && (
                      <span className="px-2.5 py-0.5 bg-gradient-to-r from-[#D49B27] to-[#F7D774] text-[#0A0605] text-[10px] font-bold uppercase tracking-wider">
                        Premium
                      </span>
                    )}
                    {dish.tags.includes('bestseller') && !dish.tags.includes('premium') && (
                      <span className="px-2.5 py-0.5 bg-[#B91C1C] text-[#FFFFFF] text-[10px] font-semibold uppercase tracking-wider">
                        Best Seller
                      </span>
                    )}
                  </div>

                  {/* Signature Post #1 Crimson Fade-Out Ribbon Holding Classical Serif Dish Name */}
                  <div className="absolute bottom-3 left-3 right-6 ribbon-crimson-left px-3.5 py-1.5">
                    <h3 className="font-display text-xl sm:text-[22px] text-[#FFFFFF] leading-tight font-medium drop-shadow">
                      {dish.name}
                    </h3>
                  </div>
                </div>

                {/* Body */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="font-jp text-xs text-[#D49B27]">{dish.jpName}</p>
                    <p className="text-xs text-[#C2B6A6] leading-relaxed line-clamp-2">
                      {dish.shortDesc}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-[#D49B27]/15 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-2xl text-[#F7D774] font-semibold">
                        {formatVND(dish.price)}
                      </p>
                      <p className="text-[11px] text-[#9C8F7E]">{dish.portion}</p>
                    </div>

                    <button
                      onClick={() =>
                        dish.modifiers && dish.modifiers.length > 0
                          ? onSelectDish(dish)
                          : onQuickAdd(dish)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-semibold tracking-wide transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{dish.modifiers?.length ? 'Tuỳ Chọn' : 'Chọn Món'}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          4. BỮA TRƯA & JAPA BOWL SECTION (DIRECT TRIBUTE TO POST #1)
         ==================================================================== */}
      <section className="relative py-20 lg:py-24 bg-japa-wood border-y border-[#D49B27]/20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="font-display text-2xl text-[#F5F2EB]">Bữa Trưa Tại</p>
              <div className="ribbon-crimson-left px-4 py-2 max-w-sm">
                <span className="font-display text-2xl sm:text-3xl text-[#FFFFFF] tracking-wider uppercase">
                  JAPA RESTAURANT
                </span>
              </div>
              <p className="font-script text-gold-foil text-5xl sm:text-6xl leading-tight">
                Thưởng Thức Trọn Vẹn
              </p>
              <p className="text-sm text-[#D6CBB9] leading-relaxed">
                Một chút phong vị Nhật Bản, một phần cơm nóng hổi và những hương vị được kết hợp
                hài hòa: <strong className="text-[#FDE68A]">Cơm gà giòn phủ cà ri</strong>,{' '}
                <strong className="text-[#FDE68A]">Chảo bò nóng TERIYAKI</strong>,{' '}
                <strong className="text-[#FDE68A]">Cơm sườn xào chua ngọt</strong>,{' '}
                <strong className="text-[#FDE68A]">Cơm tôm sốt mắm tỏi</strong>,{' '}
                <strong className="text-[#FDE68A]">Cơm cá thu Nhật</strong> &amp; các tô{' '}
                <strong className="text-[#FDE68A]">JAPA BOWL</strong> trứ danh.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => nav('menu')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-semibold uppercase tracking-widest cursor-pointer"
                >
                  <span>Đặt Cơm Trưa &amp; Japa Bowl</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {lunchHighlights.map((dish) => (
                <div
                  key={dish.id}
                  onClick={() => onSelectDish(dish)}
                  className="group bg-[#0E0907] border border-[#D49B27]/20 hover:border-[#F7D774]/60 overflow-hidden cursor-pointer transition-all"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E0907] via-transparent to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2 ribbon-crimson-left px-2.5 py-1">
                      <p className="font-display text-sm sm:text-base text-[#FFFFFF] leading-tight truncate">
                        {dish.name}
                      </p>
                    </div>
                  </div>
                  <div className="px-3 py-2.5 flex items-center justify-between">
                    <span className="font-display text-lg text-[#F7D774] font-semibold">
                      {formatVND(dish.price)}
                    </span>
                    <span className="text-[11px] text-[#B8AA99] group-hover:text-[#FDE68A]">
                      + Chọn
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. REAL JAPA SUSHI BAR CHEFS & STORY PREVIEW
         ==================================================================== */}
      <section className="relative py-20 lg:py-24 bg-[#0A0605] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 relative">
              <div className="p-2.5 border border-[#D49B27]/35 bg-[#140D0A] shadow-2xl">
                <img
                  src="/assets/dishes/sushi-bar-chefs.jpg"
                  alt="Đội ngũ đầu bếp tại quầy Sushi Bar JAPA Đà Nẵng"
                  className="w-full aspect-[16/11] object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -right-3 ribbon-crimson-right px-5 py-2.5 shadow-xl border border-[#D49B27]/40">
                <p className="font-display text-base text-[#FFFFFF]">
                  Quầy Sushi Bar Mở &bull; 187 Đường 30/4
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <p className="font-jp text-xs text-[#F7D774] tracking-[0.25em]">
                食文化 &bull; VĂN HÓA ẨM THỰC NHẬT BẢN
              </p>
              <h2 className="font-display text-3xl sm:text-5xl text-[#FFFFFF] leading-tight">
                Không Gian Ấm Cúng &amp;{' '}
                <span className="font-script text-gold-foil text-5xl sm:text-6xl font-bold">
                  Nghệ Nhân Tận Tâm
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#CFC4B5] leading-relaxed">
                Được xây dựng từ kinh nghiệm điều hành nhà hàng Nhật Bản tại Đức,{' '}
                <strong className="text-[#FDE68A]">JAPA Restaurant Đà Nẵng</strong> kết hợp hoàn
                hảo kỹ thuật phi lê Sashimi tươi sống mỗi sáng, thịt bò{' '}
                <strong className="text-[#FDE68A]">Wagyu A5 Nhật Bản</strong> và không gian gỗ trầm
                đèn lồng ấm áp cho mọi buổi gặp mặt đáng nhớ.
              </p>

              <div className="grid grid-cols-3 gap-4 pt-3 border-t border-[#D49B27]/20">
                <div>
                  <p className="font-display text-2xl sm:text-3xl text-[#F7D774]">24 Trang</p>
                  <p className="text-xs text-[#B8AA99] mt-0.5">Menu gốc đầy đủ giá</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl text-[#F7D774]">129+ Ảnh</p>
                  <p className="text-xs text-[#B8AA99] mt-0.5">Chụp thật từng món</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl text-[#F7D774]">VietQR</p>
                  <p className="text-xs text-[#B8AA99] mt-0.5">Techcombank tiện lợi</p>
                </div>
              </div>

              <div className="pt-3 flex flex-wrap gap-3.5">
                <button
                  onClick={() => nav('about')}
                  className="inline-flex items-center gap-2 px-6 py-3 border border-[#D49B27]/55 text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  <span>Tìm Hiểu Về JAPA</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => nav('menu')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#18100C] hover:bg-[#241812] border border-white/15 text-[#F5F2EB] text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#F7D774]" />
                  <span>Xem 24 Trang Menu Gốc</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          6. GUEST REVIEWS (CONSISTENT DARK LACQUER & GOLD STYLE)
         ==================================================================== */}
      <section className="py-20 bg-japa-wood border-t border-[#D49B27]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <p className="font-display text-lg text-[#FDE68A] tracking-widest uppercase">
              Đánh Giá 4.8 ★ Từ Thực Khách Đà Nẵng
            </p>
            <h2 className="font-script text-gold-foil text-5xl sm:text-6xl font-bold">
              Cảm Nhận Thực Khách
            </h2>
            <GoldKnotDivider className="pt-1" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  '“Sashimi cá hồi và Set Sashimi Đặc Biệt cực kỳ tươi ngọt, bày trí đẹp mắt. Không gian gỗ trầm ấm có cây phong đỏ rất phù hợp để hẹn hò cuối tuần tại Đà Nẵng.”',
                author: 'Minh Thư Nguyễn',
                role: 'Thực khách tại 187 Đường 30/4',
              },
              {
                quote:
                  '“Thực đơn trưa ở JAPA vừa ngon vừa đầy đặn: Chảo bò nóng Teriyaki, Cơm gà giòn cà ri và Natsu Bowl đều nóng hổi, giao nhanh khu vực Hải Châu.”',
                author: 'Hoàng Phúc Trần',
                role: 'Khách đặt hàng trực tuyến',
              },
              {
                quote:
                  '“Đặt bàn nhóm 6 người vừa thưởng thức Combo Nướng Hoàng Gia, Wagyu A5 vừa xem múa cổ trang JAPA Night cực ấn tượng, lại được tặng thêm Hàu nướng phô mai!”',
                author: 'Khánh Linh Lê',
                role: 'Thực khách tiệc gia đình',
              },
            ].map((review) => (
              <div
                key={review.author}
                className="p-7 bg-[#0F0907] border border-[#D49B27]/25 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex gap-1 text-[#F7D774]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#E2D8C9] leading-relaxed italic">{review.quote}</p>
                </div>
                <div className="pt-4 border-t border-[#D49B27]/15">
                  <p className="font-display text-lg text-[#FDE68A] font-semibold">
                    {review.author}
                  </p>
                  <p className="text-xs text-[#9C8F7E]">{review.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
