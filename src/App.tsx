import { useEffect, useMemo, useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import type {
  CartItem,
  FulfillmentMode,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PageRoute,
  ReservationRecord,
  SelectedModifier,
} from './types';
import {
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
  STANDARD_SHIPPING_FEE,
  formatVND,
} from './data/menuData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { MenuPage } from './components/MenuPage';
import { AboutPage } from './components/AboutPage';
import { ReservePage } from './components/ReservePage';
import { OrdersPage } from './components/OrdersPage';
import { DishModal } from './components/DishModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [fulfillment, setFulfillment] = useState<FulfillmentMode>('delivery');
  const [cart, setCart] = useState<CartItem[]>(() => loadJSON('japa_cart', []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => loadJSON('japa_orders', []));
  const [reservations, setReservations] = useState<ReservationRecord[]>(() =>
    loadJSON('japa_reservations', [])
  );
  const [appliedPromo, setAppliedPromo] = useState<string>('');
  const [activeDish, setActiveDish] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('japa_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('japa_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('japa_reservations', JSON.stringify(reservations));
  }, [reservations]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleAddToCart = (
    dish: MenuItem,
    quantity: number,
    selectedModifiers: SelectedModifier[],
    note: string
  ) => {
    const modKey = selectedModifiers
      .map((m) => `${m.groupId}:${m.optionId}`)
      .sort()
      .join('|');
    const cartItemId = `${dish.id}__${modKey}__${note}`;
    const extraPrice = selectedModifiers.reduce((sum, m) => sum + m.priceDelta, 0);
    const unitPrice = dish.price + extraPrice;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartItemId,
          dish,
          quantity,
          selectedModifiers,
          note,
          unitPrice,
        },
      ];
    });

    showToast(`Đã thêm "${dish.name}" vào giỏ hàng`);
  };

  const handleQuickAdd = (dish: MenuItem) => {
    const defaultModifiers: SelectedModifier[] = [];
    dish.modifiers?.forEach((group) => {
      if (group.required && group.options.length > 0) {
        defaultModifiers.push({
          groupId: group.id,
          groupTitle: group.title,
          optionId: group.options[0].id,
          optionLabel: group.options[0].label,
          priceDelta: group.options[0].priceDelta,
        });
      }
    });
    handleAddToCart(dish, 1, defaultModifiers, '');
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const { cartCount, subtotal, discount, shippingFee, total } = useMemo(() => {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const sub = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

    let disc = 0;
    const promo = appliedPromo ? PROMO_CODES[appliedPromo] : undefined;
    if (promo && sub >= promo.minOrder) {
      disc = promo.type === 'percent' ? Math.round((sub * promo.value) / 100) : promo.value;
    }

    const ship =
      fulfillment !== 'delivery' || sub === 0 || sub >= FREE_SHIPPING_THRESHOLD
        ? 0
        : STANDARD_SHIPPING_FEE;

    return {
      cartCount: count,
      subtotal: sub,
      discount: disc,
      shippingFee: ship,
      total: Math.max(0, sub - disc + ship),
    };
  }, [cart, appliedPromo, fulfillment]);

  const handleCompleteOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    setAppliedPromo('');
  };

  const handleConfirmReservation = (res: ReservationRecord) => {
    setReservations((prev) => [res, ...prev]);
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    const flow: OrderStatus[] = ['received', 'preparing', 'packing', 'delivering', 'completed'];
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const idx = flow.indexOf(order.status);
        const nextStatus = flow[Math.min(flow.length - 1, idx + 1)];
        return { ...order, status: nextStatus };
      })
    );
  };

  const handleReorder = (order: OrderRecord) => {
    setCart(order.items);
    setFulfillment(order.fulfillment);
    setCartOpen(true);
    showToast(`Đã đưa lại các món từ đơn #${order.id} vào giỏ hàng`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0E0D0C] text-[#F5F0E6]">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        cartCount={cartCount}
        cartTotal={total}
        onOpenCart={() => setCartOpen(true)}
        ordersCount={orders.length + reservations.length}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={setCurrentPage}
            onSelectDish={setActiveDish}
            onQuickAdd={handleQuickAdd}
          />
        )}
        {currentPage === 'menu' && (
          <MenuPage
            fulfillment={fulfillment}
            onChangeFulfillment={setFulfillment}
            cartSubtotal={subtotal}
            onSelectDish={setActiveDish}
            onQuickAdd={handleQuickAdd}
          />
        )}
        {currentPage === 'about' && <AboutPage onNavigate={setCurrentPage} />}
        {currentPage === 'reserve' && (
          <ReservePage
            onConfirmReservation={handleConfirmReservation}
            onNavigate={setCurrentPage}
          />
        )}
        {currentPage === 'orders' && (
          <OrdersPage
            orders={orders}
            reservations={reservations}
            onAdvanceOrderStatus={handleAdvanceOrderStatus}
            onReorder={handleReorder}
            onNavigate={setCurrentPage}
          />
        )}
      </main>

      <Footer onNavigate={setCurrentPage} />

      {/* Mobile Floating Cart Bar */}
      {cartCount > 0 && !cartOpen && !checkoutOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-30 sm:hidden">
          <button
            onClick={() => setCartOpen(true)}
            className="w-full py-3.5 px-5 bg-[#B8342A] text-[#FAF7F2] shadow-2xl shadow-black/80 border border-[#C8A267]/40 flex items-center justify-between text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" /> Xem Giỏ Hàng ({cartCount} món)
            </span>
            <span className="font-display text-base">{formatVND(total)}</span>
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#171513] border border-[#C8A267] text-[#FAF7F2] px-4 py-3 shadow-2xl flex items-center gap-2.5 text-xs animate-fade-up max-w-sm">
          <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5" />
          </span>
          <span>{toast}</span>
        </div>
      )}

      {/* Dish Customization Modal */}
      <DishModal
        dish={activeDish}
        onClose={() => setActiveDish(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        fulfillment={fulfillment}
        onChangeFulfillment={setFulfillment}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onQuickAdd={handleQuickAdd}
        appliedPromo={appliedPromo}
        onApplyPromo={setAppliedPromo}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />

      {/* Multi-step Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={cart}
        fulfillment={fulfillment}
        subtotal={subtotal}
        discount={discount}
        promoCode={appliedPromo}
        shippingFee={shippingFee}
        total={total}
        onCompleteOrder={handleCompleteOrder}
        onViewOrders={() => {
          setCurrentPage('orders');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}

export default App;
