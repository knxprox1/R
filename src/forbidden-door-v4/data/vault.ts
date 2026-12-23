/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 1: Zero-Knowledge Local Encrypted Vault
 *
 * Security Spec (Section 11.ج):
 * - Web Crypto AES-GCM-256 + PBKDF2-SHA256 (>= 210,000 iterations)
 * - Fresh 16-byte random salt on creation + fresh 12-byte (96-bit) IV on EVERY write
 * - Zero plaintext persistence when Vault is active; zero cloud upload / zero telemetry
 * - Zero-Knowledge Forgotten Passcode Policy (no recovery, no hints, wipe-only)
 * - Mid-Session Incognito-to-Vault Promotion (RAM-only → encrypted localStorage seamlessly)
 * - Smart Auto-Lock (3-minute idle + visibilitychange / pagehide)
 * - Safe Local-Only Export (.vault.json encrypted backup + warning-gated local print summary)
 * - Atomic Secure Wipe
 */

import {
  FORBIDDEN_DOOR_PROTOCOL_ID,
  FORBIDDEN_DOOR_SCHEMA_VERSION,
  type ForbiddenDoorV4State,
  type PersonalFingerprintDossier,
} from './types.ts';
import { normalizeV4State } from './funnelEngine.ts';

export const FORBIDDEN_DOOR_PBKDF2_ITERATIONS = 210_000;
export const FORBIDDEN_DOOR_VAULT_KEY = 'layali_forbidden_door_vault_v4';
export const DEFAULT_AUTO_LOCK_IDLE_MS = 3 * 60 * 1000; // 3 minutes

const SALT_BYTES = 16;
const IV_BYTES = 12;

const LEGACY_KEYS_TO_SCRUB: readonly string[] = [
  'layali_forbidden_door_draft_v4',
  'layali_live_protocol_draft_v3',
  'layali_live_protocol_history_v3',
  'layali_live_protocol_history_v1',
];

export const ZERO_KNOWLEDGE_PASSCODE_NOTICE =
  'خصوصيتكِ هنا كاملة بلا خادم ولا استرجاع بالبريد؛ إذا نُسِي هذا الرمز فلن يستطيع أحد فك التشفير، وسيكون الخيار الوحيد هو المسح الشامل والبدء من جديد.';

export const UNENCRYPTED_PRINT_PRIVACY_WARNING =
  'تنبيه خصوصية: نسخة القراءة أو الطباعة المحلية غير مشفّرة وتبقى على مسؤولية جهازكِ الشخصي فقط. إن أردتِ حفظاً مشفّراً لا يُفتح إلا برمزكِ فاختاري «نسخة احتياطية مشفّرة محلية».';

export const NEUTRAL_TAB_TITLE = 'مساحة هادئة';

export interface ForbiddenDoorEncryptedEnvelope {
  v: 4;
  alg: 'AES-GCM-256';
  kdf: 'PBKDF2-SHA256';
  iter: number;
  salt: string;
  iv: string;
  ct: string;
  savedAt: number;
}

export interface UnlockedV4VaultSession {
  key: CryptoKey;
  salt: Uint8Array;
  iterations: number;
  unlockedAt: number;
}

export type V4VaultErrorCode =
  | 'CRYPTO_UNAVAILABLE'
  | 'WEAK_PASSCODE'
  | 'INVALID_PASSCODE'
  | 'CORRUPTED_VAULT'
  | 'VAULT_NOT_FOUND'
  | 'STORAGE_UNAVAILABLE';

export class ForbiddenDoorVaultError extends Error {
  readonly code: V4VaultErrorCode;

  constructor(code: V4VaultErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'ForbiddenDoorVaultError';
    this.code = code;
  }
}

export function isV4WebCryptoAvailable(): boolean {
  return (
    typeof globalThis !== 'undefined' &&
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.subtle !== 'undefined' &&
    typeof globalThis.crypto.getRandomValues === 'function'
  );
}

export function validateV4Passcode(passcode: string): string | null {
  const trimmed = passcode.trim();
  if (trimmed.length < 4) {
    return 'أدخلي رمزاً من ٤ أحرف أو أرقام على الأقل.';
  }
  if (trimmed.length > 64) {
    return 'الرمز طويل جداً (الحد الأقصى ٦٤ خانة).';
  }
  return null;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return globalThis.btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = globalThis.atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export async function deriveV4VaultKey(
  passcode: string,
  salt: Uint8Array,
  iterations: number = FORBIDDEN_DOOR_PBKDF2_ITERATIONS
): Promise<CryptoKey> {
  if (!isV4WebCryptoAvailable()) {
    throw new ForbiddenDoorVaultError('CRYPTO_UNAVAILABLE');
  }
  const err = validateV4Passcode(passcode);
  if (err) {
    throw new ForbiddenDoorVaultError('WEAK_PASSCODE', err);
  }
  const safeIterations = Math.max(iterations, FORBIDDEN_DOOR_PBKDF2_ITERATIONS);
  const rawKey = await globalThis.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passcode.trim()),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: safeIterations,
      hash: 'SHA-256',
    },
    rawKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function createUnlockedV4Session(
  passcode: string,
  iterations: number = FORBIDDEN_DOOR_PBKDF2_ITERATIONS
): Promise<UnlockedV4VaultSession> {
  if (!isV4WebCryptoAvailable()) {
    throw new ForbiddenDoorVaultError('CRYPTO_UNAVAILABLE');
  }
  const safeIterations = Math.max(iterations, FORBIDDEN_DOOR_PBKDF2_ITERATIONS);
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const key = await deriveV4VaultKey(passcode, salt, safeIterations);
  return {
    key,
    salt,
    iterations: safeIterations,
    unlockedAt: Date.now(),
  };
}

export async function encryptStateWithSession(
  state: ForbiddenDoorV4State,
  session: UnlockedV4VaultSession
): Promise<ForbiddenDoorEncryptedEnvelope> {
  if (!isV4WebCryptoAvailable()) {
    throw new ForbiddenDoorVaultError('CRYPTO_UNAVAILABLE');
  }
  // Fresh 96-bit IV generated on EVERY write
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const encoded = new TextEncoder().encode(JSON.stringify(state));

  const cipherBuffer = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    session.key,
    encoded
  );

  return {
    v: 4,
    alg: 'AES-GCM-256',
    kdf: 'PBKDF2-SHA256',
    iter: session.iterations,
    salt: bytesToBase64(session.salt),
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(cipherBuffer)),
    savedAt: Date.now(),
  };
}

function isValidV4Envelope(obj: unknown): obj is ForbiddenDoorEncryptedEnvelope {
  if (!obj || typeof obj !== 'object') return false;
  const e = obj as Partial<ForbiddenDoorEncryptedEnvelope>;
  return (
    e.v === 4 &&
    e.alg === 'AES-GCM-256' &&
    e.kdf === 'PBKDF2-SHA256' &&
    typeof e.iter === 'number' &&
    Number.isFinite(e.iter) &&
    e.iter >= FORBIDDEN_DOOR_PBKDF2_ITERATIONS &&
    e.iter <= 1_000_000 &&
    typeof e.salt === 'string' &&
    e.salt.length > 0 &&
    typeof e.iv === 'string' &&
    e.iv.length > 0 &&
    typeof e.ct === 'string' &&
    e.ct.length > 0 &&
    typeof e.savedAt === 'number'
  );
}

export function parseV4Envelope(raw: string): ForbiddenDoorEncryptedEnvelope | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    return isValidV4Envelope(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function decryptV4Envelope(
  envelope: ForbiddenDoorEncryptedEnvelope,
  passcode: string
): Promise<{ state: ForbiddenDoorV4State; session: UnlockedV4VaultSession }> {
  if (!isV4WebCryptoAvailable()) {
    throw new ForbiddenDoorVaultError('CRYPTO_UNAVAILABLE');
  }

  let salt: Uint8Array;
  let iv: Uint8Array;
  let ct: Uint8Array;
  try {
    salt = base64ToBytes(envelope.salt);
    iv = base64ToBytes(envelope.iv);
    ct = base64ToBytes(envelope.ct);
  } catch {
    throw new ForbiddenDoorVaultError('CORRUPTED_VAULT');
  }

  if (salt.length !== SALT_BYTES || iv.length !== IV_BYTES || ct.length < 16) {
    throw new ForbiddenDoorVaultError('CORRUPTED_VAULT');
  }

  const key = await deriveV4VaultKey(passcode, salt, envelope.iter);
  let plainBuffer: ArrayBuffer;
  try {
    plainBuffer = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      key,
      toArrayBuffer(ct)
    );
  } catch {
    throw new ForbiddenDoorVaultError('INVALID_PASSCODE');
  }

  try {
    const decoded = new TextDecoder().decode(plainBuffer);
    const parsed: unknown = JSON.parse(decoded);
    const state = normalizeV4State(parsed);
    if (!state) {
      throw new ForbiddenDoorVaultError('CORRUPTED_VAULT');
    }
    return {
      state,
      session: {
        key,
        salt,
        iterations: envelope.iter,
        unlockedAt: Date.now(),
      },
    };
  } catch (err) {
    if (err instanceof ForbiddenDoorVaultError) throw err;
    throw new ForbiddenDoorVaultError('CORRUPTED_VAULT');
  }
}

// ── Storage Abstraction (Supports Browser localStorage & Test Injections) ────

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultLocalStorage(): StorageLike | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  return window.localStorage;
}

function getDefaultSessionStorage(): StorageLike | null {
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  return window.sessionStorage;
}

export function hasStoredV4Vault(storage: StorageLike | null = getDefaultLocalStorage()): boolean {
  if (!storage) return false;
  try {
    const raw = storage.getItem(FORBIDDEN_DOOR_VAULT_KEY);
    return raw !== null && parseV4Envelope(raw) !== null;
  } catch {
    return false;
  }
}

export function scrubPlaintextStorage(
  localStore: StorageLike | null = getDefaultLocalStorage(),
  sessionStore: StorageLike | null = getDefaultSessionStorage()
): void {
  if (localStore) {
    for (const k of LEGACY_KEYS_TO_SCRUB) {
      try {
        localStore.removeItem(k);
      } catch {
        // Ignore
      }
    }
  }
  if (sessionStore) {
    for (const k of LEGACY_KEYS_TO_SCRUB) {
      try {
        sessionStore.removeItem(k);
      } catch {
        // Ignore
      }
    }
  }
}

export async function persistV4Vault(
  state: ForbiddenDoorV4State,
  session: UnlockedV4VaultSession,
  storage: StorageLike | null = getDefaultLocalStorage()
): Promise<ForbiddenDoorEncryptedEnvelope> {
  if (!storage) {
    throw new ForbiddenDoorVaultError('STORAGE_UNAVAILABLE');
  }
  const envelope = await encryptStateWithSession(
    { ...state, updatedAt: Date.now() },
    session
  );
  storage.setItem(FORBIDDEN_DOOR_VAULT_KEY, JSON.stringify(envelope));
  scrubPlaintextStorage(storage);
  return envelope;
}

/**
 * Mid-Session Incognito-to-Vault Promotion (Spec Section 11.ج.3):
 * Promotes a live RAM-only incognito session straight into an encrypted local vault
 * without losing any answers, arena progress, or recheck snapshots.
 */
export async function promoteIncognitoToVault(
  ramState: ForbiddenDoorV4State,
  passcode: string,
  storage: StorageLike | null = getDefaultLocalStorage()
): Promise<{ session: UnlockedV4VaultSession; envelope: ForbiddenDoorEncryptedEnvelope }> {
  const session = await createUnlockedV4Session(passcode, FORBIDDEN_DOOR_PBKDF2_ITERATIONS);
  const envelope = await persistV4Vault(ramState, session, storage);
  return { session, envelope };
}

export async function unlockStoredV4Vault(
  passcode: string,
  storage: StorageLike | null = getDefaultLocalStorage()
): Promise<{ state: ForbiddenDoorV4State; session: UnlockedV4VaultSession }> {
  if (!storage) {
    throw new ForbiddenDoorVaultError('STORAGE_UNAVAILABLE');
  }
  const raw = storage.getItem(FORBIDDEN_DOOR_VAULT_KEY);
  if (!raw) {
    throw new ForbiddenDoorVaultError('VAULT_NOT_FOUND');
  }
  const envelope = parseV4Envelope(raw);
  if (!envelope) {
    throw new ForbiddenDoorVaultError('CORRUPTED_VAULT');
  }
  return decryptV4Envelope(envelope, passcode);
}

/**
 * Atomic Secure Wipe (Spec Section 11.ج.8):
 * Clears the encrypted vault, all legacy keys, and sessionStorage synchronously.
 */
export function atomicSecureWipe(
  localStore: StorageLike | null = getDefaultLocalStorage(),
  sessionStore: StorageLike | null = getDefaultSessionStorage()
): void {
  if (localStore) {
    try {
      localStore.removeItem(FORBIDDEN_DOOR_VAULT_KEY);
    } catch {
      // Ignore
    }
  }
  scrubPlaintextStorage(localStore, sessionStore);
}

// ── Safe Local-Only Backup (.vault.json) & Warning-Gated Print Summary ───────

export async function exportEncryptedVaultBackup(
  state: ForbiddenDoorV4State,
  passcode: string
): Promise<string> {
  const session = await createUnlockedV4Session(passcode, FORBIDDEN_DOOR_PBKDF2_ITERATIONS);
  const envelope = await encryptStateWithSession(state, session);
  return JSON.stringify(
    {
      kind: 'forbidden-door-v4-encrypted-backup',
      schemaVersion: FORBIDDEN_DOOR_SCHEMA_VERSION,
      protocolId: FORBIDDEN_DOOR_PROTOCOL_ID,
      envelope,
    },
    null,
    2
  );
}

export async function importEncryptedVaultBackup(
  backupJson: string,
  passcode: string
): Promise<{ state: ForbiddenDoorV4State; session: UnlockedV4VaultSession }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(backupJson);
  } catch {
    throw new ForbiddenDoorVaultError('CORRUPTED_VAULT');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new ForbiddenDoorVaultError('CORRUPTED_VAULT');
  }
  const obj = parsed as { kind?: unknown; envelope?: unknown };
  const candidate =
    obj.kind === 'forbidden-door-v4-encrypted-backup' ? obj.envelope : parsed;
  if (!isValidV4Envelope(candidate)) {
    throw new ForbiddenDoorVaultError('CORRUPTED_VAULT');
  }
  return decryptV4Envelope(candidate, passcode);
}

export interface SafeLocalPrintSummary {
  privacyWarning: string;
  generatedAt: number;
  headline: string;
  sections: Array<{ title: string; items: string[] }>;
}

export function buildLocalPrintSummary(
  dossier: PersonalFingerprintDossier
): SafeLocalPrintSummary {
  const sections: Array<{ title: string; items: string[] }> = [
    {
      title: 'ملخص الوعي والنمط الراهن',
      items: [dossier.cards.pattern_evolution.mirrorHeadline],
    },
    {
      title: 'روتين التهيئة والتهدئة',
      items:
        dossier.cards.prep_vagal_routine.atmosphereChips.length > 0
          ? dossier.cards.prep_vagal_routine.atmosphereChips
          : ['تنفس ٤ ثوانٍ شهيق / ٦ ثوانٍ زفير مع إرخاء الفك'],
    },
    {
      title: 'الوقاية والرعاية اللاحقة (١٥ دقيقة)',
      items: [
        ...dossier.cards.sensory_safety_aftercare.safetyChecklist,
        ...dossier.cards.sensory_safety_aftercare.aftercareRitual,
      ],
    },
    {
      title: 'حافظة الصوت والحدود وإشارة الأمان',
      items: [
        ...dossier.cards.voice_boundaries_vault.savedPhrases,
        ...(dossier.cards.voice_boundaries_vault.silentFreezeSignal
          ? [`الإشارة الجسدية الصامتة: ${dossier.cards.voice_boundaries_vault.silentFreezeSignal}`]
          : []),
      ],
    },
  ];

  return {
    privacyWarning: UNENCRYPTED_PRINT_PRIVACY_WARNING,
    generatedAt: dossier.generatedAt,
    headline: 'وثيقة البصمة الشخصية للتحرر — نسخة محلية خاصة',
    sections: sections.filter((s) => s.items.length > 0),
  };
}

// ── Smart Auto-Lock Controller (3-Min Idle + Visibility/Pagehide Lock) ───────

export interface AutoLockController {
  touch(): void;
  lockNow(reason: 'idle' | 'hidden' | 'manual'): void;
  destroy(): void;
}

export function createAutoLockController(options: {
  idleMs?: number;
  onLock: (reason: 'idle' | 'hidden' | 'manual') => void;
  bindWindowEvents?: boolean;
}): AutoLockController {
  const idleMs = options.idleMs ?? DEFAULT_AUTO_LOCK_IDLE_MS;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let destroyed = false;

  const clearTimer = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const lockNow = (reason: 'idle' | 'hidden' | 'manual') => {
    if (destroyed) return;
    clearTimer();
    options.onLock(reason);
  };

  const touch = () => {
    if (destroyed) return;
    clearTimer();
    timer = setTimeout(() => lockNow('idle'), idleMs);
  };

  const handleVisibilityChange = () => {
    if (typeof document !== 'undefined' && document.hidden) {
      lockNow('hidden');
    }
  };

  const handlePageHide = () => {
    lockNow('hidden');
  };

  const handleUserActivity = () => {
    touch();
  };

  const shouldBind = options.bindWindowEvents !== false && typeof window !== 'undefined';
  if (shouldBind) {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('pointerdown', handleUserActivity, { passive: true });
    window.addEventListener('keydown', handleUserActivity, { passive: true });
  }

  touch();

  return {
    touch,
    lockNow,
    destroy: () => {
      destroyed = true;
      clearTimer();
      if (shouldBind) {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('pagehide', handlePageHide);
        window.removeEventListener('pointerdown', handleUserActivity);
        window.removeEventListener('keydown', handleUserActivity);
      }
    },
  };
}
