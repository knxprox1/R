import { useState } from 'react';
import { X, Wind, HeartHandshake, AlertTriangle } from 'lucide-react';
import type { TrafficLightState } from '../types';
import { MEDICAL_RED_FLAGS } from '../data/globalResearch';

interface SafetyOverlayProps {
  open: boolean;
  safeword: string;
  silentSignal: string;
  onClose: () => void;
  onOpenBreath: () => void;
  onJumpAftercare: () => void;
}

const LIGHT_COPY: Record<TrafficLightState, { label: string; color: string; action: string }> = {
  green: {
    label: 'أخضر · استمرار',
    color: '#1f7a62',
    action: 'كل شيء مريح وآمن. يمكنك المواصلة أو رفع الإيقاع بتوافق.',
  },
  yellow: {
    label: 'أصفر · تمهّل',
    color: '#9a5611',
    action: 'خفّف السرعة فوراً، ثبّت اليد، وتنفّسا ببطء مع التحقّق اللطيف.',
  },
  red: {
    label: 'أحمر · توقّف فوري',
    color: '#b92859',
    action: 'أوقف كل نشاط وفكّ الدور فوراً. قدّم ماءً دافئاً وعناقاً هادئاً بالاسم الحقيقي.',
  },
};

export function SafetyOverlay({
  open,
  safeword,
  silentSignal,
  onClose,
  onOpenBreath,
  onJumpAftercare,
}: SafetyOverlayProps) {
  const [light, setLight] = useState<TrafficLightState>('green');
  if (!open) return null;

  const active = LIGHT_COPY[light];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مركز الأمان والتراضي الفوري"
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#360d21]/55 backdrop-blur-sm p-0 md:p-6"
      onClick={onClose}
    >
      <div
        className="sc-enter sc-surface w-full md:max-w-lg rounded-t-3xl md:rounded-2xl p-6 max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[#d6286c]/25 mx-auto mb-4 md:hidden" />

        <div className="flex items-center justify-between gap-4 pb-4 sc-hairline-b">
          <div>
            <p className="text-xs text-[#7a465f]">أمان وتراضٍ فوري · SSC / RACK / PRICK</p>
            <h2 className="sc-font-display text-xl font-bold text-[#360d21] mt-0.5">
              إشارة المرور والتوقّف
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-[#4c1e34] hover:text-[#360d21] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-5">
          {(['green', 'yellow', 'red'] as TrafficLightState[]).map((state) => {
            const meta = LIGHT_COPY[state];
            const selected = light === state;
            return (
              <button
                key={state}
                type="button"
                onClick={() => setLight(state)}
                aria-pressed={selected}
                className="min-h-[48px] px-3 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: selected ? `${meta.color}28` : '#fceef3',
                  border: `1px solid ${selected ? meta.color : 'rgba(232,198,174,0.14)'}`,
                  color: selected ? '#360d21' : '#4c1e34',
                }}
              >
                {meta.label.split(' · ')[0]}
              </button>
            );
          })}
        </div>

        <div
          className="mt-4 p-4 rounded-xl"
          style={{
            backgroundColor: `${active.color}18`,
            border: `1px solid ${active.color}55`,
          }}
        >
          <p className="text-sm font-bold text-[#360d21]">{active.label}</p>
          <p className="text-xs leading-relaxed text-[#4c1e34] mt-1">{active.action}</p>
        </div>

        <dl className="mt-5 space-y-3 text-sm sc-hairline-b pb-5">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-[#7a465f] text-xs shrink-0">كلمة الأمان المعتمدة</dt>
            <dd className="font-bold text-[#360d21]">{safeword || 'حرير'}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-[#7a465f] text-xs shrink-0">الإشارة الصامتة</dt>
            <dd className="text-[#4c1e34] text-xs text-left">{silentSignal}</dd>
          </div>
        </dl>

        <div className="grid grid-cols-2 gap-3 mt-5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenBreath();
            }}
            className="min-h-[46px] px-4 rounded-xl sc-surface-2 text-xs font-bold text-[#360d21] flex items-center justify-center gap-2 hover:border-[#ab3b65] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Wind className="w-4 h-4 text-[#1f7a62]" />
            <span>تنفّس ٤٠ ثانية</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onJumpAftercare();
            }}
            className="min-h-[46px] px-4 rounded-xl sc-surface-2 text-xs font-bold text-[#360d21] flex items-center justify-center gap-2 hover:border-[#c04d78] transition-colors cursor-pointer whitespace-nowrap"
          >
            <HeartHandshake className="w-4 h-4 text-[#c04d78]" />
            <span>الرعاية اللاحقة</span>
          </button>
        </div>

        <div className="mt-6 pt-4 sc-hairline-t">
          <p className="flex items-center gap-1.5 text-xs font-bold text-[#a61e53]">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>العلامات الطبية الأربع للطوارئ (توقّف فوري ومراجعة طبيب)</span>
          </p>
          <ul className="mt-2.5 space-y-1.5 text-xs text-[#4c1e34] leading-relaxed">
            {MEDICAL_RED_FLAGS.map((flag) => (
              <li key={flag} className="flex items-baseline gap-2">
                <span className="text-[#b92859]" aria-hidden="true">·</span>
                <span>{flag}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
