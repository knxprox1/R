/**
 * الباب المغلق — THE FORBIDDEN DOOR (v6)
 * Interactive Nocturne Monograph Shell harmonized with «ليالي الورد»
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import {
  buildPersonalizedLiberationPlan,
  computeLiberationProgress,
  createInitialForbiddenDoorState,
} from '../../forbidden-door/funnelEngine.ts';
import { ANAL_DECONSTRUCT_CARDS } from '../../forbidden-door/stage1Data.ts';
import { ANAL_DRILLS } from '../../forbidden-door/stage4Data.ts';
import { FOURTEEN_NIGHTS_ANAL_PROGRAM } from '../../forbidden-door/liberationEngineData.ts';
import type {
  AnalWingId,
  ArenaSubTabId,
  ArousalMoodPulse,
  ArsenalFilterId,
  CustomFantasySelection,
  FantasyHeatMode,
  FantasySceneId,
  ForbiddenDoorState,
  IgnitionMode,
  KnotId,
  LiberationStageId,
  NightBuilderSelection,
  PulseCheckInEntry,
  SceneLayerTab,
  ScienceSubTab,
  TensionLockId,
  VoiceMessageSelection,
  VoiceSituationFilter,
} from '../../forbidden-door/types.ts';
import {
  clearForbiddenDoorState,
  loadForbiddenDoorState,
  saveForbiddenDoorState,
} from '../../forbidden-door/vault.ts';
import { useBackOverlay } from '../../utils/backNavigation.tsx';
import {
  RoseAtmosphere,
  RoseStarOrnament,
} from '../RoseFiligree.tsx';
import { RitualGameExperience } from './RitualGameExperience.tsx';
import { StageDeconstruct } from './StageDeconstruct.tsx';
import { StageBodyPleasure } from './StageBodyPleasure.tsx';
import { StageFantasyTheater } from './StageFantasyTheater.tsx';
import { StageVoiceLab } from './StageVoiceLab.tsx';
import { Stage4Arena } from './Stage4Arena.tsx';
import {
  getForbiddenDoorTheme,
  toArabicDigits,
  usePrefersReducedMotion,
} from './themeTokens.ts';

export interface ForbiddenDoorV4ShellProps {
  onClose?: () => void;
  onTapFeedback?: () => void;
}

const MOOD_PULSES: readonly {
  id: ArousalMoodPulse;
  label: string;
}[] = [
  { id: 'curiosity', label: 'فضول' },
  { id: 'ignition', label: 'اشتعال' },
  { id: 'peak', label: 'ذروة' },
  { id: 'melt', label: 'ذوبان' },
];

function formatArabicOrder(num: number): string {
  return num < 10 ? `٠${toArabicDigits(num)}` : toArabicDigits(num);
}

const CHAPTERS: readonly {
  id: Exclude<LiberationStageId, 'welcome'>;
  num: number;
  title: string;
  desc: string;
  thumb: string;
  alt: string;
  aspectClass: 'aspect-[4/3]' | 'aspect-[16/9]';
}[] = [
  {
    id: 'deconstruct',
    num: 1,
    title: 'كاسر الأقنعة',
    desc: 'اثنتا عشرة عقدة حقيقية مع ستارة كشف القناع.',
    thumb: '/src/assets/images/chapter_confidence_1797630649371.jpg',
    alt: 'مرآة نحاسية عتيقة تعكس ضوء الشموع مع وردة دافئة',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'pleasure-science',
    num: 2,
    title: 'الجسد واللذة',
    desc: 'ستة أسرار عصبية، خمس نقاط، ومؤقّت التنفّس.',
    thumb: '/src/assets/images/chapter_body_ritual_1797630649733.jpg',
    alt: 'زيت دافئ وشموع وبتلات ورد جاف على رخام دافئ',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'fantasy',
    num: 3,
    title: 'مسرح الخيال',
    desc: 'عشرة مشاهد تفاعلية بثلاثين نهاية مختلفة.',
    thumb: '/src/assets/images/chapter_fantasy_theater_1797630650091.jpg',
    alt: 'جناح ليلي هادئ بإضاءة الشموع وستائر حريرية',
    aspectClass: 'aspect-[16/9]',
  },
  {
    id: 'voice',
    num: 4,
    title: 'اللغة والصوت',
    desc: 'ستة وثلاثون همسة صريحة في ستة مواقف زوجية.',
    thumb: '/src/assets/images/chapter_voice_studio_1797630649948.jpg',
    alt: 'ورق رسائل فاخر مع قلم ذهبي وختم شمعي قرمزي',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'arena',
    num: 5,
    title: 'الدليل والميثاق',
    desc: 'ست عشرة خطوة، أربع عشرة ليلة، عجلة التحدّي، والميثاق.',
    thumb: '/src/assets/images/chapter_arena_charter_1797630650493.jpg',
    alt: 'مجلد جلدي فاخر مربوط بشريط حريري بجانب شموع مضاءة',
    aspectClass: 'aspect-[16/9]',
  },
];

export const ForbiddenDoorV4Shell: React.FC<ForbiddenDoorV4ShellProps> = ({
  onClose,
  onTapFeedback,
}) => {
  const [state, setState] = useState<ForbiddenDoorState>(() => loadForbiddenDoorState());
  const [confirmReset, setConfirmReset] = useState<boolean>(false);
  const [indexOpen, setIndexOpen] = useState<boolean>(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useBackOverlay(Boolean(onClose), 'forbidden-door', () => onClose?.());

  useEffect(() => {
    if (!onClose || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (indexOpen) {
          e.stopPropagation();
          setIndexOpen(false);
          return;
        }
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, indexOpen]);

  useEffect(() => {
    saveForbiddenDoorState(state);
  }, [state]);

  const scrollToTop = useCallback(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateStage = useCallback(
    (nextStage: LiberationStageId) => {
      onTapFeedback?.();
      setConfirmReset(false);
      setIndexOpen(false);
      setState((prev) => ({
        ...prev,
        activeStage: nextStage,
        updatedAt: Date.now(),
      }));
      scrollToTop();
    },
    [onTapFeedback, scrollToTop]
  );

  const toggleTheme = useCallback(() => {
    onTapFeedback?.();
    setState((prev) => ({
      ...prev,
      candlelightMode: !prev.candlelightMode,
      updatedAt: Date.now(),
    }));
  }, [onTapFeedback]);

  const handleSetIgnitionMode = useCallback((mode: IgnitionMode) => {
    onTapFeedback?.();
    setState((prev) => ({
      ...prev,
      ignitionMode: mode,
      updatedAt: Date.now(),
    }));
  }, [onTapFeedback]);

  const handleSetMoodPulse = useCallback((mood: ArousalMoodPulse) => {
    onTapFeedback?.();
    setState((prev) => ({
      ...prev,
      moodPulse: mood,
      updatedAt: Date.now(),
    }));
  }, [onTapFeedback]);

  const handleResetProgress = useCallback(() => {
    onTapFeedback?.();
    clearForbiddenDoorState();
    const fresh = createInitialForbiddenDoorState();
    setState((prev) => ({ ...fresh, candlelightMode: prev.candlelightMode }));
    setConfirmReset(false);
    scrollToTop();
  }, [onTapFeedback, scrollToTop]);

  const handleSelectShiftChoice = useCallback((knotId: KnotId, choiceId: string) => {
    setState((prev) => ({
      ...prev,
      knotSelections: {
        ...prev.knotSelections,
        [knotId]: choiceId,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleUnlockKnot = useCallback((knotId: KnotId) => {
    setState((prev) => ({
      ...prev,
      flippedKnotIds: prev.flippedKnotIds.includes(knotId)
        ? prev.flippedKnotIds
        : [...prev.flippedKnotIds, knotId],
      updatedAt: Date.now(),
    }));
  }, []);

  const handleToggleFavoriteFantasy = useCallback((sceneId: FantasySceneId) => {
    setState((prev) => {
      const exists = prev.favoriteFantasyIds.includes(sceneId);
      return {
        ...prev,
        favoriteFantasyIds: exists
          ? prev.favoriteFantasyIds.filter((id) => id !== sceneId)
          : [...prev.favoriteFantasyIds, sceneId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleSelectFantasyBranch = useCallback((sceneId: FantasySceneId, branchId: string) => {
    setState((prev) => ({
      ...prev,
      fantasyBranchChoices: {
        ...prev.fantasyBranchChoices,
        [sceneId]: branchId,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleUpdateCustomFantasy = useCallback((selection: CustomFantasySelection) => {
    setState((prev) => ({
      ...prev,
      customFantasy: selection,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleSaveCustomFantasy = useCallback((script: string) => {
    setState((prev) => ({
      ...prev,
      savedCustomFantasies: prev.savedCustomFantasies.includes(script)
        ? prev.savedCustomFantasies
        : [script, ...prev.savedCustomFantasies].slice(0, 12),
      updatedAt: Date.now(),
    }));
  }, []);

  const handleRemoveSavedCustomFantasy = useCallback((index: number) => {
    setState((prev) => ({
      ...prev,
      savedCustomFantasies: prev.savedCustomFantasies.filter((_, idx) => idx !== index),
      updatedAt: Date.now(),
    }));
  }, []);

  const handleTogglePracticedPhrase = useCallback((phraseId: string) => {
    setState((prev) => {
      const exists = prev.practicedPhraseIds.includes(phraseId);
      return {
        ...prev,
        practicedPhraseIds: exists
          ? prev.practicedPhraseIds.filter((id) => id !== phraseId)
          : [...prev.practicedPhraseIds, phraseId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleUpdateVoiceMessageSelection = useCallback((sel: VoiceMessageSelection) => {
    setState((prev) => ({
      ...prev,
      voiceMessageSelection: sel,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleSelectVoiceRoleplay = useCallback((scenarioId: string, responseId: string) => {
    setState((prev) => ({
      ...prev,
      voiceRoleplayChoices: {
        ...prev.voiceRoleplayChoices,
        [scenarioId]: responseId,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleSelectDrillRehearsal = useCallback((drillId: string, optionId: string) => {
    setState((prev) => ({
      ...prev,
      drillRehearsalChoices: {
        ...prev.drillRehearsalChoices,
        [drillId]: optionId,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleToggleDrillCompleted = useCallback((drillId: string) => {
    setState((prev) => {
      const exists = prev.completedDrillIds.includes(drillId);
      return {
        ...prev,
        completedDrillIds: exists
          ? prev.completedDrillIds.filter((id) => id !== drillId)
          : [...prev.completedDrillIds, drillId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleUpdateDrillNote = useCallback((drillId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      drillNotes: {
        ...prev.drillNotes,
        [drillId]: note,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleToggleNightCompleted = useCallback((nightNumber: number) => {
    setState((prev) => {
      const exists = prev.completedNightNumbers.includes(nightNumber);
      return {
        ...prev,
        completedNightNumbers: exists
          ? prev.completedNightNumbers.filter((n) => n !== nightNumber)
          : [...prev.completedNightNumbers, nightNumber].sort((a, b) => a - b),
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleToggleFavoriteArsenal = useCallback((itemId: string) => {
    setState((prev) => {
      const exists = prev.favoriteArsenalIds.includes(itemId);
      return {
        ...prev,
        favoriteArsenalIds: exists
          ? prev.favoriteArsenalIds.filter((id) => id !== itemId)
          : [...prev.favoriteArsenalIds, itemId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleToggleFavoriteDare = useCallback((dareId: string) => {
    setState((prev) => {
      const exists = prev.favoriteDareIds.includes(dareId);
      return {
        ...prev,
        favoriteDareIds: exists
          ? prev.favoriteDareIds.filter((id) => id !== dareId)
          : [...prev.favoriteDareIds, dareId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleToggleAcceptDare = useCallback((dareId: string) => {
    setState((prev) => {
      const exists = prev.acceptedDareIds.includes(dareId);
      return {
        ...prev,
        acceptedDareIds: exists
          ? prev.acceptedDareIds.filter((id) => id !== dareId)
          : [...prev.acceptedDareIds, dareId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleAddPulseCheckIn = useCallback(
    (feeling: PulseCheckInEntry['feeling'], nextDesire: PulseCheckInEntry['nextDesire']) => {
      const entry: PulseCheckInEntry = {
        id: `pulse-${Date.now()}`,
        feeling,
        nextDesire,
        createdAt: Date.now(),
      };
      setState((prev) => ({
        ...prev,
        pulseCheckIns: [...prev.pulseCheckIns.slice(-11), entry],
        updatedAt: Date.now(),
      }));
    },
    []
  );

  const handleUpdateNightBuilder = useCallback((sel: NightBuilderSelection) => {
    setState((prev) => ({
      ...prev,
      nightBuilder: sel,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleToggleReadPillar = useCallback((pillarId: string) => {
    setState((prev) => {
      const exists = prev.readPillarIds.includes(pillarId);
      return {
        ...prev,
        readPillarIds: exists
          ? prev.readPillarIds.filter((id) => id !== pillarId)
          : [...prev.readPillarIds, pillarId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleToggleHotspotZone = useCallback((zoneId: string) => {
    setState((prev) => {
      const exists = prev.exploredHotspotIds.includes(zoneId);
      return {
        ...prev,
        exploredHotspotIds: exists
          ? prev.exploredHotspotIds.filter((id) => id !== zoneId)
          : [...prev.exploredHotspotIds, zoneId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleToggleTensionLock = useCallback((lockId: TensionLockId) => {
    setState((prev) => {
      const exists = prev.selectedTensionLocks.includes(lockId);
      return {
        ...prev,
        selectedTensionLocks: exists
          ? prev.selectedTensionLocks.filter((id) => id !== lockId)
          : [...prev.selectedTensionLocks, lockId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleTogglePrepStep = useCallback((stepId: string) => {
    setState((prev) => {
      const exists = prev.completedPrepStepIds.includes(stepId);
      return {
        ...prev,
        completedPrepStepIds: exists
          ? prev.completedPrepStepIds.filter((id) => id !== stepId)
          : [...prev.completedPrepStepIds, stepId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleToggleCharterVow = useCallback((vowId: string) => {
    setState((prev) => {
      const exists = prev.charterVowIds.includes(vowId);
      return {
        ...prev,
        charterVowIds: exists
          ? prev.charterVowIds.filter((id) => id !== vowId)
          : [...prev.charterVowIds, vowId],
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleUpdateCharterCustomLine = useCallback((line: string) => {
    setState((prev) => ({
      ...prev,
      charterCustomLine: line,
      updatedAt: Date.now(),
    }));
  }, []);

  const handleToggleSealCharter = useCallback(() => {
    setState((prev) => ({
      ...prev,
      charterSealed: !prev.charterSealed,
      updatedAt: Date.now(),
    }));
  }, []);

  const progress = useMemo(
    () =>
      computeLiberationProgress(state, {
        knotsTotal: ANAL_DECONSTRUCT_CARDS.length,
        drillsTotal: ANAL_DRILLS.length,
        nightsTotal: FOURTEEN_NIGHTS_ANAL_PROGRAM.length,
      }),
    [state]
  );

  const personalizedPlan = useMemo(
    () => buildPersonalizedLiberationPlan(state),
    [state]
  );

  const t = useMemo(
    () => getForbiddenDoorTheme(state.candlelightMode),
    [state.candlelightMode]
  );

  const currentChapterIdx = CHAPTERS.findIndex((c) => c.id === state.activeStage);
  const currentChapter = currentChapterIdx >= 0 ? CHAPTERS[currentChapterIdx] : null;

  return (
    <div
      data-proto-overlay=""
      data-theme-mode={state.candlelightMode ? 'candlelight' : 'silk'}
      data-fd-chapter={state.activeStage}
      data-fd-mood={state.moodPulse}
      role="dialog"
      aria-modal="true"
      aria-label="الباب المغلق"
      dir="rtl"
      className={`fixed inset-0 z-[999] flex flex-col h-[100dvh] w-full overflow-hidden transition-[background-color] duration-700 ${t.canvas}`}
    >
      {/* Separate petal lattice layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ad-petal-lattice ${
          state.candlelightMode ? 'opacity-20' : 'opacity-55'
        }`}
      />

      <RoseAtmosphere
        accentHex={state.candlelightMode ? '#F2C6B2' : '#D6286C'}
        motionEnabled={!reducedMotion}
      />

      {/* Whisper-Quiet Floating Masthead */}
      <header className="relative z-30 shrink-0 px-3 sm:px-6 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2">
        <div className="max-w-4xl mx-auto ad-folio-bar backdrop-blur-md px-2 sm:px-3.5 min-h-[52px] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigateStage('welcome')}
            className={`min-h-[44px] px-2 inline-flex items-center gap-1.5 font-display-ar text-sm sm:text-base font-extrabold whitespace-nowrap shrink-0 cursor-pointer ${t.inkPrimary}`}
          >
            <RoseStarOrnament
              className={`w-3.5 h-3.5 shrink-0 ${
                state.candlelightMode ? 'text-[#F5C5B8]' : 'text-[#B01953]'
              }`}
            />
            <span>الباب المغلق</span>
          </button>

          {currentChapter ? (
            <button
              type="button"
              aria-expanded={indexOpen}
              onClick={() => setIndexOpen((prev) => !prev)}
              className={`min-h-[44px] px-3 sm:px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap min-w-0 cursor-pointer transition-colors border ${
                indexOpen
                  ? t.primaryBtn
                  : `${t.surfaceSoft} ${t.hairline} ${t.inkPrimary}`
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden tabular-nums-ar">
                {formatArabicOrder(currentChapter.num)} / ٠٥
              </span>
              <span className="hidden sm:inline truncate">
                {formatArabicOrder(currentChapter.num)} · {currentChapter.title}
              </span>
            </button>
          ) : (
            <span className={`hidden sm:inline-block text-[11px] font-bold tracking-wide ${t.accentText}`}>
              إصدار خاص · ليالي الورد
            </span>
          )}

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={state.candlelightMode ? 'التبديل للضوء الحريري' : 'التبديل لإضاءة الشموع'}
              className={`min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center cursor-pointer ${t.ghostBtn}`}
            >
              {state.candlelightMode ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق الباب المغلق"
                className={`min-h-[44px] min-w-[44px] sm:px-3 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer ${t.ghostBtn}`}
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">خروج</span>
              </button>
            )}
          </div>
        </div>

        {/* Chapter Index Drawer + Sensory Mood Pulse Selector */}
        {indexOpen && (
          <div className={`max-w-4xl mx-auto mt-2 rounded-[22px] border p-4 sm:p-5 shadow-2xl backdrop-blur-md space-y-4 ${t.surface} ${t.border}`}>
            <nav
              aria-label="فهرس الفصول"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5"
            >
              {CHAPTERS.map((ch) => {
                const active = state.activeStage === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => navigateStage(ch.id)}
                    className={`group flex sm:flex-col items-center sm:items-stretch text-right gap-3 sm:gap-2 p-2 sm:p-0 rounded-[14px] sm:rounded-none cursor-pointer transition-opacity ${
                      active ? 'opacity-100' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div
                      className={`relative w-24 sm:w-full shrink-0 overflow-hidden rounded-[12px] border transition-colors ${ch.aspectClass} ${
                        active
                          ? state.candlelightMode
                            ? 'border-[#F5C5B8]'
                            : 'border-[#B01953]'
                          : t.border
                      }`}
                    >
                      <img
                        src={ch.thumb}
                        alt={ch.alt}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="min-w-0 leading-snug">
                      <span className={`block text-[11px] font-extrabold tabular-nums-ar ${t.accentText}`}>
                        {formatArabicOrder(ch.num)}
                      </span>
                      <span className={`block font-display-ar text-sm font-extrabold ${t.inkPrimary}`}>
                        {ch.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </nav>

            <div className={`pt-3 border-t ${t.hairline} flex flex-wrap items-center justify-between gap-2`}>
              <span className={`text-[11px] font-extrabold ${t.inkMuted}`}>نبض الإضاءة والمزاج:</span>
              <div role="group" aria-label="اختيار نبض الإضاءة" className="flex flex-wrap items-center gap-1.5">
                {MOOD_PULSES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={state.moodPulse === m.id}
                    onClick={() => handleSetMoodPulse(m.id)}
                    className={`min-h-[44px] px-3.5 rounded-[10px_4px_10px_4px] text-xs font-extrabold cursor-pointer ${
                      state.moodPulse === m.id ? t.primaryBtn : t.secondaryBtn
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Centered Monograph Scroll Host */}
      <div
        ref={scrollContainerRef}
        className="relative z-10 flex-1 min-h-0 overflow-y-auto overscroll-contain ad-no-scrollbar"
      >
        <main className="max-w-4xl mx-auto px-3.5 sm:px-6 pt-3 pb-[max(3rem,env(safe-area-inset-bottom))]">
          {state.activeStage === 'welcome' && (
            <RitualGameExperience
              state={state}
              onSetIgnitionMode={handleSetIgnitionMode}
              onSetMoodPulse={handleSetMoodPulse}
              onSelectKnotChoice={(knotId, choiceId) => {
                handleSelectShiftChoice(knotId, choiceId);
                handleUnlockKnot(knotId);
              }}
              onMarkHotspotExplored={handleToggleHotspotZone}
              onSelectFantasyBranch={handleSelectFantasyBranch}
              onToggleVoiceFavorite={handleTogglePracticedPhrase}
              onToggleAcceptDare={handleToggleAcceptDare}
              onToggleSealCharter={handleToggleSealCharter}
              onOpenLibrary={() => navigateStage('deconstruct')}
              onResetProgress={handleResetProgress}
              confirmReset={confirmReset}
              onSetConfirmReset={setConfirmReset}
              onTapFeedback={onTapFeedback}
            />
          )}

          {state.activeStage === 'deconstruct' && (
            <StageDeconstruct
              candlelightMode={state.candlelightMode}
              activeIndex={state.deconstructIndex ?? 0}
              onChangeActiveIndex={(idx: number) =>
                setState((prev) => ({ ...prev, deconstructIndex: idx, updatedAt: Date.now() }))
              }
              knotSelections={state.knotSelections}
              flippedKnotIds={state.flippedKnotIds}
              onSelectShiftChoice={handleSelectShiftChoice}
              onUnlockKnot={handleUnlockKnot}
              onContinueToFantasy={() => navigateStage('pleasure-science')}
            />
          )}

          {state.activeStage === 'pleasure-science' && (
            <StageBodyPleasure
              candlelightMode={state.candlelightMode}
              subTab={state.pleasureSubTab ?? 'pillars'}
              onChangeSubTab={(tab: ScienceSubTab) =>
                setState((prev) => ({ ...prev, pleasureSubTab: tab, updatedAt: Date.now() }))
              }
              activePillarIndex={state.pleasurePillarIndex ?? 0}
              onChangePillarIndex={(idx: number) =>
                setState((prev) => ({ ...prev, pleasurePillarIndex: idx, updatedAt: Date.now() }))
              }
              activeZoneIndex={state.pleasureZoneIndex ?? 0}
              onChangeZoneIndex={(idx: number) =>
                setState((prev) => ({ ...prev, pleasureZoneIndex: idx, updatedAt: Date.now() }))
              }
              readPillarIds={state.readPillarIds}
              exploredHotspotIds={state.exploredHotspotIds}
              selectedTensionLocks={state.selectedTensionLocks}
              completedPrepStepIds={state.completedPrepStepIds}
              onToggleReadPillar={handleToggleReadPillar}
              onToggleHotspotZone={handleToggleHotspotZone}
              onToggleTensionLock={handleToggleTensionLock}
              onTogglePrepStep={handleTogglePrepStep}
              onBackToDeconstruct={() => navigateStage('deconstruct')}
              onContinueToFantasy={() => navigateStage('fantasy')}
            />
          )}

          {state.activeStage === 'fantasy' && (
            <StageFantasyTheater
              candlelightMode={state.candlelightMode}
              selectedSceneId={state.fantasySceneId ?? 'scene-candle-tease'}
              onChangeSelectedScene={(sceneId: FantasySceneId) =>
                setState((prev) => ({ ...prev, fantasySceneId: sceneId, updatedAt: Date.now() }))
              }
              heatMode={state.fantasyHeatMode ?? 'raw'}
              onChangeHeatMode={(mode: FantasyHeatMode) =>
                setState((prev) => ({ ...prev, fantasyHeatMode: mode, updatedAt: Date.now() }))
              }
              layerTab={state.fantasyLayerTab ?? 'scene'}
              onChangeLayerTab={(tab: SceneLayerTab) =>
                setState((prev) => ({ ...prev, fantasyLayerTab: tab, updatedAt: Date.now() }))
              }
              fantasyBranchChoices={state.fantasyBranchChoices}
              onSelectBranch={handleSelectFantasyBranch}
              favoriteFantasyIds={state.favoriteFantasyIds}
              customFantasy={state.customFantasy}
              savedCustomFantasies={state.savedCustomFantasies}
              onToggleFavoriteFantasy={handleToggleFavoriteFantasy}
              onUpdateCustomFantasy={handleUpdateCustomFantasy}
              onSaveCustomFantasy={handleSaveCustomFantasy}
              onRemoveSavedCustomFantasy={handleRemoveSavedCustomFantasy}
              onBackToDeconstruct={() => navigateStage('pleasure-science')}
              onContinueToVoice={() => navigateStage('voice')}
            />
          )}

          {state.activeStage === 'voice' && (
            <StageVoiceLab
              candlelightMode={state.candlelightMode}
              selectedSituation={state.voiceSituationFilter ?? 'self-mirror'}
              onChangeSelectedSituation={(sit: VoiceSituationFilter) =>
                setState((prev) => ({ ...prev, voiceSituationFilter: sit, updatedAt: Date.now() }))
              }
              practicedPhraseIds={state.practicedPhraseIds}
              voiceRoleplayChoices={state.voiceRoleplayChoices}
              voiceMessageSelection={state.voiceMessageSelection}
              onTogglePracticedPhrase={handleTogglePracticedPhrase}
              onSelectVoiceRoleplay={handleSelectVoiceRoleplay}
              onUpdateVoiceMessageSelection={handleUpdateVoiceMessageSelection}
              onBackToFantasy={() => navigateStage('fantasy')}
              onContinueToArena={() => navigateStage('arena')}
            />
          )}

          {state.activeStage === 'arena' && (
            <Stage4Arena
              candlelightMode={state.candlelightMode}
              ignitionMode={state.ignitionMode}
              activeTab={state.arenaSubTab ?? 'drills'}
              onChangeActiveTab={(tab: ArenaSubTabId) =>
                setState((prev) => ({ ...prev, arenaSubTab: tab, updatedAt: Date.now() }))
              }
              activeWing={state.arenaWingId ?? 'W1'}
              onChangeActiveWing={(wing: AnalWingId) =>
                setState((prev) => ({ ...prev, arenaWingId: wing, updatedAt: Date.now() }))
              }
              arsenalCategoryFilter={state.arsenalCategoryFilter ?? 'all'}
              onChangeArsenalCategoryFilter={(filter: ArsenalFilterId) =>
                setState((prev) => ({ ...prev, arsenalCategoryFilter: filter, updatedAt: Date.now() }))
              }
              activeDareIndex={state.activeDareIndex ?? 0}
              onChangeActiveDareIndex={(idx: number) =>
                setState((prev) => ({ ...prev, activeDareIndex: idx, updatedAt: Date.now() }))
              }
              favoriteDareIds={state.favoriteDareIds}
              acceptedDareIds={state.acceptedDareIds}
              onToggleFavoriteDare={handleToggleFavoriteDare}
              onToggleAcceptDare={handleToggleAcceptDare}
              pulseCheckIns={state.pulseCheckIns}
              onAddPulseCheckIn={handleAddPulseCheckIn}
              progress={progress}
              personalizedPlan={personalizedPlan}
              drillRehearsalChoices={state.drillRehearsalChoices}
              completedDrillIds={state.completedDrillIds}
              drillNotes={state.drillNotes}
              completedNightNumbers={state.completedNightNumbers}
              favoriteArsenalIds={state.favoriteArsenalIds}
              nightBuilder={state.nightBuilder}
              charterVowIds={state.charterVowIds}
              charterCustomLine={state.charterCustomLine}
              charterSealed={state.charterSealed}
              onSelectDrillRehearsal={handleSelectDrillRehearsal}
              onToggleDrillCompleted={handleToggleDrillCompleted}
              onUpdateDrillNote={handleUpdateDrillNote}
              onToggleNightCompleted={handleToggleNightCompleted}
              onToggleFavoriteArsenal={handleToggleFavoriteArsenal}
              onUpdateNightBuilder={handleUpdateNightBuilder}
              onToggleCharterVow={handleToggleCharterVow}
              onUpdateCharterCustomLine={handleUpdateCharterCustomLine}
              onToggleSealCharter={handleToggleSealCharter}
              onBackToVoice={() => navigateStage('voice')}
            />
          )}
        </main>
      </div>
    </div>
  );
};
