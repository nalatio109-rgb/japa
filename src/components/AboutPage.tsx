import React from 'react';
import {
  ArrowRight,
  Award,
  Compass,
  Flame,
  Sparkles,
  Utensils,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import type { PageRoute } from '../types';
import { JAPA_INFO } from '../data/menuData';
import { GoldKnotDivider, SeigaihaCornerWaves } from './FanpageMotifs';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const nav = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full pt-20 bg-[#0A0605]">
      {/* 1. EDITORIAL HEADER — MATCHING FANPAGE POST #1 & #2 */}
      <section className="relative py-14 sm:py-24 lg:py-28 bg-[#0A0605] overflow-hidden border-b border-[#D49B27]/20">
        <div className="absolute inset-0 opacity-30">
          <img
            src="/assets/dishes/sushi-bar-chefs.jpg"
            alt="Không gian JAPA Restaurant Đà Nẵng"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0605] via-[#0A0605]/80 to-[#0A0605]" />
        </div>
        <SeigaihaCornerWaves className="w-96 h-60 absolute right-0 bottom-0 opacity-75" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4 sm:space-y-5 animate-fade-up">
          <div className="ribbon-brush-crimson py-1.5 sm:py-2 px-4 sm:px-8 max-w-xs sm:max-w-md mx-auto">
            <span className="font-display text-xs sm:text-xl text-[#FEF3C7] tracking-[0.1em] sm:tracking-[0.18em] uppercase">
              食文化 &bull; Câu Chuyện JAPA
            </span>
          </div>

          <h1 className="font-script text-gold-foil text-[clamp(1.2rem,5.4vw,1.65rem)] sm:text-5xl lg:text-6xl font-bold leading-snug sm:leading-tight md:whitespace-nowrap">
            Tinh Hoa Ẩm Thực Nhật Bản
          </h1>

          <GoldKnotDivider />

          <p className="text-[13px] sm:text-lg text-[#E2D8C9] max-w-2xl mx-auto leading-relaxed font-light">
            Tại <strong className="font-editorial italic text-[#FDE68A]">187 Đường 30/4, Hải Châu, Đà Nẵng</strong>,{' '}
            <strong>JAPA Restaurant</strong> mang đến hành trình ẩm thực Nhật Bản đích thực — từ
            những lát Sashimi tươi ngọt mỗi ngày, Wagyu A5 thượng hạng đến không gian Izakaya &amp;
            Lẩu Nướng BBQ ấm cúng.
          </p>
        </div>
      </section>

      {/* 2. REAL CHEFS & FOUNDER STORY */}
      <section className="bg-japa-wood py-14 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Desktop left 3-photo collage (>= 1024px — unchanged) */}
            <div className="hidden lg:block lg:col-span-6 space-y-4">
              <div className="p-2.5 border border-[#D49B27]/35 bg-[#0A0605] shadow-2xl">
                <img
                  src="/assets/dishes/banner-sashimi.jpg"
                  alt="Đầu bếp JAPA phi lê cá hồi Sashimi tươi sống"
                  className="w-full aspect-[16/10] object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-2 border border-[#D49B27]/25 bg-[#0A0605]">
                  <img
                    src="/assets/dishes/sushi-bar-chefs.jpg"
                    alt="Quầy Sushi Bar JAPA"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
                <div className="p-2 border border-[#D49B27]/25 bg-[#0A0605]">
                  <img
                    src="/assets/dishes/banner-wagyu.jpg"
                    alt="Thịt bò Wagyu A5 tại JAPA"
                    className="w-full aspect-[4/3] object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4 sm:space-y-6">
              <div className="ribbon-crimson-left px-3.5 sm:px-4 py-1 sm:py-1.5 inline-block">
                <span className="font-display text-xs sm:text-base text-[#FFFFFF] tracking-wider uppercase">
                  Tinh Thần Ẩm Thực JAPA
                </span>
              </div>

              <h2 className="font-display text-xl sm:text-5xl text-[#FFFFFF] leading-tight">
                Từ Chiếc Thuyền Biển Cả Đến{' '}
                <span className="font-script text-gold-foil text-2xl sm:text-6xl font-bold">
                  Ngọn Lửa Yakiniku
                </span>
              </h2>

              {/* Mobile/Tablet 3-photo collage placed right below heading, above story text */}
              <div className="lg:hidden space-y-3 pt-1">
                <div className="p-2 border border-[#D49B27]/35 bg-[#0A0605] shadow-2xl">
                  <img
                    src="/assets/dishes/banner-sashimi.jpg"
                    alt="Đầu bếp JAPA phi lê cá hồi Sashimi tươi sống"
                    className="w-full aspect-[16/10] object-cover"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-1.5 border border-[#D49B27]/25 bg-[#0A0605]">
                    <img
                      src="/assets/dishes/sushi-bar-chefs.jpg"
                      alt="Quầy Sushi Bar JAPA"
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </div>
                  <div className="p-1.5 border border-[#D49B27]/25 bg-[#0A0605]">
                    <img
                      src="/assets/dishes/banner-wagyu.jpg"
                      alt="Thịt bò Wagyu A5 tại JAPA"
                      className="w-full aspect-[4/3] object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Mobile concise story (< 768px) */}
              <div className="md:hidden space-y-2.5 text-[13px] text-[#D6CBB9] leading-relaxed">
                <p>
                  <strong>JAPA</strong> khởi nguồn từ hình ảnh{' '}
                  <strong className="text-[#FDE68A]">một chiếc thuyền</strong> mang hương vị biển
                  tươi ngon, hòa quyện cùng{' '}
                  <strong className="text-[#FDE68A]">tinh thần Yakiniku</strong> &ndash; nghệ thuật
                  nướng Nhật Bản tôn lên trọn vẹn vị nguyên bản của nguyên liệu.
                </p>
                <p className="text-[#E7DFD3] italic">
                  Cảm ơn Quý Khách đã chọn JAPA cho những bữa ăn ngon và khoảnh khắc đáng nhớ.
                </p>
              </div>

              {/* Desktop full story (>= 768px — unchanged) */}
              <div className="hidden md:block space-y-4 text-sm sm:text-base text-[#D6CBB9] leading-relaxed">
                <p>
                  <strong>JAPA</strong> bắt đầu từ hình ảnh{' '}
                  <strong className="text-[#FDE68A]">một chiếc thuyền</strong> &ndash; biểu tượng
                  của những chuyến đi, của biển cả và hành trình tìm kiếm những điều tươi ngon. Từ
                  hình ảnh giản dị ấy, JAPA được tạo nên với mong muốn mang đến một trải nghiệm ẩm
                  thực chân thật, gần gũi và đáng nhớ.
                </p>
                <p>
                  JAPA lấy cảm hứng từ{' '}
                  <strong className="text-[#FDE68A]">tinh thần Yakiniku</strong> &ndash; nghệ thuật
                  nướng của Nhật Bản, nơi ngọn lửa được dùng để tôn lên hương vị tự nhiên và chất
                  lượng của nguyên liệu.
                </p>
                <p className="text-[#E7DFD3] italic">
                  Cảm ơn Quý Khách đã chọn JAPA. Hy vọng mỗi lần ghé thăm, Quý Khách không chỉ có
                  một bữa ăn ngon, mà còn mang về những khoảnh khắc thật vui và đáng nhớ.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THREE ARCHITECTURAL ZONES WITH REAL JAPA PHOTOS */}
      <section className="bg-[#0A0605] py-14 sm:py-20 lg:py-24 border-t border-[#D49B27]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
          <div className="max-w-2xl space-y-2.5 sm:space-y-3">
            <div className="flex items-center gap-2 text-[11px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.26em] text-[#F7D774]">
              <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Không Gian Tại 187 Đường 30/4, Hải Châu</span>
            </div>
            <h2 className="font-display text-xl sm:text-5xl text-[#FFFFFF]">
              Ba Khu Vực Trải Nghiệm{' '}
              <span className="font-script text-gold-foil text-2xl sm:text-6xl font-bold">
                Đậm Chất Nhật
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {[
              {
                jp: '寿司カウンター',
                title: 'Quầy Sushi Bar Mở',
                capacity: 'Ngắm đầu bếp phi lê trực tiếp',
                img: '/assets/dishes/sushi-bar-chefs.jpg',
                desc: 'Nơi đội ngũ bếp trưởng JAPA trình diễn kỹ thuật cắt Sashimi cá hồi, sò điệp, cá ngừ tươi sống và cuộn Sushi Fusion ngay trước mắt thực khách.',
              },
              {
                jp: '焼肉・居酒屋',
                title: 'Sảnh Cây Phong Đỏ & Lẩu Nướng BBQ',
                capacity: 'Không gian tiệc & JAPA Night',
                img: '/assets/dishes/hero-sushi-garden.jpg',
                desc: 'Không gian gỗ trầm ấm áp dưới ánh đèn lồng Nhật Bản, vách tre tinh tế, cây phong đỏ lãng mạn cùng đêm nghệ thuật múa cổ trang JAPA NIGHT.',
              },
              {
                jp: '個室・酒バー',
                title: 'Bàn Vòm Trăng VIP & Kệ Sake',
                capacity: 'Lý tưởng nhóm 4–12 khách',
                img: '/assets/dishes/drink-sake.jpg',
                desc: 'Khu vực riêng tư với khung cửa gỗ vòm trăng kết nối kệ Sake Nhật (Nihonsakari, Kubota, Shochikubai) và rượu vang tuyển chọn cho tiệc sinh nhật, đối tác.',
              },
            ].map((zone) => (
              <div
                key={zone.title}
                className="bg-[#120C09] border border-[#D49B27]/20 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={zone.img}
                    alt={zone.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#120C09] via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-6 ribbon-crimson-left px-3 sm:px-3.5 py-1 sm:py-1.5">
                    <h3 className="font-display text-base sm:text-xl text-[#FFFFFF]">{zone.title}</h3>
                  </div>
                  <span className="absolute top-3 right-3 px-2 sm:px-2.5 py-0.5 sm:py-1 bg-[#0A0605]/85 border border-[#D49B27]/40 font-jp text-[11px] sm:text-xs text-[#F7D774]">
                    {zone.jp}
                  </span>
                </div>
                <div className="p-4 sm:p-6 space-y-1.5 sm:space-y-2 flex-1">
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#F7D774]">
                    {zone.capacity}
                  </p>
                  <p className="text-xs text-[#C2B6A6] leading-relaxed">{zone.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DAILY RHYTHM & CTA */}
      <section className="bg-japa-wood py-14 sm:py-20 border-t border-[#D49B27]/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.26em] text-[#F7D774]">
              <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#B91C1C]" />
              <span>Nhịp Đập Mỗi Ngày Tại JAPA</span>
            </div>
            <h2 className="font-display text-xl sm:text-4xl text-[#FFFFFF]">
              Tỉ Mỉ Từ Sáng Sớm Đến Đêm Khuya
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[
              {
                time: '07:00',
                title: 'Tuyển Chọn Hải Sản',
                desc: 'Kiểm định độ tươi từng phi lê cá hồi, cá ngừ, sò điệp, bạch tuộc và rau củ sạch mỗi sáng.',
              },
              {
                time: '10:00',
                title: 'Bữa Trưa Chuẩn Nhật',
                desc: 'Phục vụ 6 món cơm trưa nóng hổi & JAPA Bowl cho khách ăn tại quán và giao tận nơi.',
              },
              {
                time: '17:00',
                title: 'Lên Đèn Izakaya & BBQ',
                desc: 'Phục vụ Set Sashimi Đặc Biệt, Wagyu A5 Steak, Combo Nướng Hoàng Gia & Lẩu Cá Hồi.',
              },
              {
                time: '19:30',
                title: 'Đêm Tiệc JAPA Night',
                desc: 'Thưởng thức Cocktail Japa Sunset, Sake Nhật và tiết mục múa cổ trang đầy cảm xúc.',
              },
            ].map((step, idx) => (
              <div
                key={step.time}
                className="p-4 sm:p-6 bg-[#0E0907] border border-[#D49B27]/25 space-y-2 sm:space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl sm:text-3xl text-[#F7D774]">{step.time}</span>
                  <span className="text-[11px] sm:text-xs text-[#8C7E6E] font-mono">0{idx + 1}</span>
                </div>
                <h3 className="font-display text-base sm:text-xl text-[#FFFFFF]">{step.title}</h3>
                <p className="text-xs text-[#C2B6A6] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-4 text-center space-y-5 sm:space-y-6">
            <GoldKnotDivider />
            <div className="inline-flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.22em] text-[#FDE68A]">
              <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F7D774] shrink-0" />
              <span>Hân Hạnh Đón Tiếp Quý Khách Tại {JAPA_INFO.shortAddress}</span>
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F7D774] shrink-0" />
            </div>
            <div className="flex flex-wrap justify-center gap-2.5 sm:gap-4">
              <button
                onClick={() => nav('menu')}
                className="inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3.5 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FFFFFF] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] transition-colors cursor-pointer"
              >
                <Utensils className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Xem Thực Đơn &amp; Đặt Món</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button
                onClick={() => nav('reserve')}
                className="inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3.5 border border-[#D49B27]/65 text-[#FDE68A] hover:bg-[#D49B27] hover:text-[#0A0605] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.2em] transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Đặt Bàn Tặng Hàu Nướng</span>
              </button>
              <a
                href={JAPA_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3.5 border border-white/20 text-[#F5F2EB] hover:border-[#F7D774] hover:text-[#F7D774] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] transition-colors"
              >
                <span>Fanpage Facebook</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={JAPA_INFO.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3.5 border border-white/20 text-[#F5F2EB] hover:border-[#F7D774] hover:text-[#F7D774] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] sm:tracking-[0.16em] transition-colors"
              >
                <span>TikTok JAPA</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
