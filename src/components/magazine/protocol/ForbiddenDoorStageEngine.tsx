import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  Compass,
  PenLine,
  Scale,
  SkipForward,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  hasRealAnswer,
  type DistinctStateKey,
  type DistinctStateLevel,
  type ForbiddenDoorAxis,
  type ForbiddenDoorQuestion,
  type QuestionAnswerRecord,
} from '../../../data/forbiddenDoorData';
import { toArabicDigits } from '../../../game/engine';

interface ForbiddenDoorStageEngineProps {
  stageNumber: 1 | 2;
  stageTitle: string;
  axes: readonly ForbiddenDoorAxis[];
  questions: readonly ForbiddenDoorQuestion[];
  currentIndex: number;
  answers: Record<string, QuestionAnswerRecord>;
  onChangeIndex: (nextIndex: number) => void;
  onSaveAnswer: (record: QuestionAnswerRecord) => void;
  onFinishStage: () => void;
  onTapFeedback?: () => void;
}

const STATE_LEVEL_BUTTONS: readonly {
  id: DistinctStateLevel;
  label: string;
  activeCls: string;
}[] = [
  {
    id: 'present',
    label: 'حاضرة',
    activeCls: 'bg-[#C2185B] text-white border-[#C2185B]',
  },
  {
    id: 'conditional',
    label: 'مشروطة',
    activeCls: 'bg-[#8E184B] text-white border-[#8E184B]',
  },
  {
    id: 'unsure',
    label: 'غير محسومة',
    activeCls: 'bg-[#5E364A] text-white border-[#5E364A]',
  },
  {
    id: 'absent',
    label: 'غير حاضرة',
    activeCls: 'bg-[#360D21] text-white border-[#360D21]',
  },
];

export function ForbiddenDoorStageEngine({
  stageNumber,
  stageTitle,
  axes,
  questions,
  currentIndex,
  answers,
  onChangeIndex,
  onSaveAnswer,
  onFinishStage,
  onTapFeedback,
}: ForbiddenDoorStageEngineProps) {
  const [navDir, setNavDir] = useState<'next' | 'prev'>('next');
  const [noteOpen, setNoteOpen] = useState<boolean>(false);

  const safeIdx = Math.max(0, Math.min(questions.length - 1, currentIndex));
  const question = questions[safeIdx];
  const activeAxis = axes.find((a) => a.id === question.axisId) ?? axes[0];
  const currentAnswer = answers[question.id];
  const isAnswered = hasRealAnswer(currentAnswer);
  const isSkipped = Boolean(currentAnswer?.skipped);
  const isLast = safeIdx >= questions.length - 1;

  const axisProgress = useMemo(() => {
    return axes.map((axis) => {
      const qs = questions.filter((q) => q.axisId === axis.id);
      const firstIndex = questions.findIndex((q) => q.axisId === axis.id);
      const done = qs.filter((q) => {
        const rec = answers[q.id];
        return Boolean(rec && (rec.skipped || hasRealAnswer(rec)));
      }).length;
      return { axis, firstIndex, total: qs.length, done };
    });
  }, [axes, questions, answers]);

  const totalDone = useMemo(
    () =>
      questions.filter((q) => {
        const rec = answers[q.id];
        return Boolean(rec && (rec.skipped || hasRealAnswer(rec)));
      }).length,
    [questions, answers]
  );

  const progressPct = Math.round(((safeIdx + 1) / questions.length) * 100);

  const patchAnswer = (partial: Partial<QuestionAnswerRecord>) => {
    const base: QuestionAnswerRecord = currentAnswer ?? {
      questionId: question.id,
      answeredAt: Date.now(),
    };
    onSaveAnswer({
      ...base,
      ...partial,
      questionId: question.id,
      skipped: false,
      answeredAt: Date.now(),
    });
  };

  const goTo = (nextIdx: number) => {
    onTapFeedback?.();
    setNavDir(nextIdx >= safeIdx ? 'next' : 'prev');
    setNoteOpen(false);
    onChangeIndex(Math.max(0, Math.min(questions.length - 1, nextIdx)));
  };

  const handleNext = () => {
    onTapFeedback?.();
    if (isLast) {
      onFinishStage();
      return;
    }
    setNavDir('next');
    setNoteOpen(false);
    onChangeIndex(safeIdx + 1);
  };

  const handleSkip = () => {
    onTapFeedback?.();
    onSaveAnswer({
      questionId: question.id,
      skipped: true,
      answeredAt: Date.now(),
    });
    if (isLast) {
      onFinishStage();
      return;
    }
    setNavDir('next');
    setNoteOpen(false);
    onChangeIndex(safeIdx + 1);
  };

  const handleSingleSelect = (optionId: string) => {
    onTapFeedback?.();
    patchAnswer({ selectedId: optionId });
  };

  const handleMultiToggle = (optionId: string) => {
    onTapFeedback?.();
    const prev = currentAnswer?.selectedIds ?? [];
    const exists = prev.includes(optionId);
    const exclusiveIds = new Set([
      'soc-none',
      'ci-none',
      'fan-none',
      'cond-not-interested',
      'bnd-open-negotiable',
      'sen-calm',
    ]);
    let next: string[];
    if (exists) {
      next = prev.filter((id) => id !== optionId);
    } else if (exclusiveIds.has(optionId)) {
      next = [optionId];
    } else {
      next = [...prev.filter((id) => !exclusiveIds.has(id)), optionId];
    }
    patchAnswer({ selectedIds: next });
  };

  const handleContradictionToggle = (pairId: string) => {
    onTapFeedback?.();
    const prev = currentAnswer?.contradictionIds ?? [];
    const next = prev.includes(pairId)
      ? prev.filter((id) => id !== pairId)
      : [...prev, pairId];
    patchAnswer({ contradictionIds: next });
  };

  const handleStateMatrixSelect = (key: DistinctStateKey, level: DistinctStateLevel) => {
    onTapFeedback?.();
    patchAnswer({
      stateMatrixValues: {
        ...(currentAnswer?.stateMatrixValues ?? {}),
        [key]: level,
      },
    });
  };

  return (
    <div className="flex flex-col gap-4 text-right pb-8" dir="rtl">
      {/* Stage Top Banner & Progress */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#8E184B] tabular-nums-ar">
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <Compass className="w-3.5 h-3.5 shrink-0 text-[#C2185B]" aria-hidden="true" />
            <span className="truncate">
              المرحلة {stageNumber === 1 ? 'الأولى' : 'الثانية'} · {stageTitle}
            </span>
          </span>
          <span className="shrink-0 whitespace-nowrap">
            {toArabicDigits(safeIdx + 1)} / {toArabicDigits(questions.length)}
          </span>
        </div>

        {/* Continuous Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-[#E5BCCB]/45 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-l from-[#C2185B] to-[#7A1645] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Clickable 7-Axis Strip */}
        <div
          role="tablist"
          aria-label="محاور المرحلة"
          className="flex items-center gap-1.5 overflow-x-auto ad-no-scrollbar py-0.5 -mx-1 px-1"
        >
          {axisProgress.map(({ axis, firstIndex, total, done }) => {
            const isCurrent = axis.id === activeAxis.id;
            const isAxisComplete = done === total;
            return (
              <button
                key={axis.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                onClick={() => goTo(firstIndex)}
                className={`shrink-0 min-h-[34px] px-2.5 py-1 ad-cut-chip border text-[10.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-all tabular-nums-ar ${
                  isCurrent
                    ? 'bg-[#360D21] text-white border-[#360D21] shadow-xs'
                    : isAxisComplete
                      ? 'bg-[#FCEEF3] text-[#8E184B] border-[#DFAAC0]'
                      : 'bg-white/70 text-[#5E364A] border-[#E8C5D2] hover:border-[#C2185B]/60'
                }`}
              >
                {isAxisComplete && !isCurrent && (
                  <Check className="w-3 h-3 text-[#C2185B]" aria-hidden="true" />
                )}
                <span>{axis.shortTitle}</span>
                <span className="opacity-65 text-[9.5px]">
                  {toArabicDigits(done)}/{toArabicDigits(total)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Question Card — Pure, Direct, Zero Preachy Commentary */}
      <article
        key={question.id}
        className={`ad-cut-card ad-surface-porcelain border border-[#DFAAC0] p-4 sm:p-5 flex flex-col gap-4 shadow-[0_14px_34px_-22px_rgba(54,13,33,0.32)] ${
          navDir === 'next' ? 'proto-step-next' : 'proto-step-prev'
        }`}
      >
        <header className="flex flex-col gap-2 pb-3 border-b border-[#E8C5D2]/70">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-[#C2185B] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{question.kicker}</span>
            </span>
            {isSkipped && (
              <span className="text-[10px] font-bold text-[#6E4457] bg-[#FCEEF3] px-2 py-0.5 border border-[#E8C5D2]">
                متجاوزة
              </span>
            )}
          </div>

          <h2 className="font-display-ar text-[20px] sm:text-[22px] font-extrabold text-[#360D21] leading-[1.46] [text-wrap:balance]">
            {question.question}
          </h2>
        </header>

        {/* Format 1: Single Choice — One Sharp Statement Per Option */}
        {question.kind === 'single' && question.options && (
          <div className="flex flex-col gap-2" role="radiogroup" aria-label={question.question}>
            {question.options.map((opt) => {
              const selected = !isSkipped && currentAnswer?.selectedId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleSingleSelect(opt.id)}
                  className={`w-full text-right px-3.5 py-3 ad-cut-tile border transition-all cursor-pointer flex items-center gap-3 ${
                    selected
                      ? 'bg-[#FCEEF3] border-[#C2185B] shadow-[0_6px_18px_-12px_rgba(194,24,91,0.55)]'
                      : 'bg-white/85 border-[#E8C5D2] hover:border-[#C2185B]/65'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-full border shrink-0 flex items-center justify-center transition-colors ${
                      selected
                        ? 'bg-[#C2185B] border-[#C2185B] text-white'
                        : 'border-[#C995AA] bg-white'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span className="flex-1 min-w-0 text-[13.5px] font-extrabold text-[#360D21] leading-[1.58]">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Format 2: Multi Select — Clean Confessional Statements */}
        {question.kind === 'multi' && question.options && (
          <div className="flex flex-col gap-2">
            <span className="text-[10.5px] font-bold text-[#8E184B]">
              اختاري كل ما ينطبق عليكِ
            </span>
            {question.options.map((opt) => {
              const selected = !isSkipped && Boolean(currentAnswer?.selectedIds?.includes(opt.id));
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleMultiToggle(opt.id)}
                  className={`w-full text-right px-3.5 py-3 ad-cut-tile border transition-all cursor-pointer flex items-center gap-3 ${
                    selected
                      ? 'bg-[#FCEEF3] border-[#C2185B] shadow-[0_6px_18px_-12px_rgba(194,24,91,0.5)]'
                      : 'bg-white/85 border-[#E8C5D2] hover:border-[#C2185B]/65'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-[5px] border shrink-0 flex items-center justify-center transition-colors ${
                      selected
                        ? 'bg-[#C2185B] border-[#C2185B] text-white'
                        : 'border-[#C995AA] bg-white'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span className="flex-1 min-w-0 text-[13.5px] font-extrabold text-[#360D21] leading-[1.58]">
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Format 3: Comparison */}
        {question.kind === 'comparison' && question.comparison && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="p-3.5 ad-cut-tile bg-[#FFF7FA] border border-[#E5BCCB] flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[#8E184B] inline-flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{question.comparison.poleA.title}</span>
                </span>
                <p className="text-[12.5px] font-bold text-[#360D21] leading-[1.7]">
                  {question.comparison.poleA.statement}
                </p>
              </div>
              <div className="p-3.5 ad-cut-tile bg-[#FCEEF3]/80 border border-[#DFAAC0] flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[#C2185B] inline-flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{question.comparison.poleB.title}</span>
                </span>
                <p className="text-[12.5px] font-bold text-[#360D21] leading-[1.7]">
                  {question.comparison.poleB.statement}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {question.comparison.choices.map((ch) => {
                const selected = !isSkipped && currentAnswer?.comparisonChoice === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      onTapFeedback?.();
                      patchAnswer({ comparisonChoice: ch.id });
                    }}
                    className={`w-full text-right px-3.5 py-3 ad-cut-tile border transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                      selected
                        ? 'bg-[#360D21] text-white border-[#360D21]'
                        : 'bg-white/85 text-[#360D21] border-[#E8C5D2] hover:border-[#C2185B]/65'
                    }`}
                  >
                    <span className="text-[13px] font-extrabold leading-[1.5]">{ch.label}</span>
                    {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Format 4: Spectrum */}
        {question.kind === 'spectrum' && question.spectrum && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-[#6E4457] pb-0.5">
              <span>{question.spectrum.minLabel}</span>
              <span className="text-left">{question.spectrum.maxLabel}</span>
            </div>

            {question.spectrum.steps.map((step) => {
              const selected = !isSkipped && currentAnswer?.spectrumValue === step.value;
              return (
                <button
                  key={step.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onTapFeedback?.();
                    patchAnswer({ spectrumValue: step.value });
                  }}
                  className={`w-full text-right px-3.5 py-3 ad-cut-tile border transition-all cursor-pointer flex items-center gap-3 ${
                    selected
                      ? 'bg-[#FCEEF3] border-[#C2185B]'
                      : 'bg-white/85 border-[#E8C5D2] hover:border-[#C2185B]/60'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full border shrink-0 flex items-center justify-center text-[12px] font-extrabold tabular-nums-ar ${
                      selected
                        ? 'bg-[#C2185B] text-white border-[#C2185B]'
                        : 'bg-[#FFF7FA] text-[#8E184B] border-[#DFAAC0]'
                    }`}
                  >
                    {toArabicDigits(step.value)}
                  </span>
                  <span className="flex-1 min-w-0 text-[13px] font-extrabold text-[#360D21] leading-[1.5]">
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Format 5: Contradictions */}
        {question.kind === 'contradiction' && question.contradictions && (
          <div className="flex flex-col gap-2.5">
            <span className="text-[10.5px] font-bold text-[#8E184B]">
              اختاري كل تناقض تعيشينه فعلاً
            </span>
            {question.contradictions.map((pair) => {
              const selected =
                !isSkipped && Boolean(currentAnswer?.contradictionIds?.includes(pair.id));
              return (
                <button
                  key={pair.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleContradictionToggle(pair.id)}
                  className={`w-full text-right p-3.5 ad-cut-tile border transition-all cursor-pointer flex flex-col gap-2 ${
                    selected
                      ? 'bg-[#FCEEF3] border-[#C2185B]'
                      : 'bg-white/85 border-[#E8C5D2] hover:border-[#C2185B]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-[#C2185B] inline-flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{pair.summaryTag}</span>
                    </span>
                    <span
                      className={`w-5 h-5 rounded-[5px] border flex items-center justify-center ${
                        selected
                          ? 'bg-[#C2185B] border-[#C2185B] text-white'
                          : 'border-[#C995AA] bg-white'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                  </div>
                  <p className="text-[13px] font-extrabold text-[#360D21] leading-[1.55]">
                    {pair.mindVoice}
                  </p>
                  <p className="text-[12.5px] font-bold text-[#5E364A] leading-[1.55] border-r-2 border-[#C2185B]/70 pr-2.5">
                    {pair.feelingVoice}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        {/* Format 6: 7-State Separation Matrix — Crisp & Direct */}
        {question.kind === 'state-matrix' && question.stateMatrix && (
          <div className="flex flex-col gap-2.5">
            {question.stateMatrix.map((row) => {
              const picked = !isSkipped ? currentAnswer?.stateMatrixValues?.[row.key] : undefined;
              return (
                <div
                  key={row.key}
                  className="p-3 ad-cut-tile bg-white/85 border border-[#E5BCCB] flex flex-col gap-2"
                >
                  <span className="font-display-ar text-[14px] font-extrabold text-[#360D21]">
                    {row.title}
                  </span>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {STATE_LEVEL_BUTTONS.map((btn) => {
                      const active = picked === btn.id;
                      return (
                        <button
                          key={btn.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => handleStateMatrixSelect(row.key, btn.id)}
                          className={`min-h-[38px] px-2 py-1.5 ad-cut-chip border text-[11px] font-extrabold cursor-pointer transition-colors ${
                            active
                              ? btn.activeCls
                              : 'bg-[#FFF7FA] text-[#5E364A] border-[#E8C5D2] hover:border-[#C2185B]/60'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Format 7: Private Free-Text Reflection */}
        {question.kind === 'reflection' && (
          <div className="flex flex-col gap-2.5">
            {question.reflectionPrompts && question.reflectionPrompts.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {question.reflectionPrompts.map((promptText) => (
                  <button
                    key={promptText}
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      patchAnswer({ freeText: promptText.replace(/^«|»$/g, '') });
                    }}
                    className="text-right px-2.5 py-1.5 ad-cut-chip bg-[#FCEEF3]/80 hover:bg-[#FCEEF3] border border-[#DFAAC0] text-[11.5px] font-bold text-[#360D21] cursor-pointer transition-colors"
                  >
                    {promptText}
                  </button>
                ))}
              </div>
            )}

            <textarea
              rows={4}
              value={isSkipped ? '' : currentAnswer?.freeText ?? ''}
              onChange={(e) => patchAnswer({ freeText: e.target.value })}
              placeholder={question.reflectionPlaceholder ?? 'اكتبي هنا…'}
              aria-label={question.question}
              className="w-full p-3.5 ad-cut-tile bg-white border border-[#DFAAC0] focus:border-[#C2185B] focus:outline-none text-[13.5px] font-bold text-[#360D21] placeholder:text-[#9E788A] leading-[1.75] resize-none"
            />
          </div>
        )}

        {/* Optional Extra Note */}
        {question.notePrompt && (
          <div className="pt-1 border-t border-[#E8C5D2]/60 flex flex-col gap-2">
            {!noteOpen && !(currentAnswer?.note && currentAnswer.note.trim()) ? (
              <button
                type="button"
                onClick={() => setNoteOpen(true)}
                className="self-start min-h-[36px] inline-flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#8E184B] hover:text-[#C2185B] cursor-pointer"
              >
                <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                <span>أضيفي جملتكِ الخاصة (اختياري)</span>
              </button>
            ) : (
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] font-extrabold text-[#8E184B]">
                  {question.notePrompt}
                </label>
                <textarea
                  rows={2}
                  value={currentAnswer?.note ?? ''}
                  onChange={(e) => patchAnswer({ note: e.target.value })}
                  placeholder="اكتبي بصراحة…"
                  className="w-full p-2.5 ad-cut-tile bg-white border border-[#DFAAC0] focus:border-[#C2185B] focus:outline-none text-[12.5px] font-bold text-[#360D21] leading-[1.65] resize-none"
                />
              </div>
            )}
          </div>
        )}
      </article>

      {/* Action Footer */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => goTo(safeIdx - 1)}
            aria-label="السؤال السابق"
            className="min-h-[46px] px-3.5 ad-cut-tile border border-[#DFAAC0] bg-white/85 text-[#360D21] disabled:opacity-40 disabled:cursor-not-allowed text-[12px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
            <span>السابق</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex-1 min-h-[46px] px-4 ad-cut-tile bg-[#C2185B] hover:bg-[#A61C52] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-[0_10px_24px_-12px_rgba(194,24,91,0.55)]"
          >
            <span>
              {isLast
                ? stageNumber === 1
                  ? 'عرض خريطة المرحلة الأولى'
                  : 'عرض الملف الاستكشافي'
                : isAnswered
                  ? 'التالي'
                  : 'متابعة'}
            </span>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 px-0.5">
          <button
            type="button"
            onClick={handleSkip}
            className="min-h-[36px] text-[11.5px] font-bold text-[#6E4457] hover:text-[#360D21] inline-flex items-center gap-1 cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
            <span>تجاوز</span>
          </button>

          {totalDone >= 3 && (
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onFinishStage();
              }}
              className="min-h-[36px] text-[11px] font-extrabold text-[#8E184B] hover:text-[#C2185B] inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>{stageNumber === 1 ? 'معاينة الخريطة' : 'معاينة الملف'}</span>
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
