import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useBackOverlay } from '../utils/backNavigation';
import { computeNextStreak, getLocalDayKey } from './arabicUtils';
import {
  createInitialRoseJourneyState,
  loadRoseJourneyStateSafe,
  saveRoseJourneyState,
} from './storage';
import { JourneyHeader } from './components/JourneyHeader';
import { JourneyNav } from './components/JourneyNav';
import { PauseSafetySheet } from './components/PauseSafetySheet';
import { TodayView } from './components/TodayView';
import { StationsView } from './components/StationsView';
import { NightStudioView, type StudioToolId } from './components/NightStudioView';
import { VaultView } from './components/VaultView';
import type {
  JourneyRole,
  JourneyViewId,
  MoodId,
  NightTicket,
  PauseSignal,
  RoseJourneyState,
  StageId,
  StorageLoadStatus,
} from './types';

interface RoseJourneyAppProps {
  onClose: () => void;
  role?: JourneyRole;
  onOpenFullMagazine?: () => void;
}

function withActiveDay(prev: RoseJourneyState): RoseJourneyState {
  const today = getLocalDayKey();
  const nextDays = prev.activeDays.includes(today)
    ? prev.activeDays
    : [...prev.activeDays, today].slice(-366);
  return {
    ...prev,
    lastActiveDay: today,
    streakCount: computeNextStreak(prev.lastActiveDay, prev.streakCount, today),
    activeDays: nextDays,
  };
}

export function RoseJourneyApp({
  onClose,
  role = 'wife',
  onOpenFullMagazine,
}: RoseJourneyAppProps) {
  const initialLoadRef = useRef<{ state: RoseJourneyState; status: StorageLoadStatus } | null>(null);
  if (initialLoadRef.current === null) {
    initialLoadRef.current = loadRoseJourneyStateSafe();
  }

  const [state, setState] = useState<RoseJourneyState>(() => initialLoadRef.current!.state);
  const [storageStatus, setStorageStatus] = useState<StorageLoadStatus>(
    () => initialLoadRef.current!.status
  );
  const didSkipFirstWriteRef = useRef(false);
  const [activeView, setActiveView] = useState<JourneyViewId>('today');
  const [studioTool, setStudioTool] = useState<StudioToolId>('breath');
  const [breathDurationSec, setBreathDurationSec] = useState<number>(180);
  const [isSafetyOpen, setIsSafetyOpen] = useState(false);
  const [activeDossierId, setActiveDossierId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const scrollHostRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Never overwrite unreadable/locked encrypted payloads on mount or while write-blocked
  useEffect(() => {
    if (!didSkipFirstWriteRef.current) {
      didSkipFirstWriteRef.current = true;
      return;
    }
    if (storageStatus === 'corrupt' || storageStatus === 'locked') {
      return;
    }
    saveRoseJourneyState(state);
  }, [state, storageStatus]);

  useBackOverlay(true, 'rose-journey-root', onClose);
  useBackOverlay(isSafetyOpen, 'rose-journey-safety', () => setIsSafetyOpen(false));
  useBackOverlay(activeDossierId !== null, 'rose-journey-reader', () => setActiveDossierId(null));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (isSafetyOpen) {
        e.stopPropagation();
        setIsSafetyOpen(false);
        return;
      }
      if (activeDossierId !== null) {
        e.stopPropagation();
        setActiveDossierId(null);
        return;
      }
      onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSafetyOpen, activeDossierId, onClose]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  const scrollToTop = useCallback(() => {
    if (scrollHostRef.current) {
      scrollHostRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const handleSelectView = useCallback(
    (view: JourneyViewId, targetStageId?: StageId) => {
      if (targetStageId) {
        setState((prev) => ({ ...prev, activeStageId: targetStageId }));
      }
      setActiveView(view);
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleSelectMood = useCallback((mood: MoodId) => {
    setState((prev) => ({ ...prev, selectedMood: mood }));
  }, []);

  const handleToggleCompleteRitual = useCallback((ritualId: string) => {
    setState((prev) => {
      const exists = prev.completedRitualIds.includes(ritualId);
      if (exists) {
        return {
          ...prev,
          completedRitualIds: prev.completedRitualIds.filter((id) => id !== ritualId),
        };
      }
      return withActiveDay({
        ...prev,
        completedRitualIds: [...prev.completedRitualIds, ritualId],
      });
    });
  }, []);

  const handleToggleBookmarkRitual = useCallback((ritualId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedRitualIds.includes(ritualId);
      return {
        ...prev,
        bookmarkedRitualIds: exists
          ? prev.bookmarkedRitualIds.filter((id) => id !== ritualId)
          : [...prev.bookmarkedRitualIds, ritualId],
      };
    });
  }, []);

  const handleSaveReflection = useCallback(
    (ritualId: string, text: string) => {
      const cleaned = text.trim();
      setState((prev) => {
        const rest = prev.reflections.filter((r) => r.ritualId !== ritualId);
        if (!cleaned) {
          return { ...prev, reflections: rest };
        }
        return withActiveDay({
          ...prev,
          reflections: [{ ritualId, text: cleaned, updatedAt: Date.now() }, ...rest],
        });
      });
      notify('حُفظت الملاحظة بتشفير محلي.');
    },
    [notify]
  );

  const handleDeleteReflection = useCallback((ritualId: string) => {
    setState((prev) => ({
      ...prev,
      reflections: prev.reflections.filter((r) => r.ritualId !== ritualId),
    }));
  }, []);

  const handleToggleBrake = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      activeBrakeIds: prev.activeBrakeIds.includes(id)
        ? prev.activeBrakeIds.filter((x) => x !== id)
        : [...prev.activeBrakeIds, id],
    }));
  }, []);

  const handleToggleAccelerator = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      activeAcceleratorIds: prev.activeAcceleratorIds.includes(id)
        ? prev.activeAcceleratorIds.filter((x) => x !== id)
        : [...prev.activeAcceleratorIds, id],
    }));
  }, []);

  const handleSelectScenarioChoice = useCallback((scenarioId: string, choiceId: string) => {
    setState((prev) => ({
      ...prev,
      chosenScenarioChoices: {
        ...prev.chosenScenarioChoices,
        [scenarioId]: choiceId,
      },
    }));
  }, []);

  const handleSaveTicket = useCallback(
    (ticket: Omit<NightTicket, 'id' | 'createdAt'>) => {
      const entry: NightTicket = {
        ...ticket,
        id: `ticket-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: Date.now(),
      };
      setState((prev) =>
        withActiveDay({
          ...prev,
          nightTickets: [entry, ...prev.nightTickets].slice(0, 60),
        })
      );
      notify('حُفظت تذكرة الليلة في محفوظاتك.');
    },
    [notify]
  );

  const handleDeleteTicket = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      nightTickets: prev.nightTickets.filter((t) => t.id !== id),
    }));
  }, []);

  const handleToggleSavePrompt = useCallback((promptId: string) => {
    setState((prev) => ({
      ...prev,
      savedPromptIds: prev.savedPromptIds.includes(promptId)
        ? prev.savedPromptIds.filter((id) => id !== promptId)
        : [...prev.savedPromptIds, promptId],
    }));
  }, []);

  const handleRecordBreath = useCallback(() => {
    setState((prev) =>
      withActiveDay({
        ...prev,
        completedBreathSessions: prev.completedBreathSessions + 1,
      })
    );
  }, []);

  const handleRecordAfterglow = useCallback(() => {
    setState((prev) =>
      withActiveDay({
        ...prev,
        completedAfterglowSessions: prev.completedAfterglowSessions + 1,
      })
    );
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = createInitialRoseJourneyState();
    setStorageStatus('ok');
    setState(fresh);
    saveRoseJourneyState(fresh);
    notify('تمت إعادة تصفير تقدّم رحلة الحرير.');
  }, [notify]);

  const isStorageProtected = storageStatus === 'corrupt' || storageStatus === 'locked';

  return (
    <div
      dir="rtl"
      data-rose-journey="true"
      data-candle={state.candlelightMode ? 'true' : 'false'}
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden"
      role="region"
      aria-label="رحلة الحرير — الباب الوردي"
    >
      <div className="rj-filigree fixed inset-0 pointer-events-none" aria-hidden="true" />

      <JourneyHeader
        activeView={activeView}
        candlelightMode={state.candlelightMode}
        pauseSignal={state.pauseSignal}
        onSelectView={(v) => handleSelectView(v)}
        onToggleCandlelight={() =>
          setState((prev) => ({ ...prev, candlelightMode: !prev.candlelightMode }))
        }
        onOpenSafety={() => setIsSafetyOpen(true)}
        onClose={onClose}
      />

      {isStorageProtected && (
        <div
          role="alert"
          className="shrink-0 border-b px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--rj-signal-amber-bg)',
            borderColor: 'var(--rj-signal-amber-ink)',
            color: 'var(--rj-signal-amber-ink)',
          }}
        >
          <p className="flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {storageStatus === 'locked'
                ? 'تم تجميد الحفظ التلقائي مؤقتاً لحماية بياناتك المشفّرة حتى يتوفّر مفتاح الجهاز.'
                : 'تعذّر قراءة البيانات المحفوظة السابقة؛ أُوقف الكتابة فوقها لحمايتها.'}
            </span>
          </p>
          {storageStatus === 'corrupt' && (
            <button
              type="button"
              onClick={handleResetProgress}
              className="min-h-[36px] px-3 rounded-lg border text-xs font-bold cursor-pointer whitespace-nowrap"
              style={{ borderColor: 'currentColor' }}
            >
              بدء سجل جديد
            </button>
          )}
        </div>
      )}

      <main
        ref={scrollHostRef}
        className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain"
      >
        {activeView === 'today' && (
          <TodayView
            role={role}
            state={state}
            onSelectMood={handleSelectMood}
            onToggleCompleteRitual={handleToggleCompleteRitual}
            onToggleBookmarkRitual={handleToggleBookmarkRitual}
            onSaveReflection={handleSaveReflection}
            onNavigate={handleSelectView}
            onOpenComposer={() => {
              setStudioTool('ticket');
              handleSelectView('studio');
            }}
          />
        )}

        {activeView === 'stations' && (
          <StationsView
            state={state}
            onSelectStage={(stageId) => setState((prev) => ({ ...prev, activeStageId: stageId }))}
            onToggleCompleteRitual={handleToggleCompleteRitual}
            onToggleBookmarkRitual={handleToggleBookmarkRitual}
            onToggleBrake={handleToggleBrake}
            onToggleAccelerator={handleToggleAccelerator}
            onSelectScenarioChoice={handleSelectScenarioChoice}
            onSaveTicket={handleSaveTicket}
          />
        )}

        {activeView === 'studio' && (
          <NightStudioView
            role={role}
            initialTool={studioTool}
            initialBreathDurationSec={breathDurationSec}
            state={state}
            onToggleSound={() =>
              setState((prev) => ({ ...prev, soundCueEnabled: !prev.soundCueEnabled }))
            }
            onRecordBreathSession={handleRecordBreath}
            onRecordAfterglowSession={handleRecordAfterglow}
            onSaveTicket={handleSaveTicket}
            onToggleSavePrompt={handleToggleSavePrompt}
            onNotify={notify}
          />
        )}

        {activeView === 'vault' && (
          <VaultView
            role={role}
            state={state}
            activeDossierId={activeDossierId}
            onOpenDossier={setActiveDossierId}
            onOpenFullMagazine={onOpenFullMagazine}
            onDeleteTicket={handleDeleteTicket}
            onToggleSavePrompt={handleToggleSavePrompt}
            onToggleBookmarkRitual={handleToggleBookmarkRitual}
            onSaveReflection={handleSaveReflection}
            onDeleteReflection={handleDeleteReflection}
            onResetProgress={handleResetProgress}
            onNotify={notify}
          />
        )}
      </main>

      <JourneyNav
        activeView={activeView}
        candlelightMode={state.candlelightMode}
        onSelectView={(v) => handleSelectView(v)}
      />

      <PauseSafetySheet
        isOpen={isSafetyOpen}
        role={role}
        pauseSignal={state.pauseSignal}
        safeword={state.safeword}
        onChangeSignal={(signal: PauseSignal) =>
          setState((prev) => ({ ...prev, pauseSignal: signal }))
        }
        onChangeSafeword={(word) => {
          setState((prev) => ({ ...prev, safeword: word }));
          notify('حُفظت الكلمة الخاصة للاستراحة.');
        }}
        onJumpToBreath={() => {
          setBreathDurationSec(60);
          setStudioTool('breath');
          handleSelectView('studio');
        }}
        onJumpToAfterglow={() => {
          setStudioTool('afterglow');
          handleSelectView('studio');
        }}
        onClose={() => setIsSafetyOpen(false)}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[80] px-5 py-2.5 rounded-full text-sm font-bold shadow-lg whitespace-nowrap rj-enter"
          style={{
            backgroundColor: 'var(--rj-ink)',
            color: 'var(--rj-surface)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
