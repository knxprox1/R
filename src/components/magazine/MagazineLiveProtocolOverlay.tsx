import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  EyeOff,
  Flame,
  Headphones,
  Lock,
  Moon,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Sun,
  Undo2,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import {
  appendProtocolHistory,
  BARRIER_SOURCE_LABELS,
  clearProtocolDraft,
  createInitialProtocolDraft,
  diagnoseProtocolSession,
  PROTOCOL_SUBTITLE,
  PROTOCOL_TITLE,
  readProtocolDraft,
  saveProtocolDraft,
  saveProtocolHistory,
  wipeAllProtocolData,
  type ProtocolDraftState,
  type SavedProtocolRecord,
} from '../../data/magazineLiveProtocols';
import {
  clearEncryptedVault,
  disableEncryptedVault,
  enableEncryptedVault,
  isEncryptedVaultEnabled,
  persistEncryptedVaultWithSession,
  unlockEncryptedVault,
  type ProtocolVaultPayload,
  type UnlockedVaultSession,
} from '../../data/protocolVault';
import type { ChatDiscussInput } from '../../data/types';
import { toArabicDigits } from '../../game/engine';
import { ProtocolErrorBoundary } from './protocol/ProtocolErrorBoundary';
import { ProtocolMeasurementTheater } from './protocol/ProtocolMeasurementTheater';
import { ProtocolLockGate, ProtocolPrivacyModal } from './protocol/ProtocolPrivacyModal';
import { ProtocolTransparencyPanel } from './protocol/ProtocolTransparencyPanel';
import {
  createInitialSessionState,
  protocolSessionReducer,
  type AmbientHint,
} from './protocol/useProtocolSessionReducer';
import {
  BrakeHexRadar,
  DualControlMatrixChart,
  QuadStateBars,
  QuadStateCompassSvg,
  TactileScoreDial,
} from './protocol/ProtocolVisuals';
import { useProtocolAudio } from './protocol/useProtocolAudio';

const ProtocolTrainingPhase = lazy(() =>
  import('./protocol/ProtocolTrainingPhase').then((m) => ({ default: m.ProtocolTrainingPhase }))
);
const ProtocolReportPhase = lazy(() =>
  import('./protocol/ProtocolReportPhase').then((m) => ({ default: m.ProtocolReportPhase }))
);

const IDLE_LOCK_MS = 5 * 60 * 1000;

function PhaseLoadingFallback() {
  return (
    <div className="my-12 py-10 text-center space-y-2">
      <div className="w-7 h-7 mx-auto border-2 border-[#E5BCCB] border-t-[#C2185B] rounded-full animate-spin" />
      <p className="text-[12px] font-bold text-[#6E4457]">جارٍ تجهيز المرحلة…</p>
    </div>
  );
}

interface MagazineLiveProtocolOverlayProps {
  isOpen: boolean;
  role: 'wife' | 'husband' | null | undefined;
  onClose: () => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}

const PHASE_LABELS: readonly string[] = [
  '١. التهيئة والتنفّس',
  '٢. الاستكشاف الحيّ',
  '٣. خريطتكِ والحقائق',
  '٤. قراركِ الحرّ',
  '٥. التجربة التدريبية',
  '٦. الخريطة والخطة',
];

export function MagazineLiveProtocolOverlay({
  isOpen,
  role,
  onClose,
  onDiscussInChat,
  onTapFeedback,
}: MagazineLiveProtocolOverlayProps) {
  const isHusband = role === 'husband';
  const [session, dispatch] = useReducer(
    protocolSessionReducer,
    undefined,
    () => createInitialSessionState()
  );
  const {
    draft,
    undoStack,
    history,
    lastSavedRecordId,
    savedToast,
    showResumeBanner,
    privacyShield,
    showPrivacyModal,
    incognitoMode,
    vaultEnabled,
    vaultLocked,
    soundEnabled,
    voiceEnabled,
    eveningMode,
    entryTensionHint,
    ambientHint,
  } = session;

  const vaultSessionRef = useRef<UnlockedVaultSession | null>(null);
  const lastEscTimeRef = useRef<number>(0);

  // Strict un-shortened opening breathing (4-2-6)
  const [targetCycles, setTargetCycles] = useState<4 | 6>(4);
  const [breathStarted, setBreathStarted] = useState<boolean>(false);
  const [breathRunning, setBreathRunning] = useState<boolean>(false);
  const [breathStage, setBreathStage] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathSecLeft, setBreathSecLeft] = useState<number>(4);
  const [breathCycleNum, setBreathCycleNum] = useState<number>(1);
  const [breathDone, setBreathDone] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const audio = useProtocolAudio(
    soundEnabled && !privacyShield && !vaultLocked && isOpen,
    voiceEnabled
  );
  const { playTone, speakArabic, stopAllAudio, pulseHaptic, speechSupported } = audio;

  const lockVaultInMemory = useCallback(() => {
    stopAllAudio();
    setBreathRunning(false);
    vaultSessionRef.current = null;
    if (isEncryptedVaultEnabled()) {
      dispatch({ type: 'LOCK_VAULT' });
    }
  }, [stopAllAudio]);

  const handleQuickExit = useCallback(() => {
    stopAllAudio();
    setBreathRunning(false);
    dispatch({ type: 'SET_PRIVACY_SHIELD', open: false });
    dispatch({ type: 'SET_PRIVACY_MODAL', open: false });
    if (vaultEnabled && !incognitoMode) {
      vaultSessionRef.current = null;
      dispatch({ type: 'LOCK_VAULT' });
    }
    onClose();
  }, [incognitoMode, onClose, stopAllAudio, vaultEnabled]);

  useEffect(() => {
    if (!isOpen) return;
    const hasVault = isEncryptedVaultEnabled();
    dispatch({
      type: 'SYNC_VAULT_STATUS',
      hasVault,
      hasActiveSession: Boolean(vaultSessionRef.current),
    });
    if (!hasVault && !incognitoMode) {
      const saved = readProtocolDraft();
      if (saved && (saved.phase > 1 || saved.breathingCyclesCompleted > 0 || saved.questionIdx > 0)) {
        dispatch({ type: 'SET_RESUME_BANNER', open: true });
      }
    }
  }, [incognitoMode, isOpen]);

  // Persist draft (never writes in incognito or while vault is locked)
  useEffect(() => {
    if (!isOpen || incognitoMode || vaultLocked) return;
    if (vaultEnabled) {
      const activeSession = vaultSessionRef.current;
      if (!activeSession) return;
      const timer = window.setTimeout(() => {
        void persistEncryptedVaultWithSession(
          {
            schemaVersion: 1,
            protocolId: 'closed-door-v3',
            draft: { ...draft, updatedAt: Date.now() },
            history,
          },
          activeSession
        );
      }, 450);
      return () => window.clearTimeout(timer);
    }
    saveProtocolDraft(draft);
  }, [draft, history, incognitoMode, isOpen, vaultEnabled, vaultLocked]);

  // Auto-lock encrypted vault on tab switch or 5 minutes of inactivity
  useEffect(() => {
    if (!isOpen || !vaultEnabled || vaultLocked || incognitoMode) return;
    let idleTimer = window.setTimeout(lockVaultInMemory, IDLE_LOCK_MS);
    const resetIdle = () => {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(lockVaultInMemory, IDLE_LOCK_MS);
    };
    const handleVisibility = () => {
      if (document.hidden) {
        lockVaultInMemory();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pointerdown', resetIdle, { passive: true });
    window.addEventListener('keydown', resetIdle);
    window.addEventListener('scroll', resetIdle, { passive: true, capture: true });
    return () => {
      window.clearTimeout(idleTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointerdown', resetIdle);
      window.removeEventListener('keydown', resetIdle);
      window.removeEventListener('scroll', resetIdle, true);
    };
  }, [incognitoMode, isOpen, lockVaultInMemory, vaultEnabled, vaultLocked]);

  // Quick-hide keyboard shortcut: Esc once = privacy shield, double Esc = exit to magazine
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showPrivacyModal) {
        dispatch({ type: 'SET_PRIVACY_MODAL', open: false });
        return;
      }
      if (vaultLocked) {
        handleQuickExit();
        return;
      }
      const now = Date.now();
      if (privacyShield && now - lastEscTimeRef.current < 850) {
        handleQuickExit();
        return;
      }
      lastEscTimeRef.current = now;
      stopAllAudio();
      setBreathRunning(false);
      dispatch({ type: 'SET_PRIVACY_SHIELD', open: true });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleQuickExit, isOpen, privacyShield, showPrivacyModal, stopAllAudio, vaultLocked]);

  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const scrollTop = useCallback(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updateDraft = useCallback((updater: (prev: ProtocolDraftState) => ProtocolDraftState) => {
    dispatch({ type: 'UPDATE_DRAFT', updater });
  }, []);

  const handleAmbientHint = useCallback((hint: AmbientHint) => {
    dispatch({ type: 'SET_AMBIENT_HINT', hint });
  }, []);

  const goToPhase = useCallback(
    (phase: 1 | 2 | 3 | 4 | 5 | 6, extra?: Partial<ProtocolDraftState>) => {
      dispatch({ type: 'GO_TO_PHASE', phase, extra });
      scrollTop();
    },
    [scrollTop]
  );

  // Breathing pure 1-second tick
  useEffect(() => {
    if (!isOpen || privacyShield || !breathRunning || draft.phase !== 1) return;
    const id = window.setInterval(() => setBreathSecLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [isOpen, privacyShield, breathRunning, draft.phase]);

  // Breathing clean stage transition effect
  useEffect(() => {
    if (!isOpen || privacyShield || !breathRunning || draft.phase !== 1 || breathSecLeft > 0) return;
    if (breathStage === 'inhale') {
      setBreathStage('hold');
      setBreathSecLeft(2);
      playTone(396, 1.5, 0.03, 'sine');
      pulseHaptic(18);
      speakArabic('ثبات هادئ');
      return;
    }
    if (breathStage === 'hold') {
      setBreathStage('exhale');
      setBreathSecLeft(6);
      playTone(352, 4.8, 0.04, 'sine', 246);
      pulseHaptic([24, 50, 24]);
      speakArabic('زفير بطيء طويل… أرخي الفك والكتفين');
      return;
    }
    dispatch({
      type: 'UPDATE_DRAFT',
      updater: (p) => ({ ...p, breathingCyclesCompleted: p.breathingCyclesCompleted + 1 }),
      recordUndo: false,
    });
    if (breathCycleNum >= targetCycles) {
      setBreathRunning(false);
      setBreathDone(true);
      playTone(528, 1.8, 0.045, 'triangle');
      pulseHaptic([35, 60, 50]);
      speakArabic('ممتاز. أصبحتِ جاهزة لبدء الاستكشاف بهدوء.');
      return;
    }
    setBreathCycleNum((c) => c + 1);
    setBreathStage('inhale');
    setBreathSecLeft(4);
    playTone(264, 3.4, 0.036, 'sine', 396);
    pulseHaptic(28);
    speakArabic('شهيق عميق للبطن');
  }, [
    isOpen,
    privacyShield,
    breathRunning,
    draft.phase,
    breathSecLeft,
    breathStage,
    breathCycleNum,
    targetCycles,
    playTone,
    pulseHaptic,
    speakArabic,
  ]);

  const diagnosis = useMemo(() => diagnoseProtocolSession(draft), [draft]);

  const handleStartFresh = () => {
    onTapFeedback?.();
    stopAllAudio();
    const fresh = createInitialProtocolDraft();
    if (!incognitoMode && !vaultEnabled) {
      clearProtocolDraft();
    } else if (!incognitoMode && vaultEnabled && vaultSessionRef.current) {
      void persistEncryptedVaultWithSession(
        {
          schemaVersion: 1,
          protocolId: 'closed-door-v3',
          draft: fresh,
          history,
        },
        vaultSessionRef.current
      );
    }
    dispatch({ type: 'START_FRESH', freshDraft: fresh });
    setBreathStarted(false);
    setBreathRunning(false);
    setBreathDone(false);
    setBreathCycleNum(1);
    setBreathStage('inhale');
    setBreathSecLeft(4);
    scrollTop();
  };

  const handleStartQuickRecheck = () => {
    onTapFeedback?.();
    stopAllAudio();
    const quickDraft: ProtocolDraftState = {
      ...createInitialProtocolDraft(),
      quickRecheck: true,
      phase: 2,
      maxPhaseReached: 2,
      tensionBefore: draft.tensionBefore ?? 5,
    };
    dispatch({ type: 'START_FRESH', freshDraft: quickDraft });
    setBreathStarted(false);
    setBreathRunning(false);
    setBreathDone(true);
    scrollTop();
  };

  const handleSaveToHistory = () => {
    onTapFeedback?.();
    const record: SavedProtocolRecord = {
      id: `rec-${Date.now()}`,
      completedAt: Date.now(),
      tensionBefore: draft.tensionBefore ?? 5,
      tensionAfter: draft.tensionAfter ?? draft.tensionBefore ?? 5,
      profileTitle: diagnosis.profileTitle,
      topBarrierLabel: diagnosis.topThreeBrakes[0]?.def.label ?? 'غير محدد',
      excitementScore: diagnosis.excitementScore,
      brakeScore: diagnosis.brakeScore,
      consentDecision: draft.consentDecision,
      anchorWord: draft.anchorWord.trim() || 'أمان',
      knowledgeFactPct: diagnosis.knowledgeGap.factPct,
      curiosity: diagnosis.quadProfile.find((q) => q.key === 'curiosity')?.score ?? null,
      heritageImpact: diagnosis.heritageImpactScore10,
      desire: diagnosis.quadProfile.find((q) => q.key === 'desire')?.score ?? null,
      readiness: diagnosis.quadProfile.find((q) => q.key === 'readiness')?.score ?? null,
      changeAttribution: draft.changeAttribution,
      sessionContext: draft.sessionContext,
    };
    if (incognitoMode) {
      dispatch({
        type: 'SET_HISTORY',
        history: [record, ...history].slice(0, 10),
        lastSavedRecordId: record.id,
      });
    } else if (vaultEnabled && vaultSessionRef.current) {
      const next = [record, ...history].slice(0, 10);
      dispatch({ type: 'SET_HISTORY', history: next, lastSavedRecordId: record.id });
      void persistEncryptedVaultWithSession(
        {
          schemaVersion: 1,
          protocolId: 'closed-door-v3',
          draft: { ...draft, updatedAt: Date.now() },
          history: next,
        },
        vaultSessionRef.current
      );
    } else {
      dispatch({
        type: 'SET_HISTORY',
        history: appendProtocolHistory(record),
        lastSavedRecordId: record.id,
      });
    }
    dispatch({ type: 'SET_SAVED_TOAST', open: true });
    playTone(528, 1.1, 0.04, 'triangle');
    window.setTimeout(() => dispatch({ type: 'SET_SAVED_TOAST', open: false }), 2400);
  };

  const handleWipeAll = () => {
    onTapFeedback?.();
    vaultSessionRef.current = null;
    wipeAllProtocolData();
    clearEncryptedVault();
    dispatch({ type: 'WIPE_ALL' });
    setBreathStarted(false);
    setBreathRunning(false);
    setBreathDone(false);
    setBreathCycleNum(1);
    setBreathStage('inhale');
    setBreathSecLeft(4);
    scrollTop();
  };

  const handleUnlockVault = async (passcode: string) => {
    const { payload, session: unlocked } = await unlockEncryptedVault(passcode);
    vaultSessionRef.current = unlocked;
    const loadedDraft = payload.draft ?? createInitialProtocolDraft();
    dispatch({
      type: 'UNLOCK_VAULT',
      draft: loadedDraft,
      history: payload.history,
      showResumeBanner:
        loadedDraft.phase > 1 ||
        loadedDraft.breathingCyclesCompleted > 0 ||
        loadedDraft.questionIdx > 0,
    });
  };

  const handleEnableOrChangeVault = async (passcode: string) => {
    const created = await enableEncryptedVault(
      {
        schemaVersion: 1,
        protocolId: 'closed-door-v3',
        draft: { ...draft, updatedAt: Date.now() },
        history,
      },
      passcode
    );
    vaultSessionRef.current = created;
    dispatch({ type: 'VAULT_ENABLED_OR_CHANGED' });
  };

  const handleDisableVault = () => {
    vaultSessionRef.current = null;
    disableEncryptedVault(draft, history);
    dispatch({ type: 'VAULT_DISABLED' });
  };

  const handleRestorePayload = async (payload: ProtocolVaultPayload) => {
    const nextDraft = payload.draft ?? createInitialProtocolDraft();
    const nextHistory = payload.history;
    dispatch({ type: 'RESTORE_PAYLOAD', draft: nextDraft, history: nextHistory });
    if (incognitoMode) return;
    if (vaultEnabled && vaultSessionRef.current) {
      await persistEncryptedVaultWithSession(
        {
          schemaVersion: 1,
          protocolId: 'closed-door-v3',
          draft: { ...nextDraft, updatedAt: Date.now() },
          history: nextHistory,
        },
        vaultSessionRef.current
      );
    } else {
      saveProtocolDraft(nextDraft);
      saveProtocolHistory(nextHistory);
    }
  };

  if (!isOpen) return null;

  const ambientScale =
    draft.phase === 1 && breathRunning
      ? breathStage === 'inhale'
        ? 'scale-[1.28] opacity-95'
        : breathStage === 'hold'
          ? 'scale-[1.32] opacity-100'
          : 'scale-[0.9] opacity-55'
      : ambientHint === 'calm' || ambientHint === 'tensing'
        ? 'scale-[1.22] opacity-95'
        : 'scale-100 opacity-65';

  const breathCircleScale = !breathStarted
    ? 0.78
    : breathStage === 'inhale'
      ? 1.14
      : breathStage === 'hold'
        ? 1.18
        : 0.72;

  const totalBreathPct = breathDone
    ? 100
    : Math.min(
        99,
        Math.round(
          (((breathCycleNum - 1) * 12 +
            (breathStage === 'inhale'
              ? 4 - breathSecLeft
              : breathStage === 'hold'
                ? 4 + (2 - breathSecLeft)
                : 6 + (6 - breathSecLeft))) /
            (targetCycles * 12)) *
            100
        )
      );

  const canPassBreath = breathDone || draft.breathingCyclesCompleted >= targetCycles;

  // Build radar score map strictly from diagnosis sortedBrakes
  const radarScores = diagnosis.sortedBrakes.reduce(
    (acc, item) => ({ ...acc, [item.def.key]: item.score }),
    { ...draft.brakes }
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={PROTOCOL_TITLE}
      dir="rtl"
      data-proto-overlay="true"
      data-theme-mode={eveningMode ? 'candlelight' : 'silk'}
      className="fixed inset-0 z-[90] flex flex-col bg-[#FFF7FA] text-[#360D21] overflow-hidden transition-colors duration-300"
    >
      {/* Dynamic Ambient Halo */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className={`absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full transition-all duration-[2600ms] ease-in-out ${ambientScale}`}
          style={{
            background:
              draft.phase === 2 && draft.canvasTouched && draft.canvasX > 25
                ? 'radial-gradient(circle, rgba(194,24,91,0.24) 0%, rgba(248,187,208,0.42) 50%, rgba(255,247,250,0) 75%)'
                : 'radial-gradient(circle, rgba(142,24,75,0.18) 0%, rgba(246,195,214,0.4) 48%, rgba(255,247,250,0) 75%)',
          }}
        />
      </div>

      {/* Encrypted Vault Lock Gate */}
      {vaultLocked && !incognitoMode && (
        <ProtocolLockGate
          title={PROTOCOL_TITLE}
          onUnlock={handleUnlockVault}
          onEnterIncognito={() => dispatch({ type: 'ENTER_INCOGNITO' })}
          onWipeEncrypted={handleWipeAll}
          onExit={handleQuickExit}
        />
      )}

      {/* Privacy & Encryption Modal */}
      <ProtocolPrivacyModal
        isOpen={showPrivacyModal}
        onClose={() => dispatch({ type: 'SET_PRIVACY_MODAL', open: false })}
        incognitoMode={incognitoMode}
        onToggleIncognito={(next) =>
          dispatch({
            type: 'SET_INCOGNITO',
            enabled: next,
            requireLockOnExit: isEncryptedVaultEnabled() && !vaultSessionRef.current,
          })
        }
        vaultEnabled={vaultEnabled}
        vaultUnlocked={Boolean(vaultSessionRef.current)}
        draft={draft}
        history={history}
        onEnableOrChangeVault={handleEnableOrChangeVault}
        onDisableVault={handleDisableVault}
        onLockNow={lockVaultInMemory}
        onRestorePayload={handleRestorePayload}
        onWipeAll={handleWipeAll}
      />

      {/* Instant Privacy Shield */}
      {privacyShield && (
        <div
          onClick={() => dispatch({ type: 'SET_PRIVACY_SHIELD', open: false })}
          className="fixed inset-0 z-[110] bg-[#FFF8FB] flex flex-col items-center justify-center p-6 text-center cursor-pointer"
        >
          <Lock className="w-8 h-8 text-[#8E184B] mb-3" />
          <p className="font-display-ar text-[18px] font-extrabold text-[#360D21]">
            الشاشة مخفية والصوت موقوف
          </p>
          <p className="text-[12.5px] font-bold text-[#5E364A] mt-1">
            المسي أي مكان للعودة، أو اضغطي للخروج الفوري للمجلة
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleQuickExit();
            }}
            className="mt-5 min-h-[42px] px-5 bg-[#8E184B] text-white text-[12.5px] font-extrabold ad-cut-tile cursor-pointer"
          >
            خروج فوري للمجلة
          </button>
        </div>
      )}

      {/* Minimal Top HUD */}
      <header className="relative z-20 shrink-0 bg-[#FFF8FB]/92 backdrop-blur-md border-b border-[#E8C5D2]/80 px-3 sm:px-5 pt-2 pb-2">
        <div className="max-w-lg mx-auto flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  handleQuickExit();
                }}
                aria-label="حفظ وخروج"
                className="min-w-[40px] min-h-[40px] px-2 ad-cut-tile border border-[#E5BCCB] bg-white/90 text-[11px] font-extrabold text-[#360D21] inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">خروج</span>
              </button>
              {undoStack.length > 0 && draft.phase === 2 && (
                <button
                  type="button"
                  onClick={() => {
                    onTapFeedback?.();
                    dispatch({ type: 'UNDO_DRAFT' });
                  }}
                  aria-label="تراجع عن آخر تعديل"
                  title="تراجع عن آخر خطوة"
                  className="min-w-[36px] min-h-[40px] px-2 ad-cut-tile border border-[#E5BCCB] bg-white/90 text-[#5E364A] inline-flex items-center justify-center cursor-pointer"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="min-w-0 text-center">
              <span className="text-[10.5px] font-extrabold tracking-[0.06em] text-[#8E184B] block">
                {PROTOCOL_TITLE}
                {incognitoMode ? ' · بلا أثر' : ''}
              </span>
              <span className="text-[11.5px] font-extrabold text-[#360D21] truncate block">
                {PHASE_LABELS[draft.phase - 1]}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  dispatch({ type: 'SET_PRIVACY_MODAL', open: true });
                }}
                aria-label="إعدادات الخصوصية والقفل"
                title="الخصوصية، التشفير، والنسخ الاحتياطي"
                className={`min-w-[38px] min-h-[38px] ad-cut-tile border inline-flex items-center justify-center cursor-pointer transition-colors ${
                  vaultEnabled || incognitoMode
                    ? 'bg-[#FFF0F5] text-[#8E184B] border-[#C2185B]/60'
                    : 'bg-white/90 text-[#5E364A] border-[#E5BCCB]'
                }`}
              >
                {vaultEnabled ? <Lock className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
              </button>
              {speechSupported && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TOGGLE_VOICE' })}
                  aria-label={voiceEnabled ? 'إيقاف القراءة الصوتية' : 'تفعيل القراءة الصوتية العربية'}
                  title={voiceEnabled ? 'القراءة الصوتية مفعّلة' : 'تفعيل صوت موجّه للتنفس والتخيّل'}
                  className={`min-w-[38px] min-h-[38px] ad-cut-tile border inline-flex items-center justify-center cursor-pointer transition-colors ${
                    voiceEnabled
                      ? 'bg-[#C2185B] text-white border-[#C2185B]'
                      : 'bg-white/90 text-[#5E364A] border-[#E5BCCB]'
                  }`}
                >
                  <Headphones className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  setBreathRunning(false);
                  dispatch({ type: 'SET_PRIVACY_SHIELD', open: true });
                }}
                aria-label="إخفاء سريع للشاشة"
                title="إخفاء سريع (Esc)"
                className="min-w-[38px] min-h-[38px] ad-cut-tile border border-[#E5BCCB] bg-white/90 inline-flex items-center justify-center cursor-pointer text-[#5E364A]"
              >
                <EyeOff className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  const nextEvening = !eveningMode;
                  dispatch({ type: 'TOGGLE_EVENING_MODE' });
                  if (!incognitoMode && typeof window !== 'undefined') {
                    try {
                      window.localStorage.setItem(
                        'layali_closed_door_theme',
                        nextEvening ? 'evening' : 'silk'
                      );
                    } catch {
                      // Ignore
                    }
                  }
                }}
                aria-label={eveningMode ? 'التبديل للوضع النهاري' : 'التبديل للوضع المسائي الخافت'}
                title={eveningMode ? 'الوضع النهاري' : 'الوضع المسائي الخافت'}
                className={`min-w-[38px] min-h-[38px] ad-cut-tile border inline-flex items-center justify-center cursor-pointer transition-colors ${
                  eveningMode
                    ? 'bg-[#2D1624] text-[#F48FB1] border-[#F06292]/60'
                    : 'bg-white/90 text-[#5E364A] border-[#E5BCCB]'
                }`}
              >
                {eveningMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'TOGGLE_SOUND' })}
                aria-label={soundEnabled ? 'كتم الصوت' : 'تفعيل الصوت'}
                className="min-w-[38px] min-h-[38px] ad-cut-tile border border-[#E5BCCB] bg-white/90 inline-flex items-center justify-center cursor-pointer text-[#8E184B]"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* 6-Phase Clickable Hairline Indicator */}
          <div className="grid grid-cols-6 gap-1">
            {([1, 2, 3, 4, 5, 6] as const).map((p) => {
              const active = p === draft.phase;
              const unlocked =
                p <= draft.maxPhaseReached && (p !== 5 || draft.consentDecision === 'train');
              return (
                <button
                  key={p}
                  type="button"
                  disabled={!unlocked || active}
                  aria-label={PHASE_LABELS[p - 1]}
                  onClick={() => {
                    if (!unlocked || active) return;
                    setBreathRunning(false);
                    goToPhase(p);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    active
                      ? 'bg-[#C2185B]'
                      : unlocked
                        ? 'bg-[#8E184B]/60 hover:bg-[#8E184B] cursor-pointer'
                        : 'bg-[#F0D4DF]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Viewport Stage */}
      <div
        ref={scrollContainerRef}
        className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-5 py-4 pb-10"
      >
        <div className="max-w-lg mx-auto flex flex-col gap-3.5">
          <ProtocolErrorBoundary onExit={handleQuickExit}>
          {showResumeBanner && (
            <div className="ad-cut-tile bg-[#FFF0F5] border border-[#DFAAC0] px-3 py-2 flex items-center justify-between gap-2 text-[11.5px]">
              <span className="font-extrabold text-[#360D21]">تم استرجاع جلستكِ المحفوظة</span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'SET_RESUME_BANNER', open: false })}
                  className="min-h-[32px] px-2.5 bg-[#8E184B] text-white font-extrabold ad-cut-tile cursor-pointer"
                >
                  متابعة
                </button>
                <button
                  type="button"
                  onClick={handleStartFresh}
                  className="min-h-[32px] px-2 border border-[#D8A5B8] bg-white text-[#360D21] font-extrabold ad-cut-tile cursor-pointer"
                >
                  من جديد
                </button>
              </div>
            </div>
          )}

          {/* PHASE 1: ENTRY + FULL DEEP BREATHING */}
          {draft.phase === 1 && !breathStarted && (
            <div className="min-h-[calc(100dvh-145px)] flex flex-col justify-center gap-5 py-2">
              <div className="flex flex-col gap-2 text-center">
                <span className="text-[11px] font-extrabold tracking-[0.1em] text-[#8E184B]">
                  جلسة وعي واستكشاف خاصة · شاشة كاملة
                </span>
                <h1 className="font-display-ar text-[32px] sm:text-[36px] font-extrabold text-[#360D21] leading-[1.15]">
                  {PROTOCOL_TITLE}
                </h1>
                <p className="text-[14px] font-extrabold text-[#C2185B]">{PROTOCOL_SUBTITLE}</p>
                <p className="text-[12.5px] font-bold text-[#481B31] leading-[1.9] max-w-md mx-auto mt-1">
                  {isHusband
                    ? 'هذه الجلسة مصمّمة لتعيشها الزوجة بخصوصية تامة. يمكنك استعراض خطواتها لتفهم كيف تُقرأ الخريطة بين الفضول والحدود بوعي واحترام.'
                    : 'جلسة صريحة بلا أحكام ولا وعظ. سؤال واحد في كل شاشة يتكيّف مع إجاباتكِ، تقرأين فيها المسافة الحقيقية بين فضولكِ وحدودكِ — وكل شيء يبقى سرّياً على جهازكِ وحدكِ.'}
                </p>
              </div>

              <div className="ad-cut-card bg-white/95 border border-[#E5BCCB] p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-extrabold text-[#360D21]">
                    قبل البداية: نسبة الشدّ الجسدي الآن؟
                  </span>
                  <span className="font-display-ar text-[19px] font-extrabold text-[#C2185B] tabular-nums-ar">
                    {draft.tensionBefore !== null
                      ? `${toArabicDigits(draft.tensionBefore)}/١٠`
                      : 'اختاري'}
                  </span>
                </div>
                <TactileScoreDial
                  min={0}
                  max={10}
                  value={draft.tensionBefore}
                  touched={draft.tensionBefore !== null}
                  lowLabel="مرتاحة"
                  midLabel="شدّ متوسط"
                  highLabel="شدّ عالٍ"
                  ariaLabel="التوتر قبل البداية"
                  onChange={(v) => {
                    dispatch({ type: 'SET_ENTRY_TENSION_HINT', open: false });
                    updateDraft((p) => ({ ...p, tensionBefore: v }));
                  }}
                />
              </div>

              {entryTensionHint && (
                <p className="text-[11.5px] font-extrabold text-[#C2185B] text-center">
                  اختاري رقم الشدّ الحالي (٠–١٠) أولاً لتكون مقارنة «قبل وبعد» دقيقة.
                </p>
              )}

              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="font-extrabold text-[#360D21]">التنفّس الافتتاحي:</span>
                <div className="flex gap-1.5">
                  {([4, 6] as const).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setTargetCycles(cnt)}
                      className={`min-h-[36px] px-3 ad-cut-tile border font-extrabold cursor-pointer ${
                        targetCycles === cnt
                          ? 'bg-[#8E184B] text-white border-[#8E184B]'
                          : 'bg-white border-[#E5BCCB] text-[#360D21]'
                      }`}
                    >
                      {toArabicDigits(cnt)} جولات ({toArabicDigits(cnt * 12)}ث)
                    </button>
                  ))}
                </div>
              </div>

              {speechSupported && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TOGGLE_VOICE' })}
                  className={`min-h-[40px] ad-cut-tile border text-[11.5px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer ${
                    voiceEnabled
                      ? 'bg-[#FFF0F5] border-[#C2185B] text-[#8E184B]'
                      : 'bg-white border-[#EBCAD6] text-[#5E364A]'
                  }`}
                >
                  <Headphones className="w-4 h-4" />
                  {voiceEnabled
                    ? '✓ التوجيه الصوتي العربي مفعّل (لتغمضي عينيكِ)'
                    : 'تفعيل توجيه صوتي عربي للتنفّس والتخيّل (اختياري)'}
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (draft.tensionBefore === null) {
                    dispatch({ type: 'SET_ENTRY_TENSION_HINT', open: true });
                    return;
                  }
                  onTapFeedback?.();
                  setBreathStarted(true);
                  setBreathRunning(true);
                  setBreathDone(false);
                  setBreathCycleNum(1);
                  setBreathStage('inhale');
                  setBreathSecLeft(4);
                  playTone(264, 3.4, 0.038, 'sine', 396);
                  pulseHaptic(28);
                  speakArabic('أغمضي عينيكِ بهدوء… شهيق عميق للبطن');
                }}
                className="min-h-[54px] w-full ad-cut-tile bg-[#C2185B] hover:bg-[#A61C52] text-white font-display-ar text-[15.5px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_14px_28px_-12px_rgba(194,24,91,0.65)]"
              >
                <Wind className="w-4 h-4" />
                ابدئي بالتنفّس العميق
              </button>

              {history.length > 0 && (
                <button
                  type="button"
                  onClick={handleStartQuickRecheck}
                  className="min-h-[42px] ad-cut-tile border border-[#DFAAC0] bg-[#FFF0F5] text-[#8E184B] text-[12px] font-extrabold cursor-pointer"
                >
                  إعادة قياس سريعة · ٥ خطوات (٣ دقائق) لمقارنة تطوّركِ
                </button>
              )}
            </div>
          )}

          {draft.phase === 1 && breathStarted && (
            <div className="min-h-[calc(100dvh-145px)] flex flex-col items-center justify-between text-center gap-4 py-3">
              <div className="w-full flex flex-col gap-2">
                <div className="flex items-center justify-between text-[11.5px] font-extrabold">
                  <span className="text-[#8E184B]">تهيئة الجسد والتنفّس</span>
                  <span className="text-[#360D21] tabular-nums-ar">
                    جولة {toArabicDigits(Math.min(breathCycleNum, targetCycles))} / {toArabicDigits(targetCycles)}
                  </span>
                </div>
                <div className="h-[3px] w-full bg-[#F1D5E0] rounded-full overflow-hidden">
                  <div className="h-full bg-[#C2185B] transition-all duration-700" style={{ width: `${totalBreathPct}%` }} />
                </div>
              </div>

              <div className="relative w-[248px] h-[248px] flex items-center justify-center my-auto">
                <div
                  className="absolute inset-0 rounded-full border border-[#E5B8C9] bg-[#FFEBF2]/70 transition-transform ease-in-out"
                  style={{
                    transform: `scale(${breathCircleScale})`,
                    transitionDuration: breathStage === 'inhale' ? '3800ms' : breathStage === 'hold' ? '1800ms' : '5600ms',
                  }}
                />
                <div
                  className="absolute inset-7 rounded-full border-2 border-[#D6286C]/45 bg-[#FFDCE9]/65 transition-transform ease-in-out"
                  style={{
                    transform: `scale(${breathCircleScale * 0.96})`,
                    transitionDuration: breathStage === 'inhale' ? '3600ms' : breathStage === 'hold' ? '1700ms' : '5400ms',
                  }}
                />
                <div className="relative z-10 w-[138px] h-[138px] rounded-full bg-white border-2 border-[#C2185B] shadow-[0_14px_30px_-14px_rgba(194,24,91,0.45)] flex flex-col items-center justify-center">
                  {canPassBreath ? (
                    <>
                      <CheckCircle2 className="w-8 h-8 text-[#8E184B] mb-0.5" />
                      <span className="text-[12px] font-extrabold text-[#360D21]">جاهزة</span>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] font-extrabold text-[#8E184B]">
                        {breathStage === 'inhale' ? 'شهيق' : breathStage === 'hold' ? 'ثبات' : 'زفير'}
                      </span>
                      <span className="font-display-ar text-[46px] leading-none font-extrabold text-[#360D21] tabular-nums-ar">
                        {toArabicDigits(Math.max(1, breathSecLeft))}
                      </span>
                      <span className="text-[10px] font-bold text-[#5E364A]">٤ · ٢ · ٦</span>
                    </>
                  )}
                </div>
              </div>

              <p className="font-display-ar text-[18px] font-extrabold text-[#360D21] leading-snug min-h-[48px] flex items-center justify-center">
                {canPassBreath
                  ? 'نَفَسكِ الآن أهدأ وأوضح — لنبدأ الاستكشاف الصريح.'
                  : breathStage === 'inhale'
                    ? 'شهيق عميق للبطن… افتحي صدركِ'
                    : breathStage === 'hold'
                      ? 'ثبات هادئ…'
                      : 'زفير بطيء طويل… أرخي الفكّ والكتفين والحوض'}
              </p>

              <div className="w-full flex flex-col gap-2">
                {!canPassBreath ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setBreathRunning((r) => !r)}
                      className="min-h-[48px] w-full ad-cut-tile border border-[#D8A5B8] bg-white text-[13px] font-extrabold text-[#360D21] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {breathRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {breathRunning ? 'إيقاف مؤقت' : 'استئناف'}
                    </button>
                    <span className="text-[11px] font-bold text-[#6E4457]">
                      تُفتح الأسئلة تلقائياً عند إتمام {toArabicDigits(targetCycles)} جولات كاملة.
                    </span>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      goToPhase(2, { questionIdx: 0 });
                    }}
                    className="min-h-[52px] w-full ad-cut-tile bg-[#C2185B] text-white font-display-ar text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_26px_-12px_rgba(194,24,91,0.65)]"
                  >
                    ابدئي الاستكشاف الحيّ
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* PHASE 2: SINGLE-MOMENT ADAPTIVE MEASUREMENT THEATER */}
          {draft.phase === 2 && (
            <ProtocolMeasurementTheater
              draft={draft}
              audio={audio}
              updateDraft={updateDraft}
              onCompleteMeasurement={() => goToPhase(3)}
              onTapFeedback={onTapFeedback}
            />
          )}

          {/* PHASE 3: DUAL CONTROL DIAGNOSIS & TARGETED SCIENCE FACTS */}
          {draft.phase === 3 && (
            <div className="flex flex-col gap-4">
              <article className="ad-cut-card ad-surface-porcelain border border-[#E2B0C3] p-5 flex flex-col gap-3.5">
                <span className="text-[11px] font-extrabold text-[#8E184B] inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  خريطتكِ الشخصية (نموذج التحكّم المزدوج)
                </span>
                <h2 className="font-display-ar text-[23px] font-extrabold text-[#360D21] leading-tight">
                  {diagnosis.profileTitle}
                </h2>
                <p className="text-[12.5px] font-extrabold text-[#8E184B]">{diagnosis.profileTagline}</p>
                <p className="text-[12.5px] font-bold text-[#481B31] leading-[1.88]">
                  {diagnosis.profileSummary}
                </p>

                <div className="ad-cut-tile bg-white border border-[#EBCAD6] p-3">
                  <DualControlMatrixChart
                    excitement={diagnosis.excitementScore}
                    brake={diagnosis.brakeScore}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="ad-cut-tile bg-white border border-[#EBCAD6] p-2.5">
                    <span className="text-[10.5px] font-bold text-[#5E364A] block">محرّك الفضول</span>
                    <span className="font-display-ar text-[22px] font-extrabold text-[#C2185B] tabular-nums-ar">
                      {toArabicDigits(diagnosis.excitementScore)}٪
                    </span>
                  </div>
                  <div className="ad-cut-tile bg-white border border-[#EBCAD6] p-2.5">
                    <span className="text-[10.5px] font-bold text-[#5E364A] block">كابح الحماية</span>
                    <span className="font-display-ar text-[22px] font-extrabold text-[#8E184B] tabular-nums-ar">
                      {toArabicDigits(diagnosis.brakeScore)}٪
                    </span>
                  </div>
                </div>

                {/* Partner Safety Alert if needed */}
                {diagnosis.partnerSafetyLevel === 'needs_talk' && (
                  <div className="ad-cut-tile bg-[#FFF0F3] border-2 border-[#C2185B] p-3 text-[12px] font-bold text-[#360D21] leading-[1.8]">
                    <strong className="text-[#C2185B] block mb-0.5">أولوية رقم ١: أمان الاتفاق مع زوجكِ</strong>
                    أشرتِ أنّه قد يحاول إقناعكِ بالإكمال عند طلب التوقّف. الاسترخاء الجسدي لا يحدث قبل ضمان أن كلمة «توقّف» تُحترم فوراً بلا ضغط.
                  </div>
                )}

                {diagnosis.coldHotInsight && (
                  <p className="text-[12px] font-bold text-[#481B31] bg-white border border-[#EBCAD6] ad-cut-tile p-3 leading-[1.78]">
                    <strong className="text-[#8E184B]">البارد مقابل الحار: </strong>
                    {diagnosis.coldHotInsight}
                  </p>
                )}

                {/* Words that felt "Tense yet Exciting" */}
                {diagnosis.tenseExcitingWords.length > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-extrabold text-[#8E184B]">
                      كلمات «توتّركِ لكنّها تشدّكِ» في نفس الوقت:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {diagnosis.tenseExcitingWords.map((w) => (
                        <span key={w} className="px-2.5 py-1 ad-cut-tile bg-[#FFF0F5] border border-[#C2185B]/60 text-[11.5px] font-extrabold text-[#C2185B]">
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Implicit vs Explicit Swipe Latency Gaps */}
                {diagnosis.implicitGaps.length > 0 && (
                  <div className="ad-cut-tile bg-[#FFF1F6] border border-[#DFAAC0] p-3 flex flex-col gap-1.5">
                    <span className="text-[11px] font-extrabold text-[#8E184B]">
                      لحظات تردّد لافتة في اختبار السحب السريع:
                    </span>
                    {diagnosis.implicitGaps.map((g, i) => (
                      <p key={i} className="text-[11.5px] font-bold text-[#360D21] leading-[1.75]">
                        • <strong>«{g.word}»</strong> ({toArabicDigits(g.seconds)}ث): {g.note}
                      </p>
                    ))}
                  </div>
                )}

                {diagnosis.contradictions.length > 0 && (
                  <div className="ad-cut-tile bg-white border border-[#DFAAC0] p-3 flex flex-col gap-1.5">
                    <span className="text-[11px] font-extrabold text-[#C2185B] inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      قراءات ذكية من إجاباتكِ:
                    </span>
                    {diagnosis.contradictions.map((c, i) => (
                      <p key={i} className="text-[12px] font-bold text-[#360D21] leading-[1.75]">
                        • {c}
                      </p>
                    ))}
                  </div>
                )}

                {/* Independent 4-State Separation (NEVER collapsed into one score) */}
                <div className="pt-3 border-t border-[#EED3DF] flex flex-col gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[11.5px] font-extrabold text-[#360D21]">
                      فصل الحالات الأربع المستقلة
                    </span>
                    <span className="text-[10px] font-bold text-[#6E4457]">
                      الفضول ≠ الخيال ≠ الرغبة ≠ الاستعداد
                    </span>
                  </div>
                  <QuadStateCompassSvg items={diagnosis.quadProfile} />
                  <QuadStateBars items={diagnosis.quadProfile} />
                </div>

                {/* Subjective vs Objective Knowledge Comparison */}
                {(diagnosis.knowledgeGap.selfScore10 !== null || diagnosis.knowledgeGap.factPct !== null) && (
                  <div className="pt-3 border-t border-[#EED3DF] flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
                      <span className="font-extrabold text-[#8E184B]">
                        {diagnosis.knowledgeGap.label}
                      </span>
                      <span className="text-[11px] font-bold text-[#5E364A] tabular-nums-ar shrink-0">
                        تقديركِ: {diagnosis.knowledgeGap.selfScore10 !== null ? `${toArabicDigits(diagnosis.knowledgeGap.selfScore10)}/١٠` : '—'}
                        {' · '}
                        البطاقات: {diagnosis.knowledgeGap.factAnswered > 0 ? `${toArabicDigits(diagnosis.knowledgeGap.factCorrect)}/${toArabicDigits(diagnosis.knowledgeGap.factAnswered)}` : '—'}
                        {diagnosis.knowledgeGap.confidence10 !== null
                          ? ` · الثقة: ${toArabicDigits(diagnosis.knowledgeGap.confidence10)}/١٠`
                          : ''}
                      </span>
                    </div>
                    <p className="text-[12px] font-bold text-[#481B31] leading-[1.78]">
                      {diagnosis.knowledgeGap.note}
                    </p>
                  </div>
                )}

                {/* Descriptive Guardrail: What it shows vs What CANNOT be assumed */}
                <div className="pt-3 border-t border-[#EED3DF] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11.5px]">
                  <div className="flex flex-col gap-1">
                    <span className="font-extrabold text-[#360D21]">ما الذي تصفه إجاباتكِ</span>
                    {diagnosis.whatItShows.map((line, i) => (
                      <p key={i} className="font-bold text-[#481B31] leading-[1.7]">
                        · {line}
                      </p>
                    ))}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-extrabold text-[#8E184B]">ما لا يجوز استنتاجه</span>
                    {diagnosis.cannotAssume.map((line, i) => (
                      <p key={i} className="font-bold text-[#5E364A] leading-[1.7]">
                        · {line}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#EED3DF]">
                  <ProtocolTransparencyPanel
                    overallCompletenessPct={diagnosis.overallCompletenessPct}
                    dimensions={diagnosis.dimensionCompleteness}
                    explanations={diagnosis.whyThisResult}
                  />
                </div>

                {/* Respected "Leave as is" boundaries */}
                {diagnosis.respectedBoundaries.length > 0 && (
                  <div className="pt-2.5 border-t border-[#EED3DF] text-[11.5px] font-bold text-[#360D21] leading-[1.75]">
                    <span className="font-extrabold text-[#8E184B] block">
                      حدود اخترتِ إبقاءها كما هي (نحترم قراركِ دون محاولة إقناع):
                    </span>
                    {diagnosis.respectedBoundaries.map((rb) => rb.label).join(' · ')}
                  </div>
                )}

                {/* Undecided / Neutral Skip Sanctuary */}
                {diagnosis.undecidedList.length > 0 && (
                  <div className="pt-2.5 border-t border-[#EED3DF] text-[11px] font-bold text-[#5E364A] leading-[1.75]">
                    <span className="font-extrabold text-[#360D21] block">
                      مساحات لم تُحسم بعد ({toArabicDigits(diagnosis.undecidedList.length)}) — لا تُحسب رفضاً ولا قبولاً:
                    </span>
                    {diagnosis.undecidedList
                      .map((u) => `${u.stepLabel} (${u.reasonLabel})`)
                      .join(' · ')}
                  </div>
                )}

                {diagnosis.detectedThemes.length > 0 && (
                  <div className="pt-2 border-t border-[#EED3DF] text-[11px] font-bold text-[#5E364A]">
                    <span className="font-extrabold text-[#8E184B]">المواضيع المتكررة في كتابتكِ: </span>
                    {diagnosis.detectedThemes
                      .map((th) => `${th.label} (${th.matchedWords.join('، ')})`)
                      .join(' · ')}
                  </div>
                )}

                {diagnosis.branchAuditNotes.length > 0 && (
                  <p className="pt-2 border-t border-[#F2DCE6] text-[10.5px] font-bold text-[#6E4457] leading-relaxed">
                    شفافية التفرّع: {diagnosis.branchAuditNotes.join(' ')}
                  </p>
                )}
              </article>

              {/* Radar + Anatomy Baseline */}
              <article className="ad-cut-card bg-white border border-[#E5BCCB] p-4 flex flex-col gap-2.5">
                <span className="text-[11px] font-extrabold text-[#8E184B]">رادار الحواجز الستّة</span>
                <BrakeHexRadar brakes={radarScores} />
                <p className="text-[12.5px] font-bold text-[#481B31] leading-[1.88] border-t border-[#F0D8E2] pt-2.5">
                  تلتقي في هذه المنطقة تفرّعات <strong className="text-[#360D21]">العصب الفرجي المشترك</strong> لكنّها لا تفرز أي ترطيب طبيعي. مع الاسترخاء والدفء والمزلق الوفير والبطء، يكتمل الإحساس المريح لدى كثيرات على <strong className="text-[#360D21]">السطح الخارجي فقط</strong> دون أي عمق. الاستجابة تختلف من امرأة لأخرى، و<strong className="text-[#C2185B]">أي ألم حاد يعني التوقّف فوراً</strong>.
                </p>
              </article>

              {/* Top 3 Targeted Science Cards */}
              <div className="flex flex-col gap-2.5">
                <span className="text-[12px] font-extrabold text-[#360D21]">
                  حقائق مخصّصة لأعلى ٣ حواجز عندكِ:
                </span>
                {diagnosis.topThreeBrakes.map(({ def, score }, idx) => {
                  const rawFollow = draft.barrierFollowUps[def.key];
                  const follow = score >= 7 ? rawFollow : undefined;
                  return (
                    <article key={def.key} className="ad-cut-card ad-surface-porcelain border border-[#E5BCCB] p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-[#8E184B]">
                          {toArabicDigits(idx + 1)}. {def.label}
                          {follow?.source ? ` · ${BARRIER_SOURCE_LABELS[follow.source]}` : ''}
                        </span>
                        <span className="text-[11.5px] font-extrabold text-[#360D21] tabular-nums-ar shrink-0">
                          {toArabicDigits(score)} / ١٠
                        </span>
                      </div>
                      {follow?.reviewChoice === 'leave_as_is' ? (
                        <p className="text-[12px] font-bold text-[#481B31] leading-[1.8]">
                          اخترتِ إبقاء هذا الحاجز كما هو حالياً — نحترم حدّكِ بالكامل ولن نعرض محاولات لإعادة صياغته.
                        </p>
                      ) : (
                        <>
                          <p className="text-[11.5px] font-bold text-[#6E4457] line-through">«{def.mythClaim}»</p>
                          <h4 className="font-display-ar text-[15px] font-extrabold text-[#360D21]">{def.factTitle}</h4>
                          <p className="text-[12.5px] font-bold text-[#481B31] leading-[1.85]">{def.factBody}</p>
                          <p className="text-[11.5px] font-extrabold text-[#8E184B] pt-1.5 border-t border-[#EED3DF]">
                            القاعدة: {def.actionRule}
                          </p>
                        </>
                      )}
                    </article>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  goToPhase(4);
                }}
                className="min-h-[52px] w-full ad-cut-tile bg-[#C2185B] text-white font-display-ar text-[15px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_26px_-12px_rgba(194,24,91,0.65)]"
              >
                الانتقال لقراركِ الحرّ
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* PHASE 4: EXPLICIT FREE CONSENT GATE */}
          {draft.phase === 4 && (
            <div className="min-h-[calc(100dvh-160px)] flex flex-col justify-center">
              <article className="ad-cut-card ad-surface-porcelain border-2 border-[#D6286C]/50 p-5 flex flex-col gap-4 text-center shadow-[0_18px_40px_-24px_rgba(142,24,75,0.4)]">
                <div className="w-12 h-12 mx-auto rounded-full bg-[#FFF0F5] border border-[#D8A5B8] flex items-center justify-center text-[#C2185B]">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-extrabold text-[#8E184B]">بوابة القرار الحرّ</span>
                  <h3 className="font-display-ar text-[22px] font-extrabold text-[#360D21] leading-snug">
                    بعد أن رأيتِ خريطتكِ بوضوح… ماذا تختارين الآن؟
                  </h3>
                  <p className="text-[12.5px] font-bold text-[#481B31] leading-[1.85]">
                    الخيارات الثلاثة متساوية في الاحترام — قراركِ أنتِ وحدكِ بلا أي ضغط.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 text-right pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      playTone(528, 1.0, 0.04, 'triangle');
                      pulseHaptic([25, 45, 25]);
                      goToPhase(5, { consentDecision: 'train', trainStep: 1 });
                    }}
                    className="min-h-[60px] px-4 py-3 ad-cut-tile bg-[#C2185B] hover:bg-[#A61C52] text-white cursor-pointer flex items-center justify-between gap-3 shadow-[0_12px_24px_-12px_rgba(194,24,91,0.6)]"
                  >
                    <div>
                      <span className="font-display-ar text-[15px] font-extrabold block">
                        أوافق — ابدئي التجربة التدريبية الحيّة
                      </span>
                      <span className="text-[11px] font-bold text-white/85">
                        فرز الأصوات ← المرساة ← مسرح التخيّل ← الحوض ← المحاكي
                      </span>
                    </div>
                    <Flame className="w-5 h-5 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      goToPhase(6, {
                        consentDecision: 'summary_only',
                        bodyZonesAfter: draft.bodyZonesAfterTouched
                          ? draft.bodyZonesAfter
                          : draft.bodyZonesBefore,
                      });
                    }}
                    className="min-h-[52px] px-4 py-2.5 ad-cut-tile border border-[#D8A5B8] bg-white text-[#360D21] cursor-pointer flex items-center justify-between"
                  >
                    <span className="text-[12.5px] font-extrabold">
                      أكتفي بخريطتي والمعلومات وخطة الخطوة الأولى
                    </span>
                    <ArrowLeft className="w-4 h-4 text-[#8E184B] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      goToPhase(6, {
                        consentDecision: 'not_now',
                        bodyZonesAfter: draft.bodyZonesAfterTouched
                          ? draft.bodyZonesAfter
                          : draft.bodyZonesBefore,
                      });
                    }}
                    className="min-h-[50px] px-4 py-2.5 ad-cut-tile border border-[#E8C5D2] bg-[#FFF8FB] text-[#5E364A] cursor-pointer flex items-center justify-between"
                  >
                    <span className="text-[12px] font-extrabold">
                      خارج رغبتي حالياً — احفظي حدودي بوضوح
                    </span>
                    <Check className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </article>
            </div>
          )}

          {/* PHASE 5: 5-STATION SENSORY TRAINING (LAZY LOADED) */}
          {draft.phase === 5 && (
            <Suspense fallback={<PhaseLoadingFallback />}>
              <ProtocolTrainingPhase
                draft={draft}
                diagnosis={diagnosis}
                pausedByShield={privacyShield || vaultLocked || showPrivacyModal}
                audio={audio}
                updateDraft={updateDraft}
                onFinishTraining={() => {
                  onTapFeedback?.();
                  stopAllAudio();
                  playTone(528, 1.3, 0.045, 'triangle');
                  goToPhase(6, {
                    bodyZonesAfter: draft.bodyZonesAfterTouched
                      ? draft.bodyZonesAfter
                      : draft.bodyZonesBefore,
                  });
                }}
                onScrollTop={scrollTop}
                onTapFeedback={onTapFeedback}
                onAmbientHint={handleAmbientHint}
              />
            </Suspense>
          )}

          {/* PHASE 6: FINAL REPORT + FIRST-NIGHT PLAN + 3-TONE OPENERS (LAZY LOADED) */}
          {draft.phase === 6 && (
            <Suspense fallback={<PhaseLoadingFallback />}>
              <ProtocolReportPhase
                draft={draft}
                diagnosis={diagnosis}
                history={history}
                lastSavedRecordId={lastSavedRecordId}
                savedToast={savedToast}
                updateDraft={updateDraft}
                onSaveToHistory={handleSaveToHistory}
                onStartFresh={handleStartFresh}
                onStartQuickRecheck={handleStartQuickRecheck}
                onWipeAll={handleWipeAll}
                onDiscussInChat={onDiscussInChat}
                onClose={handleQuickExit}
                onTapFeedback={onTapFeedback}
              />
            </Suspense>
          )}
          </ProtocolErrorBoundary>
        </div>
      </div>
    </div>
  );
}
