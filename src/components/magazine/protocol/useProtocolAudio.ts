import { useCallback, useEffect, useRef } from 'react';

export interface ProtocolAudioApi {
  playTone: (
    freq: number,
    durationSec: number,
    gainPeak?: number,
    type?: OscillatorType,
    endFreq?: number
  ) => void;
  speakArabic: (text: string) => void;
  stopSpeech: () => void;
  stopAllAudio: () => void;
  pulseHaptic: (pattern: number | number[]) => void;
  speechSupported: boolean;
}

/** Pure Web Audio API harmonic synthesizer + optional Arabic SpeechSynthesis guidance */
export function useProtocolAudio(soundEnabled: boolean, voiceEnabled: boolean): ProtocolAudioApi {
  const ctxRef = useRef<AudioContext | null>(null);
  const activeNodesRef = useRef<Set<{ osc: OscillatorNode; gain: GainNode }>>(new Set());

  const speechSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const stopSpeech = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }, []);

  const stopAllAudio = useCallback(() => {
    stopSpeech();
    const ctx = ctxRef.current;
    const now = ctx ? ctx.currentTime : 0;
    activeNodesRef.current.forEach(({ osc, gain }) => {
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(0.0001, now);
        osc.stop(now + 0.01);
      } catch {
        // Already stopped
      }
    });
    activeNodesRef.current.clear();
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(0);
      } catch {
        // Ignore
      }
    }
  }, [stopSpeech]);

  useEffect(() => {
    if (!soundEnabled) stopAllAudio();
  }, [soundEnabled, stopAllAudio]);

  useEffect(() => {
    if (!voiceEnabled) stopSpeech();
  }, [voiceEnabled, stopSpeech]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  const getCtx = useCallback(() => {
    if (!soundEnabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, [soundEnabled]);

  const playTone = useCallback(
    (
      freq: number,
      durationSec: number,
      gainPeak = 0.042,
      type: OscillatorType = 'sine',
      endFreq?: number
    ) => {
      const ctx = getCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak, now + Math.min(0.16, durationSec * 0.24));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
        osc.connect(gain);
        gain.connect(ctx.destination);

        const entry = { osc, gain };
        activeNodesRef.current.add(entry);
        osc.onended = () => {
          activeNodesRef.current.delete(entry);
          try {
            osc.disconnect();
            gain.disconnect();
          } catch {
            // Ignore
          }
        };

        osc.start(now);
        osc.stop(now + durationSec + 0.03);
      } catch {
        // Ignore audio context restriction errors
      }
    },
    [getCtx]
  );

  const speakArabic = useCallback(
    (text: string) => {
      if (!soundEnabled || !voiceEnabled || !speechSupported || !text.trim()) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new window.SpeechSynthesisUtterance(text);
        utter.lang = 'ar-SA';
        utter.rate = 0.9;
        utter.pitch = 1.02;
        utter.volume = 0.92;
        const voices = window.speechSynthesis.getVoices();
        const arVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
        if (arVoice) utter.voice = arVoice;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech synthesis errors
      }
    },
    [soundEnabled, voiceEnabled, speechSupported]
  );

  const pulseHaptic = useCallback((pattern: number | number[]) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore
      }
    }
  }, []);

  return { playTone, speakArabic, stopSpeech, stopAllAudio, pulseHaptic, speechSupported };
}
