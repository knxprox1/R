import React, { useState } from 'react';
import type { SavedProtocolRecord } from '../../../data/magazineLiveProtocols';
import { toArabicDigits } from '../../../game/engine';

type SeriesKey = 'curiosity' | 'desire' | 'readiness' | 'tensionAfter';

const SERIES_META: readonly {
  key: SeriesKey;
  label: string;
  color: string;
  dash?: string;
}[] = [
  { key: 'curiosity', label: 'الفضول', color: '#C2185B' },
  { key: 'desire', label: 'الرغبة', color: '#8E184B' },
  { key: 'readiness', label: 'الاستعداد', color: '#174A2E' },
  { key: 'tensionAfter', label: 'الشدّ بعد', color: '#6E4457', dash: '3.5 2.5' },
];

function formatShortArDate(ts: number): string {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '—';
  return `${toArabicDigits(d.getDate())}/${toArabicDigits(d.getMonth() + 1)}`;
}

interface ProtocolHistoryTimelineProps {
  history: readonly SavedProtocolRecord[];
}

export function ProtocolHistoryTimeline({ history }: ProtocolHistoryTimelineProps) {
  const [activeKeys, setActiveKeys] = useState<Record<SeriesKey, boolean>>({
    curiosity: true,
    desire: true,
    readiness: true,
    tensionAfter: true,
  });

  // Oldest -> newest, max 8 checkpoints for readable labels
  const points = [...history].slice(0, 8).reverse();
  if (points.length < 2) return null;

  const width = 300;
  const height = 118;
  const padL = 22;
  const padR = 14;
  const padT = 12;
  const padB = 22;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const xAt = (idx: number) =>
    points.length === 1 ? padL + innerW / 2 : padL + (idx / (points.length - 1)) * innerW;
  const yAt = (val: number) => padT + innerH - (Math.max(0, Math.min(10, val)) / 10) * innerH;

  const toggleSeries = (key: SeriesKey) => {
    setActiveKeys((prev) => {
      const enabledCount = Object.values(prev).filter(Boolean).length;
      if (prev[key] && enabledCount <= 1) return prev;
      return { ...prev, [key]: !prev[key] };
    });
  };

  return (
    <div className="pt-2.5 border-t border-[#EED3DF] flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[11.5px] font-extrabold text-[#360D21]">
          الخط الزمني ({toArabicDigits(points.length)} جلسات)
        </span>
        <span className="text-[10px] font-bold text-[#6E4457]">
          الثبات نتيجة صالحة مثل التغيّر تماماً
        </span>
      </div>

      {/* Series toggle chips */}
      <div className="flex flex-wrap gap-1.5 proto-no-print">
        {SERIES_META.map((s) => {
          const on = activeKeys[s.key];
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggleSeries(s.key)}
              aria-pressed={on}
              className={`min-h-[26px] px-2 text-[10px] font-extrabold border inline-flex items-center gap-1.5 cursor-pointer transition-opacity ${
                on
                  ? 'bg-[#FFF8FB] border-[#DFAAC0] text-[#360D21] opacity-100'
                  : 'bg-white border-[#EED3DF] text-[#6E4457] opacity-50'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-2.5 h-1 inline-block"
                style={{ backgroundColor: s.color }}
              />
              {s.label}
            </button>
          );
        })}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto bg-[#FFF8FB] border border-[#F0D7E1] p-1"
        role="img"
        aria-label={`مخطط تطوّر المؤشرات عبر ${toArabicDigits(points.length)} جلسات`}
      >
        {/* Horizontal reference grid (0, 5, 10) */}
        {[0, 5, 10].map((v) => {
          const y = yAt(v);
          return (
            <g key={v}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="var(--proto-border-soft, #EED3DF)"
                strokeWidth="0.8"
                strokeDasharray={v === 0 ? undefined : '2.5 2.5'}
              />
              <text
                x={padL - 5}
                y={y + 3}
                textAnchor="end"
                fontSize="8"
                fontWeight="700"
                fill="var(--proto-ink-subtle, #6E4457)"
              >
                {toArabicDigits(v)}
              </text>
            </g>
          );
        })}

        {/* Series polylines (breaks cleanly across null values) */}
        {SERIES_META.filter((s) => activeKeys[s.key]).map((series) => {
          const segments: { x: number; y: number }[][] = [];
          let current: { x: number; y: number }[] = [];

          points.forEach((rec, idx) => {
            const rawVal = rec[series.key];
            if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
              current.push({ x: xAt(idx), y: yAt(rawVal) });
            } else if (current.length > 0) {
              segments.push(current);
              current = [];
            }
          });
          if (current.length > 0) segments.push(current);

          return (
            <g key={series.key}>
              {segments.map((seg, sIdx) =>
                seg.length >= 2 ? (
                  <polyline
                    key={sIdx}
                    fill="none"
                    stroke={series.color}
                    strokeWidth="2"
                    strokeDasharray={series.dash}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={seg.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
                  />
                ) : null
              )}
              {segments.flatMap((seg, sIdx) =>
                seg.map((p, pIdx) => (
                  <circle
                    key={`${sIdx}-${pIdx}`}
                    cx={p.x}
                    cy={p.y}
                    r={2.8}
                    fill={series.color}
                    stroke="var(--proto-surface, #FFFFFF)"
                    strokeWidth="1.2"
                  />
                ))
              )}
            </g>
          );
        })}

        {/* X-axis short Arabic date ticks */}
        {points.map((rec, idx) => (
          <text
            key={rec.id}
            x={xAt(idx)}
            y={height - 6}
            textAnchor="middle"
            fontSize="7.8"
            fontWeight="700"
            fill="var(--proto-ink-subtle, #6E4457)"
          >
            {formatShortArDate(rec.completedAt)}
          </text>
        ))}
      </svg>
    </div>
  );
}
