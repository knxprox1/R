/**
 * الباب المغلق — THE FORBIDDEN DOOR
 * Open Nocturne Monograph Tokens aligned with «ليالي الورد» (Silk + Candlelight parity)
 */

import { useEffect, useState } from 'react';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicDigits(value: number): string {
  return String(value)
    .split('')
    .map((ch) => {
      const idx = Number(ch);
      return Number.isNaN(idx) ? ch : ARABIC_DIGITS[idx];
    })
    .join('');
}

export function usePrefersReducedMotion(override?: boolean): boolean {
  const [mediaReduced, setMediaReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMediaReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  return Boolean(override || mediaReduced);
}

export interface ForbiddenDoorThemeTokens {
  canvas: string;
  surface: string;
  surfaceSoft: string;
  surfaceElevated: string;
  hairline: string;
  border: string;
  borderStrong: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  accentText: string;
  primaryBtn: string;
  secondaryBtn: string;
  ghostBtn: string;
  quietTabIdle: string;
  quietTabActive: string;
  activeCard: string;
  inactiveCard: string;
  stickyBar: string;
  inputField: string;
  progressTrack: string;
  progressFill: string;
  dividerColor: string;
}

export function getForbiddenDoorTheme(candlelightMode: boolean): ForbiddenDoorThemeTokens {
  if (candlelightMode) {
    return {
      canvas: 'text-[#FFEAF2]',
      surface: 'ad-mag-card-sheet text-[#FFEAF2]',
      surfaceSoft: 'fd-soft-wash text-[#FFEAF2]',
      surfaceElevated: 'ad-mag-quote-stage text-[#FFEAF2]',
      hairline: 'fd-hairline-divider',
      border: 'border-[#F1AFC8]/26',
      borderStrong: 'border-[#F5C5B8]/52',
      inkPrimary: 'text-[#FFEAF2]',
      inkSecondary: 'text-[#EBD0DC]',
      inkMuted: 'text-[#D6B0C2]',
      accentText: 'text-[#F5C5B8]',
      primaryBtn:
        'bg-gradient-to-l from-[#B01953] to-[#6B0E35] text-white hover:brightness-110 active:scale-[0.98] border border-[#F5C5B8]/38 shadow-[0_12px_28px_-12px_rgba(176,25,83,0.65)]',
      secondaryBtn:
        'bg-[#381025]/75 text-[#FFEAF2] hover:bg-[#491531] border border-[#F5C5B8]/26',
      ghostBtn:
        'bg-transparent text-[#EBD0DC] hover:bg-[#381025]/65 hover:text-[#FFEAF2] border border-transparent',
      quietTabIdle:
        'text-[#D6B0C2] border-transparent hover:text-[#FFEAF2] hover:border-[#F5C5B8]/40',
      quietTabActive:
        'text-[#F5C5B8] border-[#F5C5B8]',
      activeCard: 'ad-mag-quote-stage text-[#FFEAF2] border-[#F5C5B8]/58',
      inactiveCard: 'ad-mag-card-sheet text-[#EBD0DC] border-[#F1AFC8]/24',
      stickyBar: 'bg-[#210714]/92 border-t border-[#F5C5B8]/20 backdrop-blur-md',
      inputField:
        'bg-[#1D0713]/90 text-[#FFEAF2] placeholder-[#C49EB0] border border-[#F5C5B8]/30 focus:border-[#F5C5B8] focus:outline-none',
      progressTrack: 'bg-[#3A1127]',
      progressFill: 'bg-gradient-to-l from-[#D6286C] to-[#F5C5B8]',
      dividerColor: '#F2C6B2',
    };
  }

  return {
    canvas: 'text-[#360D21]',
    surface: 'ad-mag-card-sheet text-[#360D21]',
    surfaceSoft: 'fd-soft-wash text-[#360D21]',
    surfaceElevated: 'ad-mag-quote-stage text-[#360D21]',
    hairline: 'fd-hairline-divider',
    border: 'border-[#E8B8CA]/80',
    borderStrong: 'border-[#C88472]/72',
    inkPrimary: 'text-[#360D21]',
    inkSecondary: 'text-[#5A3246]',
    inkMuted: 'text-[#73475C]',
    accentText: 'text-[#9E194D]',
    primaryBtn:
      'bg-gradient-to-l from-[#B01953] to-[#6B0E35] text-white hover:brightness-105 active:scale-[0.98] border border-transparent shadow-[0_12px_28px_-12px_rgba(124,18,63,0.48)]',
    secondaryBtn:
      'bg-[#FFFDFD]/90 text-[#360D21] hover:text-[#9E194D] hover:border-[#C88472]/70 border border-[#E8B8CA]/85',
    ghostBtn:
      'bg-transparent text-[#5A3246] hover:bg-[#FCEEF3]/85 hover:text-[#9E194D] border border-transparent',
    quietTabIdle:
      'text-[#73475C] border-transparent hover:text-[#360D21] hover:border-[#9E194D]/35',
    quietTabActive:
      'text-[#9E194D] border-[#9E194D]',
    activeCard: 'ad-mag-quote-stage text-[#360D21] border-[#B01953]/52',
    inactiveCard: 'ad-mag-card-sheet text-[#5A3246] border-[#E8B8CA]/75',
    stickyBar: 'bg-[#FFF7FA]/92 border-t border-[#E8B8CA]/80 backdrop-blur-md',
    inputField:
      'bg-[#FFFDFD] text-[#360D21] placeholder-[#82586C] border border-[#E2ACC0] focus:border-[#B01953] focus:outline-none',
    progressTrack: 'bg-[#F5D8E4]',
    progressFill: 'bg-gradient-to-l from-[#B01953] to-[#D69A86]',
    dividerColor: '#B01953',
  };
}
