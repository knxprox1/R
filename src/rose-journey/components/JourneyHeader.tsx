import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Flame,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import type { JourneyViewId, PauseSignal } from '../types';

export const JOURNEY_NAV_ITEMS: ReadonlyArray<{
  id: JourneyViewId;
  label: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'today', label: 'اليوم', Icon: Sparkles },
  { id: 'stations', label: 'المحطّات', Icon: Compass },
  { id: 'studio', label: 'الطقس الحيّ', Icon: Flame },
  { id: 'vault', label: 'المختارات', Icon: BookOpen },
];

interface JourneyHeaderProps {
  activeView: JourneyViewId;
  candlelightMode: boolean;
  pauseSignal: PauseSignal;
  onSelectView: (view: JourneyViewId) => void;
  onToggleCandlelight: () => void;
  onOpenSafety: () => void;
  onClose: () => void;
}

const SIGNAL_DOT_COLOR: Readonly<Record<PauseSignal, string>> = {
  green: '#1e9a5c',
  amber: '#d4821a',
  red: '#d12c56',
};

export function JourneyHeader({
  activeView,
  candlelightMode,
  pauseSignal,
  onSelectView,
  onToggleCandlelight,
  onOpenSafety,
  onClose,
}: JourneyHeaderProps) {
  return (
    <header
      className="shrink-0 z-20 border-b backdrop-blur-md"
      style={{
        borderColor: 'var(--rj-border)',
        backgroundColor: candlelightMode ? 'rgba(34, 8, 21, 0.86)' : 'rgba(255, 248, 251, 0.88)',
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 grid grid-cols-[auto_1fr_auto] items-center gap-3">
        {/* Right Zone (RTL start): Exit + Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            aria-label="العودة إلى ليالي الورد"
            className="min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0"
            style={{
              borderColor: 'var(--rj-border)',
              backgroundColor: 'var(--rj-surface-elevated)',
              color: 'var(--rj-ink)',
            }}
          >
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="font-display-ar text-lg sm:text-xl font-bold leading-none whitespace-nowrap">
              رحلة الحرير
            </p>
            <p
              className="text-[11px] font-medium leading-tight mt-0.5 whitespace-nowrap hidden sm:block"
              style={{ color: 'var(--rj-ink-soft)' }}
            >
              الباب الوردي · مسار هادئ للقرب والثقة
            </p>
          </div>
        </div>

        {/* Center Zone: Desktop Horizontal Navigation */}
        <nav
          aria-label="أقسام رحلة الحرير"
          className="hidden md:flex items-center justify-center gap-1 lg:gap-2"
        >
          {JOURNEY_NAV_ITEMS.map(({ id, label, Icon }) => {
            const isActive = activeView === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectView(id)}
                aria-current={isActive ? 'page' : undefined}
                className="relative px-4 min-h-[44px] flex items-center gap-2 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer"
                style={{
                  color: isActive ? 'var(--rj-accent-ink)' : 'var(--rj-ink-soft)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 inset-x-3 h-[2.5px] rounded-full"
                    style={{ backgroundColor: 'var(--rj-accent)' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Left Zone (RTL end): Candlelight + Safety Pause */}
        <div className="flex items-center gap-2 justify-self-end">
          <button
            type="button"
            onClick={onToggleCandlelight}
            aria-label={candlelightMode ? 'تفعيل الإضاءة الوردية النهارية' : 'تفعيل وضع ضوء الشمعة المسائي'}
            aria-pressed={candlelightMode}
            className="min-w-[44px] min-h-[44px] px-2.5 rounded-full border flex items-center justify-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
            style={{
              borderColor: candlelightMode ? 'var(--rj-border-strong)' : 'var(--rj-border)',
              backgroundColor: 'var(--rj-surface-elevated)',
              color: 'var(--rj-ink)',
            }}
          >
            {candlelightMode ? (
              <Sun className="w-4 h-4" style={{ color: 'var(--rj-gold)' }} aria-hidden="true" />
            ) : (
              <Flame className="w-4 h-4" style={{ color: 'var(--rj-accent)' }} aria-hidden="true" />
            )}
            <span className="hidden lg:inline">{candlelightMode ? 'حرير نهاري' : 'ضوء الشمعة'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSafety}
            aria-label="إشارة الأمان والتوقّف الهادئ"
            className="min-w-[44px] min-h-[44px] px-3 rounded-full border flex items-center justify-center gap-2 text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
            style={{
              borderColor: 'var(--rj-border)',
              backgroundColor: 'var(--rj-surface-elevated)',
              color: 'var(--rj-ink)',
            }}
          >
            <span
              aria-hidden="true"
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: SIGNAL_DOT_COLOR[pauseSignal] }}
            />
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">إشارة الراحة</span>
          </button>
        </div>
      </div>
    </header>
  );
}
