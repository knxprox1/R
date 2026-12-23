/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 5: Complete v4.0 Sanctuary Shell Orchestrator
 *
 * Connects:
 * - Welcome / Zero-Knowledge Local Vault Gate & RAM-Only Incognito Mode
 * - Smart Auto-Lock (3-min idle + visibilitychange / pagehide)
 * - Instant Panic Shield (1-tap + Esc + Shift×3 -> neutral decoy + immediate lock)
 * - Stage 1 & Stage 2 Adaptive Funnels + Analytical Mirror Maps
 * - Stage 3 Interactive Knowledge Units + Dual-Exit Gate + Sanctuary Exit + Liberation Covenant
 * - Stage 4 «حلبة الجنون» (4 Wings · 9 Tracks · 27 Drills · 10 Templates) + Live 7-Card Fingerprint
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  DrillCompletionRecord,
  EvolutionRecheckSnapshot,
  ForbiddenDoorV4State,
  PrivacyMode,
  QuestionAnswer,
  Stage3UnitId,
  StageId,
} from '../data/types.ts';
import {
  appendEvolutionSnapshot,
  buildHydratedArenaContext,
  buildLiveFingerprintDossier,
  createInitialV4State,
  extractSignalVector,
  runDifferentialDiagnosis,
} from '../data/funnelEngine.ts';
import { ALL_V4_STAGE_QUESTIONS } from '../data/stage2Data.ts';
import {
  createAutoLockController,
  hasStoredV4Vault,
  NEUTRAL_TAB_TITLE,
  persistV4Vault,
  type UnlockedV4VaultSession,
} from '../data/vault.ts';
import {
  PanicDecoyScreen,
  PrivacyVaultGate,
  SanctuaryTopBar,
  usePanicShieldHotkeys,
  VaultControlsSheet,
} from './PrivacyAndPanicShield.tsx';
import { StageFunnelFlow } from './StageFunnelFlow.tsx';
import {
  Stage1AnalyticalMap,
  Stage2AnalyticalMap,
} from './AnalyticalMirrorMaps.tsx';
import {
  Stage3Experience,
  type Stage3ActiveView,
} from './Stage3Experience.tsx';
import { Stage4Arena } from './Stage4Arena.tsx';
import { EvolutionRecheckTimeline } from './EvolutionRecheckTimeline.tsx';
import { getForbiddenDoorTheme } from './themeTokens.ts';

export interface ForbiddenDoorV4ShellProps {
  onClose?: () => void;
  onTapFeedback?: () => void;
}

const STAGE_LABELS: Record<StageId, string> = {
  welcome: 'بوابة الخصوصية',
  stage1: 'المرحلة ١ · الخلفية والمكابح',
  'stage1-map': 'مرآة المرحلة ١',
  stage2: 'المرحلة ٢ · الداخل والحدود',
  'stage2-map': 'خريطتكِ التحليلية',
  stage3: 'المرحلة ٣ · المعرفة الصافية',
  'dual-exit-gate': 'بوابة القرار الحر',
  'sanctuary-exit': 'مخرج الملاذ الكامل',
  'liberation-covenant': 'ميثاق التحرر',
  stage4: 'المرحلة ٤ · حلبة الجنون',
  recheck: 'إعادة المعايرة الزمنية',
};

export const ForbiddenDoorV4Shell: React.FC<ForbiddenDoorV4ShellProps> = ({
  onClose,
  onTapFeedback,
}) => {
  const [hasVaultOnDisk, setHasVaultOnDisk] = useState<boolean>(() =>
    hasStoredV4Vault()
  );
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>('incognito-ram');
  const [vaultSession, setVaultSession] = useState<UnlockedV4VaultSession | null>(
    null
  );
  const [lockedReason, setLockedReason] = useState<
    'idle' | 'hidden' | 'manual' | null
  >(null);

  const [state, setState] = useState<ForbiddenDoorV4State>(() =>
    createInitialV4State()
  );
  const [panicActive, setPanicActive] = useState<boolean>(false);
  const [vaultSheetOpen, setVaultSheetOpen] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const scrollToTop = useCallback(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Mask browser tab title to neutral text for the entire lifetime of the sanctuary overlay
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const prevTitle = document.title;
    document.title = NEUTRAL_TAB_TITLE;
    return () => {
      document.title = prevTitle;
    };
  }, []);

  // Re-encrypt & persist on every state change ONLY when unlocked in encrypted-vault mode
  useEffect(() => {
    if (!unlocked || privacyMode !== 'encrypted-vault' || !vaultSession) return;
    void persistV4Vault(state, vaultSession).catch(() => {
      // Storage quota / unavailable fallback keeps live RAM state intact
    });
  }, [state, unlocked, privacyMode, vaultSession]);

  // Smart Auto-Lock (3-minute idle + visibilitychange / pagehide) in encrypted vault mode
  const lockVault = useCallback((reason: 'idle' | 'hidden' | 'manual') => {
    setVaultSession(null);
    setUnlocked(false);
    setVaultSheetOpen(false);
    setLockedReason(reason);
    setHasVaultOnDisk(hasStoredV4Vault());
  }, []);

  useEffect(() => {
    if (!unlocked || privacyMode !== 'encrypted-vault') return;
    const controller = createAutoLockController({
      onLock: (reason) => lockVault(reason),
    });
    return () => controller.destroy();
  }, [unlocked, privacyMode, lockVault]);

  // Instant Panic Shield (1-Tap, Esc, or Triple-Shift)
  const triggerPanic = useCallback(() => {
    setPanicActive(true);
    setVaultSheetOpen(false);
    if (privacyMode === 'encrypted-vault' && unlocked) {
      lockVault('manual');
    }
  }, [privacyMode, unlocked, lockVault]);

  usePanicShieldHotkeys(!panicActive, triggerPanic);

  // Derived Diagnostic Engine & Live 7-Card Fingerprint
  const vector = useMemo(
    () => extractSignalVector(ALL_V4_STAGE_QUESTIONS, state.answers),
    [state.answers]
  );
  const diagnosis = useMemo(() => runDifferentialDiagnosis(vector), [vector]);
  const hydratedContext = useMemo(
    () => buildHydratedArenaContext(ALL_V4_STAGE_QUESTIONS, state.answers, diagnosis),
    [state.answers, diagnosis]
  );
  const dossier = useMemo(
    () => buildLiveFingerprintDossier(state, ALL_V4_STAGE_QUESTIONS),
    [state]
  );

  const navigateStage = useCallback(
    (nextStage: StageId) => {
      onTapFeedback?.();
      setState((prev) => ({
        ...prev,
        activeStage: nextStage,
        updatedAt: Date.now(),
      }));
      scrollToTop();
    },
    [onTapFeedback, scrollToTop]
  );

  const handleSaveAnswer = useCallback((answer: QuestionAnswer) => {
    setState((prev) => ({
      ...prev,
      answers: {
        ...prev.answers,
        [answer.questionId]: answer,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleMarkUnitViewed = useCallback((unitId: Stage3UnitId) => {
    setState((prev) => {
      if (prev.stage3ViewedUnits.includes(unitId)) return prev;
      const nextViewed = [...prev.stage3ViewedUnits, unitId];
      return {
        ...prev,
        stage3ViewedUnits: nextViewed,
        stage3Completed: nextViewed.length >= 5,
        updatedAt: Date.now(),
      };
    });
  }, []);

  const handleSaveDrillRecord = useCallback((record: DrillCompletionRecord) => {
    setState((prev) => ({
      ...prev,
      arenaDrills: {
        ...prev.arenaDrills,
        [record.drillId]: record,
      },
      updatedAt: Date.now(),
    }));
  }, []);

  const handleSaveRecheckSnapshot = useCallback(
    (snapshot: EvolutionRecheckSnapshot) => {
      setState((prev) => ({
        ...prev,
        recheckTimeline: appendEvolutionSnapshot(prev.recheckTimeline, snapshot),
        updatedAt: Date.now(),
      }));
    },
    []
  );

  const handleDeleteRecheckSnapshot = useCallback((snapshotId: string) => {
    setState((prev) => ({
      ...prev,
      recheckTimeline: prev.recheckTimeline.filter((s) => s.id !== snapshotId),
      updatedAt: Date.now(),
    }));
  }, []);

  const handleClearRecheckTimeline = useCallback(() => {
    setState((prev) => ({
      ...prev,
      recheckTimeline: [],
      updatedAt: Date.now(),
    }));
  }, []);

  const toggleCandlelight = useCallback(() => {
    onTapFeedback?.();
    setState((prev) => ({
      ...prev,
      candlelightMode: !prev.candlelightMode,
      updatedAt: Date.now(),
    }));
  }, [onTapFeedback]);

  const toggleSilentVoice = useCallback(() => {
    setState((prev) => ({
      ...prev,
      silentVoiceMode: !prev.silentVoiceMode,
      updatedAt: Date.now(),
    }));
  }, []);

  const useGentleArenaFraming = useMemo(
    () =>
      diagnosis.scopedToOuterOnly ||
      diagnosis.religiousFullStopLock ||
      diagnosis.safetyOverrides.flag_trauma_coercion ||
      diagnosis.primaryPattern === 'P4_RELATIONAL_ATTACHMENT' ||
      diagnosis.primaryPattern === 'P3_NEURO_SOMATIC_GUARD' ||
      vector.active_brakes.includes('social_gaze') ||
      vector.active_brakes.includes('family_imprint'),
    [diagnosis, vector.active_brakes]
  );

  const stageHeaderLabel = useMemo(() => {
    if (state.activeStage === 'stage4' && useGentleArenaFraming) {
      return 'المرحلة ٤ · مساحة التدريب الفردي';
    }
    return STAGE_LABELS[state.activeStage];
  }, [state.activeStage, useGentleArenaFraming]);

  const defaultRecheckMaxStation = useMemo(() => {
    if (vector.boundary_tier === 'full-stop') return 0 as const;
    const positiveStations = (
      Object.entries(hydratedContext.sensoryRatings) as Array<[string, string]>
    )
      .filter(([, rating]) => rating === 'comfortable' || rating === 'curious')
      .map(([id]) => Number(id))
      .filter((id) => id <= hydratedContext.allowedMaxStation);
    if (positiveStations.length > 0) {
      return Math.max(...positiveStations) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
    }
    return 2 as const;
  }, [vector.boundary_tier, hydratedContext]);

  const t = useMemo(
    () => getForbiddenDoorTheme(state.candlelightMode),
    [state.candlelightMode]
  );

  if (panicActive) {
    return (
      <PanicDecoyScreen
        onResumePrivateSpace={() => setPanicActive(false)}
      />
    );
  }

  return (
    <div
      data-proto-overlay=""
      dir="rtl"
      className={`fixed inset-0 z-[999] flex flex-col h-[100dvh] w-full overflow-hidden print:static print:block print:h-auto print:overflow-visible print:bg-white print:text-black ${t.canvas}`}
    >
      {unlocked && (
        <SanctuaryTopBar
          candlelightMode={state.candlelightMode}
          privacyMode={privacyMode}
          stageLabel={stageHeaderLabel}
          onToggleTheme={toggleCandlelight}
          onOpenVaultControls={() => setVaultSheetOpen(true)}
          onTriggerPanic={triggerPanic}
          onExitOverlay={onClose}
        />
      )}

      <VaultControlsSheet
        open={vaultSheetOpen}
        candlelightMode={state.candlelightMode}
        privacyMode={privacyMode}
        currentState={state}
        onClose={() => setVaultSheetOpen(false)}
        onPromotedToVault={(session) => {
          setVaultSession(session);
          setPrivacyMode('encrypted-vault');
          setHasVaultOnDisk(true);
        }}
        onLockNow={() => lockVault('manual')}
        onAtomicWipe={() => {
          setVaultSession(null);
          setPrivacyMode('incognito-ram');
          setHasVaultOnDisk(false);
          setUnlocked(false);
          setLockedReason(null);
          setVaultSheetOpen(false);
          setState(createInitialV4State());
        }}
      />

      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain print:overflow-visible"
      >
        {!unlocked ? (
          <div className="relative">
            {onClose && (
              <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium ${t.secondaryBtn}`}
                >
                  إغلاق والعودة
                </button>
                <button
                  type="button"
                  onClick={triggerPanic}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold ${t.primaryBtn}`}
                >
                  إخفاء فوري
                </button>
              </div>
            )}
            <PrivacyVaultGate
              candlelightMode={state.candlelightMode}
              hasExistingVault={hasVaultOnDisk}
              lockedReason={lockedReason}
              onEnterIncognito={(initial) => {
                setState(initial);
                setPrivacyMode('incognito-ram');
                setVaultSession(null);
                setLockedReason(null);
                setUnlocked(true);
                scrollToTop();
              }}
              onUnlockVault={(loadedState, session) => {
                setState(
                  loadedState.activeStage === 'welcome'
                    ? { ...loadedState, activeStage: 'stage1' }
                    : loadedState
                );
                setVaultSession(session);
                setPrivacyMode('encrypted-vault');
                setHasVaultOnDisk(true);
                setLockedReason(null);
                setUnlocked(true);
                scrollToTop();
              }}
              onVaultWiped={() => {
                setHasVaultOnDisk(false);
                setLockedReason(null);
                setState(createInitialV4State());
              }}
              onToggleTheme={toggleCandlelight}
            />
          </div>
        ) : (
          <main className="min-h-full">
            {state.activeStage === 'stage1' && (
              <StageFunnelFlow
                stage={1}
                candlelightMode={state.candlelightMode}
                reducedMotion={state.reducedMotionOverride}
                answers={state.answers}
                onSaveAnswer={handleSaveAnswer}
                onScrollTop={scrollToTop}
                onCompleteStage={() => {
                  setState((prev) => ({
                    ...prev,
                    stage1Completed: true,
                    activeStage: 'stage1-map',
                    updatedAt: Date.now(),
                  }));
                  scrollToTop();
                }}
              />
            )}

            {state.activeStage === 'stage1-map' && (
              <Stage1AnalyticalMap
                candlelightMode={state.candlelightMode}
                vector={vector}
                diagnosis={diagnosis}
                onContinueToStage2={() => navigateStage('stage2')}
                onReviewStage1={() => navigateStage('stage1')}
              />
            )}

            {state.activeStage === 'stage2' && (
              <StageFunnelFlow
                stage={2}
                candlelightMode={state.candlelightMode}
                reducedMotion={state.reducedMotionOverride}
                answers={state.answers}
                onSaveAnswer={handleSaveAnswer}
                onScrollTop={scrollToTop}
                onCompleteStage={() => {
                  setState((prev) => ({
                    ...prev,
                    stage2Completed: true,
                    activeStage: 'stage2-map',
                    updatedAt: Date.now(),
                  }));
                  scrollToTop();
                }}
                onBackFromStageStart={() => navigateStage('stage1-map')}
              />
            )}

            {state.activeStage === 'stage2-map' && (
              <Stage2AnalyticalMap
                candlelightMode={state.candlelightMode}
                vector={vector}
                diagnosis={diagnosis}
                hydratedContext={hydratedContext}
                onContinueToStage3={() => navigateStage('stage3')}
                onReviewStage2={() => navigateStage('stage2')}
              />
            )}

            {(state.activeStage === 'stage3' ||
              state.activeStage === 'dual-exit-gate' ||
              state.activeStage === 'sanctuary-exit' ||
              state.activeStage === 'liberation-covenant') && (
              <Stage3Experience
                candlelightMode={state.candlelightMode}
                reducedMotion={state.reducedMotionOverride}
                diagnosis={diagnosis}
                gentleArenaFraming={useGentleArenaFraming}
                viewedUnits={state.stage3ViewedUnits}
                activeView={state.activeStage as Stage3ActiveView}
                onMarkUnitViewed={handleMarkUnitViewed}
                onNavigateView={(view) => {
                  setState((prev) => ({
                    ...prev,
                    activeStage: view,
                    dualExitDecision:
                      view === 'sanctuary-exit'
                        ? 'sanctuary-exit'
                        : prev.dualExitDecision,
                    updatedAt: Date.now(),
                  }));
                  scrollToTop();
                }}
                onAcceptCovenant={() => {
                  setState((prev) => ({
                    ...prev,
                    dualExitDecision: 'enter-arena',
                    covenantAcceptedAt: Date.now(),
                    activeStage: 'stage4',
                    updatedAt: Date.now(),
                  }));
                  scrollToTop();
                }}
                onFinishSanctuary={() => {
                  if (privacyMode === 'encrypted-vault') {
                    lockVault('manual');
                  }
                  onClose?.();
                }}
                onBackToStage2Map={() => navigateStage('stage2-map')}
                onScrollTop={scrollToTop}
              />
            )}

            {state.activeStage === 'stage4' && (
              <Stage4Arena
                candlelightMode={state.candlelightMode}
                reducedMotion={state.reducedMotionOverride}
                silentVoiceMode={state.silentVoiceMode}
                gentleArenaFraming={useGentleArenaFraming}
                onToggleSilentVoice={toggleSilentVoice}
                diagnosis={diagnosis}
                hydratedContext={hydratedContext}
                arenaDrills={state.arenaDrills}
                dossier={dossier}
                onSaveDrillRecord={handleSaveDrillRecord}
                onOpenRecheck={() => navigateStage('recheck')}
                onBackToStage3={() => navigateStage('stage3')}
                onScrollTop={scrollToTop}
              />
            )}

            {state.activeStage === 'recheck' && (
              <EvolutionRecheckTimeline
                candlelightMode={state.candlelightMode}
                timeline={state.recheckTimeline}
                allowedMaxStation={hydratedContext.allowedMaxStation}
                defaultAutonomic={vector.autonomic_state}
                defaultBoundary={vector.boundary_tier}
                defaultTopBrake={vector.active_brakes[0]}
                defaultDesireDriver={vector.desire_driver}
                defaultMaxStation={defaultRecheckMaxStation}
                gentleArenaFraming={useGentleArenaFraming}
                onSaveSnapshot={handleSaveRecheckSnapshot}
                onDeleteSnapshot={handleDeleteRecheckSnapshot}
                onClearTimeline={handleClearRecheckTimeline}
                onBackToArena={() => navigateStage('stage4')}
              />
            )}
          </main>
        )}
      </div>
    </div>
  );
};
