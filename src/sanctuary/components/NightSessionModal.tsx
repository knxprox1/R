import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Flame, Heart, X } from 'lucide-react';
import {
  FROZEN_TO_BLAZING_REFRAMES,
  FUTURE_PACING_VISIONS,
  NEURO_IGNITION_PHASES,
  VERBAL_HEAT_LADDERS,
} from '../data/neuroIgnitionProtocol';
import { LIBERATION_MICRO_DARES } from '../data/liberationManifesto';
import type { FavoriteItem } from '../types';

interface NightSessionModalProps {
  open: boolean;
  onClose: () => void;
  onSaveFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  isFavorite: (id: string) => boolean;
}

const TOTAL_STEPS = 5;

export function NightSessionModal({
  open,
  onClose,
  onSaveFavorite,
  isFavorite,
}: NightSessionModalProps) {
  const [step, setStep] = useState(0);
  const [breathSec, setBreathSec] = useState(40);
  const [breathActive, setBreathActive] = useState(false);
  const [copied, setCopied] = useState(false);

  // Pick a fresh cohesive set based on the current day of the month so every night feels tailored
  const daySeed = new Date().getDate();
  const reframe = FROZEN_TO_BLAZING_REFRAMES[daySeed % FROZEN_TO_BLAZING_REFRAMES.length];
  const phase = NEURO_IGNITION_PHASES[daySeed % NEURO_IGNITION_PHASES.length];
  const vision = FUTURE_PACING_VISIONS[daySeed % FUTURE_PACING_VISIONS.length];
  const ladder = VERBAL_HEAT_LADDERS[daySeed % VERBAL_HEAT_LADDERS.length];
  const dare = LIBERATION_MICRO_DARES[daySeed % LIBERATION_MICRO_DARES.length];
  const whisperLine = ladder.lines[0] ?? '';

  useEffect(() => {
    if (!open) {
      setStep(0);
      setBreathActive(false);
      setBreathSec(40);
    }
  }, [open]);

  useEffect(() => {
    if (!breathActive || !open) return;
    const t = window.setInterval(() => {
      setBreathSec((s) => {
        if (s > 1) return s - 1;
        setBreathActive(false);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [breathActive, open]);

  if (!open) return null;

  const progressPct = Math.round(((step + 1) / TOTAL_STEPS) * 100);
  const whisperId = `session-whisper-${ladder.id}`;
  const whisperSaved = isFavorite(whisperId);

  const copyWhisper = () => {
    try {
      void navigator.clipboard?.writeText(whisperLine);
    } catch {
      // Clipboard may be restricted
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-[105] bg-[#360d21]/55 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="جلسة الليلة الموجّهة"
    >
      <div className="sc-enter w-full max-w-2xl rounded-3xl bg-[#fff7fa] border border-[#d6286c]/18 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <header className="shrink-0 px-6 py-4 sc-hairline-b flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs text-[#9e194d] font-semibold sc-tabular">
              جلسة الليلة · خطوة {step + 1} من {TOTAL_STEPS}
            </p>
            <h2 className="sc-font-display text-lg font-bold text-[#360d21]">
              {step === 0 && '١ · هبوط الأنفاس وترك النهار'}
              {step === 1 && '٢ · كسر قفل واحد الليلة'}
              {step === 2 && '٣ · تلقين صوتي داخلي'}
              {step === 3 && '٤ · مشهد تخيّل مشتعل'}
              {step === 4 && '٥ · همسة وتحدّي الليلة'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الجلسة"
            className="min-h-[42px] min-w-[42px] rounded-xl bg-[#fceef3] text-[#4c1e34] flex items-center justify-center cursor-pointer hover:text-[#360d21]"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Progress */}
        <div className="h-1 w-full bg-[#fceef3]">
          <div
            className="h-full bg-[#d6286c] transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto sc-no-scrollbar p-6 md:p-9 space-y-6 text-center">
          {step === 0 && (
            <div className="space-y-6">
              <p className="text-sm md:text-base text-[#4c1e34] leading-loose max-w-md mx-auto">
                أغلقي إشعارات اليوم، أرخي فكّكِ وكتفيكِ، وخذي ٤٠ ثانية من الزفير البطيء حتى ينسحب التوتر من جسدكِ تماماً.
              </p>
              <div className="py-4 flex flex-col items-center gap-4">
                <div
                  className="w-32 h-32 rounded-full bg-[#d6286c]/15 border border-[#d6286c]/55 flex items-center justify-center"
                  style={
                    breathActive
                      ? { animation: 'scBreathRing 6s ease-in-out infinite' }
                      : undefined
                  }
                >
                  <span className="sc-font-latin sc-tabular text-4xl font-bold text-[#360d21]">
                    {breathSec}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (breathSec === 0) setBreathSec(40);
                    setBreathActive((b) => !b);
                  }}
                  className="min-h-[46px] px-7 rounded-xl bg-[#d6286c] text-[#fff8fa] text-sm font-bold cursor-pointer"
                >
                  {breathActive ? 'إيقاف المؤقّت' : breathSec === 0 ? 'إعادة ٤٠ ثانية' : 'ابدئي التنفّس (٤٠ ثانية)'}
                </button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5 text-right">
              <p className="text-xs text-[#9e194d] text-center">{reframe.lockName}</p>
              <div className="rounded-2xl bg-[#edf3fa] border border-[#c7d9ec] p-5 space-y-1.5">
                <p className="text-xs text-[#2f5d87] font-semibold">القفل القديم الذي ينتهي الآن</p>
                <p className="text-sm text-[#1d3e5e] leading-relaxed">{reframe.frozenScript}</p>
              </div>
              <div className="rounded-2xl bg-[#fff0f5] border border-[#f1afc8] p-5 space-y-2">
                <p className="text-xs text-[#9e194d] font-semibold">هويّتكِ الليلة</p>
                <p className="text-base text-[#360d21] font-bold leading-relaxed">
                  {reframe.blazingIdentity}
                </p>
                <p className="text-xs text-[#ab3b65] pt-2 sc-hairline-t">
                  ردّدي بصوت خافت: «{reframe.mantra}»
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <p className="text-xs text-[#9e194d]">{phase.title}</p>
              <div className="space-y-4">
                {phase.spokenHypnoScript.map((line, idx) => (
                  <p
                    key={idx}
                    className="sc-font-display text-lg md:text-2xl text-[#360d21] leading-relaxed"
                  >
                    «{line}»
                  </p>
                ))}
              </div>
              <p className="text-xs text-[#7a465f] pt-2">{phase.anchoringRitual}</p>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <p className="text-xs text-[#9e194d]">{vision.title}</p>
              <div className="space-y-3 text-right max-w-lg mx-auto">
                {vision.lines.map((line, idx) => (
                  <p key={idx} className="text-sm md:text-base text-[#4c1e34] leading-loose">
                    {line}
                  </p>
                ))}
              </div>
              <p className="text-sm text-[#9e194d] italic pt-2">«{vision.closingTrigger}»</p>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-[#ffe8f0] p-6 space-y-4 text-right">
                <p className="text-xs text-[#9e194d] font-semibold">همستكِ الجاهزة لليلة</p>
                <p className="text-base md:text-lg text-[#360d21] leading-relaxed">
                  «{whisperLine}»
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={copyWhisper}
                    className="min-h-[40px] px-4 rounded-lg bg-[#fceef3] text-xs text-[#360d21] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#1f7a62]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'نُسخت' : 'نسخ الهمسة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onSaveFavorite({
                        id: whisperId,
                        kind: 'whisper',
                        title: ladder.stageTitle,
                        text: whisperLine,
                      })
                    }
                    className={`min-h-[40px] px-4 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${
                      whisperSaved ? 'bg-[#d6286c] text-[#fff8fa]' : 'bg-[#fceef3] text-[#4c1e34]'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" fill={whisperSaved ? 'currentColor' : 'none'} />
                    <span>{whisperSaved ? 'في مفضّلتكِ' : 'حفظ بالمفضّلة'}</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#fff0f5] border border-[#f1afc8] p-5 text-right space-y-1.5">
                <p className="text-xs text-[#9e194d] font-semibold">تحدّي الليلة</p>
                <h3 className="text-base font-bold text-[#360d21]">{dare.title}</h3>
                <p className="text-xs text-[#4c1e34] leading-relaxed">{dare.dareText}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <footer className="shrink-0 px-6 py-4 sc-hairline-t flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="min-h-[46px] px-4 rounded-xl bg-[#fceef3] text-[#4c1e34] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-35 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>السابقة</span>
          </button>

          {step < TOTAL_STEPS - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(TOTAL_STEPS - 1, s + 1))}
              className="min-h-[46px] px-7 rounded-xl bg-[#d6286c] text-[#fff8fa] text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>الخطوة التالية</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-7 rounded-xl bg-[#1f7a62] text-[#fff8fa] text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Flame className="w-4 h-4" />
              <span>أتممتُ جلسة الليلة</span>
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
