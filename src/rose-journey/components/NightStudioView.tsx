import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  HeartHandshake,
  Pause,
  Play,
  RotateCcw,
  Ticket,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import { JOURNEY_ARTWORK } from '../data/assets';
import { BREATH_PATTERNS, EXPRESSIVE_PROMPTS } from '../data/frameworks';
import {
  formatClockMMSS,
  playSoftChime,
  toArabicDigits,
  useDriftFreeTimer,
} from '../arabicUtils';
import { NightTicketComposer } from './NightTicketComposer';
import { PromptsDeck } from './PromptsDeck';
import type {
  BreathPatternId,
  JourneyRole,
  NightTicket,
  RoseJourneyState,
} from '../types';

export type StudioToolId = 'breath' | 'ticket' | 'prompts' | 'afterglow';

interface NightStudioViewProps {
  role: JourneyRole;
  initialTool?: StudioToolId;
  initialBreathDurationSec?: number;
  state: RoseJourneyState;
  onToggleSound: () => void;
  onRecordBreathSession: () => void;
  onRecordAfterglowSession: () => void;
  onSaveTicket: (ticket: Omit<NightTicket, 'id' | 'createdAt'>) => void;
  onToggleSavePrompt: (promptId: string) => void;
  onNotify: (message: string) => void;
}

const AFTERGLOW_DURATION_SEC = 600;
const BREATH_DURATION_OPTIONS = [60, 180, 300] as const;

export function NightStudioView({
  role,
  initialTool = 'breath',
  initialBreathDurationSec = 180,
  state,
  onToggleSound,
  onRecordBreathSession,
  onRecordAfterglowSession,
  onSaveTicket,
  onToggleSavePrompt,
  onNotify,
}: NightStudioViewProps) {
  const [tool, setTool] = useState<StudioToolId>(initialTool);
  const [patternId, setPatternId] = useState<BreathPatternId>('ma-pause');
  const [breathDurationSec, setBreathDurationSec] = useState<number>(initialBreathDurationSec);

  useEffect(() => {
    setTool(initialTool);
  }, [initialTool]);

  useEffect(() => {
    setBreathDurationSec(initialBreathDurationSec);
  }, [initialBreathDurationSec]);

  const activePattern = useMemo(
    () => BREATH_PATTERNS.find((p) => p.id === patternId) ?? BREATH_PATTERNS[0],
    [patternId]
  );

  const breathTimer = useDriftFreeTimer(breathDurationSec, () => {
    if (state.soundCueEnabled) playSoftChime();
    onRecordBreathSession();
    onNotify('اكتملت جلسة التنفّس الهادئة وحُفظت في سجلّك.');
  });

  const afterglowTimer = useDriftFreeTimer(AFTERGLOW_DURATION_SEC, () => {
    if (state.soundCueEnabled) playSoftChime();
    onRecordAfterglowSession();
    onNotify('اكتملت استراحة الاحتواء وحُفظت في سجلّك.');
  });

  // Pause timers cleanly when switching away from their tab so sessions don't run invisibly
  const handleSwitchTool = (next: StudioToolId) => {
    if (next !== 'breath' && breathTimer.isRunning) {
      breathTimer.pause();
    }
    if (next !== 'afterglow' && afterglowTimer.isRunning) {
      afterglowTimer.pause();
    }
    setTool(next);
  };

  const breathPhase = useMemo(() => {
    const cycle =
      activePattern.inhaleSec +
      activePattern.holdSec +
      activePattern.exhaleSec +
      activePattern.pauseSec;
    const pos = breathTimer.elapsedSec % Math.max(1, cycle);
    if (pos < activePattern.inhaleSec) {
      return { label: 'شهيق هادئ', scale: 1.1 };
    }
    if (pos < activePattern.inhaleSec + activePattern.holdSec) {
      return { label: 'وقفة سكون', scale: 1.1 };
    }
    if (pos < activePattern.inhaleSec + activePattern.holdSec + activePattern.exhaleSec) {
      return { label: 'زفير بطيء', scale: 0.92 };
    }
    return { label: 'وقفة ما (Ma)', scale: 0.92 };
  }, [activePattern, breathTimer.elapsedSec]);

  const dawnArt = JOURNEY_ARTWORK.linenDawn;
  const candleArt = JOURNEY_ARTWORK.velvetCandle;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6 rj-enter">
      {/* Top Row & Tool Switcher */}
      <div
        className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-5"
        style={{ borderColor: 'var(--rj-border)' }}
      >
        <div>
          <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
            استوديو الطقس الحيّ · مساحة هادئة بلا مشتّتات
          </p>
          <h1 className="font-display-ar text-2xl sm:text-3xl font-bold mt-1 rj-balance">
            مهّد للأمسية على مهلكما
          </h1>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="أدوات الطقس الحيّ">
          {[
            { id: 'breath' as const, label: 'التنفّس ووقفة ما', Icon: Wind },
            { id: 'ticket' as const, label: 'تذكرة الليلة', Icon: Ticket },
            { id: 'prompts' as const, label: `بطاقات الهمس (${toArabicDigits(EXPRESSIVE_PROMPTS.length)})`, Icon: Bookmark },
            { id: 'afterglow' as const, label: 'الاحتواء ١٠ د', Icon: HeartHandshake },
          ].map(({ id, label, Icon }) => {
            const active = tool === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitchTool(id)}
                className="min-h-[44px] px-4 rounded-full border text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--rj-accent)' : 'var(--rj-surface-elevated)',
                  borderColor: active ? 'var(--rj-accent)' : 'var(--rj-border)',
                  color: active ? 'var(--rj-accent-contrast)' : 'var(--rj-ink)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tool 1: Breath & Ma Pacer */}
      {tool === 'breath' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
          <div
            className="rj-cut-card border overflow-hidden flex flex-col items-center text-center"
            style={{
              backgroundColor: 'var(--rj-surface-elevated)',
              borderColor: 'var(--rj-border-strong)',
              boxShadow: 'var(--rj-shadow)',
            }}
          >
            <div className="relative w-full h-28 sm:h-32">
              <img src={dawnArt.src} alt={dawnArt.alt} className="w-full h-full object-cover" />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(54,13,33,0.1) 0%, rgba(34,8,21,0.68) 100%)',
                }}
              />
              <p className="absolute inset-x-0 bottom-3 text-xs font-bold text-[#fff8fa]">
                {activePattern.label} · {toArabicDigits(Math.round(breathDurationSec / 60))} دقائق
              </p>
            </div>

            <div className="p-6 sm:p-9 w-full flex flex-col items-center">
              <div
                className="rj-breath-ring w-48 h-48 sm:w-52 sm:h-52 rounded-full border-2 flex flex-col items-center justify-center transition-transform duration-1000 ease-in-out"
                style={{
                  borderColor: 'var(--rj-accent)',
                  backgroundColor: 'var(--rj-accent-soft)',
                  transform: breathTimer.isRunning ? `scale(${breathPhase.scale})` : 'scale(1)',
                }}
              >
                <p className="text-sm font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
                  {breathTimer.isCompleted
                    ? 'اكتملت الجلسة'
                    : breathTimer.isRunning
                    ? breathPhase.label
                    : 'جاهزة للبدء'}
                </p>
                <p className="font-display-ar text-4xl font-bold mt-2 rj-tabular" style={{ color: 'var(--rj-ink)' }}>
                  {formatClockMMSS(breathTimer.remainingSec)}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                {BREATH_DURATION_OPTIONS.map((sec) => {
                  const mins = Math.round(sec / 60);
                  const active = breathDurationSec === sec;
                  return (
                    <button
                      key={sec}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setBreathDurationSec(sec)}
                      className="min-h-[40px] px-4 rounded-full border text-xs font-bold rj-tabular cursor-pointer"
                      style={{
                        backgroundColor: active ? 'var(--rj-accent-soft)' : 'var(--rj-surface)',
                        borderColor: active ? 'var(--rj-accent)' : 'var(--rj-border)',
                        color: active ? 'var(--rj-accent-ink)' : 'var(--rj-ink-soft)',
                      }}
                    >
                      {toArabicDigits(mins)} {mins === 1 ? 'دقيقة' : 'دقائق'}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={breathTimer.isRunning ? breathTimer.pause : breathTimer.start}
                  className="min-h-[48px] px-6 rounded-full text-sm font-bold flex items-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--rj-accent)',
                    color: 'var(--rj-accent-contrast)',
                  }}
                >
                  {breathTimer.isRunning ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
                  <span>{breathTimer.isRunning ? 'إيقاف مؤقّت' : 'بدء الجلسة'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => breathTimer.reset(breathDurationSec)}
                  aria-label="إعادة ضبط المؤقّت"
                  className="min-w-[48px] min-h-[48px] rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    borderColor: 'var(--rj-border)',
                    backgroundColor: 'var(--rj-surface)',
                    color: 'var(--rj-ink)',
                  }}
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onToggleSound}
                  aria-label={state.soundCueEnabled ? 'كتم نغمة الختام' : 'تفعيل نغمة الختام'}
                  aria-pressed={state.soundCueEnabled}
                  className="min-w-[48px] min-h-[48px] rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    borderColor: 'var(--rj-border)',
                    backgroundColor: 'var(--rj-surface)',
                    color: 'var(--rj-ink)',
                  }}
                >
                  {state.soundCueEnabled ? <Volume2 className="w-4 h-4" aria-hidden="true" /> : <VolumeX className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-display-ar text-2xl font-bold">إيقاع التنفّس</h2>
            <div className="space-y-3">
              {BREATH_PATTERNS.map((pattern) => {
                const active = pattern.id === patternId;
                return (
                  <button
                    key={pattern.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setPatternId(pattern.id);
                      breathTimer.reset(breathDurationSec);
                    }}
                    className="w-full p-4 text-right rj-cut-tile border cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--rj-accent-soft)' : 'var(--rj-surface)',
                      borderColor: active ? 'var(--rj-accent)' : 'var(--rj-border)',
                      color: active ? 'var(--rj-accent-ink)' : 'var(--rj-ink)',
                    }}
                  >
                    <p className="text-sm font-bold">{pattern.label}</p>
                    <p className="text-xs mt-1 leading-relaxed opacity-90">{pattern.description}</p>
                  </button>
                );
              })}
            </div>

            <div
              className="p-4 rounded-2xl border flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--rj-surface)',
                borderColor: 'var(--rj-border)',
              }}
            >
              <span className="text-sm font-bold rj-tabular">
                جلسات التنفّس المكتملة: {toArabicDigits(state.completedBreathSessions)}
              </span>
              <button
                type="button"
                onClick={() => {
                  onRecordBreathSession();
                  onNotify('سُجّلت جلسة التنفّس في تقدّمك.');
                }}
                className="min-h-[40px] px-3 text-xs font-bold cursor-pointer inline-flex items-center gap-1"
                style={{ color: 'var(--rj-accent-ink)' }}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>تسجيل إتمام</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tool 2: Extracted Night Ticket Composer */}
      {tool === 'ticket' && (
        <NightTicketComposer
          role={role}
          ticketsCount={state.nightTickets.length}
          onSaveTicket={onSaveTicket}
          onNotify={onNotify}
        />
      )}

      {/* Tool 3: Extracted Prompts Deck */}
      {tool === 'prompts' && (
        <PromptsDeck
          savedPromptIds={state.savedPromptIds}
          onToggleSavePrompt={onToggleSavePrompt}
          onNotify={onNotify}
        />
      )}

      {/* Tool 4: Afterglow 10-Minute Wind-Down */}
      {tool === 'afterglow' && (
        <div className="max-w-3xl mx-auto">
          <div
            className="rj-cut-card border overflow-hidden text-center"
            style={{
              backgroundColor: 'var(--rj-surface-elevated)',
              borderColor: 'var(--rj-border-strong)',
              boxShadow: 'var(--rj-shadow)',
            }}
          >
            <div className="relative h-36 sm:h-44">
              <img src={candleArt.src} alt={candleArt.alt} className="w-full h-full object-cover" />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(54,13,33,0.14) 0%, rgba(25,5,15,0.78) 100%)',
                }}
              />
              <p className="absolute inset-x-0 bottom-3 text-xs font-bold text-[#fff8fa]">
                طقس رعاية ما بعد القرب · ١٠ دقائق من السكون
              </p>
            </div>
            <div className="p-6 sm:p-10 space-y-5">
              <p className="font-display-ar text-5xl font-bold rj-tabular">
                {formatClockMMSS(afterglowTimer.remainingSec)}
              </p>
              <p className="text-sm sm:text-base leading-relaxed max-w-xl mx-auto" style={{ color: 'var(--rj-ink-soft)' }}>
                ضعا الهواتف جانباً، وشاركا سؤالين هادئين قبل النوم: «ما أجمل لحظة شعرتِ فيها بالراحة الليلة؟» و«ما الكلمة التي تحبّين سماعها صباحاً؟».
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={afterglowTimer.isRunning ? afterglowTimer.pause : afterglowTimer.start}
                  className="min-h-[48px] px-6 rounded-full text-sm font-bold flex items-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--rj-accent)',
                    color: 'var(--rj-accent-contrast)',
                  }}
                >
                  {afterglowTimer.isRunning ? <Pause className="w-4 h-4" aria-hidden="true" /> : <Play className="w-4 h-4" aria-hidden="true" />}
                  <span>{afterglowTimer.isRunning ? 'إيقاف مؤقّت' : 'بدء استراحة الاحتواء'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => afterglowTimer.reset(AFTERGLOW_DURATION_SEC)}
                  aria-label="إعادة ضبط استراحة الاحتواء"
                  className="min-w-[48px] min-h-[48px] rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    borderColor: 'var(--rj-border)',
                    backgroundColor: 'var(--rj-surface)',
                    color: 'var(--rj-ink)',
                  }}
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRecordAfterglowSession();
                    onNotify('سُجّلت جلسة الاحتواء في محفوظاتك.');
                  }}
                  className="min-h-[48px] px-4 rounded-full border text-sm font-bold cursor-pointer"
                  style={{
                    borderColor: 'var(--rj-border-strong)',
                    backgroundColor: 'var(--rj-surface)',
                    color: 'var(--rj-accent-ink)',
                  }}
                >
                  إتمام وحفظ
                </button>
              </div>
              <p className="text-xs rj-tabular" style={{ color: 'var(--rj-ink-muted)' }}>
                عدد جلسات الاحتواء المكتملة: {toArabicDigits(state.completedAfterglowSessions)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
