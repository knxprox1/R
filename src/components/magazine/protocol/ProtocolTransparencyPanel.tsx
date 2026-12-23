import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import type {
  DimensionCompletenessItem,
  ResultExplanationItem,
} from '../../../data/magazineLiveProtocols';
import { toArabicDigits } from '../../../game/engine';

interface ProtocolTransparencyPanelProps {
  overallCompletenessPct: number;
  dimensions: readonly DimensionCompletenessItem[];
  explanations: readonly ResultExplanationItem[];
  defaultOpen?: boolean;
}

const CONFIDENCE_LABELS: Readonly<
  Record<DimensionCompletenessItem['confidence'], { text: string; bar: string; badge: string }>
> = {
  high: {
    text: 'مكتمل',
    bar: 'bg-[#8E184B]',
    badge: 'text-[#174A2E] bg-[#ECFDF5] border-[#A7F3D0]',
  },
  partial: {
    text: 'جزئي',
    bar: 'bg-[#C2185B]/75',
    badge: 'text-[#8E184B] bg-[#FFF0F5] border-[#E5BCCB]',
  },
  low: {
    text: 'غير مكتمل',
    bar: 'bg-[#DFAAC0]',
    badge: 'text-[#6E4457] bg-[#F9F0F4] border-[#E3C6D1]',
  },
};

export function ProtocolTransparencyPanel({
  overallCompletenessPct,
  dimensions,
  explanations,
  defaultOpen = false,
}: ProtocolTransparencyPanelProps) {
  const [whyOpen, setWhyOpen] = useState<boolean>(defaultOpen);
  const lowCount = dimensions.filter((d) => d.confidence === 'low').length;

  return (
    <div className="ad-cut-tile bg-white border border-[#E8C5D2] p-3.5 space-y-3">
      {/* Completeness header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[#8E184B] shrink-0" />
          <span className="text-[12px] font-extrabold text-[#360D21]">
            اكتمال وموثوقية المدخلات
          </span>
        </div>
        <span className="text-[11.5px] font-extrabold text-[#8E184B] tabular-nums">
          {toArabicDigits(overallCompletenessPct)}٪
        </span>
      </div>

      {/* Per-dimension completeness meters */}
      <div className="grid grid-cols-2 gap-2">
        {dimensions.map((item) => {
          const meta = CONFIDENCE_LABELS[item.confidence];
          return (
            <div
              key={item.key}
              className="bg-[#FFF8FB] border border-[#F0D7E1] px-2.5 py-2 space-y-1"
            >
              <div className="flex items-center justify-between gap-1 text-[10.5px]">
                <span className="font-extrabold text-[#360D21] truncate">{item.label}</span>
                <span className={`px-1.5 py-0.5 text-[9.5px] font-bold border ${meta.badge}`}>
                  {meta.text}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[#F3DCE6] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${meta.bar}`}
                  style={{ width: `${item.pct}%` }}
                />
              </div>
              <span className="block text-[10px] font-bold text-[#6E4457] tabular-nums">
                مبني على {toArabicDigits(item.answered)} من {toArabicDigits(item.total)} مدخل
              </span>
            </div>
          );
        })}
      </div>

      {lowCount > 0 && (
        <p className="text-[10.5px] font-bold text-[#6E4457] leading-relaxed">
          ملاحظة دقة: {toArabicDigits(lowCount)} أبعاد ما زالت منخفضة الاكتمال، لذا تُعامل مؤشراتها كصورة أولية وليست خلاصة نهائية.
        </p>
      )}

      {/* Expandable "Why did this result appear?" */}
      <div className="pt-2 border-t border-[#F2DCE6]">
        <button
          type="button"
          onClick={() => setWhyOpen((v) => !v)}
          aria-expanded={whyOpen}
          className="w-full flex items-center justify-between gap-2 text-[12px] font-extrabold text-[#8E184B] py-1 cursor-pointer"
        >
          <span>لماذا ظهرت لي هذه النتائج؟</span>
          {whyOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {whyOpen && (
          <div className="mt-2 space-y-2">
            {explanations.map((exp) => (
              <div
                key={exp.id}
                className="bg-[#FFF8FB] border border-[#E8C5D2] px-3 py-2.5 space-y-1"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <span className="text-[11px] font-extrabold text-[#8E184B]">{exp.title}</span>
                  <span className="text-[11px] font-extrabold text-[#360D21]">
                    {exp.conclusion}
                  </span>
                </div>
                <ul className="space-y-0.5 text-[10.5px] font-bold text-[#5E364A] leading-relaxed list-disc pr-4">
                  {exp.basis.map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
