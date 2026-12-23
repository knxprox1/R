import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  KeyRound,
  Pause,
  Play,
  RotateCw,
  ScrollText,
  Sparkles,
  Stamp,
} from 'lucide-react';
import { REAR_PLEASURE_ZONES } from '../../forbidden-door/bodyPleasureData.ts';
import { ANAL_NIGHT_DARES } from '../../forbidden-door/liberationEngineData.ts';
import { ANAL_DECONSTRUCT_CARDS } from '../../forbidden-door/stage1Data.ts';
import { ANAL_FANTASY_SCENES } from '../../forbidden-door/stage2Data.ts';
import { ANAL_VOICE_PHRASES } from '../../forbidden-door/stage3Data.ts';
import type {
  ArousalMoodPulse,
  FantasySceneId,
  ForbiddenDoorState,
  IgnitionMode,
  KnotId,
} from '../../forbidden-door/types.ts';
import {
  ArchCrownOrnament,
  CornerRoseFiligree,
  RoseDivider,
  RoseStarOrnament,
} from '../RoseFiligree.tsx';
import { DOOR_ARTWORK_MAP, SCENE_ARTWORK_MAP, type RitualDoorId } from './artworkMap.ts';
import { getForbiddenDoorTheme, toArabicDigits, usePrefersReducedMotion } from './themeTokens.ts';
import { useCopyAction } from './useCopyAction.ts';

interface DoorMeta {
  id: RitualDoorId;
  order: number;
  title: string;
  subtitle: string;
  ctaLabel: string;
}

const DOORS: readonly DoorMeta[] = [
  {
    id: 'masks',
    order: 1,
    title: 'باب القناع',
    subtitle: 'اكشفي العقدة واختاري تحوّلكِ',
    ctaLabel: 'افتحي باب القناع',
  },
  {
    id: 'body',
    order: 2,
    title: 'باب الجسد',
    subtitle: 'إيقاع نفسٍ دافئ وخريطة اللذة',
    ctaLabel: 'افتحي باب الجسد',
  },
  {
    id: 'fantasy',
    order: 3,
    title: 'باب الخيال',
    subtitle: 'مشهدٌ سينمائيّ تختارين نهايته',
    ctaLabel: 'افتحي باب الخيال',
  },
  {
    id: 'whisper',
    order: 4,
    title: 'باب الهمس',
    subtitle: 'جملةٌ واحدة تشعل الليلة بصوتكِ',
    ctaLabel: 'افتحي باب الهمس',
  },
  {
    id: 'dare',
    order: 5,
    title: 'باب الرهان',
    subtitle: 'عجلة القدر وتحدّي الليلة المختوم',
    ctaLabel: 'افتحي باب الرهان',
  },
] as const;

const IGNITION_OPTIONS: readonly { id: IgnitionMode; label: string }[] = [
  { id: 'solo', label: 'خلوة فردية' },
  { id: 'tonight-couple', label: 'ليلة مع زوجكِ' },
  { id: 'deepen', label: 'تعميق وتنويع' },
];

const MOOD_OPTIONS: readonly { id: ArousalMoodPulse; label: string }[] = [
  { id: 'curiosity', label: 'فضول' },
  { id: 'ignition', label: 'اشتعال' },
  { id: 'peak', label: 'ذروة' },
  { id: 'melt', label: 'ذوبان' },
];

const BREATH_PHASES = [
  { label: 'شهيق دافئ', seconds: 4, scale: 'scale-110' },
  { label: 'ثبات هادئ', seconds: 2, scale: 'scale-110' },
  { label: 'زفير طويل', seconds: 6, scale: 'scale-90' },
] as const;

export interface RitualGameExperienceProps {
  state: ForbiddenDoorState;
  onSetIgnitionMode: (mode: IgnitionMode) => void;
  onSetMoodPulse: (mood: ArousalMoodPulse) => void;
  onSelectKnotChoice: (knotId: KnotId, choiceId: string) => void;
  onMarkHotspotExplored: (zoneId: string) => void;
  onSelectFantasyBranch: (sceneId: FantasySceneId, branchId: string) => void;
  onToggleVoiceFavorite: (phraseId: string) => void;
  onToggleAcceptDare: (dareId: string) => void;
  onToggleSealCharter: () => void;
  onOpenLibrary: () => void;
  onResetProgress: () => void;
  confirmReset: boolean;
  onSetConfirmReset: (next: boolean) => void;
  onTapFeedback?: () => void;
}

type GameView = 'map' | 'door' | 'folio';

export const RitualGameExperience: React.FC<RitualGameExperienceProps> = ({
  state,
  onSetIgnitionMode,
  onSetMoodPulse,
  onSelectKnotChoice,
  onMarkHotspotExplored,
  onSelectFantasyBranch,
  onToggleVoiceFavorite,
  onToggleAcceptDare,
  onToggleSealCharter,
  onOpenLibrary,
  onResetProgress,
  confirmReset,
  onSetConfirmReset,
  onTapFeedback,
}) => {
  const t = getForbiddenDoorTheme(state.candlelightMode);
  const reducedMotion = usePrefersReducedMotion();
  const { copiedId, copyText } = useCopyAction(2000);

  const [view, setView] = useState<GameView>('map');
  const [activeDoorId, setActiveDoorId] = useState<RitualDoorId>('masks');
  const [curtainOpen, setCurtainOpen] = useState<boolean>(false);

  // Per-door active card cursors
  const [maskIdx, setMaskIdx] = useState<number>(0);
  const [zoneIdx, setZoneIdx] = useState<number>(0);
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [whisperIdx, setWhisperIdx] = useState<number>(0);
  const [dareIdx, setDareIdx] = useState<number>(0);

  // Breathing orb state for Door 2
  const [breathRunning, setBreathRunning] = useState<boolean>(false);
  const [breathPhaseIdx, setBreathPhaseIdx] = useState<number>(0);
  const [breathRemaining, setBreathRemaining] = useState<number>(BREATH_PHASES[0].seconds);

  // Spinning wheel state for Door 5
  const dareCount = ANAL_NIGHT_DARES.length;
  const sliceDeg = 360 / dareCount;
  const [wheelDeg, setWheelDeg] = useState<number>(() => -sliceDeg / 2);
  const [wheelSpinning, setWheelSpinning] = useState<boolean>(false);
  const spinTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!breathRunning) return;
    const timer = window.setInterval(() => {
      setBreathRemaining((prev) => {
        if (prev > 1) return prev - 1;
        setBreathPhaseIdx((curr) => {
          const next = (curr + 1) % BREATH_PHASES.length;
          setBreathRemaining(BREATH_PHASES[next].seconds);
          return next;
        });
        return prev;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathRunning]);

  const litMap = useMemo<Record<RitualDoorId, boolean>>(
    () => ({
      masks: state.flippedKnotIds.length > 0,
      body: state.exploredHotspotIds.length > 0,
      fantasy: Object.keys(state.fantasyBranchChoices).length > 0,
      whisper: state.practicedPhraseIds.length > 0,
      dare: state.acceptedDareIds.length > 0,
    }),
    [
      state.flippedKnotIds.length,
      state.exploredHotspotIds.length,
      state.fantasyBranchChoices,
      state.practicedPhraseIds.length,
      state.acceptedDareIds.length,
    ]
  );

  const litKeysCount = useMemo(
    () => DOORS.filter((d) => litMap[d.id]).length,
    [litMap]
  );

  const nextUnlitDoor = useMemo(
    () => DOORS.find((d) => !litMap[d.id]) ?? DOORS[0],
    [litMap]
  );

  const activeDoorMeta = DOORS.find((d) => d.id === activeDoorId) ?? DOORS[0];
  const activeDoorOrderIdx = DOORS.findIndex((d) => d.id === activeDoorId);
  const nextDoorAfterActive = DOORS[(activeDoorOrderIdx + 1) % DOORS.length];

  const openDoor = (doorId: RitualDoorId) => {
    onTapFeedback?.();
    setActiveDoorId(doorId);
    setCurtainOpen(doorId === 'dare');
    setBreathRunning(false);
    setView('door');
  };

  const openNextDoorFromActive = () => {
    onTapFeedback?.();
    if (litKeysCount === DOORS.length) {
      setView('folio');
      return;
    }
    if (activeDoorOrderIdx === DOORS.length - 1) {
      setView('folio');
      return;
    }
    openDoor(nextDoorAfterActive.id);
  };

  const dealNextCard = () => {
    onTapFeedback?.();
    setCurtainOpen(false);
    if (activeDoorId === 'masks') {
      setMaskIdx((i) => (i + 1) % ANAL_DECONSTRUCT_CARDS.length);
    } else if (activeDoorId === 'body') {
      setZoneIdx((i) => (i + 1) % REAR_PLEASURE_ZONES.length);
    } else if (activeDoorId === 'fantasy') {
      setSceneIdx((i) => (i + 1) % ANAL_FANTASY_SCENES.length);
    } else if (activeDoorId === 'whisper') {
      setWhisperIdx((i) => (i + 1) % ANAL_VOICE_PHRASES.length);
    } else {
      setDareIdx((i) => (i + 1) % ANAL_NIGHT_DARES.length);
    }
  };

  const dealPrevCard = () => {
    onTapFeedback?.();
    setCurtainOpen(false);
    if (activeDoorId === 'masks') {
      setMaskIdx((i) => (i - 1 + ANAL_DECONSTRUCT_CARDS.length) % ANAL_DECONSTRUCT_CARDS.length);
    } else if (activeDoorId === 'body') {
      setZoneIdx((i) => (i - 1 + REAR_PLEASURE_ZONES.length) % REAR_PLEASURE_ZONES.length);
    } else if (activeDoorId === 'fantasy') {
      setSceneIdx((i) => (i - 1 + ANAL_FANTASY_SCENES.length) % ANAL_FANTASY_SCENES.length);
    } else if (activeDoorId === 'whisper') {
      setWhisperIdx((i) => (i - 1 + ANAL_VOICE_PHRASES.length) % ANAL_VOICE_PHRASES.length);
    } else {
      setDareIdx((i) => (i - 1 + ANAL_NIGHT_DARES.length) % ANAL_NIGHT_DARES.length);
    }
  };

  const spinDareWheel = () => {
    if (wheelSpinning) return;
    onTapFeedback?.();
    const candidates = ANAL_NIGHT_DARES.map((_, idx) => idx).filter((idx) => idx !== dareIdx);
    const nextIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
    const targetAngle = 360 - nextIdx * sliceDeg - sliceDeg / 2;

    if (reducedMotion) {
      setDareIdx(nextIdx);
      setWheelDeg(targetAngle);
      return;
    }

    setWheelSpinning(true);
    const nextTotal = wheelDeg + 1440 + ((targetAngle - (wheelDeg % 360) + 360) % 360);
    setWheelDeg(nextTotal);
    spinTimerRef.current = window.setTimeout(() => {
      setDareIdx(nextIdx);
      setWheelSpinning(false);
      spinTimerRef.current = null;
    }, 950);
  };

  // Current Door Items
  const currentKnot = ANAL_DECONSTRUCT_CARDS[maskIdx] ?? ANAL_DECONSTRUCT_CARDS[0];
  const selectedKnotChoiceId = state.knotSelections[currentKnot.id];
  const selectedKnotChoice = currentKnot.shiftChoices.find((c) => c.id === selectedKnotChoiceId);

  const currentZone = REAR_PLEASURE_ZONES[zoneIdx] ?? REAR_PLEASURE_ZONES[0];
  const zoneExplored = state.exploredHotspotIds.includes(currentZone.id);

  const currentScene = ANAL_FANTASY_SCENES[sceneIdx] ?? ANAL_FANTASY_SCENES[0];
  const currentSceneArt = SCENE_ARTWORK_MAP[currentScene.id];
  const selectedBranchId = state.fantasyBranchChoices[currentScene.id];
  const selectedBranch = currentScene.branches.find((b) => b.id === selectedBranchId);

  const currentPhrase = ANAL_VOICE_PHRASES[whisperIdx] ?? ANAL_VOICE_PHRASES[0];
  const phraseSaved = state.practicedPhraseIds.includes(currentPhrase.id);

  const currentDare = ANAL_NIGHT_DARES[dareIdx] ?? ANAL_NIGHT_DARES[0];
  const dareAccepted = state.acceptedDareIds.includes(currentDare.id);

  // Active backdrop plate
  const stageArtwork =
    activeDoorId === 'fantasy' ? currentSceneArt : DOOR_ARTWORK_MAP[activeDoorId];

  // Assembled Sealed Night Folio from REAL played choices
  const folioSummary = useMemo(() => {
    const pickedKnot =
      ANAL_DECONSTRUCT_CARDS.find((k) => Boolean(state.knotSelections[k.id])) ??
      ANAL_DECONSTRUCT_CARDS[0];
    const pickedKnotChoice = pickedKnot.shiftChoices.find(
      (c) => c.id === state.knotSelections[pickedKnot.id]
    );

    const pickedZone =
      REAR_PLEASURE_ZONES.find((z) => state.exploredHotspotIds.includes(z.id)) ??
      REAR_PLEASURE_ZONES[0];

    const pickedScene =
      ANAL_FANTASY_SCENES.find((s) => Boolean(state.fantasyBranchChoices[s.id])) ??
      ANAL_FANTASY_SCENES[0];
    const pickedBranch = pickedScene.branches.find(
      (b) => b.id === state.fantasyBranchChoices[pickedScene.id]
    );

    const pickedPhrase =
      ANAL_VOICE_PHRASES.find((p) => state.practicedPhraseIds.includes(p.id)) ??
      ANAL_VOICE_PHRASES[0];

    const pickedDare =
      ANAL_NIGHT_DARES.find((d) => state.acceptedDareIds.includes(d.id)) ??
      ANAL_NIGHT_DARES[0];

    const modeLabel =
      state.ignitionMode === 'solo'
        ? 'خلوة اكتشاف فردية'
        : state.ignitionMode === 'deepen'
          ? 'تعميق وتنويع زوجي'
          : 'ليلة خاصة مع زوجكِ';

    const branchSuffix = pickedBranch ? ` (${pickedBranch.label})` : '';
    const text = [
      'ورقة الليلة المختومة — الباب المغلق',
      `المسار: ${modeLabel}`,
      `القناع الذي انكسر: ${pickedKnotChoice ? pickedKnotChoice.signalTag : pickedKnot.kicker}`,
      `شعلة الجسد: ${pickedZone.label} — ${pickedZone.copyWhisper}`,
      `المشهد المختار: ${pickedScene.title}${branchSuffix}`,
      `همسة الليلة: ${pickedPhrase.phrase}`,
      `التحدّي المقبول: ${pickedDare.title} — ${pickedDare.challenge}`,
      state.charterSealed ? 'الحالة: مختومة بالشمع ✓' : 'الحالة: جاهزة للختم',
    ].join('\n');

    return {
      modeLabel,
      pickedKnot,
      pickedKnotChoice,
      pickedZone,
      pickedScene,
      pickedBranch,
      pickedPhrase,
      pickedDare,
      text,
    };
  }, [state]);

  const strokeHex = state.candlelightMode ? '#F5C5B8' : '#9E194D';
  const labelHex = state.candlelightMode ? '#FFF4F7' : '#4C0D2A';
  const sliceColors = state.candlelightMode
    ? ['#3E0B22', '#52112F', '#2F081A', '#601438']
    : ['#FFF4F8', '#FDE3EC', '#FBE9E7', '#FAD5E4'];

  const activePhase = BREATH_PHASES[breathPhaseIdx];

  // =========================================================================
  // VIEW 1: THE FIVE DOORS SANCTUARY MAP (ZERO CLUTTER, ZERO TABS)
  // =========================================================================
  if (view === 'map') {
    return (
      <section aria-label="لعبة الأبواب الخمسة" className="space-y-8 sm:space-y-10">
        {/* Royal Sanctuary Hero */}
        <article className="relative overflow-hidden ad-cut-card ad-welcome-folio px-5 sm:px-9 py-8 sm:py-10 text-center">
          <CornerRoseFiligree position="top-left" color={t.dividerColor} insetFrame />
          <CornerRoseFiligree position="top-right" color={t.dividerColor} insetFrame />
          <CornerRoseFiligree position="bottom-left" color={t.dividerColor} insetFrame />
          <CornerRoseFiligree position="bottom-right" color={t.dividerColor} insetFrame />

          <div className="relative z-10 max-w-2xl mx-auto space-y-5">
            <div className="flex flex-col items-center gap-1.5">
              <ArchCrownOrnament color={t.dividerColor} />
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold ${t.accentText}`}>
                <RoseStarOrnament className="w-3 h-3" />
                <span>سهرة تحرّر سينمائية · خمسة أبواب</span>
              </span>
            </div>

            <div className="space-y-2">
              <h1 className={`font-display-ar text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight ${t.inkPrimary}`}>
                الباب المغلق
              </h1>
              <p className={`text-sm sm:text-base leading-relaxed max-w-xl mx-auto ${t.inkSecondary}`}>
                اكشفي الستارة الحريرية باباً تلو الآخر… اختياراتكِ تصنع ليلتكِ وتُضيء المفاتيح الخمسة.
              </p>
            </div>

            {/* Live Heat / Keys Meter */}
            <div className="inline-flex flex-col items-center gap-2 pt-1">
              <div className="flex items-center gap-2" aria-label="مؤشر المفاتيح المضاءة">
                {DOORS.map((door) => {
                  const isLit = litMap[door.id];
                  return (
                    <span
                      key={door.id}
                      className={`w-7 h-7 rounded-full inline-flex items-center justify-center transition-all duration-300 border ${
                        isLit
                          ? state.candlelightMode
                            ? 'bg-[#D6286C] border-[#F5C5B8] text-white shadow-[0_0_16px_rgba(245,197,184,0.45)]'
                            : 'bg-[#B01953] border-[#8E184B] text-white shadow-[0_0_14px_rgba(176,25,83,0.35)]'
                          : `${t.surfaceSoft} ${t.hairline} ${t.inkMuted}`
                      }`}
                      title={door.title}
                    >
                      {isLit ? (
                        <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <KeyRound className="w-3 h-3 opacity-60" aria-hidden="true" />
                      )}
                    </span>
                  );
                })}
              </div>
              <span className={`text-xs font-extrabold tabular-nums-ar ${t.accentText}`}>
                حرارة الليلة · {toArabicDigits(litKeysCount)} / ٥ مفاتيح
              </span>
            </div>

            {/* Minimal Ignition + Mood Controls (Calm single row) */}
            <div className="flex flex-col items-center gap-2.5 pt-1">
              <div role="group" aria-label="اختيار مسار السهرة" className="flex flex-wrap justify-center gap-1.5">
                {IGNITION_OPTIONS.map((opt) => {
                  const active = state.ignitionMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSetIgnitionMode(opt.id)}
                      className={`min-h-[36px] px-4 rounded-full text-xs font-extrabold cursor-pointer transition-all ${
                        active ? t.primaryBtn : t.secondaryBtn
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <div role="group" aria-label="نبض المزاج والإضاءة" className="flex flex-wrap justify-center gap-1.5">
                {MOOD_OPTIONS.map((m) => {
                  const active = state.moodPulse === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSetMoodPulse(m.id)}
                      className={`min-h-[32px] px-3 rounded-full text-[11px] font-bold cursor-pointer transition-all border ${
                        active
                          ? state.candlelightMode
                            ? 'border-[#F5C5B8] bg-[#F5C5B8]/18 text-[#FFEAF2]'
                            : 'border-[#B01953] bg-[#B01953]/12 text-[#8E184B]'
                          : `${t.hairline} ${t.inkMuted} hover:opacity-100`
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Single Primary CTA */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  litKeysCount === DOORS.length
                    ? setView('folio')
                    : openDoor(nextUnlitDoor.id)
                }
                className={`min-h-[44px] px-8 rounded-full text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer ad-shimmer-btn ${t.primaryBtn}`}
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>
                  {litKeysCount === DOORS.length
                    ? 'افتحي ورقة الليلة المختومة'
                    : litKeysCount > 0
                      ? `تابعي إلى ${nextUnlitDoor.title}`
                      : 'ابدئي السهرة الآن'}
                </span>
              </button>

              {litKeysCount > 0 && litKeysCount < DOORS.length && (
                <button
                  type="button"
                  onClick={() => {
                    onTapFeedback?.();
                    setView('folio');
                  }}
                  className={`min-h-[40px] px-5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${t.secondaryBtn}`}
                >
                  <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ورقة الليلة</span>
                </button>
              )}
            </div>
          </div>
        </article>

        {/* Five Glowing Arched Doors Grid */}
        <section aria-label="الأبواب الخمسة" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
          {DOORS.map((door) => {
            const art = DOOR_ARTWORK_MAP[door.id];
            const isLit = litMap[door.id];
            return (
              <button
                key={door.id}
                type="button"
                onClick={() => openDoor(door.id)}
                className={`group relative overflow-hidden aspect-[3/4] text-right flex flex-col justify-end p-3.5 sm:p-4 cursor-pointer fd-door-arch ${
                  isLit ? 'fd-door-arch-lit' : ''
                }`}
              >
                <img
                  src={art.src}
                  alt={art.alt}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background: state.candlelightMode
                      ? 'linear-gradient(180deg, rgba(22,4,13,0.18) 0%, rgba(22,4,13,0.52) 48%, rgba(16,3,9,0.94) 100%)'
                      : 'linear-gradient(180deg, rgba(76,13,42,0.12) 0%, rgba(76,13,42,0.5) 52%, rgba(54,13,33,0.92) 100%)',
                  }}
                />

                {/* Top Key Status Crest */}
                <span
                  className={`absolute top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full inline-flex items-center justify-center border transition-all ${
                    isLit
                      ? 'bg-[#D6286C] border-[#F5C5B8] text-white shadow-[0_0_16px_rgba(245,197,184,0.6)]'
                      : 'bg-black/35 border-white/35 text-white/85 backdrop-blur-sm'
                  }`}
                >
                  {isLit ? (
                    <Flame className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <span className="text-xs font-extrabold tabular-nums-ar">
                      {toArabicDigits(door.order)}
                    </span>
                  )}
                </span>

                {/* Door Title */}
                <div className="relative z-10 space-y-1 text-center">
                  <span className="block font-display-ar text-base sm:text-lg font-extrabold text-white drop-shadow-sm">
                    {door.title}
                  </span>
                  <span className="block text-[11px] leading-snug text-[#FFE6EE]/90">
                    {door.subtitle}
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Quiet Footer Strip: Full Library Access + Two-Tap Reset */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
          <button
            type="button"
            onClick={onOpenLibrary}
            className={`min-h-[38px] px-5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${t.secondaryBtn}`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>المكتبة الكاملة</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => onSetConfirmReset(true)}
              className={`min-h-[36px] px-3 rounded-full text-[11px] font-bold cursor-pointer ${t.inkMuted} hover:underline`}
            >
              تصفير التقدم والبدء من جديد
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={onResetProgress}
                className="min-h-[36px] px-4 rounded-full text-xs font-extrabold bg-[#9E194D] text-white cursor-pointer"
              >
                تأكيد تصفير كل التقدم
              </button>
              <button
                type="button"
                onClick={() => onSetConfirmReset(false)}
                className={`min-h-[36px] px-3 rounded-full text-xs font-bold cursor-pointer ${t.secondaryBtn}`}
              >
                تراجع
              </button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // =========================================================================
  // VIEW 2: SEALED NIGHT FOLIO (LIVE RESULT OF THE 5 DOORS)
  // =========================================================================
  if (view === 'folio') {
    return (
      <section aria-label="ورقة الليلة المختومة" className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setView('map')}
            className={`min-h-[38px] px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${t.secondaryBtn}`}
          >
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>خريطة الأبواب</span>
          </button>
          <span className={`text-xs font-extrabold tabular-nums-ar ${t.accentText}`}>
            {toArabicDigits(litKeysCount)} / ٥ مفاتيح مضاءة
          </span>
        </div>

        <article className={`relative overflow-hidden rounded-[28px] border p-6 sm:p-10 space-y-7 ${t.borderStrong} ${t.surface}`}>
          <CornerRoseFiligree position="top-left" color={t.dividerColor} insetFrame />
          <CornerRoseFiligree position="top-right" color={t.dividerColor} insetFrame />
          <CornerRoseFiligree position="bottom-left" color={t.dividerColor} insetFrame />
          <CornerRoseFiligree position="bottom-right" color={t.dividerColor} insetFrame />

          <div className="relative z-10 text-center space-y-2">
            <ArchCrownOrnament color={t.dividerColor} />
            <span className={`block text-[11px] font-extrabold ${t.accentText}`}>
              {folioSummary.modeLabel}
            </span>
            <h1 className={`font-display-ar text-2xl sm:text-3xl font-extrabold ${t.inkPrimary}`}>
              ورقة الليلة المختومة
            </h1>
            <p className={`text-xs sm:text-sm ${t.inkSecondary}`}>
              تُجمع اختياراتكِ حيّاً من الأبواب الخمسة في دعوةٍ واحدة تملكينها أنتِ.
            </p>
          </div>

          <RoseDivider color={t.dividerColor} />

          <dl className="relative z-10 space-y-5 text-right">
            <div className="space-y-1">
              <dt className={`text-[11px] font-extrabold ${t.accentText}`}>١ · القناع الذي انكسر</dt>
              <dd className={`text-sm sm:text-base font-bold leading-relaxed ${t.inkPrimary}`}>
                {folioSummary.pickedKnotChoice
                  ? `${folioSummary.pickedKnotChoice.signalTag} — «${folioSummary.pickedKnotChoice.label}»`
                  : folioSummary.pickedKnot.ownershipLine}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className={`text-[11px] font-extrabold ${t.accentText}`}>٢ · شعلة الجسد</dt>
              <dd className={`text-sm sm:text-base leading-relaxed ${t.inkPrimary}`}>
                <span className="font-bold">{folioSummary.pickedZone.label}: </span>
                <span className={t.inkSecondary}>{folioSummary.pickedZone.copyWhisper}</span>
              </dd>
            </div>

            <div className="space-y-1">
              <dt className={`text-[11px] font-extrabold ${t.accentText}`}>٣ · المشهد الذي أشعلكِ</dt>
              <dd className={`text-sm sm:text-base leading-relaxed ${t.inkPrimary}`}>
                <span className="font-bold">{folioSummary.pickedScene.title}</span>
                {folioSummary.pickedBranch && (
                  <span className={`block mt-0.5 text-sm ${t.inkSecondary}`}>
                    النهاية المختارة: {folioSummary.pickedBranch.label}
                  </span>
                )}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className={`text-[11px] font-extrabold ${t.accentText}`}>٤ · همسة الليلة</dt>
              <dd className={`font-display-ar text-lg sm:text-xl font-extrabold leading-relaxed ${t.inkPrimary}`}>
                {folioSummary.pickedPhrase.phrase}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className={`text-[11px] font-extrabold ${t.accentText}`}>٥ · رهان الليلة المقبول</dt>
              <dd className={`text-sm sm:text-base leading-relaxed ${t.inkPrimary}`}>
                <span className="font-bold">{folioSummary.pickedDare.title} — </span>
                <span className={t.inkSecondary}>{folioSummary.pickedDare.challenge}</span>
              </dd>
            </div>
          </dl>

          <RoseDivider color={t.dividerColor} />

          {/* Wax Seal Stamp & Actions */}
          <div className="relative z-10 flex flex-col items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onToggleSealCharter();
              }}
              aria-pressed={state.charterSealed}
              className={`w-20 h-20 rounded-full inline-flex flex-col items-center justify-center gap-0.5 text-[#FFF2F6] cursor-pointer transition-transform hover:scale-105 ${
                state.charterSealed ? 'fd-wax-seal ring-2 ring-[#F5C5B8]/80' : 'fd-wax-seal opacity-90'
              }`}
            >
              {state.charterSealed ? (
                <Check className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Stamp className="w-6 h-6" aria-hidden="true" />
              )}
              <span className="text-[10px] font-extrabold">
                {state.charterSealed ? 'مختومة' : 'اختمي'}
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => copyText(folioSummary.text, 'folio')}
                className={`min-h-[40px] px-6 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer ad-shimmer-btn ${t.primaryBtn}`}
              >
                {copiedId === 'folio' ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{copiedId === 'folio' ? 'نُسخت ورقة الليلة ✓' : 'انسخي ورقة الليلة'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenLibrary}
                className={`min-h-[40px] px-5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${t.secondaryBtn}`}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>المكتبة الكاملة</span>
              </button>
            </div>
          </div>
        </article>
      </section>
    );
  }

  // =========================================================================
  // VIEW 3: FULL-BLEED ONE-CARD-AT-A-TIME SILK CURTAIN GAME ARENA
  // =========================================================================
  const doorIsLit = litMap[activeDoorId];

  return (
    <section aria-label={activeDoorMeta.title} className="space-y-4">
      {/* Quiet Arena Navigation Bar */}
      <div className="flex items-center justify-between gap-2 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={() => {
            setBreathRunning(false);
            setView('map');
          }}
          className={`min-h-[36px] px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${t.secondaryBtn}`}
        >
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span>خريطة الأبواب</span>
        </button>

        <div className="flex items-center gap-1.5" aria-hidden="true">
          {DOORS.map((door) => (
            <span
              key={door.id}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                door.id === activeDoorId
                  ? `w-6 ${state.candlelightMode ? 'bg-[#F5C5B8]' : 'bg-[#B01953]'}`
                  : litMap[door.id]
                    ? `w-2 ${state.candlelightMode ? 'bg-[#D6286C]' : 'bg-[#B01953]/70'}`
                    : `w-2 ${state.candlelightMode ? 'bg-white/20' : 'bg-black/15'}`
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setView('folio')}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer ${t.ghostBtn}`}
        >
          <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="tabular-nums-ar">{toArabicDigits(litKeysCount)}/٥</span>
        </button>
      </div>

      {/* Full-Bleed Cinema Card Stage */}
      <article className={`relative overflow-hidden rounded-[28px] border min-h-[500px] sm:min-h-[560px] flex flex-col justify-between max-w-2xl mx-auto ${t.borderStrong}`}>
        {/* Full-Bleed Dynamic Artwork */}
        <img
          src={stageArtwork.src}
          alt={stageArtwork.alt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
        />
        <span aria-hidden="true" className="absolute inset-0 fd-cinema-scrim" />

        {/* Stage Top Kicker */}
        <div className="relative z-10 px-6 pt-6 flex items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${t.accentText}`}>
            <RoseStarOrnament className="w-3 h-3" />
            <span>
              الباب {toArabicDigits(activeDoorMeta.order)} · {activeDoorMeta.title}
            </span>
          </span>
          {doorIsLit && (
            <span className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${t.accentText}`}>
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>مُضاء</span>
            </span>
          )}
        </div>

        {/* Main Card Body (One Moment Only) */}
        <div className="relative z-10 flex-1 flex flex-col justify-center px-6 sm:px-10 py-6">
          {/* DOOR 1: MASKS */}
          {activeDoorId === 'masks' && (
            <div className="space-y-6 text-center max-w-xl mx-auto">
              <p className={`text-xs font-extrabold ${t.accentText}`}>
                {currentKnot.kicker}
              </p>
              <h2 className={`font-display-ar text-2xl sm:text-3xl font-extrabold leading-snug ${t.inkPrimary}`}>
                {currentKnot.title}
              </h2>
              <p className={`text-sm sm:text-base italic leading-relaxed ${t.inkSecondary}`}>
                {currentKnot.oldScript}
              </p>

              {curtainOpen && (
                <div className="space-y-5 pt-2">
                  <p className={`text-sm sm:text-base leading-relaxed font-medium ${t.inkPrimary}`}>
                    {currentKnot.liberationTruth}
                  </p>

                  <div className="space-y-2.5 text-right">
                    {currentKnot.shiftChoices.map((choice) => {
                      const picked = selectedKnotChoiceId === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => {
                            onTapFeedback?.();
                            onSelectKnotChoice(currentKnot.id, choice.id);
                          }}
                          className={`w-full min-h-[46px] px-5 py-3 rounded-full text-xs sm:text-sm font-bold text-right flex items-center justify-between gap-2 cursor-pointer transition-all border ${
                            picked ? t.primaryBtn : `${t.surface} ${t.hairline} ${t.inkPrimary}`
                          }`}
                        >
                          <span>{choice.label}</span>
                          {picked && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  {selectedKnotChoice && (
                    <div className="space-y-2 pt-2 fd-pulse-confirm">
                      <p className={`text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>
                        {selectedKnotChoice.unlockInsight}
                      </p>
                      <p className={`font-display-ar text-lg font-extrabold ${t.accentText}`}>
                        {currentKnot.ownershipLine}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* DOOR 2: BODY + BREATHING ORB */}
          {activeDoorId === 'body' && (
            <div className="space-y-6 text-center max-w-xl mx-auto">
              <div className="flex flex-col items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onTapFeedback?.();
                    setBreathRunning((r) => !r);
                  }}
                  aria-label={breathRunning ? 'إيقاف التنفس' : 'بدء التنفس'}
                  className={`w-28 h-28 rounded-full border-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-transform duration-1000 fd-flame-orb ${
                    state.candlelightMode
                      ? 'border-[#F5C5B8] bg-[#3E0B22]/70 text-[#FFEAF2]'
                      : 'border-[#B01953] bg-[#FFF4F8]/80 text-[#360D21]'
                  } ${breathRunning ? activePhase.scale : 'scale-100'}`}
                >
                  {breathRunning ? (
                    <>
                      <span className="text-[11px] font-extrabold">{activePhase.label}</span>
                      <span className="font-display-ar text-2xl font-extrabold tabular-nums-ar">
                        {toArabicDigits(breathRemaining)}
                      </span>
                      <Pause className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" aria-hidden="true" />
                      <span className="text-[11px] font-extrabold">نَفَس ٤-٢-٦</span>
                    </>
                  )}
                </button>
              </div>

              <div className="space-y-1.5">
                <p className={`text-xs font-extrabold ${t.accentText}`}>{currentZone.subtitle}</p>
                <h2 className={`font-display-ar text-2xl sm:text-3xl font-extrabold ${t.inkPrimary}`}>
                  {currentZone.label}
                </h2>
              </div>

              {curtainOpen && (
                <div className="space-y-4 pt-1">
                  <p className={`text-sm sm:text-base leading-relaxed ${t.inkPrimary}`}>
                    {currentZone.nerveSecret}
                  </p>
                  <p className={`font-display-ar text-lg sm:text-xl font-extrabold leading-relaxed ${t.accentText}`}>
                    {currentZone.copyWhisper}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      onMarkHotspotExplored(currentZone.id);
                    }}
                    className={`min-h-[42px] px-7 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer ${
                      zoneExplored ? t.secondaryBtn : t.primaryBtn
                    }`}
                  >
                    {zoneExplored ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Flame className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{zoneExplored ? 'أُضيء هذا الموضع ✓' : 'شعرتُ بالدفء — أشعلي المفتاح'}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* DOOR 3: FANTASY CINEMA */}
          {activeDoorId === 'fantasy' && (
            <div className="space-y-5 text-center max-w-xl mx-auto">
              <p className={`text-xs font-extrabold ${t.accentText}`}>
                {currentScene.moodLabel} · مشهد {toArabicDigits(currentScene.order)} من ١٠
              </p>
              <h2 className={`font-display-ar text-2xl sm:text-3xl font-extrabold leading-snug ${t.inkPrimary}`}>
                {currentScene.title}
              </h2>
              <p className={`text-sm sm:text-base leading-relaxed ${t.inkSecondary}`}>
                {currentScene.hook}
              </p>

              {curtainOpen && (
                <div className="space-y-5 pt-2">
                  <p className={`text-sm sm:text-base leading-relaxed font-medium ${t.inkPrimary}`}>
                    {currentScene.rawLayers.scene}
                  </p>

                  <div className="space-y-2.5 text-right">
                    <p className={`text-xs font-extrabold text-center ${t.accentText}`}>
                      {currentScene.branchPrompt}
                    </p>
                    {currentScene.branches.map((branch) => {
                      const picked = selectedBranchId === branch.id;
                      return (
                        <button
                          key={branch.id}
                          type="button"
                          onClick={() => {
                            onTapFeedback?.();
                            onSelectFantasyBranch(currentScene.id, branch.id);
                          }}
                          className={`w-full min-h-[46px] px-5 py-3 rounded-full text-xs sm:text-sm font-bold text-right flex items-center justify-between gap-2 cursor-pointer transition-all border ${
                            picked ? t.primaryBtn : `${t.surface} ${t.hairline} ${t.inkPrimary}`
                          }`}
                        >
                          <span>{branch.label}</span>
                          {picked && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>

                  {selectedBranch && (
                    <div className="space-y-2 pt-1 fd-pulse-confirm">
                      <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                        {selectedBranch.continuation}
                      </p>
                      <p className={`font-display-ar text-lg sm:text-xl font-extrabold ${t.accentText}`}>
                        {selectedBranch.whisper}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* DOOR 4: WHISPER */}
          {activeDoorId === 'whisper' && (
            <div className="space-y-6 text-center max-w-xl mx-auto">
              <p className={`text-xs font-extrabold ${t.accentText}`}>
                {currentPhrase.situationLabel} · {currentPhrase.moment}
              </p>

              {curtainOpen ? (
                <div className="space-y-6">
                  <p className={`font-display-ar text-2xl sm:text-4xl font-extrabold leading-relaxed ${t.inkPrimary}`}>
                    {currentPhrase.phrase}
                  </p>
                  <p className={`text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>
                    {currentPhrase.whyItWorks}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        onTapFeedback?.();
                        onToggleVoiceFavorite(currentPhrase.id);
                      }}
                      className={`min-h-[42px] px-6 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer ${
                        phraseSaved ? t.secondaryBtn : t.primaryBtn
                      }`}
                    >
                      {phraseSaved ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Flame className="w-4 h-4" aria-hidden="true" />
                      )}
                      <span>{phraseSaved ? 'همسة ليلتكِ المحفوظة ✓' : 'أختارها همسة ليلتي'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={dealNextCard}
                      className={`min-h-[42px] px-5 rounded-full text-xs font-extrabold cursor-pointer ${t.secondaryBtn}`}
                    >
                      همسة أخرى أجرأ
                    </button>
                  </div>
                </div>
              ) : (
                <h2 className={`font-display-ar text-2xl sm:text-3xl font-extrabold leading-snug ${t.inkPrimary}`}>
                  همسةٌ مخبّأةٌ تحت الحرير… هل تجرؤين؟
                </h2>
              )}
            </div>
          )}

          {/* DOOR 5: SPINNING DARE WHEEL */}
          {activeDoorId === 'dare' && (
            <div className="space-y-5 text-center max-w-xl mx-auto">
              <div className="flex flex-col items-center gap-3">
                <div className="relative w-full max-w-[230px] aspect-square flex items-center justify-center p-1.5 fd-wheel-ring">
                  <div
                    aria-hidden="true"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-t-[16px]"
                    style={{ borderTopColor: strokeHex }}
                  />
                  <svg
                    viewBox="0 0 300 300"
                    role="img"
                    aria-label="عجلة الرهانات الحسية"
                    className="w-full h-full"
                    style={{
                      transform: `rotate(${wheelDeg}deg)`,
                      transition: reducedMotion ? 'none' : 'transform 950ms cubic-bezier(0.2, 0.85, 0.25, 1)',
                    }}
                  >
                    {ANAL_NIGHT_DARES.map((dare, idx) => {
                      const startAngle = idx * sliceDeg - 90;
                      const endAngle = startAngle + sliceDeg;
                      const sRad = (startAngle * Math.PI) / 180;
                      const eRad = (endAngle * Math.PI) / 180;
                      const x1 = 150 + 140 * Math.cos(sRad);
                      const y1 = 150 + 140 * Math.sin(sRad);
                      const x2 = 150 + 140 * Math.cos(eRad);
                      const y2 = 150 + 140 * Math.sin(eRad);
                      const midAngle = startAngle + sliceDeg / 2;
                      const mRad = (midAngle * Math.PI) / 180;
                      const tx = 150 + 102 * Math.cos(mRad);
                      const ty = 150 + 102 * Math.sin(mRad);
                      const isActive = idx === dareIdx;
                      return (
                        <g key={dare.id}>
                          <path
                            d={`M 150 150 L ${x1} ${y1} A 140 140 0 0 1 ${x2} ${y2} Z`}
                            fill={
                              isActive
                                ? state.candlelightMode
                                  ? '#D6286C'
                                  : '#8E184B'
                                : sliceColors[idx % sliceColors.length]
                            }
                            stroke={strokeHex}
                            strokeOpacity={isActive ? '0.9' : '0.4'}
                            strokeWidth={isActive ? '2' : '1'}
                          />
                          <text
                            x={tx}
                            y={ty + 4}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="bold"
                            fill={isActive ? '#FFFFFF' : labelHex}
                            transform={`rotate(${midAngle + 90} ${tx} ${ty})`}
                          >
                            {toArabicDigits(idx + 1)}
                          </text>
                        </g>
                      );
                    })}
                    <circle
                      cx="150"
                      cy="150"
                      r="22"
                      fill={state.candlelightMode ? '#1F0612' : '#FFFFFF'}
                      stroke={strokeHex}
                      strokeWidth="2"
                    />
                    <circle cx="150" cy="150" r="6" fill="#D6286C" />
                  </svg>
                </div>

                <button
                  type="button"
                  onClick={spinDareWheel}
                  disabled={wheelSpinning}
                  className={`min-h-[38px] px-5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${t.secondaryBtn}`}
                >
                  <RotateCw className={`w-3.5 h-3.5 ${wheelSpinning ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{wheelSpinning ? 'العجلة تدور…' : 'دعي القدر يختار'}</span>
                </button>
              </div>

              <div className="space-y-2">
                <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
                  {currentDare.title}
                </h2>
                <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>{currentDare.challenge}</p>
                <p className={`text-sm font-bold ${t.accentText}`}>{currentDare.whisper}</p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onTapFeedback?.();
                    onToggleAcceptDare(currentDare.id);
                  }}
                  className={`min-h-[42px] px-6 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer ad-shimmer-btn ${
                    dareAccepted ? t.secondaryBtn : t.primaryBtn
                  }`}
                >
                  {dareAccepted ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Flame className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{dareAccepted ? 'قبلتُ هذا الرهان الليلة ✓' : 'أقبل هذا الرهان'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setView('folio')}
                  className={`min-h-[42px] px-5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${t.secondaryBtn}`}
                >
                  <ScrollText className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ورقة الليلة</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* SILK CURTAIN VEIL (Tap to unveil Doors 1-4) */}
        {!curtainOpen && activeDoorId !== 'dare' && (
          <button
            type="button"
            onClick={() => {
              onTapFeedback?.();
              setCurtainOpen(true);
            }}
            className="absolute inset-x-0 bottom-0 top-14 z-20 fd-silk-veil flex flex-col items-center justify-center gap-4 px-6 text-center cursor-pointer transition-opacity duration-500"
          >
            <span className="w-16 h-16 rounded-full fd-wax-seal inline-flex items-center justify-center text-[#FFF2F6]">
              <KeyRound className="w-7 h-7" aria-hidden="true" />
            </span>
            <div className="space-y-1 max-w-sm">
              <span className={`block font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
                اكشفي الستارة الحريرية
              </span>
              <span className={`block text-xs sm:text-sm ${t.inkSecondary}`}>
                المسي لِتنفتح بطاقة {activeDoorMeta.title}
              </span>
            </div>
          </button>
        )}

        {/* Quiet Bottom Card Controls */}
        <footer className="relative z-10 px-4 pb-5 pt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={dealPrevCard}
              aria-label="البطاقة السابقة"
              className={`min-h-[36px] min-w-[36px] rounded-full inline-flex items-center justify-center cursor-pointer ${t.secondaryBtn}`}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={dealNextCard}
              aria-label="البطاقة التالية"
              className={`min-h-[36px] min-w-[36px] rounded-full inline-flex items-center justify-center cursor-pointer ${t.secondaryBtn}`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={openNextDoorFromActive}
            className={`min-h-[36px] px-5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
              doorIsLit ? t.primaryBtn : t.secondaryBtn
            }`}
          >
            <span>
              {activeDoorOrderIdx === DOORS.length - 1 || litKeysCount === DOORS.length
                ? 'ورقة الليلة المختومة'
                : `التالي: ${nextDoorAfterActive.title}`}
            </span>
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </footer>
      </article>
    </section>
  );
};
