import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Info, Lock } from 'lucide-react';
import { ArtworkFrame } from '../ArtworkFrame';
import { RoseStarOrnament } from '../RoseFiligree';
import type { IssueReflectionCheck } from '../../data/magazineEditorialMeta';

/**
 * Safely converts inline **bold** and *italic* editorial emphasis into React nodes
 * without raw HTML injection so markdown asterisks never leak into the UI.
 */
export function renderInlineEditorialMarks(text: string): React.ReactNode {
  if (!text.includes('*')) return text;

  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {tokens.map((token, idx) => {
          if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
            return (
              <strong
                key={idx}
                className="font-extrabold ad-contrast-ink-primary"
              >
                {token.slice(2, -2)}
              </strong>
            );
          }
          if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
            return (
              <em key={idx} className="not-italic font-extrabold ad-contrast-ink-warm underline decoration-[#D8A5B8]/80 underline-offset-4">
                {token.slice(1, -1)}
              </em>
            );
          }
          return token;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

export function RichEditorialText({
  text,
  className,
  dropCapFirst = false,
}: {
  text: string;
  className: string;
  dropCapFirst?: boolean;
}) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length <= 1) {
    return (
      <p className={`ad-reader-prose ${className} ${dropCapFirst ? 'ad-mag-dropcap' : ''}`}>
        {renderInlineEditorialMarks(text)}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {paragraphs.map((para, idx) => (
        <p
          key={idx}
          className={`ad-reader-prose ${className} ${dropCapFirst && idx === 0 ? 'ad-mag-dropcap' : ''}`}
        >
          {renderInlineEditorialMarks(para)}
        </p>
      ))}
    </div>
  );
}

/**
 * Unboxed print-editorial section kicker with hairline separator (zero pill clutter).
 */
export function EditorialCardKicker({
  tag,
  lensLabel,
  accentHex,
  meta,
}: {
  tag?: string;
  lensLabel?: string;
  accentHex: string;
  meta?: React.ReactNode;
}) {
  if (!tag && !lensLabel && !meta) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1 pb-2 border-b border-[#D8B4C0]/55">
      <div className="min-w-0 flex flex-wrap items-center gap-1.5">
        <RoseStarOrnament
          color={accentHex}
          className="w-3 h-3 shrink-0"
        />
        {tag && (
          <span className="text-[11px] font-extrabold tracking-wide ad-contrast-ink-warm truncate">
            {tag}
          </span>
        )}
        {lensLabel && (
          <>
            {tag && (
              <span aria-hidden="true" className="text-[10px] ad-contrast-ink-secondary opacity-55">
                ·
              </span>
            )}
            <span className="text-[10.5px] font-semibold ad-contrast-ink-secondary">
              {lensLabel}
            </span>
          </>
        )}
      </div>
      {meta && (
        <div className="shrink-0 text-[11px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
          {meta}
        </div>
      )}
    </div>
  );
}

/**
 * Subtle unboxed privacy cue clarifying what stays local vs manually shared.
 */
export function EditorialPrivacyLine({ text }: { text: string }) {
  return (
    <p className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold ad-contrast-ink-secondary leading-snug">
      <Lock className="w-3 h-3 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
      <span>{text}</span>
    </p>
  );
}

/**
 * Compact interactive self-reflection & myth-check widget anchored inside the Discovery card.
 */
export function EditorialReflectionCheckCard({
  check,
  role,
  onSelect,
}: {
  check: IssueReflectionCheck;
  role: 'wife' | 'husband' | null | undefined;
  onSelect?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isHusband = role === 'husband';
  const selectedOption = check.options.find((opt) => opt.id === selectedId) ?? null;

  return (
    <div
      data-no-deck-swipe="true"
      className="flex flex-col gap-2.5 pt-2.5 border-t border-[#D8B4C0]/55"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>وقفة فهم وتأمّل · اختياري</span>
        </span>
        {selectedOption && (
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="text-[10.5px] font-bold ad-contrast-ink-warm underline underline-offset-2 cursor-pointer"
          >
            إعادة الاختيار
          </button>
        )}
      </div>

      <p className="font-display-ar text-[13.5px] font-bold ad-contrast-ink-primary leading-relaxed [text-wrap:pretty]">
        {isHusband ? check.promptHusband : check.promptWife}
      </p>

      <div className="flex flex-col gap-1.5" role="group" aria-label="اختيارات وقفة الفهم">
        {check.options.map((opt) => {
          const isChosen = opt.id === selectedId;
          const isGrounded = opt.verdict === 'grounded';
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={isChosen}
              onClick={() => {
                onSelect?.();
                setSelectedId(opt.id);
              }}
              className={`min-h-[44px] px-3 py-2 ad-cut-tile border text-right text-[12px] font-semibold leading-snug cursor-pointer transition-colors flex items-center justify-between gap-2 ad-contrast-ink-primary ${
                isChosen
                  ? isGrounded
                    ? 'ad-surface-blush border-[#C2185B]'
                    : 'ad-surface-blush-soft border-[#B86A89]'
                  : 'ad-surface-porcelain-soft border-[#D8B4C0]/65 hover:border-[#D6286C]/70'
              }`}
            >
              <span className="[text-wrap:pretty]">{opt.text}</span>
              {isChosen &&
                (isGrounded ? (
                  <CheckCircle2 className="w-4 h-4 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
                ) : (
                  <Info className="w-4 h-4 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
                ))}
            </button>
          );
        })}
      </div>

      {selectedOption && (
        <div
          role="status"
          aria-live="polite"
          className="ad-mag-cue-band px-3 py-2.5 ad-cut-tile flex flex-col gap-1 text-right"
        >
          <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
            {selectedOption.verdictLabel}
          </span>
          <p className="text-[11.5px] font-bold ad-contrast-ink-body leading-[1.8] [text-wrap:pretty]">
            {isHusband ? selectedOption.feedbackHusband : selectedOption.feedbackWife}
          </p>
        </div>
      )}
    </div>
  );
}

export function EditorialScenePlate({
  src,
  alt,
  caption,
  accentHex,
}: {
  src: string;
  alt: string;
  caption?: string;
  accentHex: string;
}) {
  return (
    <figure className="relative w-full h-[144px] sm:h-[172px] overflow-hidden ad-cut-tile border border-[#F1AFC8]/85 bg-[#FCEEF3] shadow-[0_10px_24px_rgba(148,22,74,0.11)]">
      <ArtworkFrame
        src={src}
        alt={alt}
        accentHex={accentHex}
        variant="full"
        loading="lazy"
        className="w-full h-full object-cover object-center"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[5px] z-10 ad-ornate-card-ring"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] ad-mag-card-fade"
      />
      {caption && (
        <figcaption className="absolute z-10 bottom-2.5 inset-x-3.5 text-right text-[11.5px] sm:text-[12px] font-bold ad-contrast-ink-primary line-clamp-2 leading-snug [text-wrap:pretty]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
