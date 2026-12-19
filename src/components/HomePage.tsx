import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Star,
  Plus,
  Send,
  MessageSquareQuote,
  CheckCircle2,
} from 'lucide-react';
import type { MenuItem, PageRoute } from '../types';
import { MENU_ITEMS, formatVND } from '../data/menuData';
import { createReviewApi, fetchReviewsApi, type GuestReview } from '../services/api';
import {
  GoldKnotDivider,
  SeigaihaCornerWaves,
} from './FanpageMotifs';

interface HomePageProps {
  menuItems?: MenuItem[];
  onNavigate: (page: PageRoute) => void;
  onSelectDish: (dish: MenuItem) => void;
  onQuickAdd: (dish: MenuItem) => void;
}

const ScrollRevealUp: React.FC<{
  children: React.ReactNode;
  delayMs?: number;
  direction?: 'up' | 'left' | 'right';
  className?: string;
}> = ({ children, delayMs = 0, direction = 'up', className = '' }) => {
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = triggerRef.current;
    if (!el) return;

    const checkPosition = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top <= vh * 0.88 && rect.bottom >= 0) {
        setVisible(true);
      } else if (rect.top > vh + 20) {
        setVisible(false);
      }
    };

    checkPosition();
    window.addEventListener('scroll', checkPosition, { passive: true });
    window.addEventListener('resize', checkPosition, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkPosition);
      window.removeEventListener('resize', checkPosition);
    };
  }, []);

  const revealClass =
    direction === 'left'
      ? 'scroll-reveal-left'
      : direction === 'right'
        ? 'scroll-reveal-right'
        : 'scroll-reveal-up';

  return (
    <div ref={triggerRef} className={className}>
      <div
        style={{ transitionDelay: visible ? `${delayMs}ms` : '0ms' }}
        className={`h-full ${revealClass} ${visible ? 'is-visible' : ''}`}
      >
        {children}
      </div>
    </div>
  );
};

export const HomePage: React.FC<HomePageProps> = ({
  menuItems = MENU_ITEMS,
  onNavigate,
  onSelectDish,
  onQuickAdd,
}) => {
  // Showcase real signature dishes with real photos from JAPA res
  const signatureIds = ['j33', 'j90', 'j40', 'j34', 'j96', 'j50'];
  const featuredDishes = signatureIds
    .map((id) => menuItems.find((m) => m.id === id))
    .filter((m): m is MenuItem => Boolean(m));

  // Real Lunch Menu highlight (from Fanpage Post #1)
  const lunchIds = ['j148', 'j147', 'j140', 'j41', 'j44', 'j36'];
  const lunchHighlights = lunchIds
    .map((id) => menuItems.find((m) => m.id === id))
    .filter((m): m is MenuItem => Boolean(m));

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const brandTriggerRef = useRef<HTMLElement | null>(null);
  const brandWordmarkRef = useRef<HTMLDivElement | null>(null);

  // Guest Reviews state (real data from MongoDB)
  const [reviews, setReviews] = useState<GuestReview[]>([]);
  const [avgRating, setAvgRating] = useState<number>(0);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHoverRating, setReviewHoverRating] = useState(0);
  const [reviewVisitType, setReviewVisitType] = useState('Dùng bữa tại 187 Đường 30/4');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewFeedback, setReviewFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetchReviewsApi()
      .then((res) => {
        if (active) {
          setReviews(res.reviews);
          setAvgRating(res.averageRating);
        }
      })
      .catch(() => {
        /* start empty if backend offline */
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim() || reviewSubmitting) return;
    setReviewSubmitting(true);
    setReviewFeedback(null);
    try {
      const created = await createReviewApi({
        customerName: reviewName.trim(),
        rating: reviewRating,
        visitType: reviewVisitType,
        comment: reviewComment.trim(),
      });
      setReviews((prev) => {
        const next = [created, ...prev];
        const nextAvg =
          Math.round((next.reduce((sum, r) => sum + r.rating, 0) / next.length) * 10) / 10;
        setAvgRating(nextAvg);
        return next;
      });
      setReviewName('');
      setReviewComment('');
      setReviewRating(5);
      setReviewFeedback({
        type: 'ok',
        text: 'Cảm ơn quý khách đã gửi đánh giá cho JAPA Restaurant!',
      });
    } catch (err) {
      setReviewFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể gửi đánh giá lúc này. Vui lòng thử lại.',
      });
    } finally {
      setReviewSubmitting(false);
    }
  };

  useEffect(() => {
    let rafId = 0;
    let wheelRafId = 0;
    let lastTime = 0;
    let lastWheelTime = 0;
    let currentHeroProgress = 0;
    let targetHeroProgress = 0;
    let currentBrandProgress = 0;
    let targetBrandProgress = 0;

    // Smooth mouse-wheel inertia (matches Tohoku SmoothScroll feel on discrete wheel ticks)
    let isWheelAnimating = false;
    let currentScrollY = window.scrollY;
    let targetScrollY = window.scrollY;

    const hasScrollableParent = (node: EventTarget | null): boolean => {
      let el = node instanceof HTMLElement ? node : null;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        const canScrollY =
          (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          el.scrollHeight > el.clientHeight + 2;
        if (canScrollY) return true;
        el = el.parentElement;
      }
      return false;
    };

    const tickWheel = (now: number) => {
      wheelRafId = 0;
      const dt = lastWheelTime
        ? Math.min(0.05, Math.max(0.001, (now - lastWheelTime) / 1000))
        : 1 / 60;
      lastWheelTime = now;

      const diff = targetScrollY - currentScrollY;
      if (Math.abs(diff) < 0.4) {
        window.scrollTo({ top: targetScrollY, behavior: 'instant' as ScrollBehavior });
        currentScrollY = targetScrollY;
        isWheelAnimating = false;
        lastWheelTime = 0;
        return;
      }

      const factor = 1 - Math.exp(-8.5 * dt);
      currentScrollY += diff * factor;
      window.scrollTo({ top: currentScrollY, behavior: 'instant' as ScrollBehavior });
      wheelRafId = window.requestAnimationFrame(tickWheel);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (hasScrollableParent(e.target)) return;

      // Normalize deltaMode (0: px, 1: lines, 2: pages)
      const pxDelta =
        e.deltaMode === 1
          ? e.deltaY * 36
          : e.deltaMode === 2
            ? e.deltaY * window.innerHeight
            : e.deltaY;

      // Leave fine trackpad gestures native; smooth discrete mouse-wheel notches
      const isDiscreteWheel = e.deltaMode !== 0 || (e.deltaX === 0 && Math.abs(pxDelta) >= 40);
      if (!isDiscreteWheel) return;

      e.preventDefault();
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

      if (!isWheelAnimating) {
        currentScrollY = window.scrollY;
        targetScrollY = window.scrollY;
      }

      targetScrollY = Math.min(maxScroll, Math.max(0, targetScrollY + pxDelta * 0.92));
      isWheelAnimating = true;

      if (!wheelRafId) {
        lastWheelTime = 0;
        wheelRafId = window.requestAnimationFrame(tickWheel);
      }
    };

    const computeTargets = () => {
      const vh = window.innerHeight || 1;
      const isWide = window.innerWidth >= 768;

      const heroEl = heroSectionRef.current;
      if (heroEl && isWide) {
        const heroHeight = heroEl.offsetHeight || vh;
        const fadeDistance = heroHeight * 0.42;
        targetHeroProgress = Math.min(1, Math.max(0, window.scrollY / fadeDistance));
      } else {
        targetHeroProgress = 0;
      }

      const triggerEl = brandTriggerRef.current;
      if (triggerEl) {
        const rect = triggerEl.getBoundingClientRect();
        const startTop = vh * 0.92;
        const endTop = vh * 0.16;
        targetBrandProgress = Math.min(1, Math.max(0, (startTop - rect.top) / (startTop - endTop)));
      }
    };

    const applyStyles = (heroP: number, brandP: number) => {
      const isWide = window.innerWidth >= 768;

      const heroEl = heroSectionRef.current;
      if (heroEl) {
        if (isWide) {
          // Smoothstep feathering on both start & end of Hero dissolve
          const heroSmooth = heroP * heroP * (3 - 2 * heroP);
          const opacity = 1 - heroSmooth;
          heroEl.style.opacity = opacity.toFixed(4);
          heroEl.style.pointerEvents = opacity < 0.08 ? 'none' : '';
        } else {
          heroEl.style.opacity = '';
          heroEl.style.pointerEvents = '';
        }
      }

      const wordmarkEl = brandWordmarkRef.current;
      if (wordmarkEl) {
        // Silky cubic-feather opacity & luxury momentum scale curve
        const scaleEase = 1 - Math.pow(1 - brandP, 1.45);
        const opacityEase = brandP * brandP * (3 - 2 * brandP);
        const minScale = 0.38;
        const scale = minScale + (1 - minScale) * scaleEase;
        const yOffset = (1 - scaleEase) * 18;
        wordmarkEl.style.opacity = opacityEase.toFixed(4);
        wordmarkEl.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0) scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      computeTargets();

      // Luxury damped momentum (matches GSAP scrub: ~0.8s across 60Hz/120Hz/144Hz)
      const heroFactor = 1 - Math.exp(-7.5 * dt);
      const brandFactor = 1 - Math.exp(-6.2 * dt);

      currentHeroProgress += (targetHeroProgress - currentHeroProgress) * heroFactor;
      currentBrandProgress += (targetBrandProgress - currentBrandProgress) * brandFactor;

      const heroSettled = Math.abs(targetHeroProgress - currentHeroProgress) < 0.0005;
      const brandSettled = Math.abs(targetBrandProgress - currentBrandProgress) < 0.0005;

      if (heroSettled) currentHeroProgress = targetHeroProgress;
      if (brandSettled) currentBrandProgress = targetBrandProgress;

      applyStyles(currentHeroProgress, currentBrandProgress);

      if (!heroSettled || !brandSettled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    };

    const onScrollOrResize = () => {
      if (!isWheelAnimating) {
        currentScrollY = window.scrollY;
        targetScrollY = window.scrollY;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    computeTargets();
    currentHeroProgress = targetHeroProgress;
    currentBrandProgress = targetBrandProgress;
    applyStyles(currentHeroProgress, currentBrandProgress);

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (wheelRafId) window.cancelAnimationFrame(wheelRafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const nav = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full bg-[#0A0605]">
      {/* ====================================================================
          1 & 2. PINNED HERO DISSOLVING INTO SCROLL-ZOOM BRAND WORDMARK (TOHOKU STYLE)
         ==================================================================== */}
      <div className="relative bg-[#0A0605]">
        <section
          ref={heroSectionRef}
          style={{ transform: 'translate3d(0, 0, 0)' }}
          className="relative min-h-[94vh] md:sticky md:top-0 md:z-0 flex flex-col justify-end overflow-hidden bg-[#0A0605] pt-24 pb-12 sm:pb-16 will-change-[opacity]"
        >
          {/* Moody Japanese Izakaya Lantern & Noren Background */}
          <div className="absolute inset-0 overflow-hidden bg-[#0A0605]">
            <img
              src="/assets/hero-izakaya-lanterns.jpg"
              alt="Không gian đèn lồng Nhật Bản tại JAPA Restaurant Đà Nẵng"
              className="w-full h-full object-cover object-center animate-ken-burns brightness-95 contrast-[1.04]"
            />
            {/* Deep left shadow for crisp typography + top/bottom seamless edge vignette */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0605]/92 via-[#0A0605]/45 to-[#0A0605]/20" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0605] via-transparent to-[#0A0605]/65" />
          </div>

          {/* Hero Foreground: Left Brand & CTAs + Right Featured Platter Card */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10 lg:gap-12">
              {/* Left Block — Staggered Outside-In from Left */}
              <div className="space-y-5 max-w-xl">
                <div
                  style={{ animationDelay: '80ms' }}
                  className="animate-hero-left inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#0A0605]/75 border border-[#D49B27]/45 text-xs text-[#F7D774] tracking-wide"
                >
                  <Star className="w-3 h-3 fill-current shrink-0" />
                  <span>食文化 &bull; 187 Đường 30/4, Hải Châu, Đà Nẵng</span>
                </div>

                <div style={{ animationDelay: '220ms' }} className="animate-hero-left space-y-3">
                  <h1 className="font-display font-bold text-7xl sm:text-8xl lg:text-[7.2rem] leading-[0.88] tracking-[0.04em] text-[#FAF5EC]">
                    JAPA
                  </h1>
                  <div className="flex flex-wrap items-center gap-3.5">
                    <span className="text-xs sm:text-sm font-medium uppercase tracking-[0.34em] text-[#E57368]">
                      RESTAURANT
                    </span>
                    <span className="w-10 h-px bg-[#D49B27]/55" />
                    <span className="font-display text-2xl sm:text-3xl text-[#E2B857] tracking-wide">
                      Sushi Fusion &amp; Lẩu Nướng BBQ
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-[#D6CBB9] leading-relaxed max-w-lg pt-1">
                    Thưởng thức trọn vẹn hương vị Nhật Bản — từ Sashimi tươi sống mỗi ngày, Wagyu A5
                    thượng hạng đến không gian Izakaya ấm cúng giữa lòng Đà Nẵng.
                  </p>
                </div>

                <div
                  style={{ animationDelay: '360ms' }}
                  className="animate-hero-left pt-2 flex flex-wrap items-center gap-3.5"
                >
                  <button
                    onClick={() => nav('reserve')}
                    className="px-8 py-3.5 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-bold uppercase tracking-[0.2em] transition-colors cursor-pointer shadow-lg shadow-[#B91C1C]/35"
                  >
                    Đặt Bàn
                  </button>
                  <button
                    onClick={() => nav('menu')}
                    className="px-7 py-3.5 bg-[#0A0605]/70 hover:bg-[#D49B27] border border-[#D49B27]/65 text-[#FDE68A] hover:text-[#0A0605] text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                  >
                    Khám Phá Thực Đơn
                  </button>
                </div>
              </div>

              {/* Right Featured Dish Card — Outside-In from Right */}
              <div
                style={{ animationDelay: '240ms' }}
                className="w-full max-w-[380px] lg:w-[370px] shrink-0 animate-hero-right"
              >
                <div
                  onClick={() => nav('menu')}
                  className="group bg-[#0E0907]/90 border border-[#D49B27]/50 hover:border-[#F7D774] overflow-hidden shadow-2xl shadow-black/80 cursor-pointer transition-all"
                >
                  <div className="aspect-[16/10] overflow-hidden bg-[#0A0605]">
                    <img
                      src="/assets/dishes/hero-sushi-garden.jpg"
                      alt="Món nổi bật tại JAPA Restaurant"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-4 py-2.5 flex items-center justify-between border-t border-[#D49B27]/25 bg-[#0A0605]/95">
                    <span className="text-[11px] uppercase tracking-[0.22em] text-[#D6C6AE] group-hover:text-[#F7D774] transition-colors">
                      Món Nổi Bật
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#D49B27] transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Scroll-Scrubbed Giant Brand Wordmark Reveal (Tohoku-style: scrolls up while zooming 0.38 -> 1 & fading 0 -> 1) */}
        <section
          ref={brandTriggerRef}
          className="relative z-10 bg-[#0A0605] pt-6 pb-24 sm:pt-10 sm:pb-32 lg:pt-12 lg:pb-36 overflow-x-clip"
        >
          {/* Seamless dark feather at top edge as Hero dissolves underneath */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 inset-x-0 h-28 bg-gradient-to-b from-transparent to-[#0A0605]"
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center">
            <div
              ref={brandWordmarkRef}
              style={{
                opacity: 0,
                transform: 'translate3d(0, 18px, 0) scale3d(0.38, 0.38, 1)',
                backfaceVisibility: 'hidden',
              }}
              className="inline-flex items-stretch justify-center gap-4 sm:gap-7 lg:gap-10 select-none will-change-[transform,opacity]"
            >
              {/* Left block: JAPA + crimson sans-serif RESTAURANT evenly stretched directly underneath like the official logo */}
              <div className="flex flex-col items-stretch justify-between">
                <span className="font-editorial font-bold uppercase tracking-[0.14em] -mr-[0.14em] text-[clamp(4.6rem,16vw,13.5rem)] leading-[0.86] text-[#FFFFFF]">
                  JAPA
                </span>
                <div
                  aria-label="RESTAURANT"
                  className="mt-2.5 sm:mt-3.5 lg:mt-4 w-[76%] mx-auto flex items-center justify-between font-sans font-medium uppercase text-[clamp(0.75rem,2.3vw,2rem)] leading-none text-[#E02424]"
                >
                  {'RESTAURANT'.split('').map((char, idx) => (
                    <span key={idx}>{char}</span>
                  ))}
                </div>
              </div>

              {/* Right block: Vertical gold-framed Japanese seal matching combined height of JAPA + RESTAURANT */}
              <div
                aria-hidden="true"
                className="flex flex-col items-center justify-between px-3 py-2.5 sm:px-5 sm:py-3.5 lg:px-6 lg:py-4 rounded-xl border-2 border-[#D49B27]/90 bg-[#0E0806] shadow-[0_0_32px_rgba(185,28,28,0.28)]"
              >
                <span className="font-jp text-[clamp(1.1rem,3.1vw,2.65rem)] leading-[1.12] font-medium text-[#F7D774] tracking-wider">
                  食<br />文<br />化
                </span>
                <span className="mt-2 sm:mt-3 w-4 h-4 sm:w-6 sm:h-6 lg:w-8 lg:h-8 rounded-full bg-[#DC2626]" />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ====================================================================
          3. SIGNATURE DISHES — EXACT CARD TEMPLATE OF FANPAGE POST #1 (PHOTOS 3–8)
          Matte dark stone card, real dish photography, crimson horizontal gradient fade-out ribbon with classical white serif dish name
         ==================================================================== */}
      <section className="relative py-20 lg:py-24 bg-japa-lacquer overflow-hidden">
        <SeigaihaCornerWaves className="w-96 h-60 absolute -right-10 bottom-0 opacity-65" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollRevealUp>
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
                    Sashimi{' '}
                    <span className="font-display font-bold mx-0.5 [-webkit-text-stroke:0]">
                      &amp;
                    </span>{' '}
                    Wagyu A5
                  </span>
                </h2>
              </div>

              <button
                onClick={() => nav('menu')}
                className="group self-start md:self-auto inline-flex items-center gap-2.5 px-6 py-3 border border-[#D49B27]/55 text-xs uppercase tracking-[0.18em] text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] transition-all cursor-pointer"
              >
                <span>Xem Đầy Đủ {menuItems.length} Món Có Giá</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </ScrollRevealUp>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredDishes.map((dish, idx) => (
              <ScrollRevealUp key={dish.id} delayMs={(idx % 3) * 120} className="h-full">
                <article
                  className="group h-full bg-[#120C09] border border-[#D49B27]/20 hover:border-[#F7D774]/60 transition-all duration-500 flex flex-col overflow-hidden shadow-xl shadow-black/50"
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
              </ScrollRevealUp>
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
              <ScrollRevealUp direction="left" delayMs={0}>
                <p className="font-display text-2xl text-[#F5F2EB]">Bữa Trưa Tại</p>
              </ScrollRevealUp>
              <ScrollRevealUp direction="left" delayMs={100}>
                <div className="ribbon-crimson-left px-4 py-2 max-w-sm">
                  <span className="font-display text-2xl sm:text-3xl text-[#FFFFFF] tracking-wider uppercase">
                    JAPA RESTAURANT
                  </span>
                </div>
              </ScrollRevealUp>
              <ScrollRevealUp direction="left" delayMs={200}>
                <p className="font-script text-gold-foil text-5xl sm:text-6xl leading-tight">
                  Thưởng Thức Trọn Vẹn
                </p>
              </ScrollRevealUp>
              <ScrollRevealUp direction="left" delayMs={300}>
                <p className="text-sm text-[#D6CBB9] leading-relaxed">
                  Một chút phong vị Nhật Bản, một phần cơm nóng hổi và những hương vị được kết hợp
                  hài hòa: <strong className="text-[#FDE68A]">Cơm gà giòn phủ cà ri</strong>,{' '}
                  <strong className="text-[#FDE68A]">Chảo bò nóng TERIYAKI</strong>,{' '}
                  <strong className="text-[#FDE68A]">Cơm sườn xào chua ngọt</strong>,{' '}
                  <strong className="text-[#FDE68A]">Cơm tôm sốt mắm tỏi</strong>,{' '}
                  <strong className="text-[#FDE68A]">Cơm cá thu Nhật</strong> &amp; các tô{' '}
                  <strong className="text-[#FDE68A]">JAPA BOWL</strong> trứ danh.
                </p>
              </ScrollRevealUp>

              <ScrollRevealUp direction="left" delayMs={400}>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => nav('menu')}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-semibold uppercase tracking-widest cursor-pointer"
                  >
                    <span>Đặt Cơm Trưa &amp; Japa Bowl</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </ScrollRevealUp>
            </div>

            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {lunchHighlights.map((dish, idx) => (
                <ScrollRevealUp key={dish.id} delayMs={(idx % 3) * 110}>
                  <div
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
                </ScrollRevealUp>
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
            <ScrollRevealUp direction="left" delayMs={60} className="lg:col-span-6">
              <div className="relative">
                <div className="p-2.5 border border-[#D49B27]/35 bg-[#140D0A] shadow-2xl">
                  <img
                    src="/assets/dishes/sushi-bar-chefs.jpg"
                    alt="Đội ngũ đầu bếp tại quầy Sushi Bar JAPA Đà Nẵng"
                    className="w-full aspect-[16/11] object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -right-3 ribbon-crimson-right px-5 py-2.5 shadow-xl border border-[#D49B27]/40">
                  <p className="font-display text-base text-[#FFFFFF]">
                    Không Gian Bếp Nhật &bull; JAPA Restaurant
                  </p>
                </div>
              </div>
            </ScrollRevealUp>

            <div className="lg:col-span-6 space-y-5">
              <ScrollRevealUp direction="right" delayMs={80}>
                <p className="font-jp text-xs text-[#F7D774] tracking-[0.25em]">
                  食文化 &bull; TINH THẦN ẨM THỰC JAPA
                </p>
              </ScrollRevealUp>
              <ScrollRevealUp direction="right" delayMs={180}>
                <h2 className="font-display text-3xl sm:text-5xl text-[#FFFFFF] leading-tight">
                  Tinh Thần{' '}
                  <span className="font-script text-gold-foil text-5xl sm:text-6xl font-bold block sm:inline">
                    Ẩm Thực JAPA
                  </span>
                </h2>
              </ScrollRevealUp>
              <div className="space-y-3.5 text-sm sm:text-base text-[#CFC4B5] leading-relaxed">
                <ScrollRevealUp direction="right" delayMs={280}>
                  <p>
                    JAPA bắt đầu từ hình ảnh{' '}
                    <strong className="text-[#FDE68A]">một chiếc thuyền</strong> &ndash; biểu tượng
                    của những chuyến đi, của biển cả và hành trình tìm kiếm những điều tươi ngon. Từ
                    hình ảnh giản dị ấy, JAPA được tạo nên với mong muốn mang đến một trải nghiệm ẩm
                    thực chân thật, gần gũi và đáng nhớ.
                  </p>
                </ScrollRevealUp>
                <ScrollRevealUp direction="right" delayMs={380}>
                  <p>
                    JAPA lấy cảm hứng từ{' '}
                    <strong className="text-[#FDE68A]">tinh thần Yakiniku</strong> &ndash; nghệ
                    thuật nướng của Nhật Bản, nơi ngọn lửa được dùng để tôn lên hương vị tự nhiên và
                    chất lượng của nguyên liệu.
                  </p>
                </ScrollRevealUp>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          6. GUEST REVIEWS & FEEDBACK MAILBOX (DYNAMIC MONGODB)
         ==================================================================== */}
      <section className="py-20 bg-japa-wood border-t border-[#D49B27]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <p className="font-display text-lg text-[#FDE68A] tracking-widest uppercase">
              {reviews.length > 0
                ? `Đánh Giá ${avgRating.toFixed(1)} ★ Từ ${reviews.length} Thực Khách`
                : 'Hộp Thư Góp Ý & Đánh Giá Thực Khách'}
            </p>
            <h2 className="font-script text-gold-foil text-5xl sm:text-6xl font-bold">
              Cảm Nhận Thực Khách
            </h2>
            <GoldKnotDivider className="pt-1" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Review Submission Mailbox Form */}
            <form
              onSubmit={handleSubmitReview}
              className="lg:col-span-5 bg-[#0F0907] border border-[#D49B27]/30 p-6 sm:p-7 space-y-4"
            >
              <div className="space-y-1 border-b border-white/10 pb-3.5">
                <p className="font-jp text-[11px] text-[#D49B27] tracking-[0.2em]">お客様の声</p>
                <h3 className="font-display text-2xl text-[#FFFFFF]">Gửi Cảm Nhận Của Bạn</h3>
                <p className="text-xs text-[#9C8F7E]">
                  Mỗi đánh giá chân thật giúp JAPA phục vụ quý khách ngày một tốt hơn.
                </p>
              </div>

              {/* Interactive Star Rating */}
              <div className="space-y-1.5">
                <label className="text-xs text-[#C7BEB0]">Mức độ hài lòng</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (reviewHoverRating || reviewRating);
                    return (
                      <button
                        type="button"
                        key={star}
                        onMouseEnter={() => setReviewHoverRating(star)}
                        onMouseLeave={() => setReviewHoverRating(0)}
                        onClick={() => setReviewRating(star)}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                        aria-label={`Đánh giá ${star} sao`}
                      >
                        <Star
                          className={`w-6 h-6 ${
                            active ? 'text-[#F7D774] fill-current' : 'text-[#4A4038]'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs text-[#FDE68A] font-medium">
                    {reviewRating}/5 sao
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#C7BEB0]">Tên của bạn *</label>
                  <input
                    type="text"
                    required
                    value={reviewName}
                    onChange={(e) => setReviewName(e.target.value)}
                    placeholder="Nhập tên của bạn..."
                    className="w-full bg-[#0A0605] border border-white/15 focus:border-[#F7D774] px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#C7BEB0]">Trải nghiệm</label>
                  <select
                    value={reviewVisitType}
                    onChange={(e) => setReviewVisitType(e.target.value)}
                    className="w-full bg-[#0A0605] border border-white/15 focus:border-[#F7D774] px-3 py-2 text-xs text-white focus:outline-none"
                  >
                    <option>Dùng bữa tại 187 Đường 30/4</option>
                    <option>Đặt giao hàng trực tuyến</option>
                    <option>Tiệc nhóm / Gia đình</option>
                    <option>Tự đến lấy tại quán</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-[#C7BEB0]">Chia sẻ cảm nhận *</label>
                <textarea
                  rows={4}
                  required
                  minLength={5}
                  maxLength={600}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Món ăn, hương vị, không gian hoặc dịch vụ tại JAPA..."
                  className="w-full bg-[#0A0605] border border-white/15 focus:border-[#F7D774] px-3 py-2.5 text-xs text-white focus:outline-none resize-none"
                />
              </div>

              {reviewFeedback && (
                <div
                  className={`p-3 text-xs border flex items-center gap-2 ${
                    reviewFeedback.type === 'ok'
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                      : 'bg-red-950/50 border-red-500/40 text-red-200'
                  }`}
                >
                  {reviewFeedback.type === 'ok' && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  <span>{reviewFeedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={reviewSubmitting}
                className="w-full py-3 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{reviewSubmitting ? 'Đang gửi...' : 'Gửi Đánh Giá'}</span>
              </button>
            </form>

            {/* Right: Real Reviews List or Empty Mailbox State */}
            <div className="lg:col-span-7">
              {reviews.length === 0 ? (
                <div className="h-full min-h-[340px] bg-[#0F0907]/80 border border-dashed border-[#D49B27]/30 p-10 flex flex-col items-center justify-center text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#D49B27]/10 border border-[#D49B27]/35 flex items-center justify-center text-[#F7D774]">
                    <MessageSquareQuote className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5 max-w-md">
                    <h3 className="font-display text-2xl text-[#FAF7F2]">
                      Hộp Thư Đánh Giá Đang Trống
                    </h3>
                    <p className="text-xs text-[#9C8F7E] leading-relaxed">
                      Chưa có đánh giá nào được gửi lên. Hãy là thực khách đầu tiên chia sẻ trải
                      nghiệm của bạn về hương vị và dịch vụ tại JAPA Restaurant Đà Nẵng!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {reviews.map((review) => (
                    <div
                      key={review.id}
                      className="p-6 bg-[#0F0907] border border-[#D49B27]/25 flex flex-col justify-between gap-5"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex gap-1 text-[#F7D774]">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < review.rating ? 'fill-current' : 'text-[#4A4038]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] text-[#7E7163]">
                            {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>
                        <p className="text-sm text-[#E2D8C9] leading-relaxed italic">
                          “{review.comment}”
                        </p>
                      </div>
                      <div className="pt-3.5 border-t border-[#D49B27]/15">
                        <p className="font-display text-lg text-[#FDE68A] font-semibold">
                          {review.customerName}
                        </p>
                        <p className="text-xs text-[#9C8F7E]">{review.visitType}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
