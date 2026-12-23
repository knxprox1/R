import {
  createInitialProtocolDraft,
  readProtocolDraft,
  readProtocolHistory,
  type ProtocolDraftState,
  type SavedProtocolRecord,
} from '../../../data/magazineLiveProtocols';
import { isEncryptedVaultEnabled } from '../../../data/protocolVault';

export type AmbientHint = 'normal' | 'calm' | 'tensing' | 'imagery';
export type ProtocolPhaseNum = 1 | 2 | 3 | 4 | 5 | 6;

const MAX_UNDO_STEPS = 12;

export interface ProtocolSessionState {
  draft: ProtocolDraftState;
  undoStack: readonly ProtocolDraftState[];
  history: SavedProtocolRecord[];
  lastSavedRecordId: string | null;
  savedToast: boolean;
  showResumeBanner: boolean;
  privacyShield: boolean;
  showPrivacyModal: boolean;
  incognitoMode: boolean;
  vaultEnabled: boolean;
  vaultLocked: boolean;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  eveningMode: boolean;
  entryTensionHint: boolean;
  ambientHint: AmbientHint;
}

export type ProtocolSessionAction =
  | {
      type: 'UPDATE_DRAFT';
      updater: (prev: ProtocolDraftState) => ProtocolDraftState;
      recordUndo?: boolean;
    }
  | { type: 'UNDO_DRAFT' }
  | { type: 'GO_TO_PHASE'; phase: ProtocolPhaseNum; extra?: Partial<ProtocolDraftState> }
  | { type: 'START_FRESH'; freshDraft?: ProtocolDraftState }
  | { type: 'SET_HISTORY'; history: SavedProtocolRecord[]; lastSavedRecordId?: string | null }
  | { type: 'SET_SAVED_TOAST'; open: boolean }
  | { type: 'SET_RESUME_BANNER'; open: boolean }
  | { type: 'SET_PRIVACY_SHIELD'; open: boolean }
  | { type: 'SET_PRIVACY_MODAL'; open: boolean }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_VOICE' }
  | { type: 'TOGGLE_EVENING_MODE' }
  | { type: 'SET_ENTRY_TENSION_HINT'; open: boolean }
  | { type: 'SET_AMBIENT_HINT'; hint: AmbientHint }
  | { type: 'SYNC_VAULT_STATUS'; hasVault: boolean; hasActiveSession: boolean }
  | { type: 'LOCK_VAULT' }
  | {
      type: 'UNLOCK_VAULT';
      draft: ProtocolDraftState;
      history: SavedProtocolRecord[];
      showResumeBanner: boolean;
    }
  | { type: 'ENTER_INCOGNITO' }
  | { type: 'SET_INCOGNITO'; enabled: boolean; requireLockOnExit: boolean }
  | { type: 'VAULT_ENABLED_OR_CHANGED' }
  | { type: 'VAULT_DISABLED' }
  | { type: 'RESTORE_PAYLOAD'; draft: ProtocolDraftState; history: SavedProtocolRecord[] }
  | { type: 'WIPE_ALL' };

export function createInitialSessionState(options?: {
  hasVault?: boolean;
  initialDraft?: ProtocolDraftState | null;
  initialHistory?: SavedProtocolRecord[];
}): ProtocolSessionState {
  const hasVault = options?.hasVault ?? isEncryptedVaultEnabled();
  const draft = hasVault
    ? createInitialProtocolDraft()
    : (options?.initialDraft ?? readProtocolDraft() ?? createInitialProtocolDraft());
  const history = hasVault ? [] : (options?.initialHistory ?? readProtocolHistory());

  return {
    draft,
    undoStack: [],
    history,
    lastSavedRecordId: null,
    savedToast: false,
    showResumeBanner: false,
    privacyShield: false,
    showPrivacyModal: false,
    incognitoMode: false,
    vaultEnabled: hasVault,
    vaultLocked: hasVault,
    soundEnabled: true,
    voiceEnabled: false,
    eveningMode:
      typeof window !== 'undefined' &&
      (() => {
        try {
          return window.localStorage.getItem('layali_closed_door_theme') === 'evening';
        } catch {
          return false;
        }
      })(),
    entryTensionHint: false,
    ambientHint: 'normal',
  };
}

export function protocolSessionReducer(
  state: ProtocolSessionState,
  action: ProtocolSessionAction
): ProtocolSessionState {
  switch (action.type) {
    case 'UPDATE_DRAFT': {
      const next = action.updater(state.draft);
      if (next === state.draft) return state;
      const shouldRecord = action.recordUndo !== false;
      const nextUndo = shouldRecord
        ? [...state.undoStack.slice(-(MAX_UNDO_STEPS - 1)), state.draft]
        : state.undoStack;
      return {
        ...state,
        draft: next,
        undoStack: nextUndo,
      };
    }

    case 'UNDO_DRAFT': {
      if (state.undoStack.length === 0) return state;
      const previous = state.undoStack[state.undoStack.length - 1];
      return {
        ...state,
        draft: previous,
        undoStack: state.undoStack.slice(0, -1),
      };
    }

    case 'GO_TO_PHASE': {
      const nextMax = Math.max(state.draft.maxPhaseReached, action.phase) as ProtocolPhaseNum;
      return {
        ...state,
        draft: {
          ...state.draft,
          ...action.extra,
          phase: action.phase,
          maxPhaseReached: nextMax,
        },
        undoStack: [...state.undoStack.slice(-(MAX_UNDO_STEPS - 1)), state.draft],
      };
    }

    case 'START_FRESH':
      return {
        ...state,
        draft: action.freshDraft ?? createInitialProtocolDraft(),
        undoStack: [],
        entryTensionHint: false,
        showResumeBanner: false,
        lastSavedRecordId: null,
      };

    case 'SET_HISTORY':
      return {
        ...state,
        history: action.history,
        lastSavedRecordId:
          action.lastSavedRecordId !== undefined
            ? action.lastSavedRecordId
            : state.lastSavedRecordId,
      };

    case 'SET_SAVED_TOAST':
      return { ...state, savedToast: action.open };

    case 'SET_RESUME_BANNER':
      return { ...state, showResumeBanner: action.open };

    case 'SET_PRIVACY_SHIELD':
      return { ...state, privacyShield: action.open };

    case 'SET_PRIVACY_MODAL':
      return { ...state, showPrivacyModal: action.open };

    case 'TOGGLE_SOUND':
      return { ...state, soundEnabled: !state.soundEnabled };

    case 'TOGGLE_VOICE':
      return { ...state, voiceEnabled: !state.voiceEnabled };

    case 'TOGGLE_EVENING_MODE':
      return { ...state, eveningMode: !state.eveningMode };

    case 'SET_ENTRY_TENSION_HINT':
      return { ...state, entryTensionHint: action.open };

    case 'SET_AMBIENT_HINT':
      return { ...state, ambientHint: action.hint };

    case 'SYNC_VAULT_STATUS':
      return {
        ...state,
        vaultEnabled: action.hasVault,
        vaultLocked: action.hasVault && !action.hasActiveSession && !state.incognitoMode,
      };

    case 'LOCK_VAULT':
      return {
        ...state,
        vaultEnabled: true,
        vaultLocked: true,
        privacyShield: false,
        showPrivacyModal: false,
        draft: createInitialProtocolDraft(),
        undoStack: [],
        history: [],
        showResumeBanner: false,
      };

    case 'UNLOCK_VAULT':
      return {
        ...state,
        incognitoMode: false,
        vaultEnabled: true,
        vaultLocked: false,
        draft: action.draft,
        undoStack: [],
        history: action.history,
        showResumeBanner: action.showResumeBanner,
      };

    case 'ENTER_INCOGNITO':
      return {
        ...state,
        incognitoMode: true,
        vaultLocked: false,
        draft: createInitialProtocolDraft(),
        undoStack: [],
        history: [],
        showResumeBanner: false,
      };

    case 'SET_INCOGNITO':
      return {
        ...state,
        incognitoMode: action.enabled,
        vaultLocked: !action.enabled && action.requireLockOnExit ? true : state.vaultLocked,
        undoStack: [],
      };

    case 'VAULT_ENABLED_OR_CHANGED':
      return {
        ...state,
        incognitoMode: false,
        vaultEnabled: true,
        vaultLocked: false,
      };

    case 'VAULT_DISABLED':
      return {
        ...state,
        vaultEnabled: false,
        vaultLocked: false,
      };

    case 'RESTORE_PAYLOAD':
      return {
        ...state,
        draft: action.draft,
        undoStack: [],
        history: action.history,
        showResumeBanner: false,
      };

    case 'WIPE_ALL':
      return {
        ...state,
        vaultEnabled: false,
        vaultLocked: false,
        draft: createInitialProtocolDraft(),
        undoStack: [],
        history: [],
        entryTensionHint: false,
        showResumeBanner: false,
        lastSavedRecordId: null,
      };

    default:
      return state;
  }
}
