/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 4: Stage 1 & Stage 2 One-Beat-Per-Screen Adaptive Funnel Flow
 *
 * Guarantees:
 * - Preserves all 14 axes (7 in Stage 1 + 7 in Stage 2)
 * - Live deterministic OPEN_DEEP / CLOSE_CLEAN / SKIP_RULE via funnelEngine
 * - Cross-Axis Boundary Short-Circuit (Full-Stop & Outer-Only Stations 1-5 cap)
 * - Heavy-Axis Micro-Breathers for somatic regulation
 * - All 6 QuestionKinds natively supported with >= 44px touch targets
 * - Zero English, zero clinical jargon, zero pill badge clutter, zero numeric grading
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  SkipForward,
  Wind,
} from 'lucide-react';
import type {
  AxisDefinition,
  DistinctStateKey,
  DistinctStateLevel,
  FunnelQuestion,
  HeritageChoice,
  KnowledgeChoice,
  QuestionAnswer,
  SensoryStationId,
  SensoryStationRating,
} from '../data/types.ts';
import { resolveVisibleStageQuestions } from '../data/funnelEngine.ts';
import { STAGE1_AXES } from '../data/stage1Data.ts';
import {
  ALL_V4_STAGE_QUESTIONS,
  DISTINCT_STATES_META,
  SENSORY_STATIONS_META,
  STAGE2_AXES,
} from '../data/stage2Data.ts';
import {
  getForbiddenDoorTheme,
  toArabicDigits,
  usePrefersReducedMotion,
} from './themeTokens.ts';

export interface StageFunnelFlowProps {
  stage: 1 | 2;
  candlelightMode: boolean;
  reducedMotion?: boolean;
  answers: Record<string, QuestionAnswer>;
  onSaveAnswer: (answer: QuestionAnswer) => void;
  onCompleteStage: () => void;
  onBackFromStageStart?: () => void;
  onScrollTop?: () => void;
}

const HERITAGE_CHOICES: ReadonlyArray<{ value: HeritageChoice; label: string }> = [
  { value: 'agree', label: 'أوافق عليه' },
  { value: 'unsure', label: 'مترددة حوله' },
  { value: 'reject', label: 'أرفضه تماماً' },
  { value: 'never-heard', label: 'لم أسمع به' },
];

const KNOWLEDGE_CHOICES: ReadonlyArray<{ value: KnowledgeChoice; label: string }> = [
  { value: 'fact', label: 'حقيقة علمية' },
  { value: 'myth', label: 'خرافة شائعة' },
  { value: 'dont-know', label: 'لا أعرف' },
];

const SENSORY_CHOICES: ReadonlyArray<{ value: SensoryStationRating; label: string }> = [
  { value: 'comfortable', label: 'مريح لي' },
  { value: 'curious', label: 'يثير فضولي' },
  { value: 'conditional', label: 'بشروط' },
  { value: 'not-for-me', label: 'ليس لي' },
  { value: 'untested', label: 'لم أجرّبه' },
];

const STATE_LEVEL_CHOICES: ReadonlyArray<{ value: DistinctStateLevel; label: string }> = [
  { value: 'present', label: 'حاضر' },
  { value: 'conditional', label: 'بشروط' },
  { value: 'absent', label: 'غير موجود' },
  { value: 'unsure', label: 'غير متأكدة' },
];

function hasMeaningfulAnswer(
  q: FunnelQuestion,
  ans: QuestionAnswer | undefined
): boolean {
  if (!ans || ans.skipped) return false;
  switch (q.kind) {
    case 'single-choice':
      return Boolean(ans.selectedId);
    case 'multi-choice':
      return Boolean(ans.selectedIds && ans.selectedIds.length > 0);
    case 'heritage-matrix':
      return Boolean(
        ans.heritageValues && Object.keys(ans.heritageValues).length > 0
      );
    case 'knowledge-matrix':
      return Boolean(
        ans.knowledgeValues && Object.keys(ans.knowledgeValues).length > 0
      );
    case 'sensory-continuum':
      return Boolean(
        ans.sensoryValues && Object.keys(ans.sensoryValues).length > 0
      );
    case 'state-separator':
      return Boolean(ans.stateValues && Object.keys(ans.stateValues).length > 0);
  }
}

export const StageFunnelFlow: React.FC<StageFunnelFlowProps> = ({
  stage,
  candlelightMode,
  reducedMotion,
  answers,
  onSaveAnswer,
  onCompleteStage,
  onBackFromStageStart,
  onScrollTop,
}) => {
  const t = useMemo(() => getForbiddenDoorTheme(candlelightMode), [candlelightMode]);
  const isReducedMotion = usePrefersReducedMotion(reducedMotion);
  const axes: readonly AxisDefinition[] = stage === 1 ? STAGE1_AXES : STAGE2_AXES;

  const visibleItems = useMemo(
    () => resolveVisibleStageQuestions(stage, ALL_V4_STAGE_QUESTIONS, answers),
    [stage, answers]
  );

  // Track active question by ID so adaptive insertions never cause jumps
  const [activeQuestionId, setActiveQuestionId] = useState<string>(() => {
    const firstUnanswered = visibleItems.find((item) => !answers[item.question.id]);
    return (firstUnanswered ?? visibleItems[0])?.question.id ?? '';
  });

  const [gentleHint, setGentleHint] = useState<string | null>(null);
  const [breatherAxis, setBreatherAxis] = useState<AxisDefinition | null>(null);
  const [pendingNextTarget, setPendingNextTarget] = useState<'complete' | string | null>(null);

  const currentIndex = useMemo(() => {
    const idx = visibleItems.findIndex((v) => v.question.id === activeQuestionId);
    return idx >= 0 ? idx : 0;
  }, [visibleItems, activeQuestionId]);

  const currentResolved = visibleItems[currentIndex];
  const currentQuestion = currentResolved?.question;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;

  const currentAxis = useMemo(
    () => axes.find((a) => a.id === currentQuestion?.axisId) ?? axes[0],
    [axes, currentQuestion]
  );

  // Axis completion status for the clean desktop 7-axis editorial rail
  const axisStatusMap = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    for (const a of axes) map.set(a.id, { total: 0, done: 0 });
    for (const item of visibleItems) {
      const entry = map.get(item.question.axisId);
      if (!entry) continue;
      entry.total += 1;
      if (answers[item.question.id]) entry.done += 1;
    }
    return map;
  }, [axes, visibleItems, answers]);

  if (!currentQuestion) {
    return (
      <section dir="rtl" className={`w-full min-h-[60vh] ${t.canvas} px-4 py-12`}>
        <div className="max-w-xl mx-auto text-center space-y-4">
          <p className={`text-base ${t.inkPrimary}`}>
            اكتملت محطات هذه المرحلة بالكامل.
          </p>
          <button
            type="button"
            onClick={onCompleteStage}
            className={`min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold ${t.primaryBtn}`}
          >
            عرض خريطتكِ التحليلية
          </button>
        </div>
      </section>
    );
  }

  // ── Heavy-Axis Micro-Breather Screen ───────────────────────────────────────
  if (breatherAxis) {
    const resumeAfterBreather = () => {
      const target = pendingNextTarget;
      setBreatherAxis(null);
      setPendingNextTarget(null);
      onScrollTop?.();
      if (target === 'complete') {
        onCompleteStage();
      } else if (target) {
        setActiveQuestionId(target);
      }
    };

    return (
      <section
        dir="rtl"
        className={`w-full min-h-[75vh] ${t.canvas} px-4 sm:px-6 py-12 flex items-center justify-center`}
      >
        <div
          className={`w-full max-w-xl rounded-2xl border ${t.borderStrong} ${t.surface} p-6 sm:p-8 space-y-6 text-right`}
        >
          <div className={`inline-flex items-center gap-2 text-xs font-semibold ${t.accentText}`}>
            <Wind className="w-4 h-4" aria-hidden="true" />
            <span>استراحة هادئة لثوانٍ · بعد محور {breatherAxis.shortTitle}</span>
          </div>

          <h2 className={`font-display-ar text-2xl font-bold leading-snug ${t.inkPrimary}`}>
            أرخي كتفيكِ وفكّكِ السفلي الآن… لستِ في سباق
          </h2>

          <p className={`text-[15px] leading-relaxed ${t.inkSecondary}`}>
            خذي شهيقاً لطيفاً لأربع ثوانٍ، ثم زفيراً أبطأ لستّ ثوانٍ. كل ما مررتِ به حتى هذه اللحظة يبقى ملككِ وحدكِ، ويمكنكِ المتابعة أو التوقف متى شئتِ.
          </p>

          <button
            type="button"
            onClick={resumeAfterBreather}
            className={`w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 ${t.primaryBtn}`}
          >
            <span>متابعة متى كنتِ مستعدة</span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    );
  }

  // ── Advance & Navigation Helpers ───────────────────────────────────────────

  const advanceToNext = (updatedAnswers: Record<string, QuestionAnswer>) => {
    setGentleHint(null);
    const refreshedVisible = resolveVisibleStageQuestions(
      stage,
      ALL_V4_STAGE_QUESTIONS,
      updatedAnswers
    );
    const refreshedIdx = refreshedVisible.findIndex(
      (v) => v.question.id === currentQuestion.id
    );
    const nextItem =
      refreshedIdx >= 0 ? refreshedVisible[refreshedIdx + 1] : undefined;

    const leavingAxis =
      !nextItem || nextItem.question.axisId !== currentQuestion.axisId;

    if (leavingAxis && currentAxis?.heavyAxisBreatherAfter) {
      setBreatherAxis(currentAxis);
      setPendingNextTarget(nextItem ? nextItem.question.id : 'complete');
      onScrollTop?.();
      return;
    }

    if (nextItem) {
      setActiveQuestionId(nextItem.question.id);
      onScrollTop?.();
    } else {
      onCompleteStage();
    }
  };

  const handleNextClick = () => {
    if (!hasMeaningfulAnswer(currentQuestion, currentAnswer)) {
      setGentleHint(
        'يمكنكِ اختيار الإجابة الأقرب لكِ الآن، أو الضغط على «تخطي بهدوء» للمرور دون أي أثر.'
      );
      return;
    }
    advanceToNext(answers);
  };

  const handleSkipClick = () => {
    const skippedAnswer: QuestionAnswer = {
      questionId: currentQuestion.id,
      skipped: true,
      answeredAt: Date.now(),
    };
    const nextAnswers = { ...answers, [currentQuestion.id]: skippedAnswer };
    onSaveAnswer(skippedAnswer);
    advanceToNext(nextAnswers);
  };

  const handlePrevClick = () => {
    setGentleHint(null);
    if (currentIndex > 0) {
      setActiveQuestionId(visibleItems[currentIndex - 1].question.id);
      onScrollTop?.();
    } else if (onBackFromStageStart) {
      onBackFromStageStart();
    }
  };

  // ── Answer Updaters for All 6 Question Kinds ───────────────────────────────

  const handleSelectSingle = (optionId: string) => {
    setGentleHint(null);
    onSaveAnswer({
      questionId: currentQuestion.id,
      skipped: false,
      selectedId: optionId,
      answeredAt: Date.now(),
    });
  };

  const handleToggleMulti = (optionId: string) => {
    setGentleHint(null);
    const prev = currentAnswer?.selectedIds ?? [];
    const exists = prev.includes(optionId);
    const nextIds = exists
      ? prev.filter((id) => id !== optionId)
      : [...prev, optionId];
    onSaveAnswer({
      questionId: currentQuestion.id,
      skipped: false,
      selectedIds: nextIds,
      answeredAt: Date.now(),
    });
  };

  const handleHeritagePick = (itemId: string, choice: HeritageChoice) => {
    setGentleHint(null);
    onSaveAnswer({
      questionId: currentQuestion.id,
      skipped: false,
      heritageValues: {
        ...(currentAnswer?.heritageValues ?? {}),
        [itemId]: choice,
      },
      answeredAt: Date.now(),
    });
  };

  const handleKnowledgePick = (itemId: string, choice: KnowledgeChoice) => {
    setGentleHint(null);
    onSaveAnswer({
      questionId: currentQuestion.id,
      skipped: false,
      knowledgeValues: {
        ...(currentAnswer?.knowledgeValues ?? {}),
        [itemId]: choice,
      },
      answeredAt: Date.now(),
    });
  };

  const handleSensoryPick = (
    stationId: SensoryStationId,
    rating: SensoryStationRating
  ) => {
    setGentleHint(null);
    onSaveAnswer({
      questionId: currentQuestion.id,
      skipped: false,
      sensoryValues: {
        ...(currentAnswer?.sensoryValues ?? {}),
        [stationId]: rating,
      },
      answeredAt: Date.now(),
    });
  };

  const handleStatePick = (
    stateKey: DistinctStateKey,
    level: DistinctStateLevel
  ) => {
    setGentleHint(null);
    onSaveAnswer({
      questionId: currentQuestion.id,
      skipped: false,
      stateValues: {
        ...(currentAnswer?.stateValues ?? {}),
        [stateKey]: level,
      },
      answeredAt: Date.now(),
    });
  };

  const stageTitle =
    stage === 1
      ? 'المرحلة الأولى · فهم الخلفية والمكابح'
      : 'المرحلة الثانية · استكشاف الداخل والحدود';

  const progressRatio =
    visibleItems.length > 0 ? (currentIndex + 1) / visibleItems.length : 0;

  const isLastBeat = currentIndex >= visibleItems.length - 1;
  const visibleSensoryStations = currentResolved.restrictSensoryToOuterOnly
    ? SENSORY_STATIONS_META.filter((s) => s.isOuterOnlySafe)
    : SENSORY_STATIONS_META;

  return (
    <section
      dir="rtl"
      className={`w-full min-h-full flex flex-col justify-between ${t.canvas}`}
    >
      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-6 space-y-6 flex-1">
        {/* Clean Unboxed Stage Progress Header */}
        <header className="space-y-3">
          <div
            className={`flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm ${t.inkMuted}`}
          >
            <span className={`font-medium ${t.accentText}`}>
              {stageTitle} · المحور {toArabicDigits(currentAxis.order)} من ٧
            </span>
            <span>
              نبضة {toArabicDigits(currentIndex + 1)} من{' '}
              {toArabicDigits(visibleItems.length)}
            </span>
          </div>

          <div
            className={`h-1 w-full rounded-full overflow-hidden ${t.progressTrack}`}
            aria-hidden="true"
          >
            <div
              className={`h-full ${t.progressFill} ${
                isReducedMotion ? '' : 'transition-all duration-300 ease-out'
              }`}
              style={{ width: `${Math.round(progressRatio * 100)}%` }}
            />
          </div>
        </header>

        {/* Desktop 2-Column Editorial Layout / Mobile 1-Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Desktop 7-Axis Subtle Rail */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20">
            <div className={`rounded-2xl border ${t.border} ${t.surface} p-4 space-y-1.5`}>
              <p className={`px-2 pb-2 text-xs font-semibold ${t.inkMuted}`}>
                المحاور السبعة لهذه المرحلة
              </p>
              {axes.map((axis) => {
                const isCurrent = axis.id === currentAxis.id;
                const stat = axisStatusMap.get(axis.id) ?? { total: 0, done: 0 };
                const isDone = stat.total > 0 && stat.done >= stat.total;
                const firstOfAxis = visibleItems.find(
                  (v) => v.question.axisId === axis.id
                );
                return (
                  <button
                    key={axis.id}
                    type="button"
                    disabled={!firstOfAxis}
                    onClick={() => {
                      if (firstOfAxis) {
                        setGentleHint(null);
                        setActiveQuestionId(firstOfAxis.question.id);
                        onScrollTop?.();
                      }
                    }}
                    className={`w-full min-h-[46px] px-3 py-2.5 rounded-xl border text-right flex items-center justify-between gap-2 text-sm transition-colors disabled:opacity-45 ${
                      isCurrent ? t.activeCard : t.inactiveCard
                    }`}
                  >
                    <span className="truncate font-medium">
                      {toArabicDigits(axis.order)}. {axis.shortTitle}
                    </span>
                    {isDone && (
                      <Check
                        className={`w-4 h-4 shrink-0 ${t.accentText}`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main One-Beat Question Canvas */}
          <div className="lg:col-span-8 space-y-5">
            <article
              key={currentQuestion.id}
              className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-7 space-y-6`}
            >
              <div className="space-y-2">
                <p className={`text-xs sm:text-sm font-medium ${t.accentText}`}>
                  {currentAxis.title}
                  {currentQuestion.layer > 1 && ' · سؤال أعمق تبعاً لإجابتكِ'}
                </p>
                <h2
                  className={`font-display-ar text-xl sm:text-2xl font-bold leading-snug ${t.inkPrimary}`}
                >
                  {currentQuestion.prompt}
                </h2>
                {currentQuestion.kind === 'multi-choice' && (
                  <p className={`text-xs ${t.inkMuted}`}>
                    يمكنكِ اختيار أكثر من خيار واحد.
                  </p>
                )}
              </div>

              {/* 1. Single Choice */}
              {currentQuestion.kind === 'single-choice' &&
                currentQuestion.options && (
                  <div className="space-y-2.5" role="radiogroup" aria-label={currentQuestion.prompt}>
                    {currentQuestion.options.map((opt) => {
                      const selected =
                        !currentAnswer?.skipped &&
                        currentAnswer?.selectedId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => handleSelectSingle(opt.id)}
                          className={`w-full min-h-[52px] px-4 py-3.5 rounded-xl border text-right flex items-center justify-between gap-3 transition-colors ${
                            selected ? t.activeCard : t.inactiveCard
                          }`}
                        >
                          <span className="text-[15px] leading-relaxed font-medium">
                            {opt.label}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`w-5 h-5 shrink-0 rounded-full border flex items-center justify-center ${
                              selected
                                ? 'bg-[#C21F5E] border-[#C21F5E] text-white'
                                : t.borderStrong
                            }`}
                          >
                            {selected && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

              {/* 2. Multi Choice */}
              {currentQuestion.kind === 'multi-choice' &&
                currentQuestion.options && (
                  <div className="space-y-2.5">
                    {currentQuestion.options.map((opt) => {
                      const selected =
                        !currentAnswer?.skipped &&
                        Boolean(currentAnswer?.selectedIds?.includes(opt.id));
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="checkbox"
                          aria-checked={selected}
                          onClick={() => handleToggleMulti(opt.id)}
                          className={`w-full min-h-[52px] px-4 py-3.5 rounded-xl border text-right flex items-center justify-between gap-3 transition-colors ${
                            selected ? t.activeCard : t.inactiveCard
                          }`}
                        >
                          <span className="text-[15px] leading-relaxed font-medium">
                            {opt.label}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`w-5 h-5 shrink-0 rounded-md border flex items-center justify-center ${
                              selected
                                ? 'bg-[#C21F5E] border-[#C21F5E] text-white'
                                : t.borderStrong
                            }`}
                          >
                            {selected && <Check className="w-3.5 h-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

              {/* 3. Heritage Matrix */}
              {currentQuestion.kind === 'heritage-matrix' &&
                currentQuestion.heritageItems && (
                  <div className="space-y-4">
                    <p className={`text-xs ${t.inkMuted}`}>
                      أجبتِ عن {toArabicDigits(Object.keys(currentAnswer?.heritageValues ?? {}).length)} من{' '}
                      {toArabicDigits(currentQuestion.heritageItems.length)} بنود · يمكنكِ المتابعة متى شئتِ.
                    </p>
                    {currentQuestion.heritageItems.map((item) => {
                      const picked = currentAnswer?.heritageValues?.[item.id];
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-3`}
                        >
                          <p className={`text-[15px] leading-relaxed font-medium ${t.inkPrimary}`}>
                            {item.statement}
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {HERITAGE_CHOICES.map((ch) => {
                              const active = picked === ch.value;
                              return (
                                <button
                                  key={ch.value}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => handleHeritagePick(item.id, ch.value)}
                                  className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                                    active ? t.activeCard : t.inactiveCard
                                  }`}
                                >
                                  {ch.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

              {/* 4. True Epistemic Knowledge Matrix */}
              {currentQuestion.kind === 'knowledge-matrix' &&
                currentQuestion.knowledgeItems && (
                  <div className="space-y-4">
                    <p className={`text-xs leading-relaxed ${t.inkMuted}`}>
                      أجيبي وفق ما تعتقدينه الآن بصراحة؛ ليست هناك درجات، وستتضح الحقائق الطبية الصافية في المرحلة الثالثة · أجبتِ عن{' '}
                      {toArabicDigits(Object.keys(currentAnswer?.knowledgeValues ?? {}).length)} من{' '}
                      {toArabicDigits(currentQuestion.knowledgeItems.length)} بنود.
                    </p>
                    {currentQuestion.knowledgeItems.map((item) => {
                      const picked = currentAnswer?.knowledgeValues?.[item.id];
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-3`}
                        >
                          <p className={`text-[15px] leading-relaxed font-medium ${t.inkPrimary}`}>
                            {item.statement}
                          </p>
                          <div className="grid grid-cols-3 gap-2">
                            {KNOWLEDGE_CHOICES.map((ch) => {
                              const active = picked === ch.value;
                              return (
                                <button
                                  key={ch.value}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => handleKnowledgePick(item.id, ch.value)}
                                  className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-colors ${
                                    active ? t.activeCard : t.inactiveCard
                                  }`}
                                >
                                  {ch.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

              {/* 5. 7-Station Sensory Continuum (Auto-scoped to 1-5 on Outer-Only) */}
              {currentQuestion.kind === 'sensory-continuum' && (
                <div className="space-y-4">
                  {currentResolved.restrictSensoryToOuterOnly && (
                    <p
                      className={`rounded-xl border ${t.borderStrong} ${t.calmNoteSurface} p-3.5 text-xs sm:text-sm leading-relaxed ${t.inkPrimary}`}
                    >
                      احتراماً لحدّكِ في المساحة الخارجية فقط، نعرض لكِ هنا المحطات الخمس الخارجية دون أي محطات عبور.
                    </p>
                  )}
                  <p className={`text-xs ${t.inkMuted}`}>
                    حدّدتِ {toArabicDigits(Object.keys(currentAnswer?.sensoryValues ?? {}).length)} من{' '}
                    {toArabicDigits(visibleSensoryStations.length)} محطات حسية · يمكنكِ المتابعة أو التعديل بحرية.
                  </p>
                  {visibleSensoryStations.map((station) => {
                    const picked = currentAnswer?.sensoryValues?.[station.id];
                    return (
                      <div
                        key={station.id}
                        className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-3`}
                      >
                        <div className="space-y-0.5">
                          <p className={`text-sm font-bold ${t.inkPrimary}`}>
                            {toArabicDigits(station.id)}. {station.title}
                          </p>
                          <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                            {station.description}
                          </p>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                          {SENSORY_CHOICES.map((ch) => {
                            const active = picked === ch.value;
                            return (
                              <button
                                key={ch.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => handleSensoryPick(station.id, ch.value)}
                                className={`min-h-[44px] px-2 py-2 rounded-lg border text-xs font-medium transition-colors ${
                                  active ? t.activeCard : t.inactiveCard
                                }`}
                              >
                                {ch.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 6. 8 Independent States Separator */}
              {currentQuestion.kind === 'state-separator' && (
                <div className="space-y-3.5">
                  <p className={`text-xs ${t.inkMuted}`}>
                    حدّدتِ {toArabicDigits(Object.keys(currentAnswer?.stateValues ?? {}).length)} من{' '}
                    {toArabicDigits(DISTINCT_STATES_META.length)} حالات مستقلة · كل حالة منفصلة تماماً عن غيرها.
                  </p>
                  {DISTINCT_STATES_META.map((st) => {
                    const picked = currentAnswer?.stateValues?.[st.key];
                    return (
                      <div
                        key={st.key}
                        className={`rounded-xl border ${t.border} ${t.surfaceSoft} p-4 space-y-2.5`}
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className={`text-sm font-bold ${t.inkPrimary}`}>
                            {st.label}
                          </span>
                          <span className={`text-xs ${t.inkMuted}`}>
                            {st.clarifier}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {STATE_LEVEL_CHOICES.map((ch) => {
                            const active = picked === ch.value;
                            return (
                              <button
                                key={ch.value}
                                type="button"
                                aria-pressed={active}
                                onClick={() => handleStatePick(st.key, ch.value)}
                                className={`min-h-[44px] px-2.5 py-2 rounded-lg border text-xs font-medium transition-colors ${
                                  active ? t.activeCard : t.inactiveCard
                                }`}
                              >
                                {ch.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Calm, Non-Blaming Guidance Hint */}
              {gentleHint && (
                <p
                  role="status"
                  className={`rounded-xl border ${t.borderStrong} ${t.calmNoteSurface} px-4 py-3 text-xs sm:text-sm ${t.inkPrimary}`}
                >
                  {gentleHint}
                </p>
              )}
            </article>

            {/* Desktop Action Row */}
            <div className="hidden lg:flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={handlePrevClick}
                disabled={currentIndex === 0 && !onBackFromStageStart}
                className={`min-h-[48px] px-4 py-3 rounded-xl text-sm font-medium inline-flex items-center gap-2 disabled:opacity-40 ${t.secondaryBtn}`}
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                <span>السابق</span>
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSkipClick}
                  className={`min-h-[48px] px-4 py-3 rounded-xl text-sm font-medium inline-flex items-center gap-1.5 ${t.secondaryBtn}`}
                >
                  <SkipForward className="w-4 h-4" aria-hidden="true" />
                  <span>تخطي بهدوء</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextClick}
                  className={`min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 ${t.primaryBtn}`}
                >
                  <span>{isLastBeat ? 'عرض خريطتكِ التحليلية' : 'التالي'}</span>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Sticky Thumb-Zone Bar (always pinned cleanly inside scroll container) */}
      <div
        className={`sticky bottom-0 inset-x-0 z-30 lg:hidden ${t.stickyBar} px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]`}
      >
        <div className="max-w-xl mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrevClick}
            disabled={currentIndex === 0 && !onBackFromStageStart}
            aria-label="السؤال السابق"
            className={`min-h-[46px] px-3 py-2 rounded-xl text-xs font-medium inline-flex items-center justify-center disabled:opacity-40 ${t.secondaryBtn}`}
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={handleSkipClick}
            className={`min-h-[46px] px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1 ${t.secondaryBtn}`}
          >
            <span>تخطي بهدوء</span>
          </button>

          <button
            type="button"
            onClick={handleNextClick}
            className={`flex-1 min-h-[46px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 ${t.primaryBtn}`}
          >
            <span>{isLastBeat ? 'خريطتكِ التحليلية' : 'متابعة · التالي'}</span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};
