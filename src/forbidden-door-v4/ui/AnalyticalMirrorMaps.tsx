/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 4: Living Room-Voice Analytical Mirror Maps (Stage 1 Map & Stage 2 Map)
 *
 * Strictly enforces:
 * - Zero numeric grading (no %, no 7/10, no scores)
 * - Zero English tokens & zero cold clinical jargon
 * - Zero pill badge clutter, zero thick left accent stripes
 * - Dignified reflection of boundaries, safety overrides, 8 independent states, & sensory scope
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Compass,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type {
  BrakeKey,
  DifferentialDiagnosisResult,
  HydratedArenaContext,
  SilentSignalVector,
} from '../data/types.ts';
import {
  DISTINCT_STATES_META,
  SENSORY_STATIONS_META,
} from '../data/stage2Data.ts';
import {
  AUTONOMIC_ROOM_VOICE,
  BOUNDARY_ROOM_VOICE,
  BRAKE_ROOM_VOICE_LABELS,
  DESIRE_DRIVER_ROOM_VOICE,
  DISTINCT_STATE_LEVEL_LABELS,
  getForbiddenDoorTheme,
  SENSORY_RATING_LABELS,
  SPLIT_ROOM_VOICE,
  STAGE3_UNIT_SHORT_NAMES,
  toArabicDigits,
} from './themeTokens.ts';

// ── 1. Stage 1 Analytical Mirror Map ─────────────────────────────────────────

export interface Stage1AnalyticalMapProps {
  candlelightMode: boolean;
  vector: SilentSignalVector;
  diagnosis: DifferentialDiagnosisResult;
  onContinueToStage2: () => void;
  onReviewStage1: () => void;
}

const BRAKE_DISPLAY_PRIORITY: Record<BrakeKey, number> = {
  stop_button_fear: 1,
  relational_rush: 2,
  attachment_fawn: 3,
  attachment_avoid: 4,
  somatic_guard: 5,
  past_rushed_memory: 6,
  morning_after_fear: 7,
  body_shame_spectatoring: 8,
  disgust_hygiene: 9,
  epistemic_myth: 10,
  social_gaze: 11,
  family_imprint: 12,
};

export const Stage1AnalyticalMap: React.FC<Stage1AnalyticalMapProps> = ({
  candlelightMode,
  vector,
  diagnosis,
  onContinueToStage2,
  onReviewStage1,
}) => {
  const t = useMemo(() => getForbiddenDoorTheme(candlelightMode), [candlelightMode]);
  const [showAllBrakes, setShowAllBrakes] = useState(false);
  const autonomic = AUTONOMIC_ROOM_VOICE[vector.autonomic_state];
  const prioritizedBrakes = useMemo(
    () =>
      [...vector.active_brakes].sort(
        (a, b) => (BRAKE_DISPLAY_PRIORITY[a] ?? 99) - (BRAKE_DISPLAY_PRIORITY[b] ?? 99)
      ),
    [vector.active_brakes]
  );
  const visibleBrakes = showAllBrakes
    ? prioritizedBrakes
    : prioritizedBrakes.slice(0, 4);
  const hiddenBrakesCount = Math.max(0, prioritizedBrakes.length - 4);

  const km = vector.knowledge_matrix;
  const needsMedicalClarityCount =
    km.mythBelievedIds.length + km.unsureIds.length;

  return (
    <section
      dir="rtl"
      className={`w-full min-h-[76vh] ${t.canvas} px-4 sm:px-6 py-8 sm:py-12`}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="space-y-2.5 border-b pb-5 border-current/10">
          <p className={`text-xs sm:text-sm font-medium ${t.accentText}`}>
            مرآة المرحلة الأولى · قراءة هادئة لخلفيتكِ ومكابحكِ
          </p>
          <h1 className={`font-display-ar text-2xl sm:text-3xl font-bold leading-snug ${t.inkPrimary}`}>
            ما الذي اتّضح من إجاباتكِ حتى الآن؟
          </h1>
          <p className={`text-sm sm:text-base leading-relaxed ${t.inkSecondary}`}>
            هذه ليست نتيجة ولا تقييماً، بل مرآة صافية تساعدكِ على رؤية الخيوط التي تضغط على المكبح في داخلكِ قبل الانتقال لاستكشاف مشاعركِ وحدودكِ في المرحلة الثانية.
          </p>
        </header>

        {/* Priority-0 Safety Guidance Notice (if triggered) */}
        {diagnosis.safetyGuidanceNote && (
          <div
            className={`rounded-2xl border ${t.warningBorder} ${t.warningSurface} p-5 space-y-2`}
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className={`w-5 h-5 shrink-0 ${t.warningText}`} aria-hidden="true" />
              <h2 className={`text-sm sm:text-base font-bold ${t.warningText}`}>
                توجيه حماية ورعاية خاصة لكِ
              </h2>
            </div>
            <p className={`text-sm leading-relaxed ${t.warningText}`}>
              {diagnosis.safetyGuidanceNote}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Autonomic Nervous System Reading */}
          <article className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-6 space-y-2.5`}>
            <p className={`text-xs font-semibold ${t.accentText}`}>
              لغة جسدكِ وجهازكِ العصبي
            </p>
            <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
              {autonomic.label}
            </h2>
            <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
              {autonomic.description}
            </p>
          </article>

          {/* Epistemic Discovery Preview (No grades, no %) */}
          <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 sm:p-6 space-y-2.5`}>
            <p className={`text-xs font-semibold ${t.accentText}`}>
              صورة المعلومات الطبية والتشريحية
            </p>
            <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
              {needsMedicalClarityCount > 0
                ? 'هناك نقاط طبية ستُجلى لكِ بوضوح في المرحلة الثالثة'
                : 'أساسكِ المعرفي هادئ ومتماسك'}
            </h2>
            <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
              {needsMedicalClarityCount > 0
                ? `رصدنا ${toArabicDigits(needsMedicalClarityCount)} نقطة بين خرافات شائعة أو تفاصيل غير مؤكدة؛ ستُفتح وحداتها المخصّصة تلقائياً في المرحلة الثالثة بلغة علمية بسيطة.`
                : 'لم تظهر خرافات ضاغطة في مصفوفة المعرفة؛ وستظل الوحدات الخمس متاحة لكِ بالكامل لتعميق الاطمئنان.'}
            </p>
          </article>
        </div>

        {/* Active Brakes List */}
        <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 sm:p-6 space-y-4`}>
          <div className="space-y-1">
            <p className={`text-xs font-semibold ${t.accentText}`}>
              أبرز المكابح التي ظهرت في المرحلة الأولى
            </p>
            <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
              {prioritizedBrakes.length > 0
                ? 'هذه النقاط ليست عيباً فيكِ، بل إشارات حماية يرسلها عقلكِ وجسدكِ'
                : 'مكابحكِ الظاهرة منخفضة وهادئة'}
            </h2>
          </div>

          {prioritizedBrakes.length > 0 ? (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {visibleBrakes.map((brakeKey) => {
                  const info = BRAKE_ROOM_VOICE_LABELS[brakeKey];
                  return (
                    <div
                      key={brakeKey}
                      className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-1.5`}
                    >
                      <h3 className={`text-sm font-bold ${t.inkPrimary}`}>
                        {info.title}
                      </h3>
                      <p className={`text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>
                        {info.meaning}
                      </p>
                    </div>
                  );
                })}
              </div>

              {hiddenBrakesCount > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllBrakes((prev) => !prev)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 ${t.secondaryBtn}`}
                >
                  {showAllBrakes ? (
                    <>
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      <span>إخفاء المكابح الإضافية</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      <span>
                        عرض باقي المكابح المرصودة ({toArabicDigits(hiddenBrakesCount)})
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          ) : (
            <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
              لم تُسجَّل مكابح ثقيلة من الموروث أو التوتر العلائقي؛ ما يجعل المرحلة الثانية مساحة صافية لقراءة مشاعركِ وحدودكِ الحقيقية.
            </p>
          )}
        </article>

        {/* Inner Splits if Detected */}
        {vector.detected_splits.length > 0 && (
          <article className={`rounded-2xl border ${t.border} ${t.surfaceSoft} p-5 space-y-3`}>
            <h2 className={`text-sm font-bold ${t.accentText}`}>
              تباينات داخلية طبيعية لاحظناها في إجاباتكِ
            </h2>
            <ul className={`space-y-2 text-sm leading-relaxed ${t.inkSecondary}`}>
              {vector.detected_splits.map((splitKey) => (
                <li key={splitKey} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                      candlelightMode ? 'bg-[#F2C6B2]' : 'bg-[#9E194D]'
                    }`}
                  />
                  <span>{SPLIT_ROOM_VOICE[splitKey]}</span>
                </li>
              ))}
            </ul>
          </article>
        )}

        {/* Navigation CTAs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onReviewStage1}
            className={`min-h-[48px] px-5 py-3 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 ${t.secondaryBtn}`}
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>مراجعة إجابات المرحلة الأولى</span>
          </button>

          <button
            type="button"
            onClick={onContinueToStage2}
            className={`min-h-[50px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 ${t.primaryBtn}`}
          >
            <span>الانتقال إلى المرحلة الثانية · استكشاف الداخل</span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};

// ── 2. Stage 2 Complete Differential Mirror Map ──────────────────────────────

export interface Stage2AnalyticalMapProps {
  candlelightMode: boolean;
  vector: SilentSignalVector;
  diagnosis: DifferentialDiagnosisResult;
  hydratedContext: HydratedArenaContext;
  onContinueToStage3: () => void;
  onReviewStage2: () => void;
}

export const Stage2AnalyticalMap: React.FC<Stage2AnalyticalMapProps> = ({
  candlelightMode,
  vector,
  diagnosis,
  hydratedContext,
  onContinueToStage3,
  onReviewStage2,
}) => {
  const t = useMemo(() => getForbiddenDoorTheme(candlelightMode), [candlelightMode]);
  const boundaryInfo = BOUNDARY_ROOM_VOICE[vector.boundary_tier];
  const desireInfo = DESIRE_DRIVER_ROOM_VOICE[vector.desire_driver];

  const ratedStations = useMemo(() => {
    if (vector.boundary_tier === 'full-stop') return [];
    return SENSORY_STATIONS_META.filter(
      (s) =>
        s.id <= hydratedContext.allowedMaxStation &&
        Boolean(hydratedContext.sensoryRatings[s.id])
    );
  }, [vector.boundary_tier, hydratedContext]);

  const combinedPreferences = useMemo(
    () => [
      ...hydratedContext.preferredAtmosphereChips,
      ...hydratedContext.preferredPaceChips,
      ...hydratedContext.preferredVerbalToneChips,
    ],
    [hydratedContext]
  );

  return (
    <section
      dir="rtl"
      className={`w-full min-h-[76vh] ${t.canvas} px-4 sm:px-6 py-8 sm:py-12`}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Primary Differential Mirror Hero Card */}
        <header className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-6 sm:p-8 space-y-4`}>
          <div className={`inline-flex items-center gap-2 text-xs sm:text-sm font-semibold ${t.accentText}`}>
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>خريطتكِ التحليلية الكاملة · حصاد المرحلتين</span>
          </div>

          <h1 className={`font-display-ar text-2xl sm:text-3xl font-bold leading-snug ${t.inkPrimary}`}>
            {diagnosis.mirrorHeadline}
          </h1>

          <p className={`text-base leading-relaxed ${t.inkSecondary}`}>
            {diagnosis.mirrorSummary}
          </p>

          {diagnosis.safetyGuidanceNote && (
            <div
              className={`rounded-xl border ${t.warningBorder} ${t.warningSurface} p-4 text-sm leading-relaxed ${t.warningText}`}
            >
              {diagnosis.safetyGuidanceNote}
            </div>
          )}
        </header>

        {/* Boundary Sovereignty & Desire Authenticity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 sm:p-6 space-y-2.5`}>
            <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${t.accentText}`}>
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>نطاق حدودكِ الراهن</span>
            </div>
            <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
              {boundaryInfo.label}
            </h2>
            <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
              {boundaryInfo.description}
            </p>
          </article>

          <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 sm:p-6 space-y-2.5`}>
            <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${t.accentText}`}>
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>أصالة الدافع الشخصي</span>
            </div>
            <p className={`text-[15px] leading-relaxed font-medium ${t.inkPrimary}`}>
              {desireInfo}
            </p>
          </article>
        </div>

        {/* 8 Independent States Separation Board */}
        <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 sm:p-6 space-y-4`}>
          <div className="space-y-1">
            <p className={`text-xs font-semibold ${t.accentText}`}>
              فصل الحالات الثماني المستقلة
            </p>
            <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
              كل حالة هنا قائمة بذاتها… لا يعني وجود واحدة منها وجود الأخرى
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DISTINCT_STATES_META.map((st) => {
              const level = vector.distinct_states[st.key];
              return (
                <div
                  key={st.key}
                  className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-3.5 space-y-1`}
                >
                  <p className={`text-sm font-bold ${t.inkPrimary}`}>{st.label}</p>
                  <p className={`text-xs font-semibold ${t.accentText}`}>
                    {DISTINCT_STATE_LEVEL_LABELS[level]}
                  </p>
                  <p className={`text-[11px] leading-relaxed ${t.inkMuted}`}>
                    {st.clarifier}
                  </p>
                </div>
              );
            })}
          </div>
        </article>

        {/* Sensory Continuum Snapshot (when not Full-Stop and rated) */}
        {ratedStations.length > 0 && (
          <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 sm:p-6 space-y-4`}>
            <div className="space-y-1">
              <p className={`text-xs font-semibold ${t.accentText}`}>
                بصمتكِ على الطيف الحسي{' '}
                {diagnosis.scopedToOuterOnly ? '· المساحة الخارجية فقط (١–٥)' : ''}
              </p>
              <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
                المحطات التي حدّدتِ موقفكِ منها
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ratedStations.map((st) => {
                const rating = hydratedContext.sensoryRatings[st.id];
                return (
                  <div
                    key={st.id}
                    className={`rounded-xl border ${t.border} ${t.surfaceSoft} px-4 py-3 flex items-center justify-between gap-3`}
                  >
                    <span className={`text-sm font-medium ${t.inkPrimary}`}>
                      {toArabicDigits(st.id)}. {st.title}
                    </span>
                    <span className={`text-xs font-semibold shrink-0 ${t.accentText}`}>
                      {rating ? SENSORY_RATING_LABELS[rating] : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>
        )}

        {/* Hydrated Preferences & Stage 3 Spotlight Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {combinedPreferences.length > 0 && (
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-3`}>
              <h2 className={`text-sm font-bold ${t.accentText}`}>
                تفضيلات الأجواء والإيقاع المحفوظة لكِ
              </h2>
              <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                {combinedPreferences.join(' · ')}
              </p>
            </article>
          )}

          <article
            className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-3 ${
              combinedPreferences.length === 0 ? 'md:col-span-2' : ''
            }`}
          >
            <div className="flex items-center gap-2">
              <BookOpen className={`w-4 h-4 ${t.accentText}`} aria-hidden="true" />
              <h2 className={`text-sm font-bold ${t.accentText}`}>
                الوحدات المميّزة لكِ في المرحلة الثالثة
              </h2>
            </div>
            <ul className={`space-y-1.5 text-sm leading-relaxed ${t.inkSecondary}`}>
              {diagnosis.stage3SpotlightUnits.map((unitId) => (
                <li key={unitId}>{STAGE3_UNIT_SHORT_NAMES[unitId]}</li>
              ))}
            </ul>
          </article>
        </div>

        {/* Navigation CTAs */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onReviewStage2}
            className={`min-h-[48px] px-5 py-3 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 ${t.secondaryBtn}`}
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>مراجعة إجابات المرحلة الثانية</span>
          </button>

          <button
            type="button"
            onClick={onContinueToStage3}
            className={`min-h-[50px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 ${t.primaryBtn}`}
          >
            <span>الانتقال إلى المرحلة الثالثة · المعرفة الصافية</span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
