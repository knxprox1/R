import React, { useRef } from 'react';
import { BookOpen, Copy, X } from 'lucide-react';
import { copyTextSafely, toArabicDigits } from '../arabicUtils';
import { useModalFocusTrap } from '../useModalFocusTrap';
import type { CuratedDossier, JourneyRole } from '../types';

interface DossierReaderModalProps {
  dossier: CuratedDossier | null;
  role: JourneyRole;
  onClose: () => void;
  onOpenFullMagazine?: () => void;
  onNotify: (message: string) => void;
}

export function DossierReaderModal({
  dossier,
  role,
  onClose,
  onOpenFullMagazine,
  onNotify,
}: DossierReaderModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useModalFocusTrap(dossier !== null, dialogRef, closeBtnRef);

  if (!dossier) return null;

  const isHusband = role === 'husband';
  const featuredWhisper = isHusband ? dossier.partnerGentle : dossier.whisperGentle;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style={{ backgroundColor: 'var(--rj-backdrop)' }}
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rj-reader-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[88dvh] overflow-y-auto rounded-[28px] border p-5 sm:p-8 space-y-5 rj-enter"
        style={{
          backgroundColor: 'var(--rj-surface)',
          borderColor: 'var(--rj-border-strong)',
          boxShadow: 'var(--rj-shadow)',
          color: 'var(--rj-ink)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
              {dossier.sourceLabel} · {toArabicDigits(dossier.readingMinutes)} د
            </p>
            <h2 id="rj-reader-title" className="font-display-ar text-2xl font-bold leading-snug mt-1">
              {dossier.title}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق القارئ"
            className="min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center shrink-0 cursor-pointer"
            style={{
              borderColor: 'var(--rj-border)',
              backgroundColor: 'var(--rj-surface-elevated)',
              color: 'var(--rj-ink)',
            }}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--rj-ink-soft)' }}>
          {dossier.summary}
        </p>

        <div className="space-y-4">
          {dossier.sections.map((section) => (
            <section
              key={section.id}
              className="p-4 rounded-2xl border space-y-2"
              style={{
                backgroundColor: 'var(--rj-surface-elevated)',
                borderColor: 'var(--rj-border)',
              }}
            >
              <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
                {section.lensLabel}
              </p>
              <h3 className="font-display-ar text-lg font-bold">{section.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--rj-ink-soft)' }}>
                {section.body}
              </p>
              <p className="text-xs font-medium pt-1" style={{ color: 'var(--rj-ink-muted)' }}>
                إشارة عملية: {section.cue}
              </p>
            </section>
          ))}
        </div>

        <div
          className="p-4 rounded-2xl border space-y-2"
          style={{
            backgroundColor: 'var(--rj-surface-tint)',
            borderColor: 'var(--rj-border)',
          }}
        >
          <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
            {isHusband ? 'رسالة مقترحة يمكنك قولها بلطف' : 'همسة مقترحة من الملف'}
          </p>
          <p className="text-sm leading-relaxed">«{featuredWhisper}»</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={async () => {
                const ok = await copyTextSafely(featuredWhisper);
                onNotify(ok ? 'نُسخت الهمسة بنجاح.' : 'تعذّر النسخ.');
              }}
              className="min-h-[40px] px-3 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              style={{ color: 'var(--rj-accent-ink)' }}
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>نسخ الهمسة</span>
            </button>

            {onOpenFullMagazine && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullMagazine();
                }}
                className="min-h-[40px] px-3.5 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  borderColor: 'var(--rj-border-strong)',
                  backgroundColor: 'var(--rj-surface)',
                  color: 'var(--rj-ink)',
                }}
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>فتح المجلة الكاملة</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
