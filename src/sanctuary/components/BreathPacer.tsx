import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { BREATH_PROGRAMS, type BreathProgram } from '../data/globalResearch';

interface BreathPacerProps {
  initialProgramId?: string;
  onClose?: () => void;
  embedded?: boolean;
}

export function BreathPacer({
  initialProgramId = 'pelvic-drop',
  onClose,
  embedded = false,
}: BreathPacerProps) {
  const [programId, setProgramId] = useState(initialProgramId);
  const program: BreathProgram =
    BREATH_PROGRAMS.find((p) => p.id === programId) ?? BREATH_PROGRAMS[0];

  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secLeft, setSecLeft] = useState(program.phases[0].seconds);
  const [cycles, setCycles] = useState(0);

  const selectProgram = (id: string) => {
    const next = BREATH_PROGRAMS.find((p) => p.id === id) ?? BREATH_PROGRAMS[0];
    setProgramId(next.id);
    setRunning(false);
    setPhaseIdx(0);
    setSecLeft(next.phases[0].seconds);
    setCycles(0);
  };

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = (phaseIdx + 1) % program.phases.length;
        setPhaseIdx(nextIdx);
        if (nextIdx === 0) setCycles((c) => c + 1);
        return program.phases[nextIdx].seconds;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, phaseIdx, program]);

  const currentPhase = program.phases[phaseIdx] ?? program.phases[0];

  const body = (
    <div className="flex flex-col items-center text-center w-full">
      <div className="w-full flex items-center gap-1.5 overflow-x-auto sc-no-scrollbar pb-2">
        {BREATH_PROGRAMS.map((p) => {
          const active = p.id === program.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => selectProgram(p.id)}
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1f7a62]/25 text-[#360d21] border border-[#1f7a62]/65'
                  : 'bg-[#fceef3] text-[#7a465f] border border-transparent hover:text-[#4c1e34]'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <p className="text-xs text-[#7a465f] mt-3">{program.subtitle}</p>

      <div className="relative my-8 w-56 h-56 flex items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-[#1f7a62]/30"
          style={{
            transform: `scale(${running ? currentPhase.scale : 0.92})`,
            transition: `transform ${Math.max(0.8, currentPhase.seconds)}s cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        />
        <div
          aria-hidden="true"
          className="w-40 h-40 rounded-full border border-[#ab3b65]/45 flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle, rgba(31,122,98,0.18) 0%, rgba(255,247,250,0.92) 74%)',
            transform: `scale(${running ? currentPhase.scale * 0.96 : 0.9})`,
            transition: `transform ${Math.max(0.8, currentPhase.seconds)}s cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
          <span className="sc-font-latin sc-tabular text-5xl font-bold text-[#360d21] leading-none">
            {String(secLeft).padStart(2, '0')}
          </span>
          <span className="text-xs font-medium text-[#4c1e34] mt-2 leading-snug max-w-[16ch]">
            {currentPhase.label}
          </span>
          {cycles > 0 && (
            <span className="text-[11px] text-[#7a465f] mt-1 sc-tabular">
              دورة {cycles}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="min-h-[48px] px-7 rounded-xl bg-[#1f7a62] text-[#fff8fa] font-bold text-sm flex items-center gap-2 hover:brightness-105 active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap"
        >
          {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{running ? 'إيقاف مؤقّت' : 'ابدأ الإيقاع'}</span>
        </button>
        <button
          type="button"
          onClick={() => selectProgram(program.id)}
          aria-label="إعادة الضبط"
          className="min-w-[48px] min-h-[48px] rounded-xl sc-surface-2 flex items-center justify-center text-[#4c1e34] hover:text-[#360d21] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  if (embedded) return body;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مُدرّب التنفّس والإرخاء العكسي"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#360d21]/55 backdrop-blur-sm p-5"
      onClick={onClose}
    >
      <div
        className="sc-enter sc-surface w-full max-w-md rounded-2xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-4 sc-hairline-b">
          <div>
            <p className="text-xs text-[#7a465f]">مُدرّب التنفّس والإرخاء الحيّ</p>
            <h2 className="sc-font-display text-xl font-bold text-[#360d21]">
              {program.label}
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#4c1e34] hover:text-[#360d21] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
        {body}
      </div>
    </div>
  );
}
