/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 6: 5-Minute Evolution Re-Check & Non-Judgmental Timeline Delta View
 *
 * Implements Spec Section 11.ب:
 * - 6 Focused Calibration Anchors (3–5 minutes, zero full restart)
 * - Up to 12 locally stored/encrypted snapshots (`MAX_RECHECK_SNAPSHOTS`)
 * - Non-Judgmental Delta Comparison between any two snapshots
 * - Sovereign Clarity Dignity Rule: tightening or holding a boundary is ALWAYS honored
 * - Individual snapshot deletion & full timeline clear
 * - 100% Living Room-Voice Arabic (zero English tokens, zero numeric grades)
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  History,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type {
  AutonomicState,
  BoundaryTier,
  BrakeKey,
  DesireDriver,
  EvolutionRecheckSnapshot,
  SensoryStationId,
} from '../data/types.ts';
import {
  compareEvolutionSnapshots,
  MAX_RECHECK_SNAPSHOTS,
} from '../data/funnelEngine.ts';
import { SENSORY_STATIONS_META } from '../data/stage2Data.ts';
import {
  AUTONOMIC_ROOM_VOICE,
  BOUNDARY_ROOM_VOICE,
  BRAKE_ROOM_VOICE_LABELS,
  DESIRE_DRIVER_ROOM_VOICE,
  getForbiddenDoorTheme,
  toArabicDigits,
} from './themeTokens.ts';

export interface EvolutionRecheckTimelineProps {
  candlelightMode: boolean;
  timeline: readonly EvolutionRecheckSnapshot[];
  allowedMaxStation: 5 | 7;
  defaultAutonomic: AutonomicState;
  defaultBoundary: BoundaryTier;
  defaultTopBrake?: BrakeKey | 'none';
  defaultDesireDriver?: DesireDriver;
  defaultMaxStation?: SensoryStationId | 0;
  gentleArenaFraming?: boolean;
  onSaveSnapshot: (snapshot: EvolutionRecheckSnapshot) => void;
  onDeleteSnapshot: (snapshotId: string) => void;
  onClearTimeline: () => void;
  onBackToArena: () => void;
}

const AUTONOMIC_ANCHOR_OPTIONS: ReadonlyArray<{
  value: AutonomicState;
  label: string;
}> = [
  { value: 'ventral-safe', label: 'هدوء وأمان وتنفس مفتوح' },
  { value: 'sympathetic-guard', label: 'تأهّب وشدّ سريع في الفك أو الحوض' },
  { value: 'dorsal-freeze', label: 'صمت بارد أو خدر وانفصال مؤقت' },
  { value: 'mixed', label: 'تذبذب بين الشدّ والصمت البارد' },
];

const TOP_BRAKE_ANCHOR_OPTIONS: ReadonlyArray<{
  value: BrakeKey | 'none';
  label: string;
}> = [
  { value: 'none', label: 'لا يوجد مكبح ضاغط الآن' },
  { value: 'stop_button_fear', label: 'القلق من فقدان زر التوقف الفوري' },
  { value: 'relational_rush', label: 'الاستعجال أو عدم التدرّج' },
  { value: 'attachment_fawn', label: 'المجاملة الإرضائية خوفاً من الضيق أو الفقد' },
  { value: 'attachment_avoid', label: 'الحذر من الانكشاف العاطفي الزائد' },
  { value: 'somatic_guard', label: 'الشدّ الجسدي السريع في الحوض' },
  { value: 'past_rushed_memory', label: 'أثر تجربة سابقة مستعجلة أو مؤلمة' },
  { value: 'body_shame_spectatoring', label: 'مراقبة الشكل الخارجي والحرج' },
  { value: 'disgust_hygiene', label: 'النفور البارد أو قلق النظافة' },
  { value: 'morning_after_fear', label: 'خشية ضيق ما بعد اللقاء أو الصباح التالي' },
  { value: 'epistemic_myth', label: 'نقاط تشريحية أو طبية ما زالت غامضة' },
  { value: 'social_gaze', label: 'صوت الموروث الاجتماعي ونظرة الناس' },
  { value: 'family_imprint', label: 'بصمات الحرج المبكرة من بيت النشأة' },
];

const SPECTATORING_OPTIONS: ReadonlyArray<{
  value: 'none' | 'occasional' | 'frequent';
  label: string;
}> = [
  { value: 'none', label: 'حاضرة في إحساس جسدي بهدوء' },
  { value: 'occasional', label: 'أراقب نفسي من الخارج أحياناً ثم أعود' },
  { value: 'frequent', label: 'ينشغل ذهني كثيراً بالشكل والحكم الخارجي' },
];

const DESIRE_ANCHOR_OPTIONS: ReadonlyArray<{
  value: DesireDriver;
  label: string;
}> = [
  { value: 'autonomous', label: 'دافع شخصي واضح نابع منّي أنا' },
  { value: 'responsive', label: 'يستجيب تدريجياً حين يتوفر الدفء والأمان' },
  { value: 'fawning_compliance', label: 'أميل للمجاملة لإرضاء الشريك قبل راحتي' },
  { value: 'absent', label: 'لا يوجد دافع شخصي حالياً وهذا مريح لي' },
];

const BOUNDARY_ANCHOR_OPTIONS: ReadonlyArray<{
  value: BoundaryTier;
  label: string;
}> = [
  { value: 'full-stop', label: 'حدّ قاطع بإغلاق هذا المسار حالياً' },
  { value: 'outer-only', label: 'مساحة خارجية مريحة فقط دون عبور' },
  { value: 'conditional', label: 'انفتاح مشروط بالأمان والبطء والتهيئة' },
  { value: 'open', label: 'انفتاح واعٍ بإيقاعي وحدودي الحرة' },
];

function formatArabicDate(ts: number): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(ts));
  } catch {
    return toArabicDigits(new Date(ts).getDate());
  }
}

export const EvolutionRecheckTimeline: React.FC<EvolutionRecheckTimelineProps> = ({
  candlelightMode,
  timeline,
  allowedMaxStation,
  defaultAutonomic,
  defaultBoundary,
  defaultTopBrake,
  defaultDesireDriver,
  defaultMaxStation,
  gentleArenaFraming = false,
  onSaveSnapshot,
  onDeleteSnapshot,
  onClearTimeline,
  onBackToArena,
}) => {
  const t = useMemo(() => getForbiddenDoorTheme(candlelightMode), [candlelightMode]);

  const [mode, setMode] = useState<'form' | 'timeline'>(
    timeline.length > 0 ? 'timeline' : 'form'
  );

  // 6 Anchors State (hydrated from current session vector/context)
  const [autonomicState, setAutonomicState] = useState<AutonomicState>(
    defaultAutonomic === 'unassessed' ? 'ventral-safe' : defaultAutonomic
  );
  const [topActiveBrake, setTopActiveBrake] = useState<BrakeKey | 'none'>(
    defaultTopBrake ?? 'none'
  );
  const [spectatoringLevel, setSpectatoringLevel] = useState<
    'none' | 'occasional' | 'frequent'
  >(defaultTopBrake === 'body_shame_spectatoring' ? 'frequent' : 'occasional');
  const [desireDriver, setDesireDriver] = useState<DesireDriver>(
    defaultDesireDriver && defaultDesireDriver !== 'unsure'
      ? defaultDesireDriver
      : 'responsive'
  );
  const [maxComfortableStation, setMaxComfortableStation] = useState<
    SensoryStationId | 0
  >(
    defaultBoundary === 'full-stop'
      ? 0
      : typeof defaultMaxStation === 'number'
        ? (Math.min(defaultMaxStation, allowedMaxStation) as SensoryStationId | 0)
        : 2
  );
  const [boundaryTier, setBoundaryTier] = useState<BoundaryTier>(
    defaultBoundary === 'untested' ? 'conditional' : defaultBoundary
  );
  const [personalReflection, setPersonalReflection] = useState('');

  // Comparison picker indices (defaults to first vs latest snapshot)
  const [olderId, setOlderId] = useState<string>('');
  const [newerId, setNewerId] = useState<string>('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const visibleStations = useMemo(
    () => SENSORY_STATIONS_META.filter((s) => s.id <= allowedMaxStation),
    [allowedMaxStation]
  );

  const effectiveOlder = useMemo(() => {
    if (timeline.length < 2) return null;
    return timeline.find((s) => s.id === olderId) ?? timeline[0];
  }, [timeline, olderId]);

  const effectiveNewer = useMemo(() => {
    if (timeline.length < 2) return null;
    return (
      timeline.find((s) => s.id === newerId) ?? timeline[timeline.length - 1]
    );
  }, [timeline, newerId]);

  const deltaSummary = useMemo(() => {
    if (!effectiveOlder || !effectiveNewer || effectiveOlder.id === effectiveNewer.id) {
      return null;
    }
    const [first, second] =
      effectiveOlder.recordedAt <= effectiveNewer.recordedAt
        ? [effectiveOlder, effectiveNewer]
        : [effectiveNewer, effectiveOlder];
    return compareEvolutionSnapshots(first, second);
  }, [effectiveOlder, effectiveNewer]);

  const handleRecordSnapshot = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    const snapshot: EvolutionRecheckSnapshot = {
      id: `recheck-${now}-${Math.random().toString(36).slice(2, 7)}`,
      recordedAt: now,
      autonomicState,
      topActiveBrake,
      spectatoringLevel,
      desireDriver,
      maxComfortableStation:
        boundaryTier === 'full-stop'
          ? 0
          : (Math.min(maxComfortableStation, allowedMaxStation) as SensoryStationId | 0),
      boundaryTier,
      personalReflection: personalReflection.trim() || undefined,
    };
    onSaveSnapshot(snapshot);
    setPersonalReflection('');
    setMode('timeline');
  };

  return (
    <section
      dir="rtl"
      className={`w-full min-h-[78vh] ${t.canvas} px-4 sm:px-6 py-7 sm:py-10`}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Utility Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBackToArena}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 ${t.secondaryBtn}`}
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>
              {gentleArenaFraming
                ? 'العودة إلى مساحة التدريب الفردي الآمنة'
                : 'العودة إلى حلبة الجنون'}
            </span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('form')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${
                mode === 'form' ? t.primaryBtn : t.secondaryBtn
              }`}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>لقطة معايرة جديدة</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('timeline')}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${
                mode === 'timeline' ? t.primaryBtn : t.secondaryBtn
              }`}
            >
              <History className="w-4 h-4" aria-hidden="true" />
              <span>
                الخط الزمني ({toArabicDigits(timeline.length)} /{' '}
                {toArabicDigits(MAX_RECHECK_SNAPSHOTS)})
              </span>
            </button>
          </div>
        </div>

        {/* Clean Unboxed Header */}
        <header className="space-y-2 border-b pb-5 border-current/10">
          <p className={`text-xs sm:text-sm font-medium ${t.accentText}`}>
            إعادة المعايرة الزمنية · جولة ٥ دقائق · ٦ مراسٍ مركّزة بلا أحكام
          </p>
          <h1 className={`font-display-ar text-2xl sm:text-3xl font-bold ${t.inkPrimary}`}>
            كيف تغيّر إحساسكِ وحدودكِ مع مرور الوقت؟
          </h1>
          <p className={`text-sm sm:text-base leading-relaxed ${t.inkSecondary}`}>
            المشاعر والحدود كائن حيّ يتجدّد؛ ثبات حدّكِ أو تضييقه لاحقاً هو وضوح قرار وسيادة متجددة لا تراجعاً أبداً.
          </p>
        </header>

        {/* View A: 6-Anchor Calibration Form */}
        {mode === 'form' ? (
          <form onSubmit={handleRecordSnapshot} className="space-y-5">
            {/* Anchor 1: Autonomic State */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-3`}>
              <p className={`text-sm font-bold ${t.inkPrimary}`}>
                ١. حالة جهازكِ العصبي الحالية عند الاقتراب
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AUTONOMIC_ANCHOR_OPTIONS.map((opt) => {
                  const active = autonomicState === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setAutonomicState(opt.value)}
                      className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-right text-sm font-medium ${
                        active ? t.activeCard : t.inactiveCard
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </article>

            {/* Anchor 2: Top Active Brake */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-3`}>
              <p className={`text-sm font-bold ${t.inkPrimary}`}>
                ٢. أبرز مكبح تشعرين بوجوده الآن
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {TOP_BRAKE_ANCHOR_OPTIONS.map((opt) => {
                  const active = topActiveBrake === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTopActiveBrake(opt.value)}
                      className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-right text-xs sm:text-sm font-medium ${
                        active ? t.activeCard : t.inactiveCard
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </article>

            {/* Anchor 3: Spectatoring & Shame */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-3`}>
              <p className={`text-sm font-bold ${t.inkPrimary}`}>
                ٣. حضوركِ في الجسد مقابل مراقبة الشكل من الخارج
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {SPECTATORING_OPTIONS.map((opt) => {
                  const active = spectatoringLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSpectatoringLevel(opt.value)}
                      className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-right text-xs sm:text-sm font-medium ${
                        active ? t.activeCard : t.inactiveCard
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </article>

            {/* Anchor 4: Desire Driver */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-3`}>
              <p className={`text-sm font-bold ${t.inkPrimary}`}>
                ٤. أصالة الدافع الشخصي الآن
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DESIRE_ANCHOR_OPTIONS.map((opt) => {
                  const active = desireDriver === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setDesireDriver(opt.value)}
                      className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-right text-sm font-medium ${
                        active ? t.activeCard : t.inactiveCard
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </article>

            {/* Anchor 5: Max Comfortable Sensory Station */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-3`}>
              <p className={`text-sm font-bold ${t.inkPrimary}`}>
                ٥. أعلى محطة تشعرين نحوها بالراحة الآن
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={maxComfortableStation === 0}
                  onClick={() => setMaxComfortableStation(0)}
                  className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-right text-xs sm:text-sm font-medium ${
                    maxComfortableStation === 0 ? t.activeCard : t.inactiveCard
                  }`}
                >
                  لا توجد محطة حسية أرغب بها حالياً
                </button>
                {visibleStations.map((st) => {
                  const active = maxComfortableStation === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setMaxComfortableStation(st.id)}
                      className={`min-h-[46px] px-4 py-2.5 rounded-xl border text-right text-xs sm:text-sm font-medium ${
                        active ? t.activeCard : t.inactiveCard
                      }`}
                    >
                      {toArabicDigits(st.id)}. {st.title}
                    </button>
                  );
                })}
              </div>
            </article>

            {/* Anchor 6: Current Boundary Tier */}
            <article className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 space-y-3`}>
              <p className={`text-sm font-bold ${t.inkPrimary}`}>
                ٦. نطاق حدودكِ الراهن اليوم
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BOUNDARY_ANCHOR_OPTIONS.map((opt) => {
                  const active = boundaryTier === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setBoundaryTier(opt.value)}
                      className={`min-h-[48px] px-4 py-2.5 rounded-xl border text-right text-sm font-medium ${
                        active ? t.activeCard : t.inactiveCard
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <label className="block pt-2 space-y-1.5">
                <span className={`text-xs ${t.inkMuted}`}>
                  ملاحظة شخصية قصيرة لهذه اللحظة (اختياري تماماً):
                </span>
                <input
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={personalReflection}
                  onChange={(e) => setPersonalReflection(e.target.value)}
                  placeholder="مثال: أشعر بهدوء أكبر بعد وضوح حدودي…"
                  className={`w-full min-h-[46px] px-4 rounded-xl text-sm ${t.inputField}`}
                />
              </label>
            </article>

            <button
              type="submit"
              className={`w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 ${t.primaryBtn}`}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>حفظ لقطة المعايرة في خطكِ الزمني</span>
            </button>
          </form>
        ) : (
          /* View B: Non-Judgmental Evolution Timeline & Delta View */
          <div className="space-y-6">
            {timeline.length === 0 ? (
              <div className={`rounded-2xl border ${t.border} ${t.surface} p-6 text-center space-y-4`}>
                <p className={`text-sm sm:text-base ${t.inkSecondary}`}>
                  لا توجد لقطات معايرة محفوظة بعد. سجّلي لقطتكِ الأولى الآن لمقارنتها بهدوء بعد أسابيع.
                </p>
                <button
                  type="button"
                  onClick={() => setMode('form')}
                  className={`min-h-[48px] px-6 py-2.5 rounded-xl text-sm font-semibold ${t.primaryBtn}`}
                >
                  تسجيل اللقطة الأولى (٥ دقائق)
                </button>
              </div>
            ) : (
              <>
                {/* Non-Judgmental Delta Comparison Card (when >= 2 snapshots exist) */}
                {timeline.length >= 2 && deltaSummary && effectiveOlder && effectiveNewer && (
                  <article
                    className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-6 space-y-4`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className={`inline-flex items-center gap-2 text-xs sm:text-sm font-semibold ${t.accentText}`}>
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        <span>قراءة التحوّل غير الحكمي بين لقطتين</span>
                      </div>
                      <span className={`text-xs ${t.inkMuted}`}>
                        الفارق الزمني: {toArabicDigits(deltaSummary.daysElapsed)} يوماً
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="space-y-1">
                        <span className={`text-xs ${t.inkMuted}`}>اللقطة الأقدم</span>
                        <select
                          value={effectiveOlder.id}
                          onChange={(e) => setOlderId(e.target.value)}
                          className={`w-full min-h-[44px] px-3 rounded-xl text-xs sm:text-sm ${t.inputField}`}
                        >
                          {timeline.map((s, idx) => (
                            <option key={s.id} value={s.id}>
                              لقطة {toArabicDigits(idx + 1)} · {formatArabicDate(s.recordedAt)}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="space-y-1">
                        <span className={`text-xs ${t.inkMuted}`}>اللقطة الأحدث</span>
                        <select
                          value={effectiveNewer.id}
                          onChange={(e) => setNewerId(e.target.value)}
                          className={`w-full min-h-[44px] px-3 rounded-xl text-xs sm:text-sm ${t.inputField}`}
                        >
                          {timeline.map((s, idx) => (
                            <option key={s.id} value={s.id}>
                              لقطة {toArabicDigits(idx + 1)} · {formatArabicDate(s.recordedAt)}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-1`}>
                        <p className={`text-xs font-semibold ${t.accentText}`}>الحدود والسيادة</p>
                        <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>
                          {deltaSummary.boundaryShiftNote}
                        </p>
                      </div>
                      <div className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-1`}>
                        <p className={`text-xs font-semibold ${t.accentText}`}>استجابة الجهاز العصبي</p>
                        <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>
                          {deltaSummary.autonomicShiftNote}
                        </p>
                      </div>
                      <div className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-1`}>
                        <p className={`text-xs font-semibold ${t.accentText}`}>المكابح النشطة</p>
                        <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>
                          {deltaSummary.brakeShiftNote}
                        </p>
                      </div>
                      <div className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-1`}>
                        <p className={`text-xs font-semibold ${t.accentText}`}>الطيف الحسي</p>
                        <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>
                          {deltaSummary.sensoryShiftNote}
                        </p>
                      </div>
                    </div>
                  </article>
                )}

                {/* Individual Saved Snapshots List */}
                <div className="space-y-3">
                  {[...timeline].reverse().map((snap, revIdx) => {
                    const snapNum = timeline.length - revIdx;
                    return (
                      <article
                        key={snap.id}
                        className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-2.5`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className={`inline-flex items-center gap-2 text-xs font-semibold ${t.accentText}`}>
                            <Calendar className="w-4 h-4" aria-hidden="true" />
                            <span>
                              لقطة {toArabicDigits(snapNum)} · {formatArabicDate(snap.recordedAt)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            aria-label={`حذف لقطة ${toArabicDigits(snapNum)}`}
                            className={`min-h-[40px] px-2.5 rounded-lg text-xs inline-flex items-center gap-1 ${t.inkMuted} hover:underline`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>حذف</span>
                          </button>
                        </div>

                        <p className={`text-sm font-bold ${t.inkPrimary}`}>
                          {BOUNDARY_ROOM_VOICE[snap.boundaryTier].label}
                        </p>
                        <p className={`text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>
                          الأعصاب: {AUTONOMIC_ROOM_VOICE[snap.autonomicState].label} · الدافع:{' '}
                          {DESIRE_DRIVER_ROOM_VOICE[snap.desireDriver]}
                        </p>
                        <p className={`text-xs ${t.inkMuted}`}>
                          المكبح الأبرز:{' '}
                          {snap.topActiveBrake === 'none'
                            ? 'لا يوجد مكبح ضاغط'
                            : BRAKE_ROOM_VOICE_LABELS[snap.topActiveBrake].title}
                        </p>
                        {snap.personalReflection && (
                          <p className={`text-xs sm:text-sm italic pt-1 ${t.accentText}`}>
                            «{snap.personalReflection}»
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>

                {/* Clear Full Timeline (2-Step Safe Confirmation) */}
                <div className="pt-2">
                  {!confirmClearAll ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium ${t.warningText}`}
                    >
                      مسح سجل اللقطات الزمنية بالكامل
                    </button>
                  ) : (
                    <div
                      className={`rounded-xl border ${t.warningBorder} ${t.warningSurface} p-4 flex flex-wrap items-center justify-between gap-3`}
                    >
                      <p className={`text-xs sm:text-sm ${t.warningText}`}>
                        هل تريدين مسح جميع لقطات المعايرة الزمنية من هذا الجهاز؟
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClearTimeline();
                            setConfirmClearAll(false);
                          }}
                          className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#9F1239] text-white"
                        >
                          تأكيد المسح
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearAll(false)}
                          className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-medium ${t.secondaryBtn}`}
                        >
                          إلغاء
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
