import { useCallback, useEffect, useRef, useState } from 'react';

const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const TATWEEL_RE = /\u0640/g;

/**
 * Normalizes Arabic text for forgiving, accurate search across hamza forms,
 * diacritics, tatweel, taa marbuta, and alif maqsura.
 */
export function normalizeArabic(input: string): string {
  return input
    .toLowerCase()
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(TATWEEL_RE, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesNormalizedQuery(haystack: string, query: string): boolean {
  const cleanQuery = normalizeArabic(query);
  if (!cleanQuery) return true;
  return normalizeArabic(haystack).includes(cleanQuery);
}

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)] ?? digit);
}

export function formatClockMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${toArabicDigits(String(mins).padStart(2, '0'))}:${toArabicDigits(
    String(secs).padStart(2, '0')
  )}`;
}

export function getLocalDayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeNextStreak(
  lastActiveDay: string | null,
  currentStreak: number,
  todayKey: string = getLocalDayKey()
): number {
  if (!lastActiveDay) return 1;
  if (lastActiveDay === todayKey) return Math.max(1, currentStreak);
  const prevDate = new Date(`${lastActiveDay}T12:00:00`);
  const todayDate = new Date(`${todayKey}T12:00:00`);
  const diffDays = Math.round((todayDate.getTime() - prevDate.getTime()) / 86_400_000);
  if (diffDays === 1) return Math.max(1, currentStreak) + 1;
  return 1;
}

export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function playSoftChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.15);
    osc.onended = () => {
      void ctx.close().catch(() => {});
    };
  } catch {
    // Audio playback blocked or unavailable; stay silent gracefully.
  }
}

export interface DriftFreeTimer {
  remainingSec: number;
  elapsedSec: number;
  isRunning: boolean;
  isCompleted: boolean;
  start: () => void;
  pause: () => void;
  reset: (nextDurationSec?: number) => void;
}

/**
 * Drift-free countdown timer anchored to Date.now() deltas so background tabs
 * and throttled mobile timers stay accurate.
 */
export function useDriftFreeTimer(
  initialDurationSec: number,
  onComplete?: () => void
): DriftFreeTimer {
  const [durationSec, setDurationSec] = useState(initialDurationSec);
  const [remainingMs, setRemainingMs] = useState(initialDurationSec * 1000);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const endTimeRef = useRef<number | null>(null);
  const remainingMsRef = useRef(initialDurationSec * 1000);
  const durationSecRef = useRef(initialDurationSec);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    durationSecRef.current = initialDurationSec;
    remainingMsRef.current = initialDurationSec * 1000;
    setDurationSec(initialDurationSec);
    setRemainingMs(initialDurationSec * 1000);
    setIsRunning(false);
    setIsCompleted(false);
    endTimeRef.current = null;
  }, [initialDurationSec]);

  useEffect(() => {
    if (!isRunning || endTimeRef.current === null) return;
    const tick = () => {
      if (endTimeRef.current === null) return;
      const left = Math.max(0, endTimeRef.current - Date.now());
      remainingMsRef.current = left;
      setRemainingMs(left);
      if (left <= 0) {
        endTimeRef.current = null;
        setIsRunning(false);
        setIsCompleted(true);
        onCompleteRef.current?.();
      }
    };
    const interval = window.setInterval(tick, 120);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const start = useCallback(() => {
    if (remainingMsRef.current <= 0) {
      const fresh = durationSecRef.current * 1000;
      remainingMsRef.current = fresh;
      endTimeRef.current = Date.now() + fresh;
      setRemainingMs(fresh);
      setIsCompleted(false);
    } else {
      endTimeRef.current = Date.now() + remainingMsRef.current;
    }
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    if (endTimeRef.current !== null) {
      const left = Math.max(0, endTimeRef.current - Date.now());
      remainingMsRef.current = left;
      setRemainingMs(left);
      endTimeRef.current = null;
    }
    setIsRunning(false);
  }, []);

  const reset = useCallback((nextDurationSec?: number) => {
    const target = nextDurationSec ?? durationSecRef.current;
    durationSecRef.current = target;
    remainingMsRef.current = target * 1000;
    endTimeRef.current = null;
    setDurationSec(target);
    setRemainingMs(target * 1000);
    setIsRunning(false);
    setIsCompleted(false);
  }, []);

  const remainingSec = Math.ceil(remainingMs / 1000);
  const elapsedSec = Math.max(0, durationSec - remainingSec);

  return {
    remainingSec,
    elapsedSec,
    isRunning,
    isCompleted,
    start,
    pause,
    reset,
  };
}
