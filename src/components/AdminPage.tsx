import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Lock,
  LogOut,
  RefreshCw,
  ShoppingBag,
  Calendar,
  UtensilsCrossed,
  Tag,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Search,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Edit3,
  X,
  ShieldCheck,
  Upload,
  Link2,
  Image as ImageIcon,
  Star,
  Menu,
} from 'lucide-react';
import type {
  CategoryId,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PageRoute,
  PaymentStatus,
  ReservationRecord,
} from '../types';
import { MENU_CATEGORIES, formatVND } from '../data/menuData';
import {
  adminCreateMenuItemApi,
  adminCreatePromoApi,
  adminDeleteMenuItemApi,
  adminDeletePromoApi,
  adminDeleteReviewApi,
  adminGetMeApi,
  adminListMenuItemsApi,
  adminListOrdersApi,
  adminListReservationsApi,
  adminLoginApi,
  adminUpdateMenuItemApi,
  adminUpdateOrderStatusApi,
  adminUpdateReservationStatusApi,
  adminUploadImageApi,
  fetchPromos,
  fetchReviewsApi,
  type AdminUserProfile,
  type GuestReview,
  type PromoItem,
} from '../services/api';
import { JapaOfficialLogo } from './FanpageMotifs';

const ADMIN_TOKEN_KEY = 'japa_admin_token';

type AdminTab = 'orders' | 'reservations' | 'menu' | 'promos' | 'reviews';

interface AdminPageProps {
  onNavigate: (page: PageRoute) => void;
  onDataChanged?: () => void;
}

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string; badge: string }[] = [
  { value: 'received', label: 'Tiếp nhận', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  { value: 'preparing', label: 'Bếp chế biến', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  { value: 'packing', label: 'Đóng hộp', badge: 'bg-purple-500/15 text-purple-300 border-purple-500/30' },
  { value: 'delivering', label: 'Đang giao', badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30' },
  { value: 'completed', label: 'Hoàn tất', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { value: 'cancelled', label: 'Đã hủy', badge: 'bg-red-500/15 text-red-300 border-red-500/30' },
];

const PAYMENT_STATUS_OPTIONS: { value: PaymentStatus; label: string }[] = [
  { value: 'unpaid', label: 'Chưa thanh toán' },
  { value: 'paid', label: 'Đã thanh toán' },
  { value: 'refunded', label: 'Đã hoàn tiền' },
];

const RES_STATUS_OPTIONS: {
  value: NonNullable<ReservationRecord['status']>;
  label: string;
  badge: string;
}[] = [
  { value: 'confirmed', label: 'Đã xác nhận', badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
  { value: 'seated', label: 'Khách đã đến', badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30' },
  { value: 'completed', label: 'Hoàn tất', badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
  { value: 'cancelled', label: 'Đã hủy', badge: 'bg-red-500/15 text-red-300 border-red-500/30' },
];

const SEATING_LABELS: Record<ReservationRecord['seating'], string> = {
  'sushi-counter': 'Quầy Sushi Bar',
  'main-hall': 'Sảnh Phong Đỏ & BBQ',
  'moon-vip': 'Bàn Vòm Trăng VIP',
};

const DISH_CATEGORIES = MENU_CATEGORIES.filter(
  (c): c is (typeof MENU_CATEGORIES)[number] & { id: Exclude<CategoryId, 'all'> } => c.id !== 'all'
);

interface DishFormState {
  id: string;
  code: string;
  name: string;
  enName: string;
  jpName: string;
  category: Exclude<CategoryId, 'all'>;
  price: string;
  image: string;
  shortDesc: string;
  story: string;
  portion: string;
  prepTime: string;
  isAvailable: boolean;
}

const EMPTY_DISH_FORM: DishFormState = {
  id: '',
  code: '',
  name: '',
  enName: '',
  jpName: '',
  category: 'sashimi',
  price: '120000',
  image: '/assets/dishes/sashimi-ca-hoi.jpg',
  shortDesc: '',
  story: '',
  portion: '1 phần',
  prepTime: '10 phút',
  isAvailable: true,
};

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate, onDataChanged }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(ADMIN_TOKEN_KEY));
  const [adminUser, setAdminUser] = useState<AdminUserProfile | null>(null);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(() => Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)));

  // Login form state
  const [email, setEmail] = useState('admin@japa.vn');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [reviews, setReviews] = useState<GuestReview[]>([]);
  const [reviewAvg, setReviewAvg] = useState<number>(0);
  const [mobileAdminMenuOpen, setMobileAdminMenuOpen] = useState(false);

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [resSearch, setResSearch] = useState('');
  const [resStatusFilter, setResStatusFilter] = useState<string>('all');
  const [menuSearch, setMenuSearch] = useState('');
  const [menuCatFilter, setMenuCatFilter] = useState<string>('all');
  const [reviewSearch, setReviewSearch] = useState('');

  // Dish modal state
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingDishId, setEditingDishId] = useState<string | null>(null);
  const [dishForm, setDishForm] = useState<DishFormState>(EMPTY_DISH_FORM);
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadImageError, setUploadImageError] = useState('');
  const [previewBroken, setPreviewBroken] = useState(false);
  const [savingDish, setSavingDish] = useState(false);

  // Promo create form
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoLabelInput, setPromoLabelInput] = useState('');
  const [promoTypeInput, setPromoTypeInput] = useState<'percent' | 'fixed'>('percent');
  const [promoValueInput, setPromoValueInput] = useState('15');
  const [promoMinOrderInput, setPromoMinOrderInput] = useState('300000');
  const [savingPromo, setSavingPromo] = useState(false);

  const notify = (type: 'ok' | 'err', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const handleLogout = useCallback(() => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken(null);
    setAdminUser(null);
    setOrders([]);
    setReservations([]);
    setMenuItems([]);
    setPromos([]);
    setReviews([]);
    setReviewAvg(0);
    setPassword('');
  }, []);

  const loadDashboardData = useCallback(
    async (authToken: string) => {
      setLoadingData(true);
      try {
        const [ordersRes, resRes, menuRes, promoRes, reviewRes] = await Promise.allSettled([
          adminListOrdersApi(authToken),
          adminListReservationsApi(authToken),
          adminListMenuItemsApi(authToken),
          fetchPromos(),
          fetchReviewsApi(),
        ]);

        if (ordersRes.status === 'fulfilled') setOrders(ordersRes.value);
        if (resRes.status === 'fulfilled') setReservations(resRes.value);
        if (menuRes.status === 'fulfilled') setMenuItems(menuRes.value);
        if (promoRes.status === 'fulfilled') setPromos(promoRes.value);
        if (reviewRes.status === 'fulfilled') {
          setReviews(reviewRes.value.reviews);
          setReviewAvg(reviewRes.value.averageRating);
        }

        const anyFailed = [ordersRes, resRes, menuRes, promoRes].some(
          (r) => r.status === 'rejected'
        );
        if (anyFailed) {
          notify('err', 'Một số mục chưa tải được — hãy kiểm tra backend đang chạy bản mới nhất');
        }
      } finally {
        setLoadingData(false);
      }
    },
    []
  );

  // Verify saved token on mount
  useEffect(() => {
    if (!token) {
      setCheckingAuth(false);
      return;
    }
    let active = true;
    setCheckingAuth(true);
    adminGetMeApi(token)
      .then((user) => {
        if (!active) return;
        setAdminUser(user);
        setCheckingAuth(false);
        void loadDashboardData(token);
      })
      .catch(() => {
        if (!active) return;
        handleLogout();
        setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, [token, loadDashboardData, handleLogout]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setLoginLoading(true);
    setLoginError('');
    try {
      const { token: newToken, user } = await adminLoginApi(email.trim(), password);
      localStorage.setItem(ADMIN_TOKEN_KEY, newToken);
      setToken(newToken);
      setAdminUser(user);
    } catch (err) {
      if (err instanceof TypeError) {
        setLoginError('Không kết nối được tới Backend API (kiểm tra server Backend hoặc cấu hình CORS).');
      } else {
        setLoginError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  // KPI metrics
  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((s, o) => s + o.total, 0);
    const activeOrders = orders.filter(
      (o) => o.status !== 'completed' && o.status !== 'cancelled'
    ).length;
    const activeReservations = reservations.filter(
      (r) => (r.status ?? 'confirmed') === 'confirmed' || r.status === 'seated'
    ).length;
    const availableDishes = menuItems.filter((m) => m.isAvailable !== false).length;
    return { revenue, totalOrders: orders.length, activeOrders, activeReservations, availableDishes };
  }, [orders, reservations, menuItems]);

  // Filtered lists
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (q) {
        const hay = `${o.id} ${o.customerName} ${o.phone} ${o.address ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredReservations = useMemo(() => {
    const q = resSearch.trim().toLowerCase();
    return reservations.filter((r) => {
      const status = r.status ?? 'confirmed';
      if (resStatusFilter !== 'all' && status !== resStatusFilter) return false;
      if (q) {
        const hay = `${r.id} ${r.customerName} ${r.phone} ${r.date} ${r.time}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reservations, resSearch, resStatusFilter]);

  const filteredMenu = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    return menuItems.filter((m) => {
      if (menuCatFilter !== 'all' && m.category !== menuCatFilter) return false;
      if (q) {
        const hay = `${m.code} ${m.name} ${m.enName} ${m.jpName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menuItems, menuSearch, menuCatFilter]);

  const filteredReviews = useMemo(() => {
    const q = reviewSearch.trim().toLowerCase();
    if (!q) return reviews;
    return reviews.filter((r) =>
      `${r.customerName} ${r.visitType} ${r.comment}`.toLowerCase().includes(q)
    );
  }, [reviews, reviewSearch]);

  const handleDeleteReview = async (review: GuestReview) => {
    if (!token) return;
    if (!window.confirm(`Xác nhận xóa đánh giá của "${review.customerName}"?`)) return;
    try {
      await adminDeleteReviewApi(token, review.id);
      setReviews((prev) => {
        const next = prev.filter((r) => r.id !== review.id);
        const nextAvg =
          next.length > 0
            ? Math.round((next.reduce((s, r) => s + r.rating, 0) / next.length) * 10) / 10
            : 0;
        setReviewAvg(nextAvg);
        return next;
      });
      notify('ok', `Đã xóa đánh giá của "${review.customerName}"`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Xóa đánh giá thất bại');
    }
  };

  // Order handlers
  const handleUpdateOrder = async (
    orderId: string,
    patch: { status?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    if (!token) return;
    try {
      const updated = await adminUpdateOrderStatusApi(token, orderId, patch);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      notify('ok', `Đã cập nhật đơn #${orderId}`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Cập nhật đơn thất bại');
    }
  };

  // Reservation handler
  const handleUpdateReservation = async (
    resId: string,
    status: NonNullable<ReservationRecord['status']>
  ) => {
    if (!token) return;
    try {
      const updated = await adminUpdateReservationStatusApi(token, resId, status);
      setReservations((prev) => prev.map((r) => (r.id === resId ? updated : r)));
      notify('ok', `Đã cập nhật lịch đặt bàn #${resId}`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Cập nhật đặt bàn thất bại');
    }
  };

  // Menu handlers
  const handleToggleDishAvailability = async (dish: MenuItem) => {
    if (!token) return;
    const nextAvail = dish.isAvailable === false;
    try {
      const updated = await adminUpdateMenuItemApi(token, dish.id, { isAvailable: nextAvail });
      setMenuItems((prev) => prev.map((m) => (m.id === dish.id ? updated : m)));
      onDataChanged?.();
      notify('ok', `${dish.name}: ${nextAvail ? 'Đang phục vụ' : 'Tạm hết món'}`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Không thể đổi trạng thái món');
    }
  };

  const openCreateDishModal = () => {
    setEditingDishId(null);
    setDishForm({
      ...EMPTY_DISH_FORM,
      id: `j${Date.now().toString().slice(-4)}`,
      code: `${menuItems.length + 1}`,
    });
    setImageInputMode('upload');
    setUploadImageError('');
    setPreviewBroken(false);
    setDishModalOpen(true);
  };

  const openEditDishModal = (dish: MenuItem) => {
    setEditingDishId(dish.id);
    setDishForm({
      id: dish.id,
      code: dish.code,
      name: dish.name,
      enName: dish.enName,
      jpName: dish.jpName,
      category: dish.category,
      price: String(dish.price),
      image: dish.image,
      shortDesc: dish.shortDesc,
      story: dish.story,
      portion: dish.portion,
      prepTime: dish.prepTime,
      isAvailable: dish.isAvailable !== false,
    });
    setImageInputMode('url');
    setUploadImageError('');
    setPreviewBroken(false);
    setDishModalOpen(true);
  };

  const handleDishImageFile = async (file: File | undefined) => {
    if (!file || !token) return;
    setUploadImageError('');
    if (!file.type.startsWith('image/')) {
      setUploadImageError('Vui lòng chọn đúng định dạng file ảnh (JPG, PNG, WEBP, GIF).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadImageError('Ảnh tối đa 5MB. Vui lòng chọn ảnh nhẹ hơn.');
      return;
    }
    setUploadingImage(true);
    try {
      const uploaded = await adminUploadImageApi(token, file);
      setDishForm((prev) => ({ ...prev, image: uploaded.url }));
      setPreviewBroken(false);
      notify('ok', 'Đã tải ảnh món lên server thành công');
    } catch (err) {
      setUploadImageError(err instanceof Error ? err.message : 'Tải ảnh thất bại');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || savingDish) return;
    setSavingDish(true);
    try {
      const numericPrice = Math.max(0, Number(dishForm.price) || 0);
      if (editingDishId) {
        const updated = await adminUpdateMenuItemApi(token, editingDishId, {
          code: dishForm.code.trim(),
          name: dishForm.name.trim(),
          enName: dishForm.enName.trim() || dishForm.name.trim(),
          jpName: dishForm.jpName.trim() || dishForm.name.trim(),
          category: dishForm.category,
          price: numericPrice,
          image: dishForm.image.trim(),
          shortDesc: dishForm.shortDesc.trim(),
          story: dishForm.story.trim(),
          portion: dishForm.portion.trim(),
          prepTime: dishForm.prepTime.trim(),
          isAvailable: dishForm.isAvailable,
        });
        setMenuItems((prev) => prev.map((m) => (m.id === editingDishId ? updated : m)));
        notify('ok', `Đã cập nhật món "${updated.name}"`);
      } else {
        const created = await adminCreateMenuItemApi(token, {
          id: dishForm.id.trim(),
          code: dishForm.code.trim(),
          name: dishForm.name.trim(),
          enName: dishForm.enName.trim() || dishForm.name.trim(),
          jpName: dishForm.jpName.trim() || dishForm.name.trim(),
          category: dishForm.category,
          price: numericPrice,
          image: dishForm.image.trim() || '/assets/dishes/sashimi-ca-hoi.jpg',
          shortDesc: dishForm.shortDesc.trim() || 'Món ngon chuẩn vị Nhật tại JAPA Đà Nẵng.',
          story: dishForm.story.trim(),
          portion: dishForm.portion.trim() || '1 phần',
          prepTime: dishForm.prepTime.trim() || '10 phút',
          tags: [],
          allergens: [],
          isAvailable: dishForm.isAvailable,
        });
        setMenuItems((prev) => [created, ...prev]);
        notify('ok', `Đã thêm món mới "${created.name}"`);
      }
      onDataChanged?.();
      setDishModalOpen(false);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Lưu món ăn thất bại');
    } finally {
      setSavingDish(false);
    }
  };

  const handleDeleteDish = async (dish: MenuItem) => {
    if (!token) return;
    if (!window.confirm(`Xác nhận xóa món "${dish.name}" khỏi thực đơn?`)) return;
    try {
      await adminDeleteMenuItemApi(token, dish.id);
      setMenuItems((prev) => prev.filter((m) => m.id !== dish.id));
      onDataChanged?.();
      notify('ok', `Đã xóa món "${dish.name}"`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Xóa món thất bại');
    }
  };

  // Promo handlers
  const handleCreatePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || savingPromo || !promoCodeInput.trim()) return;
    setSavingPromo(true);
    try {
      const created = await adminCreatePromoApi(token, {
        code: promoCodeInput.trim().toUpperCase(),
        label: promoLabelInput.trim() || `Ưu đãi mã ${promoCodeInput.trim().toUpperCase()}`,
        type: promoTypeInput,
        value: Math.max(1, Number(promoValueInput) || 0),
        minOrder: Math.max(0, Number(promoMinOrderInput) || 0),
      });
      setPromos((prev) => [created, ...prev]);
      setPromoCodeInput('');
      setPromoLabelInput('');
      onDataChanged?.();
      notify('ok', `Đã tạo mã ưu đãi ${created.code}`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Tạo mã ưu đãi thất bại');
    } finally {
      setSavingPromo(false);
    }
  };

  const handleDeletePromo = async (code: string) => {
    if (!token) return;
    if (!window.confirm(`Xác nhận xóa mã giảm giá "${code}"?`)) return;
    try {
      await adminDeletePromoApi(token, code);
      setPromos((prev) => prev.filter((p) => p.code !== code));
      onDataChanged?.();
      notify('ok', `Đã xóa mã ${code}`);
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Xóa mã ưu đãi thất bại');
    }
  };

  // ==================== GATE 1: CHECKING TOKEN ====================
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#0A0605] flex flex-col items-center justify-center gap-4 text-[#F5F0E6]">
        <RefreshCw className="w-7 h-7 text-[#F7D774] animate-spin" />
        <p className="text-xs uppercase tracking-[0.2em] text-[#B8AA99]">
          Đang xác thực phiên quản trị...
        </p>
      </div>
    );
  }

  // ==================== GATE 2: LOGIN SCREEN ONLY ====================
  if (!adminUser || !token) {
    return (
      <div className="min-h-screen bg-[#0A0605] flex items-center justify-center p-4 relative overflow-hidden">
        <div className="w-full max-w-md bg-[#140D0A] border border-[#D49B27]/35 shadow-2xl p-5 sm:p-8 space-y-5 sm:space-y-6 animate-fade-up">
          <div className="text-center space-y-2.5 sm:space-y-3 border-b border-white/10 pb-5 sm:pb-6">
            <div className="flex justify-center">
              <JapaOfficialLogo className="h-9 sm:h-11" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 bg-[#B91C1C]/20 border border-[#D49B27]/40 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#F7D774]">
              <Lock className="w-3 h-3" />
              <span>Cổng Quản Trị Nội Bộ</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl text-[#FFFFFF]">Đăng Nhập Admin</h1>
            <p className="text-[11px] sm:text-xs text-[#A69C8E]">
              Vui lòng đăng nhập bằng tài khoản quản trị để truy cập bảng điều khiển JAPA Restaurant.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs text-[#D6CBB9]">Email quản trị</label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@japa.vn"
                className="w-full bg-[#0A0605] border border-[#D49B27]/30 focus:border-[#F7D774] px-3.5 py-2.5 text-sm text-[#FFFFFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#D6CBB9]">Mật khẩu</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#0A0605] border border-[#D49B27]/30 focus:border-[#F7D774] pl-3.5 pr-10 py-2.5 text-sm text-[#FFFFFF] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9C8F7E] hover:text-[#F7D774] cursor-pointer"
                  aria-label="Hiện/ẩn mật khẩu"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {loginError && (
              <div className="p-3 bg-red-500/10 border border-red-500/35 text-xs text-red-300 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-[#FFFFFF] text-xs font-bold uppercase tracking-[0.2em] transition-colors cursor-pointer shadow-lg shadow-[#B91C1C]/30"
            >
              {loginLoading ? 'Đang đăng nhập...' : 'Đăng Nhập Quản Trị'}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-[#B8AA99] hover:text-[#F7D774] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại trang chủ</span>
            </button>
            <span className="text-[11px] text-[#7E7163]">JAPA Đà Nẵng CMS</span>
          </div>
        </div>
      </div>
    );
  }

  const adminTabs = [
    { id: 'orders' as AdminTab, label: `Đơn Hàng (${orders.length})`, icon: ShoppingBag },
    {
      id: 'reservations' as AdminTab,
      label: `Đặt Bàn (${reservations.length})`,
      icon: Calendar,
    },
    {
      id: 'menu' as AdminTab,
      label: `Thực Đơn (${menuItems.length})`,
      icon: UtensilsCrossed,
    },
    { id: 'promos' as AdminTab, label: `Mã Ưu Đãi (${promos.length})`, icon: Tag },
    { id: 'reviews' as AdminTab, label: `Đánh Giá (${reviews.length})`, icon: Star },
  ];
  const currentTabMeta = adminTabs.find((t) => t.id === activeTab) ?? adminTabs[0];

  // ==================== AUTHENTICATED ADMIN DASHBOARD ====================
  return (
    <div className="min-h-screen bg-[#0A0605] text-[#F5F0E6] pb-16">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#120C09]/95 backdrop-blur-md border-b border-[#D49B27]/25">
        {/* Mobile 1-row sleek header (< 640px) */}
        <div className="sm:hidden px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <JapaOfficialLogo className="h-7 shrink-0" />
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[#F7D774] border border-[#D49B27]/35 bg-[#0A0605] shrink-0">
              <ShieldCheck className="w-2.5 h-2.5" />
              Admin
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => void loadDashboardData(token)}
              disabled={loadingData}
              aria-label="Làm mới dữ liệu"
              className="p-2 border border-white/15 text-[#E2D8C9] hover:border-[#F7D774] hover:text-[#F7D774] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setMobileAdminMenuOpen(true)}
              aria-label="Mở menu quản trị"
              className="p-2 border border-[#D49B27]/40 text-[#F7D774] hover:border-[#F7D774] transition-colors cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop header (>= 640px — unchanged) */}
        <div className="hidden sm:flex max-w-7xl mx-auto px-6 lg:px-8 py-3.5 flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <JapaOfficialLogo className="h-9" />
            <div className="pl-3.5 border-l border-[#D49B27]/30">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#F7D774] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> JAPA Admin Portal
              </p>
              <p className="text-xs text-[#B8AA99]">
                {adminUser.name} ({adminUser.email})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => void loadDashboardData(token)}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs border border-white/15 hover:border-[#F7D774] text-[#E2D8C9] hover:text-[#F7D774] transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
            <button
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs border border-[#D49B27]/40 text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Trang khách</span>
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs bg-[#B91C1C] hover:bg-[#991B1B] text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Admin Drawer (Right -> Left) */}
      <div
        aria-hidden={!mobileAdminMenuOpen}
        className={`fixed inset-0 z-50 sm:hidden transition-[visibility] duration-[360ms] ${
          mobileAdminMenuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        <div
          onClick={() => setMobileAdminMenuOpen(false)}
          className={`absolute inset-0 bg-black/65 backdrop-blur-xs transition-opacity duration-[360ms] ease-out ${
            mobileAdminMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <aside
          className={`relative ml-auto h-full w-[82vw] max-w-xs bg-[#0A0605]/98 backdrop-blur-xl border-l border-[#D49B27]/30 shadow-2xl shadow-black/90 flex flex-col justify-between p-5 transform-gpu transition-transform duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileAdminMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-[#D49B27]/25 pb-3.5">
              <JapaOfficialLogo className="h-8" />
              <button
                onClick={() => setMobileAdminMenuOpen(false)}
                aria-label="Đóng menu quản trị"
                className="p-2 text-[#F7D774] border border-[#D49B27]/40 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <nav className="flex flex-col gap-2">
              {adminTabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileAdminMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wider border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#B91C1C] border-[#F7D774]/60 text-white'
                        : 'bg-[#140D0A] border-white/10 text-[#C7BEB0] hover:border-[#D49B27]/50 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-white/10 grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setMobileAdminMenuOpen(false);
                onNavigate('home');
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs border border-[#D49B27]/40 text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Trang khách</span>
            </button>
            <button
              onClick={() => {
                setMobileAdminMenuOpen(false);
                handleLogout();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs bg-[#B91C1C] hover:bg-[#991B1B] text-white transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 border shadow-2xl flex items-center gap-2.5 text-xs animate-fade-up ${
            feedback.type === 'ok'
              ? 'bg-[#141210] border-emerald-500/50 text-emerald-200'
              : 'bg-[#141210] border-red-500/50 text-red-200'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-5 sm:pt-8 space-y-5 sm:space-y-8">
        {/* KPI Cards (Desktop only — hidden on mobile for clean focus) */}
        <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#140D0A] border border-[#D49B27]/25 p-3 sm:p-5 space-y-1 sm:space-y-1.5">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-[#A69C8E]">
              <span className="truncate">Tổng Doanh Thu</span>
              <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F7D774] shrink-0" />
            </div>
            <p className="font-display text-lg sm:text-2xl text-[#F7D774] font-semibold leading-tight">
              {formatVND(stats.revenue)}
            </p>
            <p className="text-[10px] sm:text-[11px] text-[#8C7E6E] leading-snug">
              Tính trên các đơn không hủy
            </p>
          </div>

          <div className="bg-[#140D0A] border border-[#D49B27]/25 p-3 sm:p-5 space-y-1 sm:space-y-1.5">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-[#A69C8E]">
              <span className="truncate">Đơn Đặt Món</span>
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F7D774] shrink-0" />
            </div>
            <p className="font-display text-lg sm:text-2xl text-[#FFFFFF] font-semibold leading-tight">
              {stats.totalOrders}{' '}
              <span className="block sm:inline text-[10px] sm:text-xs font-sans text-amber-400 font-normal mt-0.5 sm:mt-0">
                ({stats.activeOrders} đang xử lý)
              </span>
            </p>
            <p className="text-[10px] sm:text-[11px] text-[#8C7E6E] leading-snug">
              Giao hàng, mang đi &amp; tại bàn
            </p>
          </div>

          <div className="bg-[#140D0A] border border-[#D49B27]/25 p-3 sm:p-5 space-y-1 sm:space-y-1.5">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-[#A69C8E]">
              <span className="truncate">Lịch Đặt Bàn</span>
              <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F7D774] shrink-0" />
            </div>
            <p className="font-display text-lg sm:text-2xl text-[#FFFFFF] font-semibold leading-tight">
              {reservations.length}{' '}
              <span className="block sm:inline text-[10px] sm:text-xs font-sans text-emerald-400 font-normal mt-0.5 sm:mt-0">
                ({stats.activeReservations} sắp tới)
              </span>
            </p>
            <p className="text-[10px] sm:text-[11px] text-[#8C7E6E] leading-snug">
              187 Đường 30/4, Đà Nẵng
            </p>
          </div>

          <div className="bg-[#140D0A] border border-[#D49B27]/25 p-3 sm:p-5 space-y-1 sm:space-y-1.5">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-[#A69C8E]">
              <span className="truncate">Thực Đơn Đang Bán</span>
              <UtensilsCrossed className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F7D774] shrink-0" />
            </div>
            <p className="font-display text-lg sm:text-2xl text-[#FFFFFF] font-semibold leading-tight">
              {stats.availableDishes}{' '}
              <span className="text-[10px] sm:text-xs font-sans text-[#A69C8E] font-normal">
                / {menuItems.length} món
              </span>
            </p>
            <p className="text-[10px] sm:text-[11px] text-[#8C7E6E] leading-snug">
              {promos.length} mã ưu đãi đang bật
            </p>
          </div>
        </div>

        {/* Mobile active section bar (< 640px) */}
        <div className="sm:hidden flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F7D774]">
            <currentTabMeta.icon className="w-4 h-4" />
            <span>{currentTabMeta.label}</span>
          </div>
          <button
            onClick={() => setMobileAdminMenuOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] border border-[#D49B27]/35 text-[#E2D8C9] hover:text-[#F7D774] cursor-pointer"
          >
            <Menu className="w-3.5 h-3.5" />
            <span>Chuyển mục</span>
          </button>
        </div>

        {/* Desktop Navigation Tabs (>= 640px — unchanged) */}
        <div className="hidden sm:flex flex-wrap gap-2 border-b border-white/10 pb-3">
          {adminTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#B91C1C] border-[#F7D774]/60 text-white'
                    : 'bg-[#140D0A] border-white/10 text-[#C7BEB0] hover:border-[#D49B27]/50 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: ORDERS ==================== */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8C7E6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Tìm mã đơn, tên khách, số điện thoại..."
                  className="w-full bg-[#140D0A] border border-white/15 focus:border-[#F7D774] pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="bg-[#140D0A] border border-white/15 focus:border-[#F7D774] px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="all">Tất cả trạng thái</option>
                {ORDER_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="py-16 text-center bg-[#140D0A] border border-white/10 text-sm text-[#A69C8E]">
                Chưa có đơn hàng nào khớp bộ lọc.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const statusMeta =
                    ORDER_STATUS_OPTIONS.find((s) => s.value === order.status) ??
                    ORDER_STATUS_OPTIONS[0];
                  return (
                    <div
                      key={order.id}
                      className="bg-[#140D0A] border border-[#D49B27]/25 p-3.5 sm:p-5 space-y-3 sm:space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3.5">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-sm font-bold text-[#F7D774] px-2.5 py-0.5 bg-[#0A0605] border border-[#D49B27]/40">
                              #{order.id}
                            </span>
                            <span className={`text-[11px] px-2.5 py-0.5 border ${statusMeta.badge}`}>
                              {statusMeta.label}
                            </span>
                            <span className="text-[11px] px-2 py-0.5 bg-white/5 text-[#C7BEB0] uppercase">
                              {order.fulfillment}
                            </span>
                          </div>
                          <p className="text-xs text-white font-medium">
                            {order.customerName} &bull; {order.phone}
                          </p>
                          <p className="text-[11px] text-[#9C8F7E]">
                            {new Date(order.createdAt).toLocaleString('vi-VN')} &bull;{' '}
                            {order.address} ({order.deliverySlot})
                          </p>
                          {order.orderNote && (
                            <p className="text-[11px] italic text-amber-300/90">
                              Ghi chú: {order.orderNote}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              void handleUpdateOrder(order.id, {
                                status: e.target.value as OrderStatus,
                              })
                            }
                            className="bg-[#0A0605] border border-[#D49B27]/35 px-2.5 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
                          >
                            {ORDER_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                Trạng thái: {opt.label}
                              </option>
                            ))}
                          </select>

                          <select
                            value={order.paymentStatus ?? 'unpaid'}
                            onChange={(e) =>
                              void handleUpdateOrder(order.id, {
                                paymentStatus: e.target.value as PaymentStatus,
                              })
                            }
                            className="bg-[#0A0605] border border-white/20 px-2.5 py-1.5 text-xs text-[#E2D8C9] focus:outline-none cursor-pointer"
                          >
                            {PAYMENT_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                TT ({order.paymentMethod.toUpperCase()}): {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        {order.items.map((item) => (
                          <div
                            key={item.cartItemId}
                            className="flex justify-between gap-2 text-[#D8CFC2]"
                          >
                            <span>
                              {item.quantity}x {item.dish.name}
                              {item.selectedModifiers.length > 0 && (
                                <span className="text-[#8C7E6E]">
                                  {' '}
                                  ({item.selectedModifiers.map((m) => m.optionLabel).join(', ')})
                                </span>
                              )}
                            </span>
                            <span className="text-white shrink-0">
                              {formatVND(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex flex-wrap justify-between items-center pt-2 border-t border-white/10 text-xs">
                        <span className="text-[#9C8F7E]">
                          Tạm tính: {formatVND(order.subtotal)}
                          {order.discount > 0 && ` • Giảm: -${formatVND(order.discount)}`}
                          {order.shippingFee > 0 && ` • Ship: ${formatVND(order.shippingFee)}`}
                        </span>
                        <span className="font-display text-lg text-[#F7D774] font-semibold">
                          Tổng: {formatVND(order.total)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 2: RESERVATIONS ==================== */}
        {activeTab === 'reservations' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8C7E6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                  placeholder="Tìm mã đặt bàn, tên khách, SĐT, ngày..."
                  className="w-full bg-[#140D0A] border border-white/15 focus:border-[#F7D774] pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <select
                value={resStatusFilter}
                onChange={(e) => setResStatusFilter(e.target.value)}
                className="bg-[#140D0A] border border-white/15 focus:border-[#F7D774] px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="all">Tất cả trạng thái</option>
                {RES_STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {filteredReservations.length === 0 ? (
              <div className="py-16 text-center bg-[#140D0A] border border-white/10 text-sm text-[#A69C8E]">
                Chưa có lịch đặt bàn nào khớp bộ lọc.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReservations.map((res) => {
                  const status = res.status ?? 'confirmed';
                  const statusMeta =
                    RES_STATUS_OPTIONS.find((s) => s.value === status) ?? RES_STATUS_OPTIONS[0];
                  return (
                    <div
                      key={res.id}
                      className="bg-[#140D0A] border border-[#D49B27]/25 p-3.5 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#F7D774] px-2.5 py-0.5 bg-[#0A0605] border border-[#D49B27]/40">
                            #{res.id}
                          </span>
                          <span className={`text-[11px] px-2.5 py-0.5 border ${statusMeta.badge}`}>
                            {statusMeta.label}
                          </span>
                          <span className="text-xs font-semibold text-white">
                            {res.time} &bull; {res.date} ({res.guests} khách)
                          </span>
                        </div>
                        <p className="text-xs text-[#E2D8C9]">
                          <strong>{res.customerName}</strong> &bull; {res.phone}
                          {res.email && ` • ${res.email}`}
                        </p>
                        <p className="text-[11px] text-[#9C8F7E]">
                          {SEATING_LABELS[res.seating]} &bull; {res.occasion}
                        </p>
                        {res.specialRequest && (
                          <p className="text-[11px] italic text-amber-300/90">
                            Ghi chú: {res.specialRequest}
                          </p>
                        )}
                      </div>

                      <select
                        value={status}
                        onChange={(e) =>
                          void handleUpdateReservation(
                            res.id,
                            e.target.value as NonNullable<ReservationRecord['status']>
                          )
                        }
                        className="bg-[#0A0605] border border-[#D49B27]/35 px-3 py-2 text-xs text-white focus:outline-none cursor-pointer self-start md:self-center"
                      >
                        {RES_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 3: MENU ==================== */}
        {activeTab === 'menu' && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row gap-3 justify-between">
              <div className="flex flex-col sm:flex-row gap-3 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#8C7E6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={menuSearch}
                    onChange={(e) => setMenuSearch(e.target.value)}
                    placeholder="Tìm theo mã số, tên món..."
                    className="w-full bg-[#140D0A] border border-white/15 focus:border-[#F7D774] pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
                <select
                  value={menuCatFilter}
                  onChange={(e) => setMenuCatFilter(e.target.value)}
                  className="bg-[#140D0A] border border-white/15 focus:border-[#F7D774] px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="all">Tất cả danh mục</option>
                  {DISH_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={openCreateDishModal}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Thêm Món Mới</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredMenu.map((dish) => {
                const available = dish.isAvailable !== false;
                return (
                  <div
                    key={dish.id}
                    className={`bg-[#140D0A] border p-2.5 sm:p-3.5 flex items-center gap-2.5 sm:gap-3.5 ${
                      available ? 'border-white/12' : 'border-red-500/30 opacity-75'
                    }`}
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="w-14 h-14 sm:w-16 sm:h-16 object-cover border border-white/10 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 bg-white/5 text-[#F7D774] shrink-0">
                          #{dish.code}
                        </span>
                        <p className="text-xs sm:text-sm font-medium text-white truncate">{dish.name}</p>
                      </div>
                      <p className="text-[11px] sm:text-xs text-[#F7D774] font-semibold mt-0.5">
                        {formatVND(dish.price)}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-[#8C7E6E] truncate">{dish.shortDesc}</p>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <button
                        onClick={() => void handleToggleDishAvailability(dish)}
                        className={`px-2.5 py-1 text-[10px] uppercase tracking-wider border cursor-pointer ${
                          available
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-red-500/15 border-red-500/40 text-red-300'
                        }`}
                      >
                        {available ? 'Đang bán' : 'Tạm hết'}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => openEditDishModal(dish)}
                          title="Chỉnh sửa món"
                          className="p-1.5 border border-white/15 hover:border-[#F7D774] text-[#D8CFC2] hover:text-[#F7D774] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => void handleDeleteDish(dish)}
                          title="Xóa món"
                          className="p-1.5 border border-white/15 hover:border-red-500 text-[#D8CFC2] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: PROMOS ==================== */}
        {activeTab === 'promos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreatePromo}
              className="lg:col-span-5 bg-[#140D0A] border border-[#D49B27]/25 p-5 space-y-4 h-fit"
            >
              <h3 className="font-display text-xl text-[#F7D774]">Tạo Mã Ưu Đãi Mới</h3>
              <div className="space-y-1">
                <label className="text-xs text-[#C7BEB0]">Mã giảm giá *</label>
                <input
                  type="text"
                  required
                  value={promoCodeInput}
                  onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                  placeholder="VD: JAPA20"
                  className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-xs text-white font-mono uppercase focus:border-[#F7D774] focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#C7BEB0]">Mô tả ngắn *</label>
                <input
                  type="text"
                  required
                  value={promoLabelInput}
                  onChange={(e) => setPromoLabelInput(e.target.value)}
                  placeholder="Giảm 20% cho đơn từ 500.000₫"
                  className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#F7D774] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs text-[#C7BEB0]">Loại giảm</label>
                  <select
                    value={promoTypeInput}
                    onChange={(e) => setPromoTypeInput(e.target.value as 'percent' | 'fixed')}
                    className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#F7D774] focus:outline-none"
                  >
                    <option value="percent">Theo phần trăm (%)</option>
                    <option value="fixed">Số tiền cố định (₫)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[#C7BEB0]">
                    Giá trị ({promoTypeInput === 'percent' ? '%' : 'VNĐ'})
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={promoValueInput}
                    onChange={(e) => setPromoValueInput(e.target.value)}
                    className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#F7D774] focus:outline-none"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[#C7BEB0]">Đơn tối thiểu (VNĐ)</label>
                <input
                  type="number"
                  min={0}
                  value={promoMinOrderInput}
                  onChange={(e) => setPromoMinOrderInput(e.target.value)}
                  className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#F7D774] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={savingPromo}
                className="w-full py-2.5 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-widest cursor-pointer"
              >
                {savingPromo ? 'Đang tạo...' : 'Tạo Mã Ưu Đãi'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {promos.length === 0 ? (
                <div className="py-12 text-center bg-[#140D0A] border border-white/10 text-xs text-[#A69C8E]">
                  Chưa có mã ưu đãi nào.
                </div>
              ) : (
                promos.map((p) => (
                  <div
                    key={p.code}
                    className="bg-[#140D0A] border border-[#D49B27]/25 p-4 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#F7D774] px-2.5 py-0.5 bg-[#0A0605] border border-[#D49B27]/40">
                          {p.code}
                        </span>
                        <span className="text-xs text-emerald-400 font-medium">
                          {p.type === 'percent' ? `Giảm ${p.value}%` : `Giảm ${formatVND(p.value)}`}
                        </span>
                      </div>
                      <p className="text-xs text-[#E2D8C9]">{p.label}</p>
                      <p className="text-[11px] text-[#8C7E6E]">
                        Đơn tối thiểu: {formatVND(p.minOrder)}
                      </p>
                    </div>
                    <button
                      onClick={() => void handleDeletePromo(p.code)}
                      className="p-2 border border-white/15 hover:border-red-500 text-[#B8AA99] hover:text-red-400 cursor-pointer"
                      title="Xóa mã"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 5: REVIEWS ==================== */}
        {activeTab === 'reviews' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8C7E6E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={reviewSearch}
                  onChange={(e) => setReviewSearch(e.target.value)}
                  placeholder="Tìm theo tên khách hoặc nội dung đánh giá..."
                  className="w-full bg-[#140D0A] border border-white/15 focus:border-[#F7D774] pl-10 pr-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
              <div className="text-xs text-[#C7BEB0]">
                {reviews.length > 0 ? (
                  <span>
                    Trung bình:{' '}
                    <strong className="text-[#F7D774]">{reviewAvg.toFixed(1)} ★</strong> ({reviews.length}{' '}
                    đánh giá)
                  </span>
                ) : (
                  <span>Chưa có đánh giá nào</span>
                )}
              </div>
            </div>

            {filteredReviews.length === 0 ? (
              <div className="py-16 text-center bg-[#140D0A] border border-white/10 text-sm text-[#A69C8E]">
                Chưa có đánh giá nào từ khách hàng.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-[#140D0A] border border-[#D49B27]/25 p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-[#F7D774]">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < review.rating ? 'fill-current' : 'text-[#4A4038]'
                              }`}
                            />
                          ))}
                          <span className="ml-1.5 text-[11px] text-[#9C8F7E]">
                            {new Date(review.createdAt).toLocaleString('vi-VN')}
                          </span>
                        </div>
                        <button
                          onClick={() => void handleDeleteReview(review)}
                          title="Xóa đánh giá"
                          className="p-1.5 border border-white/15 hover:border-red-500 text-[#B8AA99] hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-sm text-[#E2D8C9] italic leading-relaxed">
                        “{review.comment}”
                      </p>
                    </div>
                    <div className="pt-3 border-t border-white/10 text-xs flex items-center justify-between">
                      <span className="font-semibold text-[#FDE68A]">{review.customerName}</span>
                      <span className="text-[#8C7E6E]">{review.visitType}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Dish Modal */}
      {dishModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setDishModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#140D0A] border border-[#D49B27]/40 p-4 sm:p-6 space-y-4 sm:space-y-5 my-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl sm:text-2xl text-[#F7D774]">
                {editingDishId ? 'Chỉnh Sửa Món Ăn' : 'Thêm Món Mới'}
              </h3>
              <button
                onClick={() => setDishModalOpen(false)}
                className="p-1.5 text-[#A69C8E] hover:text-white border border-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDish} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#C7BEB0]">Mã món (code) *</label>
                  <input
                    type="text"
                    required
                    value={dishForm.code}
                    onChange={(e) => setDishForm({ ...dishForm, code: e.target.value })}
                    className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-white focus:border-[#F7D774] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#C7BEB0]">Danh mục *</label>
                  <select
                    value={dishForm.category}
                    onChange={(e) =>
                      setDishForm({
                        ...dishForm,
                        category: e.target.value as Exclude<CategoryId, 'all'>,
                      })
                    }
                    className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-white focus:border-[#F7D774] focus:outline-none"
                  >
                    {DISH_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[#C7BEB0]">Tên món (Tiếng Việt) *</label>
                <input
                  type="text"
                  required
                  value={dishForm.name}
                  onChange={(e) => setDishForm({ ...dishForm, name: e.target.value })}
                  className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-white focus:border-[#F7D774] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[#C7BEB0]">Tên Tiếng Anh</label>
                  <input
                    type="text"
                    value={dishForm.enName}
                    onChange={(e) => setDishForm({ ...dishForm, enName: e.target.value })}
                    className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-white focus:border-[#F7D774] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[#C7BEB0]">Tên Tiếng Nhật</label>
                  <input
                    type="text"
                    value={dishForm.jpName}
                    onChange={(e) => setDishForm({ ...dishForm, jpName: e.target.value })}
                    className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-white focus:border-[#F7D774] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[#C7BEB0]">Giá bán (VNĐ) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={dishForm.price}
                  onChange={(e) => setDishForm({ ...dishForm, price: e.target.value })}
                  className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-white focus:border-[#F7D774] focus:outline-none"
                />
              </div>

              {/* Dish Image: Upload from device OR Paste URL */}
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[#C7BEB0]">Ảnh món *</label>
                  <div className="inline-flex bg-[#0A0605] border border-white/15 p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setImageInputMode('upload');
                        setUploadImageError('');
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                        imageInputMode === 'upload'
                          ? 'bg-[#D49B27] text-[#0A0605] font-semibold'
                          : 'text-[#B8AA99] hover:text-white'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      <span>Tải ảnh từ máy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setImageInputMode('url');
                        setUploadImageError('');
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                        imageInputMode === 'url'
                          ? 'bg-[#D49B27] text-[#0A0605] font-semibold'
                          : 'text-[#B8AA99] hover:text-white'
                      }`}
                    >
                      <Link2 className="w-3 h-3" />
                      <span>Gắn link ảnh</span>
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  {/* Thumbnail preview */}
                  <div className="w-20 h-20 bg-[#0A0605] border border-[#D49B27]/30 shrink-0 flex items-center justify-center overflow-hidden">
                    {dishForm.image && !previewBroken ? (
                      <img
                        src={dishForm.image}
                        alt="Xem trước ảnh món"
                        onError={() => setPreviewBroken(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-[#6A5E52]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-2">
                    {imageInputMode === 'upload' ? (
                      <label
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          void handleDishImageFile(e.dataTransfer.files?.[0]);
                        }}
                        className="flex flex-col items-center justify-center gap-1.5 w-full min-h-20 px-3 py-3 bg-[#0A0605] border border-dashed border-[#D49B27]/45 hover:border-[#F7D774] text-center cursor-pointer transition-colors"
                      >
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          className="hidden"
                          disabled={uploadingImage}
                          onChange={(e) => {
                            void handleDishImageFile(e.target.files?.[0]);
                            e.target.value = '';
                          }}
                        />
                        {uploadingImage ? (
                          <span className="inline-flex items-center gap-1.5 text-[#F7D774]">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            Đang tải ảnh lên...
                          </span>
                        ) : (
                          <>
                            <span className="inline-flex items-center gap-1.5 text-[#FDE68A] font-medium">
                              <Upload className="w-3.5 h-3.5" />
                              Chọn ảnh từ máy hoặc kéo thả vào đây
                            </span>
                            <span className="text-[10px] text-[#8C7E6E]">
                              Hỗ trợ JPG, PNG, WEBP, GIF (tối đa 5MB)
                            </span>
                          </>
                        )}
                      </label>
                    ) : (
                      <input
                        type="text"
                        required
                        value={dishForm.image}
                        onChange={(e) => {
                          setDishForm({ ...dishForm, image: e.target.value });
                          setPreviewBroken(false);
                        }}
                        placeholder="https://... hoặc /assets/dishes/sashimi-ca-hoi.jpg"
                        className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-white focus:border-[#F7D774] focus:outline-none"
                      />
                    )}

                    {dishForm.image && imageInputMode === 'upload' && (
                      <p className="text-[10px] text-[#8C7E6E] truncate">
                        Ảnh hiện tại: <span className="text-[#D8CFC2]">{dishForm.image}</span>
                      </p>
                    )}

                    {uploadImageError && (
                      <p className="text-[11px] text-red-400">{uploadImageError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[#C7BEB0]">Mô tả ngắn *</label>
                <textarea
                  rows={2}
                  required
                  value={dishForm.shortDesc}
                  onChange={(e) => setDishForm({ ...dishForm, shortDesc: e.target.value })}
                  className="w-full bg-[#0A0605] border border-white/15 px-3 py-2 text-white focus:border-[#F7D774] focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDishModalOpen(false)}
                  className="px-4 py-2 border border-white/15 text-[#C7BEB0] hover:text-white cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingDish || uploadingImage}
                  className="px-5 py-2 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white font-semibold uppercase tracking-wider cursor-pointer"
                >
                  {savingDish ? 'Đang lưu...' : editingDishId ? 'Lưu Thay Đổi' : 'Thêm Món'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
