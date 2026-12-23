import React from 'react';
import type { JourneyViewId } from '../types';
import { JOURNEY_NAV_ITEMS } from './JourneyHeader';

interface JourneyNavProps {
  activeView: JourneyViewId;
  candlelightMode: boolean;
  onSelectView: (view: JourneyViewId) => void;
}

export function JourneyNav({ activeView, candlelightMode, onSelectView }: JourneyNavProps) {
  return (
    <nav
      aria-label="تنقّل الجوال في رحلة الحرير"
      className="md:hidden shrink-0 border-t backdrop-blur-md pb-[max(env(safe-area-inset-bottom),6px)]"
      style={{
        borderColor: 'var(--rj-border)',
        backgroundColor: candlelightMode ? 'rgba(34, 8, 21, 0.94)' : 'rgba(255, 250, 253, 0.94)',
      }}
    >
      <div className="grid grid-cols-4 px-2 pt-1.5">
        {JOURNEY_NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectView(id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold cursor-pointer transition-colors"
              style={{
                color: isActive ? 'var(--rj-accent-ink)' : 'var(--rj-ink-soft)',
              }}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 w-8 h-[2.5px] rounded-full"
                  style={{ backgroundColor: 'var(--rj-accent)' }}
                />
              )}
              <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
