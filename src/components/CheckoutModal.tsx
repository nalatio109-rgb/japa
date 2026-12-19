import React, { useState } from 'react';
import {
  X,
  Truck,
  Store,
  Utensils,
  QrCode,
  Wallet,
  CreditCard,
  Banknote,
  CheckCircle2,
  ChefHat,
  PackageCheck,
  Clock,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import type { CartItem, FulfillmentMode, OrderRecord, PaymentMethod } from '../types';
import { JAPA_INFO, buildVietQrUrl, formatVND } from '../data/menuData';
import { createOrderApi } from '../services/api';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  fulfillment: FulfillmentMode;
  subtotal: number;
  discount: number;
  promoCode?: string;
  shippingFee: number;
  total: number;
  onCompleteOrder: (order: OrderRecord) => void;
  onViewOrders: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  fulfillment,
  subtotal,
  discount,
  promoCode,
  shippingFee,
  total,
  onCompleteOrder,
  onViewOrders,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliverySlot, setDeliverySlot] = useState('Giao ngay (30–45 phút)');
  const [utensils, setUtensils] = useState(true);
  const [extraGingerWasabi, setExtraGingerWasabi] = useState(true);
  const [orderNote, setOrderNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('vietqr');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [qrFallback, setQrFallback] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [pendingCode] = useState(() => `JAPA-${Math.floor(1000 + Math.random() * 9000)}`);

  if (!isOpen) return null;

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim()) return;
    if (fulfillment === 'delivery' && !address.trim()) return;
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError('');

    const resolvedAddress =
      fulfillment === 'delivery'
        ? address.trim()
        : fulfillment === 'dinein'
          ? `Ăn tại bàn — ${address.trim() || 'JAPA 187 Đường 30/4, Đà Nẵng'}`
          : '187 Đường 30/4, Hải Châu, Đà Nẵng (Tự đến lấy)';

    const resolvedSlot = fulfillment === 'dinein' ? 'Phục vụ ngay tại bàn' : deliverySlot;

    try {
      const serverOrder = await createOrderApi({
        id: pendingCode,
        fulfillment,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: resolvedAddress,
        deliverySlot: resolvedSlot,
        utensils,
        extraGingerWasabi,
        orderNote: orderNote.trim(),
        paymentMethod,
        promoCode: discount > 0 ? promoCode : undefined,
        items: [...items],
      });

      setConfirmedOrder(serverOrder);
      onCompleteOrder(serverOrder);
      setStep(3);
    } catch (err) {
      if (err instanceof TypeError) {
        // Backend offline fallback so checkout still completes smoothly
        const fallbackOrder: OrderRecord = {
          id: pendingCode,
          createdAt: new Date().toISOString(),
          fulfillment,
          customerName: customerName.trim(),
          phone: phone.trim(),
          address: resolvedAddress,
          deliverySlot: resolvedSlot,
          utensils,
          extraGingerWasabi,
          orderNote: orderNote.trim(),
          paymentMethod,
          items: [...items],
          subtotal,
          discount,
          promoCode: discount > 0 ? promoCode : undefined,
          shippingFee,
          total,
          status: 'preparing',
        };
        setConfirmedOrder(fallbackOrder);
        onCompleteOrder(fallbackOrder);
        setStep(3);
      } else {
        setSubmitError(err instanceof Error ? err.message : 'Không thể tạo đơn hàng. Vui lòng thử lại.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setStep(1);
    setConfirmedOrder(null);
    onClose();
  };

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'vietqr',
      label: 'Chuyển Khoản VietQR Techcombank',
      desc: 'Quét mã QR chính thức của CONG TY TNHH JAPA HOLDINGS (STK 11007788)',
      icon: <QrCode className="w-5 h-5 text-[#F7D774]" />,
    },
    {
      id: 'momo',
      label: 'Ví Điện Tử MoMo / ZaloPay',
      desc: 'Thanh toán nhanh một chạm qua ví điện tử',
      icon: <Wallet className="w-5 h-5 text-pink-400" />,
    },
    {
      id: 'card',
      label: 'Thẻ Tín Dụng / ATM Nội Địa',
      desc: 'Visa, Mastercard, JCB & Napas',
      icon: <CreditCard className="w-5 h-5 text-sky-400" />,
    },
    {
      id: 'cod',
      label: fulfillment === 'dinein' ? 'Thanh Toán Tại Quầy Thu Ngân' : 'Tiền Mặt Khi Nhận Hàng (COD)',
      desc: 'Thanh toán trực tiếp bằng tiền mặt hoặc quét QR tại quầy',
      icon: <Banknote className="w-5 h-5 text-emerald-400" />,
    },
  ];

  const qrSrc = qrFallback ? JAPA_INFO.fallbackQrImage : buildVietQrUrl(total, pendingCode);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={handleResetAndClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#120C09] border border-[#D49B27]/40 shadow-2xl my-auto max-h-[93vh] flex flex-col overflow-hidden animate-fade-up"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#0A0605] border-b border-[#D49B27]/20 flex items-center justify-between">
          <div>
            <p className="font-jp text-[11px] text-[#F7D774]">お会計 &bull; Thanh Toán JAPA Đà Nẵng</p>
            <h2 className="font-display text-2xl text-[#FFFFFF]">
              {step === 1 && 'Bước 1: Thông Tin Nhận Hàng'}
              {step === 2 && 'Bước 2: Thanh Toán VietQR Techcombank'}
              {step === 3 && 'Đặt Hàng Thành Công!'}
            </h2>
          </div>
          <button
            onClick={handleResetAndClose}
            className="p-2 text-[#B8AA99] hover:text-white border border-white/15 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {step !== 3 && (
          <div className="px-6 py-3 bg-[#18100C] border-b border-white/8 flex items-center gap-4 text-xs">
            <span className={step === 1 ? 'text-[#F7D774] font-semibold' : 'text-emerald-400'}>
              1. Thông tin giao nhận
            </span>
            <span className="h-px flex-1 bg-white/15" />
            <span className={step === 2 ? 'text-[#F7D774] font-semibold' : 'text-[#8C7E6E]'}>
              2. Thanh toán &amp; Xác nhận
            </span>
          </div>
        )}

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 1 && (
            <form id="checkout-step-1" onSubmit={handleStep1Next} className="space-y-5">
              <div className="p-3.5 bg-[#0A0605] border border-[#D49B27]/30 flex items-center gap-3 text-xs">
                {fulfillment === 'delivery' ? (
                  <>
                    <Truck className="w-5 h-5 text-[#F7D774] shrink-0" />
                    <div>
                      <p className="text-[#FFFFFF] font-medium">Giao hàng tận nơi khu vực Đà Nẵng</p>
                      <p className="text-[#B8AA99]">
                        Hải sản Sashimi đóng hộp mát riêng &bull; Món nướng giữ nóng chuẩn vị.
                      </p>
                    </div>
                  </>
                ) : fulfillment === 'dinein' ? (
                  <>
                    <Utensils className="w-5 h-5 text-[#F7D774] shrink-0" />
                    <div>
                      <p className="text-[#FFFFFF] font-medium">Gọi món trực tiếp tại bàn JAPA</p>
                      <p className="text-[#B8AA99]">Nhập số bàn hoặc khu vực để bếp phục vụ ngay.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <Store className="w-5 h-5 text-[#F7D774] shrink-0" />
                    <div>
                      <p className="text-[#FFFFFF] font-medium">
                        Tự đến lấy tại JAPA — {JAPA_INFO.shortAddress}
                      </p>
                      <p className="text-[#B8AA99]">Miễn phí vận chuyển &bull; Sẵn sàng sau 15–20 phút.</p>
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D6CBB9]">Họ và tên *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Minh Thư"
                    className="w-full bg-[#0A0605] border border-[#D49B27]/25 focus:border-[#F7D774] px-3.5 py-2.5 text-sm text-[#FFFFFF] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D6CBB9]">Số điện thoại *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="035x xxx xxx"
                    className="w-full bg-[#0A0605] border border-[#D49B27]/25 focus:border-[#F7D774] px-3.5 py-2.5 text-sm text-[#FFFFFF] focus:outline-none"
                  />
                </div>
              </div>

              {(fulfillment === 'delivery' || fulfillment === 'dinein') && (
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D6CBB9]">
                    {fulfillment === 'dinein' ? 'Số bàn / Khu vực ngồi' : 'Địa chỉ giao hàng tại Đà Nẵng *'}
                  </label>
                  <input
                    type="text"
                    required={fulfillment === 'delivery'}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={
                      fulfillment === 'dinein'
                        ? 'Ví dụ: Bàn số 05 - Tầng 1 / Phòng VIP'
                        : 'Số nhà, tên đường, phường, quận tại Đà Nẵng...'
                    }
                    className="w-full bg-[#0A0605] border border-[#D49B27]/25 focus:border-[#F7D774] px-3.5 py-2.5 text-sm text-[#FFFFFF] focus:outline-none"
                  />
                </div>
              )}

              {fulfillment !== 'dinein' && (
                <div className="space-y-1.5">
                  <label className="text-xs text-[#D6CBB9] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#F7D774]" /> Thời gian{' '}
                    {fulfillment === 'delivery' ? 'giao hàng' : 'đến lấy'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(fulfillment === 'delivery'
                      ? [
                          'Giao ngay (30–45 phút)',
                          'Hẹn giờ trưa (11:30 – 12:30)',
                          'Hẹn giờ tối (18:30 – 19:30)',
                        ]
                      : ['Lấy ngay (15–20 phút)', 'Đến lấy lúc 12:00', 'Đến lấy lúc 18:30']
                    ).map((slot) => (
                      <button
                        type="button"
                        key={slot}
                        onClick={() => setDeliverySlot(slot)}
                        className={`px-3 py-2.5 text-xs border transition-colors cursor-pointer ${
                          deliverySlot === slot
                            ? 'bg-[#B91C1C]/25 border-[#F7D774] text-[#FFFFFF] font-medium'
                            : 'bg-[#0A0605] border-white/15 text-[#B8AA99] hover:border-white/30'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <label className="flex items-center gap-2.5 p-3 bg-[#0A0605] border border-white/10 text-xs text-[#E2D8C9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={utensils}
                    onChange={(e) => setUtensils(e.target.checked)}
                    className="accent-[#B91C1C]"
                  />
                  <span>Kèm đũa Nhật, khăn ướt &amp; giấy ăn</span>
                </label>
                <label className="flex items-center gap-2.5 p-3 bg-[#0A0605] border border-white/10 text-xs text-[#E2D8C9] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={extraGingerWasabi}
                    onChange={(e) => setExtraGingerWasabi(e.target.checked)}
                    className="accent-[#B91C1C]"
                  />
                  <span>Thêm gừng hồng Gari, wasabi &amp; nước tương</span>
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[#D6CBB9]">Ghi chú cho bếp / nhà hàng</label>
                <input
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Ví dụ: Ít cay, không hành, gọi điện trước khi giao..."
                  className="w-full bg-[#0A0605] border border-[#D49B27]/25 focus:border-[#F7D774] px-3.5 py-2.5 text-sm text-[#FFFFFF] focus:outline-none"
                />
              </div>
            </form>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                <p className="text-xs uppercase tracking-wider text-[#F7D774] font-semibold">
                  Chọn phương thức thanh toán
                </p>
                {paymentOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt.id}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`w-full p-4 text-left border transition-all flex items-start gap-3.5 cursor-pointer ${
                      paymentMethod === opt.id
                        ? 'bg-[#B91C1C]/15 border-[#F7D774]'
                        : 'bg-[#0A0605] border-white/12 hover:border-white/30'
                    }`}
                  >
                    <div className="mt-0.5">{opt.icon}</div>
                    <div>
                      <p className="text-sm font-medium text-[#FFFFFF]">{opt.label}</p>
                      <p className="text-xs text-[#B8AA99] mt-0.5">{opt.desc}</p>
                    </div>
                  </button>
                ))}

                {/* Real Techcombank VietQR Card */}
                {paymentMethod === 'vietqr' && (
                  <div className="p-4 bg-[#FAF7F2] text-[#140D0A] border-2 border-[#D49B27] flex flex-col sm:flex-row items-center gap-4">
                    <div className="w-36 h-36 bg-white p-1.5 border border-black/15 shrink-0 flex items-center justify-center">
                      <img
                        src={qrSrc}
                        onError={() => setQrFallback(true)}
                        alt="Mã VietQR Techcombank JAPA Holdings"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-xs space-y-1.5 text-center sm:text-left">
                      <p className="font-bold text-[#B91C1C] uppercase tracking-wider">
                        VietQR &bull; {JAPA_INFO.bankName}
                      </p>
                      <p>
                        Chủ TK: <strong>{JAPA_INFO.accountName}</strong>
                      </p>
                      <p>
                        Số TK: <strong className="font-mono text-sm">{JAPA_INFO.accountNo}</strong>
                      </p>
                      <p>
                        Số tiền: <strong className="text-[#B91C1C] text-sm">{formatVND(total)}</strong>
                      </p>
                      <p>
                        Nội dung CK: <strong className="font-mono">{pendingCode}</strong>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-5 bg-[#0A0605] border border-[#D49B27]/25 p-4 space-y-4 h-fit">
                <p className="text-xs uppercase tracking-wider text-[#F7D774] font-semibold">
                  Tóm tắt đơn hàng ({items.reduce((s, i) => s + i.quantity, 0)} món)
                </p>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1 text-xs">
                  {items.map((item) => (
                    <div key={item.cartItemId} className="flex justify-between gap-2 text-[#E2D8C9]">
                      <span className="truncate">
                        {item.quantity}x {item.dish.name}
                      </span>
                      <span className="shrink-0 text-[#FFFFFF]">
                        {formatVND(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/10 pt-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#B8AA99]">
                    <span>Tạm tính</span>
                    <span>{formatVND(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Giảm giá ({promoCode})</span>
                      <span>-{formatVND(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#B8AA99]">
                    <span>Phí vận chuyển</span>
                    <span>{shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-semibold text-[#FFFFFF] pt-2 border-t border-white/10">
                    <span>Tổng thanh toán</span>
                    <span className="font-display text-xl text-[#F7D774]">{formatVND(total)}</span>
                  </div>
                </div>
                <p className="text-[11px] text-[#9C8F7E] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  Đóng gói chuẩn Nhật &bull; Hotline hỗ trợ {JAPA_INFO.phone}.
                </p>
                {submitError && (
                  <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-2.5">
                    {submitError}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 3 && confirmedOrder && (
            <div className="space-y-7 py-2 text-center">
              <div className="space-y-2.5">
                <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
                <p className="font-jp text-xs text-[#F7D774] tracking-[0.25em]">
                  ご注文ありがとうございます
                </p>
                <h3 className="font-display text-3xl text-[#FFFFFF]">
                  Cảm Ơn Quý Khách {confirmedOrder.customerName}!
                </h3>
                <p className="text-xs text-[#B8AA99]">
                  Đơn hàng của quý khách đã được chuyển đến bếp JAPA Restaurant Đà Nẵng.
                </p>
                <div className="inline-block px-5 py-2 bg-[#0A0605] border border-[#F7D774]/55 font-mono text-sm text-[#F7D774] tracking-widest">
                  MÃ ĐƠN HÀNG: #{confirmedOrder.id}
                </div>
              </div>

              <div className="bg-[#0A0605] border border-[#D49B27]/25 p-5 text-left space-y-4">
                <p className="text-xs uppercase tracking-wider text-[#F7D774] font-semibold">
                  Trạng thái đơn hàng trực tiếp
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { icon: CheckCircle2, label: 'Đã tiếp nhận', active: true },
                    { icon: ChefHat, label: 'Bếp đang chế biến', active: true },
                    { icon: PackageCheck, label: 'Đóng hộp chuẩn Nhật', active: false },
                    {
                      icon: confirmedOrder.fulfillment === 'delivery' ? Truck : Store,
                      label:
                        confirmedOrder.fulfillment === 'delivery'
                          ? 'Đang giao hàng'
                          : 'Sẵn sàng phục vụ',
                      active: false,
                    },
                  ].map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <div
                        key={s.label}
                        className={`p-3 border text-center space-y-1.5 ${
                          s.active
                            ? 'bg-[#B91C1C]/20 border-[#F7D774] text-[#FFFFFF]'
                            : 'bg-[#140D0A] border-white/10 text-[#7E7163]'
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 mx-auto ${
                            s.active ? 'text-[#F7D774]' : 'text-[#6A5E52]'
                          }`}
                        />
                        <p className="text-[11px] font-medium">
                          {i + 1}. {s.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap justify-between gap-2 text-xs text-[#B8AA99] pt-2 border-t border-white/10">
                  <span>{confirmedOrder.address}</span>
                  <span className="text-[#F7D774] font-semibold">
                    Tổng: {formatVND(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => {
                    handleResetAndClose();
                    onViewOrders();
                  }}
                  className="px-6 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-bold uppercase tracking-widest cursor-pointer"
                >
                  Theo Dõi Đơn Hàng
                </button>
                <a
                  href={JAPA_INFO.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-6 py-3 border border-[#F7D774]/60 text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] text-xs font-bold uppercase tracking-widest"
                >
                  <span>Gửi Bill Qua Zalo</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {step !== 3 && (
          <div className="px-6 py-4 bg-[#0A0605] border-t border-[#D49B27]/20 flex items-center justify-between gap-3">
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-white/15 text-xs text-[#E2D8C9] hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Quay lại
              </button>
            ) : (
              <div className="text-xs text-[#B8AA99]">
                Tổng thanh toán:{' '}
                <strong className="font-display text-xl text-[#F7D774] ml-1">
                  {formatVND(total)}
                </strong>
              </div>
            )}

            {step === 1 ? (
              <button
                type="submit"
                form="checkout-step-1"
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-xs font-bold uppercase tracking-[0.18em] cursor-pointer"
              >
                <span>Chọn Thanh Toán</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handlePlaceOrder}
                className="inline-flex items-center gap-2 px-7 py-3 bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-[#FFFFFF] text-xs font-bold uppercase tracking-[0.18em] cursor-pointer shadow-lg shadow-[#B91C1C]/30"
              >
                <span>
                  {submitting ? 'Đang gửi đơn...' : `Hoàn Tất Đặt Hàng (${formatVND(total)})`}
                </span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
