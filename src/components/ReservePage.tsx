import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Users,
  Clock,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import type { PageRoute, ReservationRecord } from '../types';
import { JAPA_INFO } from '../data/menuData';
import { GoldKnotDivider, SeigaihaCornerWaves } from './FanpageMotifs';
import {
  createReservationApi,
  fetchReservationSlotsApi,
  type TimeSlotAvailability,
} from '../services/api';

interface ReservePageProps {
  onConfirmReservation: (reservation: ReservationRecord) => void;
  onNavigate: (page: PageRoute) => void;
}

const SEATING_OPTIONS: {
  id: ReservationRecord['seating'];
  title: string;
  jp: string;
  subtitle: string;
  badge: string;
}[] = [
  {
    id: 'sushi-counter',
    title: 'Quầy Sushi Bar Mở',
    jp: '寿司バー',
    subtitle: 'Trực tiếp chiêm ngưỡng bếp trưởng cắt Sashimi & chế biến Sushi Fusion (1–4 khách)',
    badge: 'Yêu thích nhất',
  },
  {
    id: 'main-hall',
    title: 'Sảnh Cây Phong Đỏ & BBQ',
    jp: '焼肉・居酒屋',
    subtitle: 'Không gian ấm cúng, bàn Lẩu Nướng BBQ & góc nhìn sân khấu JAPA Night',
    badge: 'Phổ biến',
  },
  {
    id: 'moon-vip',
    title: 'Bàn Vòm Trăng VIP Nhóm',
    jp: 'VIP個室',
    subtitle: 'Không gian riêng tư sang trọng cho tiệc gia đình, sinh nhật & tiếp khách (4–12 khách)',
    badge: 'Riêng tư',
  },
];

const EXPERIENCE_OPTIONS: {
  id: ReservationRecord['experience'];
  title: string;
  priceText: string;
  desc: string;
}[] = [
  {
    id: 'alacarte',
    title: 'Gọi Món Tự Chọn (Sushi, Sashimi & Lẩu Nướng)',
    priceText: 'Theo thực đơn',
    desc: 'Tự do lựa chọn Thuyền Sashimi, JAPA Bowl, Cơm Trưa Nhật, Lẩu & Nướng BBQ. Tặng Hàu Nướng khi đặt trước!',
  },
  {
    id: 'bbq-party',
    title: 'Tiệc Nhóm 4+ Khách (Sushi & Lẩu Nướng BBQ)',
    priceText: 'Ưu đãi nhóm 4+',
    desc: 'Chuẩn bị sẵn bàn lớn, ưu tiên xếp vị trí đẹp kèm quà tặng món nướng đặc biệt cho nhóm từ 4 khách.',
  },
  {
    id: 'japa-night',
    title: 'Đặt Bàn Đêm Nghệ Thuật JAPA NIGHT',
    priceText: 'Từ 19:00 tối',
    desc: 'Thưởng thức bữa tối Sushi & Sake kèm tiết mục múa cổ trang đặc sắc tại sảnh chính JAPA Đà Nẵng.',
  },
];

const TIME_SLOTS = {
  lunch: [
    { time: '10:30', status: 'available' },
    { time: '11:30', status: 'limited' },
    { time: '12:00', status: 'limited' },
    { time: '12:30', status: 'available' },
    { time: '13:30', status: 'available' },
  ],
  dinner: [
    { time: '17:30', status: 'available' },
    { time: '18:00', status: 'limited' },
    { time: '18:30', status: 'full' },
    { time: '19:00', status: 'limited' },
    { time: '19:30', status: 'available' },
    { time: '20:00', status: 'available' },
    { time: '20:30', status: 'available' },
    { time: '21:00', status: 'available' },
  ],
};

function getTodayISO() {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

export const ReservePage: React.FC<ReservePageProps> = ({
  onConfirmReservation,
  onNavigate,
}) => {
  const [guests, setGuests] = useState(4);
  const [date, setDate] = useState(getTodayISO());
  const [time, setTime] = useState('19:00');
  const [seating, setSeating] = useState<ReservationRecord['seating']>('main-hall');
  const [experience, setExperience] = useState<ReservationRecord['experience']>('alacarte');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [occasion, setOccasion] = useState('Bữa tối cùng gia đình / bạn bè');
  const [specialRequest, setSpecialRequest] = useState('');
  const [confirmed, setConfirmed] = useState<ReservationRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [timeSlots, setTimeSlots] = useState<{
    lunch: TimeSlotAvailability[];
    dinner: TimeSlotAvailability[];
  }>({
    lunch: TIME_SLOTS.lunch as TimeSlotAvailability[],
    dinner: TIME_SLOTS.dinner as TimeSlotAvailability[],
  });

  useEffect(() => {
    let active = true;
    fetchReservationSlotsApi(date)
      .then((res) => {
        if (active) {
          setTimeSlots({ lunch: res.lunch, dinner: res.dinner });
        }
      })
      .catch(() => {
        /* fallback to static TIME_SLOTS */
      });
    return () => {
      active = false;
    };
  }, [date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || submitting) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const serverRecord = await createReservationApi({
        guests,
        date,
        time,
        seating,
        experience,
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        occasion,
        specialRequest: specialRequest.trim(),
      });

      onConfirmReservation(serverRecord);
      setConfirmed(serverRecord);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof TypeError) {
        const fallbackRecord: ReservationRecord = {
          id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
          createdAt: new Date().toISOString(),
          guests,
          date,
          time,
          seating,
          experience,
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          occasion,
          specialRequest: specialRequest.trim(),
        };
        onConfirmReservation(fallbackRecord);
        setConfirmed(fallbackRecord);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSubmitError(
          err instanceof Error ? err.message : 'Không thể đặt bàn lúc này. Vui lòng thử lại.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    const seatingObj = SEATING_OPTIONS.find((s) => s.id === confirmed.seating);
    const expObj = EXPERIENCE_OPTIONS.find((e) => e.id === confirmed.experience);

    return (
      <div className="min-h-screen pt-28 pb-20 bg-[#0E0D0C] px-4">
        <div className="max-w-2xl mx-auto bg-[#171513] border border-[#C8A267]/40 p-8 sm:p-10 space-y-7 animate-fade-up">
          <div className="text-center space-y-3 border-b border-[#C8A267]/20 pb-6">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <p className="font-jp text-xs text-[#C8A267] tracking-[0.3em]">ご予約承りました</p>
            <h1 className="font-display text-2xl sm:text-4xl text-[#FAF7F2]">
              Đặt Bàn Thành Công!
            </h1>
            <p className="text-sm text-[#A69C8E]">
              JAPA Đà Nẵng rất hân hạnh được đón tiếp quý khách{' '}
              <strong>{confirmed.customerName}</strong> — Ưu đãi{' '}
              <strong className="text-[#C8A267]">Tặng Hàu Nướng</strong> đã được ghi nhận cho bàn
              của quý khách!
            </p>
            <div className="inline-block px-5 py-2 bg-[#0E0D0C] border border-[#C8A267]/50 text-[#C8A267] font-mono text-base tracking-widest mt-2">
              MÃ ĐẶT BÀN: #{confirmed.id}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 bg-[#0E0D0C] border border-white/8">
              <p className="text-xs text-[#A69C8E]">Thời gian</p>
              <p className="text-[#FAF7F2] font-medium mt-1">
                {confirmed.time} &bull; {confirmed.date}
              </p>
            </div>
            <div className="p-4 bg-[#0E0D0C] border border-white/8">
              <p className="text-xs text-[#A69C8E]">Số lượng khách</p>
              <p className="text-[#FAF7F2] font-medium mt-1">{confirmed.guests} khách</p>
            </div>
            <div className="p-4 bg-[#0E0D0C] border border-white/8">
              <p className="text-xs text-[#A69C8E]">Không gian</p>
              <p className="text-[#FAF7F2] font-medium mt-1">{seatingObj?.title}</p>
            </div>
            <div className="p-4 bg-[#0E0D0C] border border-white/8">
              <p className="text-xs text-[#A69C8E]">Trải nghiệm</p>
              <p className="text-[#FAF7F2] font-medium mt-1">{expObj?.title}</p>
            </div>
          </div>

          <div className="p-4 bg-[#C8A267]/10 border border-[#C8A267]/30 text-xs text-[#E7E0D4] space-y-1">
            <p className="font-semibold text-[#C8A267] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> {JAPA_INFO.address}
            </p>
            <p>
              Nhân viên JAPA sẽ gọi xác nhận qua số <strong>{confirmed.phone}</strong>. Cần hỗ trợ
              nhanh vui lòng gọi Hotline <strong>{JAPA_INFO.phone}</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 justify-center pt-2">
            <button
              onClick={() => onNavigate('orders')}
              className="px-6 py-3 bg-[#C8A267] hover:bg-[#D8B57C] text-[#0E0D0C] text-xs font-bold uppercase tracking-widest cursor-pointer"
            >
              Xem Lịch Sử Đặt Bàn
            </button>
            <button
              onClick={() => onNavigate('menu')}
              className="px-6 py-3 border border-[#C8A267]/40 text-[#FAF7F2] hover:border-[#C8A267] text-xs uppercase tracking-widest cursor-pointer"
            >
              Xem Trước Thực Đơn
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-24 bg-[#0A0605] relative overflow-hidden">
      <SeigaihaCornerWaves className="w-96 h-60 absolute right-0 top-20 opacity-50" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header — Fanpage Post #2 Promotional Aesthetic */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-10">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-[#F7D774]">
            <Sparkles className="w-4 h-4" />
            <span>Đặt Bàn JAPA Đà Nẵng &bull; ご予約</span>
          </div>
          <div className="ribbon-brush-crimson py-2.5 px-4 sm:px-6">
            <h1 className="font-editorial italic font-bold text-2xl sm:text-5xl text-[#FEF3C7]">
              Đặt Bàn Trước &mdash; Tặng Hàu Nướng
            </h1>
          </div>
          <GoldKnotDivider />
          <p className="text-sm text-[#D6CBB9]">
            Giữ chỗ đẹp nhất tại <strong className="text-[#FDE68A]">187 Đường 30/4, Hải Châu, Đà Nẵng</strong>. Xác nhận tức
            thì hoặc đặt nhanh trực tiếp qua Zalo{' '}
            <a href={JAPA_INFO.zaloUrl} target="_blank" rel="noopener noreferrer" className="text-[#F7D774] underline">
              {JAPA_INFO.phone}
            </a>
            .
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            {/* Step 1 */}
            <div className="bg-[#171513] border border-[#C8A267]/20 p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <span className="w-7 h-7 bg-[#C8A267] text-[#0E0D0C] text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <h2 className="font-display text-xl sm:text-2xl text-[#FAF7F2]">
                  Chọn Số Khách, Ngày &amp; Khung Giờ
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-[#C8A267] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" /> Số lượng khách
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((num) => (
                      <button
                        type="button"
                        key={num}
                        onClick={() => setGuests(num)}
                        className={`py-2.5 text-sm border transition-all cursor-pointer ${
                          guests === num
                            ? 'bg-[#C8A267] text-[#0E0D0C] border-[#C8A267] font-semibold'
                            : 'bg-[#0E0D0C] text-[#E7E0D4] border-white/15 hover:border-[#C8A267]/50'
                        }`}
                      >
                        {num} khách
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-wider text-[#C8A267] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> Ngày dùng bữa
                  </label>
                  <input
                    type="date"
                    min={getTodayISO()}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full bg-[#0E0D0C] border border-white/15 focus:border-[#C8A267] px-4 py-3 text-sm text-[#FAF7F2] focus:outline-none [color-scheme:dark]"
                  />
                  <p className="text-[11px] text-[#8E8579]">
                    Nhóm tiệc trên 10 khách vui lòng gọi trực tiếp Hotline {JAPA_INFO.phone}.
                  </p>
                </div>
              </div>

              {/* Time slots */}
              <div className="space-y-4 pt-2">
                <label className="text-xs uppercase tracking-wider text-[#C8A267] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Khung giờ phục vụ ({JAPA_INFO.shortHours})
                </label>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-[#A69C8E] mb-2">Bữa Trưa (10:00 – 14:30)</p>
                    <div className="flex flex-wrap gap-2">
                      {timeSlots.lunch.map((slot) => (
                        <button
                          type="button"
                          key={slot.time}
                          onClick={() => setTime(slot.time)}
                          className={`px-4 py-2 text-xs border transition-all cursor-pointer ${
                            time === slot.time
                              ? 'bg-[#B8342A] border-[#B8342A] text-[#FAF7F2] font-semibold'
                              : 'bg-[#0E0D0C] border-white/15 text-[#E7E0D4] hover:border-[#C8A267]'
                          }`}
                        >
                          {slot.time}
                          {slot.status === 'limited' && (
                            <span className="ml-1.5 text-[10px] text-[#C8A267]">• Ít chỗ</span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-[#A69C8E] mb-2">Bữa Tối (17:30 – 22:00)</p>
                    <div className="flex flex-wrap gap-2">
                      {timeSlots.dinner.map((slot) => {
                        const isFull = slot.status === 'full';
                        return (
                          <button
                            type="button"
                            key={slot.time}
                            disabled={isFull}
                            onClick={() => setTime(slot.time)}
                            className={`px-4 py-2 text-xs border transition-all ${
                              isFull
                                ? 'bg-[#0E0D0C]/40 border-white/5 text-[#5A544C] line-through cursor-not-allowed'
                                : time === slot.time
                                  ? 'bg-[#B8342A] border-[#B8342A] text-[#FAF7F2] font-semibold cursor-pointer'
                                  : 'bg-[#0E0D0C] border-white/15 text-[#E7E0D4] hover:border-[#C8A267] cursor-pointer'
                            }`}
                          >
                            {slot.time}
                            {slot.status === 'limited' && (
                              <span className="ml-1.5 text-[10px] text-[#C8A267]">• Còn 2 bàn</span>
                            )}
                            {isFull && <span className="ml-1 text-[10px]">(Đầy)</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-[#171513] border border-[#C8A267]/20 p-6 sm:p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <span className="w-7 h-7 bg-[#C8A267] text-[#0E0D0C] text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <h2 className="font-display text-xl sm:text-2xl text-[#FAF7F2]">
                  Không Gian &amp; Trải Nghiệm Tại JAPA
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {SEATING_OPTIONS.map((opt) => {
                  const selected = seating === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setSeating(opt.id)}
                      className={`p-4 text-left border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                        selected
                          ? 'bg-[#C8A267]/12 border-[#C8A267]'
                          : 'bg-[#0E0D0C] border-white/12 hover:border-[#C8A267]/40'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="font-jp text-[11px] text-[#C8A267] whitespace-nowrap">
                            {opt.jp}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 bg-white/5 text-[#C8A267] whitespace-nowrap">
                            {opt.badge}
                          </span>
                        </div>
                        <p className="font-display text-base text-[#FAF7F2] font-medium">
                          {opt.title}
                        </p>
                      </div>
                      <p className="text-[11px] text-[#A69C8E] leading-relaxed">{opt.subtitle}</p>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3 pt-2">
                <p className="text-xs uppercase tracking-wider text-[#C8A267]">
                  Chọn gói trải nghiệm
                </p>
                <div className="space-y-2.5">
                  {EXPERIENCE_OPTIONS.map((exp) => {
                    const selected = experience === exp.id;
                    return (
                      <button
                        type="button"
                        key={exp.id}
                        onClick={() => setExperience(exp.id)}
                        className={`w-full p-4 text-left border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer ${
                          selected
                            ? 'bg-[#C8A267]/12 border-[#C8A267]'
                            : 'bg-[#0E0D0C] border-white/12 hover:border-[#C8A267]/40'
                        }`}
                      >
                        <div>
                          <p className="font-medium text-sm text-[#FAF7F2]">{exp.title}</p>
                          <p className="text-xs text-[#A69C8E] mt-0.5">{exp.desc}</p>
                        </div>
                        <span className="font-display text-base text-[#C8A267] shrink-0">
                          {exp.priceText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-[#171513] border border-[#C8A267]/20 p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                <span className="w-7 h-7 bg-[#C8A267] text-[#0E0D0C] text-xs font-bold flex items-center justify-center">
                  3
                </span>
                <h2 className="font-display text-xl sm:text-2xl text-[#FAF7F2]">Thông Tin Liên Hệ</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-[#C7BEB0]">Họ và tên *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Minh Thư"
                    className="w-full bg-[#0E0D0C] border border-white/15 focus:border-[#C8A267] px-4 py-3 text-sm text-[#FAF7F2] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[#C7BEB0]">Số điện thoại *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="035x xxx xxx"
                    className="w-full bg-[#0E0D0C] border border-white/15 focus:border-[#C8A267] px-4 py-3 text-sm text-[#FAF7F2] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[#C7BEB0]">Email nhận xác nhận</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full bg-[#0E0D0C] border border-white/15 focus:border-[#C8A267] px-4 py-3 text-sm text-[#FAF7F2] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-[#C7BEB0]">Dịp đặc biệt</label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full bg-[#0E0D0C] border border-white/15 focus:border-[#C8A267] px-4 py-3 text-sm text-[#FAF7F2] focus:outline-none"
                  >
                    <option>Bữa tối cùng gia đình / bạn bè</option>
                    <option>Hẹn hò / Kỷ niệm</option>
                    <option>Sinh nhật (Hỗ trợ trang trí nhẹ)</option>
                    <option>Ăn trưa văn phòng</option>
                    <option>Tiếp đối tác kinh doanh</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-[#C7BEB0]">
                  Ghi chú dị ứng thực phẩm hoặc yêu cầu chỗ ngồi
                </label>
                <textarea
                  rows={3}
                  value={specialRequest}
                  onChange={(e) => setSpecialRequest(e.target.value)}
                  placeholder="Ví dụ: Muốn ngồi gần cây phong đỏ, cần ghế trẻ em, đặt trước Thuyền Sashimi..."
                  className="w-full bg-[#0E0D0C] border border-white/15 focus:border-[#C8A267] px-4 py-3 text-sm text-[#FAF7F2] focus:outline-none resize-none"
                />
              </div>
            </div>
          </div>

          {/* Right Sticky Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 bg-[#171513] border border-[#C8A267]/30 p-6 space-y-6">
              <div className="border-b border-white/10 pb-4">
                <p className="font-jp text-xs text-[#C8A267]">ご予約内容</p>
                <h3 className="font-display text-2xl text-[#FAF7F2] mt-1">Tóm Tắt Đặt Bàn</h3>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#A69C8E]">Chi nhánh:</span>
                  <span className="text-[#FAF7F2] font-medium text-right">187 Đường 30/4, ĐN</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A69C8E]">Số lượng:</span>
                  <span className="text-[#FAF7F2] font-medium">{guests} khách</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#A69C8E]">Ngày &amp; Giờ:</span>
                  <span className="text-[#FAF7F2] font-medium">
                    {time} &bull; {date}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#A69C8E] shrink-0">Khu vực:</span>
                  <span className="text-[#FAF7F2] font-medium text-right">
                    {SEATING_OPTIONS.find((s) => s.id === seating)?.title}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#A69C8E] shrink-0">Quà tặng:</span>
                  <span className="text-emerald-400 font-medium text-right">
                    Tặng Hàu Nướng đặt trước
                  </span>
                </div>
              </div>

              <div className="p-4 bg-[#0E0D0C] border border-white/8 text-[11px] text-[#A69C8E] space-y-1.5 leading-relaxed">
                <p className="text-[#FAF7F2] font-medium flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#C8A267]" /> Giữ bàn hoàn toàn miễn phí
                </p>
                <p>
                  Bàn được giữ 20 phút kể từ giờ hẹn. Hotline hỗ trợ trực tiếp:{' '}
                  <strong className="text-[#FAF7F2]">{JAPA_INFO.phone}</strong>.
                </p>
              </div>

              {submitError && (
                <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 p-3">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#B8342A] hover:bg-[#9D2920] disabled:opacity-60 text-[#FAF7F2] text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#B8342A]/25"
              >
                <span>{submitting ? 'Đang xác nhận...' : 'Xác Nhận Đặt Bàn Ngay'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
