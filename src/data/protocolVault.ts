import {
  clearProtocolDraft,
  HISTORY_KEY,
  normalizeProtocolDraft,
  normalizeProtocolHistory,
  saveProtocolDraft,
  saveProtocolHistory,
  VAULT_KEY,
  type ProtocolDraftState,
  type SavedProtocolRecord,
} from './magazineLiveProtocols';

export const VAULT_PBKDF2_ITERATIONS = 150_000;
const SALT_BYTES = 16;
const IV_BYTES = 12;

export interface ProtocolEncryptedEnvelope {
  v: 1;
  alg: 'AES-GCM-256';
  kdf: 'PBKDF2-SHA256';
  iter: number;
  salt: string;
  iv: string;
  ct: string;
  savedAt: number;
}

export interface ProtocolVaultPayload {
  schemaVersion: 1;
  protocolId: 'closed-door-v3';
  draft: ProtocolDraftState | null;
  history: SavedProtocolRecord[];
  exportedAt?: number;
}

export interface UnlockedVaultSession {
  key: CryptoKey;
  salt: Uint8Array;
  iterations: number;
}

export type VaultErrorCode =
  | 'CRYPTO_UNAVAILABLE'
  | 'INVALID_PASSCODE'
  | 'CORRUPTED_VAULT'
  | 'VAULT_NOT_FOUND';

export class ProtocolVaultError extends Error {
  readonly code: VaultErrorCode;
  constructor(code: VaultErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'ProtocolVaultError';
    this.code = code;
  }
}

export function isWebCryptoAvailable(): boolean {
  return (
    typeof globalThis !== 'undefined' &&
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.subtle !== 'undefined' &&
    typeof globalThis.crypto.getRandomValues === 'function'
  );
}

export function validatePasscode(code: string): string | null {
  const trimmed = code.trim();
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

export async function deriveVaultKey(
  passcode: string,
  salt: Uint8Array,
  iterations: number = VAULT_PBKDF2_ITERATIONS
): Promise<CryptoKey> {
  if (!isWebCryptoAvailable()) {
    throw new ProtocolVaultError('CRYPTO_UNAVAILABLE');
  }
  const encoder = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(passcode.trim()),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return globalThis.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function createUnlockedSession(
  passcode: string,
  iterations: number = VAULT_PBKDF2_ITERATIONS
): Promise<UnlockedVaultSession> {
  if (!isWebCryptoAvailable()) {
    throw new ProtocolVaultError('CRYPTO_UNAVAILABLE');
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const key = await deriveVaultKey(passcode, salt, iterations);
  return { key, salt, iterations };
}

export async function encryptWithSession(
  payload: ProtocolVaultPayload,
  session: UnlockedVaultSession
): Promise<ProtocolEncryptedEnvelope> {
  if (!isWebCryptoAvailable()) {
    throw new ProtocolVaultError('CRYPTO_UNAVAILABLE');
  }
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const cipherBuffer = await globalThis.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    session.key,
    plaintext
  );
  return {
    v: 1,
    alg: 'AES-GCM-256',
    kdf: 'PBKDF2-SHA256',
    iter: session.iterations,
    salt: bytesToBase64(session.salt),
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(cipherBuffer)),
    savedAt: Date.now(),
  };
}

export async function encryptVaultPayload(
  payload: ProtocolVaultPayload,
  passcode: string,
  iterations: number = VAULT_PBKDF2_ITERATIONS
): Promise<ProtocolEncryptedEnvelope> {
  const session = await createUnlockedSession(passcode, iterations);
  return encryptWithSession(payload, session);
}

export function parseEncryptedEnvelope(raw: string): ProtocolEncryptedEnvelope | null {
  try {
    const parsed = JSON.parse(raw) as Partial<ProtocolEncryptedEnvelope>;
    return isValidEnvelope(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function isValidEnvelope(obj: unknown): obj is ProtocolEncryptedEnvelope {
  if (!obj || typeof obj !== 'object') return false;
  const e = obj as Partial<ProtocolEncryptedEnvelope>;
  return (
    e.v === 1 &&
    e.alg === 'AES-GCM-256' &&
    e.kdf === 'PBKDF2-SHA256' &&
    typeof e.iter === 'number' &&
    Number.isFinite(e.iter) &&
    e.iter >= 10_000 &&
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

function normalizePayload(raw: unknown): ProtocolVaultPayload {
  if (!raw || typeof raw !== 'object') {
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }
  const p = raw as Partial<ProtocolVaultPayload>;
  if (p.protocolId !== 'closed-door-v3') {
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }
  return {
    schemaVersion: 1,
    protocolId: 'closed-door-v3',
    draft: p.draft ? normalizeProtocolDraft(p.draft) : null,
    history: normalizeProtocolHistory(p.history),
    exportedAt: typeof p.exportedAt === 'number' ? p.exportedAt : undefined,
  };
}

export async function decryptVaultPayload(
  envelope: ProtocolEncryptedEnvelope,
  passcode: string
): Promise<{ payload: ProtocolVaultPayload; session: UnlockedVaultSession }> {
  if (!isWebCryptoAvailable()) {
    throw new ProtocolVaultError('CRYPTO_UNAVAILABLE');
  }
  let salt: Uint8Array;
  let iv: Uint8Array;
  let ct: Uint8Array;
  try {
    salt = base64ToBytes(envelope.salt);
    iv = base64ToBytes(envelope.iv);
    ct = base64ToBytes(envelope.ct);
  } catch {
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }
  if (salt.length < 8 || iv.length !== IV_BYTES || ct.length < 16) {
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }

  const key = await deriveVaultKey(passcode, salt, envelope.iter);
  let decrypted: ArrayBuffer;
  try {
    decrypted = await globalThis.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      key,
      toArrayBuffer(ct)
    );
  } catch {
    throw new ProtocolVaultError('INVALID_PASSCODE');
  }

  try {
    const json = new TextDecoder().decode(decrypted);
    const payload = normalizePayload(JSON.parse(json));
    return {
      payload,
      session: { key, salt, iterations: envelope.iter },
    };
  } catch (err) {
    if (err instanceof ProtocolVaultError) throw err;
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }
}

export function isEncryptedVaultEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(VAULT_KEY);
    if (!raw) return false;
    return parseEncryptedEnvelope(raw) !== null;
  } catch {
    return false;
  }
}

export function clearPlaintextProtocolStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    clearProtocolDraft();
    window.localStorage.removeItem(HISTORY_KEY);
    window.localStorage.removeItem('layali_live_protocol_history_v1');
  } catch {
    // Ignore
  }
}

export async function persistEncryptedVaultWithSession(
  payload: ProtocolVaultPayload,
  session: UnlockedVaultSession
): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    const envelope = await encryptWithSession(payload, session);
    window.localStorage.setItem(VAULT_KEY, JSON.stringify(envelope));
    clearPlaintextProtocolStorage();
    return true;
  } catch {
    return false;
  }
}

export async function enableEncryptedVault(
  payload: ProtocolVaultPayload,
  passcode: string,
  iterations: number = VAULT_PBKDF2_ITERATIONS
): Promise<UnlockedVaultSession> {
  const session = await createUnlockedSession(passcode, iterations);
  const saved = await persistEncryptedVaultWithSession(payload, session);
  if (!saved) {
    throw new ProtocolVaultError('CRYPTO_UNAVAILABLE');
  }
  return session;
}

export async function unlockEncryptedVault(
  passcode: string
): Promise<{ payload: ProtocolVaultPayload; session: UnlockedVaultSession }> {
  if (typeof window === 'undefined') {
    throw new ProtocolVaultError('VAULT_NOT_FOUND');
  }
  const raw = window.localStorage.getItem(VAULT_KEY);
  if (!raw) {
    throw new ProtocolVaultError('VAULT_NOT_FOUND');
  }
  const envelope = parseEncryptedEnvelope(raw);
  if (!envelope) {
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }
  return decryptVaultPayload(envelope, passcode);
}

export function disableEncryptedVault(
  draft: ProtocolDraftState,
  history: SavedProtocolRecord[]
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(VAULT_KEY);
    saveProtocolDraft(draft);
    saveProtocolHistory(history);
  } catch {
    // Ignore
  }
}

export function clearEncryptedVault(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(VAULT_KEY);
  } catch {
    // Ignore
  }
}

export async function createEncryptedBackupJson(
  payload: ProtocolVaultPayload,
  passcode: string,
  iterations: number = VAULT_PBKDF2_ITERATIONS
): Promise<string> {
  const envelope = await encryptVaultPayload(
    { ...payload, exportedAt: Date.now() },
    passcode,
    iterations
  );
  return JSON.stringify(
    {
      kind: 'layali-closed-door-backup',
      version: 1,
      envelope,
    },
    null,
    2
  );
}

export async function restoreEncryptedBackupJson(
  jsonText: string,
  passcode: string
): Promise<ProtocolVaultPayload> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }
  const obj = parsed as { kind?: unknown; envelope?: unknown };
  const candidate =
    obj.kind === 'layali-closed-door-backup' ? obj.envelope : parsed;
  if (!isValidEnvelope(candidate)) {
    throw new ProtocolVaultError('CORRUPTED_VAULT');
  }
  const { payload } = await decryptVaultPayload(candidate, passcode);
  return payload;
}
