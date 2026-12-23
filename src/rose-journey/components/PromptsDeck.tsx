import React, { useMemo, useState } from 'react';
import { Bookmark, Copy, Shuffle } from 'lucide-react';
import { JOURNEY_ARTWORK } from '../data/assets';
import { EXPRESSIVE_PROMPTS, PROMPT_CATEGORY_LABELS } from '../data/frameworks';
import { copyTextSafely, toArabicDigits } from '../arabicUtils';
import type { PromptCategoryId } from '../types';

interface PromptsDeckProps {
  savedPromptIds: readonly string[];
  onToggleSavePrompt: (promptId: string) => void;
  onNotify: (message: string) => void;
}

export function PromptsDeck({
  savedPromptIds,
  onToggleSavePrompt,
  onNotify,
}: PromptsDeckProps) {
  const [promptCat, setPromptCat] = useState<PromptCategoryId | 'all'>('all');
  const [promptOffset, setPromptOffset] = useState(0);

  const filteredPrompts = useMemo(() => {
    if (promptCat === 'all') return EXPRESSIVE_PROMPTS;
    return EXPRESSIVE_PROMPTS.filter((p) => p.category === promptCat);
  }, [promptCat]);

  const currentPrompt = filteredPrompts[promptOffset % Math.max(1, filteredPrompts.length)];
  const isPromptSaved = currentPrompt ? savedPromptIds.includes(currentPrompt.id) : false;
  const journalArt = JOURNEY_ARTWORK.floralJournal;

  if (!currentPrompt) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex flex-wrap justify-center gap-2">
        {(['all', 'daytime', 'opening', 'closeness', 'afterglow'] as const).map((cat) => {
          const active = promptCat === cat;
          const label =
            cat === 'all'
              ? `الكل (${toArabicDigits(EXPRESSIVE_PROMPTS.length)})`
              : PROMPT_CATEGORY_LABELS[cat];
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setPromptCat(cat);
                setPromptOffset(0);
              }}
              className="min-h-[42px] px-4 rounded-full border text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--rj-accent)' : 'var(--rj-surface-elevated)',
                borderColor: active ? 'var(--rj-accent)' : 'var(--rj-border)',
                color: active ? 'var(--rj-accent-contrast)' : 'var(--rj-ink)',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      <article
        className="rj-cut-card border overflow-hidden text-center"
        style={{
          backgroundColor: 'var(--rj-surface-elevated)',
          borderColor: 'var(--rj-border-strong)',
          boxShadow: 'var(--rj-shadow)',
        }}
      >
        <div className="relative h-32 sm:h-40">
          <img
            src={journalArt.src}
            alt={journalArt.alt}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(54,13,33,0.16) 0%, rgba(34,8,21,0.72) 100%)',
            }}
          />
          <p className="absolute inset-x-0 bottom-3 px-4 text-xs font-bold rj-tabular text-[#fff8fa]">
            {PROMPT_CATEGORY_LABELS[currentPrompt.category]} · {currentPrompt.toneNote} ·{' '}
            {toArabicDigits((promptOffset % filteredPrompts.length) + 1)} /{' '}
            {toArabicDigits(filteredPrompts.length)}
          </p>
        </div>

        <div className="p-6 sm:p-10 space-y-6">
          <p className="font-display-ar text-2xl sm:text-3xl leading-relaxed rj-balance">
            «{currentPrompt.text}»
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setPromptOffset((prev) => prev + 1)}
              className="min-h-[46px] px-5 rounded-full text-sm font-bold flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--rj-accent)',
                color: 'var(--rj-accent-contrast)',
              }}
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
              <span>بطاقة أخرى</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                const ok = await copyTextSafely(currentPrompt.text);
                onNotify(ok ? 'نُسخت العبارة بنجاح.' : 'تعذّر النسخ.');
              }}
              className="min-h-[46px] px-4 rounded-full border text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                borderColor: 'var(--rj-border)',
                backgroundColor: 'var(--rj-surface)',
                color: 'var(--rj-ink)',
              }}
            >
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>نسخ</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSavePrompt(currentPrompt.id)}
              aria-pressed={isPromptSaved}
              className="min-h-[46px] px-4 rounded-full border text-sm font-bold flex items-center gap-1.5 cursor-pointer"
              style={{
                borderColor: isPromptSaved ? 'var(--rj-accent)' : 'var(--rj-border)',
                backgroundColor: isPromptSaved ? 'var(--rj-accent-soft)' : 'var(--rj-surface)',
                color: isPromptSaved ? 'var(--rj-accent-ink)' : 'var(--rj-ink)',
              }}
            >
              <Bookmark className="w-4 h-4" fill={isPromptSaved ? 'currentColor' : 'none'} aria-hidden="true" />
              <span>{isPromptSaved ? 'محفوظة' : 'حفظ'}</span>
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
