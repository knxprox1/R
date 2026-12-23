/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 5: All 10 Non-Text Interactive Arena Templates (T1–T10)
 *          + Mid-Drill «دقيقة هدوء» Grounding Escape Modal.
 *
 * Ergonomics & Accessibility:
 * - Zero awkward drag-and-drop on 375px mobile (all tap-based >= 44px hitboxes)
 * - Full `prefers-reduced-motion` static numeric fallback for breathing timers
 * - Mandatory silent/whisper mode toggle on voice/breath drills for room privacy
 * - 100% Living Room-Voice Arabic (zero English tokens, zero cold clinical labels)
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Lock,
  RotateCcw,
  ShieldAlert,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import type {
  HydratedArenaContext,
  SensoryStationId,
  SensoryStationRating,
  TemplateStatePayload,
} from '../data/types.ts';
import type {
  ArenaDrillDefinition,
  T10NoteConfig,
  T1SorterConfig,
  T2ToneConfig,
  T3PartsConfig,
  T4PacerConfig,
  T5ExposureConfig,
  T6MapConfig,
  T7BuilderConfig,
  T8SafetyConfig,
  T9BoundaryConfig,
} from '../data/stage4Data.ts';
import { SENSORY_STATIONS_META } from '../data/stage2Data.ts';
import {
  type ForbiddenDoorThemeTokens,
  SENSORY_RATING_LABELS,
  toArabicDigits,
} from './themeTokens.ts';

// ── Mid-Drill «دقيقة هدوء» Grounding Escape Modal ────────────────────────────

export interface MidDrillCalmEscapeProps {
  open: boolean;
  t: ForbiddenDoorThemeTokens;
  reducedMotion: boolean;
  onClose: () => void;
}

export const MidDrillCalmEscape: React.FC<MidDrillCalmEscapeProps> = ({
  open,
  t,
  reducedMotion,
  onClose,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [running, setRunning] = useState(true);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setSecondsLeft(30);
    setRunning(true);
  }, [open]);

  useEffect(() => {
    if (!open || !running) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [open, running]);

  if (!open) return null;

  // Cycle position inside 10s loop (4s inhale -> 6s exhale)
  const elapsed = 30 - secondsLeft;
  const cycleSec = elapsed % 10;
  const isInhale = cycleSec < 4;

  return (
    <div
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-label="دقيقة هدوء لتهدئة التنفس والفك"
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        className={`w-full max-w-md rounded-2xl border ${t.borderStrong} ${t.surface} p-6 space-y-5 text-right`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className={`inline-flex items-center gap-2 text-xs font-semibold ${t.accentText}`}>
            <Wind className="w-4 h-4" aria-hidden="true" />
            <span>دقيقة هدوء · التمرين متوقّف مؤقتاً بأمان</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق دقيقة الهدوء والعودة"
            className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center ${t.ghostBtn}`}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <h2 className={`font-display-ar text-xl font-bold ${t.inkPrimary}`}>
          أرخي فكّكِ وكتفيكِ… لستِ مضطرة لأي شيء الآن
        </h2>

        <div className={`rounded-2xl border ${t.border} ${t.surfaceSoft} p-5 text-center space-y-2`}>
          <p className={`text-sm font-semibold ${t.accentText}`}>
            {secondsLeft === 0
              ? 'اكتملت لحظة الهدوء'
              : isInhale
                ? 'شهيق لطيف من الأنف (٤ ثوانٍ)'
                : 'زفير بطيء وفكّ مسترخٍ (٦ ثوانٍ)'}
          </p>
          <p className={`font-display-ar text-3xl font-bold ${t.inkPrimary}`}>
            {toArabicDigits(secondsLeft)} ثانية
          </p>
          <div className={`h-1.5 w-full rounded-full overflow-hidden ${t.progressTrack}`}>
            <div
              className={`h-full ${t.progressFill} ${reducedMotion ? '' : 'transition-all duration-700 ease-linear'}`}
              style={{ width: `${Math.round(((30 - secondsLeft) / 30) * 100)}%` }}
            />
          </div>
        </div>

        <p className={`text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>
          تقدّمكِ محفوظ كما تركتِه تماماً. يمكنكِ العودة للتمرين أو تجاوزه باختياركِ في أي لحظة.
        </p>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className={`flex-1 min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold ${t.primaryBtn}`}
          >
            العودة الآن بهدوء
          </button>
          <button
            type="button"
            onClick={() => {
              setSecondsLeft(30);
              setRunning(true);
            }}
            className={`min-h-[48px] px-4 py-2.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 ${t.secondaryBtn}`}
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>إعادة</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ── T1: Card Sorter (Tap-based 3-Bucket Sorter) ──────────────────────────────

const TemplateT1Sorter: React.FC<{
  config: T1SorterConfig;
  scopedOuterOnly: boolean;
  t: ForbiddenDoorThemeTokens;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, scopedOuterOnly, t, initialPayload, onChange }) => {
  const visibleCards = useMemo(
    () =>
      scopedOuterOnly
        ? config.cards.filter((c) => c.outerOnlySafe !== false)
        : config.cards,
    [config.cards, scopedOuterOnly]
  );

  const [assignments, setAssignments] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    if (initialPayload?.template === 'T1') {
      for (const [bucketId, texts] of Object.entries(initialPayload.buckets)) {
        for (const card of config.cards) {
          if (texts.includes(card.text)) map[card.id] = bucketId;
        }
      }
    }
    return map;
  });

  const assignCard = (cardId: string, bucketId: string) => {
    const next = { ...assignments, [cardId]: bucketId };
    setAssignments(next);

    const buckets: Record<string, string[]> = {};
    for (const b of config.buckets) buckets[b.id] = [];
    for (const card of visibleCards) {
      const assignedBucket = next[card.id];
      if (assignedBucket && buckets[assignedBucket]) {
        buckets[assignedBucket].push(card.text);
      }
    }
    onChange({ template: 'T1', buckets });
  };

  return (
    <div className="space-y-3.5">
      {visibleCards.map((card) => {
        const picked = assignments[card.id];
        return (
          <div
            key={card.id}
            className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-3`}
          >
            <p className={`text-[15px] leading-relaxed font-medium ${t.inkPrimary}`}>
              {card.text}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {config.buckets.map((bucket) => {
                const active = picked === bucket.id;
                return (
                  <button
                    key={bucket.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => assignCard(card.id, bucket.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium transition-colors ${
                      active ? t.activeCard : t.inactiveCard
                    }`}
                  >
                    {bucket.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ── T2: Tone Transformer (3-Level Live Phrase Ladder) ────────────────────────

const TemplateT2Tone: React.FC<{
  config: T2ToneConfig;
  t: ForbiddenDoorThemeTokens;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, t, initialPayload, onChange }) => {
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3>(
    initialPayload?.template === 'T2' ? initialPayload.selectedLevel : 2
  );

  const activeEntry =
    config.levels.find((l) => l.level === selectedLevel) ?? config.levels[0];

  const syncedDefaultRef = useRef(false);
  useEffect(() => {
    if (syncedDefaultRef.current || initialPayload?.template === 'T2') return;
    syncedDefaultRef.current = true;
    onChange({
      template: 'T2',
      selectedLevel: activeEntry.level,
      savedPhrase: activeEntry.phrase,
    });
  }, [activeEntry.level, activeEntry.phrase, initialPayload, onChange]);

  const handleSelect = (level: 1 | 2 | 3) => {
    setSelectedLevel(level);
    const entry = config.levels.find((l) => l.level === level) ?? config.levels[0];
    onChange({ template: 'T2', selectedLevel: level, savedPhrase: entry.phrase });
  };

  return (
    <div className="space-y-4">
      <p className={`text-sm ${t.inkSecondary}`}>{config.prompt}</p>
      <div className="grid grid-cols-3 gap-2" role="tablist">
        {config.levels.map((lvl) => {
          const active = selectedLevel === lvl.level;
          return (
            <button
              key={lvl.level}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelect(lvl.level)}
              className={`min-h-[46px] px-2.5 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors ${
                active ? t.activeCard : t.inactiveCard
              }`}
            >
              {lvl.label}
            </button>
          );
        })}
      </div>

      <div className={`rounded-2xl border ${t.borderStrong} ${t.calmNoteSurface} p-5 space-y-2`}>
        <p className={`text-xs font-semibold ${t.accentText}`}>
          الصياغة المختارة ({activeEntry.label})
        </p>
        <p className={`font-display-ar text-lg sm:text-xl leading-relaxed font-bold ${t.inkPrimary}`}>
          {activeEntry.phrase}
        </p>
      </div>
    </div>
  );
};

// ── T3: Parts Dialogue (Protector vs. Sovereign Self) ────────────────────────

const TemplateT3Parts: React.FC<{
  config: T3PartsConfig;
  t: ForbiddenDoorThemeTokens;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, t, initialPayload, onChange }) => {
  const [protectorNeed, setProtectorNeed] = useState<string>(
    initialPayload?.template === 'T3' ? initialPayload.protectorNeed : ''
  );
  const [bridgeStatement, setBridgeStatement] = useState<string>(
    initialPayload?.template === 'T3' ? initialPayload.bridgeStatement : ''
  );

  const emit = (need: string, bridge: string) => {
    onChange({ template: 'T3', protectorNeed: need, bridgeStatement: bridge });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <p className={`text-sm font-semibold ${t.accentText}`}>
          ١. صوت «الجزء الحارس»: {config.protectorPrompt}
        </p>
        {config.protectorNeeds.map((need, idx) => {
          const active = protectorNeed === need;
          return (
            <button
              key={idx}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setProtectorNeed(need);
                emit(need, bridgeStatement);
              }}
              className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-right text-sm sm:text-[15px] leading-relaxed transition-colors ${
                active ? t.activeCard : t.inactiveCard
              }`}
            >
              {need}
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5 pt-2 border-t border-current/10">
        <p className={`text-sm font-semibold ${t.accentText}`}>
          ٢. ردّ «الجزء الحر المتفهّم» لبناء جسر أمان:
        </p>
        {config.bridgeChoices.map((bridge, idx) => {
          const active = bridgeStatement === bridge;
          return (
            <button
              key={idx}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setBridgeStatement(bridge);
                emit(protectorNeed, bridge);
              }}
              className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-right text-sm sm:text-[15px] leading-relaxed transition-colors ${
                active ? t.activeCard : t.inactiveCard
              }`}
            >
              {bridge}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ── T4: Vagal Pacer (4-6 Breath + Jaw-Pelvis + Mandatory Silent Mode) ────────

const POST_STATES: ReadonlyArray<{
  value: 'melted' | 'eased' | 'tense' | 'numb';
  label: string;
}> = [
  { value: 'melted', label: 'ذاب الشدّ ولان الحوض' },
  { value: 'eased', label: 'خفّ التوتر قليلاً' },
  { value: 'tense', label: 'ما زال هناك شدّ واضح' },
  { value: 'numb', label: 'أشعر ببرود أو صمت داخلي' },
];

const TemplateT4Pacer: React.FC<{
  config: T4PacerConfig;
  t: ForbiddenDoorThemeTokens;
  reducedMotion: boolean;
  silentVoiceMode: boolean;
  onToggleSilentVoice: () => void;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({
  config,
  t,
  reducedMotion,
  silentVoiceMode,
  onToggleSilentVoice,
  initialPayload,
  onChange,
}) => {
  const totalSeconds =
    config.targetCycles * (config.inhaleSeconds + config.exhaleSeconds);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [postState, setPostState] = useState<'melted' | 'eased' | 'tense' | 'numb'>(
    initialPayload?.template === 'T4' ? initialPayload.postState : 'eased'
  );
  const timerRef = useRef<number | null>(null);
  const syncedDefaultRef = useRef(false);

  useEffect(() => {
    if (syncedDefaultRef.current || initialPayload?.template === 'T4') return;
    syncedDefaultRef.current = true;
    onChange({
      template: 'T4',
      cyclesDone: 0,
      postState,
    });
  }, [initialPayload, onChange, postState]);

  useEffect(() => {
    if (!running) return;
    timerRef.current = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= totalSeconds) {
          setRunning(false);
          return totalSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [running, totalSeconds]);

  const cycleLen = config.inhaleSeconds + config.exhaleSeconds;
  const cyclesDone = Math.floor(elapsed / cycleLen);
  const inCycle = elapsed % cycleLen;
  const isInhale = inCycle < config.inhaleSeconds;
  const phaseRemaining = isInhale
    ? config.inhaleSeconds - inCycle
    : cycleLen - inCycle;

  const handleSelectPostState = (val: 'melted' | 'eased' | 'tense' | 'numb') => {
    setPostState(val);
    onChange({
      template: 'T4',
      cyclesDone: Math.max(cyclesDone, 1),
      postState: val,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className={`text-xs font-medium ${t.inkMuted}`}>
          إيقاع ٤ ثوانٍ شهيق · ٦ ثوانٍ زفير ({toArabicDigits(config.targetCycles)} دورات)
        </p>
        <button
          type="button"
          onClick={onToggleSilentVoice}
          className={`min-h-[44px] px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 ${t.secondaryBtn}`}
        >
          {silentVoiceMode ? (
            <>
              <VolumeX className="w-4 h-4" aria-hidden="true" />
              <span>الوضع الصامت مفعّل</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>تفعيل الوضع الصامت</span>
            </>
          )}
        </button>
      </div>

      <div className={`rounded-2xl border ${t.border} ${t.surfaceSoft} p-5 space-y-4 text-center`}>
        <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>
          {silentVoiceMode ? config.silentModeCue : config.jawPelvisCue}
        </p>

        {config.pauseWindowNote && (
          <p className={`text-xs leading-relaxed ${t.accentText}`}>
            {config.pauseWindowNote}
          </p>
        )}

        <div className="py-2 space-y-1">
          <p className={`text-sm font-semibold ${t.accentText}`}>
            {elapsed >= totalSeconds
              ? 'اكتملت الدورات الهادئة'
              : running
                ? isInhale
                  ? 'شهيق لطيف الآن'
                  : 'زفير بطيء مع إرخاء الفكّ والحوض'
                : 'اضغطي للبدء متى كنتِ مستعدة'}
          </p>
          <p className={`font-display-ar text-3xl font-bold ${t.inkPrimary}`}>
            {running ? toArabicDigits(phaseRemaining) : `${toArabicDigits(cyclesDone)} / ${toArabicDigits(config.targetCycles)}`}
          </p>
        </div>

        <div className={`h-1.5 w-full rounded-full overflow-hidden ${t.progressTrack}`}>
          <div
            className={`h-full ${t.progressFill} ${reducedMotion ? '' : 'transition-all duration-700 ease-linear'}`}
            style={{ width: `${Math.round((elapsed / totalSeconds) * 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              if (elapsed >= totalSeconds) setElapsed(0);
              setRunning((r) => !r);
            }}
            className={`min-h-[46px] px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 ${t.primaryBtn}`}
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
            <span>
              {running
                ? 'إيقاف مؤقت'
                : elapsed >= totalSeconds
                  ? 'إعادة الجلسة'
                  : 'بدء التنفس الهادئ'}
            </span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <p className={`text-xs font-semibold ${t.accentText}`}>
          كيف يشعر جسدكِ وأسفل حوضكِ الآن؟
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {POST_STATES.map((st) => {
            const active = postState === st.value;
            return (
              <button
                key={st.value}
                type="button"
                aria-pressed={active}
                onClick={() => handleSelectPostState(st.value)}
                className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border text-right text-xs sm:text-sm font-medium transition-colors ${
                  active ? t.activeCard : t.inactiveCard
                }`}
              >
                {st.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ── T5: Exposure-Breath Pairing (Progressive Reveal + 6s Exhale) ─────────────

const TemplateT5Exposure: React.FC<{
  config: T5ExposureConfig;
  scopedOuterOnly: boolean;
  t: ForbiddenDoorThemeTokens;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, scopedOuterOnly, t, onChange }) => {
  const visibleItems = useMemo(
    () =>
      scopedOuterOnly
        ? config.items.filter((i) => i.outerOnlySafe !== false)
        : config.items,
    [config.items, scopedOuterOnly]
  );

  const [activeId, setActiveId] = useState<string>(visibleItems[0]?.id ?? '');
  const [breathingSec, setBreathingSec] = useState<number>(0);
  const [comfort, setComfort] = useState<'calm' | 'mixed' | 'stop' | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const currentItem = visibleItems.find((i) => i.id === activeId) ?? visibleItems[0];

  const startExhale = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    setBreathingSec(config.exhaleSeconds);
    timerRef.current = window.setInterval(() => {
      setBreathingSec((prev) => {
        if (prev <= 1) {
          if (timerRef.current !== null) window.clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pickComfort = (val: 'calm' | 'mixed' | 'stop') => {
    setComfort(val);
    if (currentItem) {
      onChange({ template: 'T5', itemId: currentItem.id, comfortAfterBreath: val });
    }
  };

  if (!currentItem) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {visibleItems.map((item) => {
          const active = item.id === currentItem.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveId(item.id);
                setComfort(null);
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium ${
                active ? t.activeCard : t.inactiveCard
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className={`rounded-2xl border ${t.borderStrong} ${t.calmNoteSurface} p-5 space-y-4`}>
        <p className={`text-base sm:text-lg leading-relaxed font-medium ${t.inkPrimary}`}>
          {currentItem.revealText}
        </p>

        <button
          type="button"
          onClick={startExhale}
          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 ${t.secondaryBtn}`}
        >
          <Wind className="w-4 h-4" aria-hidden="true" />
          <span>
            {breathingSec > 0
              ? `أرخي فكّكِ مع زفير بطيء… ${toArabicDigits(breathingSec)} ثوانٍ`
              : 'مزاوجة العبارة بزفير هادئ (٦ ثوانٍ)'}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {(
          [
            { value: 'calm', label: 'هادئة ومرتاحة' },
            { value: 'mixed', label: 'مشاعر مختلطة' },
            { value: 'stop', label: 'أتوقف هنا الآن' },
          ] as const
        ).map((choice) => {
          const active = comfort === choice.value;
          return (
            <button
              key={choice.value}
              type="button"
              aria-pressed={active}
              onClick={() => pickComfort(choice.value)}
              className={`min-h-[46px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium ${
                active ? t.activeCard : t.inactiveCard
              }`}
            >
              {choice.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ── T6: Body Tension & Sensory Continuum Map ─────────────────────────────────

const TemplateT6Map: React.FC<{
  config: T6MapConfig;
  hydratedContext: HydratedArenaContext;
  t: ForbiddenDoorThemeTokens;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, hydratedContext, t, initialPayload, onChange }) => {
  const [selectedZones, setSelectedZones] = useState<string[]>(
    initialPayload?.template === 'T6' && initialPayload.tensionZones
      ? initialPayload.tensionZones
      : []
  );

  const [stationRatings, setStationRatings] = useState<
    Partial<Record<SensoryStationId, SensoryStationRating>>
  >(
    initialPayload?.template === 'T6' && initialPayload.stationRatings
      ? initialPayload.stationRatings
      : hydratedContext.sensoryRatings
  );

  const syncedDefaultRef = useRef(false);
  useEffect(() => {
    if (
      syncedDefaultRef.current ||
      config.mode !== 'sensory-continuum' ||
      initialPayload?.template === 'T6'
    ) {
      return;
    }
    if (Object.keys(stationRatings).length > 0) {
      syncedDefaultRef.current = true;
      onChange({ template: 'T6', stationRatings });
    }
  }, [config.mode, initialPayload, onChange, stationRatings]);

  if (config.mode === 'tension-zones' && config.zones) {
    const toggleZone = (label: string) => {
      const next = selectedZones.includes(label)
        ? selectedZones.filter((z) => z !== label)
        : [...selectedZones, label];
      setSelectedZones(next);
      onChange({ template: 'T6', tensionZones: next });
    };

    return (
      <div className="space-y-3">
        <p className={`text-sm ${t.inkSecondary}`}>{config.instruction}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {config.zones.map((zone) => {
            const active = selectedZones.includes(zone.label);
            return (
              <button
                key={zone.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleZone(zone.label)}
                className={`min-h-[60px] p-3.5 rounded-xl border text-right space-y-1 transition-colors ${
                  active ? t.activeCard : t.inactiveCard
                }`}
              >
                <p className="text-sm font-bold">{zone.label}</p>
                <p className={`text-xs ${t.inkMuted}`}>{zone.hint}</p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Sensory Continuum Mode (respects Outer-Only allowedMaxStation = 5)
  const visibleStations = SENSORY_STATIONS_META.filter(
    (s) => s.id <= hydratedContext.allowedMaxStation
  );
  const ratingsOrder: SensoryStationRating[] = [
    'comfortable',
    'curious',
    'conditional',
    'not-for-me',
    'untested',
  ];

  const updateStation = (id: SensoryStationId, rating: SensoryStationRating) => {
    const next = { ...stationRatings, [id]: rating };
    setStationRatings(next);
    onChange({ template: 'T6', stationRatings: next });
  };

  return (
    <div className="space-y-3.5">
      <p className={`text-sm ${t.inkSecondary}`}>{config.instruction}</p>
      {visibleStations.map((st) => {
        const picked = stationRatings[st.id];
        return (
          <div
            key={st.id}
            className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-2.5`}
          >
            <div>
              <p className={`text-sm font-bold ${t.inkPrimary}`}>
                {toArabicDigits(st.id)}. {st.title}
              </p>
              <p className={`text-xs ${t.inkMuted}`}>{st.description}</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {ratingsOrder.map((r) => {
                const active = picked === r;
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateStation(st.id, r)}
                    className={`min-h-[44px] px-2 py-2 rounded-lg border text-xs font-medium ${
                      active ? t.activeCard : t.inactiveCard
                    }`}
                  >
                    {SENSORY_RATING_LABELS[r]}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ── T7: Hydrated Scene & Atmosphere Builder ──────────────────────────────────

const TemplateT7Builder: React.FC<{
  config: T7BuilderConfig;
  hydratedContext: HydratedArenaContext;
  t: ForbiddenDoorThemeTokens;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, hydratedContext, t, initialPayload, onChange }) => {
  const hydratedPool = useMemo(() => {
    const set = new Set<string>(config.defaultChips);
    if (config.hydrateFromStage2) {
      hydratedContext.preferredAtmosphereChips.forEach((c) => set.add(c));
      hydratedContext.preferredPaceChips.forEach((c) => set.add(c));
      hydratedContext.preferredVerbalToneChips.forEach((c) => set.add(c));
    }
    return Array.from(set);
  }, [config, hydratedContext]);

  const [selectedChips, setSelectedChips] = useState<string[]>(() => {
    if (initialPayload?.template === 'T7') return initialPayload.selectedChips;
    if (config.hydrateFromStage2) {
      return [
        ...hydratedContext.preferredAtmosphereChips,
        ...hydratedContext.preferredPaceChips,
      ];
    }
    return [];
  });

  const syncedDefaultRef = useRef(false);
  useEffect(() => {
    if (syncedDefaultRef.current || initialPayload?.template === 'T7') return;
    if (selectedChips.length > 0) {
      syncedDefaultRef.current = true;
      onChange({
        template: 'T7',
        presetHydrated: config.hydrateFromStage2,
        selectedChips,
      });
    }
  }, [config.hydrateFromStage2, initialPayload, onChange, selectedChips]);

  const toggleChip = (chip: string) => {
    const next = selectedChips.includes(chip)
      ? selectedChips.filter((c) => c !== chip)
      : [...selectedChips, chip];
    setSelectedChips(next);
    onChange({
      template: 'T7',
      presetHydrated: config.hydrateFromStage2,
      selectedChips: next,
    });
  };

  return (
    <div className="space-y-3.5">
      <p className={`text-sm ${t.inkSecondary}`}>{config.instruction}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {hydratedPool.map((chip) => {
          const active = selectedChips.includes(chip);
          return (
            <button
              key={chip}
              type="button"
              role="checkbox"
              aria-checked={active}
              onClick={() => toggleChip(chip)}
              className={`min-h-[48px] px-4 py-3 rounded-xl border text-right flex items-center justify-between gap-2 text-sm font-medium ${
                active ? t.activeCard : t.inactiveCard
              }`}
            >
              <span>{chip}</span>
              <span
                aria-hidden="true"
                className={`w-5 h-5 shrink-0 rounded-md border flex items-center justify-center ${
                  active ? 'bg-[#C21F5E] border-[#C21F5E] text-white' : t.borderStrong
                }`}
              >
                {active && <Check className="w-3.5 h-3.5" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// ── T8: Safety Sequence & 15-Min Aftercare Designer ──────────────────────────

const TemplateT8Safety: React.FC<{
  config: T8SafetyConfig;
  t: ForbiddenDoorThemeTokens;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, t, initialPayload, onChange }) => {
  const [prepChecked, setPrepChecked] = useState<string[]>(
    initialPayload?.template === 'T8' ? initialPayload.prepChecked : []
  );
  const [aftercareRitual, setAftercareRitual] = useState<string[]>(
    initialPayload?.template === 'T8' ? initialPayload.aftercareRitual : []
  );

  const togglePrep = (item: string) => {
    const next = prepChecked.includes(item)
      ? prepChecked.filter((i) => i !== item)
      : [...prepChecked, item];
    setPrepChecked(next);
    onChange({ template: 'T8', prepChecked: next, aftercareRitual });
  };

  const toggleAftercare = (item: string) => {
    const next = aftercareRitual.includes(item)
      ? aftercareRitual.filter((i) => i !== item)
      : [...aftercareRitual, item];
    setAftercareRitual(next);
    onChange({ template: 'T8', prepChecked, aftercareRitual: next });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <p className={`text-sm font-semibold ${t.accentText}`}>{config.prepTitle}</p>
        {config.prepItems.map((item, idx) => {
          const checked = prepChecked.includes(item);
          return (
            <button
              key={idx}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => togglePrep(item)}
              className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-right flex items-start gap-3 text-sm leading-relaxed ${
                checked ? t.activeCard : t.inactiveCard
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 w-5 h-5 shrink-0 rounded-md border flex items-center justify-center ${
                  checked ? 'bg-[#C21F5E] border-[#C21F5E] text-white' : t.borderStrong
                }`}
              >
                {checked && <Check className="w-3.5 h-3.5" />}
              </span>
              <span>{item}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5 pt-2 border-t border-current/10">
        <p className={`text-sm font-semibold ${t.accentText}`}>{config.aftercareTitle}</p>
        {config.aftercareItems.map((item, idx) => {
          const checked = aftercareRitual.includes(item);
          return (
            <button
              key={idx}
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => toggleAftercare(item)}
              className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-right flex items-start gap-3 text-sm leading-relaxed ${
                checked ? t.activeCard : t.inactiveCard
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 w-5 h-5 shrink-0 rounded-md border flex items-center justify-center ${
                  checked ? 'bg-[#C21F5E] border-[#C21F5E] text-white' : t.borderStrong
                }`}
              >
                {checked && <Check className="w-3.5 h-3.5" />}
              </span>
              <span>{item}</span>
            </button>
          );
        })}
      </div>

      {config.showMedicalWarning && (
        <div className={`rounded-xl border ${t.warningBorder} ${t.warningSurface} p-4 flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed ${t.warningText}`}>
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            تذكير طبي ثابت: أي نزيف أحمر فاتح مستمر، أو ألم شديد متواصل، أو شرخ شرجي نشط، أو بواسير نازفة يستدعي التوقف الفوري ومراجعة طبيبة مختصة.
          </span>
        </div>
      )}
    </div>
  );
};

// ── T9: Boundary & Silent Freeze Signal Simulator ────────────────────────────

const TemplateT9Boundary: React.FC<{
  config: T9BoundaryConfig;
  t: ForbiddenDoorThemeTokens;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, t, initialPayload, onChange }) => {
  const [scenarioId, setScenarioId] = useState<string>(
    initialPayload?.template === 'T9'
      ? initialPayload.scenarioId
      : config.scenarios[0]?.id ?? ''
  );
  const [phrase, setPhrase] = useState<string>(
    initialPayload?.template === 'T9'
      ? initialPayload.phrase
      : config.scenarios[0]?.suggestedPhrases[0] ?? ''
  );
  const [silentSignal, setSilentSignal] = useState<string>(
    initialPayload?.template === 'T9' ? initialPayload.silentSignal ?? '' : ''
  );

  const currentScenario =
    config.scenarios.find((s) => s.id === scenarioId) ?? config.scenarios[0];

  const syncedDefaultRef = useRef(false);
  useEffect(() => {
    if (syncedDefaultRef.current || initialPayload?.template === 'T9') return;
    if (scenarioId && phrase) {
      syncedDefaultRef.current = true;
      onChange({
        template: 'T9',
        scenarioId,
        phrase,
        silentSignal: silentSignal || undefined,
      });
    }
  }, [initialPayload, onChange, phrase, scenarioId, silentSignal]);

  const emit = (sc: string, ph: string, sig: string) => {
    onChange({
      template: 'T9',
      scenarioId: sc,
      phrase: ph,
      silentSignal: sig || undefined,
    });
  };

  return (
    <div className="space-y-4">
      {config.scenarios.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {config.scenarios.map((sc) => {
            const active = sc.id === currentScenario?.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setScenarioId(sc.id);
                  const first = sc.suggestedPhrases[0] ?? '';
                  setPhrase(first);
                  emit(sc.id, first, silentSignal);
                }}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium ${
                  active ? t.activeCard : t.inactiveCard
                }`}
              >
                {sc.title}
              </button>
            );
          })}
        </div>
      )}

      {currentScenario && (
        <div className="space-y-2.5">
          <p className={`text-xs font-semibold ${t.accentText}`}>
            اختاري صياغة تحفظينها في حافظة صوتكِ أو عدّليها بأسلوبكِ:
          </p>
          {currentScenario.suggestedPhrases.map((sug, idx) => {
            const active = phrase === sug;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setPhrase(sug);
                  emit(currentScenario.id, sug, silentSignal);
                }}
                className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-right text-sm leading-relaxed ${
                  active ? t.activeCard : t.inactiveCard
                }`}
              >
                {sug}
              </button>
            );
          })}

          <label className="block space-y-1.5 pt-1">
            <span className={`text-xs ${t.inkMuted}`}>
              أو صياغتكِ الخاصة المعدّلة (اختياري):
            </span>
            <textarea
              rows={2}
              autoComplete="off"
              spellCheck={false}
              value={phrase}
              onChange={(e) => {
                setPhrase(e.target.value);
                emit(currentScenario.id, e.target.value, silentSignal);
              }}
              className={`w-full px-3.5 py-2.5 rounded-xl text-sm leading-relaxed ${t.inputField}`}
            />
          </label>
        </div>
      )}

      {config.includeSilentSignal && config.silentSignalOptions && (
        <div className="space-y-2.5 pt-3 border-t border-current/10">
          <p className={`text-xs font-semibold ${t.accentText}`}>
            إشارة جسدية صامتة تحميكِ إذا تعذّر الكلام لحظة التجمّد:
          </p>
          {config.silentSignalOptions.map((sig, idx) => {
            const active = silentSignal === sig;
            return (
              <button
                key={idx}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSilentSignal(sig);
                  emit(scenarioId, phrase, sig);
                }}
                className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-right text-sm leading-relaxed ${
                  active ? t.activeCard : t.inactiveCard
                }`}
              >
                {sig}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── T10: Optional Private Encrypted Vault Note / L6 Lexicon ──────────────────

const TemplateT10Note: React.FC<{
  config: T10NoteConfig;
  t: ForbiddenDoorThemeTokens;
  initialPayload?: TemplateStatePayload;
  onChange: (payload: TemplateStatePayload) => void;
}> = ({ config, t, initialPayload, onChange }) => {
  const [noteText, setNoteText] = useState(
    initialPayload?.template === 'T10' ? initialPayload.noteText : ''
  );

  return (
    <div className="space-y-3">
      <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${t.accentText}`}>
        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{config.heading}</span>
      </div>
      <textarea
        rows={3}
        autoComplete="off"
        spellCheck={false}
        value={noteText}
        onChange={(e) => {
          setNoteText(e.target.value);
          onChange({ template: 'T10', noteText: e.target.value });
        }}
        placeholder={config.placeholder}
        className={`w-full px-4 py-3 rounded-xl text-sm leading-relaxed ${t.inputField}`}
      />
    </div>
  );
};

// ── Unified Template Renderer (Primary + Optional Secondary Composite Step) ──

const SingleTemplateBlock: React.FC<{
  cfg: ArenaDrillDefinition['config'];
  hydratedContext: HydratedArenaContext;
  scopedOuterOnly: boolean;
  t: ForbiddenDoorThemeTokens;
  reducedMotion: boolean;
  silentVoiceMode: boolean;
  onToggleSilentVoice: () => void;
  initialPayload?: TemplateStatePayload;
  onPayloadChange: (payload: TemplateStatePayload) => void;
}> = ({
  cfg,
  hydratedContext,
  scopedOuterOnly,
  t,
  reducedMotion,
  silentVoiceMode,
  onToggleSilentVoice,
  initialPayload,
  onPayloadChange,
}) => {
  switch (cfg.kind) {
    case 'T1':
      return (
        <TemplateT1Sorter
          config={cfg}
          scopedOuterOnly={scopedOuterOnly}
          t={t}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
    case 'T2':
      return (
        <TemplateT2Tone
          config={cfg}
          t={t}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
    case 'T3':
      return (
        <TemplateT3Parts
          config={cfg}
          t={t}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
    case 'T4':
      return (
        <TemplateT4Pacer
          config={cfg}
          t={t}
          reducedMotion={reducedMotion}
          silentVoiceMode={silentVoiceMode}
          onToggleSilentVoice={onToggleSilentVoice}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
    case 'T5':
      return (
        <TemplateT5Exposure
          config={cfg}
          scopedOuterOnly={scopedOuterOnly}
          t={t}
          onChange={onPayloadChange}
        />
      );
    case 'T6':
      return (
        <TemplateT6Map
          config={cfg}
          hydratedContext={hydratedContext}
          t={t}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
    case 'T7':
      return (
        <TemplateT7Builder
          config={cfg}
          hydratedContext={hydratedContext}
          t={t}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
    case 'T8':
      return (
        <TemplateT8Safety
          config={cfg}
          t={t}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
    case 'T9':
      return (
        <TemplateT9Boundary
          config={cfg}
          t={t}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
    case 'T10':
      return (
        <TemplateT10Note
          config={cfg}
          t={t}
          initialPayload={initialPayload}
          onChange={onPayloadChange}
        />
      );
  }
};

export interface DrillTemplateRendererProps {
  drill: ArenaDrillDefinition;
  hydratedContext: HydratedArenaContext;
  t: ForbiddenDoorThemeTokens;
  reducedMotion: boolean;
  silentVoiceMode: boolean;
  onToggleSilentVoice: () => void;
  initialPayload?: TemplateStatePayload;
  initialSecondaryPayload?: TemplateStatePayload;
  initialPrivateNote?: string;
  onPayloadChange: (payload: TemplateStatePayload) => void;
  onSecondaryPayloadChange?: (payload: TemplateStatePayload) => void;
  onPrivateNoteChange: (note: string) => void;
}

export const DrillTemplateRenderer: React.FC<DrillTemplateRendererProps> = ({
  drill,
  hydratedContext,
  t,
  reducedMotion,
  silentVoiceMode,
  onToggleSilentVoice,
  initialPayload,
  initialSecondaryPayload,
  initialPrivateNote,
  onPayloadChange,
  onSecondaryPayloadChange,
  onPrivateNoteChange,
}) => {
  const [showOptionalNote, setShowOptionalNote] = useState(Boolean(initialPrivateNote));
  const [noteDraft, setNoteDraft] = useState(initialPrivateNote ?? '');
  const scopedOuterOnly = hydratedContext.allowedMaxStation === 5;
  const hasSecondaryStep = Boolean(drill.secondaryConfig && onSecondaryPayloadChange);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {hasSecondaryStep && (
          <p className={`text-xs font-semibold ${t.accentText}`}>
            الخطوة الأولى في التحدي المركّب
          </p>
        )}
        <SingleTemplateBlock
          cfg={drill.config}
          hydratedContext={hydratedContext}
          scopedOuterOnly={scopedOuterOnly}
          t={t}
          reducedMotion={reducedMotion}
          silentVoiceMode={silentVoiceMode}
          onToggleSilentVoice={onToggleSilentVoice}
          initialPayload={initialPayload}
          onPayloadChange={onPayloadChange}
        />
      </div>

      {/* Step 2 for Composite Drills (D6.3, D9.1, D9.2, D9.3) */}
      {drill.secondaryConfig && onSecondaryPayloadChange && (
        <div className={`pt-5 border-t ${t.borderStrong} space-y-3`}>
          <p className={`text-xs font-semibold ${t.accentText}`}>
            الخطوة الثانية في التحدي المركّب · تثبيت عملي متكامل
          </p>
          <SingleTemplateBlock
            cfg={drill.secondaryConfig}
            hydratedContext={hydratedContext}
            scopedOuterOnly={scopedOuterOnly}
            t={t}
            reducedMotion={reducedMotion}
            silentVoiceMode={silentVoiceMode}
            onToggleSilentVoice={onToggleSilentVoice}
            initialPayload={initialSecondaryPayload}
            onPayloadChange={onSecondaryPayloadChange}
          />
        </div>
      )}

      {/* Optional T10 Encrypted Vault Note Drawer (Strictly Optional — Zero Forced Writing) */}
      {drill.optionalNotePrompt && (
        <div className={`pt-4 border-t border-current/10 space-y-3`}>
          {!showOptionalNote ? (
            <button
              type="button"
              onClick={() => setShowOptionalNote(true)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 ${t.secondaryBtn}`}
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>إضافة عبارة سرية مشفّرة (اختياري تماماً)</span>
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-medium ${t.accentText}`}>
                  {drill.optionalNotePrompt}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setShowOptionalNote(false);
                    setNoteDraft('');
                    onPrivateNoteChange('');
                  }}
                  className={`min-h-[40px] px-2.5 text-xs ${t.inkMuted} hover:underline`}
                >
                  تجاوز الكتابة
                </button>
              </div>
              <textarea
                rows={3}
                autoComplete="off"
                spellCheck={false}
                value={noteDraft}
                onChange={(e) => {
                  setNoteDraft(e.target.value);
                  onPrivateNoteChange(e.target.value);
                }}
                placeholder="اكتبي بحرية كاملة… تبقى محفوظة مشفّرة على جهازكِ وحدكِ."
                className={`w-full px-4 py-3 rounded-xl text-sm leading-relaxed ${t.inputField}`}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
