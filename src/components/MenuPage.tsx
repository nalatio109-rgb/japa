import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Truck,
  Store,
  Plus,
  Clock,
  Sparkles,
  Leaf,
  Flame,
  SlidersHorizontal,
  X,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Utensils,
} from 'lucide-react';
import type { CategoryId, FulfillmentMode, MenuItem } from '../types';
import {
  FREE_SHIPPING_THRESHOLD,
  MENU_CATEGORIES,
  MENU_ITEMS,
  ORIGINAL_MENU_PAGES,
  formatVND,
  type MenuCategory,
} from '../data/menuData';
import { SeigaihaCornerWaves } from './FanpageMotifs';

interface MenuPageProps {
  menuItems?: MenuItem[];
  menuCategories?: MenuCategory[];
  fulfillment: FulfillmentMode;
  onChangeFulfillment: (mode: FulfillmentMode) => void;
  cartSubtotal: number;
  onSelectDish: (dish: MenuItem) => void;
  onQuickAdd: (dish: MenuItem) => void;
}

type TagFilter = 'all' | 'chef' | 'bestseller' | 'premium' | 'vegetarian' | 'gf';

export const MenuPage: React.FC<MenuPageProps> = ({
  menuItems = MENU_ITEMS,
  menuCategories = MENU_CATEGORIES,
  fulfillment,
  onChangeFulfillment,
  cartSubtotal,
  onSelectDish,
  onQuickAdd,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tagFilter, setTagFilter] = useState<TagFilter>('all');
  const [menuBookOpen, setMenuBookOpen] = useState(false);
  const [bookPageIndex, setBookPageIndex] = useState(0);

  useEffect(() => {
    if (!menuBookOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuBookOpen(false);
      if (e.key === 'ArrowLeft') {
        setBookPageIndex((i) => (i - 1 + ORIGINAL_MENU_PAGES.length) % ORIGINAL_MENU_PAGES.length);
      }
      if (e.key === 'ArrowRight') {
        setBookPageIndex((i) => (i + 1) % ORIGINAL_MENU_PAGES.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuBookOpen]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (tagFilter !== 'all' && !item.tags.includes(tagFilter)) return false;
      if (q) {
        const hay =
          `${item.code} ${item.name} ${item.enName} ${item.jpName} ${item.shortDesc} ${item.story}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menuItems, activeCategory, searchQuery, tagFilter]);

  const currentCatMeta = menuCategories.find((c) => c.id === activeCategory);
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const freeShipPercent = Math.min(
    100,
    Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="min-h-screen pt-20 pb-24 bg-[#0A0605]">
      {/* Top Banner matching Fanpage Post #1 */}
      <section className="bg-japa-wood border-b border-[#D49B27]/25 py-10 sm:py-12 relative overflow-hidden">
        <SeigaihaCornerWaves className="w-80 h-52 absolute right-0 bottom-0 opacity-70" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="ribbon-crimson-left px-4 py-1 inline-block">
                <span className="font-display text-sm sm:text-base tracking-[0.14em] text-[#FFFFFF] uppercase">
                  食文化 &bull; Thực Đơn Chính Thức JAPA Đà Nẵng
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-5xl text-[#FFFFFF] leading-tight">
                Thực Đơn{' '}
                <span className="font-script text-gold-foil text-5xl sm:text-6xl font-bold px-1">
                  JAPA Restaurant
                </span>
              </h1>
              <p className="text-sm text-[#D6CBB9] max-w-2xl">
                Đầy đủ ảnh chụp thật &amp; giá niêm yết tại quán. Áp dụng mã{' '}
                <strong className="text-[#FDE68A]">JAPA10</strong> giảm 10% (đơn từ 300.000₫) hoặc{' '}
                <strong className="text-[#FDE68A]">JAPADN</strong> giảm 80.000₫.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              {/* 24-Page Original Menu Book Trigger */}
              <button
                onClick={() => {
                  setBookPageIndex(0);
                  setMenuBookOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-3 border border-[#D49B27]/60 bg-[#0A0605]/85 hover:bg-[#D49B27] hover:text-[#0A0605] text-[#FDE68A] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Xem 24 Trang Menu Gốc</span>
              </button>

              {/* Fulfillment Toggle: Delivery / Pickup / Dine-in */}
              <div className="bg-[#0A0605] border border-[#D49B27]/35 p-1 inline-grid grid-cols-3 gap-1">
                <button
                  onClick={() => onChangeFulfillment('delivery')}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                    fulfillment === 'delivery'
                      ? 'bg-[#B91C1C] text-[#FFFFFF]'
                      : 'text-[#C2B6A6] hover:text-[#FFFFFF]'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5 shrink-0" />
                  <span>Giao Hàng</span>
                </button>
                <button
                  onClick={() => onChangeFulfillment('pickup')}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                    fulfillment === 'pickup'
                      ? 'bg-[#D49B27] text-[#0A0605] font-semibold'
                      : 'text-[#C2B6A6] hover:text-[#FFFFFF]'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 shrink-0" />
                  <span>Mang Về</span>
                </button>
                <button
                  onClick={() => onChangeFulfillment('dinein')}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                    fulfillment === 'dinein'
                      ? 'bg-[#D49B27] text-[#0A0605] font-semibold'
                      : 'text-[#C2B6A6] hover:text-[#FFFFFF]'
                  }`}
                >
                  <Utensils className="w-3.5 h-3.5 shrink-0" />
                  <span>Tại Bàn</span>
                </button>
              </div>
            </div>
          </div>

          {/* Free Shipping Progress Strip */}
          {fulfillment === 'delivery' && (
            <div className="p-3.5 bg-[#0A0605]/90 border border-[#D49B27]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#F5F2EB]">
                {remainingForFreeShip > 0 ? (
                  <>
                    Thêm{' '}
                    <strong className="text-[#F7D774]">{formatVND(remainingForFreeShip)}</strong> để
                    được <strong className="text-emerald-400">MIỄN PHÍ GIAO HÀNG</strong> nội thành
                    Đà Nẵng (đơn từ {formatVND(FREE_SHIPPING_THRESHOLD)})
                  </>
                ) : (
                  <span className="text-emerald-400 font-medium">
                    🎉 Đơn hàng đã đủ điều kiện MIỄN PHÍ GIAO HÀNG tận nơi tại Đà Nẵng!
                  </span>
                )}
              </p>
              <div className="w-full sm:w-56 h-1.5 bg-white/10 overflow-hidden shrink-0">
                <div
                  className="h-full bg-gradient-to-r from-[#B91C1C] via-[#D49B27] to-[#F7D774] transition-all duration-500"
                  style={{ width: `${freeShipPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Sticky Category Tabs & Filters */}
      <div className="sticky top-[62px] z-30 bg-[#0A0605]/98 backdrop-blur-md border-b border-[#D49B27]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto lg:overflow-visible lg:flex-wrap pb-1 lg:pb-0 no-scrollbar">
            {menuCategories.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`shrink-0 px-3 py-1.5 text-xs border transition-all cursor-pointer flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#B91C1C] text-[#FFFFFF] border-[#F7D774]/60 font-semibold shadow-md shadow-[#B91C1C]/30'
                      : 'bg-[#140D0A] text-[#E2D8C9] border-[#D49B27]/20 hover:border-[#F7D774]/60 hover:text-[#FFFFFF]'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span className={`font-jp text-[10px] ${active ? 'text-[#FDE68A]' : 'text-[#D49B27]'}`}>
                    {cat.jpLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#9C8F7E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm món theo tên hoặc mã số (Sashimi, Wagyu, Natsu Bowl, 33...)"
                className="w-full bg-[#140D0A] border border-[#D49B27]/25 focus:border-[#F7D774] pl-10 pr-9 py-2 text-xs text-[#FFFFFF] placeholder:text-[#8C7E6E] focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#B8AA99] hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#F7D774] shrink-0 mr-1" />
              {[
                { id: 'all' as TagFilter, label: 'Tất cả' },
                { id: 'bestseller' as TagFilter, label: 'Best Seller' },
                { id: 'premium' as TagFilter, label: 'Premium' },
                { id: 'chef' as TagFilter, label: "Chef's Choice" },
                { id: 'vegetarian' as TagFilter, label: 'Chay' },
                { id: 'gf' as TagFilter, label: 'Gluten-Free' },
              ].map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => setTagFilter(tag.id)}
                  className={`shrink-0 px-3 py-1.5 text-[11px] border transition-colors cursor-pointer ${
                    tagFilter === tag.id
                      ? 'border-[#F7D774] bg-[#D49B27]/20 text-[#FDE68A] font-medium'
                      : 'border-white/10 bg-[#140D0A] text-[#B8AA99] hover:text-[#FFFFFF]'
                  }`}
                >
                  {tag.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Category Editorial Banner (for Sashimi / Wagyu A5) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {currentCatMeta?.bannerImage && (
          <div className="mb-8 relative h-44 sm:h-56 overflow-hidden border border-[#D49B27]/35">
            <img
              src={currentCatMeta.bannerImage}
              alt={currentCatMeta.bannerTitle}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0605]/90 via-[#0A0605]/45 to-transparent flex items-end p-6">
              <div className="space-y-1.5">
                <div className="ribbon-crimson-left px-4 py-1 inline-block">
                  <span className="font-display text-lg sm:text-2xl text-[#FFFFFF] tracking-wider">
                    {currentCatMeta.bannerTitle}
                  </span>
                </div>
                <p className="text-xs text-[#FDE68A]">{currentCatMeta.description}</p>
              </div>
            </div>
          </div>
        )}

        {currentCatMeta && (
          <div className="mb-7 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-[#D49B27]/20 pb-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#FFFFFF]">
                {currentCatMeta.label}{' '}
                <span className="font-jp text-base text-[#F7D774] ml-2">
                  {currentCatMeta.jpLabel}
                </span>
              </h2>
              <p className="text-xs text-[#B8AA99] mt-1">{currentCatMeta.description}</p>
            </div>
            <p className="text-xs text-[#FDE68A]">Hiển thị {filteredItems.length} món có ảnh thật</p>
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="py-20 text-center space-y-4 bg-[#140D0A] border border-[#D49B27]/20">
            <p className="font-display text-2xl text-[#FFFFFF]">Không tìm thấy món ăn phù hợp</p>
            <p className="text-xs text-[#B8AA99]">
              Quý khách vui lòng thử từ khóa khác hoặc xem lại toàn bộ thực đơn.
            </p>
            <button
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
                setTagFilter('all');
              }}
              className="px-5 py-2.5 bg-[#B91C1C] text-[#FFFFFF] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Xem Toàn Bộ Thực Đơn
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((dish) => {
              const hasModifiers = Boolean(dish.modifiers && dish.modifiers.length > 0);
              return (
                <article
                  key={dish.id}
                  className="group bg-[#120C09] border border-[#D49B27]/20 hover:border-[#F7D774]/60 transition-all duration-300 flex flex-col overflow-hidden shadow-lg shadow-black/40"
                >
                  {/* Dish Photo with Exact Post #1 Crimson Ribbon Overlay */}
                  <div
                    onClick={() => onSelectDish(dish)}
                    className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-[#0A0605]"
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#120C09] via-transparent to-black/35" />

                    {/* Top badges */}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 bg-[#0A0605]/85 border border-[#D49B27]/45 text-[10px] font-mono text-[#F7D774]">
                        #{dish.code}
                      </span>
                      {dish.tags.includes('premium') && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gradient-to-r from-[#D49B27] to-[#F7D774] text-[#0A0605] text-[10px] font-bold uppercase tracking-wider">
                          <Sparkles className="w-2.5 h-2.5" /> Premium
                        </span>
                      )}
                      {dish.tags.includes('bestseller') && !dish.tags.includes('premium') && (
                        <span className="px-2 py-0.5 bg-[#B91C1C] text-[10px] uppercase tracking-wider text-[#FFFFFF] font-semibold">
                          Best Seller
                        </span>
                      )}
                      {dish.tags.includes('vegetarian') && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-800/90 text-[10px] text-[#FFFFFF]">
                          <Leaf className="w-2.5 h-2.5" /> Chay
                        </span>
                      )}
                      {dish.tags.includes('spicy') && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-800/90 text-[10px] text-[#FFFFFF]">
                          <Flame className="w-2.5 h-2.5" /> Cay
                        </span>
                      )}
                    </div>

                    {/* Crimson Horizontal Gradient Ribbon Holding Dish Title (Post #1 Dish Cards) */}
                    <div className="absolute bottom-3 left-3 right-5 ribbon-crimson-left px-3 py-1.5">
                      <h3 className="font-display text-xl text-[#FFFFFF] leading-tight font-medium">
                        {dish.name}
                      </h3>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-jp text-[#D49B27] truncate">{dish.jpName}</span>
                        <span className="text-[#9C8F7E] flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3 text-[#D49B27]" /> {dish.prepTime}
                        </span>
                      </div>
                      <p className="text-xs text-[#C2B6A6] leading-relaxed line-clamp-2">
                        {dish.shortDesc}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[#D49B27]/15 flex items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-2xl text-[#F7D774] font-semibold">
                          {formatVND(dish.price)}
                        </p>
                        <p className="text-[10px] text-[#9C8F7E]">{dish.portion}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onSelectDish(dish)}
                          className="px-3 py-2 text-[11px] border border-[#D49B27]/30 hover:border-[#F7D774] text-[#E2D8C9] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                        >
                          Chi tiết
                        </button>
                        <button
                          onClick={() => (hasModifiers ? onSelectDish(dish) : onQuickAdd(dish))}
                          className="inline-flex items-center gap-1 px-3.5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{hasModifiers ? 'Tuỳ chọn' : 'Chọn'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* 24-PAGE ORIGINAL MENU BOOK LIGHTBOX */}
      {menuBookOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6"
          onClick={() => setMenuBookOpen(false)}
        >
          <div
            className="w-full max-w-5xl flex items-center justify-between gap-4 pb-3 border-b border-[#D49B27]/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="font-display text-xl text-[#F7D774]">
                Quyển Menu Gốc JAPA ({bookPageIndex + 1} / {ORIGINAL_MENU_PAGES.length})
              </p>
              <p className="text-xs text-[#D6CBB9]">{ORIGINAL_MENU_PAGES[bookPageIndex].label}</p>
            </div>
            <button
              onClick={() => setMenuBookOpen(false)}
              className="p-2 border border-[#D49B27]/40 text-[#F7D774] hover:bg-[#B91C1C] hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="flex-1 w-full max-w-5xl flex items-center justify-center gap-3 my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() =>
                setBookPageIndex((i) => (i - 1 + ORIGINAL_MENU_PAGES.length) % ORIGINAL_MENU_PAGES.length)
              }
              className="p-3 bg-[#140D0A] border border-[#D49B27]/40 text-[#F7D774] hover:bg-[#B91C1C] hover:text-white cursor-pointer shrink-0"
              aria-label="Trang trước"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={ORIGINAL_MENU_PAGES[bookPageIndex].src}
              alt={ORIGINAL_MENU_PAGES[bookPageIndex].label}
              className="max-h-[70vh] max-w-full object-contain border border-[#D49B27]/35 shadow-2xl"
            />

            <button
              onClick={() => setBookPageIndex((i) => (i + 1) % ORIGINAL_MENU_PAGES.length)}
              className="p-3 bg-[#140D0A] border border-[#D49B27]/40 text-[#F7D774] hover:bg-[#B91C1C] hover:text-white cursor-pointer shrink-0"
              aria-label="Trang sau"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div
            className="w-full max-w-5xl flex gap-2 overflow-x-auto pb-1 no-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            {ORIGINAL_MENU_PAGES.map((p, idx) => (
              <button
                key={p.src}
                onClick={() => setBookPageIndex(idx)}
                className={`shrink-0 px-2.5 py-1.5 text-[11px] border cursor-pointer transition-colors ${
                  idx === bookPageIndex
                    ? 'bg-[#B91C1C] border-[#F7D774] text-[#FFFFFF] font-semibold'
                    : 'bg-[#140D0A] border-white/15 text-[#B8AA99] hover:text-white'
                }`}
              >
                {p.label.split(' · ')[0]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
