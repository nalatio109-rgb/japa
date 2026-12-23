import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Star,
  Plus,
  Send,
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

  const heroRunwayRef = useRef<HTMLDivElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const video1LayerRef = useRef<HTMLDivElement | null>(null);
  const video2LayerRef = useRef<HTMLDivElement | null>(null);
  const video3LayerRef = useRef<HTMLDivElement | null>(null);
  const video4LayerRef = useRef<HTMLDivElement | null>(null);
  const video1ElRef = useRef<HTMLVideoElement | null>(null);
  const video2ElRef = useRef<HTMLVideoElement | null>(null);
  const video3ElRef = useRef<HTMLVideoElement | null>(null);
  const video4ElRef = useRef<HTMLVideoElement | null>(null);
  const video2StartedRef = useRef<boolean>(false);
  const video3StartedRef = useRef<boolean>(false);
  const video4StartedRef = useRef<boolean>(false);
  const brandTriggerRef = useRef<HTMLElement | null>(null);
  const brandWordmarkRef = useRef<HTMLDivElement | null>(null);
  const momentsRunwayRef = useRef<HTMLDivElement | null>(null);
  const momentsStageRef = useRef<HTMLDivElement | null>(null);
  const momentTileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeHeroVideo, setActiveHeroVideo] = useState<1 | 2 | 3 | 4>(1);
  const [endedVideo, setEndedVideo] = useState<Record<1 | 2 | 3 | 4, boolean>>({
    1: false,
    2: false,
    3: false,
    4: false,
  });
  const [brandQuoteVisible, setBrandQuoteVisible] = useState(false);

  const brandQuoteWords: { text: string; highlight?: boolean }[] = [
    { text: 'JAPA' },
    { text: 'bắt' },
    { text: 'đầu' },
    { text: 'từ' },
    { text: 'hình' },
    { text: 'ảnh' },
    { text: 'một', highlight: true },
    { text: 'chiếc', highlight: true },
    { text: 'thuyền', highlight: true },
    { text: '–' },
    { text: 'biểu' },
    { text: 'tượng' },
    { text: 'của' },
    { text: 'những' },
    { text: 'chuyến' },
    { text: 'đi,' },
    { text: 'của' },
    { text: 'biển' },
    { text: 'cả' },
    { text: 'và' },
    { text: 'hành' },
    { text: 'trình' },
    { text: 'tìm' },
    { text: 'kiếm' },
    { text: 'những' },
    { text: 'điều' },
    { text: 'tươi' },
    { text: 'ngon.' },
  ];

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

      const runwayEl = heroRunwayRef.current;
      if (runwayEl && isWide) {
        const scrollable = Math.max(1, runwayEl.offsetHeight - vh);
        targetHeroProgress = Math.min(1, Math.max(0, window.scrollY / scrollable));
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
      const v1El = video1LayerRef.current;
      const v2El = video2LayerRef.current;
      const v3El = video3LayerRef.current;
      const v4El = video4LayerRef.current;

      if (heroEl) {
        if (isWide) {
          // Phase 1 (0.03 -> 0.21): crossfade Video 1 -> Video 2
          const cross12Raw = Math.min(1, Math.max(0, (heroP - 0.03) / 0.18));
          const cross12 = cross12Raw * cross12Raw * (3 - 2 * cross12Raw);

          // Phase 2 (0.30 -> 0.48): crossfade Video 2 -> Video 3
          const cross23Raw = Math.min(1, Math.max(0, (heroP - 0.30) / 0.18));
          const cross23 = cross23Raw * cross23Raw * (3 - 2 * cross23Raw);

          // Phase 3 (0.57 -> 0.75): crossfade Video 3 -> Video 4
          const cross34Raw = Math.min(1, Math.max(0, (heroP - 0.57) / 0.18));
          const cross34 = cross34Raw * cross34Raw * (3 - 2 * cross34Raw);

          if (v1El) v1El.style.opacity = (1 - cross12).toFixed(4);
          if (v2El) v2El.style.opacity = (cross12 * (1 - cross23)).toFixed(4);
          if (v3El) v3El.style.opacity = (cross23 * (1 - cross34)).toFixed(4);
          if (v4El) v4El.style.opacity = cross34.toFixed(4);

          // Trigger Video 2 playback from start as user scrolls into it
          if (cross12 >= 0.2 && !video2StartedRef.current) {
            video2StartedRef.current = true;
            setEndedVideo((prev) => ({ ...prev, 2: false }));
            const v2 = video2ElRef.current;
            if (v2) {
              v2.currentTime = 0;
              void v2.play().catch(() => {});
            }
          } else if (cross12 < 0.05 && video2StartedRef.current) {
            video2StartedRef.current = false;
            const v2 = video2ElRef.current;
            if (v2) {
              v2.pause();
              v2.currentTime = 0;
            }
          }

          // Trigger Video 3 playback from start as user scrolls into it
          if (cross23 >= 0.2 && !video3StartedRef.current) {
            video3StartedRef.current = true;
            setEndedVideo((prev) => ({ ...prev, 3: false }));
            const v3 = video3ElRef.current;
            if (v3) {
              v3.currentTime = 0;
              void v3.play().catch(() => {});
            }
          } else if (cross23 < 0.05 && video3StartedRef.current) {
            video3StartedRef.current = false;
            const v3 = video3ElRef.current;
            if (v3) {
              v3.pause();
              v3.currentTime = 0;
            }
          }

          // Trigger Video 4 playback from start as user scrolls into it
          if (cross34 >= 0.2 && !video4StartedRef.current) {
            video4StartedRef.current = true;
            setEndedVideo((prev) => ({ ...prev, 4: false }));
            const v4 = video4ElRef.current;
            if (v4) {
              v4.currentTime = 0;
              void v4.play().catch(() => {});
            }
          } else if (cross34 < 0.05 && video4StartedRef.current) {
            video4StartedRef.current = false;
            const v4 = video4ElRef.current;
            if (v4) {
              v4.pause();
              v4.currentTime = 0;
            }
          }

          setActiveHeroVideo((prev) => {
            const next: 1 | 2 | 3 | 4 =
              cross34 >= 0.5 ? 4 : cross23 >= 0.5 ? 3 : cross12 >= 0.5 ? 2 : 1;
            return prev === next ? prev : next;
          });

          // Phase 4 (0.86 -> 1.0): dissolve Hero smoothly into giant JAPA wordmark
          const fadeRaw = Math.min(1, Math.max(0, (heroP - 0.86) / 0.14));
          const heroSmooth = fadeRaw * fadeRaw * (3 - 2 * fadeRaw);
          const opacity = 1 - heroSmooth;
          heroEl.style.opacity = opacity.toFixed(4);
          heroEl.style.pointerEvents = opacity < 0.08 ? 'none' : '';
        } else {
          if (v1El) v1El.style.opacity = '1';
          if (v2El) v2El.style.opacity = '0';
          if (v3El) v3El.style.opacity = '0';
          if (v4El) v4El.style.opacity = '0';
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

        // Trigger word-by-word quote reveal AFTER the logo has appeared prominently
        if (brandP >= 0.72) {
          setBrandQuoteVisible((prev) => (prev ? prev : true));
        } else if (brandP < 0.22) {
          setBrandQuoteVisible((prev) => (prev ? false : prev));
        }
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

  // Sticky scroll-driven zoom-out & assemble choreography for "Khoảnh khắc tại JAPA" (Desktop)
  useEffect(() => {
    const tileConfigs = [
      // 0: Col 1 top (Quầy Bếp Gỗ)
      { dx: -115, dy: -65, scaleAdd: 0.55, rot: -3.5, minOpacity: 0.45, stagger: 0.12, z: 10 },
      // 1: Col 1 bottom (Quầy Sushi Bar)
      { dx: -125, dy: 75, scaleAdd: 0.52, rot: 3, minOpacity: 0.45, stagger: 0.16, z: 10 },
      // 2: Col 2 top (Bàn tiệc nướng/sushi — balanced hero close-up)
      { dx: 70, dy: 45, scaleAdd: 0.9, rot: -1, minOpacity: 1, stagger: 0, z: 30 },
      // 3: Col 2 bottom (Lẩu bò cay)
      { dx: -30, dy: 85, scaleAdd: 0.62, rot: 2, minOpacity: 0.65, stagger: 0.08, z: 15 },
      // 4: Col 3 top (Quầy hải sản)
      { dx: 30, dy: -80, scaleAdd: 0.62, rot: -2, minOpacity: 0.65, stagger: 0.08, z: 15 },
      // 5: Col 3 bottom (Set Sashimi Đặc Biệt — balanced hero #2)
      { dx: -65, dy: -45, scaleAdd: 0.85, rot: 1, minOpacity: 0.9, stagger: 0.04, z: 20 },
      // 6: Col 4 top (Không Gian Sảnh)
      { dx: 120, dy: -70, scaleAdd: 0.55, rot: 3.5, minOpacity: 0.45, stagger: 0.13, z: 10 },
      // 7: Col 4 bottom (Sashimi Khói Lạnh)
      { dx: 115, dy: 75, scaleAdd: 0.52, rot: -3, minOpacity: 0.45, stagger: 0.17, z: 10 },
    ];

    let rafId = 0;
    let lastTime = 0;
    let targetP = 0;
    let currentP = 0;

    const computeTarget = () => {
      const runway = momentsRunwayRef.current;
      if (!runway || window.innerWidth < 768) {
        targetP = 1;
        return;
      }
      const rect = runway.getBoundingClientRect();
      const scrollSpan = Math.max(1, runway.offsetHeight - window.innerHeight);
      targetP = Math.min(1, Math.max(0, -rect.top / scrollSpan));
    };

    const applyMomentStyles = (p: number) => {
      const stageEl = momentsStageRef.current;

      if (window.innerWidth < 768) {
        if (stageEl) stageEl.style.transform = '';
        momentTileRefs.current.forEach((el) => {
          if (!el) return;
          el.style.transform = '';
          el.style.opacity = '';
        });
        return;
      }

      // 0 -> 0.85: balanced zoom-out into exact 4-column collage; 0.85 -> 1.0: hold assembled
      const assembleRaw = Math.min(1, p / 0.85);
      const stageEase = assembleRaw * assembleRaw * (3 - 2 * assembleRaw);
      const stageScale = 1 + 0.55 * (1 - stageEase);

      if (stageEl) {
        stageEl.style.transform = `scale3d(${stageScale.toFixed(4)}, ${stageScale.toFixed(4)}, 1)`;
      }

      tileConfigs.forEach((cfg, idx) => {
        const el = momentTileRefs.current[idx];
        if (!el) return;
        const localRaw = Math.min(
          1,
          Math.max(0, (assembleRaw - cfg.stagger) / Math.max(0.01, 1 - cfg.stagger))
        );
        const ease = localRaw * localRaw * (3 - 2 * localRaw);
        const inv = 1 - ease;
        const tx = cfg.dx * inv;
        const ty = cfg.dy * inv;
        const sc = 1 + cfg.scaleAdd * inv;
        const rot = cfg.rot * inv;
        const op = cfg.minOpacity + (1 - cfg.minOpacity) * Math.min(1, ease * 1.45);

        el.style.position = 'relative';
        el.style.zIndex = inv > 0.05 ? String(cfg.z) : '1';
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale3d(${sc.toFixed(4)}, ${sc.toFixed(4)}, 1) rotate(${rot.toFixed(2)}deg)`;
        el.style.opacity = op.toFixed(4);
      });
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
      lastTime = now;

      computeTarget();
      const factor = 1 - Math.exp(-6.8 * dt);
      currentP += (targetP - currentP) * factor;

      const settled = Math.abs(targetP - currentP) < 0.0005;
      if (settled) currentP = targetP;

      applyMomentStyles(currentP);

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    computeTarget();
    currentP = targetP;
    applyMomentStyles(currentP);

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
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
        {/* ==================== MOBILE-ONLY HERO (< 768px) ==================== */}
        <section className="md:hidden relative min-h-[100dvh] flex flex-col justify-between overflow-hidden bg-[#0A0605] pt-[74px] pb-10">
          {/* Real JAPA Lantern Background */}
          <div className="absolute inset-0 overflow-hidden bg-[#0A0605]">
            <img
              src="/assets/hero-izakaya-lanterns.jpg"
              alt="Không gian đèn lồng Nhật Bản tại JAPA Restaurant Đà Nẵng"
              className="w-full h-full object-cover object-[center_30%] brightness-90 contrast-[1.04]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0605] via-[#0A0605]/45 to-[#0A0605]/55" />
          </div>

          {/* Top-Right Compact Featured Platter Card — Outside-In from Right */}
          <div className="relative z-10 px-5 w-full flex justify-end">
            <div
              onClick={() => nav('menu')}
              style={{ animationDelay: '120ms' }}
              className="animate-hero-right w-[62%] max-w-[230px] bg-[#0E0907]/95 border border-[#D49B27]/55 overflow-hidden shadow-2xl shadow-black/80 cursor-pointer"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#0A0605]">
                <img
                  src="/assets/dishes/hero-sushi-garden.jpg"
                  alt="Món nổi bật tại JAPA Restaurant"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="px-3 py-1.5 flex items-center justify-between border-t border-[#D49B27]/25 bg-[#0A0605]">
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#D6C6AE]">
                  Món Nổi Bật
                </span>
                <ArrowRight className="w-3 h-3 text-[#D49B27]" />
              </div>
            </div>
          </div>

          {/* Bottom Brand & CTAs — Staggered Bottom-to-Top Reveal */}
          <div className="relative z-10 px-5 w-full mt-auto pt-8">
            <div className="space-y-3.5">
              <div
                style={{ animationDelay: '160ms' }}
                className="animate-hero-up inline-flex items-center gap-2 px-3 py-1 bg-[#0A0605]/75 border border-[#D49B27]/50 text-[11px] text-[#F7D774] tracking-wide"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <span>Mở cửa 10:00 – 22:00 &bull; Đà Nẵng</span>
              </div>

              <div style={{ animationDelay: '280ms' }} className="animate-hero-up">
                <h1 className="font-display font-bold text-[30px] leading-tight text-[#FAF5EC] whitespace-nowrap">
                  Hương Vị Nhật Bản
                  <span className="block text-[22px] font-medium text-[#E2B857] mt-1">
                    Sushi &amp; Lẩu Nướng BBQ
                  </span>
                </h1>
              </div>

              <div
                style={{ animationDelay: '400ms' }}
                className="animate-hero-up flex items-center gap-2.5 pt-1"
              >
                <button
                  type="button"
                  onClick={() => nav('reserve')}
                  className="shrink-0 py-3 px-5 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-[11px] font-bold uppercase tracking-[0.14em] whitespace-nowrap text-center cursor-pointer shadow-lg shadow-[#B91C1C]/35"
                >
                  Đặt Bàn
                </button>
                <button
                  type="button"
                  onClick={() => nav('menu')}
                  className="flex-1 py-3 px-3 bg-[#0A0605]/75 hover:bg-[#D49B27] border border-[#D49B27]/65 text-[#FDE68A] hover:text-[#0A0605] text-[11px] font-semibold uppercase tracking-[0.1em] whitespace-nowrap text-center cursor-pointer"
                >
                  Khám Phá Thực Đơn
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== DESKTOP 4-VIDEO HERO (>= 768px — UNCHANGED) ==================== */}
        <div ref={heroRunwayRef} className="hidden md:block relative md:h-[410vh] bg-[#0A0605]">
          <section
            ref={heroSectionRef}
            style={{ transform: 'translate3d(0, 0, 0)' }}
            className="relative h-screen min-h-[100dvh] md:sticky md:top-0 md:z-0 overflow-hidden bg-[#0A0605] pt-20 will-change-[opacity]"
          >
            {/* Hero Full-Frame Video Stage (Video 1 -> Video 2 -> Video 3 -> Video 4) */}
            <div className="absolute inset-x-0 top-[68px] sm:top-[76px] bottom-0 flex items-center justify-center overflow-hidden bg-[#0A0605]">
              <div className="relative h-full max-w-full flex items-center justify-center overflow-hidden">
                {/* Video 1 (Plays once then holds final frame until user scrolls) */}
                <div
                  ref={video1LayerRef}
                  className="h-full flex items-center justify-center will-change-[opacity]"
                >
                  <video
                    ref={video1ElRef}
                    src="/assets/video/video1.mp4"
                    poster="/assets/hero-izakaya-lanterns.jpg"
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    onEnded={() => setEndedVideo((prev) => ({ ...prev, 1: true }))}
                    className="h-full w-auto max-w-full object-contain scale-[1.08] brightness-110"
                  />
                </div>

                {/* Video 2 (Starts playing smoothly when user scrolls past Video 1) */}
                <div
                  ref={video2LayerRef}
                  style={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center will-change-[opacity]"
                >
                  <video
                    ref={video2ElRef}
                    src="/assets/video/video2.mp4"
                    muted
                    playsInline
                    preload="auto"
                    onEnded={() => setEndedVideo((prev) => ({ ...prev, 2: true }))}
                    className="h-full w-auto max-w-full object-contain scale-[1.08] brightness-110"
                  />
                </div>

                {/* Video 3 (Starts playing smoothly when user scrolls past Video 2) */}
                <div
                  ref={video3LayerRef}
                  style={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center will-change-[opacity]"
                >
                  <video
                    ref={video3ElRef}
                    src="/assets/video/video3.mp4"
                    muted
                    playsInline
                    preload="auto"
                    onEnded={() => setEndedVideo((prev) => ({ ...prev, 3: true }))}
                    className="h-full w-auto max-w-full object-contain scale-[1.08] brightness-110"
                  />
                </div>

                {/* Video 4 (Starts playing smoothly when user scrolls past Video 3; loops back to Video 1 when finished) */}
                <div
                  ref={video4LayerRef}
                  style={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center will-change-[opacity]"
                >
                  <video
                    ref={video4ElRef}
                    src="/assets/video/video4.mp4"
                    muted
                    playsInline
                    preload="auto"
                    onEnded={() => {
                      const runway = heroRunwayRef.current;
                      const scrollable = runway
                        ? Math.max(0, runway.offsetHeight - window.innerHeight)
                        : 0;
                      // Return to Video 1 whenever user is still within the Hero runway
                      if (scrollable === 0 || window.scrollY <= scrollable * 0.99) {
                        setEndedVideo({ 1: false, 2: false, 3: false, 4: false });
                        const v1 = video1ElRef.current;
                        if (v1) {
                          v1.currentTime = 0;
                          void v1.play().catch(() => {});
                        }
                        // Keep started refs true during upward scroll so applyStyles won't re-play v2/v3/v4 on the way back to 0
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      } else {
                        setEndedVideo((prev) => ({ ...prev, 4: true }));
                      }
                    }}
                    className="h-full w-auto max-w-full object-contain scale-[1.08] brightness-110"
                  />
                </div>

                {/* Soft left & right edge feathering so video blends seamlessly into #0A0605 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-24 z-10 bg-gradient-to-r from-[#0A0605] via-[#0A0605]/60 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-24 z-10 bg-gradient-to-l from-[#0A0605] via-[#0A0605]/60 to-transparent"
                />

                {/* Top-left Sushi Icon & Open Status Corner Badge */}
                <div className="absolute top-0.5 left-2 sm:top-1 sm:left-4 z-20 flex items-center gap-2 sm:gap-3 px-2.5 py-1.5 sm:px-4 sm:py-2.5 bg-[#0E0907] border border-[#D49B27]/60 shadow-2xl shadow-black/90">
                  {/* Custom Sushi Nigiri & Chopsticks SVG Icon */}
                  <span className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#1C120D] border border-[#D49B27]/50 flex items-center justify-center shrink-0">
                    <svg
                      viewBox="0 0 36 36"
                      className="w-5 h-5 sm:w-6 sm:h-6"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      {/* Rice base */}
                      <rect x="6" y="18" width="24" height="10" rx="5" fill="#FBF5EB" />
                      {/* Salmon nigiri topping */}
                      <path
                        d="M5 19.5C5 14.8 10.2 12 18 12C25.8 12 31 14.8 31 19.5C31 21 29.8 22 28 22H8C6.2 22 5 21 5 19.5Z"
                        fill="#E8623C"
                      />
                      {/* Salmon marbling lines */}
                      <path
                        d="M11 14.2L13.5 21M16.5 13L19 21M22 13.6L24.5 21"
                        stroke="#FDE6C4"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        opacity="0.85"
                      />
                      {/* Nori seaweed band */}
                      <rect x="15.5" y="12.5" width="5" height="15.5" rx="1" fill="#18120F" />
                      {/* Gold chopsticks resting on top */}
                      <path
                        d="M7 9.5L29 6.5M8 11.5L29.5 9.2"
                        stroke="#F7D774"
                        strokeWidth="1.3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <div className="leading-tight">
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                      </span>
                      <span className="font-jp text-[10px] sm:text-[11px] text-[#F7D774] tracking-wider sm:tracking-widest">
                        食文化 &bull; JAPA SUSHI
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#F5EFE6] font-medium mt-0.5">
                      Mở cửa 10:00 – 22:00
                    </p>
                  </div>
                </div>

                {/* Bottom-center Scene Switcher Indicator (01 / 02 / 03) */}
                <div className="hidden md:flex flex-col items-center gap-1.5 absolute bottom-4 left-1/2 -translate-x-1/2 z-20">
                  {endedVideo[activeHeroVideo] && (
                    <span className="text-[10px] uppercase tracking-[0.22em] text-[#F7D774] animate-pulse bg-[#0A0605]/75 px-3 py-1 border border-[#D49B27]/35">
                      Lăn chuột để xem tiếp ↓
                    </span>
                  )}
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0A0605]/80 border border-[#D49B27]/35 backdrop-blur-xs">
                    {([1, 2, 3, 4] as const).map((scene, idx) => (
                      <React.Fragment key={scene}>
                        {idx > 0 && <span className="w-3 h-px bg-[#D49B27]/40" />}
                        <button
                          type="button"
                          onClick={() => {
                            const runway = heroRunwayRef.current;
                            const scrollable = runway
                              ? Math.max(0, runway.offsetHeight - window.innerHeight)
                              : 0;
                            setEndedVideo((prev) => ({ ...prev, [scene]: false }));
                            const videoMap = {
                              1: { el: video1ElRef.current, ratio: 0 },
                              2: { el: video2ElRef.current, ratio: 0.25 },
                              3: { el: video3ElRef.current, ratio: 0.52 },
                              4: { el: video4ElRef.current, ratio: 0.8 },
                            }[scene];
                            if (videoMap.el) {
                              videoMap.el.currentTime = 0;
                              void videoMap.el.play().catch(() => {});
                            }
                            window.scrollTo({
                              top: Math.round(scrollable * videoMap.ratio),
                              behavior: 'smooth',
                            });
                          }}
                          className={`px-2 py-0.5 text-[10px] font-mono tracking-widest transition-colors cursor-pointer ${
                            activeHeroVideo === scene
                              ? 'bg-[#D49B27] text-[#0A0605] font-bold'
                              : 'text-[#B8AA99] hover:text-[#F7D774]'
                          }`}
                        >
                          0{scene}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Bottom-right Distinctive Interactive Reservation Pill */}
                <button
                  type="button"
                  onClick={() => nav('reserve')}
                  className="group absolute bottom-0 right-2 sm:bottom-0 sm:right-3 z-20 flex items-center gap-2 sm:gap-3 pl-3 pr-2.5 py-2 sm:pl-4 sm:pr-3.5 sm:py-2.5 bg-[#0E0907] hover:bg-[#1A0D0A] border border-[#D49B27]/65 hover:border-[#F7D774] shadow-2xl shadow-black/90 transition-all cursor-pointer"
                >
                  <span className="text-left leading-tight">
                    <span className="block text-[8px] sm:text-[9px] uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#F7D774]">
                      Ưu đãi đặt trước
                    </span>
                    <span className="block font-display text-xs sm:text-base text-[#FFFFFF] tracking-wide">
                      Đặt Bàn &bull; Tặng Hàu Nướng
                    </span>
                  </span>
                  <span className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-[#B91C1C] group-hover:bg-[#991B1B] text-white transition-colors">
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Scroll-Scrubbed Giant Brand Wordmark Reveal (Tohoku-style: scrolls up while zooming 0.38 -> 1 & fading 0 -> 1) */}
        <section
          ref={brandTriggerRef}
          className="relative z-10 bg-[#0A0605] pt-10 pb-24 sm:pt-14 sm:pb-32 lg:pt-16 lg:pb-36 overflow-x-clip"
        >

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center">
            <div
              ref={brandWordmarkRef}
              style={{
                opacity: 0,
                transform: 'translate3d(0, 18px, 0) scale3d(0.38, 0.38, 1)',
                backfaceVisibility: 'hidden',
              }}
              className="inline-flex items-center sm:items-stretch justify-center gap-3 sm:gap-7 lg:gap-10 select-none will-change-[transform,opacity]"
            >
              {/* Left block: JAPA + crimson sans-serif RESTAURANT evenly stretched directly underneath like the official logo */}
              <div className="flex flex-col items-stretch justify-center sm:justify-between">
                <span className="font-editorial font-bold uppercase tracking-[0.14em] -mr-[0.14em] text-[clamp(3.6rem,15vw,13.5rem)] leading-[0.86] text-[#FFFFFF]">
                  JAPA
                </span>
                <div
                  aria-label="RESTAURANT"
                  className="mt-1 sm:mt-3.5 lg:mt-4 w-[76%] mx-auto flex items-center justify-between font-sans font-medium uppercase text-[clamp(0.65rem,2.3vw,2rem)] leading-none text-[#E02424]"
                >
                  {'RESTAURANT'.split('').map((char, idx) => (
                    <span key={idx}>{char}</span>
                  ))}
                </div>
              </div>

              {/* Right block: Vertical gold-framed Japanese seal matching combined height of JAPA + RESTAURANT */}
              <div
                aria-hidden="true"
                className="flex flex-col items-center justify-between px-2 py-1.5 sm:px-5 sm:py-3.5 lg:px-6 lg:py-4 rounded-lg sm:rounded-xl border-[1.5px] sm:border-2 border-[#D49B27]/90 bg-[#0E0806] shadow-[0_0_32px_rgba(185,28,28,0.28)]"
              >
                <span className="font-jp text-[clamp(0.85rem,2.8vw,2.65rem)] leading-[1.12] font-medium text-[#F7D774] tracking-wider">
                  食<br />文<br />化
                </span>
                <span className="mt-1.5 sm:mt-3 w-3 h-3 sm:w-6 sm:h-6 lg:w-8 lg:h-8 rounded-full bg-[#DC2626]" />
              </div>
            </div>

            <div className="mt-10 sm:mt-14 max-w-2xl text-center">
              <div
                style={{ transitionDelay: brandQuoteVisible ? '80ms' : '0ms' }}
                className={`h-px bg-gradient-to-r from-transparent via-[#D49B27]/80 to-transparent mx-auto mb-5 transition-all duration-700 ${
                  brandQuoteVisible ? 'w-20 opacity-100' : 'w-0 opacity-0'
                }`}
              />
              <p className="font-display italic text-base sm:text-2xl text-[#E7DEC8] leading-relaxed tracking-wide px-2 sm:px-0">
                {(() => {
                  let charCounter = 0;
                  return brandQuoteWords.map((word, wordIdx) => (
                    <span
                      key={wordIdx}
                      className={`inline-block whitespace-nowrap mr-[0.28em] ${
                        word.highlight ? 'text-[#F7D774] not-italic font-semibold' : ''
                      }`}
                    >
                      {Array.from(word.text).map((char, charIdx) => {
                        const myIndex = charCounter++;
                        return (
                          <span
                            key={charIdx}
                            style={{
                              animationDelay: brandQuoteVisible
                                ? `${140 + myIndex * 26 + (myIndex % 3) * 18}ms`
                                : '0ms',
                            }}
                            className={`word-reveal-up ${brandQuoteVisible ? 'is-visible' : ''}`}
                          >
                            {char}
                          </span>
                        );
                      })}
                    </span>
                  ));
                })()}
              </p>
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
                <div className="ribbon-crimson-left px-3.5 sm:px-4 py-1.5 inline-block">
                  <span className="font-display text-xs sm:text-base tracking-[0.14em] sm:tracking-[0.16em] text-[#FFFFFF] uppercase">
                    Tuyệt Tác Trứ Danh Tại JAPA
                  </span>
                </div>
                <h2 className="font-display text-2xl sm:text-5xl text-[#FFFFFF] leading-tight">
                  <span className="block sm:inline">Tinh Hoa </span>
                  <span className="font-script text-gold-foil text-[25px] sm:text-6xl font-bold sm:px-1 whitespace-nowrap">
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
                className="group hidden md:inline-flex self-start md:self-auto items-center gap-2.5 px-6 py-3 border border-[#D49B27]/55 text-xs uppercase tracking-[0.18em] whitespace-nowrap text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] transition-all cursor-pointer"
              >
                <span>Xem Đầy Đủ {menuItems.length} Món Có Giá</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </ScrollRevealUp>

          {/* Mobile-only 2-column compact rounded card grid (< 768px) */}
          <div className="grid grid-cols-2 gap-3.5 md:hidden">
            {featuredDishes.map((dish, idx) => (
              <ScrollRevealUp key={dish.id} delayMs={(idx % 2) * 100} className="h-full">
                <article className="h-full bg-[#120C09] border border-[#D49B27]/25 rounded-xl overflow-hidden flex flex-col shadow-xl shadow-black/50">
                  <div
                    onClick={() => onSelectDish(dish)}
                    className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-[#0A0605]"
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="px-2.5 pt-2 pb-2 flex-1 flex flex-col justify-between gap-1.5">
                    <h3
                      onClick={() => onSelectDish(dish)}
                      className="font-display text-sm text-[#FAF5EC] font-medium leading-snug line-clamp-2 cursor-pointer"
                    >
                      {dish.name}
                    </h3>

                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-base text-[#F7D774] font-semibold">
                        {formatVND(dish.price)}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          dish.modifiers && dish.modifiers.length > 0
                            ? onSelectDish(dish)
                            : onQuickAdd(dish)
                        }
                        aria-label={`Thêm ${dish.name}`}
                        className="w-8 h-8 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] flex items-center justify-center shrink-0 cursor-pointer shadow-md shadow-[#B91C1C]/35"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              </ScrollRevealUp>
            ))}
          </div>

          {/* Mobile-only CTA button placed cleanly below the 2-column dish grid */}
          <div className="mt-8 flex justify-center md:hidden">
            <button
              onClick={() => nav('menu')}
              className="group inline-flex items-center gap-2 px-5 py-3 border border-[#D49B27]/60 text-[11px] uppercase tracking-[0.14em] whitespace-nowrap text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] transition-all cursor-pointer"
            >
              <span>Xem Đầy Đủ {menuItems.length} Món Có Giá</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          {/* Desktop 3-column signature cards (>= 768px — unchanged) */}
          <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-7">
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
                      <p className="text-[13px] sm:text-xs text-[#C2B6A6] leading-relaxed line-clamp-2">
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
            {/* Mobile-only compact header (< 768px) */}
            <div className="md:hidden space-y-2.5">
              <div className="ribbon-crimson-left px-3 py-1 inline-block">
                <span className="font-display text-xs tracking-[0.14em] text-[#FFFFFF] uppercase">
                  Bữa Trưa &amp; Japa Bowl
                </span>
              </div>
              <p className="font-script text-gold-foil text-[clamp(1.2rem,5.4vw,1.65rem)] leading-tight">
                Thưởng Thức Trọn Vẹn
              </p>
              <p className="text-[13px] text-[#D6CBB9] leading-relaxed">
                Cơm trưa nóng hổi chuẩn vị Nhật:{' '}
                <strong className="text-[#FDE68A]">Cơm gà cà ri</strong>,{' '}
                <strong className="text-[#FDE68A]">Chảo bò Teriyaki</strong>,{' '}
                <strong className="text-[#FDE68A]">Cơm lươn nướng</strong> &amp; các tô{' '}
                <strong className="text-[#FDE68A]">JAPA BOWL</strong> trứ danh.
              </p>
            </div>

            {/* Desktop full editorial column (>= 768px — unchanged) */}
            <div className="hidden md:block lg:col-span-5 space-y-5">
              <ScrollRevealUp direction="left" delayMs={0}>
                <p className="font-display text-xl sm:text-2xl text-[#F5F2EB]">Bữa Trưa Tại</p>
              </ScrollRevealUp>
              <ScrollRevealUp direction="left" delayMs={100}>
                <div className="ribbon-crimson-left px-4 py-2 max-w-sm">
                  <span className="font-display text-xl sm:text-3xl text-[#FFFFFF] tracking-wider uppercase">
                    JAPA RESTAURANT
                  </span>
                </div>
              </ScrollRevealUp>
              <ScrollRevealUp direction="left" delayMs={200}>
                <p className="font-script text-gold-foil text-3xl sm:text-6xl leading-tight">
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

            {/* Mobile-only 2-column rounded lunch cards matching signature style (< 768px) */}
            <div className="grid grid-cols-2 gap-3.5 md:hidden">
              {lunchHighlights.map((dish, idx) => (
                <ScrollRevealUp key={dish.id} delayMs={(idx % 2) * 100} className="h-full">
                  <article className="h-full bg-[#0E0907] border border-[#D49B27]/25 rounded-xl overflow-hidden flex flex-col shadow-xl shadow-black/50">
                    <div
                      onClick={() => onSelectDish(dish)}
                      className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-[#0A0605]"
                    >
                      <img
                        src={dish.image}
                        alt={dish.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-2.5 pt-2 pb-2 flex-1 flex flex-col justify-between gap-1.5">
                      <h3
                        onClick={() => onSelectDish(dish)}
                        className="font-display text-sm text-[#FAF5EC] font-medium leading-snug line-clamp-2 cursor-pointer"
                      >
                        {dish.name}
                      </h3>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base text-[#F7D774] font-semibold">
                          {formatVND(dish.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            dish.modifiers && dish.modifiers.length > 0
                              ? onSelectDish(dish)
                              : onQuickAdd(dish)
                          }
                          aria-label={`Thêm ${dish.name}`}
                          className="w-8 h-8 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] flex items-center justify-center shrink-0 cursor-pointer shadow-md shadow-[#B91C1C]/35"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                </ScrollRevealUp>
              ))}
            </div>

            {/* Desktop lunch cards (>= 768px — unchanged) */}
            <div className="hidden md:grid lg:col-span-7 grid-cols-2 sm:grid-cols-3 gap-4">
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

            {/* Mobile-only clean 1-line CTA below Lunch dishes */}
            <div className="md:hidden flex justify-center pt-2">
              <button
                onClick={() => nav('menu')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-[11px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer"
              >
                <span>Đặt Cơm Trưa &amp; Japa Bowl</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. REAL JAPA SUSHI BAR CHEFS & STORY PREVIEW
         ==================================================================== */}
      <section className="relative py-20 lg:py-24 bg-[#0A0605] overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Mobile-only heading placed above the photo (< 768px) */}
          <div className="md:hidden mb-5">
            <ScrollRevealUp direction="up" delayMs={40}>
              <h2 className="font-display text-2xl text-[#FFFFFF] leading-tight">
                <span className="block">Tinh Thần</span>
                <span className="font-script text-gold-foil text-3xl font-bold block mt-1">
                  Ẩm Thực JAPA
                </span>
              </h2>
            </ScrollRevealUp>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 md:gap-12 items-center">
            <ScrollRevealUp direction="left" delayMs={60} className="lg:col-span-6">
              <div className="relative">
                <div className="p-2.5 border border-[#D49B27]/35 bg-[#140D0A] shadow-2xl">
                  <img
                    src="/assets/dishes/sushi-bar-chefs.jpg"
                    alt="Đội ngũ đầu bếp tại quầy Sushi Bar JAPA Đà Nẵng"
                    className="w-full aspect-[16/11] object-cover"
                  />
                </div>
                <div className="absolute -bottom-3 right-2 sm:-bottom-4 sm:-right-3 ribbon-crimson-right px-3 py-1.5 sm:px-5 sm:py-2.5 shadow-xl border border-[#D49B27]/40">
                  <p className="font-display text-xs sm:text-base text-[#FFFFFF] whitespace-nowrap">
                    Không Gian Bếp Nhật &bull; JAPA Restaurant
                  </p>
                </div>
              </div>
            </ScrollRevealUp>

            <div className="lg:col-span-6 space-y-4 sm:space-y-5">
              <ScrollRevealUp direction="right" delayMs={80} className="hidden md:block">
                <p className="font-jp text-xs text-[#F7D774] tracking-[0.25em]">
                  食文化 &bull; TINH THẦN ẨM THỰC JAPA
                </p>
              </ScrollRevealUp>
              <ScrollRevealUp direction="right" delayMs={180} className="hidden md:block">
                <h2 className="font-display text-2xl sm:text-5xl text-[#FFFFFF] leading-tight">
                  <span className="block">Tinh Thần</span>
                  <span className="font-script text-gold-foil text-3xl sm:text-5xl xl:text-6xl font-bold block sm:whitespace-nowrap mt-1">
                    Ẩm Thực JAPA
                  </span>
                </h2>
              </ScrollRevealUp>

              {/* Mobile concise story (< 768px) */}
              <div className="md:hidden text-[13px] text-[#CFC4B5] leading-relaxed">
                <ScrollRevealUp direction="right" delayMs={260}>
                  <p>
                    Khởi nguồn từ hình ảnh{' '}
                    <strong className="text-[#FDE68A]">một chiếc thuyền</strong> mang hương vị biển
                    tươi ngon, kết hợp <strong className="text-[#FDE68A]">tinh thần Yakiniku</strong>{' '}
                    &ndash; nghệ thuật nướng Nhật Bản tôn lên trọn vẹn vị nguyên bản của từng nguyên
                    liệu.
                  </p>
                </ScrollRevealUp>
              </div>

              {/* Desktop full story (>= 768px — unchanged) */}
              <div className="hidden md:block space-y-3.5 text-sm sm:text-base text-[#CFC4B5] leading-relaxed">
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
          5.5. KHOẢNH KHẮC TẠI JAPA — HEADER ABOVE + FULL-VIEWPORT STICKY COLLAGE
         ==================================================================== */}
      <div className="bg-[#120B09] border-t border-[#D49B27]/20 pt-16 pb-6 lg:pt-20 lg:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollRevealUp>
            <div className="text-center space-y-2">
              <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-[#FFFFFF] font-semibold tracking-tight">
                Khoảnh khắc tại <span className="text-[#D49B27]">JAPA</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#B8AA99]">
                Món ngon và không gian quán, xem trước khi ghé.
              </p>
            </div>
          </ScrollRevealUp>
        </div>
      </div>

      <div
        ref={momentsRunwayRef}
        className="relative md:h-[260vh] bg-[#120B09]"
      >
        <section className="relative pb-16 pt-2 md:py-0 md:sticky md:top-[68px] md:h-[calc(100vh-68px)] md:flex md:flex-col md:justify-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,155,39,0.12),transparent_68%)]"
          />
          <SeigaihaCornerWaves className="w-80 h-52 absolute -left-10 top-6 opacity-35 rotate-180 pointer-events-none" />
          <SeigaihaCornerWaves className="w-80 h-52 absolute -right-10 bottom-0 opacity-45 pointer-events-none" />

          <div className="relative max-w-7xl md:max-w-[min(92rem,calc(176vh-155px))] mx-auto w-full px-4 sm:px-6 lg:px-8">

            {/* Mobile 2-column balanced staggered collage (< 768px) */}
            <div className="grid grid-cols-2 gap-2.5 md:hidden">
              <div className="space-y-2.5">
                <ScrollRevealUp delayMs={0}>
                  <div className="overflow-hidden border border-[#D49B27]/40 bg-[#0A0605] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                    <img
                      src="/assets/moments/moment-2.jpg"
                      alt="Bàn tiệc nướng, sushi và sashimi tại JAPA"
                      loading="lazy"
                      className="w-full aspect-[4/5] object-cover brightness-[1.05]"
                    />
                  </div>
                </ScrollRevealUp>
                <ScrollRevealUp delayMs={70}>
                  <div className="overflow-hidden border border-[#D49B27]/45 bg-[#0A0605] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                    <img
                      src="/assets/moments/moment-6.jpg"
                      alt="Quầy bếp gỗ và cây phong đỏ tại JAPA Restaurant"
                      loading="lazy"
                      className="w-full aspect-[4/3.2] object-cover brightness-[1.08]"
                    />
                  </div>
                </ScrollRevealUp>
                <ScrollRevealUp delayMs={140}>
                  <div className="overflow-hidden border border-[#D49B27]/45 bg-[#0A0605] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                    <img
                      src="/assets/dishes/sushi-bar-chefs.jpg"
                      alt="Đầu bếp tại quầy Sushi Bar JAPA"
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover brightness-[1.06]"
                    />
                  </div>
                </ScrollRevealUp>
                <ScrollRevealUp delayMs={210}>
                  <div className="overflow-hidden border border-[#D49B27]/40 bg-[#0A0605] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                    <img
                      src="/assets/moments/moment-4.jpg"
                      alt="Lẩu bò cay nóng hổi tại JAPA"
                      loading="lazy"
                      className="w-full aspect-[4/3.4] object-cover brightness-[1.05]"
                    />
                  </div>
                </ScrollRevealUp>
              </div>

              <div className="space-y-2.5 pt-5">
                <ScrollRevealUp delayMs={50}>
                  <div className="overflow-hidden border border-[#D49B27]/40 bg-[#0A0605] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                    <img
                      src="/assets/moments/moment-1.jpg"
                      alt="Hải sản tươi sống tại quầy Sushi Bar JAPA"
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover brightness-[1.05]"
                    />
                  </div>
                </ScrollRevealUp>
                <ScrollRevealUp delayMs={120}>
                  <div className="overflow-hidden border border-[#D49B27]/40 bg-[#0A0605] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                    <img
                      src="/assets/moments/moment-5.jpg"
                      alt="Set Sashimi đặc biệt tại JAPA"
                      loading="lazy"
                      className="w-full aspect-[4/5] object-cover brightness-[1.05]"
                    />
                  </div>
                </ScrollRevealUp>
                <ScrollRevealUp delayMs={190}>
                  <div className="overflow-hidden border border-[#D49B27]/45 bg-[#0A0605] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                    <img
                      src="/assets/moments/moment-7.jpg"
                      alt="Toàn cảnh không gian nhà hàng JAPA Đà Nẵng"
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover brightness-[1.08]"
                    />
                  </div>
                </ScrollRevealUp>
                <ScrollRevealUp delayMs={260}>
                  <div className="overflow-hidden border border-[#D49B27]/45 bg-[#0A0605] shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
                    <img
                      src="/assets/moments/moment-3.jpg"
                      alt="Sashimi khói lạnh bên cây phong đỏ JAPA"
                      loading="lazy"
                      className="w-full aspect-[4/3.2] object-cover brightness-[1.08]"
                    />
                  </div>
                </ScrollRevealUp>
              </div>
            </div>

            {/* Desktop 4-column sticky scroll zoom-out & assemble collage (>= 768px) */}
            <div
              ref={momentsStageRef}
              className="hidden md:grid md:grid-cols-[1.32fr_1.35fr_1.35fr_1.32fr] gap-3 lg:gap-4 items-center origin-center will-change-transform"
            >
              {/* Column 1 — Left stacked (highlighted interior + chefs) */}
              <div className="space-y-3 lg:space-y-4 pt-2">
                <div
                  ref={(el) => {
                    momentTileRefs.current[0] = el;
                  }}
                  className="will-change-transform"
                >
                  <div className="group relative p-1.5 border border-[#D49B27]/50 hover:border-[#F7D774] bg-[#160E0A] shadow-[0_14px_38px_rgba(0,0,0,0.75),0_0_26px_rgba(212,155,39,0.16)] transition-colors duration-500">
                    <div className="relative overflow-hidden bg-[#0A0605]">
                      <img
                        src="/assets/moments/moment-6.jpg"
                        alt="Quầy bếp gỗ và cây phong đỏ tại JAPA Restaurant"
                        loading="lazy"
                        className="w-full aspect-[4/3] object-cover brightness-[1.08] contrast-[1.04] transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-3 py-2">
                        <p className="font-display text-xs tracking-[0.14em] uppercase text-[#FDE68A] whitespace-nowrap">
                          Quầy Bếp Gỗ JAPA
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  ref={(el) => {
                    momentTileRefs.current[1] = el;
                  }}
                  className="will-change-transform"
                >
                  <div className="group relative p-1.5 border border-[#D49B27]/50 hover:border-[#F7D774] bg-[#160E0A] shadow-[0_14px_38px_rgba(0,0,0,0.75),0_0_26px_rgba(212,155,39,0.16)] transition-colors duration-500">
                    <div className="relative overflow-hidden bg-[#0A0605]">
                      <img
                        src="/assets/dishes/sushi-bar-chefs.jpg"
                        alt="Đầu bếp tại quầy Sushi Bar JAPA"
                        loading="lazy"
                        className="w-full aspect-[4/2.9] object-cover brightness-[1.06] contrast-[1.04] transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-3 py-2">
                        <p className="font-display text-xs tracking-[0.14em] uppercase text-[#FDE68A] whitespace-nowrap">
                          Quầy Sushi Bar Mở
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 2 — Mid-left stacked (larger feature photo on top) */}
              <div className="space-y-3 lg:space-y-4">
                <div
                  ref={(el) => {
                    momentTileRefs.current[2] = el;
                  }}
                  className="will-change-transform"
                >
                  <div className="group overflow-hidden border border-[#D49B27]/35 hover:border-[#F7D774]/80 bg-[#0A0605] shadow-[0_16px_42px_rgba(0,0,0,0.75)] transition-colors duration-500">
                    <img
                      src="/assets/moments/moment-2.jpg"
                      alt="Bàn tiệc nướng, sushi và sashimi tại JAPA"
                      loading="lazy"
                      className="w-full aspect-[3/3.65] object-cover brightness-[1.05] transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div
                  ref={(el) => {
                    momentTileRefs.current[3] = el;
                  }}
                  className="will-change-transform"
                >
                  <div className="group overflow-hidden border border-[#D49B27]/30 hover:border-[#F7D774]/75 bg-[#0A0605] shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-colors duration-500">
                    <img
                      src="/assets/moments/moment-4.jpg"
                      alt="Lẩu bò cay nóng hổi tại JAPA"
                      loading="lazy"
                      className="w-full aspect-square object-cover brightness-[1.05] transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>

              {/* Column 3 — Mid-right stacked & offset downward (larger feature photo on bottom) */}
              <div className="space-y-3 lg:space-y-4 pt-3">
                <div
                  ref={(el) => {
                    momentTileRefs.current[4] = el;
                  }}
                  className="will-change-transform"
                >
                  <div className="group overflow-hidden border border-[#D49B27]/30 hover:border-[#F7D774]/75 bg-[#0A0605] shadow-[0_12px_32px_rgba(0,0,0,0.65)] transition-colors duration-500">
                    <img
                      src="/assets/moments/moment-1.jpg"
                      alt="Hải sản tươi sống tại quầy Sushi Bar JAPA"
                      loading="lazy"
                      className="w-full aspect-square object-cover brightness-[1.05] transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </div>
                <div
                  ref={(el) => {
                    momentTileRefs.current[5] = el;
                  }}
                  className="will-change-transform"
                >
                  <div className="group overflow-hidden border border-[#D49B27]/35 hover:border-[#F7D774]/80 bg-[#0A0605] shadow-[0_16px_42px_rgba(0,0,0,0.75)] transition-colors duration-500">
                    <img
                      src="/assets/moments/moment-5.jpg"
                      alt="Set Sashimi đặc biệt tại JAPA"
                      loading="lazy"
                      className="w-full aspect-[3/3.7] object-cover brightness-[1.05] transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </div>
              </div>

              {/* Column 4 — Right stacked (highlighted grand hall + sashimi) */}
              <div className="space-y-3 lg:space-y-4 pt-3">
                <div
                  ref={(el) => {
                    momentTileRefs.current[6] = el;
                  }}
                  className="will-change-transform"
                >
                  <div className="group relative p-1.5 border border-[#D49B27]/50 hover:border-[#F7D774] bg-[#160E0A] shadow-[0_14px_38px_rgba(0,0,0,0.75),0_0_26px_rgba(212,155,39,0.16)] transition-colors duration-500">
                    <div className="relative overflow-hidden bg-[#0A0605]">
                      <img
                        src="/assets/moments/moment-7.jpg"
                        alt="Toàn cảnh không gian nhà hàng JAPA Đà Nẵng"
                        loading="lazy"
                        className="w-full aspect-[4/2.9] object-cover brightness-[1.08] contrast-[1.04] transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-3 py-2">
                        <p className="font-display text-xs tracking-[0.14em] uppercase text-[#FDE68A] whitespace-nowrap">
                          Không Gian Sảnh JAPA
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  ref={(el) => {
                    momentTileRefs.current[7] = el;
                  }}
                  className="will-change-transform"
                >
                  <div className="group relative p-1.5 border border-[#D49B27]/50 hover:border-[#F7D774] bg-[#160E0A] shadow-[0_14px_38px_rgba(0,0,0,0.75),0_0_26px_rgba(212,155,39,0.16)] transition-colors duration-500">
                    <div className="relative overflow-hidden bg-[#0A0605]">
                      <img
                        src="/assets/moments/moment-3.jpg"
                        alt="Sashimi khói lạnh bên cây phong đỏ JAPA"
                        loading="lazy"
                        className="w-full aspect-[4/3.1] object-cover brightness-[1.08] contrast-[1.04] transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-3 py-2">
                        <p className="font-display text-xs tracking-[0.14em] uppercase text-[#FDE68A] whitespace-nowrap">
                          Sashimi Khói Lạnh
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ====================================================================
          6. GUEST REVIEWS & FEEDBACK MAILBOX (DYNAMIC MONGODB)
         ==================================================================== */}
      <section className="py-20 bg-japa-wood border-t border-[#D49B27]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <p className="font-display text-[11px] sm:text-lg text-[#FDE68A] tracking-[0.12em] sm:tracking-widest uppercase">
              {reviews.length > 0
                ? `Đánh Giá ${avgRating.toFixed(1)} ★ Từ ${reviews.length} Thực Khách`
                : 'Hộp Thư Góp Ý & Đánh Giá Thực Khách'}
            </p>
            <h2 className="font-script text-gold-foil text-[clamp(1.25rem,5.8vw,1.8rem)] sm:text-6xl font-bold">
              Cảm Nhận Thực Khách
            </h2>
            <GoldKnotDivider className="pt-1" />
          </div>

          <div
            className={
              reviews.length > 0
                ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'
                : 'max-w-xl mx-auto'
            }
          >
            {/* Review Submission Mailbox Form */}
            <form
              onSubmit={handleSubmitReview}
              className={`${
                reviews.length > 0 ? 'lg:col-span-5 ' : ''
              }bg-[#0F0907] border border-[#D49B27]/30 p-5 sm:p-7 space-y-4`}
            >
              <div className="space-y-1 border-b border-white/10 pb-3.5">
                <p className="font-jp text-[11px] text-[#D49B27] tracking-[0.2em]">お客様の声</p>
                <h3 className="font-display text-xl sm:text-2xl text-[#FFFFFF]">Gửi Cảm Nhận Của Bạn</h3>
                <p className="text-xs text-[#9C8F7E]">
                  Mỗi đánh giá chân thật giúp JAPA phục vụ quý khách ngày một tốt hơn.
                </p>
              </div>

              {/* Interactive Star Rating */}
              <div className="space-y-1.5">
                <label className="text-xs text-[#C7BEB0]">Mức độ hài lòng</label>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= (reviewHoverRating || reviewRating);
                    return (
                      <button
                        type="button"
                        key={star}
                        onMouseEnter={() => setReviewHoverRating(star)}
                        onMouseLeave={() => setReviewHoverRating(0)}
                        onClick={() => setReviewRating(star)}
                        className="p-0.5 sm:p-1 cursor-pointer transition-transform hover:scale-110"
                        aria-label={`Đánh giá ${star} sao`}
                      >
                        <Star
                          className={`w-5 h-5 sm:w-6 sm:h-6 ${
                            active ? 'text-[#F7D774] fill-current' : 'text-[#4A4038]'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-1.5 sm:ml-2 text-xs text-[#FDE68A] font-medium whitespace-nowrap">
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

            {/* Right: Real Reviews List (only shown when reviews exist) */}
            {reviews.length > 0 && (
              <div className="lg:col-span-7">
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
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
