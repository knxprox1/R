import React, { useEffect, useRef, useState } from 'react';
import { HeartHandshake, Wind, X } from 'lucide-react';
import { useModalFocusTrap } from '../useModalFocusTrap';
import type { JourneyRole, PauseSignal } from '../types';

interface PauseSafetySheetProps {
  isOpen: boolean;
  role: JourneyRole;
  pauseSignal: PauseSignal;
  safeword: string;
  onChangeSignal: (signal: PauseSignal) => void;
  onChangeSafeword: (word: string) => void;
  onJumpToBreath: () => void;
  onJumpToAfterglow: () => void;
  onClose: () => void;
}

export function PauseSafetySheet({
  isOpen,
  role,
  pauseSignal,
  safeword,
  onChangeSignal,
  onChangeSafeword,
  onJumpToBreath,
  onJumpToAfterglow,
  onClose,
}: PauseSafetySheetProps) {
  const isHusband = role === 'husband';
  const [draftWord, setDraftWord] = useState(safeword);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setDraftWord(safeword);
  }, [safeword, isOpen]);

  useModalFocusTrap(isOpen, dialogRef, closeBtnRef);

  if (!isOpen) return null;

  const signalOptions: ReadonlyArray<{
    id: PauseSignal;
    title: string;
    desc: string;
    bgVar: string;
    inkVar: string;
  }> = [
    {
      id: 'green',
      title: isHusband ? 'أخضر · مرتاح ومنفتح' : 'أخضر · مرتاحة ومنفتحة',
      desc: isHusband
        ? 'أشعر بالاطمئنان وأحترم وتيرتنا الهادئة معاً.'
        : 'أشعر بالاطمئنان وأستطيع الاستمرار بوتيرتنا الهادئة.',
      bgVar: 'var(--rj-signal-green-bg)',
      inkVar: 'var(--rj-signal-green-ink)',
    },
    {
      id: 'amber',
      title: 'أصفر · نبطئ قليلاً',
      desc: 'نحتاج وقفة تنفّس قصيرة أو لمسة أكثر هدوءاً قبل المتابعة.',
      bgVar: 'var(--rj-signal-amber-bg)',
      inkVar: 'var(--rj-signal-amber-ink)',
    },
    {
      id: 'red',
      title: 'أحمر · نتوقّف بودّ واحتواء',
      desc: 'يكفي الآن السكون والحضن الدافئ دون أي استكمال أو تفسير مطوّل.',
      bgVar: 'var(--rj-signal-red-bg)',
      inkVar: 'var(--rj-signal-red-ink)',
    },
  ];

  const handleSaveWord = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftWord.trim();
    if (cleaned) {
      onChangeSafeword(cleaned);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      style={{ backgroundColor: 'var(--rj-backdrop)' }}
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rj-safety-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[88dvh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border p-5 sm:p-6 rj-enter"
        style={{
          backgroundColor: 'var(--rj-surface)',
          borderColor: 'var(--rj-border-strong)',
          boxShadow: 'var(--rj-shadow)',
          color: 'var(--rj-ink)',
        }}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 id="rj-safety-title" className="font-display-ar text-2xl font-bold leading-snug">
              إشارة الراحة والتوقّف الآمن
            </h2>
            <p className="text-sm mt-1 leading-relaxed" style={{ color: 'var(--rj-ink-soft)' }}>
              {isHusband
                ? 'احترام إشارة التوقّف أو التباطؤ في أي لحظة هو ما يبني الأمان الحقيقي في العلاقة.'
                : 'لكِ كامل الحق في التمهّل أو التوقّف في أي لحظة دون شعور بالذنب أو الحاجة لتبرير مطوّل.'}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة إشارة الراحة"
            className="min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              borderColor: 'var(--rj-border)',
              backgroundColor: 'var(--rj-surface-elevated)',
              color: 'var(--rj-ink)',
            }}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          {signalOptions.map((opt) => {
            const active = pauseSignal === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeSignal(opt.id)}
                aria-pressed={active}
                className="w-full min-h-[60px] p-3.5 text-right rj-cut-tile border transition-transform active:scale-[0.99] cursor-pointer"
                style={{
                  backgroundColor: active ? opt.bgVar : 'var(--rj-surface-elevated)',
                  borderColor: active ? opt.inkVar : 'var(--rj-border)',
                  color: active ? opt.inkVar : 'var(--rj-ink)',
                }}
              >
                <p className="text-sm font-bold">{opt.title}</p>
                <p className="text-xs mt-0.5 leading-relaxed opacity-90">{opt.desc}</p>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSaveWord} className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--rj-border)' }}>
          <label htmlFor="rj-safeword-input" className="block text-sm font-bold mb-2">
            كلمتكما الخاصة للاستراحة الفورية
          </label>
          <div className="flex gap-2">
            <input
              id="rj-safeword-input"
              type="text"
              maxLength={32}
              value={draftWord}
              onChange={(e) => setDraftWord(e.target.value)}
              placeholder="مثال: استراحة أو بهدوء"
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--rj-surface-elevated)',
                borderColor: 'var(--rj-border)',
                color: 'var(--rj-ink)',
              }}
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl text-sm font-bold cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: 'var(--rj-accent)',
                color: 'var(--rj-accent-contrast)',
              }}
            >
              حفظ الكلمة
            </button>
          </div>
          <p className="text-xs mt-1.5" style={{ color: 'var(--rj-ink-muted)' }}>
            الكلمة المحفوظة حالياً: <strong>{safeword}</strong>
          </p>
        </form>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToBreath();
            }}
            className="min-h-[48px] px-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--rj-surface-elevated)',
              borderColor: 'var(--rj-border-strong)',
              color: 'var(--rj-ink)',
            }}
          >
            <Wind className="w-4 h-4" style={{ color: 'var(--rj-accent-ink)' }} aria-hidden="true" />
            <span>تمرين تنفّس قصير (١ د)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpToAfterglow();
            }}
            className="min-h-[48px] px-4 rounded-xl border flex items-center justify-center gap-2 text-sm font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--rj-surface-elevated)',
              borderColor: 'var(--rj-border-strong)',
              color: 'var(--rj-ink)',
            }}
          >
            <HeartHandshake className="w-4 h-4" style={{ color: 'var(--rj-accent-ink)' }} aria-hidden="true" />
            <span>هدوء واحتواء ١٠ دقائق</span>
          </button>
        </div>
      </div>
    </div>
  );
}
