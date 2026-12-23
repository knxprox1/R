import React, { useEffect, useRef, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  Check,
  CheckCircle2,
  Hand,
  Pause,
  Play,
  Sparkles,
  Wind,
} from 'lucide-react';
import {
  ANCHOR_SPOT_LABELS,
  ANCHOR_WORD_PRESETS,
  BODY_TENSION_ZONES,
  IMAGERY_PACE_SECONDS,
  MOTIVATION_IMAGERY_SCENES,
  REFLEX_DRILL_SCENARIOS,
  type ImageryPace,
  type ProtocolDiagnosis,
  type ProtocolDraftState,
  type TrainStep,
} from '../../../data/magazineLiveProtocols';
import { toArabicDigits } from '../../../game/engine';
import type { ProtocolAudioApi } from './useProtocolAudio';
import { PelvicBreathWaveSvg, VoiceSwipeCard } from './ProtocolVisuals';

interface ProtocolTrainingPhaseProps {
  draft: ProtocolDraftState;
  diagnosis: ProtocolDiagnosis;
  pausedByShield: boolean;
  audio: ProtocolAudioApi;
  updateDraft: (updater: (prev: ProtocolDraftState) => ProtocolDraftState) => void;
  onFinishTraining: () => void;
  onScrollTop: () => void;
  onTapFeedback?: () => void;
  onAmbientHint?: (mode: 'normal' | 'calm' | 'tensing' | 'imagery') => void;
}

const TRAIN_NAV: readonly { id: TrainStep; label: string }[] = [
  { id: 1, label: '١. الأصوات' },
  { id: 2, label: '٢. المرساة' },
  { id: 3, label: '٣. التخيّل' },
  { id: 4, label: '٤. الحوض' },
  { id: 5, label: '٥. المحاكي' },
];

export function ProtocolTrainingPhase({
  draft,
  diagnosis,
  pausedByShield,
  audio,
  updateDraft,
  onFinishTraining,
  onScrollTop,
  onTapFeedback,
  onAmbientHint,
}: ProtocolTrainingPhaseProps) {
  const { playTone, speakArabic, stopSpeech, pulseHaptic } = audio;

  const [step1Hint, setStep1Hint] = useState<string | null>(null);

  // Step 2 — Guided 4-second exhale sync for Anchor conditioning
  const [anchorSyncSec, setAnchorSyncSec] = useState<number>(0);
  const anchorCompletingRef = useRef<boolean>(false);

  // Step 3 — Adaptive Imagery calibrated to her comfort tier
  const [activeSceneIdx, setActiveSceneIdx] = useState<number>(0);
  const [sceneRunning, setSceneRunning] = useState<boolean>(false);
  const [sceneElapsed, setSceneElapsed] = useState<number>(0);
  const [manualStepIdx, setManualStepIdx] = useState<number>(0);
  const [comfortTension, setComfortTension] = useState<number>(18);
  const [calmPauseActive, setCalmPauseActive] = useState<boolean>(false);
  const [calmSecLeft, setCalmSecLeft] = useState<number>(10);
  const sceneDoneRef = useRef<boolean>(false);
  const lastSpokenStepRef = useRef<string>('');

  // Step 4 — Press & Hold Somatic Release Orb
  const [isHoldingOrb, setIsHoldingOrb] = useState<boolean>(false);
  const [orbMode, setOrbMode] = useState<'idle' | 'tensing' | 'releasing'>('idle');
  const [orbProgress, setOrbProgress] = useState<number>(0);
  const [orbShortHint, setOrbShortHint] = useState<boolean>(false);
  const peakHapticFiredRef = useRef<boolean>(false);
  const releaseDoneFiredRef = useRef<boolean>(false);

  // Step 5 — Reflex 6-Second Simulator (persisted index)
  const [reflexSecLeft, setReflexSecLeft] = useState<number>(6);
  const [reflexPickedId, setReflexPickedId] = useState<string | null>(null);
  const [reflexTimedOut, setReflexTimedOut] = useState<boolean>(false);

  useEffect(() => {
    if (calmPauseActive) onAmbientHint?.('calm');
    else if (orbMode === 'tensing') onAmbientHint?.('tensing');
    else if (draft.trainStep === 3 && sceneRunning) onAmbientHint?.('imagery');
    else onAmbientHint?.('normal');
  }, [calmPauseActive, orbMode, draft.trainStep, sceneRunning, onAmbientHint]);

  useEffect(() => {
    if (!pausedByShield) return;
    setSceneRunning(false);
    setIsHoldingOrb(false);
    stopSpeech();
    if (orbMode === 'tensing') {
      setOrbMode('idle');
      setOrbProgress(0);
    }
  }, [pausedByShield, orbMode, stopSpeech]);

  // Step 2: 4-second exhale timer
  useEffect(() => {
    if (pausedByShield || draft.trainStep !== 2 || anchorSyncSec <= 0) return;
    const id = window.setInterval(() => setAnchorSyncSec((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [pausedByShield, draft.trainStep, anchorSyncSec]);

  useEffect(() => {
    if (anchorSyncSec === 0 && anchorCompletingRef.current) {
      anchorCompletingRef.current = false;
      playTone(528, 1.1, 0.04, 'triangle');
      pulseHaptic([28, 45, 28]);
      updateDraft((prev) => ({ ...prev, anchorRepsDone: prev.anchorRepsDone + 1 }));
    }
  }, [anchorSyncSec, playTone, pulseHaptic, updateDraft]);

  // Step 3: Imagery timer + optional Arabic voice narration
  const currentScene = MOTIVATION_IMAGERY_SCENES[activeSceneIdx] ?? MOTIVATION_IMAGERY_SCENES[0];
  const sceneTotalSec = IMAGERY_PACE_SECONDS[draft.imageryPace];
  const isManualPace = draft.imageryPace === 'manual';

  const activeStepIdx = isManualPace
    ? manualStepIdx
    : Math.min(
        currentScene.steps.length - 1,
        Math.floor(sceneElapsed / Math.max(1, sceneTotalSec / currentScene.steps.length))
      );

  // Speak current imagery sentence when running & step changes
  useEffect(() => {
    if (pausedByShield || calmPauseActive || draft.trainStep !== 3) return;
    if (!sceneRunning && !isManualPace) return;
    const key = `${currentScene.id}-${activeStepIdx}`;
    if (key !== lastSpokenStepRef.current) {
      lastSpokenStepRef.current = key;
      speakArabic(currentScene.steps[activeStepIdx]);
    }
  }, [pausedByShield, calmPauseActive, draft.trainStep, sceneRunning, isManualPace, currentScene, activeStepIdx, speakArabic]);

  // Instant calm pause timer
  useEffect(() => {
    if (pausedByShield || draft.trainStep !== 3 || !calmPauseActive) return;
    const id = window.setInterval(() => setCalmSecLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [pausedByShield, draft.trainStep, calmPauseActive]);

  useEffect(() => {
    if (calmPauseActive && calmSecLeft === 0) {
      setCalmPauseActive(false);
      setComfortTension(22);
      setCalmSecLeft(10);
      playTone(432, 1.0, 0.035, 'sine');
    }
  }, [calmPauseActive, calmSecLeft, playTone]);

  // Timed imagery progression
  useEffect(() => {
    if (pausedByShield || draft.trainStep !== 3 || calmPauseActive || !sceneRunning || isManualPace) {
      return;
    }
    const id = window.setInterval(() => setSceneElapsed((e) => Math.min(sceneTotalSec, e + 1)), 1000);
    return () => window.clearInterval(id);
  }, [pausedByShield, draft.trainStep, calmPauseActive, sceneRunning, isManualPace, sceneTotalSec]);

  useEffect(() => {
    if (isManualPace || sceneTotalSec <= 0 || draft.trainStep !== 3) return;
    const stepLen = sceneTotalSec / currentScene.steps.length;
    if (sceneRunning && (sceneElapsed === Math.round(stepLen) || sceneElapsed === Math.round(stepLen * 2))) {
      playTone(330, 1.2, 0.024, 'sine');
    }
    if (sceneElapsed >= sceneTotalSec && !sceneDoneRef.current) {
      sceneDoneRef.current = true;
      setSceneRunning(false);
      playTone(528, 1.4, 0.04, 'triangle');
      pulseHaptic([25, 45, 35]);
      updateDraft((prev) => ({
        ...prev,
        completedImageryIds: prev.completedImageryIds.includes(currentScene.id)
          ? prev.completedImageryIds
          : [...prev.completedImageryIds, currentScene.id],
        highestSafeImageryLevel: Math.max(prev.highestSafeImageryLevel, currentScene.level),
      }));
    }
  }, [sceneElapsed, sceneTotalSec, sceneRunning, isManualPace, draft.trainStep, currentScene, playTone, pulseHaptic, updateDraft]);

  const triggerCalmPause = () => {
    setSceneRunning(false);
    setCalmPauseActive(true);
    setCalmSecLeft(10);
    playTone(320, 3.6, 0.042, 'sine', 216);
    pulseHaptic([40, 60, 40]);
    speakArabic(`توقّفنا بهدوء. المسي ${ANCHOR_SPOT_LABELS[draft.anchorSpot]}، وخذي زفيراً طويلاً مع كلمة ${draft.anchorWord.trim() || 'أمان'}.`);
    updateDraft((prev) => ({ ...prev, rescueTriggersCount: prev.rescueTriggersCount + 1 }));
  };

  // Step 4: Release orb intervals
  useEffect(() => {
    if (pausedByShield || draft.trainStep !== 4) return;
    if (orbMode === 'tensing' && isHoldingOrb) {
      const id = window.setInterval(() => setOrbProgress((p) => Math.min(100, p + 3.35)), 100);
      return () => window.clearInterval(id);
    }
    if (orbMode === 'releasing') {
      const id = window.setInterval(() => setOrbProgress((p) => Math.max(0, p - 1.67)), 100);
      return () => window.clearInterval(id);
    }
  }, [pausedByShield, draft.trainStep, orbMode, isHoldingOrb]);

  useEffect(() => {
    if (orbMode === 'tensing' && orbProgress >= 100 && !peakHapticFiredRef.current) {
      peakHapticFiredRef.current = true;
      pulseHaptic([35, 45, 35]);
      playTone(396, 0.35, 0.032, 'triangle');
    }
  }, [orbMode, orbProgress, pulseHaptic, playTone]);

  useEffect(() => {
    if (orbMode === 'releasing' && orbProgress <= 0 && !releaseDoneFiredRef.current) {
      releaseDoneFiredRef.current = true;
      setOrbMode('idle');
      playTone(432, 1.2, 0.038, 'triangle');
      pulseHaptic(30);
      updateDraft((prev) => ({ ...prev, releaseRepsDone: prev.releaseRepsDone + 1 }));
    }
  }, [orbMode, orbProgress, playTone, pulseHaptic, updateDraft]);

  const handleOrbRelease = () => {
    if (orbMode !== 'tensing') return;
    setIsHoldingOrb(false);
    if (orbProgress < 80) {
      setOrbMode('idle');
      setOrbProgress(0);
      setOrbShortHint(true);
      return;
    }
    setOrbShortHint(false);
    releaseDoneFiredRef.current = false;
    setOrbMode('releasing');
    playTone(330, 5.2, 0.042, 'sine', 196);
    pulseHaptic([20, 40, 20]);
    speakArabic(`زفير طويل… أرخي الفكّ وقاع الحوض. ${draft.anchorWord.trim() || 'أمان'}.`);
  };

  // Step 5: Reflex simulator
  const safeReflexIdx = Math.min(draft.reflexIdx, REFLEX_DRILL_SCENARIOS.length - 1);
  const currentReflex = REFLEX_DRILL_SCENARIOS[safeReflexIdx] ?? REFLEX_DRILL_SCENARIOS[0];
  const allReflexDone = draft.reflexCompletedCount >= REFLEX_DRILL_SCENARIOS.length;

  useEffect(() => {
    if (pausedByShield || draft.trainStep !== 5 || reflexPickedId !== null || reflexTimedOut || allReflexDone) {
      return;
    }
    const id = window.setInterval(() => setReflexSecLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [pausedByShield, draft.trainStep, reflexPickedId, reflexTimedOut, allReflexDone]);

  useEffect(() => {
    if (draft.trainStep !== 5 || reflexPickedId !== null || allReflexDone || pausedByShield) return;
    if (reflexSecLeft === 0 && !reflexTimedOut) {
      setReflexTimedOut(true);
      pulseHaptic([30, 40, 30]);
    } else if (reflexSecLeft > 0 && reflexSecLeft < 6) {
      playTone(620, 0.05, 0.014, 'sine');
    }
  }, [reflexSecLeft, reflexTimedOut, reflexPickedId, allReflexDone, draft.trainStep, pausedByShield, playTone, pulseHaptic]);

  const switchStep = (next: TrainStep) => {
    onTapFeedback?.();
    stopSpeech();
    setSceneRunning(false);
    setCalmPauseActive(false);
    setIsHoldingOrb(false);
    setOrbMode('idle');
    setOrbProgress(0);
    setStep1Hint(null);
    lastSpokenStepRef.current = '';
    updateDraft((prev) => ({ ...prev, trainStep: next }));
    onScrollTop();
  };

  const orbSecLeft =
    orbMode === 'tensing'
      ? Math.max(0, Math.ceil(((100 - orbProgress) / 100) * 3))
      : Math.max(0, Math.ceil((orbProgress / 100) * 6));

  const sortedCount = diagnosis.voiceItems.filter((v) => Boolean(draft.voiceSorted[v.id])).length;

  return (
    <div className="flex flex-col gap-4">
      {/* 5-Station Clean Navigation */}
      <div className="grid grid-cols-5 gap-1 text-center">
        {TRAIN_NAV.map((s) => {
          const isActive = draft.trainStep === s.id;
          const isDone =
            (s.id === 1 && sortedCount > 0 && Boolean(draft.reframedRule.trim())) ||
            (s.id === 2 && draft.anchorRepsDone >= 3) ||
            (s.id === 3 && draft.completedImageryIds.length > 0) ||
            (s.id === 4 && draft.releaseRepsDone >= 3) ||
            (s.id === 5 && allReflexDone);
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => switchStep(s.id)}
              className={`min-h-[40px] px-0.5 ad-cut-tile border text-[10px] sm:text-[10.5px] font-extrabold cursor-pointer transition-colors flex flex-col items-center justify-center ${
                isActive
                  ? 'bg-[#8E184B] text-white border-[#8E184B]'
                  : isDone
                    ? 'bg-[#FFF0F5] border-[#D8A5B8] text-[#8E184B]'
                    : 'bg-white border-[#E5BCCB] text-[#360D21]'
              }`}
            >
              <span>{s.label}</span>
              {isDone && !isActive && <Check className="w-2.5 h-2.5 mt-0.5" />}
            </button>
          );
        })}
      </div>

      {/* STATION 1: Physical Voice Separator */}
      {draft.trainStep === 1 && (
        <article className="ad-cut-card ad-surface-porcelain border border-[#E7C0CF] p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-extrabold text-[#8E184B]">
                المحطة ١ من ٥ · فرز الأصوات
              </span>
              <h3 className="font-display-ar text-[20px] font-extrabold text-[#360D21] mt-0.5">
                افصلي صوتكِ الواعي عن صوت غيركِ
              </h3>
              <p className="text-[12px] font-bold text-[#5E364A] mt-0.5">
                اسحبي يميناً لما يعبّر عن قناعتكِ أنتِ، ويساراً لإزاحة كلام غيركِ خارج المساحة.
              </p>
            </div>
            <span className="text-[11px] font-extrabold text-[#8E184B] shrink-0 tabular-nums-ar">
              {toArabicDigits(sortedCount)}/{toArabicDigits(diagnosis.voiceItems.length)}
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {diagnosis.voiceItems.map((item) => (
              <VoiceSwipeCard
                key={item.id}
                item={item}
                bucket={draft.voiceSorted[item.id]}
                onSort={(id, bucket) => {
                  setStep1Hint(null);
                  pulseHaptic(bucket === 'others_dismissed' ? [25, 25] : 16);
                  playTone(bucket === 'others_dismissed' ? 280 : 480, 0.25, 0.032, 'triangle');
                  updateDraft((p) => ({
                    ...p,
                    voiceSorted: { ...p.voiceSorted, [id]: bucket },
                  }));
                }}
              />
            ))}
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-[#E6C5D1]/70">
            <label className="text-[12.5px] font-extrabold text-[#360D21]">
              اكتبي قاعدتكِ الشخصية بسطر واحد واضح:
            </label>
            <textarea
              rows={2}
              value={draft.reframedRule}
              onChange={(e) => {
                setStep1Hint(null);
                updateDraft((p) => ({ ...p, reframedRule: e.target.value }));
              }}
              placeholder="مثلاً: حدودي وراحتي وإيقاعي قراري أنا وحدي."
              className="w-full ad-cut-tile border-2 border-[#D8A5B8] bg-white px-3.5 py-2.5 text-[12.5px] font-bold text-[#360D21] focus:outline-none focus:border-[#C2185B]"
            />
            <div className="flex flex-wrap gap-1.5">
              {[
                'إيقاعي وراحتي بيدي وحدي.',
                'تجربة غيري ليست خريطة جسدي.',
                'الدفء والبطء والوضوح هم شرطي الدائم.',
              ].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setStep1Hint(null);
                    updateDraft((p) => ({ ...p, reframedRule: preset }));
                  }}
                  className="min-h-[34px] px-2.5 ad-cut-tile bg-white border border-[#E5BCCB] text-[11px] font-bold text-[#5E364A] cursor-pointer"
                >
                  + {preset}
                </button>
              ))}
            </div>
          </div>

          {step1Hint && (
            <p className="text-[11.5px] font-extrabold text-[#C2185B] bg-[#FFF0F5] border border-[#DFAAC0] ad-cut-tile px-3 py-2">
              {step1Hint}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              if (sortedCount === 0) {
                setStep1Hint('صنّفي جملة واحدة على الأقل (اسحبي يميناً أو يساراً) قبل المتابعة.');
                return;
              }
              if (!draft.reframedRule.trim()) {
                setStep1Hint('اكتبي قاعدتكِ الشخصية أو اختاري واحدة وعدّليها.');
                return;
              }
              switchStep(2);
            }}
            className="min-h-[50px] w-full ad-cut-tile bg-[#8E184B] text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            التالي: ضبط المرساة الحسية
            <ArrowLeft className="w-4 h-4" />
          </button>
        </article>
      )}

      {/* STATION 2: Sensory Anchor Builder (BEFORE Imagery) */}
      {draft.trainStep === 2 && (
        <article className="ad-cut-card ad-surface-porcelain border border-[#E7C0CF] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-[#8E184B] inline-flex items-center gap-1">
              <Anchor className="w-3.5 h-3.5" />
              المحطة ٢ من ٥ · ضبط المرساة
            </span>
            <span className="text-[11.5px] font-extrabold text-[#360D21] tabular-nums-ar">
              {toArabicDigits(Math.min(draft.anchorRepsDone, 3))} / ٣ تثبيت
            </span>
          </div>

          <div>
            <h3 className="font-display-ar text-[20px] font-extrabold text-[#360D21]">
              اختاري إشارتكِ السريعة للهدوء قبل التخيّل
            </h3>
            <p className="text-[12px] font-bold text-[#481B31] leading-[1.8] mt-0.5">
              نربط كلمتكِ بنقطة لمس وزفير بطيء (٤ ثوانٍ × ٣ مرات) لتكون جاهزة معكِ في أي لحظة.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ANCHOR_WORD_PRESETS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => updateDraft((p) => ({ ...p, anchorWord: w }))}
                className={`min-h-[38px] px-3 ad-cut-tile border text-[12px] font-extrabold cursor-pointer ${
                  draft.anchorWord === w
                    ? 'bg-[#C2185B] text-white border-[#C2185B]'
                    : 'bg-white border-[#E5BCCB] text-[#360D21]'
                }`}
              >
                {w}
              </button>
            ))}
          </div>

          <input
            type="text"
            maxLength={24}
            value={draft.anchorWord}
            onChange={(e) => updateDraft((p) => ({ ...p, anchorWord: e.target.value }))}
            placeholder="أو اكتبي كلمتكِ الخاصة..."
            className="min-h-[42px] w-full ad-cut-tile border border-[#E3B7C8] bg-white px-3 text-[12.5px] font-bold text-[#360D21] focus:outline-none focus:border-[#C2185B]"
          />

          <div className="grid grid-cols-3 gap-1.5">
            {(['belly', 'wrist', 'collarbone'] as const).map((spot) => (
              <button
                key={spot}
                type="button"
                onClick={() => updateDraft((p) => ({ ...p, anchorSpot: spot }))}
                className={`min-h-[42px] px-2 ad-cut-tile border text-[11.5px] font-extrabold cursor-pointer ${
                  draft.anchorSpot === spot
                    ? 'bg-[#8E184B] text-white border-[#8E184B]'
                    : 'bg-white border-[#EBCAD6] text-[#481B31]'
                }`}
              >
                {ANCHOR_SPOT_LABELS[spot]}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={anchorSyncSec > 0 || !draft.anchorWord.trim()}
            onClick={() => {
              anchorCompletingRef.current = true;
              setAnchorSyncSec(4);
              playTone(396, 3.8, 0.04, 'sine', 264);
              pulseHaptic(28);
              speakArabic(`زفير بطيء… ${draft.anchorWord.trim()}`);
            }}
            className={`min-h-[60px] w-full ad-cut-tile border-2 text-[12.5px] font-extrabold transition-all flex items-center justify-center px-4 text-center ${
              anchorSyncSec > 0
                ? 'bg-[#C2185B] text-white border-[#C2185B] cursor-wait'
                : draft.anchorRepsDone >= 3
                  ? 'bg-[#EEF9F2] text-[#174A2E] border-[#2E7D52] cursor-pointer'
                  : 'bg-[#FFF0F5] text-[#360D21] border-[#C2185B] cursor-pointer'
            }`}
          >
            {anchorSyncSec > 0 ? (
              <span className="inline-flex items-center gap-2">
                <Wind className="w-4 h-4 animate-pulse" />
                زفير بطيء… «{draft.anchorWord.trim()}» ({toArabicDigits(anchorSyncSec)}ث)
              </span>
            ) : draft.anchorRepsDone >= 3 ? (
              `✓ تم تثبيت «${draft.anchorWord.trim()}» عند ${ANCHOR_SPOT_LABELS[draft.anchorSpot]}`
            ) : (
              `المسي ${ANCHOR_SPOT_LABELS[draft.anchorSpot]} ← اضغطي لزفير ٤ ثوانٍ`
            )}
          </button>

          <button
            type="button"
            onClick={() => switchStep(3)}
            className="min-h-[50px] w-full ad-cut-tile bg-[#C2185B] text-white text-[13.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            التالي: مسرح التخيّل الهادئ (تخيّلي…)
            <ArrowLeft className="w-4 h-4" />
          </button>
        </article>
      )}

      {/* STATION 3: Velvet Imagery Theater + Optional Voice Narration */}
      {draft.trainStep === 3 && (
        <article className="ad-cut-card ad-surface-porcelain border border-[#E7C0CF] p-4 sm:p-5 flex flex-col gap-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-[#8E184B] inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              المحطة ٣ من ٥ · مسرح التخيّل
            </span>
            <span className="text-[10.5px] font-bold text-[#5E364A] tabular-nums-ar">
              نطاق راحتكِ المقترح: حتى {toArabicDigits(Math.max(1, diagnosis.recommendedMaxTier + 1))}/٥
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="font-extrabold text-[#5E364A]">الإيقاع:</span>
            <div className="flex gap-1">
              {(
                [
                  { id: 'balanced', label: '٣٦ث متوازن' },
                  { id: 'slow', label: '٤٨ث بطيء' },
                  { id: 'manual', label: 'يدوي' },
                ] as { id: ImageryPace; label: string }[]
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setSceneRunning(false);
                    setSceneElapsed(0);
                    setManualStepIdx(0);
                    sceneDoneRef.current = false;
                    lastSpokenStepRef.current = '';
                    updateDraft((prev) => ({ ...prev, imageryPace: p.id }));
                  }}
                  className={`min-h-[32px] px-2.5 ad-cut-tile border font-extrabold cursor-pointer ${
                    draft.imageryPace === p.id
                      ? 'bg-[#8E184B] text-white border-[#8E184B]'
                      : 'bg-white border-[#E5BCCB] text-[#360D21]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1">
            {MOTIVATION_IMAGERY_SCENES.map((sc, idx) => {
              const done = draft.completedImageryIds.includes(sc.id);
              const active = idx === activeSceneIdx;
              const beyondTier = sc.maxTierRequired > diagnosis.recommendedMaxTier;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setSceneRunning(false);
                    setCalmPauseActive(false);
                    setSceneElapsed(0);
                    setManualStepIdx(0);
                    sceneDoneRef.current = false;
                    lastSpokenStepRef.current = '';
                    setComfortTension(18);
                    setActiveSceneIdx(idx);
                  }}
                  className={`min-h-[42px] ad-cut-tile border text-[11px] font-extrabold cursor-pointer flex flex-col items-center justify-center ${
                    active
                      ? 'bg-[#C2185B] text-white border-[#C2185B]'
                      : done
                        ? 'bg-[#FFF0F5] text-[#8E184B] border-[#D8A5B8]'
                        : beyondTier
                          ? 'bg-[#F8F1F4] text-[#9C7082] border-[#E8D0DA]'
                          : 'bg-white text-[#360D21] border-[#EBCAD6]'
                  }`}
                >
                  <span>{toArabicDigits(sc.level)}</span>
                  {done && <Check className="w-3 h-3" />}
                </button>
              );
            })}
          </div>

          {calmPauseActive ? (
            <div className="ad-cut-tile bg-[#FFF0F5] border-2 border-[#C2185B] p-6 text-center flex flex-col items-center gap-3">
              <span className="text-[11px] font-extrabold text-[#C2185B]">
                استراحة تهدئة فورية · أوقفنا المشهد
              </span>
              <div className="w-24 h-24 rounded-full bg-white border-2 border-[#C2185B] flex flex-col items-center justify-center animate-pulse">
                <span className="font-display-ar text-[36px] leading-none font-extrabold text-[#360D21] tabular-nums-ar">
                  {toArabicDigits(calmSecLeft)}
                </span>
                <span className="text-[10px] font-bold text-[#8E184B]">زفير طويل</span>
              </div>
              <p className="text-[13px] font-extrabold text-[#360D21] leading-relaxed">
                المسي <strong className="text-[#C2185B]">{ANCHOR_SPOT_LABELS[draft.anchorSpot]}</strong> وردّدي مرساتكِ: «{draft.anchorWord.trim() || 'أمان'}»… وأسقطي الفكّ والكتفين.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCalmPauseActive(false);
                  setCalmSecLeft(10);
                  setComfortTension(20);
                }}
                className="min-h-[42px] px-4 ad-cut-tile bg-[#8E184B] text-white text-[12px] font-extrabold cursor-pointer"
              >
                ارتحتُ — العودة
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-b from-[#3A1024] via-[#4D1530] to-[#300B1D] text-[#FFF7FA] border border-[#8E184B] p-5 sm:p-6 flex flex-col gap-4 min-h-[250px] justify-between shadow-[0_20px_42px_-20px_rgba(48,11,29,0.8)]">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-60 h-60 rounded-full transition-all duration-[3500ms] ${
                    sceneRunning ? 'scale-125 opacity-45' : 'scale-95 opacity-22'
                  }`}
                  style={{
                    background:
                      'radial-gradient(circle, rgba(244,143,177,0.58) 0%, rgba(194,24,91,0) 70%)',
                  }}
                />
                <div className="relative z-10 flex items-center justify-between text-[10.5px]">
                  <span className="font-extrabold text-[#F8BBD0]">{currentScene.badge}</span>
                  <span className="font-extrabold text-white/85 tabular-nums-ar">
                    {isManualPace
                      ? `${toArabicDigits(manualStepIdx + 1)} / ${toArabicDigits(currentScene.steps.length)}`
                      : `${toArabicDigits(sceneElapsed)} / ${toArabicDigits(sceneTotalSec)}ث`}
                  </span>
                </div>
                <h4 className="relative z-10 font-display-ar text-[19px] font-extrabold text-white leading-snug">
                  {currentScene.title}
                </h4>
                <p className="relative z-10 text-[14px] font-bold text-[#FFEBF2] leading-[2.1]">
                  {currentScene.steps[activeStepIdx]}
                </p>
                <div className="relative z-10 flex flex-col gap-2">
                  <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#F48FB1] transition-all duration-700"
                      style={{
                        width: isManualPace
                          ? `${Math.round(((manualStepIdx + 1) / currentScene.steps.length) * 100)}%`
                          : `${Math.round((sceneElapsed / Math.max(1, sceneTotalSec)) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-[11px] font-extrabold text-[#F8BBD0]">
                    {draft.completedImageryIds.includes(currentScene.id) && !sceneRunning
                      ? `✓ ${currentScene.closingAnchor}`
                      : currentScene.exhaleCue}
                  </p>
                </div>
              </div>

              <div className="ad-cut-tile bg-[#FFF3F7] border border-[#E5BACB] p-3 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-extrabold text-[#360D21]">مؤشّر راحتكِ الآن:</span>
                  <button
                    type="button"
                    onClick={triggerCalmPause}
                    className="text-[11px] font-extrabold text-[#C2185B] underline cursor-pointer"
                  >
                    تهدئة فورية الآن
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={comfortTension}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setComfortTension(v);
                    if (v >= 68 && !calmPauseActive) triggerCalmPause();
                  }}
                  aria-label="مؤشر الراحة أثناء التخيّل"
                  className="w-full accent-[#C2185B] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-bold text-[#5E364A]">
                  <span>مرتاحة وهادئة</span>
                  <span>شدّ (توقف وتهدئة تلقائية)</span>
                </div>
              </div>

              {isManualPace ? (
                <button
                  type="button"
                  onClick={() => {
                    onTapFeedback?.();
                    if (manualStepIdx < currentScene.steps.length - 1) {
                      setManualStepIdx((i) => i + 1);
                      playTone(330, 1.0, 0.025, 'sine');
                    } else {
                      playTone(528, 1.3, 0.04, 'triangle');
                      pulseHaptic([25, 45, 35]);
                      updateDraft((p) => ({
                        ...p,
                        completedImageryIds: p.completedImageryIds.includes(currentScene.id)
                          ? p.completedImageryIds
                          : [...p.completedImageryIds, currentScene.id],
                        highestSafeImageryLevel: Math.max(p.highestSafeImageryLevel, currentScene.level),
                      }));
                      if (activeSceneIdx < MOTIVATION_IMAGERY_SCENES.length - 1) {
                        setActiveSceneIdx((i) => i + 1);
                        setManualStepIdx(0);
                        lastSpokenStepRef.current = '';
                      }
                    }
                  }}
                  className="min-h-[48px] w-full ad-cut-tile bg-[#C2185B] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {manualStepIdx < currentScene.steps.length - 1
                    ? 'السطر التالي بهدوء'
                    : activeSceneIdx < MOTIVATION_IMAGERY_SCENES.length - 1
                      ? 'المشهد التالي'
                      : 'إتمام المشهد الأخير ✓'}
                  <ArrowLeft className="w-4 h-4" />
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      if (sceneElapsed >= sceneTotalSec) {
                        setSceneElapsed(0);
                        sceneDoneRef.current = false;
                        lastSpokenStepRef.current = '';
                      }
                      if (sceneRunning) stopSpeech();
                      setSceneRunning((r) => !r);
                      playTone(294, 1.2, 0.03, 'sine');
                    }}
                    className="min-h-[48px] flex-1 ad-cut-tile bg-[#C2185B] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {sceneRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {sceneRunning
                      ? 'إيقاف مؤقت'
                      : sceneElapsed >= sceneTotalSec
                        ? 'إعادة المشهد'
                        : 'ابدئي التخيّل (أغمضي عينيكِ)'}
                  </button>
                  {activeSceneIdx < MOTIVATION_IMAGERY_SCENES.length - 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        setSceneRunning(false);
                        setSceneElapsed(0);
                        sceneDoneRef.current = false;
                        lastSpokenStepRef.current = '';
                        setActiveSceneIdx((i) => i + 1);
                      }}
                      className="min-h-[48px] px-3.5 ad-cut-tile border border-[#D8A5B8] bg-white text-[12px] font-extrabold text-[#360D21] cursor-pointer"
                    >
                      التالي
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => switchStep(4)}
            className="min-h-[48px] w-full ad-cut-tile bg-[#8E184B] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            التالي: تدريب استرخاء الحوض
            <ArrowLeft className="w-4 h-4" />
          </button>
        </article>
      )}

      {/* STATION 4: Press & Hold Pelvic Release Orb */}
      {draft.trainStep === 4 && (
        <article className="ad-cut-card ad-surface-porcelain border border-[#E7C0CF] p-5 flex flex-col items-center text-center gap-4">
          <div className="w-full flex items-center justify-between text-[11px]">
            <span className="font-extrabold text-[#8E184B]">المحطة ٤ من ٥ · استرخاء الحوض</span>
            <span className="font-extrabold text-[#360D21] tabular-nums-ar">
              {toArabicDigits(draft.releaseRepsDone)} / ٣ تكرارات
            </span>
          </div>

          <h3 className="font-display-ar text-[20px] font-extrabold text-[#360D21]">
            تمرين «اقبضي ٣ث… ثم اتركي ٦ث»
          </h3>
          <p className="text-[12px] font-bold text-[#481B31] leading-[1.8]">
            اضغطي مطوّلاً <strong className="text-[#360D21]">٣ ثوانٍ كاملة</strong> مع شدّ خفيف ← ثم <strong className="text-[#C2185B]">ارفعي إصبعكِ</strong> وأرخي الفكّ وقاع الحوض تماماً مع زفير <strong className="text-[#360D21]">٦ ثوانٍ</strong>.
          </p>
          <p className="text-[11px] font-bold text-[#6E4457] leading-[1.7] max-w-sm">
            ملاحظة مهمّة: إذا كنتِ تشعرين حالياً بشدّ مرتفع أو انزعاج في قاع الحوض، اكتفي بالزفير الطويل والإرخاء فقط دون أي انقباض.
          </p>

          {draft.bodyZonesBefore.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1">
              {draft.bodyZonesBefore.map((zk) => {
                const def = BODY_TENSION_ZONES.find((z) => z.key === zk);
                return def ? (
                  <span key={zk} className="px-2 py-0.5 ad-cut-tile bg-[#FFF0F5] border border-[#E2B0C3] text-[10.5px] font-extrabold text-[#8E184B]">
                    هدفكِ: {def.shortLabel}
                  </span>
                ) : null;
              })}
            </div>
          )}

          <button
            type="button"
            onPointerDown={(e) => {
              if (orbMode === 'releasing') return;
              e.currentTarget.setPointerCapture(e.pointerId);
              peakHapticFiredRef.current = false;
              setOrbShortHint(false);
              setIsHoldingOrb(true);
              setOrbMode('tensing');
              setOrbProgress(6);
              playTone(220, 2.8, 0.038, 'sine', 330);
              pulseHaptic(30);
            }}
            onPointerUp={handleOrbRelease}
            onPointerCancel={handleOrbRelease}
            className="relative w-[206px] h-[206px] rounded-full select-none touch-none flex items-center justify-center cursor-pointer my-1"
          >
            <div
              className="absolute inset-0 rounded-full transition-transform duration-150"
              style={{
                background: `conic-gradient(${
                  orbMode === 'tensing'
                    ? orbProgress >= 80
                      ? '#2E7D52'
                      : '#C2185B'
                    : '#8E184B'
                } ${orbProgress * 3.6}deg, #F3D4E0 0deg)`,
                transform: `scale(${orbMode === 'tensing' ? 0.91 : 1.04})`,
              }}
            />
            <div className="relative z-10 w-[174px] h-[174px] rounded-full bg-white flex flex-col items-center justify-center px-3 shadow-inner">
              <Hand className="w-6 h-6 mb-1 text-[#C2185B]" />
              {orbMode === 'idle' && (
                <>
                  <span className="font-display-ar text-[15px] font-extrabold text-[#360D21]">
                    اضغطي مطوّلاً هنا
                  </span>
                  <span className="text-[10.5px] font-bold text-[#5E364A]">
                    ٣ ثوانٍ حتى تخضرّ الحلقة
                  </span>
                </>
              )}
              {orbMode === 'tensing' && (
                <>
                  <span className="font-display-ar text-[32px] leading-none font-extrabold text-[#C2185B] tabular-nums-ar">
                    {orbProgress >= 85 ? 'ارفعي!' : toArabicDigits(orbSecLeft)}
                  </span>
                  <span className="text-[11px] font-extrabold text-[#360D21] mt-1">
                    {orbProgress >= 85 ? 'اتركي الآن مع الزفير' : 'استمرّي بالضغط…'}
                  </span>
                </>
              )}
              {orbMode === 'releasing' && (
                <>
                  <span className="font-display-ar text-[32px] leading-none font-extrabold text-[#8E184B] tabular-nums-ar">
                    {toArabicDigits(orbSecLeft)}
                  </span>
                  <span className="text-[11px] font-extrabold text-[#481B31] mt-1">
                    زفير… «{draft.anchorWord.trim() || 'أمان'}»
                  </span>
                </>
              )}
            </div>
          </button>

          <PelvicBreathWaveSvg mode={orbMode} progress={orbProgress} />

          {orbMode === 'idle' && (
            <button
              type="button"
              onClick={() => {
                setOrbShortHint(false);
                releaseDoneFiredRef.current = false;
                setOrbProgress(100);
                setOrbMode('releasing');
                playTone(352, 5.2, 0.04, 'sine', 220);
                pulseHaptic([24, 40, 24]);
                speakArabic('زفير بطيء ست ثوانٍ… أرخي الفك وقاع الحوض دون أي انقباض');
              }}
              className="min-h-[38px] px-3.5 ad-cut-tile bg-[#FFF8FB] border border-[#E5BCCB] text-[11.5px] font-extrabold text-[#5E364A] cursor-pointer"
            >
              بديل بنقرة واحدة: زفير وإرخاء ٦ث فقط (بدون انقباض)
            </button>
          )}

          {orbShortHint && (
            <p className="text-[11.5px] font-extrabold text-[#C2185B] bg-[#FFF0F5] border border-[#DFAAC0] ad-cut-tile px-3 py-1.5">
              استمرّي بالضغط حتى تخضرّ الحلقة (حوالي ٣ ثوانٍ) ليُحتسب التكرار.
            </p>
          )}

          <button
            type="button"
            onClick={() => switchStep(5)}
            className="min-h-[48px] w-full ad-cut-tile bg-[#8E184B] text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            التالي: محاكي اللحظة الحقيقية
            <ArrowLeft className="w-4 h-4" />
          </button>
        </article>
      )}

      {/* STATION 5: 6-Second Reflex Simulator */}
      {draft.trainStep === 5 && (
        <div className="flex flex-col gap-3.5">
          <article className="ad-cut-card ad-surface-porcelain border border-[#E7C0CF] p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-[#8E184B]">
                المحطة ٥ من ٥ · محاكي اللحظة الحقيقية
              </span>
              <span className="text-[11.5px] font-extrabold text-[#C2185B] tabular-nums-ar">
                {toArabicDigits(draft.reflexScore)} / {toArabicDigits(REFLEX_DRILL_SCENARIOS.length)}
              </span>
            </div>

            {allReflexDone ? (
              <div className="ad-cut-tile bg-[#FFF0F5] border border-[#DFAAC0] p-5 text-center flex flex-col gap-2">
                <CheckCircle2 className="w-8 h-8 text-[#8E184B] mx-auto" />
                <p className="font-display-ar text-[17px] font-extrabold text-[#360D21]">
                  أتممتِ المحاكي ({toArabicDigits(draft.reflexScore)} / {toArabicDigits(REFLEX_DRILL_SCENARIOS.length)})
                </p>
                <p className="text-[12px] font-bold text-[#481B31]">
                  استجاباتكِ السريعة وجملكِ الواضحة جاهزة الآن.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-[11px] font-extrabold">
                  <span className="text-[#5E364A]">
                    موقف {toArabicDigits(safeReflexIdx + 1)} من {toArabicDigits(REFLEX_DRILL_SCENARIOS.length)}
                  </span>
                  <span className="text-[#C2185B] tabular-nums-ar">{toArabicDigits(reflexSecLeft)} ث</span>
                </div>
                <div className="h-1.5 w-full bg-[#F5DDE6] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#C2185B] transition-all duration-700"
                    style={{ width: `${(reflexSecLeft / currentReflex.timerSec) * 100}%` }}
                  />
                </div>
                <p className="text-[13.5px] font-extrabold text-[#360D21] leading-relaxed">
                  {currentReflex.situation}
                </p>
                <div className="flex flex-col gap-1.5">
                  {currentReflex.options.map((opt) => {
                    const picked = reflexPickedId === opt.id;
                    const show = reflexPickedId !== null || reflexTimedOut;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={show}
                        onClick={() => {
                          setReflexPickedId(opt.id);
                          if (opt.isOptimal) {
                            playTone(587, 0.45, 0.04, 'triangle');
                            pulseHaptic(22);
                            updateDraft((p) => ({ ...p, reflexScore: p.reflexScore + 1 }));
                          } else {
                            playTone(210, 0.3, 0.032, 'sine');
                          }
                        }}
                        className={`min-h-[46px] px-3.5 py-2.5 ad-cut-tile border text-right text-[12px] font-extrabold cursor-pointer ${
                          show && opt.isOptimal
                            ? 'bg-[#EEF9F2] border-[#2E7D52] text-[#174A2E]'
                            : show && picked && !opt.isOptimal
                              ? 'bg-[#FFF0F3] border-[#C2185B] text-[#8E184B]'
                              : 'bg-white border-[#EBCAD6] text-[#360D21]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {(reflexPickedId !== null || reflexTimedOut) && (
                  <div className="ad-cut-tile bg-[#FFF3F7] border border-[#E5BACB] p-3 flex flex-col gap-2">
                    <p className="text-[12px] font-bold text-[#360D21]">
                      {reflexTimedOut
                        ? 'انتهى الوقت — راجعي الخيار الأدق بالأخضر.'
                        : currentReflex.options.find((o) => o.id === reflexPickedId)?.feedback}
                    </p>
                    <p className="text-[11.5px] font-extrabold text-[#8E184B]">
                      جملتكِ الجاهزة: «{currentReflex.spokenPhrase}»
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const nextIdx = Math.min(REFLEX_DRILL_SCENARIOS.length - 1, safeReflexIdx + 1);
                        updateDraft((p) => ({
                          ...p,
                          reflexCompletedCount: p.reflexCompletedCount + 1,
                          reflexIdx: nextIdx,
                        }));
                        setReflexSecLeft(6);
                        setReflexPickedId(null);
                        setReflexTimedOut(false);
                      }}
                      className="min-h-[40px] ad-cut-tile bg-[#8E184B] text-white text-[12px] font-extrabold cursor-pointer"
                    >
                      {safeReflexIdx < REFLEX_DRILL_SCENARIOS.length - 1 ? 'الموقف التالي' : 'إنهاء المحاكي'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </article>

          <button
            type="button"
            onClick={onFinishTraining}
            className="min-h-[52px] w-full ad-cut-tile bg-[#C2185B] text-white font-display-ar text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_26px_-12px_rgba(194,24,91,0.65)]"
          >
            عرض خريطتكِ وخطة الخطوة الأولى
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
