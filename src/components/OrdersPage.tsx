import React, { useState } from 'react';
import {
  ShoppingBag,
  Calendar,
  ChefHat,
  PackageCheck,
  Truck,
  Store,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import type { OrderRecord, OrderStatus, PageRoute, ReservationRecord } from '../types';
import { formatVND } from '../data/menuData';

interface OrdersPageProps {
  orders: OrderRecord[];
  reservations: ReservationRecord[];
  onAdvanceOrderStatus: (orderId: string) => void;
  onReorder: (order: OrderRecord) => void;
  onNavigate: (page: PageRoute) => void;
}

const STATUS_SEQUENCE: { key: OrderStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'received', label: 'Tiếp nhận', icon: CheckCircle2 },
  { key: 'preparing', label: 'Bếp chế biến', icon: ChefHat },
  { key: 'packing', label: 'Đóng hộp Nhật', icon: PackageCheck },
  { key: 'delivering', label: 'Đang giao', icon: Truck },
  { key: 'completed', label: 'Hoàn tất', icon: CheckCircle2 },
];

const PAYMENT_LABELS: Record<OrderRecord['paymentMethod'], string> = {
  vietqr: 'Chuyển khoản VietQR',
  momo: 'Ví MoMo / ZaloPay',
  card: 'Thẻ Tín dụng / ATM',
  cod: 'Tiền mặt (COD)',
};

const SEATING_LABELS: Record<ReservationRecord['seating'], string> = {
  'sushi-counter': 'Quầy Sushi Bar Mở',
  'main-hall': 'Sảnh Cây Phong Đỏ & BBQ',
  'moon-vip': 'Bàn Vòm Trăng VIP Nhóm',
};

const EXP_LABELS: Record<ReservationRecord['experience'], string> = {
  alacarte: 'Gọi Món Tự Chọn (Sushi & Lẩu Nướng)',
  'bbq-party': 'Tiệc Nhóm 4+ Khách (BBQ & Sushi)',
  'japa-night': 'Đêm Nghệ Thuật JAPA NIGHT',
};

export const OrdersPage: React.FC<OrdersPageProps> = ({
  orders,
  reservations,
  onAdvanceOrderStatus,
  onReorder,
  onNavigate,
}) => {
  const [tab, setTab] = useState<'orders' | 'reservations'>('orders');

  return (
    <div className="min-h-screen pt-24 pb-24 bg-[#0E0D0C]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="font-jp text-xs text-[#C8A267] tracking-[0.22em]">ご注文履歴</p>
            <h1 className="font-display text-3xl sm:text-4xl text-[#FAF7F2] mt-1">
              Đơn Hàng &amp; Lịch Đặt Bàn Của Tôi
            </h1>
          </div>

          <div className="inline-flex bg-[#171513] border border-white/15 p-1">
            <button
              onClick={() => setTab('orders')}
              className={`px-4 py-2 text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                tab === 'orders' ? 'bg-[#C8A267] text-[#0E0D0C] font-semibold' : 'text-[#BDB4A6]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Đơn Đặt Món ({orders.length})
            </button>
            <button
              onClick={() => setTab('reservations')}
              className={`px-4 py-2 text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${
                tab === 'reservations'
                  ? 'bg-[#C8A267] text-[#0E0D0C] font-semibold'
                  : 'text-[#BDB4A6]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Lịch Đặt Bàn ({reservations.length})
            </button>
          </div>
        </div>

        {tab === 'orders' ? (
          orders.length === 0 ? (
            <div className="py-20 text-center bg-[#171513] border border-white/10 space-y-4">
              <ShoppingBag className="w-10 h-10 text-[#C8A267] mx-auto" />
              <p className="font-display text-2xl text-[#FAF7F2]">Chưa có đơn đặt món nào</p>
              <p className="text-xs text-[#A69C8E]">
                Khám phá thực đơn Sashimi, JAPA BOWL, Cơm Trưa Nhật &amp; Lẩu Nướng BBQ tại JAPA Đà Nẵng.
              </p>
              <button
                onClick={() => onNavigate('menu')}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#B8342A] text-[#FAF7F2] text-xs font-semibold uppercase tracking-widest cursor-pointer"
              >
                <span>Đi Tới Thực Đơn</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const currentIndex = STATUS_SEQUENCE.findIndex((s) => s.key === order.status);
                return (
                  <div
                    key={order.id}
                    className="bg-[#171513] border border-[#C8A267]/25 p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#C8A267] px-3 py-1 bg-[#0E0D0C] border border-[#C8A267]/40">
                          #{order.id}
                        </span>
                        <div>
                          <p className="text-xs text-[#FAF7F2] font-medium">
                            {order.customerName} &bull; {order.phone}
                          </p>
                          <p className="text-[11px] text-[#8E8579]">
                            {new Date(order.createdAt).toLocaleString('vi-VN')} &bull;{' '}
                            {PAYMENT_LABELS[order.paymentMethod]}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {order.status !== 'completed' && (
                          <button
                            onClick={() => onAdvanceOrderStatus(order.id)}
                            className="px-3 py-1.5 text-[11px] border border-[#C8A267]/45 text-[#C8A267] hover:bg-[#C8A267] hover:text-[#0E0D0C] transition-colors cursor-pointer"
                          >
                            Cập nhật trạng thái kế tiếp
                          </button>
                        )}
                        <button
                          onClick={() => onReorder(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#B8342A] hover:bg-[#9D2920] text-[#FAF7F2] text-[11px] font-medium cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Đặt lại
                        </button>
                      </div>
                    </div>

                    {/* Tracker */}
                    <div className="grid grid-cols-5 gap-2">
                      {STATUS_SEQUENCE.map((step, idx) => {
                        const Icon = step.key === 'delivering' && order.fulfillment === 'pickup' ? Store : step.icon;
                        const label =
                          step.key === 'delivering' && order.fulfillment === 'pickup'
                            ? 'Sẵn sàng lấy'
                            : step.label;
                        const done = idx <= currentIndex;
                        return (
                          <div
                            key={step.key}
                            className={`p-2.5 border text-center space-y-1 ${
                              done
                                ? 'bg-[#C8A267]/12 border-[#C8A267] text-[#FAF7F2]'
                                : 'bg-[#0E0D0C] border-white/8 text-[#635B52]'
                            }`}
                          >
                            <Icon
                              className={`w-4 h-4 mx-auto ${
                                done ? 'text-[#C8A267]' : 'text-[#524B43]'
                              }`}
                            />
                            <p className="text-[10px] sm:text-[11px] font-medium leading-tight">
                              {label}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {/* Items & total */}
                    <div className="space-y-2 text-xs">
                      {order.items.map((item) => (
                        <div
                          key={item.cartItemId}
                          className="flex justify-between text-[#D8CFC2] border-b border-white/5 pb-1.5"
                        >
                          <span>
                            {item.quantity}x {item.dish.name}
                            {item.selectedModifiers.length > 0 && (
                              <span className="text-[#8E8579]">
                                {' '}
                                ({item.selectedModifiers.map((m) => m.optionLabel).join(', ')})
                              </span>
                            )}
                          </span>
                          <span className="shrink-0 font-medium text-[#FAF7F2]">
                            {formatVND(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                      <span className="text-[#A69C8E]">
                        Địa chỉ: {order.address} ({order.deliverySlot})
                      </span>
                      <span className="font-display text-xl text-[#C8A267] font-semibold">
                        Tổng: {formatVND(order.total)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : reservations.length === 0 ? (
          <div className="py-20 text-center bg-[#171513] border border-white/10 space-y-4">
            <Calendar className="w-10 h-10 text-[#C8A267] mx-auto" />
            <p className="font-display text-2xl text-[#FAF7F2]">Chưa có lịch đặt bàn nào</p>
            <p className="text-xs text-[#A69C8E]">
              Giữ chỗ tại Quầy Sushi Bar Mở, Sảnh Cây Phong Đỏ hoặc Bàn Vòm Trăng VIP ngay hôm nay.
            </p>
            <button
              onClick={() => onNavigate('reserve')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8A267] text-[#0E0D0C] text-xs font-bold uppercase tracking-widest cursor-pointer"
            >
              <span>Đặt Bàn Ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {reservations.map((res) => (
              <div
                key={res.id}
                className="bg-[#171513] border border-[#C8A267]/25 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#C8A267] px-2.5 py-1 bg-[#0E0D0C] border border-[#C8A267]/40">
                      #{res.id}
                    </span>
                    <span className="text-xs px-2.5 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      Đã xác nhận
                    </span>
                  </div>
                  <h3 className="font-display text-xl text-[#FAF7F2]">
                    {res.time} &bull; {res.date} ({res.guests} khách)
                  </h3>
                  <p className="text-xs text-[#C7BEB0]">
                    {SEATING_LABELS[res.seating]} &mdash;{' '}
                    <span className="text-[#C8A267]">{EXP_LABELS[res.experience]}</span>
                  </p>
                  <p className="text-xs text-[#8E8579]">
                    Khách hàng: {res.customerName} &bull; {res.phone} &bull; {res.occasion}
                  </p>
                  {res.specialRequest && (
                    <p className="text-xs italic text-[#A69C8E]">Ghi chú: {res.specialRequest}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
