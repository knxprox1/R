/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 3: Stage 3 Interactive Knowledge Units, Dual-Exit Gate,
 *          Full Sanctuary Exit, & Liberation Covenant UI.
 *
 * Design Constitution:
 * - 100% Living Room-Voice Arabic (zero English tokens, zero cold clinical labels)
 * - Zero-Pill Metadata Discipline (clean unboxed text with `·` separators)
 * - Zero thick left accent stripes (`border-l-4`), zero decorative pulsing dots
 * - 375px mobile thumb-zone ergonomics (>= 44px hitboxes, <= 15% sticky bar)
 * - Desktop spacious 2-column editorial layout (`max-w-5xl`)
 * - WCAG AA contrast in both Candlelight (nocturnal) & Silk (day) themes
 * - Full `prefers-reduced-motion` compliance
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  HeartHandshake,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  DifferentialDiagnosisResult,
  Stage3UnitId,
} from '../data/types.ts';
import {
  DUAL_EXIT_GATE_CONTENT,
  LIBERATION_COVENANT_CONTENT,
  SANCTUARY_EXIT_CONTENT,
  STAGE3_UNITS,
  type MythFactFlipItem,
  type SignalSortItem,
  type Stage3UnitDefinition,
} from '../data/stage3Data.ts';

import {
  getForbiddenDoorTheme,
  toArabicDigits,
  usePrefersReducedMotion,
  type ForbiddenDoorThemeTokens,
} from './themeTokens.ts';

export type Stage3ActiveView =
  | 'stage3'
  | 'dual-exit-gate'
  | 'sanctuary-exit'
  | 'liberation-covenant';

export interface Stage3ExperienceProps {
  candlelightMode: boolean;
  reducedMotion?: boolean;
  gentleArenaFraming?: boolean;
  diagnosis: DifferentialDiagnosisResult;
  viewedUnits: Stage3UnitId[];
  activeView: Stage3ActiveView;
  onMarkUnitViewed: (unitId: Stage3UnitId) => void;
  onNavigateView: (view: Stage3ActiveView) => void;
  onAcceptCovenant: () => void;
  onFinishSanctuary: () => void;
  onBackToStage2Map?: () => void;
  onScrollTop?: () => void;
}

const toArabicNum = toArabicDigits;

const SIGNAL_CATEGORY_LABELS: Record<SignalSortItem['category'], string> = {
  'normal-pressure': 'ضغط طبيعي متوقّع',
  'stop-alarm': 'إنذار توقف فوري',
  'freeze-signal': 'تجمّد يحتاج هدوءاً',
};

interface ThemeTokens extends ForbiddenDoorThemeTokens {
  activeNav: string;
  inactiveNav: string;
  svgTrack: string;
  svgWall: string;
  svgSling: string;
  svgAngleArc: string;
  svgText: string;
}

function getThemeTokens(candlelightMode: boolean): ThemeTokens {
  const base = getForbiddenDoorTheme(candlelightMode);
  if (candlelightMode) {
    return {
      ...base,
      activeNav: base.activeCard,
      inactiveNav:
        'bg-transparent text-[#D6B1C2] hover:bg-[#2E0C1E] border-[#F2C6B2]/12',
      svgTrack: '#44162E',
      svgWall: '#F2C6B2',
      svgSling: '#D6286C',
      svgAngleArc: '#FFEAF2',
      svgText: '#FFEAF2',
    };
  }
  return {
    ...base,
    activeNav: base.activeCard,
    inactiveNav:
      'bg-transparent text-[#5C3146] hover:bg-[#FFF0F6] border-[#9E194D]/12',
    svgTrack: '#F6DCE6',
    svgWall: '#9E194D',
    svgSling: '#C21F5E',
    svgAngleArc: '#360D21',
    svgText: '#360D21',
  };
}

// ── Sub-component: Myth / Fact Calm Reveal ───────────────────────────────────

const MythFactFlipList: React.FC<{
  flips: readonly MythFactFlipItem[];
  t: ThemeTokens;
}> = ({ flips, t }) => {
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-3 pt-4 border-t border-current/10">
      {flips.map((flip) => {
        const isOpen = Boolean(revealedIds[flip.id]);
        return (
          <div
            key={flip.id}
            className={`rounded-2xl border ${t.border} ${t.surfaceSoft} overflow-hidden`}
          >
            <button
              type="button"
              onClick={() => toggle(flip.id)}
              aria-expanded={isOpen}
              className={`w-full min-h-[48px] px-4 py-3.5 text-right flex items-center justify-between gap-3 ${t.inkPrimary} focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C21F5E]`}
            >
              <span className="text-[15px] leading-relaxed font-medium">
                {flip.mythLabel}
              </span>
              <span
                className={`shrink-0 flex items-center gap-1.5 text-xs font-medium ${t.accentText}`}
              >
                <span>{isOpen ? 'إخفاء' : 'كشف الحقيقة'}</span>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
            </button>
            {isOpen && (
              <div
                className={`px-4 pb-4 pt-2 border-t ${t.border} text-[15px] leading-relaxed ${t.inkSecondary}`}
              >
                {flip.truthReveal}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ── Sub-component: Unit 1 Interactive Anorectal Angle Diagram ────────────────

const AngleDiagramInteraction: React.FC<{
  interaction: Extract<Stage3UnitDefinition['interaction'], { kind: 'angle-diagram' }>;
  t: ThemeTokens;
  reducedMotion: boolean;
}> = ({ interaction, t, reducedMotion }) => {
  const [posture, setPosture] = useState<'resting' | 'tilted'>('resting');
  const isTilted = posture === 'tilted';

  // Clean medical schematic curves: ~90° bent lock vs ~120° relaxed open slope
  const upperPath = isTilted
    ? 'M 108 26 C 110 62, 120 84, 146 106 C 164 121, 178 134, 192 152'
    : 'M 108 26 C 108 66, 114 96, 152 104 C 176 109, 192 126, 204 152';

  const lowerPath = isTilted
    ? 'M 142 26 C 144 58, 152 76, 174 94 C 192 108, 206 124, 220 144'
    : 'M 142 26 C 142 58, 148 80, 176 86 C 204 92, 222 114, 232 144';

  const slingPath = isTilted
    ? 'M 70 90 Q 126 96, 150 94'
    : 'M 64 98 Q 118 106, 146 98';

  const transitionStyle = reducedMotion ? undefined : 'transition-all duration-500 ease-out';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="tablist" aria-label={interaction.title}>
        <button
          type="button"
          role="tab"
          aria-selected={!isTilted}
          onClick={() => setPosture('resting')}
          className={`min-h-[48px] px-4 py-3 rounded-xl border text-right text-sm font-medium transition-colors ${
            !isTilted ? t.activeNav : t.inactiveNav
          }`}
        >
          {interaction.restingLabel}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isTilted}
          onClick={() => setPosture('tilted')}
          className={`min-h-[48px] px-4 py-3 rounded-xl border text-right text-sm font-medium transition-colors ${
            isTilted ? t.activeNav : t.inactiveNav
          }`}
        >
          {interaction.tiltedLabel}
        </button>
      </div>

      <div className={`rounded-2xl border ${t.border} ${t.surfaceSoft} p-4 sm:p-5`}>
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <div className="w-full sm:w-64 shrink-0">
            <svg
              viewBox="0 0 280 176"
              role="img"
              aria-label={
                isTilted
                  ? 'رسم توضيحي يبيّن انفراج انحناءة الممر عند ثني الوركين وإرخاء الحوض'
                  : 'رسم توضيحي يبيّن انحناءة الممر الحادة عند الشدّ واستقامة الساقين'
              }
              className="w-full h-auto"
            >
              {/* Soft anatomical canal band */}
              <path
                d={upperPath}
                fill="none"
                stroke={t.svgWall}
                strokeWidth="3.5"
                strokeLinecap="round"
                className={transitionStyle}
              />
              <path
                d={lowerPath}
                fill="none"
                stroke={t.svgWall}
                strokeWidth="3.5"
                strokeLinecap="round"
                className={transitionStyle}
              />

              {/* Puborectalis sling indicator */}
              <path
                d={slingPath}
                fill="none"
                stroke={t.svgSling}
                strokeWidth="4"
                strokeDasharray="6 5"
                strokeLinecap="round"
                className={transitionStyle}
              />
              <circle
                cx={isTilted ? 148 : 144}
                cy={isTilted ? 94 : 98}
                r="5.5"
                fill={t.svgSling}
                className={transitionStyle}
              />

              {/* Angle text */}
              <text
                x="56"
                y="62"
                fill={t.svgText}
                fontSize="14"
                fontWeight="700"
                textAnchor="middle"
              >
                {isTilted ? '≈ ١٢٠°' : '≈ ٩٠°'}
              </text>
              <text
                x="56"
                y="80"
                fill={t.svgWall}
                fontSize="11"
                textAnchor="middle"
              >
                {isTilted ? 'زاوية ألين' : 'انحناءة حادة'}
              </text>

              {/* Entry label */}
              <text
                x="212"
                y="167"
                fill={t.svgText}
                fontSize="11"
                textAnchor="middle"
              >
                الحلقتان عند المدخل
              </text>
              <text
                x="125"
                y="16"
                fill={t.svgWall}
                fontSize="11"
                textAnchor="middle"
              >
                الممر الداخلي
              </text>
            </svg>
          </div>

          <div className="space-y-2 text-right flex-1">
            <p className={`text-sm font-semibold ${t.accentText}`}>
              {isTilted ? 'انفتاح ميكانيكي هادئ' : 'قفل عضلي طبيعي'}
            </p>
            <p className={`text-[15px] leading-relaxed ${t.inkPrimary}`}>
              {isTilted ? interaction.tiltedCaption : interaction.restingCaption}
            </p>
          </div>
        </div>
      </div>

      <MythFactFlipList flips={interaction.flips} t={t} />
    </div>
  );
};

// ── Sub-component: Unit 2 5-Second Jaw-to-Pelvis Timer ───────────────────────

const JawPelvisTimerInteraction: React.FC<{
  interaction: Extract<Stage3UnitDefinition['interaction'], { kind: 'jaw-pelvis-5s' }>;
  t: ThemeTokens;
  reducedMotion: boolean;
}> = ({ interaction, t, reducedMotion }) => {
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle');
  const [secondsLeft, setSecondsLeft] = useState<number>(interaction.durationSeconds);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  const startExercise = () => {
    clearTimer();
    setPhase('running');
    setSecondsLeft(interaction.durationSeconds);
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearTimer();
          setPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const progressRatio =
    phase === 'done'
      ? 1
      : phase === 'running'
        ? (interaction.durationSeconds - secondsLeft) / interaction.durationSeconds
        : 0;

  return (
    <div className="space-y-4">
      <div className={`rounded-2xl border ${t.border} ${t.surfaceSoft} p-4 sm:p-5 space-y-4`}>
        <p className={`text-[15px] leading-relaxed ${t.inkPrimary}`}>
          {interaction.prompt}
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={startExercise}
            disabled={phase === 'running'}
            className={`min-h-[48px] px-5 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-75 ${
              phase === 'done' ? t.secondaryBtn : t.primaryBtn
            }`}
          >
            {phase === 'done' ? (
              <>
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>إعادة التجربة (٥ ثوانٍ)</span>
              </>
            ) : phase === 'running' ? (
              <>
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>أرخي فكّكِ… تبقّت {toArabicNum(secondsLeft)} ثوانٍ</span>
              </>
            ) : (
              <>
                <Clock className="w-4 h-4" aria-hidden="true" />
                <span>جرّبي الآن في ٥ ثوانٍ</span>
              </>
            )}
          </button>

          <div
            aria-live="polite"
            className={`text-sm font-semibold ${t.accentText}`}
          >
            {phase === 'idle' && 'جاهزة متى شئتِ'}
            {phase === 'running' && `زفير بطيء مفتوح · ${toArabicNum(secondsLeft)}`}
            {phase === 'done' && 'اكتملت الثواني الخمس'}
          </div>
        </div>

        {/* Calm progress track (static steps when reducedMotion is enabled) */}
        <div
          className={`h-1.5 w-full rounded-full overflow-hidden ${
            t.canvas.includes('#1E0713') ? 'bg-[#451730]' : 'bg-[#F4D9E4]'
          }`}
          aria-hidden="true"
        >
          <div
            className={`h-full bg-[#C21F5E] ${reducedMotion ? '' : 'transition-all duration-700 ease-linear'}`}
            style={{ width: `${Math.round(progressRatio * 100)}%` }}
          />
        </div>

        {phase === 'done' && (
          <p className={`text-[15px] leading-relaxed pt-1 ${t.inkSecondary}`}>
            {interaction.afterPrompt}
          </p>
        )}
      </div>

      <MythFactFlipList flips={interaction.flips} t={t} />
    </div>
  );
};

// ── Sub-component: Unit 3 Sensation Signal Classifier ────────────────────────

const SignalClassifierInteraction: React.FC<{
  interaction: Extract<Stage3UnitDefinition['interaction'], { kind: 'signal-classifier' }>;
  t: ThemeTokens;
}> = ({ interaction, t }) => {
  const [selections, setSelections] = useState<Record<string, SignalSortItem['category']>>({});

  const categories: SignalSortItem['category'][] = [
    'normal-pressure',
    'stop-alarm',
    'freeze-signal',
  ];

  return (
    <div className="space-y-4">
      {interaction.items.map((item, idx) => {
        const chosen = selections[item.id];
        const isExact = chosen === item.category;

        return (
          <div
            key={item.id}
            className={`rounded-2xl border ${t.border} ${t.surfaceSoft} p-4 space-y-3`}
          >
            <div className="space-y-1">
              <p className={`text-xs font-medium ${t.inkMuted}`}>
                إشارة {toArabicNum(idx + 1)} من {toArabicNum(interaction.items.length)}
              </p>
              <p className={`text-[15px] leading-relaxed font-medium ${t.inkPrimary}`}>
                {item.sensation}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {categories.map((cat) => {
                const isSelected = chosen === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setSelections((prev) => ({ ...prev, [item.id]: cat }))
                    }
                    aria-pressed={isSelected}
                    className={`min-h-[44px] px-3 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition-colors text-center ${
                      isSelected ? t.activeNav : t.inactiveNav
                    }`}
                  >
                    {SIGNAL_CATEGORY_LABELS[cat]}
                  </button>
                );
              })}
            </div>

            {chosen && (
              <div
                className={`pt-3 border-t ${t.border} text-sm leading-relaxed space-y-1`}
              >
                <p className={`font-semibold ${t.accentText}`}>
                  {isExact
                    ? `تمييز دقيق · ${SIGNAL_CATEGORY_LABELS[item.category]}`
                    : `التصنيف الأدق لحمايتكِ: ${SIGNAL_CATEGORY_LABELS[item.category]}`}
                </p>
                <p className={t.inkSecondary}>{item.explanation}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ── Sub-component: Unit 4 Safety Checklist & Contraindications ───────────────

const SafetyChecklistInteraction: React.FC<{
  interaction: Extract<Stage3UnitDefinition['interaction'], { kind: 'safety-checklist' }>;
  t: ThemeTokens;
}> = ({ interaction, t }) => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const checkedCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <p className={`text-xs font-medium ${t.inkMuted}`}>
          اضغطي لتأكيد القواعد التي تهمّكِ · {toArabicNum(checkedCount)} من{' '}
          {toArabicNum(interaction.items.length)}
        </p>
        {interaction.items.map((item) => {
          const isChecked = Boolean(checked[item.id]);
          return (
            <button
              key={item.id}
              type="button"
              role="checkbox"
              aria-checked={isChecked}
              onClick={() => toggle(item.id)}
              className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-right flex items-start gap-3 transition-colors ${
                isChecked ? t.activeNav : t.inactiveNav
              }`}
            >
              <span
                className={`mt-0.5 w-5 h-5 shrink-0 rounded-md border flex items-center justify-center ${
                  isChecked
                    ? 'bg-[#C21F5E] border-[#C21F5E] text-white'
                    : `${t.borderStrong}`
                }`}
                aria-hidden="true"
              >
                {isChecked && <Check className="w-3.5 h-3.5" />}
              </span>
              <span className={`text-[15px] leading-relaxed ${t.inkPrimary}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className={`rounded-2xl border ${t.warningBorder} ${t.warningSurface} p-4 sm:p-5 space-y-3`}
      >
        <div className="flex items-start gap-2.5">
          <ShieldAlert
            className={`w-5 h-5 shrink-0 mt-0.5 ${t.warningText}`}
            aria-hidden="true"
          />
          <h4 className={`text-sm sm:text-[15px] font-bold ${t.warningText}`}>
            {interaction.medicalWarningTitle}
          </h4>
        </div>
        <ul className={`space-y-2 text-sm leading-relaxed ${t.warningText} pr-1`}>
          {interaction.medicalRedFlags.map((flag, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span aria-hidden="true" className="mt-1.5 w-1.5 h-1.5 rounded-full bg-current shrink-0 opacity-75" />
              <span>{flag}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

// ── Sub-component: Unit 5 Clarity Reflection ─────────────────────────────────

const ClarityReflectionInteraction: React.FC<{
  interaction: Extract<Stage3UnitDefinition['interaction'], { kind: 'clarity-reflection' }>;
  t: ThemeTokens;
}> = ({ interaction, t }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedOption = interaction.options.find((o) => o.id === selectedId);

  return (
    <div className="space-y-3">
      {interaction.options.map((opt) => {
        const isSelected = selectedId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => setSelectedId(opt.id)}
            className={`w-full min-h-[48px] px-4 py-3.5 rounded-xl border text-right text-[15px] leading-relaxed font-medium transition-colors ${
              isSelected ? t.activeNav : t.inactiveNav
            }`}
          >
            {opt.label}
          </button>
        );
      })}

      {selectedOption && (
        <div
          className={`rounded-2xl border ${t.borderStrong} ${t.calmNoteSurface} p-4 text-[15px] leading-relaxed ${t.inkPrimary}`}
        >
          {selectedOption.response}
        </div>
      )}
    </div>
  );
};

// ── Main Stage 3 + Gate + Sanctuary + Covenant Component ─────────────────────

export const Stage3Experience: React.FC<Stage3ExperienceProps> = ({
  candlelightMode,
  reducedMotion,
  gentleArenaFraming = false,
  diagnosis,
  viewedUnits,
  activeView,
  onMarkUnitViewed,
  onNavigateView,
  onAcceptCovenant,
  onFinishSanctuary,
  onBackToStage2Map,
  onScrollTop,
}) => {
  const isReducedMotion = usePrefersReducedMotion(reducedMotion);
  const t = useMemo(() => getThemeTokens(candlelightMode), [candlelightMode]);

  const initialUnitIndex = useMemo(() => {
    const firstSpotlight = diagnosis.stage3SpotlightUnits[0];
    if (!firstSpotlight) return 0;
    const found = STAGE3_UNITS.findIndex((u) => u.id === firstSpotlight);
    return found >= 0 ? found : 0;
  }, [diagnosis.stage3SpotlightUnits]);

  const [activeUnitIndex, setActiveUnitIndex] = useState<number>(initialUnitIndex);
  const currentUnit = STAGE3_UNITS[activeUnitIndex] ?? STAGE3_UNITS[0];

  const viewedSet = useMemo(() => new Set<Stage3UnitId>(viewedUnits), [viewedUnits]);
  const spotlightSet = useMemo(
    () => new Set<Stage3UnitId>(diagnosis.stage3SpotlightUnits),
    [diagnosis.stage3SpotlightUnits]
  );

  // Mark active unit viewed when opened in Stage 3
  useEffect(() => {
    if (activeView === 'stage3' && currentUnit && !viewedSet.has(currentUnit.id)) {
      onMarkUnitViewed(currentUnit.id);
    }
  }, [activeView, currentUnit, viewedSet, onMarkUnitViewed]);

  const handleSelectUnit = (index: number) => {
    setActiveUnitIndex(index);
    const target = STAGE3_UNITS[index];
    if (target && !viewedSet.has(target.id)) {
      onMarkUnitViewed(target.id);
    }
    onScrollTop?.();
  };

  const handleNextStep = () => {
    if (activeUnitIndex < STAGE3_UNITS.length - 1) {
      handleSelectUnit(activeUnitIndex + 1);
    } else {
      onNavigateView('dual-exit-gate');
    }
  };

  const handlePrevStep = () => {
    if (activeUnitIndex > 0) {
      handleSelectUnit(activeUnitIndex - 1);
    } else if (onBackToStage2Map) {
      onBackToStage2Map();
    }
  };

  // Build calm adaptation commitments for Liberation Covenant based on Diagnosis & Safety Overrides
  const covenantAdaptations = useMemo(() => {
    const notes: string[] = [];
    if (diagnosis.scopedToOuterOnly) {
      notes.push(
        gentleArenaFraming
          ? 'تم ضبط مساحتكِ التطبيقية تلقائياً على المساحة الخارجية الآمنة فقط (المحطات الخمس الأولى)، مع إخفاء أي تمرين يتعلق بالعبور أو العمق.'
          : 'تم ضبط حلبة الجنون تلقائياً على المساحة الخارجية الآمنة فقط (المحطات الخمس الأولى)، مع إخفاء أي تمرين يتعلق بالعبور أو العمق.'
      );
      if (diagnosis.religiousFullStopLock) {
        notes.push(
          'مع احترام كامل لقناعتكِ الدينية المحسومة بمنع الإيلاج؛ لن يعرض التطبيق أي جدال فقهي أو تمرين يتجاوز حدودكِ.'
        );
      }
    } else if (
      diagnosis.religiousFullStopLock ||
      diagnosis.primaryPattern === 'P6_CLEAR_SOVEREIGN_BOUNDARY'
    ) {
      notes.push(
        'تم تثبيت قناعتكِ وحدّكِ القاطع باحترام كامل؛ وتقتصر مسارات المرحلة الرابعة لكِ على الفهم، لغة الجسد، وحدود الأمان دون أي تحدٍّ يتجاوز قناعتكِ.'
      );
    }
    if (diagnosis.safetyOverrides.flag_trauma_coercion) {
      notes.push(
        'حمايةً لهدوئكِ العصبي، تم إيقاف تمارين التخيّل الجريء والتصعيد الحسي تلقائياً والبدء بمسار الأمان العلائقي وامتلاك زر التوقف.'
      );
    }
    if (diagnosis.safetyOverrides.flag_medical_redflag) {
      notes.push(
        'تذكير طبي لطيف: يُفضّل تأجيل أي تجربة جسدية موضعية حتى تطمئني طبياً على الأعراض الجسدية التي أشرتِ إليها.'
      );
    }
    return notes;
  }, [diagnosis, gentleArenaFraming]);

  // ── View 1: Dual-Exit Gate («بوابة القرار الحر») ───────────────────────────
  if (activeView === 'dual-exit-gate') {
    return (
      <section
        dir="rtl"
        className={`w-full min-h-[70vh] ${t.canvas} px-4 sm:px-6 py-8 sm:py-12`}
      >
        <div className="max-w-3xl mx-auto space-y-8">
          <header className="space-y-3 text-right">
            <p className={`text-sm font-medium ${t.accentText}`}>
              {DUAL_EXIT_GATE_CONTENT.kicker} · قراركِ الحر
            </p>
            <h2 className={`font-display-ar text-2xl sm:text-3xl leading-snug font-bold ${t.inkPrimary}`}>
              {gentleArenaFraming
                ? 'هل تكتفين اليوم بهذا الوضوح، أم تودّين الانتقال إلى مساحة التدريب الفردي الآمنة؟'
                : DUAL_EXIT_GATE_CONTENT.question}
            </h2>
            {gentleArenaFraming && (
              <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                صُمّمت المرحلة الرابعة (المعروفة أيضاً بمساحة التطبيق العملي) لتتكيّف تماماً مع حدودكِ الهادئة: تبدأ بالتنفّس وامتلاك الصوت والحدود، بلا أي جرأة مفروضة ولا استعجال.
              </p>
            )}
            <p className={`text-sm ${t.inkMuted}`}>
              قرأتِ {toArabicNum(viewedSet.size)} من {toArabicNum(STAGE3_UNITS.length)} وحدات معرفية · لكِ حرية اختيار أي المسارين بكامل السيادة.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigateView('liberation-covenant')}
              className={`min-h-[168px] p-6 rounded-2xl border ${t.borderStrong} ${t.surface} hover:opacity-95 text-right flex flex-col justify-between gap-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C21F5E]`}
            >
              <div className="space-y-2">
                <span className={`inline-flex items-center gap-2 text-xs font-semibold ${t.accentText}`}>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>المسار التطبيقي المتكيّف</span>
                </span>
                <h3 className={`font-display-ar text-lg sm:text-xl font-bold leading-snug ${t.inkPrimary}`}>
                  {gentleArenaFraming
                    ? 'الانتقال إلى مساحة التدريب الفردي الآمنة (المرحلة الرابعة)'
                    : DUAL_EXIT_GATE_CONTENT.enterLabel}
                </h3>
                <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                  {DUAL_EXIT_GATE_CONTENT.enterSubtext}
                </p>
              </div>
              <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${t.accentText}`}>
                <span>الانتقال إلى ميثاق التحرر</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateView('sanctuary-exit')}
              className={`min-h-[168px] p-6 rounded-2xl border ${t.border} ${t.surface} hover:opacity-95 text-right flex flex-col justify-between gap-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C21F5E]`}
            >
              <div className="space-y-2">
                <span className={`inline-flex items-center gap-2 text-xs font-semibold ${t.inkMuted}`}>
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>إغلاق هادئ بحصاد الرحلة</span>
                </span>
                <h3 className={`font-display-ar text-lg sm:text-xl font-bold leading-snug ${t.inkPrimary}`}>
                  {DUAL_EXIT_GATE_CONTENT.sanctuaryLabel}
                </h3>
                <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                  {DUAL_EXIT_GATE_CONTENT.sanctuarySubtext}
                </p>
              </div>
              <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${t.inkPrimary}`}>
                <span>فتح مخرج الملاذ الكامل</span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigateView('stage3')}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium inline-flex items-center gap-2 ${t.secondaryBtn}`}
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>مراجعة وحدات المعرفة الخمس</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ── View 2: Full Sanctuary Exit («مخرج الملاذ الكامل») ─────────────────────
  if (activeView === 'sanctuary-exit') {
    return (
      <section
        dir="rtl"
        className={`w-full min-h-[70vh] ${t.canvas} px-4 sm:px-6 py-8 sm:py-12`}
      >
        <div className="max-w-3xl mx-auto space-y-7">
          <header className="space-y-3 text-right">
            <p className={`text-sm font-medium ${t.accentText}`}>
              {SANCTUARY_EXIT_CONTENT.kicker}
            </p>
            <h2 className={`font-display-ar text-2xl sm:text-3xl font-bold leading-snug ${t.inkPrimary}`}>
              {SANCTUARY_EXIT_CONTENT.title}
            </h2>
            <p className={`text-base leading-relaxed ${t.inkSecondary}`}>
              {SANCTUARY_EXIT_CONTENT.body}
            </p>
          </header>

          {/* Calm Harvest Mirror Card */}
          <div className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-6 space-y-3`}>
            <p className={`text-xs font-semibold ${t.accentText}`}>
              حصاد خريطتكِ الشخصية
            </p>
            <h3 className={`font-display-ar text-xl font-bold leading-snug ${t.inkPrimary}`}>
              {diagnosis.mirrorHeadline}
            </h3>
            <p className={`text-[15px] leading-relaxed ${t.inkSecondary}`}>
              {diagnosis.mirrorSummary}
            </p>
            {diagnosis.safetyGuidanceNote && (
              <div
                className={`mt-3 rounded-xl border ${t.warningBorder} ${t.warningSurface} p-4 text-sm leading-relaxed ${t.warningText}`}
              >
                {diagnosis.safetyGuidanceNote}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onFinishSanctuary}
              className={`min-h-[48px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold flex items-center justify-center gap-2 ${t.primaryBtn}`}
            >
              <HeartHandshake className="w-4 h-4" aria-hidden="true" />
              <span>{SANCTUARY_EXIT_CONTENT.closeLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('liberation-covenant')}
              className={`min-h-[48px] px-5 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 ${t.secondaryBtn}`}
            >
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>{SANCTUARY_EXIT_CONTENT.reopenLabel}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ── View 3: Liberation Covenant («ميثاق التحرر») ───────────────────────────
  if (activeView === 'liberation-covenant') {
    return (
      <section
        dir="rtl"
        className={`w-full min-h-[70vh] ${t.canvas} px-4 sm:px-6 py-8 sm:py-12`}
      >
        <div className="max-w-3xl mx-auto space-y-6">
          <header className="space-y-2.5 text-right">
            <p className={`text-sm font-medium ${t.accentText}`}>
              {LIBERATION_COVENANT_CONTENT.kicker}
            </p>
            <h2 className={`font-display-ar text-2xl sm:text-3xl font-bold ${t.inkPrimary}`}>
              {LIBERATION_COVENANT_CONTENT.title}
            </h2>
          </header>

          <article className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-7 space-y-5`}>
            <p className={`text-base leading-relaxed font-medium ${t.inkPrimary}`}>
              {LIBERATION_COVENANT_CONTENT.intro}
            </p>

            <div className="space-y-3">
              <h3 className={`text-sm font-semibold ${t.accentText}`}>
                {LIBERATION_COVENANT_CONTENT.scopeHeading}
              </h3>
              <ul className="space-y-2.5">
                {LIBERATION_COVENANT_CONTENT.scopeItems.map((item, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-2.5 text-[15px] leading-relaxed ${t.inkSecondary}`}
                  >
                    <Check
                      className={`w-4 h-4 shrink-0 mt-1 ${t.accentText}`}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={`rounded-xl border ${t.borderStrong} ${t.calmNoteSurface} p-4 sm:p-5 space-y-2`}
            >
              <p className={`text-xs font-semibold ${t.accentText}`}>
                بند السيادة الكاملة
              </p>
              <p className={`text-[15px] leading-relaxed font-medium ${t.inkPrimary}`}>
                {LIBERATION_COVENANT_CONTENT.sovereigntyClause}
              </p>
            </div>

            {covenantAdaptations.length > 0 && (
              <div
                className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-2`}
              >
                <p className={`text-xs font-semibold ${t.accentText}`}>
                  تكييف تلقائي يحترم حدودكِ في المرحلة الرابعة
                </p>
                {covenantAdaptations.map((note, idx) => (
                  <p key={idx} className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                    {note}
                  </p>
                ))}
              </div>
            )}

            <p className={`text-[15px] leading-relaxed font-medium ${t.inkPrimary}`}>
              {LIBERATION_COVENANT_CONTENT.closingLine}
            </p>
          </article>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onAcceptCovenant}
              className={`min-h-[50px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold flex items-center justify-center gap-2 ${t.primaryBtn}`}
            >
              <span>
                {gentleArenaFraming
                  ? 'أفهم ذلك · الدخول إلى مساحة التدريب الفردي الآمنة'
                  : LIBERATION_COVENANT_CONTENT.acceptButton}
              </span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('dual-exit-gate')}
              className={`min-h-[48px] px-5 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 ${t.secondaryBtn}`}
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>{LIBERATION_COVENANT_CONTENT.backToGateButton}</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ── View 4: Stage 3 Five Interactive Knowledge Units ───────────────────────
  const isCurrentSpotlight = spotlightSet.has(currentUnit.id);
  const isLastUnit = activeUnitIndex === STAGE3_UNITS.length - 1;

  return (
    <section
      dir="rtl"
      className={`w-full min-h-full flex flex-col justify-between ${t.canvas}`}
    >
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-8 lg:pb-12 space-y-6">
        {/* Clean Editorial Header (Zero Pill Badges) */}
        <header className="space-y-2 border-b pb-5 border-current/10">
          <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium ${t.accentText}`}>
            <span>المرحلة الثالثة</span>
            <span aria-hidden="true">·</span>
            <span>المعرفة الجسدية والعصبية الصافية</span>
            <span aria-hidden="true">·</span>
            <span className={t.inkMuted}>
              الوحدة {toArabicNum(currentUnit.order)} من {toArabicNum(STAGE3_UNITS.length)}
            </span>
          </div>
          <h1 className={`font-display-ar text-2xl sm:text-3xl font-bold leading-snug ${t.inkPrimary}`}>
            {currentUnit.title}
          </h1>
          {isCurrentSpotlight && (
            <p className={`text-sm ${t.accentText}`}>
              مُميّزة لكِ بناءً على إجاباتكِ في المرحلتين السابقتين
            </p>
          )}
        </header>

        {/* Mobile Horizontal Unit Selector */}
        <nav
          aria-label="وحدات المعرفة الخمس"
          className="flex lg:hidden items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {STAGE3_UNITS.map((unit, idx) => {
            const isActive = idx === activeUnitIndex;
            const isSpotlight = spotlightSet.has(unit.id);
            const isViewed = viewedSet.has(unit.id);
            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => handleSelectUnit(idx)}
                aria-current={isActive ? 'step' : undefined}
                className={`shrink-0 min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 transition-colors ${
                  isActive ? t.activeNav : t.inactiveNav
                }`}
              >
                <span>{toArabicNum(unit.order)}. {unit.shortTitle}</span>
                {isSpotlight && !isActive && (
                  <span className={t.accentText}>· مهمّة</span>
                )}
                {isViewed && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </nav>

        {/* Desktop 2-Column Editorial Layout / Mobile 1-Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Desktop Sticky Unit Rail */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-6 space-y-4">
            <div className={`rounded-2xl border ${t.border} ${t.surface} p-4 space-y-2`}>
              <div className="px-2 pb-2 flex items-center justify-between">
                <span className={`text-xs font-semibold ${t.inkMuted}`}>
                  فهرس الوحدات الخمس
                </span>
                <span className={`text-xs ${t.inkMuted}`}>
                  قرأتِ {toArabicNum(viewedSet.size)} من {toArabicNum(STAGE3_UNITS.length)}
                </span>
              </div>

              {STAGE3_UNITS.map((unit, idx) => {
                const isActive = idx === activeUnitIndex;
                const isSpotlight = spotlightSet.has(unit.id);
                const isViewed = viewedSet.has(unit.id);
                return (
                  <button
                    key={unit.id}
                    type="button"
                    onClick={() => handleSelectUnit(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`w-full min-h-[52px] px-3.5 py-3 rounded-xl border text-right flex items-start justify-between gap-2 transition-colors ${
                      isActive ? t.activeNav : t.inactiveNav
                    }`}
                  >
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold leading-snug">
                        {toArabicNum(unit.order)}. {unit.shortTitle}
                      </p>
                      <p className={`text-xs ${isSpotlight ? t.accentText : t.inkMuted}`}>
                        {isSpotlight
                          ? 'مهمّة لإجاباتكِ'
                          : isViewed
                            ? 'تمت قراءتها'
                            : unit.kicker}
                      </p>
                    </div>
                    {isViewed && (
                      <Check
                        className={`w-4 h-4 shrink-0 mt-1 ${t.accentText}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Direct Gate Shortcut */}
            <button
              type="button"
              onClick={() => onNavigateView('dual-exit-gate')}
              className={`w-full min-h-[48px] px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 ${t.secondaryBtn}`}
            >
              <span>الانتقال إلى بوابة القرار الحر</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </aside>

          {/* Main Knowledge Canvas */}
          <div className="lg:col-span-8 space-y-5">
            {/* Truth Cards (Max 3 bullets per card) */}
            {currentUnit.cards.map((card, cardIdx) => (
              <article
                key={card.id}
                className={`rounded-2xl border ${t.border} ${t.surface} p-5 sm:p-6 space-y-3.5`}
              >
                <div className="space-y-1">
                  <p className={`text-xs font-medium ${t.inkMuted}`}>
                    حقيقة {toArabicNum(cardIdx + 1)} من {toArabicNum(currentUnit.cards.length)}
                  </p>
                  <h2 className={`font-display-ar text-lg sm:text-xl font-bold leading-snug ${t.inkPrimary}`}>
                    {card.headline}
                  </h2>
                </div>
                <ul className="space-y-2.5">
                  {card.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className={`flex items-start gap-2.5 text-[15px] leading-relaxed ${t.inkSecondary}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                          candlelightMode ? 'bg-[#F2C6B2]' : 'bg-[#9E194D]'
                        }`}
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}

            {/* Interactive Application Module */}
            <div
              key={currentUnit.id}
              className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-6 space-y-4`}
            >
              <div className="flex items-center gap-2">
                <BookOpen className={`w-4 h-4 shrink-0 ${t.accentText}`} aria-hidden="true" />
                <h3 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
                  {currentUnit.interaction.title}
                </h3>
              </div>

              {currentUnit.interaction.kind === 'angle-diagram' && (
                <AngleDiagramInteraction
                  interaction={currentUnit.interaction}
                  t={t}
                  reducedMotion={isReducedMotion}
                />
              )}

              {currentUnit.interaction.kind === 'jaw-pelvis-5s' && (
                <JawPelvisTimerInteraction
                  interaction={currentUnit.interaction}
                  t={t}
                  reducedMotion={isReducedMotion}
                />
              )}

              {currentUnit.interaction.kind === 'signal-classifier' && (
                <SignalClassifierInteraction
                  interaction={currentUnit.interaction}
                  t={t}
                />
              )}

              {currentUnit.interaction.kind === 'safety-checklist' && (
                <SafetyChecklistInteraction
                  interaction={currentUnit.interaction}
                  t={t}
                />
              )}

              {currentUnit.interaction.kind === 'clarity-reflection' && (
                <ClarityReflectionInteraction
                  interaction={currentUnit.interaction}
                  t={t}
                />
              )}
            </div>

            {/* Desktop Bottom Navigation */}
            <div className="hidden lg:flex items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={activeUnitIndex === 0 && !onBackToStage2Map}
                className={`min-h-[48px] px-5 py-3 rounded-xl text-sm font-medium inline-flex items-center gap-2 disabled:opacity-40 ${t.secondaryBtn}`}
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                <span>{activeUnitIndex === 0 ? 'العودة إلى خريطتكِ' : 'الوحدة السابقة'}</span>
              </button>

              <button
                type="button"
                onClick={handleNextStep}
                className={`min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 ${t.primaryBtn}`}
              >
                <span>
                  {isLastUnit
                    ? 'الانتقال إلى بوابة القرار الحر'
                    : `التالي: ${STAGE3_UNITS[activeUnitIndex + 1].shortTitle}`}
                </span>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Compact Thumb-Zone Sticky Navigation Bar (always visible inside scroll viewport) */}
      <div
        className={`sticky bottom-0 inset-x-0 z-30 lg:hidden ${t.stickyBar} px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]`}
      >
        <div className="max-w-xl mx-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrevStep}
            disabled={activeUnitIndex === 0 && !onBackToStage2Map}
            aria-label={activeUnitIndex === 0 ? 'العودة إلى خريطتكِ' : 'الوحدة السابقة'}
            className={`min-h-[46px] px-3.5 py-2.5 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-40 ${t.secondaryBtn}`}
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>السابق</span>
          </button>

          <button
            type="button"
            onClick={handleNextStep}
            className={`flex-1 min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 ${t.primaryBtn}`}
          >
            <span>
              {isLastUnit
                ? 'بوابة القرار الحر'
                : `التالي · ${STAGE3_UNITS[activeUnitIndex + 1].shortTitle}`}
            </span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
