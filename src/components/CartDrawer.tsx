import React, { useState } from 'react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Tag,
  Truck,
  Store,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import type { CartItem, FulfillmentMode, MenuItem } from '../types';
import {
  FREE_SHIPPING_THRESHOLD,
  MENU_ITEMS,
  PROMO_CODES,
  STANDARD_SHIPPING_FEE,
  formatVND,
} from '../data/menuData';
import { validatePromoApi, type PromoItem } from '../services/api';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  menuItems?: MenuItem[];
  promoMap?: Record<string, PromoItem>;
  fulfillment: FulfillmentMode;
  onChangeFulfillment: (mode: FulfillmentMode) => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onQuickAdd: (dish: MenuItem) => void;
  appliedPromo: string;
  onApplyPromo: (code: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  menuItems = MENU_ITEMS,
  promoMap = PROMO_CODES,
  fulfillment,
  onChangeFulfillment,
  onUpdateQty,
  onRemoveItem,
  onQuickAdd,
  appliedPromo,
  onApplyPromo,
  onCheckout,
}) => {
  const [promoInput, setPromoInput] = useState(appliedPromo);
  const [promoError, setPromoError] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  let discount = 0;
  const activePromoObj = appliedPromo ? promoMap[appliedPromo] : undefined;
  if (activePromoObj && subtotal >= activePromoObj.minOrder) {
    discount =
      activePromoObj.type === 'percent'
        ? Math.round((subtotal * activePromoObj.value) / 100)
        : activePromoObj.value;
  }

  const shippingFee =
    fulfillment !== 'delivery' || subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const total = Math.max(0, subtotal - discount + shippingFee);
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  // Smart upsell suggestions (drinks & desserts not yet in cart)
  const inCartIds = new Set(items.map((i) => i.dish.id));
  const upsells = menuItems
    .filter((m) => (m.category === 'drinks' || m.id === 'j150') && !inCartIds.has(m.id))
    .slice(0, 2);

  const handlePromoApply = async (codeToTry: string) => {
    const clean = codeToTry.trim().toUpperCase();
    setPromoInput(clean);
    if (!clean) {
      onApplyPromo('');
      setPromoError('');
      return;
    }

    try {
      await validatePromoApi(clean, subtotal);
      setPromoError('');
      onApplyPromo(clean);
      return;
    } catch (err) {
      // Fallback to local promoMap only if backend is unreachable (network error)
      const isNetworkErr = err instanceof TypeError;
      if (!isNetworkErr) {
        setPromoError(err instanceof Error ? err.message : 'Mã ưu đãi không hợp lệ.');
        return;
      }
    }

    const found = promoMap[clean];
    if (!found) {
      setPromoError('Mã ưu đãi không hợp lệ. Thử JAPA10 hoặc JAPADN.');
      return;
    }
    if (subtotal < found.minOrder) {
      setPromoError(`Mã ${clean} áp dụng cho đơn từ ${formatVND(found.minOrder)}.`);
      return;
    }
    setPromoError('');
    onApplyPromo(clean);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex justify-end" onClick={onClose}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#141210] border-l border-[#C8A267]/30 h-full flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C8A267]" />
            <div>
              <h2 className="font-display text-xl text-[#FAF7F2]">Giỏ Hàng Của Quý Khách</h2>
              <p className="text-[11px] text-[#A69C8E]">
                {items.reduce((s, i) => s + i.quantity, 0)} món đã chọn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#A69C8E] hover:text-[#FAF7F2] border border-white/10 hover:border-[#C8A267] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Fulfillment Toggle */}
        <div className="px-5 pt-4 pb-3 border-b border-white/8 space-y-2.5">
          <div className="grid grid-cols-2 gap-1.5 bg-[#0E0D0C] p-1 border border-white/10">
            <button
              onClick={() => onChangeFulfillment('delivery')}
              className={`py-2 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                fulfillment === 'delivery'
                  ? 'bg-[#B8342A] text-[#FAF7F2]'
                  : 'text-[#A69C8E] hover:text-white'
              }`}
            >
              <Truck className="w-3.5 h-3.5" /> Giao tận nơi
            </button>
            <button
              onClick={() => onChangeFulfillment('pickup')}
              className={`py-2 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                fulfillment === 'pickup'
                  ? 'bg-[#C8A267] text-[#0E0D0C] font-semibold'
                  : 'text-[#A69C8E] hover:text-white'
              }`}
            >
              <Store className="w-3.5 h-3.5" /> Tự đến lấy
            </button>
          </div>

          {fulfillment === 'delivery' && subtotal > 0 && (
            <p className="text-[11px] text-[#C7BEB0]">
              {remainingForFreeShip > 0 ? (
                <>
                  Còn thiếu <strong className="text-[#C8A267]">{formatVND(remainingForFreeShip)}</strong>{' '}
                  để miễn phí vận chuyển.
                </>
              ) : (
                <span className="text-emerald-400">✓ Đã đạt điều kiện miễn phí giao hàng!</span>
              )}
            </p>
          )}
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 mx-auto border border-[#C8A267]/30 bg-[#1B1815] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-[#C8A267]" />
              </div>
              <div className="space-y-1">
                <p className="font-display text-xl text-[#FAF7F2]">Giỏ hàng đang trống</p>
                <p className="text-xs text-[#A69C8E]">
                  Khám phá Thuyền Sashimi, JAPA BOWL, Cơm Trưa Nhật và Bò Nướng Yakiniku ngay nhé.
                </p>
              </div>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div
                  key={item.cartItemId}
                  className="p-3.5 bg-[#0E0D0C] border border-white/10 flex gap-3.5"
                >
                  <img
                    src={item.dish.image}
                    alt={item.dish.name}
                    className="w-16 h-16 object-cover shrink-0 border border-white/10"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-medium text-[#FAF7F2] leading-snug">
                        {item.dish.name}
                      </h4>
                      <button
                        onClick={() => onRemoveItem(item.cartItemId)}
                        className="text-[#787066] hover:text-[#E55B50] p-0.5 cursor-pointer"
                        aria-label="Xóa món"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {item.selectedModifiers.length > 0 && (
                      <ul className="text-[11px] text-[#9C9285] space-y-0.5">
                        {item.selectedModifiers.map((m) => (
                          <li key={`${m.groupId}-${m.optionId}`}>
                            &bull; {m.optionLabel}
                            {m.priceDelta > 0 && ` (+${formatVND(m.priceDelta)})`}
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.note && (
                      <p className="text-[11px] italic text-[#C8A267]">Ghi chú: {item.note}</p>
                    )}

                    <div className="pt-1.5 flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#C8A267]">
                        {formatVND(item.unitPrice * item.quantity)}
                      </span>
                      <div className="flex items-center border border-white/15 bg-[#171513]">
                        <button
                          onClick={() => onUpdateQty(item.cartItemId, -1)}
                          className="p-1.5 text-[#FAF7F2] hover:text-[#C8A267] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium text-[#FAF7F2]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQty(item.cartItemId, 1)}
                          className="p-1.5 text-[#FAF7F2] hover:text-[#C8A267] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Upsell pairing suggestions */}
              {upsells.length > 0 && (
                <div className="pt-3 border-t border-white/10 space-y-2.5">
                  <p className="text-[11px] uppercase tracking-wider text-[#C8A267] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Gợi ý dùng kèm hoàn hảo
                  </p>
                  <div className="space-y-2">
                    {upsells.map((dish) => (
                      <div
                        key={dish.id}
                        className="p-2.5 bg-[#171513] border border-white/8 flex items-center gap-3"
                      >
                        <img
                          src={dish.image}
                          alt={dish.name}
                          className="w-11 h-11 object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-[#FAF7F2] truncate">{dish.name}</p>
                          <p className="text-xs text-[#C8A267] font-medium">
                            {formatVND(dish.price)}
                          </p>
                        </div>
                        <button
                          onClick={() => onQuickAdd(dish)}
                          className="px-2.5 py-1.5 bg-[#25211D] hover:bg-[#C8A267] hover:text-[#0E0D0C] text-[#FAF7F2] text-[11px] font-medium transition-colors cursor-pointer"
                        >
                          + Thêm
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Totals & Promo */}
        {items.length > 0 && (
          <div className="p-5 bg-[#0E0D0C] border-t border-[#C8A267]/25 space-y-4">
            {/* Promo Code */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#C8A267] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Nhập mã ưu đãi (JAPA10)"
                    className="w-full bg-[#171513] border border-white/15 pl-8 pr-3 py-2 text-xs text-[#FAF7F2] uppercase focus:outline-none focus:border-[#C8A267]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handlePromoApply(promoInput)}
                  className="px-3.5 py-2 bg-[#25211D] hover:bg-[#C8A267] hover:text-[#0E0D0C] text-xs font-medium text-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Áp dụng
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.values(PROMO_CODES).map((p) => (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => handlePromoApply(p.code)}
                    className={`text-[10px] px-2 py-0.5 border cursor-pointer transition-colors ${
                      appliedPromo === p.code
                        ? 'border-emerald-500 text-emerald-400 bg-emerald-500/10'
                        : 'border-[#C8A267]/30 text-[#C8A267] hover:bg-[#C8A267]/10'
                    }`}
                  >
                    {p.code}: {p.label}
                  </button>
                ))}
              </div>
              {promoError && <p className="text-[11px] text-[#E55B50]">{promoError}</p>}
            </div>

            {/* Breakdown */}
            <div className="space-y-1.5 text-xs border-t border-white/10 pt-3">
              <div className="flex justify-between text-[#BDB4A6]">
                <span>Tạm tính</span>
                <span>{formatVND(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Ưu đãi ({appliedPromo})</span>
                  <span>-{formatVND(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#BDB4A6]">
                <span>
                  {fulfillment === 'delivery'
                    ? 'Phí giao hàng'
                    : fulfillment === 'dinein'
                      ? 'Phục vụ tại bàn'
                      : 'Tự đến lấy tại quán'}
                </span>
                <span>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#FAF7F2] pt-2 border-t border-white/10">
                <span>Tổng thanh toán</span>
                <span className="font-display text-xl text-[#C8A267]">{formatVND(total)}</span>
              </div>
            </div>

            <button
              onClick={onCheckout}
              className="w-full py-3.5 bg-[#B8342A] hover:bg-[#9D2920] text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-[#B8342A]/25"
            >
              <span>Tiến Hành Thanh Toán</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
