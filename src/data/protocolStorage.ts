import {
  createInitialProtocolDraft,
  type ProtocolDraftState,
  type SavedProtocolRecord,
} from './magazineLiveProtocols';

export const DRAFT_KEY = 'layali_closed_door_draft_v3';
export const HISTORY_KEY = 'layali_live_protocol_history_v2';
export const VAULT_KEY = 'layali_closed_door_vault_v1';

export const PROTOCOL_STORAGE_SCHEMA_VERSION = 3;

export function normalizeProtocolDraft(raw: unknown): ProtocolDraftState | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Partial<ProtocolDraftState>;
  if (parsed.protocolId !== 'closed-door-v3') return null;
  const base = createInitialProtocolDraft();
  const safePhase =
    typeof parsed.phase === 'number' && parsed.phase >= 1 && parsed.phase <= 6
      ? (Math.trunc(parsed.phase) as 1 | 2 | 3 | 4 | 5 | 6)
      : base.phase;
  const safeMaxPhase =
    typeof parsed.maxPhaseReached === 'number' &&
    parsed.maxPhaseReached >= safePhase &&
    parsed.maxPhaseReached <= 6
      ? (Math.trunc(parsed.maxPhaseReached) as 1 | 2 | 3 | 4 | 5 | 6)
      : safePhase;

  return {
    ...base,
    ...parsed,
    phase: safePhase,
    maxPhaseReached: safeMaxPhase,
    brakes: { ...base.brakes, ...(parsed.brakes ?? {}) },
    touchedBrakes: { ...(parsed.touchedBrakes ?? {}) },
    wordReactions: { ...(parsed.wordReactions ?? {}) },
    wordLatenciesMs: { ...(parsed.wordLatenciesMs ?? {}) },
    interestChoices: { ...(parsed.interestChoices ?? {}) },
    voiceSorted: { ...(parsed.voiceSorted ?? {}) },
    undecidedSteps: { ...(parsed.undecidedSteps ?? {}) },
    mythQuizAnswers: { ...(parsed.mythQuizAnswers ?? {}) },
    quadStates: { ...base.quadStates, ...(parsed.quadStates ?? {}) },
    quadTouched: { ...(parsed.quadTouched ?? {}) },
    barrierFollowUps: { ...(parsed.barrierFollowUps ?? {}) },
    topThreeRanked: Array.isArray(parsed.topThreeRanked) ? parsed.topThreeRanked : [],
    pastPainCauses: Array.isArray(parsed.pastPainCauses) ? parsed.pastPainCauses : [],
    bodyZonesBefore: Array.isArray(parsed.bodyZonesBefore) ? parsed.bodyZonesBefore : [],
    bodyZonesAfter: Array.isArray(parsed.bodyZonesAfter) ? parsed.bodyZonesAfter : [],
    societyTags: Array.isArray(parsed.societyTags) ? parsed.societyTags : [],
    womenTags: Array.isArray(parsed.womenTags) ? parsed.womenTags : [],
  };
}

export function normalizeProtocolHistory(raw: unknown): SavedProtocolRecord[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is SavedProtocolRecord => {
      if (!item || typeof item !== 'object') return false;
      const rec = item as Partial<SavedProtocolRecord>;
      return (
        typeof rec.id === 'string' &&
        rec.id.length > 0 &&
        typeof rec.completedAt === 'number' &&
        Number.isFinite(rec.completedAt) &&
        typeof rec.profileTitle === 'string'
      );
    })
    .slice(0, 10);
}

export function readProtocolDraft(): ProtocolDraftState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    return normalizeProtocolDraft(parsed);
  } catch {
    return null;
  }
}

export function saveProtocolDraft(draft: ProtocolDraftState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, updatedAt: Date.now() }));
  } catch {
    // Ignore quota / privacy mode errors
  }
}

export function clearProtocolDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
    window.localStorage.removeItem('layali_live_protocol_draft_v2');
    window.localStorage.removeItem('layali_live_protocol_draft_v1');
  } catch {
    // Ignore
  }
}

export function readProtocolHistory(): SavedProtocolRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return normalizeProtocolHistory(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveProtocolHistory(records: SavedProtocolRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(records.slice(0, 10)));
  } catch {
    // Ignore
  }
}

export function appendProtocolHistory(record: SavedProtocolRecord): SavedProtocolRecord[] {
  const existing = readProtocolHistory();
  const next = [record, ...existing].slice(0, 10);
  saveProtocolHistory(next);
  return next;
}

export function wipeAllProtocolData(): void {
  if (typeof window === 'undefined') return;
  try {
    clearProtocolDraft();
    window.localStorage.removeItem(HISTORY_KEY);
    window.localStorage.removeItem('layali_live_protocol_history_v1');
    window.localStorage.removeItem(VAULT_KEY);
  } catch {
    // Ignore
  }
}
