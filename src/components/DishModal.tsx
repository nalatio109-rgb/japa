import React, { useEffect, useMemo, useState } from 'react';
import { X, Plus, Minus, Clock, AlertCircle, Check } from 'lucide-react';
import type { MenuItem, SelectedModifier } from '../types';
import { formatVND } from '../data/menuData';

interface DishModalProps {
  dish: MenuItem | null;
  onClose: () => void;
  onAddToCart: (
    dish: MenuItem,
    quantity: number,
    selectedModifiers: SelectedModifier[],
    note: string
  ) => void;
}

export const DishModal: React.FC<DishModalProps> = ({ dish, onClose, onAddToCart }) => {
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const [selectedMap, setSelectedMap] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (!dish) return;
    setQuantity(1);
    setNote('');
    const defaults: Record<string, string[]> = {};
    dish.modifiers?.forEach((group) => {
      if (group.required && group.options.length > 0) {
        defaults[group.id] = [group.options[0].id];
      } else {
        defaults[group.id] = [];
      }
    });
    setSelectedMap(defaults);
  }, [dish]);

  const selectedModifiers: SelectedModifier[] = useMemo(() => {
    if (!dish?.modifiers) return [];
    const list: SelectedModifier[] = [];
    dish.modifiers.forEach((group) => {
      const chosenIds = selectedMap[group.id] || [];
      group.options.forEach((opt) => {
        if (chosenIds.includes(opt.id)) {
          list.push({
            groupId: group.id,
            groupTitle: group.title,
            optionId: opt.id,
            optionLabel: opt.label,
            priceDelta: opt.priceDelta,
          });
        }
      });
    });
    return list;
  }, [dish, selectedMap]);

  if (!dish) return null;

  const extraPrice = selectedModifiers.reduce((sum, m) => sum + m.priceDelta, 0);
  const unitPrice = dish.price + extraPrice;
  const lineTotal = unitPrice * quantity;

  const toggleOption = (groupId: string, optionId: string, multiSelect?: boolean) => {
    setSelectedMap((prev) => {
      const current = prev[groupId] || [];
      if (multiSelect) {
        return {
          ...prev,
          [groupId]: current.includes(optionId)
            ? current.filter((id) => id !== optionId)
            : [...current, optionId],
        };
      }
      return {
        ...prev,
        [groupId]: [optionId],
      };
    });
  };

  const handleConfirm = () => {
    onAddToCart(dish, quantity, selectedModifiers, note.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#171513] border border-[#C8A267]/35 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col animate-fade-up"
      >
        {/* Top Hero Image */}
        <div className="relative h-56 sm:h-64 shrink-0 bg-[#0E0D0C]">
          <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171513] via-[#171513]/30 to-transparent" />

          <button
            onClick={onClose}
            aria-label="Đóng"
            className="absolute top-4 right-4 w-9 h-9 bg-[#0E0D0C]/85 hover:bg-[#B8342A] text-[#FAF7F2] border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 right-6">
            <p className="font-jp text-xs text-[#C8A267]">{dish.jpName}</p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#FAF7F2] mt-0.5 leading-tight">
              {dish.name}
            </h2>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#A69C8E]">
              <span className="font-display text-xl text-[#C8A267] font-semibold">
                {formatVND(dish.price)}
              </span>
              <span>&bull;</span>
              <span>{dish.portion}</span>
              <span>&bull;</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#C8A267]" /> Chế biến {dish.prepTime}
              </span>
            </div>
            <p className="text-sm text-[#D8CFC2] leading-relaxed">{dish.shortDesc}</p>
            <p className="text-xs text-[#9C9285] italic leading-relaxed border-l-2 border-[#C8A267]/40 pl-3">
              {dish.story}
            </p>
          </div>

          {dish.allergens.length > 0 && (
            <div className="flex items-start gap-2 p-3 bg-[#0E0D0C] border border-white/8 text-[11px] text-[#A69C8E]">
              <AlertCircle className="w-3.5 h-3.5 text-[#C8A267] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#E7E0D4]">Lưu ý dị ứng:</strong> {dish.allergens.join(', ')}
              </span>
            </div>
          )}

          {/* Modifiers */}
          {dish.modifiers && dish.modifiers.length > 0 && (
            <div className="space-y-5">
              {dish.modifiers.map((group) => {
                const chosenIds = selectedMap[group.id] || [];
                return (
                  <div key={group.id} className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs uppercase tracking-[0.18em] text-[#C8A267] font-semibold">
                        {group.title}
                      </h3>
                      <span className="text-[11px] text-[#8E8579]">
                        {group.multiSelect ? 'Chọn nhiều tuỳ ý' : 'Chọn 1 tuỳ chọn'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {group.options.map((opt) => {
                        const checked = chosenIds.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => toggleOption(group.id, opt.id, group.multiSelect)}
                            className={`w-full px-4 py-3 text-left border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                              checked
                                ? 'bg-[#C8A267]/12 border-[#C8A267] text-[#FAF7F2]'
                                : 'bg-[#0E0D0C] border-white/10 text-[#C7BEB0] hover:border-white/25'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`w-4 h-4 flex items-center justify-center border ${
                                  group.multiSelect ? 'rounded-xs' : 'rounded-full'
                                } ${
                                  checked
                                    ? 'bg-[#C8A267] border-[#C8A267] text-[#0E0D0C]'
                                    : 'border-white/30'
                                }`}
                              >
                                {checked && <Check className="w-3 h-3 stroke-[3]" />}
                              </span>
                              <span className="text-xs sm:text-sm">{opt.label}</span>
                            </div>
                            <span className="text-xs text-[#C8A267] shrink-0">
                              {opt.priceDelta > 0 ? `+${formatVND(opt.priceDelta)}` : 'Miễn phí'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Special Note */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-[#A69C8E]">
              Ghi chú riêng cho bếp trưởng (không bắt buộc)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ví dụ: Không hành lá, ít gừng hồng, để riêng nước chấm..."
              className="w-full bg-[#0E0D0C] border border-white/15 focus:border-[#C8A267] px-3.5 py-2.5 text-xs text-[#FAF7F2] placeholder:text-[#6E665C] focus:outline-none"
            />
          </div>
        </div>

        {/* Sticky Footer Action */}
        <div className="p-4 sm:p-5 bg-[#0E0D0C] border-t border-[#C8A267]/25 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center border border-white/20 bg-[#171513]">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="p-3 text-[#FAF7F2] hover:text-[#C8A267] cursor-pointer"
              aria-label="Giảm số lượng"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center text-sm font-semibold text-[#FAF7F2]">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="p-3 text-[#FAF7F2] hover:text-[#C8A267] cursor-pointer"
              aria-label="Tăng số lượng"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-3.5 px-5 bg-[#B8342A] hover:bg-[#9D2920] text-[#FAF7F2] text-xs sm:text-sm font-semibold uppercase tracking-wider flex items-center justify-between transition-colors cursor-pointer"
          >
            <span>Thêm Vào Giỏ Hàng</span>
            <span>{formatVND(lineTotal)}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
