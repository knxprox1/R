import {
  isLocalVaultWriteProtected,
  isStorageQuotaError,
  reportStorageWriteIssue,
  sealLocalStoragePayload,
  shouldBlockEncryptedStorageOverwrite,
  unsealLocalStoragePayload,
} from '../utils/security';
import type {
  MoodId,
  NightTicket,
  PauseSignal,
  RitualReflection,
  RoseJourneyState,
  StageId,
  StorageLoadResult,
} from './types';

export const ROSE_JOURNEY_STORAGE_KEY = 'layali_rose_journey_vault_v1';

const VALID_MOODS: ReadonlySet<string> = new Set([
  'calm',
  'tired',
  'hesitant',
  'curious',
  'connected',
]);

const VALID_STAGES: ReadonlySet<string> = new Set([
  'safety',
  'shame-release',
  'presence-touch',
  'voice-imagination',
  'renewal-care',
]);

const VALID_SIGNALS: ReadonlySet<string> = new Set(['green', 'amber', 'red']);

export function createInitialRoseJourneyState(): RoseJourneyState {
  return {
    version: 1,
    selectedMood: 'calm',
    activeStageId: 'safety',
    candlelightMode: false,
    soundCueEnabled: true,
    pauseSignal: 'green',
    safeword: 'استراحة',
    completedRitualIds: [],
    bookmarkedRitualIds: [],
    savedPromptIds: [],
    activeBrakeIds: [],
    activeAcceleratorIds: [],
    chosenScenarioChoices: {},
    completedBreathSessions: 0,
    completedAfterglowSessions: 0,
    nightTickets: [],
    reflections: [],
    streakCount: 0,
    lastActiveDay: null,
    activeDays: [],
  };
}

function sanitizeStringArray(value: unknown, maxLen = 200): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item.trim().length > 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item.slice(0, 120));
      if (out.length >= maxLen) break;
    }
  }
  return out;
}

function sanitizeScenarioChoices(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const entries = Object.entries(value as Record<string, unknown>);
  const out: Record<string, string> = {};
  for (const [k, v] of entries.slice(0, 40)) {
    if (typeof k === 'string' && k.trim() && typeof v === 'string' && v.trim()) {
      out[k.slice(0, 80)] = v.slice(0, 80);
    }
  }
  return out;
}

function sanitizeNightTickets(value: unknown): NightTicket[] {
  if (!Array.isArray(value)) return [];
  const out: NightTicket[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (typeof rec.id !== 'string' || typeof rec.opener !== 'string') continue;
    out.push({
      id: rec.id.slice(0, 80),
      createdAt:
        typeof rec.createdAt === 'number' && Number.isFinite(rec.createdAt)
          ? rec.createdAt
          : Date.now(),
      mood: typeof rec.mood === 'string' ? rec.mood.slice(0, 80) : '',
      pace: typeof rec.pace === 'string' ? rec.pace.slice(0, 80) : '',
      setting: typeof rec.setting === 'string' ? rec.setting.slice(0, 120) : '',
      opener: rec.opener.slice(0, 420),
      note: typeof rec.note === 'string' ? rec.note.slice(0, 420) : '',
    });
    if (out.length >= 60) break;
  }
  return out;
}

function sanitizeReflections(value: unknown): RitualReflection[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const out: RitualReflection[] = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    if (typeof rec.ritualId !== 'string' || typeof rec.text !== 'string') continue;
    const trimmed = rec.text.trim();
    if (!trimmed || seen.has(rec.ritualId)) continue;
    seen.add(rec.ritualId);
    out.push({
      ritualId: rec.ritualId.slice(0, 80),
      text: trimmed.slice(0, 600),
      updatedAt:
        typeof rec.updatedAt === 'number' && Number.isFinite(rec.updatedAt)
          ? rec.updatedAt
          : Date.now(),
    });
    if (out.length >= 80) break;
  }
  return out;
}

export function sanitizeRoseJourneyState(raw: unknown): RoseJourneyState {
  const fallback = createInitialRoseJourneyState();
  if (!raw || typeof raw !== 'object') return fallback;
  const rec = raw as Record<string, unknown>;

  return {
    version: 1,
    selectedMood:
      typeof rec.selectedMood === 'string' && VALID_MOODS.has(rec.selectedMood)
        ? (rec.selectedMood as MoodId)
        : fallback.selectedMood,
    activeStageId:
      typeof rec.activeStageId === 'string' && VALID_STAGES.has(rec.activeStageId)
        ? (rec.activeStageId as StageId)
        : fallback.activeStageId,
    candlelightMode: Boolean(rec.candlelightMode),
    soundCueEnabled: typeof rec.soundCueEnabled === 'boolean' ? rec.soundCueEnabled : true,
    pauseSignal:
      typeof rec.pauseSignal === 'string' && VALID_SIGNALS.has(rec.pauseSignal)
        ? (rec.pauseSignal as PauseSignal)
        : fallback.pauseSignal,
    safeword:
      typeof rec.safeword === 'string' && rec.safeword.trim().length > 0
        ? rec.safeword.trim().slice(0, 40)
        : fallback.safeword,
    completedRitualIds: sanitizeStringArray(rec.completedRitualIds),
    bookmarkedRitualIds: sanitizeStringArray(rec.bookmarkedRitualIds),
    savedPromptIds: sanitizeStringArray(rec.savedPromptIds),
    activeBrakeIds: sanitizeStringArray(rec.activeBrakeIds, 20),
    activeAcceleratorIds: sanitizeStringArray(rec.activeAcceleratorIds, 20),
    chosenScenarioChoices: sanitizeScenarioChoices(rec.chosenScenarioChoices),
    completedBreathSessions:
      typeof rec.completedBreathSessions === 'number' && Number.isFinite(rec.completedBreathSessions)
        ? Math.max(0, Math.floor(rec.completedBreathSessions))
        : 0,
    completedAfterglowSessions:
      typeof rec.completedAfterglowSessions === 'number' &&
      Number.isFinite(rec.completedAfterglowSessions)
        ? Math.max(0, Math.floor(rec.completedAfterglowSessions))
        : 0,
    nightTickets: sanitizeNightTickets(rec.nightTickets),
    reflections: sanitizeReflections(rec.reflections),
    streakCount:
      typeof rec.streakCount === 'number' && Number.isFinite(rec.streakCount)
        ? Math.max(0, Math.floor(rec.streakCount))
        : 0,
    lastActiveDay:
      typeof rec.lastActiveDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rec.lastActiveDay)
        ? rec.lastActiveDay
        : null,
    activeDays: sanitizeStringArray(rec.activeDays, 366).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)),
  };
}

/**
 * Safely loads Rose Journey state and distinguishes between empty storage,
 * valid decryption, corrupt payload, and key-protected lock state so the app
 * never silently overwrites unreadable encrypted data on mount.
 */
export function loadRoseJourneyStateSafe(seedOverride?: string): StorageLoadResult {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { state: createInitialRoseJourneyState(), status: 'empty' };
  }
  try {
    const rawStored = window.localStorage.getItem(ROSE_JOURNEY_STORAGE_KEY);
    if (!rawStored) {
      return { state: createInitialRoseJourneyState(), status: 'empty' };
    }
    const plain = unsealLocalStoragePayload(rawStored, seedOverride);
    const parsed: unknown = JSON.parse(plain);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { state: createInitialRoseJourneyState(), status: 'corrupt' };
    }
    return { state: sanitizeRoseJourneyState(parsed), status: 'ok' };
  } catch {
    const locked = !seedOverride && isLocalVaultWriteProtected();
    return {
      state: createInitialRoseJourneyState(),
      status: locked ? 'locked' : 'corrupt',
    };
  }
}

export function loadRoseJourneyState(seedOverride?: string): RoseJourneyState {
  return loadRoseJourneyStateSafe(seedOverride).state;
}

export function saveRoseJourneyState(
  state: RoseJourneyState,
  seedOverride?: string
): boolean {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  if (!seedOverride && shouldBlockEncryptedStorageOverwrite(ROSE_JOURNEY_STORAGE_KEY)) {
    reportStorageWriteIssue('write-protected', ROSE_JOURNEY_STORAGE_KEY);
    return false;
  }
  try {
    const serialized = JSON.stringify(state);
    const sealed = sealLocalStoragePayload(serialized, seedOverride);
    window.localStorage.setItem(ROSE_JOURNEY_STORAGE_KEY, sealed);
    return true;
  } catch (error) {
    reportStorageWriteIssue(
      isStorageQuotaError(error) ? 'quota' : 'error',
      ROSE_JOURNEY_STORAGE_KEY
    );
    return false;
  }
}
