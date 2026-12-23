import React, { useRef, useState } from 'react';
import { Check, Sparkles, Wind } from 'lucide-react';
import {
  BODY_TENSION_ZONES,
  BRAKE_DEFINITIONS,
  type BodyZoneKey,
  type BrakeKey,
  type VoiceBucket,
  type VoicePhraseItem,
} from '../../../data/magazineLiveProtocols';
import { toArabicDigits } from '../../../game/engine';

/** Custom Tactile Tap-and-Swipe Numeric Dial (used ONLY for the 3 focused numeric measures) */
export function TactileScoreDial({
  min = 1,
  max = 10,
  value,
  touched = true,
  lowLabel,
  midLabel,
  highLabel,
  accent = 'crimson',
  ariaLabel,
  onChange,
}: {
  min?: number;
  max?: number;
  value: number | null;
  touched?: boolean;
  lowLabel?: string;
  midLabel?: string;
  highLabel?: string;
  accent?: 'crimson' | 'plum';
  ariaLabel?: string;
  onChange: (val: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const lastValRef = useRef<number | null>(value);
  const steps = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  const pickFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratioFromRight = (rect.right - clientX) / Math.max(1, rect.width);
    const clamped = Math.max(0, Math.min(0.9999, ratioFromRight));
    const idx = Math.floor(clamped * steps.length);
    const nextVal = steps[idx];
    if (nextVal !== undefined && nextVal !== lastValRef.current) {
      lastValRef.current = nextVal;
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(7);
        } catch {
          // Ignore
        }
      }
      onChange(nextVal);
    }
  };

  return (
    <div className="flex flex-col gap-1.5 select-none w-full">
      <div
        ref={trackRef}
        role="radiogroup"
        aria-label={ariaLabel}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          pickFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          pickFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="grid gap-1 touch-none cursor-pointer"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((num) => {
          const isSet = value !== null && touched;
          const isExact = isSet && value === num;
          const isFilled = isSet && num <= value;
          const fillBg =
            accent === 'plum'
              ? isExact
                ? 'bg-[#6E1844] text-white border-[#6E1844] scale-[1.09] shadow-[0_8px_16px_-8px_rgba(110,24,68,0.7)] z-10'
                : isFilled
                  ? 'bg-[#8E184B]/20 text-[#360D21] border-[#8E184B]/45'
                  : 'bg-[#FFFBFD] text-[#7D4F63] border-[#EBD0DA]'
              : isExact
                ? 'bg-[#C2185B] text-white border-[#C2185B] scale-[1.09] shadow-[0_8px_16px_-8px_rgba(194,24,91,0.7)] z-10'
                : isFilled
                  ? 'bg-[#C2185B]/22 text-[#360D21] border-[#C2185B]/45'
                  : 'bg-[#FFFBFD] text-[#7D4F63] border-[#EBD0DA]';

          return (
            <button
              key={num}
              type="button"
              role="radio"
              aria-checked={isExact}
              onClick={() => {
                lastValRef.current = num;
                onChange(num);
              }}
              className={`min-h-[42px] rounded-[8px] border text-[12px] font-extrabold tabular-nums-ar transition-all duration-150 flex items-center justify-center ${fillBg}`}
            >
              {toArabicDigits(num)}
            </button>
          );
        })}
      </div>
      {(lowLabel || midLabel || highLabel) && (
        <div className="flex items-center justify-between gap-2 text-[10.5px] font-bold text-[#5E364A]">
          <span className="truncate">
            {lowLabel ? `${toArabicDigits(min)} · ${lowLabel}` : ''}
          </span>
          {midLabel && (
            <span className="text-[#8E184B] text-[10px] font-extrabold shrink-0">
              {toArabicDigits(Math.round((min + max) / 2))} · {midLabel}
            </span>
          )}
          <span className="truncate text-left">
            {highLabel ? `${toArabicDigits(max)} · ${highLabel}` : ''}
          </span>
        </div>
      )}
    </div>
  );
}

/** Interactive 2D Spatial Touch Canvas: Curiosity <-> Disinterest × Safety <-> Caution */
export function SpatialTouchCanvas2D({
  x,
  y,
  touched,
  onChange,
  onToneMove,
}: {
  x: number; // -100 (نفور) .. +100 (فضول)
  y: number; // -100 (حذر) .. +100 (أمان)
  touched: boolean;
  onChange: (nx: number, ny: number) => void;
  onToneMove?: (freq: number) => void;
}) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const lastToneTimeRef = useRef<number>(0);

  const updateFromPoint = (clientX: number, clientY: number) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // RTL visual: right = فضول (+100), left = نفور (-100)
    const normX = ((rect.right - clientX) / Math.max(1, rect.width)) * 2 - 1;
    // top = أمان (+100), bottom = حذر (-100)
    const normY = ((rect.bottom - clientY) / Math.max(1, rect.height)) * 2 - 1;
    const clampedX = Math.round(Math.max(-100, Math.min(100, normX * -100 + 0 ? normX * 100 : 0)));
    // Keep right = فضول (+100), left = نفور (-100):
    const rx = Math.round(Math.max(-100, Math.min(100, ((clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 200)));
    const ry = Math.round(Math.max(-100, Math.min(100, normY * 100)));
    void clampedX;
    onChange(rx, ry);

    const now = performance.now();
    if (onToneMove && now - lastToneTimeRef.current > 240) {
      lastToneTimeRef.current = now;
      const freq = 240 + ((rx + 100) / 200) * 140 + ((ry + 100) / 200) * 90;
      onToneMove(freq);
    }
  };

  // Dot CSS percentages
  const leftPct = 50 + (x / 100) * 44;
  const topPct = 50 - (y / 100) * 44;

  const quadrantLabel = !touched
    ? 'اسحبي النقطة بإصبعكِ للمكان الذي يعبّر عنكِ الآن'
    : x >= 15 && y >= 15
      ? 'فضول واضح + إحساس أمان'
      : x >= 15 && y < 15
        ? 'فضول يشدّكِ… لكن معه حذر'
        : x < -15 && y >= 15
          ? 'هدوء وأمان… لكن بلا رغبة الآن'
          : x < -15 && y < -15
            ? 'تحفّظ وحذر مرتفع حالياً'
            : 'مساحة وسطية متوازنة';

  return (
    <div className="flex flex-col items-center gap-3 w-full select-none">
      <div
        ref={boxRef}
        tabIndex={0}
        role="slider"
        aria-label="خريطة الفضول والأمان ثنائية الأبعاد — استخدمي الأسهم لتحريك النقطة"
        aria-valuetext={quadrantLabel}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 25 : 10;
          let nx = x;
          let ny = y;
          if (e.key === 'ArrowRight') nx = Math.min(100, x + step);
          else if (e.key === 'ArrowLeft') nx = Math.max(-100, x - step);
          else if (e.key === 'ArrowUp') ny = Math.min(100, y + step);
          else if (e.key === 'ArrowDown') ny = Math.max(-100, y - step);
          else if (e.key === 'Home' || e.key === '0') {
            nx = 0;
            ny = 0;
          } else {
            return;
          }
          e.preventDefault();
          onChange(nx, ny);
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromPoint(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateFromPoint(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="relative w-full aspect-square max-w-[290px] rounded-[22px] border-2 border-[#DFAAC0] bg-[#FFFDFE] overflow-hidden touch-none cursor-grab active:cursor-grabbing shadow-[0_18px_38px_-24px_rgba(142,24,75,0.45)] focus:outline-none focus:ring-2 focus:ring-[#C2185B]/60"
      >
        {/* Dynamic moving ambient radial glow following her finger */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute w-52 h-52 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150"
          style={{
            left: `${leftPct}%`,
            top: `${topPct}%`,
            background:
              x >= 0
                ? 'radial-gradient(circle, rgba(194,24,91,0.28) 0%, rgba(244,143,177,0.12) 48%, rgba(255,255,255,0) 75%)'
                : 'radial-gradient(circle, rgba(110,30,79,0.22) 0%, rgba(216,165,184,0.14) 48%, rgba(255,255,255,0) 75%)',
          }}
        />

        {/* Hairline quadrant crosshairs */}
        <div className="pointer-events-none absolute inset-x-4 top-1/2 h-px bg-[#E6C3D0]" />
        <div className="pointer-events-none absolute inset-y-4 left-1/2 w-px bg-[#E6C3D0]" />

        {/* Subtle axis edge labels */}
        <span className="pointer-events-none absolute top-2.5 left-1/2 -translate-x-1/2 text-[10.5px] font-extrabold text-[#174A2E] bg-[#EEF9F2]/90 px-2 py-0.5 rounded-full">
          أمان وارتياح ↑
        </span>
        <span className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[10.5px] font-extrabold text-[#6E4457] bg-[#F8EDF2]/90 px-2 py-0.5 rounded-full">
          ↓ حذر وتوتّر
        </span>
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10.5px] font-extrabold text-[#C2185B] bg-[#FFF0F5]/95 px-1.5 py-0.5 rounded">
          فضول
        </span>
        <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[10.5px] font-extrabold text-[#5E364A] bg-[#F6ECF0]/95 px-1.5 py-0.5 rounded">
          تحفّظ
        </span>

        {/* Draggable "أنا الآن" tactile orb */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-100"
          style={{ left: `${leftPct}%`, top: `${topPct}%` }}
        >
          <span className="absolute -inset-2.5 rounded-full bg-[#C2185B]/20 animate-ping motion-reduce:animate-none" />
          <div className="relative w-11 h-11 rounded-full bg-[#C2185B] border-[3px] border-white shadow-[0_8px_20px_-4px_rgba(194,24,91,0.75)] flex items-center justify-center text-[10px] font-extrabold text-white">
            أنا
          </div>
        </div>
      </div>

      <p className="text-[12.5px] font-extrabold text-[#8E184B] text-center">{quadrantLabel}</p>
    </div>
  );
}

/** Dual Control Model 2×2 Matrix SVG Chart (Excitement × Brake) */
export function DualControlMatrixChart({
  excitement,
  brake,
}: {
  excitement: number; // 0..100
  brake: number;      // 0..100
}) {
  const pad = 28;
  const size = 184;
  const dotX = pad + (Math.max(4, Math.min(96, excitement)) / 100) * size;
  const dotY = pad + ((100 - Math.max(4, Math.min(96, brake))) / 100) * size;

  return (
    <svg
      viewBox="0 0 240 240"
      className="w-full max-w-[260px] mx-auto select-none"
      role="img"
      aria-label="مصفوفة الإثارة مقابل الكبح"
    >
      {/* Quadrant fills */}
      <rect x={pad} y={pad} width={size / 2} height={size / 2} fill="#F9F1F4" />
      <rect x={pad + size / 2} y={pad} width={size / 2} height={size / 2} fill="#FFF0F5" />
      <rect x={pad} y={pad + size / 2} width={size / 2} height={size / 2} fill="#FFFBFD" />
      <rect x={pad + size / 2} y={pad + size / 2} width={size / 2} height={size / 2} fill="#FCE6EE" />

      <rect x={pad} y={pad} width={size} height={size} fill="none" stroke="#DFAAC0" strokeWidth="1.5" rx="8" />
      <line x1={pad + size / 2} y1={pad} x2={pad + size / 2} y2={pad + size} stroke="#DFAAC0" strokeWidth="1" strokeDasharray="3 3" />
      <line x1={pad} y1={pad + size / 2} x2={pad + size} y2={pad + size / 2} stroke="#DFAAC0" strokeWidth="1" strokeDasharray="3 3" />

      {/* Quadrant subtitles */}
      <text x={pad + size * 0.75} y={pad + 18} textAnchor="middle" fill="#8E184B" fontSize="8.5" fontWeight="800">
        فضول + كبح عالٍ
      </text>
      <text x={pad + size * 0.25} y={pad + 18} textAnchor="middle" fill="#6E4457" fontSize="8.5" fontWeight="800">
        حذر ورفض واضح
      </text>
      <text x={pad + size * 0.75} y={pad + size - 10} textAnchor="middle" fill="#C2185B" fontSize="8.5" fontWeight="800">
        ثقة وانفتاح
      </text>
      <text x={pad + size * 0.25} y={pad + size - 10} textAnchor="middle" fill="#6E4457" fontSize="8.5" fontWeight="800">
        حياد هادئ
      </text>

      {/* Axis labels */}
      <text x={pad + size / 2} y={16} textAnchor="middle" fill="#360D21" fontSize="9.5" fontWeight="800">
        كابح الحماية مرتفع ↑
      </text>
      <text x={pad + size / 2} y={230} textAnchor="middle" fill="#360D21" fontSize="9.5" fontWeight="800">
        محرّك الفضول والإثارة ({toArabicDigits(excitement)}٪) →
      </text>

      {/* Her pulsing position dot */}
      <circle cx={dotX} cy={dotY} r="13" fill="rgba(194,24,91,0.18)" className="animate-pulse" />
      <circle cx={dotX} cy={dotY} r="6.5" fill="#C2185B" stroke="#FFFFFF" strokeWidth="2.2" />
    </svg>
  );
}

/** Interactive SVG 6-Axis Brake Radar */
export function BrakeHexRadar({ brakes }: { brakes: Record<BrakeKey, number> }) {
  const cx = 128;
  const cy = 112;
  const maxR = 70;
  const axes = BRAKE_DEFINITIONS;
  const maxScore = Math.max(...axes.map((a) => brakes[a.key] ?? 3));

  const getPoint = (index: number, value10: number) => {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    const r = (Math.max(0.8, Math.min(10, value10)) / 10) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const pts = axes.map((a, i) => getPoint(i, brakes[a.key] ?? 3));
  const poly = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg viewBox="0 0 256 226" className="w-full max-w-[248px] mx-auto select-none">
      {[3.3, 6.6, 10].map((lvl) => (
        <polygon
          key={lvl}
          points={axes.map((_, i) => {
            const p = getPoint(i, lvl);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(' ')}
          fill={lvl === 10 ? 'rgba(255,244,248,0.85)' : 'none'}
          stroke="#E5BACB"
          strokeWidth={lvl === 10 ? 1.2 : 0.75}
        />
      ))}
      {axes.map((a, i) => {
        const outer = getPoint(i, 10);
        const lbl = getPoint(i, 12.8);
        const sc = brakes[a.key] ?? 3;
        return (
          <g key={a.key}>
            <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="#EBCAD6" strokeWidth="0.8" />
            <text x={lbl.x} y={lbl.y - 4} textAnchor="middle" fill="#360D21" fontSize="9.5" fontWeight="800">
              {a.shortLabel}
            </text>
            <text x={lbl.x} y={lbl.y + 7} textAnchor="middle" fill={sc === maxScore ? '#C2185B' : '#6E4457'} fontSize="8.8" fontWeight="800">
              {toArabicDigits(sc)}/١٠
            </text>
          </g>
        );
      })}
      <polygon points={poly} fill="rgba(194,24,91,0.22)" stroke="#A61C52" strokeWidth="2" />
      {pts.map((p, i) => (
        <circle key={axes[i].key} cx={p.x} cy={p.y} r="3.8" fill="#C2185B" stroke="#FFF" strokeWidth="1.3" />
      ))}
    </svg>
  );
}

/** Refined Editorial SVG Body Tension Map */
export function InteractiveBodyMap({
  selected,
  onToggle,
  compact = false,
  readOnly = false,
}: {
  selected: readonly BodyZoneKey[];
  onToggle?: (key: BodyZoneKey) => void;
  compact?: boolean;
  readOnly?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5 w-full">
      <svg
        viewBox="0 0 180 250"
        className={compact ? 'w-[116px] h-auto select-none' : 'w-[160px] h-auto select-none'}
        role="img"
        aria-label="خريطة الشد الجسدي"
      >
        <defs>
          <linearGradient id="cdBodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF0F5" />
            <stop offset="100%" stopColor="#F9D8E5" />
          </linearGradient>
        </defs>
        <line x1="90" y1="12" x2="90" y2="240" stroke="#E8C5D2" strokeWidth="0.7" strokeDasharray="3 4" />
        <ellipse cx="90" cy="31" rx="16" ry="19" fill="url(#cdBodyGrad)" stroke="#C98FA5" strokeWidth="1.4" />
        <path d="M81 49 L81 60 L99 60 L99 49" fill="url(#cdBodyGrad)" stroke="#C98FA5" strokeWidth="1.3" />
        <path
          d="M81 59 C65 60 51 67 48 80 L43 122 C42 127 48 128 51 122 L57 90 C60 101 64 115 62 132 C59 148 48 160 49 180 C50 198 59 216 65 238 L79 238 L85 196 C87 192 93 192 95 196 L101 238 L115 238 C121 216 130 198 131 180 C132 160 121 148 118 132 C116 115 120 101 123 90 L129 122 C132 128 138 127 137 122 L132 80 C129 67 115 60 99 59 Z"
          fill="url(#cdBodyGrad)"
          stroke="#C98FA5"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {BODY_TENSION_ZONES.map((z) => {
          const active = selected.includes(z.key);
          return (
            <g
              key={z.key}
              onClick={() => !readOnly && onToggle?.(z.key)}
              className={readOnly ? '' : 'cursor-pointer'}
            >
              <circle cx={z.cx} cy={z.cy} r={z.r + 8} fill="transparent" />
              {active && (
                <circle cx={z.cx} cy={z.cy} r={z.r + 5} fill="rgba(194,24,91,0.18)" className="animate-pulse" />
              )}
              <circle
                cx={z.cx}
                cy={z.cy}
                r={Math.max(8, z.r - 4.5)}
                fill={active ? '#C2185B' : '#FFFFFF'}
                stroke={active ? '#8E184B' : '#C2859D'}
                strokeWidth={active ? 2 : 1.4}
              />
            </g>
          );
        })}
      </svg>

      {onToggle && !readOnly && (
        <div className={compact ? 'grid grid-cols-2 gap-1 w-full' : 'grid grid-cols-2 gap-1.5 w-full'}>
          {BODY_TENSION_ZONES.map((z) => {
            const active = selected.includes(z.key);
            return (
              <button
                key={z.key}
                type="button"
                onClick={() => onToggle(z.key)}
                className={`${
                  compact ? 'min-h-[32px] px-1.5 text-[10px]' : 'min-h-[42px] px-2.5 text-[11.5px]'
                } ad-cut-tile border text-right font-extrabold transition-all cursor-pointer flex items-center justify-between gap-1 ${
                  active ? 'bg-[#8E184B] text-white border-[#8E184B]' : 'bg-white border-[#EBCAD6] text-[#360D21]'
                }`}
              >
                <span className="truncate">{compact ? z.shortLabel : z.label}</span>
                {active && <Check className="w-3 h-3 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}

      {readOnly && compact && selected.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1">
          {selected.map((zk) => {
            const def = BODY_TENSION_ZONES.find((z) => z.key === zk);
            return def ? (
              <span key={zk} className="px-1.5 py-0.5 rounded bg-[#FFF0F5] border border-[#E2B0C3] text-[9.5px] font-extrabold text-[#8E184B]">
                {def.shortLabel}
              </span>
            ) : null;
          })}
        </div>
      )}
    </div>
  );
}

/** Physical Drag-to-Sort Voice Separator Card (Step 5.1: صوتي أنا vs صوت غيري) */
export function VoiceSwipeCard({
  item,
  bucket,
  onSort,
}: {
  item: VoicePhraseItem;
  bucket?: VoiceBucket;
  onSort: (id: string, bucket: VoiceBucket) => void;
}) {
  const [dragX, setDragX] = useState(0);
  const startXRef = useRef<number | null>(null);

  if (bucket === 'others_dismissed') {
    return (
      <div className="ad-cut-tile bg-[#F8F1F4] border border-dashed border-[#CCA7B6] px-3.5 py-2.5 flex items-center justify-between gap-2 opacity-65">
        <span className="text-[11.5px] font-bold text-[#6E4457] line-through truncate">
          «{item.text}»
        </span>
        <span className="text-[10px] font-extrabold text-[#8E184B] shrink-0">أُزيح (صوت غيري)</span>
      </div>
    );
  }

  if (bucket === 'mine') {
    return (
      <div className="ad-cut-tile bg-[#EEF9F2] border border-[#8FC9A7] px-3.5 py-2.5 flex items-center justify-between gap-2">
        <span className="text-[12px] font-extrabold text-[#174A2E] truncate">«{item.text}»</span>
        <span className="text-[10px] font-extrabold text-[#174A2E] shrink-0 inline-flex items-center gap-0.5">
          <Sparkles className="w-3 h-3" /> صوتي أنا
        </span>
      </div>
    );
  }

  return (
    <div
      onPointerDown={(e) => {
        startXRef.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (startXRef.current === null) return;
        setDragX(e.clientX - startXRef.current);
      }}
      onPointerUp={() => {
        if (startXRef.current === null) return;
        if (dragX > 70) {
          onSort(item.id, 'mine');
        } else if (dragX < -70) {
          onSort(item.id, 'others_dismissed');
        }
        startXRef.current = null;
        setDragX(0);
      }}
      onPointerCancel={() => {
        startXRef.current = null;
        setDragX(0);
      }}
      className="ad-cut-tile bg-white border-2 border-[#E2B0C3] p-4 flex flex-col gap-3 shadow-[0_12px_26px_-18px_rgba(142,24,75,0.45)] touch-pan-y cursor-grab active:cursor-grabbing transition-transform duration-100"
      style={{
        transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`,
        borderColor: dragX > 35 ? '#2E7D52' : dragX < -35 ? '#C2185B' : '#E2B0C3',
      }}
    >
      <div className="flex items-center justify-between text-[10.5px] font-extrabold text-[#8E184B]">
        <span>{item.source}</span>
        <span className="text-[#6E4457] inline-flex items-center gap-1">
          <Wind className="w-3 h-3" /> اسحبي يمين أو يسار
        </span>
      </div>
      <p className="font-display-ar text-[16px] font-extrabold text-[#360D21] leading-relaxed">
        «{item.text}»
      </p>
      <div className="grid grid-cols-2 gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => onSort(item.id, 'mine')}
          className="min-h-[38px] rounded-[8px] border border-[#8FC9A7] bg-[#EEF9F2] text-[#174A2E] text-[11.5px] font-extrabold cursor-pointer"
        >
          يمين · صوتي أنا
        </button>
        <button
          type="button"
          onClick={() => onSort(item.id, 'others_dismissed')}
          className="min-h-[38px] rounded-[8px] border border-[#C2185B] bg-[#FFF0F5] text-[#C2185B] text-[11.5px] font-extrabold cursor-pointer"
        >
          يسار · أزيحه (صوت غيري)
        </button>
      </div>
    </div>
  );
}

/** Independent 4-State Separation Bars (Curiosity ≠ Fantasy ≠ Desire ≠ Readiness) */
export function QuadStateBars({
  items,
}: {
  items: readonly { key: string; label: string; sub: string; score: number | null }[];
}) {
  const barPalette: Record<string, string> = {
    curiosity: 'bg-[#C2185B]',
    fantasy: 'bg-[#9C1B56]',
    desire: 'bg-[#7A1848]',
    readiness: 'bg-[#4E1635]',
  };

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {items.map((item) => {
        const pct = item.score !== null ? Math.max(8, Math.min(100, item.score * 10)) : 0;
        return (
          <div key={item.key} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-2 text-[11.5px]">
              <div className="min-w-0">
                <span className="font-extrabold text-[#360D21]">{item.label}</span>
                <span className="text-[10px] font-bold text-[#6E4457] mr-1.5 hidden sm:inline">
                  {item.sub}
                </span>
              </div>
              <span className="font-display-ar text-[14px] font-extrabold text-[#8E184B] shrink-0 tabular-nums-ar">
                {item.score !== null ? `${toArabicDigits(item.score)} / ١٠` : 'لم يُحسم'}
              </span>
            </div>
            <div className="h-2.5 w-full bg-[#F6E4EC] rounded-[4px] overflow-hidden">
              {item.score !== null ? (
                <div
                  className={`h-full transition-all duration-500 ${barPalette[item.key] ?? 'bg-[#C2185B]'}`}
                  style={{ width: `${pct}%` }}
                />
              ) : (
                <div className="h-full w-full border border-dashed border-[#D6ADC0] bg-[#FFFBFD]" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Editorial 4-Axis SVG Compass with dynamic confidence aura for the 4 independent states */
export function QuadStateCompassSvg({
  items,
}: {
  items: readonly { key: string; label: string; score: number | null }[];
}) {
  const cx = 110;
  const cy = 96;
  const maxR = 60;
  const ordered = [
    items.find((i) => i.key === 'curiosity') ?? { key: 'curiosity', label: 'الفضول', score: null },
    items.find((i) => i.key === 'fantasy') ?? { key: 'fantasy', label: 'الخيال', score: null },
    items.find((i) => i.key === 'desire') ?? { key: 'desire', label: 'الرغبة', score: null },
    items.find((i) => i.key === 'readiness') ?? { key: 'readiness', label: 'الاستعداد', score: null },
  ];
  const answeredCount = ordered.filter((i) => i.score !== null).length;
  const confidenceRatio = answeredCount / 4;
  // Top, Right, Bottom, Left angles
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

  const pointAt = (idx: number, ratio: number) => {
    const a = angles[idx];
    return {
      x: cx + Math.cos(a) * maxR * ratio,
      y: cy + Math.sin(a) * maxR * ratio,
    };
  };

  const polygonPoints = ordered
    .map((item, idx) => {
      const r = item.score !== null ? Math.max(0.12, item.score / 10) : 0.08;
      const pt = pointAt(idx, r);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const ringPolygons = [0.33, 0.66, 1].map((r) =>
    angles
      .map((_, idx) => {
        const pt = pointAt(idx, r);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ')
  );

  const labelPos = [
    { x: cx, y: cy - maxR - 14, anchor: 'middle' as const },
    { x: cx + maxR + 10, y: cy + 4, anchor: 'start' as const },
    { x: cx, y: cy + maxR + 18, anchor: 'middle' as const },
    { x: cx - maxR - 10, y: cy + 4, anchor: 'end' as const },
  ];

  return (
    <div className="flex flex-col items-center gap-1.5 py-1">
      <svg
        viewBox="0 0 220 192"
        className="w-full max-w-[230px] h-auto overflow-visible"
        role="img"
        aria-label={`بوصلة الحالات الأربع — مكتمل ${toArabicDigits(answeredCount)} من ٤`}
      >
        {/* Concentric diamond rings */}
        {ringPolygons.map((pts, i) => (
          <polygon
            key={i}
            points={pts}
            fill="none"
            stroke="var(--proto-border, #E5BCCB)"
            strokeWidth={i === 2 ? 1.2 : 0.8}
            strokeDasharray={i === 2 ? undefined : '2.5 2.5'}
            opacity={0.85}
          />
        ))}

        {/* Axis spokes (dashed when unanswered) */}
        {ordered.map((item, idx) => {
          const end = pointAt(idx, 1);
          return (
            <line
              key={item.key}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="var(--proto-border, #DFAAC0)"
              strokeWidth={1}
              strokeDasharray={item.score === null ? '3 3' : undefined}
              opacity={item.score === null ? 0.55 : 0.9}
            />
          );
        })}

        {/* Dynamic confidence aura polygon */}
        {answeredCount > 0 && (
          <polygon
            points={polygonPoints}
            fill="var(--proto-accent, #C2185B)"
            fillOpacity={0.1 + confidenceRatio * 0.18}
            stroke="var(--proto-accent, #C2185B)"
            strokeWidth={1.8}
            strokeDasharray={answeredCount < 4 ? '4 3' : undefined}
            strokeLinejoin="round"
          />
        )}

        {/* Data points */}
        {ordered.map((item, idx) => {
          if (item.score === null) return null;
          const pt = pointAt(idx, Math.max(0.12, item.score / 10));
          return (
            <circle
              key={item.key}
              cx={pt.x}
              cy={pt.y}
              r={4}
              fill="var(--proto-accent, #C2185B)"
              stroke="var(--proto-surface, #FFFFFF)"
              strokeWidth={1.8}
            />
          );
        })}

        {/* Axis Arabic labels */}
        {ordered.map((item, idx) => {
          const pos = labelPos[idx];
          return (
            <text
              key={item.key}
              x={pos.x}
              y={pos.y}
              textAnchor={pos.anchor}
              fontSize="10.5"
              fontWeight="800"
              fill={
                item.score === null
                  ? 'var(--proto-ink-subtle, #6E4457)'
                  : 'var(--proto-ink, #360D21)'
              }
            >
              {item.label}
              {item.score !== null ? ` (${toArabicDigits(item.score)})` : ''}
            </text>
          );
        })}
      </svg>
      <span className="text-[10px] font-bold text-[#6E4457] tabular-nums-ar">
        {answeredCount === 4
          ? 'هالة ثقة مكتملة (٤ من ٤ حالات)'
          : `هالة أولية: ${toArabicDigits(answeredCount)} من ٤ حالات محسومة`}
      </span>
    </div>
  );
}

/** Continuous SVG Breathing & Pelvic Release Wave (3s hold -> 6s long exhale) */
export function PelvicBreathWaveSvg({
  mode,
  progress,
}: {
  mode: 'idle' | 'tensing' | 'releasing';
  progress: number; // 0..100
}) {
  const clamped = Math.max(0, Math.min(100, progress));
  // orbProgress rises 0->100 during tensing (12..88) and counts down 100->0 during releasing (88..228)
  const releaseElapsed = (100 - clamped) / 100;
  const cursorX =
    mode === 'idle'
      ? 12
      : mode === 'tensing'
        ? 12 + (clamped / 100) * 76
        : 88 + releaseElapsed * 140;

  // Approximate Y on the curve for smooth marker glide
  const cursorY =
    mode === 'idle'
      ? 48
      : mode === 'tensing'
        ? 48 - Math.sin((clamped / 100) * (Math.PI / 2)) * 34
        : 14 + (1 - Math.cos(releaseElapsed * (Math.PI / 2))) * 34;

  return (
    <div className="w-full max-w-[260px] flex flex-col items-center gap-1">
      <svg
        viewBox="0 0 240 62"
        className="w-full h-auto"
        role="img"
        aria-label="منحنى الإرخاء والتنفّس: ٣ ثوانٍ شد خفيف ثم ٦ ثوانٍ زفير وإرخاء"
      >
        <defs>
          <linearGradient id="pelvicWaveGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--proto-accent, #C2185B)" stopOpacity="0.85" />
            <stop offset="35%" stopColor="var(--proto-accent, #C2185B)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#174A2E" stopOpacity="0.75" />
          </linearGradient>
        </defs>
        {/* Baseline */}
        <line
          x1="12"
          y1="48"
          x2="228"
          y2="48"
          stroke="var(--proto-border, #E5BCCB)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        {/* 3s Rise / 6s Gentle Release Curve */}
        <path
          d="M 12 48 C 36 48, 52 14, 88 14 C 138 14, 174 48, 228 48"
          fill="none"
          stroke="url(#pelvicWaveGrad)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Phase divider */}
        <line
          x1="88"
          y1="10"
          x2="88"
          y2="52"
          stroke="var(--proto-border, #DFAAC0)"
          strokeWidth="1"
          opacity="0.7"
        />
        {/* Live gliding marker */}
        <circle
          cx={cursorX}
          cy={cursorY}
          r={mode === 'idle' ? 3.5 : 5}
          fill={mode === 'releasing' ? '#174A2E' : 'var(--proto-accent, #C2185B)'}
          stroke="var(--proto-surface, #FFFFFF)"
          strokeWidth="2"
        />
        <text x="50" y="59" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--proto-ink-subtle, #6E4457)">
          ٣ث شدّ لطيف
        </text>
        <text x="158" y="59" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--proto-ink-subtle, #6E4457)">
          ٦ث زفير وإرخاء طويل
        </text>
      </svg>
    </div>
  );
}

