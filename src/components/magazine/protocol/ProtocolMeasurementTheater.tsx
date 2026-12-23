import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import {
  BARRIER_REVIEW_OPTIONS,
  BARRIER_SOURCE_OPTIONS,
  BRAKE_DEFINITIONS,
  buildAdaptiveQuestionQueue,
  COLD_HOT_OPTIONS,
  INTEREST_SPECTRUM_OPTIONS,
  MIRROR_OPTIONS,
  MYTH_QUIZ_CARDS,
  PARTNER_TALK_OPTIONS,
  PARTNER_TRUST_OPTIONS,
  PAST_EXPERIENCE_OPTIONS,
  PAST_PAIN_CAUSES,
  QUAD_STATE_DEFS,
  SOCIETY_QUICK_TAGS,
  SWIPE_WORDS,
  TOUCH_SCENE_OPTIONS,
  UNDECIDED_OPTIONS,
  VALUE_LINE_OPTIONS,
  WOMEN_QUICK_TAGS,
  type BarrierReviewChoice,
  type BarrierSourceKey,
  type BrakeKey,
  type InterestChoice,
  type ProtocolDraftState,
  type QuestionStepId,
  type UndecidedReason,
  type WordReaction,
} from '../../../data/magazineLiveProtocols';
import { toArabicDigits } from '../../../game/engine';
import type { ProtocolAudioApi } from './useProtocolAudio';
import {
  InteractiveBodyMap,
  SpatialTouchCanvas2D,
  TactileScoreDial,
} from './ProtocolVisuals';

interface ProtocolMeasurementTheaterProps {
  draft: ProtocolDraftState;
  audio: ProtocolAudioApi;
  updateDraft: (updater: (prev: ProtocolDraftState) => ProtocolDraftState) => void;
  onCompleteMeasurement: () => void;
  onTapFeedback?: () => void;
}

const AXIS_BADGE: Record<QuestionStepId, string> = {
  q_mirror: '١ · حضوركِ وجسدكِ',
  q_touch_scene: '١ · حضوركِ وجسدكِ',
  q_axis_ownership: '١ · حضوركِ وجسدكِ',
  q_canvas_2d: '١ · بوصلة اللحظة',
  q_society: '٢ · أرشيف الذاكرة',
  q_women: '٢ · أرشيف الذاكرة',
  q_knowledge_check: '٢ · المعرفة والحقائق',
  q_history: '٢ · تجربتكِ الشخصية',
  q_history_branch: '٢ · سؤال مخصّص لكِ',
  q_swipe_words: '٢ · ردّة الفعل السريعة',
  q_interests: '٣ · خريطة الإثارة',
  q_quad_states: '٣ · فصل الحالات الأربع',
  q_cold_hot: '٣ · البارد مقابل الحار',
  q_trigger_note: '٣ · سطر صريح',
  q_top3_rank: '٤ · ترتيب الحواجز',
  q_top3_scores: '٤ · شدّة أهم ٣ حواجز',
  q_value_vs_guilt: '٤ · القناعة والوضوح',
  q_guilt_branch: '٤ · سؤال مخصّص لكِ',
  q_body_map: '٤ · إشارة الجسد',
  q_partner_trust: '٥ · الأمان مع زوجكِ',
  q_partner_talk: '٥ · التواصل والشرط',
};

export function ProtocolMeasurementTheater({
  draft,
  audio,
  updateDraft: rawUpdateDraft,
  onCompleteMeasurement,
  onTapFeedback,
}: ProtocolMeasurementTheaterProps) {
  const { playTone, pulseHaptic } = audio;
  const queue = buildAdaptiveQuestionQueue(draft);
  const safeIdx = Math.max(0, Math.min(draft.questionIdx, queue.length - 1));
  const stepId = queue[safeIdx];
  const isLast = safeIdx >= queue.length - 1;

  // Compact single-card myth quiz index (keeps mobile viewport light)
  const [quizIdx, setQuizIdx] = useState<number>(0);

  // Any answer update automatically clears any previous neutral skip on the active step!
  const updateDraft = (updater: (prev: ProtocolDraftState) => ProtocolDraftState) => {
    rawUpdateDraft((prev) => {
      const next = updater(prev);
      if (!next.undecidedSteps[stepId]) return next;
      const cleaned = { ...next.undecidedSteps };
      delete cleaned[stepId];
      return { ...next, undecidedSteps: cleaned };
    });
  };

  // Rapid 4-direction Swipe Word deck state
  const firstUnansweredWord = SWIPE_WORDS.findIndex((w) => !draft.wordReactions[w.id]);
  const [wordIdx, setWordIdx] = useState<number>(
    firstUnansweredWord >= 0 ? firstUnansweredWord : SWIPE_WORDS.length - 1
  );
  const wordShownAtRef = useRef<number>(performance.now());
  const [swipeDelta, setSwipeDelta] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const [navDir, setNavDir] = useState<'next' | 'prev'>('next');
  const [lastSwipeUndo, setLastSwipeUndo] = useState<{
    wordId: string;
    wordText: string;
    prevIdx: number;
    prevReaction: WordReaction | undefined;
    prevLatency: number | undefined;
  } | null>(null);
  const undoToastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (stepId === 'q_swipe_words') {
      wordShownAtRef.current = performance.now();
    }
  }, [stepId, wordIdx]);

  useEffect(() => {
    return () => {
      if (undoToastTimerRef.current !== null) {
        window.clearTimeout(undoToastTimerRef.current);
      }
    };
  }, []);

  const goNext = () => {
    onTapFeedback?.();
    setNavDir('next');
    if (isLast) {
      playTone(440, 0.85, 0.035, 'triangle');
      onCompleteMeasurement();
      return;
    }
    rawUpdateDraft((prev) => ({ ...prev, questionIdx: safeIdx + 1 }));
  };

  const goPrev = () => {
    onTapFeedback?.();
    if (safeIdx <= 0) return;
    setNavDir('prev');
    rawUpdateDraft((prev) => ({ ...prev, questionIdx: safeIdx - 1 }));
  };

  const jumpToStep = (targetIdx: number) => {
    if (targetIdx < 0 || targetIdx >= queue.length || targetIdx === safeIdx) return;
    onTapFeedback?.();
    setNavDir(targetIdx > safeIdx ? 'next' : 'prev');
    rawUpdateDraft((prev) => ({ ...prev, questionIdx: targetIdx }));
  };

  const clearUndecided = (prev: ProtocolDraftState, id: QuestionStepId = stepId) => {
    if (!prev.undecidedSteps[id]) return prev.undecidedSteps;
    const copy = { ...prev.undecidedSteps };
    delete copy[id];
    return copy;
  };

  const markUndecidedAndNext = (reason: UndecidedReason) => {
    onTapFeedback?.();
    rawUpdateDraft((prev) => {
      const nextUndecided = { ...prev.undecidedSteps, [stepId]: reason };
      const nextState: ProtocolDraftState = { ...prev, undecidedSteps: nextUndecided };
      const nextQueue = buildAdaptiveQuestionQueue(nextState);
      const nextIdx = Math.min(safeIdx + 1, nextQueue.length - 1);
      return isLast ? nextState : { ...nextState, questionIdx: nextIdx };
    });
    if (isLast) {
      playTone(440, 0.85, 0.035, 'triangle');
      onCompleteMeasurement();
    }
  };

  const setBarrierFollowUp = (
    key: BrakeKey,
    patch: Partial<{ source: BarrierSourceKey | null; reviewChoice: BarrierReviewChoice | null }>
  ) => {
    onTapFeedback?.();
    updateDraft((prev) => {
      const current = prev.barrierFollowUps[key] ?? {
        source: null,
        reviewChoice: null,
        triggeredAtScore: prev.brakes[key],
        reason: `ظهرت لأن شدّة الحاجز وصلت ${prev.brakes[key]}/١٠`,
      };
      return {
        ...prev,
        barrierFollowUps: {
          ...prev.barrierFollowUps,
          [key]: {
            ...current,
            ...patch,
            triggeredAtScore: prev.brakes[key],
          },
        },
      };
    });
  };

  const handleWordReact = (reaction: WordReaction) => {
    const activeWord = SWIPE_WORDS[wordIdx];
    if (!activeWord) return;
    const elapsed = Math.max(200, Math.round(performance.now() - wordShownAtRef.current));
    const prevReaction = draft.wordReactions[activeWord.id];
    const prevLatency = draft.wordLatenciesMs[activeWord.id];
    const prevIdx = wordIdx;

    pulseHaptic(14);
    playTone(
      reaction === 'attracts' ? 480 : reaction === 'tense_exciting' ? 420 : reaction === 'neutral' ? 330 : 250,
      0.16,
      0.028,
      'sine'
    );
    updateDraft((prev) => ({
      ...prev,
      wordReactions: { ...prev.wordReactions, [activeWord.id]: reaction },
      wordLatenciesMs: { ...prev.wordLatenciesMs, [activeWord.id]: elapsed },
    }));

    setLastSwipeUndo({
      wordId: activeWord.id,
      wordText: activeWord.word,
      prevIdx,
      prevReaction,
      prevLatency,
    });
    if (undoToastTimerRef.current !== null) {
      window.clearTimeout(undoToastTimerRef.current);
    }
    undoToastTimerRef.current = window.setTimeout(() => {
      setLastSwipeUndo(null);
    }, 3500);

    setSwipeDelta({ x: 0, y: 0 });
    if (wordIdx < SWIPE_WORDS.length - 1) {
      setWordIdx((i) => i + 1);
    } else {
      window.setTimeout(() => goNext(), 240);
    }
  };

  const handleUndoLastWord = () => {
    if (!lastSwipeUndo) return;
    onTapFeedback?.();
    const snap = lastSwipeUndo;
    setLastSwipeUndo(null);
    if (undoToastTimerRef.current !== null) {
      window.clearTimeout(undoToastTimerRef.current);
      undoToastTimerRef.current = null;
    }
    rawUpdateDraft((prev) => {
      const nextReactions = { ...prev.wordReactions };
      const nextLatencies = { ...prev.wordLatenciesMs };
      if (snap.prevReaction === undefined) {
        delete nextReactions[snap.wordId];
      } else {
        nextReactions[snap.wordId] = snap.prevReaction;
      }
      if (snap.prevLatency === undefined) {
        delete nextLatencies[snap.wordId];
      } else {
        nextLatencies[snap.wordId] = snap.prevLatency;
      }
      return {
        ...prev,
        wordReactions: nextReactions,
        wordLatenciesMs: nextLatencies,
      };
    });
    setWordIdx(snap.prevIdx);
  };

  // Keyboard shortcuts for rapid word classification on q_swipe_words
  useEffect(() => {
    if (stepId !== 'q_swipe_words') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === '1') {
        e.preventDefault();
        handleWordReact('attracts');
      } else if (e.key === 'ArrowUp' || e.key === '2') {
        e.preventDefault();
        handleWordReact('tense_exciting');
      } else if (e.key === 'ArrowDown' || e.key === '3') {
        e.preventDefault();
        handleWordReact('neutral');
      } else if (e.key === 'ArrowLeft' || e.key === '4') {
        e.preventDefault();
        handleWordReact('repels');
      } else if (e.key === 'Backspace' && lastSwipeUndo) {
        e.preventDefault();
        handleUndoLastWord();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const allWordsDone = SWIPE_WORDS.every((w) => Boolean(draft.wordReactions[w.id]));
  const activeWord = SWIPE_WORDS[Math.min(wordIdx, SWIPE_WORDS.length - 1)];

  const toggleTop3 = (key: BrakeKey) => {
    onTapFeedback?.();
    updateDraft((prev) => {
      if (prev.topThreeRanked.includes(key)) {
        return { ...prev, topThreeRanked: prev.topThreeRanked.filter((k) => k !== key) };
      }
      if (prev.topThreeRanked.length >= 3) {
        return { ...prev, topThreeRanked: [...prev.topThreeRanked.slice(0, 2), key] };
      }
      return { ...prev, topThreeRanked: [...prev.topThreeRanked, key] };
    });
  };

  const setInterest = (id: string, choice: InterestChoice) => {
    onTapFeedback?.();
    updateDraft((prev) => ({
      ...prev,
      pickedNoneAll: false,
      interestChoices: { ...prev.interestChoices, [id]: choice },
    }));
  };

  const progressPct = Math.round(((safeIdx + 1) / queue.length) * 100);

  return (
    <div
      className="min-h-[calc(100dvh-150px)] flex flex-col justify-between gap-5 py-1"
    >
      {/* Top Interactive Hairline Progress + Axis Label */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[11px] font-extrabold">
          <span className="text-[#8E184B] inline-flex items-center gap-1">
            {stepId.endsWith('_branch') && <Sparkles className="w-3 h-3 text-[#C2185B]" />}
            {AXIS_BADGE[stepId]}
          </span>
          <span className="text-[#5E364A] tabular-nums-ar">
            {toArabicDigits(safeIdx + 1)} / {toArabicDigits(queue.length)}
          </span>
        </div>
        <div
          className="flex items-center gap-0.5 w-full"
          role="navigation"
          aria-label="القفز السريع بين الأسئلة السابقة"
        >
          {queue.map((qId, idx) => {
            const isCurrent = idx === safeIdx;
            const isPast = idx < safeIdx;
            const isSkipped = Boolean(draft.undecidedSteps[qId]);
            return (
              <button
                key={qId}
                type="button"
                disabled={!isPast}
                onClick={() => isPast && jumpToStep(idx)}
                aria-label={`السؤال ${toArabicDigits(idx + 1)}: ${AXIS_BADGE[qId]}`}
                title={isPast ? `عودة إلى: ${AXIS_BADGE[qId]}` : AXIS_BADGE[qId]}
                className={`h-1.5 flex-1 transition-all duration-300 ${
                  isCurrent
                    ? 'bg-[#C2185B]'
                    : isPast
                      ? isSkipped
                        ? 'bg-[#DFAAC0] cursor-pointer hover:bg-[#C2185B]/70'
                        : 'bg-[#8E184B]/70 cursor-pointer hover:bg-[#C2185B]'
                      : 'bg-[#F1D5E0] cursor-default'
                }`}
              />
            );
          })}
        </div>
        <span className="sr-only">{toArabicDigits(progressPct)}٪</span>
      </div>

      {/* ============================================================
          SINGLE-MOMENT EDITORIAL STAGE (RTL DIRECTIONAL MOTION)
         ============================================================ */}
      <div
        key={stepId}
        className={`flex-1 flex flex-col justify-center gap-5 my-auto py-2 ${
          navDir === 'next' ? 'proto-step-next' : 'proto-step-prev'
        }`}
      >
        {/* Q1: Mirror Feeling */}
        {stepId === 'q_mirror' && (
          <>
            <h2 className="font-display-ar text-[23px] sm:text-[26px] font-extrabold text-[#360D21] leading-[1.35] [text-wrap:balance]">
              عندما تقفين أمام المرآة وتلتفتين… أول إحساس يمرّ عليكِ تجاه مؤخرتكِ؟
            </h2>
            <div className="flex flex-col gap-2.5">
              {MIRROR_OPTIONS.map((opt) => {
                const active = draft.mirrorFeeling === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updateDraft((p) => ({ ...p, mirrorFeeling: opt.id }));
                      window.setTimeout(() => goNext(), 160);
                    }}
                    className={`min-h-[62px] px-4 py-3 ad-cut-tile border-2 text-right flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      active
                        ? 'bg-[#C2185B] text-white border-[#C2185B] scale-[1.01]'
                        : 'bg-white/95 border-[#E8C5D2] text-[#360D21] hover:border-[#C2185B]'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[13.5px] font-extrabold leading-snug">{opt.label}</span>
                      <span className={`text-[11px] font-bold ${active ? 'text-white/85' : 'text-[#6E4457]'}`}>
                        {opt.sub}
                      </span>
                    </div>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q2: Real Touch Scenario */}
        {stepId === 'q_touch_scene' && (
          <>
            <h2 className="font-display-ar text-[22px] sm:text-[25px] font-extrabold text-[#360D21] leading-[1.38] [text-wrap:balance]">
              موقف واقعي: مرّ زوجكِ ولمس مؤخرتكِ فجأة بنظرة فيها لهفة وإعجاب صريح…
            </h2>
            <div className="flex flex-col gap-2.5">
              {TOUCH_SCENE_OPTIONS.map((opt) => {
                const active = draft.touchReaction === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updateDraft((p) => ({ ...p, touchReaction: opt.id }));
                      window.setTimeout(() => goNext(), 160);
                    }}
                    className={`min-h-[62px] px-4 py-3 ad-cut-tile border-2 text-right flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      active
                        ? 'bg-[#C2185B] text-white border-[#C2185B]'
                        : 'bg-white/95 border-[#E8C5D2] text-[#360D21] hover:border-[#C2185B]'
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[13.5px] font-extrabold leading-snug">{opt.label}</span>
                      <span className={`text-[11px] font-bold ${active ? 'text-white/85' : 'text-[#6E4457]'}`}>
                        {opt.sub}
                      </span>
                    </div>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q3: Bipolar Ownership Balance */}
        {stepId === 'q_axis_ownership' && (
          <>
            <h2 className="font-display-ar text-[23px] sm:text-[26px] font-extrabold text-[#360D21] leading-[1.36] [text-wrap:balance]">
              هل تشعرين أنها جزء حيّ من جاذبيتكِ وإثارتكِ أنتِ… أم شيء يعجب زوجكِ أكثر؟
            </h2>
            <div className="ad-cut-card bg-white/95 border border-[#E5BCCB] p-5 flex flex-col gap-4">
              <div className="flex justify-between text-[12px] font-extrabold">
                <span className="text-[#C2185B]">لي أنا وتثيرني</span>
                <span className="text-[#8E184B]">متوازنة</span>
                <span className="text-[#5E364A]">تخصّه هو أكثر</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={draft.ownershipBalance}
                onChange={(e) =>
                  updateDraft((p) => ({
                    ...p,
                    ownershipBalance: Number(e.target.value),
                    ownershipTouched: true,
                  }))
                }
                aria-label="ميزان الانتماء"
                className="w-full accent-[#C2185B] h-2 cursor-pointer"
              />
              <p className="text-center text-[13px] font-extrabold text-[#360D21]">
                {!draft.ownershipTouched
                  ? 'اسحبي المؤشر نحو الكفّة الأقرب لإحساسكِ'
                  : draft.ownershipBalance < 35
                    ? 'تميل أكثر إلى: جزء حيّ من ثقتي ومتعتي أنا'
                    : draft.ownershipBalance > 65
                      ? 'تميل أكثر إلى: أهتمّ بها لأجل زوجي أكثر من نفسي'
                      : 'مساحة مشتركة بين راحتي وإعجابه'}
              </p>
            </div>
          </>
        )}

        {/* Q4: 2D Spatial Touch Canvas */}
        {stepId === 'q_canvas_2d' && (
          <>
            <div className="text-center flex flex-col gap-1">
              <h2 className="font-display-ar text-[22px] sm:text-[24px] font-extrabold text-[#360D21] leading-snug">
                ضعي نفسكِ على هذه اللوحة الآن
              </h2>
              <p className="text-[12px] font-bold text-[#5E364A]">
                حرّكي نقطة «أنا» بإصبعكِ بين الفضول والتحفّظ، وبين الأمان والحذر.
              </p>
            </div>
            <SpatialTouchCanvas2D
              x={draft.canvasX}
              y={draft.canvasY}
              touched={draft.canvasTouched}
              onChange={(nx, ny) =>
                updateDraft((p) => ({ ...p, canvasX: nx, canvasY: ny, canvasTouched: true }))
              }
              onToneMove={(freq) => playTone(freq, 0.14, 0.018, 'sine')}
            />
          </>
        )}

        {/* Q5: Society Sentence Completion */}
        {stepId === 'q_society' && (
          <>
            <h2 className="font-display-ar text-[22px] sm:text-[25px] font-extrabold text-[#360D21] leading-[1.38] [text-wrap:balance]">
              أكملي الجملة بصراحة:
              <span className="block text-[#8E184B] text-[18px] mt-1">
                «في البيت والمجتمع اللي تربّيت فيه، لو انذكر هالموضوع كان يُقال…»
              </span>
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {SOCIETY_QUICK_TAGS.map((tag) => {
                const active = draft.societyTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        societyTags: active
                          ? p.societyTags.filter((t) => t !== tag)
                          : [...p.societyTags, tag],
                      }))
                    }
                    className={`min-h-[38px] px-3 ad-cut-tile border text-[11.5px] font-extrabold cursor-pointer ${
                      active
                        ? 'bg-[#8E184B] text-white border-[#8E184B]'
                        : 'bg-white border-[#E5BCCB] text-[#481B31]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <textarea
              rows={3}
              value={draft.societyNote}
              onChange={(e) => updateDraft((p) => ({ ...p, societyNote: e.target.value }))}
              placeholder="اكتبي بكلماتكِ العادية (يبقى سرّياً على جهازكِ فقط)..."
              className="w-full ad-cut-tile border-2 border-[#E3B7C8] bg-white px-4 py-3 text-[13px] font-bold text-[#360D21] placeholder:text-[#9C7082] focus:outline-none focus:border-[#C2185B]"
            />
          </>
        )}

        {/* Q6: Women Stories */}
        {stepId === 'q_women' && (
          <>
            <h2 className="font-display-ar text-[22px] sm:text-[25px] font-extrabold text-[#360D21] leading-[1.38] [text-wrap:balance]">
              ومن كلام النساء والصديقات تحديداً… إيش اللي وصلكِ وعلق في بالكِ؟
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {WOMEN_QUICK_TAGS.map((tag) => {
                const active = draft.womenTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        womenTags: active
                          ? p.womenTags.filter((t) => t !== tag)
                          : [...p.womenTags, tag],
                      }))
                    }
                    className={`min-h-[38px] px-3 ad-cut-tile border text-[11.5px] font-extrabold cursor-pointer ${
                      active
                        ? 'bg-[#C2185B] text-white border-[#C2185B]'
                        : 'bg-white border-[#E5BCCB] text-[#481B31]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
            <textarea
              rows={3}
              value={draft.womenNote}
              onChange={(e) =>
                updateDraft((p) => ({
                  ...p,
                  womenNote: e.target.value,
                  undecidedSteps: clearUndecided(p, 'q_women'),
                }))
              }
              placeholder="أكثر جملة سمعتِها من امرأة أخرى وما زالت في ذهنكِ..."
              className="w-full ad-cut-tile border-2 border-[#E3B7C8] bg-white px-4 py-3 text-[13px] font-bold text-[#360D21] placeholder:text-[#9C7082] focus:outline-none focus:border-[#C2185B]"
            />
          </>
        )}

        {/* Q6b: Subjective vs Objective Knowledge (4 rapid Myth-vs-Fact cards) */}
        {stepId === 'q_knowledge_check' && (
          <>
            <div>
              <h2 className="font-display-ar text-[21px] sm:text-[23px] font-extrabold text-[#360D21] leading-snug">
                كم تقدّرين معرفتكِ الفعلية بالموضوع… ولنختبر ٤ بطاقات سريعة
              </h2>
              <p className="text-[11.5px] font-bold text-[#5E364A] mt-0.5">
                نقارن تقديركِ الشخصي بمعلومات علمية دقيقة — بلا إدانة أو درجات نجاح.
              </p>
            </div>

            <div className="ad-cut-tile bg-white border border-[#E5BCCB] p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="font-extrabold text-[#360D21]">تقديركِ لمعرفتكِ الحالية:</span>
                <span className="font-display-ar text-[19px] font-extrabold text-[#C2185B] tabular-nums-ar">
                  {draft.knowledgeSelfTouched ? `${toArabicDigits(draft.knowledgeSelfScore)} / ١٠` : '—'}
                </span>
              </div>
              <TactileScoreDial
                min={1}
                max={10}
                value={draft.knowledgeSelfScore}
                touched={draft.knowledgeSelfTouched}
                lowLabel="محدودة جداً"
                midLabel="معرفة جزئية"
                highLabel="دقيقة وواسعة"
                ariaLabel="تقدير المعرفة الشخصية"
                onChange={(n) =>
                  updateDraft((p) => ({
                    ...p,
                    knowledgeSelfScore: n,
                    knowledgeSelfTouched: true,
                    undecidedSteps: clearUndecided(p, 'q_knowledge_check'),
                  }))
                }
              />
            </div>

            {/* Compact 1-card-at-a-time Myth-vs-Fact Deck */}
            {(() => {
              const safeQuizIdx = Math.max(0, Math.min(quizIdx, MYTH_QUIZ_CARDS.length - 1));
              const card = MYTH_QUIZ_CARDS[safeQuizIdx];
              const picked = draft.mythQuizAnswers[card.id];
              const isAnswered = typeof picked === 'boolean';
              const isCorrect = isAnswered && picked === card.isFact;
              const answeredCount = MYTH_QUIZ_CARDS.filter(
                (c) => typeof draft.mythQuizAnswers[c.id] === 'boolean'
              ).length;

              return (
                <div className="ad-cut-tile bg-white border-2 border-[#E2B0C3] p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-[#8E184B]">
                    <span className="tabular-nums-ar">
                      بطاقة {toArabicDigits(safeQuizIdx + 1)} / {toArabicDigits(MYTH_QUIZ_CARDS.length)}
                    </span>
                    <div className="flex items-center gap-1">
                      {MYTH_QUIZ_CARDS.map((c, i) => {
                        const done = typeof draft.mythQuizAnswers[c.id] === 'boolean';
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setQuizIdx(i)}
                            aria-label={`بطاقة ${toArabicDigits(i + 1)}`}
                            className={`h-2 rounded-full transition-all cursor-pointer ${
                              i === safeQuizIdx
                                ? 'w-5 bg-[#C2185B]'
                                : done
                                  ? 'w-2 bg-[#174A2E]'
                                  : 'w-2 bg-[#E8C5D2]'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <p className="font-display-ar text-[16px] font-extrabold text-[#360D21] leading-relaxed min-h-[52px]">
                    «{card.statement}»
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onTapFeedback?.();
                        playTone(card.isFact ? 480 : 300, 0.14, 0.024, 'sine');
                        updateDraft((p) => ({
                          ...p,
                          mythQuizAnswers: { ...p.mythQuizAnswers, [card.id]: true },
                          undecidedSteps: clearUndecided(p, 'q_knowledge_check'),
                        }));
                      }}
                      className={`min-h-[42px] rounded-[8px] border text-[12px] font-extrabold cursor-pointer transition-colors ${
                        picked === true
                          ? card.isFact
                            ? 'bg-[#174A2E] text-white border-[#174A2E]'
                            : 'bg-[#8E184B] text-white border-[#8E184B]'
                          : 'bg-[#FFFBFD] text-[#360D21] border-[#E5BCCB]'
                      }`}
                    >
                      حقيقة
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onTapFeedback?.();
                        playTone(!card.isFact ? 480 : 300, 0.14, 0.024, 'sine');
                        updateDraft((p) => ({
                          ...p,
                          mythQuizAnswers: { ...p.mythQuizAnswers, [card.id]: false },
                          undecidedSteps: clearUndecided(p, 'q_knowledge_check'),
                        }));
                      }}
                      className={`min-h-[42px] rounded-[8px] border text-[12px] font-extrabold cursor-pointer transition-colors ${
                        picked === false
                          ? !card.isFact
                            ? 'bg-[#174A2E] text-white border-[#174A2E]'
                            : 'bg-[#8E184B] text-white border-[#8E184B]'
                          : 'bg-[#FFFBFD] text-[#360D21] border-[#E5BCCB]'
                      }`}
                    >
                      اعتقاد شائع
                    </button>
                  </div>

                  {isAnswered && (
                    <div className="flex flex-col gap-2 pt-2 border-t border-[#F0D5E0]">
                      <p
                        className={`text-[11.5px] font-bold leading-relaxed ${
                          isCorrect ? 'text-[#174A2E]' : 'text-[#6E1844]'
                        }`}
                      >
                        {isCorrect ? '✓ إجابة دقيقة — ' : 'توضيح لطيف — '}
                        {card.explanation}
                      </p>
                      {safeQuizIdx < MYTH_QUIZ_CARDS.length - 1 && (
                        <button
                          type="button"
                          onClick={() => setQuizIdx((i) => Math.min(MYTH_QUIZ_CARDS.length - 1, i + 1))}
                          className="self-end text-[11.5px] font-extrabold text-[#C2185B] cursor-pointer"
                        >
                          البطاقة التالية ←
                        </button>
                      )}
                    </div>
                  )}

                  {answeredCount >= 2 && (
                    <div className="pt-2.5 border-t border-[#EED3DF] flex flex-col gap-1.5">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="font-extrabold text-[#360D21]">
                          ما مدى ثقتكِ بصحة معلوماتكِ السابقة؟
                        </span>
                        <span className="font-extrabold text-[#8E184B] tabular-nums-ar">
                          {draft.knowledgeConfidenceTouched
                            ? `${toArabicDigits(draft.knowledgeConfidence)}/١٠`
                            : 'اختياري'}
                        </span>
                      </div>
                      <TactileScoreDial
                        min={1}
                        max={10}
                        value={draft.knowledgeConfidence}
                        touched={draft.knowledgeConfidenceTouched}
                        accent="plum"
                        lowLabel="أشكّ فيها"
                        midLabel="ثقة متوسطة"
                        highLabel="واثقة تماماً"
                        ariaLabel="درجة الثقة بالمعلومات"
                        onChange={(n) =>
                          updateDraft((p) => ({
                            ...p,
                            knowledgeConfidence: n,
                            knowledgeConfidenceTouched: true,
                          }))
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })()}
          </>
        )}

        {/* Q7: Personal History */}
        {stepId === 'q_history' && (
          <>
            <h2 className="font-display-ar text-[22px] sm:text-[25px] font-extrabold text-[#360D21] leading-[1.36]">
              بصراحة تامة: ما أقرب تجربة سابقة عشتِها؟
            </h2>
            <div className="flex flex-col gap-2">
              {PAST_EXPERIENCE_OPTIONS.map((opt) => {
                const active = draft.pastExperience === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updateDraft((p) => ({ ...p, pastExperience: opt.id }));
                      window.setTimeout(() => goNext(), 160);
                    }}
                    className={`min-h-[58px] px-4 py-2.5 ad-cut-tile border-2 text-right flex items-center justify-between gap-2 cursor-pointer transition-all ${
                      active
                        ? 'bg-[#C2185B] text-white border-[#C2185B]'
                        : 'bg-white border-[#E8C5D2] text-[#360D21]'
                    }`}
                  >
                    <div>
                      <span className="text-[13px] font-extrabold block">{opt.label}</span>
                      <span className={`text-[11px] font-bold ${active ? 'text-white/85' : 'text-[#6E4457]'}`}>
                        {opt.sub}
                      </span>
                    </div>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q8 (ADAPTIVE BRANCH): Uncomfortable Past Causes */}
        {stepId === 'q_history_branch' && (
          <>
            <div>
              <span className="text-[11px] font-extrabold text-[#C2185B]">
                فتحنا هذا السؤال لأنكِ أشرتِ لمحاولة سابقة غير مريحة
              </span>
              <h2 className="font-display-ar text-[22px] font-extrabold text-[#360D21] leading-[1.36] mt-1">
                ما الذي جعل تلك اللحظة غير مريحة فعلاً؟ (اختاري كل ما ينطبق)
              </h2>
            </div>
            <div className="flex flex-col gap-2">
              {PAST_PAIN_CAUSES.map((cause) => {
                const active = draft.pastPainCauses.includes(cause);
                return (
                  <button
                    key={cause}
                    type="button"
                    onClick={() =>
                      updateDraft((p) => ({
                        ...p,
                        pastPainCauses: active
                          ? p.pastPainCauses.filter((c) => c !== cause)
                          : [...p.pastPainCauses, cause],
                      }))
                    }
                    className={`min-h-[48px] px-4 py-2.5 ad-cut-tile border-2 text-right text-[12.5px] font-extrabold flex items-center justify-between cursor-pointer ${
                      active
                        ? 'bg-[#FFF0F5] border-[#C2185B] text-[#360D21]'
                        : 'bg-white border-[#E8C5D2] text-[#481B31]'
                    }`}
                  >
                    <span>{cause}</span>
                    {active && <Check className="w-4 h-4 text-[#C2185B]" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q9: Rapid 4-Direction Word Swipe (TRUE latency capture!) */}
        {stepId === 'q_swipe_words' && activeWord && (
          <div className="flex flex-col items-center gap-4 text-center">
            <div>
              <span className="text-[11px] font-extrabold text-[#8E184B] tabular-nums-ar">
                كلمة {toArabicDigits(wordIdx + 1)} من {toArabicDigits(SWIPE_WORDS.length)} · بدون تفكير طويل
              </span>
              <h2 className="font-display-ar text-[19px] font-extrabold text-[#360D21] mt-0.5">
                اسحبي البطاقة أو اختاري أول شعور فوري
              </h2>
            </div>

            {/* Physical Swipeable Word Card */}
            <div
              onPointerDown={(e) => {
                swipeStartRef.current = { x: e.clientX, y: e.clientY };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!swipeStartRef.current) return;
                setSwipeDelta({
                  x: e.clientX - swipeStartRef.current.x,
                  y: e.clientY - swipeStartRef.current.y,
                });
              }}
              onPointerUp={() => {
                if (!swipeStartRef.current) return;
                const { x, y } = swipeDelta;
                swipeStartRef.current = null;
                if (Math.abs(x) > Math.abs(y) && Math.abs(x) > 58) {
                  handleWordReact(x > 0 ? 'attracts' : 'repels');
                } else if (y < -52) {
                  handleWordReact('tense_exciting');
                } else if (y > 52) {
                  handleWordReact('neutral');
                } else {
                  setSwipeDelta({ x: 0, y: 0 });
                }
              }}
              onPointerCancel={() => {
                swipeStartRef.current = null;
                setSwipeDelta({ x: 0, y: 0 });
              }}
              className="w-full max-w-[300px] min-h-[178px] rounded-[24px] bg-white border-2 border-[#DFAAC0] shadow-[0_22px_44px_-24px_rgba(142,24,75,0.48)] flex flex-col items-center justify-center p-6 gap-2 touch-none cursor-grab active:cursor-grabbing transition-transform duration-75 select-none"
              style={{
                transform: `translate(${swipeDelta.x}px, ${swipeDelta.y}px) rotate(${swipeDelta.x * 0.06}deg)`,
                borderColor:
                  swipeDelta.x > 30
                    ? '#C2185B'
                    : swipeDelta.x < -30
                      ? '#5E364A'
                      : swipeDelta.y < -30
                        ? '#8E184B'
                        : '#DFAAC0',
              }}
            >
              <span className="font-display-ar text-[40px] font-extrabold text-[#360D21] leading-none">
                {activeWord.word}
              </span>
              <span className="text-[12px] font-bold text-[#6E4457]">{activeWord.hint}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 w-full">
              <button
                type="button"
                onClick={() => handleWordReact('attracts')}
                className="min-h-[46px] ad-cut-tile bg-[#C2185B] text-white text-[12.5px] font-extrabold cursor-pointer"
              >
                → يجذبني
              </button>
              <button
                type="button"
                onClick={() => handleWordReact('tense_exciting')}
                className="min-h-[46px] ad-cut-tile bg-[#8E184B] text-white text-[12px] font-extrabold cursor-pointer"
              >
                ↑ يوترني بس يشدّني
              </button>
              <button
                type="button"
                onClick={() => handleWordReact('neutral')}
                className="min-h-[44px] ad-cut-tile bg-white border border-[#D8A5B8] text-[#360D21] text-[12px] font-extrabold cursor-pointer"
              >
                ↓ عادي
              </button>
              <button
                type="button"
                onClick={() => handleWordReact('repels')}
                className="min-h-[44px] ad-cut-tile bg-[#F6ECF0] border border-[#CCA7B6] text-[#5E364A] text-[12px] font-extrabold cursor-pointer"
              >
                ← ينفّرني
              </button>
            </div>
            {lastSwipeUndo && (
              <div
                role="status"
                className="w-full max-w-xs px-3 py-2 ad-cut-tile bg-[#FFF0F5] border border-[#DFAAC0] flex items-center justify-between gap-2 text-[11px]"
              >
                <span className="font-bold text-[#360D21] truncate">
                  تم تسجيل «{lastSwipeUndo.wordText}»
                </span>
                <button
                  type="button"
                  onClick={handleUndoLastWord}
                  className="shrink-0 px-2.5 py-1 bg-[#8E184B] text-white font-extrabold ad-cut-tile cursor-pointer"
                >
                  تراجع
                </button>
              </div>
            )}
            <span className="text-[10px] font-bold text-[#6E4457] hidden sm:inline">
              اختصارات لوحة المفاتيح: الأسهم أو ١–٤ · Backspace للتراجع
            </span>
            {allWordsDone && (
              <span className="text-[11px] font-extrabold text-[#174A2E]">
                ✓ تم تسجيل جميع الكلمات السبع وسرعة استجابتكِ
              </span>
            )}
          </div>
        )}

        {/* Q10: Tri-State Interest Spectrum */}
        {stepId === 'q_interests' && (
          <>
            <div>
              <h2 className="font-display-ar text-[21px] sm:text-[23px] font-extrabold text-[#360D21] leading-snug">
                افرزي كل خطوة: تجربة حقيقية أم خيال فقط؟
              </h2>
              <p className="text-[11.5px] font-bold text-[#5E364A] mt-0.5">
                الخيال لا يُلزمكِ بالتطبيق — كوني واضحة تماماً مع نفسكِ.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {INTEREST_SPECTRUM_OPTIONS.map((opt) => {
                const current = draft.pickedNoneAll ? 'none' : draft.interestChoices[opt.id];
                return (
                  <div
                    key={opt.id}
                    className="ad-cut-tile bg-white border border-[#E8C5D2] p-3 flex flex-col gap-2"
                  >
                    <div>
                      <span className="text-[12.5px] font-extrabold text-[#360D21] block">
                        {opt.label}
                      </span>
                      <span className="text-[10.5px] font-bold text-[#6E4457]">{opt.subLabel}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'real', label: 'أجرّبه' },
                          { id: 'fantasy', label: 'خيال فقط' },
                          { id: 'none', label: 'لا يشدّني' },
                        ] as { id: InterestChoice; label: string }[]
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setInterest(opt.id, c.id)}
                          className={`min-h-[32px] rounded-[6px] border text-[11px] font-extrabold cursor-pointer transition-colors ${
                            current === c.id
                              ? c.id === 'real'
                                ? 'bg-[#C2185B] text-white border-[#C2185B]'
                                : c.id === 'fantasy'
                                  ? 'bg-[#8E184B] text-white border-[#8E184B]'
                                  : 'bg-[#F0E3E9] text-[#360D21] border-[#8E6576]'
                              : 'bg-[#FFFBFD] text-[#5E364A] border-[#E8C5D2]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  updateDraft((p) => ({
                    ...p,
                    pickedNoneAll: !p.pickedNoneAll,
                    interestChoices: !p.pickedNoneAll ? {} : p.interestChoices,
                  }));
                }}
                className={`min-h-[44px] px-3.5 ad-cut-tile border-2 text-[12px] font-extrabold cursor-pointer ${
                  draft.pickedNoneAll
                    ? 'bg-[#481B31] text-white border-[#481B31]'
                    : 'bg-[#FFF8FB] text-[#5E364A] border-[#DEC4CE]'
                }`}
              >
                {draft.pickedNoneAll
                  ? '✓ لا شيء من هذا يشدّني حالياً (سيختصر الأسئلة التالية)'
                  : 'لا شيء من هذا يشدّني حالياً'}
              </button>
            </div>
          </>
        )}

        {/* Q11: Explicit 4-State Separation (Curiosity ≠ Fantasy ≠ Desire ≠ Readiness) */}
        {stepId === 'q_quad_states' && (
          <>
            <div>
              <h2 className="font-display-ar text-[21px] sm:text-[23px] font-extrabold text-[#360D21] leading-snug [text-wrap:balance]">
                افصلي بين ٤ حالات لا تعني الشيء نفسه
              </h2>
              <p className="text-[11.5px] font-bold text-[#5E364A] mt-0.5">
                قد يكون الفضول أو الخيال مرتفعاً بينما الرغبة أو الاستعداد منخفضان — ولا نفترض أن أحدهما يعني الآخر.
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              {QUAD_STATE_DEFS.map((def) => {
                const isTouched = Boolean(draft.quadTouched[def.key]);
                return (
                  <div
                    key={def.key}
                    className="ad-cut-tile bg-white border border-[#E5BCCB] p-3 flex flex-col gap-1.5"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[13px] font-extrabold text-[#360D21]">{def.label}</span>
                        <span className="text-[10.5px] font-bold text-[#6E4457] block leading-snug">
                          {def.sub}
                        </span>
                      </div>
                      <span className="font-display-ar text-[19px] font-extrabold text-[#C2185B] shrink-0 tabular-nums-ar">
                        {isTouched ? `${toArabicDigits(draft.quadStates[def.key])}/١٠` : '—'}
                      </span>
                    </div>
                    <TactileScoreDial
                      min={1}
                      max={10}
                      value={draft.quadStates[def.key]}
                      touched={isTouched}
                      accent={def.key === 'readiness' || def.key === 'desire' ? 'plum' : 'crimson'}
                      lowLabel={def.lowLabel}
                      midLabel={def.midLabel}
                      highLabel={def.highLabel}
                      ariaLabel={def.label}
                      onChange={(n) =>
                        updateDraft((p) => ({
                          ...p,
                          quadStates: { ...p.quadStates, [def.key]: n },
                          quadTouched: { ...p.quadTouched, [def.key]: true },
                          desireFrequency: def.key === 'desire' ? n : p.desireFrequency,
                          touchedDesire: def.key === 'desire' ? true : p.touchedDesire,
                          undecidedSteps: clearUndecided(p, 'q_quad_states'),
                        }))
                      }
                    />
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Q12: Cold vs Hot Test */}
        {stepId === 'q_cold_hot' && (
          <>
            <h2 className="font-display-ar text-[22px] sm:text-[25px] font-extrabold text-[#360D21] leading-[1.38] [text-wrap:balance]">
              لو سُئلتِ الآن «على البارد» مقابل وسط ذروة قرب دافئ مع زوجكِ… هل يتغيّر رأيكِ؟
            </h2>
            <div className="flex flex-col gap-2.5">
              {COLD_HOT_OPTIONS.map((opt) => {
                const active = draft.coldHotShift === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updateDraft((p) => ({ ...p, coldHotShift: opt.id }));
                      window.setTimeout(() => goNext(), 160);
                    }}
                    className={`min-h-[60px] px-4 py-3 ad-cut-tile border-2 text-right flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#C2185B] text-white border-[#C2185B]'
                        : 'bg-white border-[#E8C5D2] text-[#360D21]'
                    }`}
                  >
                    <div>
                      <span className="text-[13px] font-extrabold block">{opt.label}</span>
                      <span className={`text-[11px] font-bold ${active ? 'text-white/85' : 'text-[#6E4457]'}`}>
                        {opt.sub}
                      </span>
                    </div>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q13: Honest One-Line Trigger */}
        {stepId === 'q_trigger_note' && (
          <>
            <h2 className="font-display-ar text-[23px] font-extrabold text-[#360D21] leading-[1.38]">
              بسطر واحد صريح:
              <span className="block text-[#8E184B] text-[18px] mt-1">
                «أكثر شيء يشدّني — أو يُبعدني — في الفكرة كلها هو…»
              </span>
            </h2>
            <textarea
              rows={3}
              value={draft.arousalTriggerNote}
              onChange={(e) => updateDraft((p) => ({ ...p, arousalTriggerNote: e.target.value }))}
              placeholder="اكتبي أول جملة صادقة بلا تنميق (اختياري)..."
              className="w-full ad-cut-tile border-2 border-[#E3B7C8] bg-white px-4 py-3 text-[13px] font-bold text-[#360D21] placeholder:text-[#9C7082] focus:outline-none focus:border-[#C2185B]"
            />
          </>
        )}

        {/* Q14: Top-3 Ranked Barriers (Replaces boring 6-slider wall!) */}
        {stepId === 'q_top3_rank' && (
          <>
            <div>
              <h2 className="font-display-ar text-[22px] sm:text-[24px] font-extrabold text-[#360D21] leading-snug">
                اختاري أقوى ٣ حواجز عندكِ بالترتيب (١ ← ٢ ← ٣)
              </h2>
              <p className="text-[12px] font-bold text-[#5E364A] mt-0.5">
                بدل تقييم الكل، ركّزي على ما يوقفكِ فعلاً. ({toArabicDigits(draft.topThreeRanked.length)} / ٣)
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {BRAKE_DEFINITIONS.map((b) => {
                const rankIdx = draft.topThreeRanked.indexOf(b.key);
                const isPicked = rankIdx >= 0;
                return (
                  <button
                    key={b.key}
                    type="button"
                    onClick={() => toggleTop3(b.key)}
                    className={`min-h-[54px] px-4 py-2.5 ad-cut-tile border-2 text-right flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      isPicked
                        ? 'bg-[#FFF0F5] border-[#C2185B] text-[#360D21]'
                        : 'bg-white border-[#E8C5D2] text-[#481B31]'
                    }`}
                  >
                    <span className="text-[13px] font-extrabold">{b.label}</span>
                    <span
                      className={`w-7 h-7 rounded-full text-[12px] font-extrabold flex items-center justify-center shrink-0 tabular-nums-ar ${
                        isPicked
                          ? 'bg-[#C2185B] text-white'
                          : 'border border-[#D8A5B8] text-[#9C7082]'
                      }`}
                    >
                      {isPicked ? toArabicDigits(rankIdx + 1) : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q15: Focused numeric #2 — ONLY for her ranked Top 3 + Explainable 1-Step High-Barrier Follow-Up! */}
        {stepId === 'q_top3_scores' && (
          <>
            <div>
              <h2 className="font-display-ar text-[21px] sm:text-[23px] font-extrabold text-[#360D21] leading-snug">
                كم شدّة كل واحد من أهم ٣ حواجز اخترتِها؟
              </h2>
              <p className="text-[11px] font-bold text-[#5E364A] mt-0.5">
                عند اختيار ٧/١٠ أو أكثر، يظهر سؤال متابعة سريع لفهم المصدر وهل تودّين مراجعته.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {draft.topThreeRanked.map((key, idx) => {
                const def = BRAKE_DEFINITIONS.find((b) => b.key === key);
                if (!def) return null;
                const touched = Boolean(draft.touchedBrakes[key]);
                const score = draft.brakes[key];
                const showFollowUp = touched && score >= 7;
                const follow = draft.barrierFollowUps[key];
                return (
                  <div
                    key={key}
                    className="ad-cut-tile bg-white border border-[#E5BCCB] p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-extrabold text-[#360D21]">
                        {toArabicDigits(idx + 1)}. {def.label}
                      </span>
                      <span className="font-display-ar text-[20px] font-extrabold text-[#C2185B] tabular-nums-ar">
                        {touched ? `${toArabicDigits(score)}/١٠` : '—'}
                      </span>
                    </div>
                    <TactileScoreDial
                      min={1}
                      max={10}
                      value={score}
                      touched={touched}
                      lowLabel="تأثير خفيف"
                      midLabel="شدّة متوسطة"
                      highLabel="تأثير قوي"
                      ariaLabel={def.label}
                      onChange={(n) =>
                        updateDraft((p) => {
                          const nextFollowUps = { ...p.barrierFollowUps };
                          if (n < 7 && nextFollowUps[key]) {
                            delete nextFollowUps[key];
                          }
                          return {
                            ...p,
                            brakes: { ...p.brakes, [key]: n },
                            touchedBrakes: { ...p.touchedBrakes, [key]: true },
                            barrierFollowUps: nextFollowUps,
                            undecidedSteps: clearUndecided(p, 'q_top3_scores'),
                          };
                        })
                      }
                    />
                    {showFollowUp && (
                      <div className="mt-1.5 pt-2.5 border-t border-[#F0D5E0] flex flex-col gap-2">
                        <span className="text-[10.5px] font-extrabold text-[#8E184B]">
                          متابعة سريعة (لأن شدّته {toArabicDigits(score)}/١٠): ما مصدره الأبرز؟
                        </span>
                        <div className="grid grid-cols-2 gap-1">
                          {BARRIER_SOURCE_OPTIONS.map((opt) => {
                            const active = follow?.source === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setBarrierFollowUp(key, { source: opt.id })}
                                className={`min-h-[32px] px-2 rounded-[6px] border text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                                  active
                                    ? 'bg-[#8E184B] text-white border-[#8E184B]'
                                    : 'bg-[#FFF8FB] text-[#481B31] border-[#E8C5D2]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                        <span className="text-[10.5px] font-extrabold text-[#5E364A]">
                          هل تودّين مراجعة هذا الحاجز؟
                        </span>
                        <div className="grid grid-cols-3 gap-1">
                          {BARRIER_REVIEW_OPTIONS.map((opt) => {
                            const active = follow?.reviewChoice === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setBarrierFollowUp(key, { reviewChoice: opt.id })}
                                className={`min-h-[32px] px-1.5 rounded-[6px] border text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                                  active
                                    ? opt.id === 'leave_as_is'
                                      ? 'bg-[#360D21] text-white border-[#360D21]'
                                      : 'bg-[#C2185B] text-white border-[#C2185B]'
                                    : 'bg-white text-[#481B31] border-[#E5BCCB]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Q16: Value vs Guilt Line */}
        {stepId === 'q_value_vs_guilt' && (
          <>
            <h2 className="font-display-ar text-[22px] sm:text-[24px] font-extrabold text-[#360D21] leading-[1.36]">
              بالنسبة للقناعة الشخصية والدينية… أين يقع خطّكِ الحقيقي؟
            </h2>
            <div className="flex flex-col gap-2.5">
              {VALUE_LINE_OPTIONS.map((opt) => {
                const active = draft.valueLine === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updateDraft((p) => ({ ...p, valueLine: opt.id }));
                      window.setTimeout(() => goNext(), 160);
                    }}
                    className={`min-h-[60px] px-4 py-3 ad-cut-tile border-2 text-right flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#C2185B] text-white border-[#C2185B]'
                        : 'bg-white border-[#E8C5D2] text-[#360D21]'
                    }`}
                  >
                    <div>
                      <span className="text-[13px] font-extrabold block">{opt.label}</span>
                      <span className={`text-[11px] font-bold ${active ? 'text-white/85' : 'text-[#6E4457]'}`}>
                        {opt.sub}
                      </span>
                    </div>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q17 (ADAPTIVE BRANCH): Guilt Origin */}
        {stepId === 'q_guilt_branch' && (
          <>
            <div>
              <span className="text-[11px] font-extrabold text-[#C2185B]">
                سؤال مخصّص لكِ لفصل الشعور بدقة
              </span>
              <h2 className="font-display-ar text-[22px] font-extrabold text-[#360D21] leading-[1.38] mt-1">
                هذا الشعور بالذنب حتى تجاه النظرة أو المساج الخارجي… من أين يأتي؟
              </h2>
            </div>
            <div className="flex flex-col gap-2.5">
              {(
                [
                  { id: 'my_conviction', label: 'قناعة شخصية أختارها اليوم بعقلي', sub: 'حدّ خاص أحب إبقاءه كما هو' },
                  { id: 'upbringing', label: 'صوت تربية وخجل قديم لم أراجعه', sub: 'إحساس تلقائي لا أعرف سببه الدقيق' },
                  { id: 'mixed', label: 'مزيج بين الاثنين', sub: 'أحتاج فصلهما بهدوء' },
                ] as const
              ).map((opt) => {
                const active = draft.guiltOrigin === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updateDraft((p) => ({ ...p, guiltOrigin: opt.id }));
                      window.setTimeout(() => goNext(), 160);
                    }}
                    className={`min-h-[60px] px-4 py-3 ad-cut-tile border-2 text-right flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#8E184B] text-white border-[#8E184B]'
                        : 'bg-white border-[#E8C5D2] text-[#360D21]'
                    }`}
                  >
                    <div>
                      <span className="text-[13px] font-extrabold block">{opt.label}</span>
                      <span className={`text-[11px] font-bold ${active ? 'text-white/85' : 'text-[#6E4457]'}`}>
                        {opt.sub}
                      </span>
                    </div>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q18: Body Tension Map */}
        {stepId === 'q_body_map' && (
          <>
            <div className="text-center">
              <h2 className="font-display-ar text-[21px] sm:text-[23px] font-extrabold text-[#360D21]">
                أين يسبقكِ جسمكِ ويشدّ عند التفكير بالقرب؟
              </h2>
              <p className="text-[11.5px] font-bold text-[#5E364A] mt-0.5">
                سنقارنها بنفس الخريطة في نهاية الجلسة.
              </p>
            </div>
            <InteractiveBodyMap
              selected={draft.bodyZonesBefore}
              onToggle={(key) => {
                onTapFeedback?.();
                updateDraft((p) => ({
                  ...p,
                  bodyCalmAll: false,
                  bodyZonesBefore: p.bodyZonesBefore.includes(key)
                    ? p.bodyZonesBefore.filter((k) => k !== key)
                    : [...p.bodyZonesBefore, key],
                }));
              }}
            />
            <button
              type="button"
              onClick={() =>
                updateDraft((p) => ({
                  ...p,
                  bodyCalmAll: !p.bodyCalmAll,
                  bodyZonesBefore: !p.bodyCalmAll ? [] : p.bodyZonesBefore,
                }))
              }
              className={`min-h-[40px] ad-cut-tile border text-[11.5px] font-extrabold cursor-pointer ${
                draft.bodyCalmAll
                  ? 'bg-[#EEF9F2] border-[#2E7D52] text-[#174A2E]'
                  : 'bg-white border-[#E5BCCB] text-[#5E364A]'
              }`}
            >
              {draft.bodyCalmAll ? '✓ ولا مكان — جسمي مرتاح' : 'ولا مكان — جسمي مرتاح'}
            </button>
          </>
        )}

        {/* Q19: Partner Trust Scenario */}
        {stepId === 'q_partner_trust' && (
          <>
            <h2 className="font-display-ar text-[22px] sm:text-[24px] font-extrabold text-[#360D21] leading-[1.38]">
              لو قلتِ لزوجكِ «نوقف الآن» في وسط لحظة قريبة… ماذا يحدث غالباً؟
            </h2>
            <div className="flex flex-col gap-2.5">
              {PARTNER_TRUST_OPTIONS.map((opt) => {
                const active = draft.partnerTrust === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      updateDraft((p) => ({ ...p, partnerTrust: opt.id }));
                      window.setTimeout(() => goNext(), 160);
                    }}
                    className={`min-h-[60px] px-4 py-3 ad-cut-tile border-2 text-right flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#C2185B] text-white border-[#C2185B]'
                        : 'bg-white border-[#E8C5D2] text-[#360D21]'
                    }`}
                  >
                    <div>
                      <span className="text-[13px] font-extrabold block">{opt.label}</span>
                      <span className={`text-[11px] font-bold ${active ? 'text-white/85' : 'text-[#6E4457]'}`}>
                        {opt.sub}
                      </span>
                    </div>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Q20: Partner Talk Style + Golden Safety Condition */}
        {stepId === 'q_partner_talk' && (
          <>
            <h2 className="font-display-ar text-[21px] sm:text-[23px] font-extrabold text-[#360D21] leading-snug">
              كيف تتكلمان عن هذا الموضوع حالياً؟
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {PARTNER_TALK_OPTIONS.map((opt) => {
                const active = draft.partnerTalkStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateDraft((p) => ({ ...p, partnerTalkStyle: opt.id }))}
                    className={`min-h-[40px] px-3.5 ad-cut-tile border text-[12px] font-extrabold cursor-pointer ${
                      active
                        ? 'bg-[#8E184B] text-white border-[#8E184B]'
                        : 'bg-white border-[#E5BCCB] text-[#360D21]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col gap-1.5 pt-2">
              <label className="text-[12.5px] font-extrabold text-[#8E184B]">
                «الشرط الواحد اللي لو ضمنتُه من زوجي، يرتاح بالي فوراً هو…»
              </label>
              <input
                type="text"
                value={draft.safetyCondition}
                onChange={(e) => updateDraft((p) => ({ ...p, safetyCondition: e.target.value }))}
                placeholder="مثلاً: البطء التام، مزلق دافئ، والتوقّف فوراً بلا زعل..."
                className="min-h-[48px] w-full ad-cut-tile border-2 border-[#E3B7C8] bg-white px-4 text-[13px] font-bold text-[#360D21] placeholder:text-[#9C7082] focus:outline-none focus:border-[#C2185B]"
              />
            </div>
          </>
        )}
      </div>

      {/* Neutral Non-Decision / Skip Controls (NEVER coerced to refusal or 1/10) */}
      <div className="flex flex-col gap-2 pt-2 border-t border-[#F0D6E1]">
        <div className="flex items-center justify-between gap-1 text-[10.5px]">
          <span className="font-bold text-[#6E4457] shrink-0">غير محسوم؟</span>
          <div className="flex flex-wrap justify-end gap-1">
            {UNDECIDED_OPTIONS.map((opt) => {
              const active = draft.undecidedSteps[stepId] === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => markUndecidedAndNext(opt.id)}
                  className={`min-h-[32px] px-2.5 rounded-[6px] text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#481B31] text-white'
                      : 'text-[#6E4457] hover:text-[#360D21] hover:bg-[#F7E8EF]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Clean Action Bar */}
        <div className="flex items-center gap-2">
          {safeIdx > 0 && (
            <button
              type="button"
              onClick={goPrev}
              className="min-h-[50px] px-4 ad-cut-tile border border-[#E5BCCB] bg-white text-[12.5px] font-extrabold text-[#360D21] inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              السابق
            </button>
          )}
          <button
            type="button"
            onClick={goNext}
            className={`min-h-[50px] flex-1 ad-cut-tile text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-all ${
              isLast
                ? 'bg-[#C2185B] shadow-[0_12px_26px_-12px_rgba(194,24,91,0.65)]'
                : 'bg-[#8E184B]'
            }`}
          >
            {isLast ? 'اكتشفي خريطتكِ الكاملة الآن' : 'التالي'}
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
