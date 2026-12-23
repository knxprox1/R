/**
 * أدوات حسّية تفاعلية هادئة للفصل الثاني والخامس:
 *   1. مؤقّت التنفّس وإرخاء الفكّ والحوض (٤-٢-٦) مع إعدادات ٤٠ ثانية و١٥ ثانية
 *   2. خريطة النقاط الساخنة الخلفية التفاعلية (٥ نقاط بدون تداخل هالات)
 */

import React, { useEffect, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Wind } from 'lucide-react';
import { REAR_PLEASURE_ZONES } from '../../forbidden-door/bodyPleasureData.ts';
import { CornerRoseFiligree } from '../RoseFiligree.tsx';
import { getForbiddenDoorTheme, toArabicDigits, usePrefersReducedMotion } from './themeTokens.ts';

export type SomaticTimerPreset = '4-2-6' | '40s' | '15s';

export interface BreathJawPelvisTimerProps {
  candlelightMode: boolean;
  defaultPreset?: SomaticTimerPreset;
  compact?: boolean;
}

const PRESET_CONFIG: Record<
  SomaticTimerPreset,
  { label: string; seconds: number; cycleLen: number }
> = {
  '4-2-6': { label: 'تنفّس ٤-٢-٦', seconds: 48, cycleLen: 12 },
  '40s': { label: 'ثبات ٤٠ ثانية', seconds: 40, cycleLen: 12 },
  '15s': { label: 'ذروة ١٥ ثانية', seconds: 15, cycleLen: 12 },
};

function getBreathPhase(elapsed: number, preset: SomaticTimerPreset, running: boolean, completed: boolean) {
  if (completed) {
    if (preset === '4-2-6') {
      return {
        stage: 'اكتملت ٤ دورات كاملة',
        cue: 'الفكّ مسترخٍ، الكتفان هابطتان، وقاع الحوض مهيّأ لاستقبال الدفء بلا مقاومة.',
        scale: 1,
        ringProgress: 100,
      };
    }
    if (preset === '40s') {
      return {
        stage: 'هدأ إنذار العصب',
        cue: 'اكتملت ٤٠ ثانية من الثبات الهادئ — أبقي الزفير ناعماً واستشعري الليونة.',
        scale: 1,
        ringProgress: 100,
      };
    }
    return {
      stage: 'ثبات القمّة مكتمل',
      cue: 'اكتملت ١٥ ثانية بلا تغيير في الإيقاع — دعي الموجة تتضاعف بحرية.',
      scale: 1.04,
      ringProgress: 100,
    };
  }

  if (!running) {
    const startCue =
      preset === '4-2-6'
        ? 'اضغطي بدء المؤقّت وتابعي الدائرة: شهيق ٤ ثوانٍ، ثبات ٢، ثم زفير عميق ٦ ثوانٍ.'
        : preset === '40s'
          ? 'اضغطي بدء المؤقّت عند أوّل ملامسة مزلّقة ثابتة لتهدئة الحلقة الإرادية.'
          : 'اضغطي عند اقتراب القمّة لحماية نفس السرعة والموضع آخر ١٥ ثانية.';
    return {
      stage: 'جاهزة للبدء',
      cue: startCue,
      scale: 0.86,
      ringProgress: 0,
    };
  }

  const pos = elapsed % 12;
  if (pos < 4) {
    return {
      stage: 'شهيق أنفي بطيء (٤)',
      cue: 'املئي أسفل البطن بالدفء واتركي الكتفين منخفضتين.',
      scale: 0.86 + (pos + 1) * 0.06,
      ringProgress: ((pos + 1) / 4) * 100,
    };
  }
  if (pos < 6) {
    return {
      stage: 'ثبات ناعم (٢)',
      cue: 'باعدي بين أسنانكِ وأرخي اللسان عن سقف الحلق.',
      scale: 1.1,
      ringProgress: 100,
    };
  }
  return {
    stage: 'زفير طويل ومسموع (٦)',
    cue: 'أطلقي الهواء ببطء… أرخي الفكّين والردفين وقاع الحوض للخارج.',
    scale: 1.1 - ((pos - 5) / 6) * 0.24,
    ringProgress: Math.max(0, 100 - ((pos - 5) / 6) * 100),
  };
}

export const BreathJawPelvisTimer: React.FC<BreathJawPelvisTimerProps> = ({
  candlelightMode,
  defaultPreset = '4-2-6',
  compact = false,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const reducedMotion = usePrefersReducedMotion();
  const [preset, setPreset] = useState<SomaticTimerPreset>(defaultPreset);
  const totalSeconds = PRESET_CONFIG[preset].seconds;
  const [remaining, setRemaining] = useState<number>(totalSeconds);
  const [running, setRunning] = useState<boolean>(false);

  useEffect(() => {
    setRunning(false);
    setRemaining(PRESET_CONFIG[preset].seconds);
  }, [preset]);

  useEffect(() => {
    if (!running || remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, remaining]);

  const elapsed = totalSeconds - remaining;
  const percent = Math.round((elapsed / totalSeconds) * 100);
  const isCompleted = remaining === 0;
  const cycleCount = Math.min(4, Math.floor(elapsed / 12) + (running ? 1 : 0));
  const phase = getBreathPhase(elapsed, preset, running, isCompleted);

  const ringStroke = candlelightMode ? '#F5C5B8' : '#B01953';
  const ringTrack = candlelightMode ? 'rgba(245, 197, 184, 0.2)' : 'rgba(158, 25, 77, 0.14)';

  return (
    <div
      aria-label="مؤقّت التنفّس وإرخاء الفكّ والحوض"
      className={`relative overflow-hidden fd-ornate-frame ${t.surfaceSoft} ${compact ? 'p-4 sm:p-5 space-y-4' : 'p-5 sm:p-6 space-y-5'}`}
    >
      <CornerRoseFiligree position="top-right" color={t.dividerColor} className="w-4 h-4 opacity-45" />
      <CornerRoseFiligree position="bottom-left" color={t.dividerColor} className="w-4 h-4 opacity-45" />
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className={`flex items-center gap-1.5 text-xs font-extrabold ${t.accentText}`}>
          <Wind className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>مؤقّت التنفّس وإرخاء الفكّ والحوض</span>
        </div>

        <div
          role="group"
          aria-label="اختيار نمط المؤقّت"
          className="flex flex-wrap items-center gap-1.5 text-xs font-bold"
        >
          {(['4-2-6', '40s', '15s'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setPreset(id)}
              aria-pressed={preset === id}
              className={`min-h-[44px] px-3 rounded-[12px_4px_12px_4px] whitespace-nowrap cursor-pointer transition-colors ${
                preset === id ? t.primaryBtn : t.secondaryBtn
              }`}
            >
              {PRESET_CONFIG[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        {/* Visual Expanding Breathing Ring */}
        <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
          <span
            aria-hidden="true"
            className={`absolute inset-2 rounded-full ${
              reducedMotion ? '' : 'transition-transform duration-1000 ease-in-out'
            }`}
            style={{
              backgroundColor: candlelightMode
                ? 'rgba(176, 25, 83, 0.24)'
                : 'rgba(176, 25, 83, 0.12)',
              border: `1.5px solid ${ringStroke}`,
              transform: reducedMotion ? 'scale(1)' : `scale(${phase.scale.toFixed(2)})`,
            }}
          />
          <svg
            viewBox="0 0 100 100"
            className="w-full h-full -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke={ringTrack}
              strokeWidth="4"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke={ringStroke}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="264"
              strokeDashoffset={264 - (264 * percent) / 100}
              className={reducedMotion ? '' : 'transition-all duration-700'}
            />
            <circle
              cx="50"
              cy="50"
              r="34"
              fill="none"
              stroke={ringStroke}
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="214"
              strokeDashoffset={214 - (214 * phase.ringProgress) / 100}
              className={reducedMotion ? '' : 'transition-all duration-700'}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
            <span
              className={`font-display-ar text-2xl font-extrabold tabular-nums-ar ${
                isCompleted ? t.accentText : t.inkPrimary
              }`}
              aria-live="polite"
            >
              {toArabicDigits(remaining)}
            </span>
            <span className={`text-[10.5px] font-bold ${t.inkMuted}`}>ثانية</span>
          </div>
        </div>

        {/* Phase Cue & Controls */}
        <div className="flex-1 min-w-0 space-y-3 text-center sm:text-right w-full">
          <div className="space-y-1">
            <p className={`text-sm font-extrabold ${t.accentText}`}>
              {phase.stage}
              {preset === '4-2-6' && running && !isCompleted
                ? ` · دورة ${toArabicDigits(cycleCount)} من ٤`
                : ''}
            </p>
            <p className={`text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>
              {phase.cue}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              onClick={() => {
                if (remaining === 0) {
                  setRemaining(totalSeconds);
                  setRunning(true);
                } else {
                  setRunning((prev) => !prev);
                }
              }}
              className={`min-h-[38px] px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.primaryBtn}`}
            >
              {running ? (
                <>
                  <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>إيقاف مؤقت</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{remaining === 0 ? 'إعادة البدء' : 'ابدئي المؤقّت'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setRemaining(totalSeconds);
              }}
              aria-label="إعادة ضبط المؤقّت"
              className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>إعادة</span>
            </button>
          </div>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label="تقدّم المؤقّت التنفّسي"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className={`w-full h-1.5 rounded-full overflow-hidden ${t.progressTrack}`}
      >
        <div
          className={`h-full ${reducedMotion ? '' : 'transition-all duration-300'} ${t.progressFill}`}
          style={{ width: `${Math.max(percent, running ? 3 : 0)}%` }}
        />
      </div>
    </div>
  );
};

// Backwards-compatible export alias for any external caller
export const FortySecondTimer = BreathJawPelvisTimer;

export interface RearBodyHotspotMapProps {
  candlelightMode: boolean;
  activeZoneIndex: number;
  exploredHotspotIds: string[];
  onSelectZoneIndex: (idx: number) => void;
}

// Minimum center-to-center spacing ≥ 54px (prevents halo r=20 + node r=14 overlap)
const HOTSPOT_COORDS: readonly { id: string; cx: number; cy: number; order: number }[] = [
  { id: 'zone-sacral', cx: 140, cy: 48, order: 1 },
  { id: 'zone-thighs', cx: 84, cy: 232, order: 2 },
  { id: 'zone-glutes', cx: 196, cy: 140, order: 3 },
  { id: 'zone-perineum', cx: 140, cy: 178, order: 4 },
  { id: 'zone-rim', cx: 140, cy: 124, order: 5 },
];

export const RearBodyHotspotMap: React.FC<RearBodyHotspotMapProps> = ({
  candlelightMode,
  activeZoneIndex,
  exploredHotspotIds,
  onSelectZoneIndex,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const strokeColor = candlelightMode ? '#F5C5B8' : '#9E194D';
  const fillGlow = candlelightMode ? '#3A1127' : '#FBE6EF';
  const activeColor = candlelightMode ? '#B01953' : '#9E194D';
  const idleNodeBg = candlelightMode ? '#240917' : '#FFFFFF';
  const activeZone = REAR_PLEASURE_ZONES[activeZoneIndex] ?? REAR_PLEASURE_ZONES[0];

  return (
    <div
      aria-label="خريطة الجسد الخلفية التفاعلية"
      className="py-2 grid grid-cols-1 md:grid-cols-12 gap-7 items-center"
    >
      <div className="md:col-span-5 flex justify-center">
        <div className="w-full max-w-[250px]">
          <svg
            viewBox="0 0 280 290"
            role="img"
            aria-label="رسم تفاعلي للنقاط الخمس الساخنة في المؤخّرة وأسفل الظهر"
            className="w-full h-auto block select-none"
          >
            <path
              d="M94 16 C98 44, 92 68, 66 100 C40 134, 46 184, 72 262 M186 16 C182 44, 188 68, 214 100 C240 134, 234 184, 208 262"
              fill="none"
              stroke={strokeColor}
              strokeOpacity="0.48"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M66 138 C90 172, 128 172, 140 138 C152 172, 190 172, 214 138"
              fill={fillGlow}
              fillOpacity="0.52"
              stroke={strokeColor}
              strokeOpacity="0.62"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M140 34 L140 112 M122 192 C118 216, 112 238, 106 262 M158 192 C162 216, 168 238, 174 262"
              fill="none"
              stroke={strokeColor}
              strokeOpacity="0.34"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
            <circle cx="120" cy="48" r="3" fill={strokeColor} fillOpacity="0.55" />
            <circle cx="160" cy="48" r="3" fill={strokeColor} fillOpacity="0.55" />

            {HOTSPOT_COORDS.map((node, idx) => {
              const zone = REAR_PLEASURE_ZONES[idx];
              if (!zone) return null;
              const isActive = idx === activeZoneIndex;
              const isExplored = exploredHotspotIds.includes(zone.id);
              return (
                <g
                  key={node.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`النقطة ${toArabicDigits(zone.order)}: ${zone.label}`}
                  aria-pressed={isActive}
                  onClick={() => onSelectZoneIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectZoneIndex(idx);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <circle
                      cx={node.cx}
                      cy={node.cy}
                      r="20"
                      fill={activeColor}
                      fillOpacity="0.24"
                    />
                  )}
                  <circle
                    cx={node.cx}
                    cy={node.cy}
                    r="14"
                    fill={isActive ? activeColor : idleNodeBg}
                    stroke={isActive || isExplored ? activeColor : strokeColor}
                    strokeWidth={isActive ? '2.5' : '1.8'}
                  />
                  <text
                    x={node.cx}
                    y={node.cy + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="bold"
                    fill={isActive ? '#FFFFFF' : strokeColor}
                  >
                    {toArabicDigits(zone.order)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="md:col-span-7 space-y-3">
        <p className={`text-xs font-bold ${t.accentText}`}>
          المسي النقاط من ١ إلى ٥ على الرسم أو من القائمة
        </p>

        <div className={`flex flex-col divide-y border-y ${t.hairline}`}>
          {REAR_PLEASURE_ZONES.map((zone, idx) => {
            const active = idx === activeZoneIndex;
            const explored = exploredHotspotIds.includes(zone.id);
            return (
              <button
                key={zone.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectZoneIndex(idx)}
                className={`min-h-[46px] py-2.5 px-2 text-right transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                  active ? `${t.accentText} font-extrabold` : `${t.inkPrimary} hover:opacity-80`
                }`}
              >
                <span className="text-sm truncate">
                  {toArabicDigits(zone.order)}. {zone.label}
                </span>
                {explored && (
                  <Check className={`w-4 h-4 shrink-0 ${t.accentText}`} aria-label="تم الاستكشاف" />
                )}
              </button>
            );
          })}
        </div>

        <p className={`text-xs leading-relaxed ${t.inkMuted}`}>
          المختارة حالياً: <span className={`font-bold ${t.accentText}`}>{activeZone.label}</span> — {activeZone.subtitle}
        </p>
      </div>
    </div>
  );
};
