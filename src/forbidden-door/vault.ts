/**
 * الباب المغلق — Clean Local Persistence (v6 with automatic v5 migration)
 * Keeps all personal progress strictly in the browser's localStorage.
 */

import { normalizeForbiddenDoorState } from './funnelEngine.ts';
import type { ForbiddenDoorState } from './types.ts';

export const FORBIDDEN_DOOR_STORAGE_KEY = 'forbidden_door_liberation_v6';
const LEGACY_V5_STORAGE_KEY = 'forbidden_door_liberation_v5';

export function loadForbiddenDoorState(): ForbiddenDoorState {
  if (typeof window === 'undefined') {
    return normalizeForbiddenDoorState(null);
  }
  try {
    const rawV6 = window.localStorage.getItem(FORBIDDEN_DOOR_STORAGE_KEY);
    if (rawV6) {
      return normalizeForbiddenDoorState(JSON.parse(rawV6));
    }
    const rawV5 = window.localStorage.getItem(LEGACY_V5_STORAGE_KEY);
    if (rawV5) {
      const migrated = normalizeForbiddenDoorState(JSON.parse(rawV5));
      saveForbiddenDoorState(migrated);
      return migrated;
    }
    return normalizeForbiddenDoorState(null);
  } catch {
    return normalizeForbiddenDoorState(null);
  }
}

export function saveForbiddenDoorState(state: ForbiddenDoorState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FORBIDDEN_DOOR_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota restrictions silently while keeping live state intact
  }
}

export function clearForbiddenDoorState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(FORBIDDEN_DOOR_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_V5_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
