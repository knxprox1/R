import React, { useEffect, useState } from 'react';
import { Flame, Wind, X } from 'lucide-react';
import { toArabicDigits } from '../../game/engine';

export function useBreathingCoach() {
  const [breathOpen, setBreathOpen] = useState(false);
  const [cycleSecond, setCycleSecond] = useState(0); // 0..3 inhale (4s), 4..9 exhale (6s)

  useEffect(() => {
    if (!breathOpen) {
      setCycleSecond(0);
      return;
    }
    const timer = window.setInterval(() => {
      setCycleSecond((prev) => (prev + 1) % 10);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathOpen]);

  return {
    breathOpen,
    setBreathOpen,
    cycleSecond,
  };
}

export function AmbientHaloButton({
  active,
  onToggle,
}: {
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label="أجواء الخلوة الهادئة"
      onClick={onToggle}
      className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer shrink-0 group"
    >
      <span
        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
          active
            ? 'bg-[#D6286C] border-[#FFBD9B] text-[#FFF3E4] shadow-[0_4px_14px_rgba(244,158,108,0.34)]'
            : 'ad-keycap border-[#D8B4C0]/70 ad-contrast-ink-warm group-hover:border-[#D6286C]'
        }`}
      >
        <Flame className="w-3.5 h-3.5" aria-hidden="true" />
      </span>
    </button>
  );
}

export function BreathingCoachButton({
  breathOpen,
  onToggle,
  isHusbandRole = false,
}: {
  breathOpen: boolean;
  onToggle: () => void;
  isHusbandRole?: boolean;
}) {
  return (
    <button
      type="button"
      aria-expanded={breathOpen}
      aria-label={
        isHusbandRole
          ? 'تهدئة الإيقاع بالتنفّس العميق (٤·٦)'
          : 'إرخاء الجسد بالتنفّس العميق (٤·٦)'
      }
      onClick={onToggle}
      className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer shrink-0 group"
    >
      <span
        className={`w-8 h-8 rounded-full border inline-flex items-center justify-center transition-colors ${
          breathOpen
            ? 'bg-[#D6286C] border-[#D6286C] text-white shadow-[0_4px_12px_rgba(214,40,108,0.22)]'
            : 'ad-keycap border-[#D8B4C0]/75 ad-contrast-ink-warm group-hover:border-[#D6286C]'
        }`}
      >
        <Wind className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      </span>
    </button>
  );
}

export function BreathingCoachDrawer({
  accentHex,
  cycleSecond,
  onClose,
  isHusbandRole = false,
}: {
  accentHex: string;
  cycleSecond: number;
  onClose: () => void;
  isHusbandRole?: boolean;
}) {
  const isInhale = cycleSecond < 4;
  const remainingSec = isInhale ? 4 - cycleSecond : 10 - cycleSecond;

  return (
    <div className="shrink-0 ad-cut-tile ad-surface-blush border border-[#E89CB7] p-3 flex items-center justify-between gap-3 text-right ad-anim-drawer">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div
          aria-hidden="true"
          style={{
            transform: isInhale ? 'scale(1.16)' : 'scale(0.88)',
            transition: isInhale
              ? 'transform 4s cubic-bezier(0.22, 1, 0.36, 1)'
              : 'transform 6s cubic-bezier(0.22, 1, 0.36, 1)',
            borderColor: accentHex,
          }}
          className="w-11 h-11 shrink-0 rounded-full border-2 ad-surface-porcelain flex items-center justify-center shadow-[0_4px_14px_rgba(214,40,108,0.18)]"
        >
          <span className="font-display-ar text-base font-extrabold ad-contrast-ink-warm tabular-nums-ar">
            {toArabicDigits(remainingSec)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold ad-contrast-ink-primary">
            {isInhale
              ? 'شهيقٌ هادئ عبر الأنف (٤ ثوانٍ)'
              : isHusbandRole
                ? 'زفيرٌ طويلٌ يبطئ الإيقاع ويعمّق حضورك (٦ ثوانٍ)'
                : 'زفيرٌ طويلٌ مسموع يُرخي الجسد والحوض (٦ ثوانٍ)'}
          </p>
          <p className="text-[12px] font-medium ad-contrast-ink-secondary leading-relaxed mt-0.5">
            {isInhale
              ? isHusbandRole
                ? 'املأ صدرك وبطنك ببطء دون استعجال.'
                : 'املئي أسفل بطنكِ ببطء دون رفع الكتفين.'
              : isHusbandRole
                ? 'أرخِ فكّك وكتفيك وتنفّس بهدوءٍ متناغمٍ معها.'
                : 'أرخي فكّكِ وكتفيكِ واتركي عضلاتكِ السفلية تهبط للأسفل مع الزفير.'}
          </p>
        </div>
      </div>

      <button
        type="button"
        aria-label="إغلاق تمرين التنفّس"
        onClick={onClose}
        className="min-w-[44px] min-h-[44px] rounded-full ad-keycap border border-[#D8B4C0]/70 ad-contrast-ink-secondary hover:border-[#D6286C] flex items-center justify-center shrink-0 cursor-pointer"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
