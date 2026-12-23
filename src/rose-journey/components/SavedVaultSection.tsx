import React, { useState } from 'react';
import { Bookmark, Check, Copy, Pencil, Trash2, X } from 'lucide-react';
import { GUIDED_RITUALS, PROMPT_CATEGORY_LABELS } from '../data/frameworks';
import { copyTextSafely, toArabicDigits } from '../arabicUtils';
import type { ExpressivePrompt, GuidedRitual, NightTicket, RitualReflection } from '../types';

interface SavedVaultSectionProps {
  savedTickets: readonly NightTicket[];
  savedPrompts: readonly ExpressivePrompt[];
  bookmarkedRituals: readonly GuidedRitual[];
  reflections: readonly RitualReflection[];
  onDeleteTicket: (id: string) => void;
  onToggleSavePrompt: (id: string) => void;
  onToggleBookmarkRitual: (id: string) => void;
  onSaveReflection: (ritualId: string, text: string) => void;
  onDeleteReflection: (ritualId: string) => void;
  onResetProgress: () => void;
  onNotify: (message: string) => void;
}

export function SavedVaultSection({
  savedTickets,
  savedPrompts,
  bookmarkedRituals,
  reflections,
  onDeleteTicket,
  onToggleSavePrompt,
  onToggleBookmarkRitual,
  onSaveReflection,
  onDeleteReflection,
  onResetProgress,
  onNotify,
}: SavedVaultSectionProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [editingRitualId, setEditingRitualId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const beginEdit = (item: RitualReflection) => {
    setEditingRitualId(item.ritualId);
    setEditDraft(item.text);
  };

  const commitEdit = (ritualId: string) => {
    const cleaned = editDraft.trim();
    if (!cleaned) {
      onDeleteReflection(ritualId);
    } else {
      onSaveReflection(ritualId, cleaned);
    }
    setEditingRitualId(null);
    setEditDraft('');
  };

  return (
    <div className="space-y-8">
      {/* Saved Night Tickets */}
      <section aria-label="تذاكر الليلة المحفوظة" className="space-y-3">
        <h2 className="font-display-ar text-xl font-bold rj-tabular">
          تذاكر الليلة ({toArabicDigits(savedTickets.length)})
        </h2>
        {savedTickets.length === 0 ? (
          <p className="text-sm py-4" style={{ color: 'var(--rj-ink-muted)' }}>
            لا توجد تذاكر محفوظة بعد. يمكنكِ إنشاء تذكرة هادئة من «الطقس الحيّ» أو «مسارات المساء».
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedTickets.map((ticket) => (
              <article
                key={ticket.id}
                className="rj-cut-tile border p-4 space-y-2.5"
                style={{
                  backgroundColor: 'var(--rj-surface-elevated)',
                  borderColor: 'var(--rj-border)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
                    {ticket.mood} · {ticket.pace}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyTextSafely(ticket.opener);
                        onNotify(ok ? 'نُسخت العبارة الافتتاحية.' : 'تعذّر النسخ.');
                      }}
                      aria-label="نسخ التذكرة"
                      className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: 'var(--rj-ink-soft)' }}
                    >
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTicket(ticket.id)}
                      aria-label="حذف التذكرة"
                      className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center cursor-pointer"
                      style={{ color: 'var(--rj-signal-red-ink)' }}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="text-sm leading-relaxed font-medium">«{ticket.opener}»</p>
                <p className="text-xs" style={{ color: 'var(--rj-ink-muted)' }}>
                  {ticket.setting}
                  {ticket.note ? ` · ${ticket.note}` : ''}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Saved Prompts */}
      <section aria-label="الهمسات المحفوظة" className="space-y-3">
        <h2 className="font-display-ar text-xl font-bold rj-tabular">
          الهمسات المفضّلة ({toArabicDigits(savedPrompts.length)})
        </h2>
        {savedPrompts.length === 0 ? (
          <p className="text-sm py-2" style={{ color: 'var(--rj-ink-muted)' }}>
            لا توجد همسات محفوظة حالياً.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedPrompts.map((p) => (
              <div
                key={p.id}
                className="rj-cut-tile border p-4 flex items-start justify-between gap-3"
                style={{
                  backgroundColor: 'var(--rj-surface)',
                  borderColor: 'var(--rj-border)',
                }}
              >
                <div>
                  <p className="text-xs font-bold" style={{ color: 'var(--rj-ink-muted)' }}>
                    {PROMPT_CATEGORY_LABELS[p.category]}
                  </p>
                  <p className="text-sm leading-relaxed mt-1">«{p.text}»</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleSavePrompt(p.id)}
                  aria-label="إزالة الهمسة من المفضلة"
                  className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center cursor-pointer"
                  style={{ color: 'var(--rj-accent-ink)' }}
                >
                  <Bookmark className="w-4 h-4" fill="currentColor" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Bookmarked Rituals */}
      {bookmarkedRituals.length > 0 && (
        <section aria-label="الخطوات المحفوظة" className="space-y-3">
          <h2 className="font-display-ar text-xl font-bold rj-tabular">
            الخطوات المحفوظة ({toArabicDigits(bookmarkedRituals.length)})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bookmarkedRituals.map((r) => (
              <div
                key={r.id}
                className="rj-cut-tile border p-4 flex items-start justify-between gap-3"
                style={{
                  backgroundColor: 'var(--rj-surface)',
                  borderColor: 'var(--rj-border)',
                }}
              >
                <div>
                  <p className="text-sm font-bold">{r.title}</p>
                  <p className="text-xs leading-relaxed mt-1" style={{ color: 'var(--rj-ink-soft)' }}>
                    {r.whyItMatters}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleBookmarkRitual(r.id)}
                  aria-label="إزالة الخطوة المحفوظة"
                  className="min-w-[40px] min-h-[40px] shrink-0 flex items-center justify-center cursor-pointer"
                  style={{ color: 'var(--rj-accent-ink)' }}
                >
                  <Bookmark className="w-4 h-4" fill="currentColor" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Personal Reflections with Full Inline Edit & Delete */}
      {reflections.length > 0 && (
        <section aria-label="الملاحظات الخاصة" className="space-y-3">
          <h2 className="font-display-ar text-xl font-bold rj-tabular">
            الملاحظات الخاصة ({toArabicDigits(reflections.length)})
          </h2>
          <div className="space-y-2.5">
            {reflections.map((ref) => {
              const r = GUIDED_RITUALS.find((item) => item.id === ref.ritualId);
              const isEditing = editingRitualId === ref.ritualId;
              return (
                <div
                  key={ref.ritualId}
                  className="rj-cut-tile border p-4 space-y-2.5"
                  style={{
                    backgroundColor: 'var(--rj-surface)',
                    borderColor: isEditing ? 'var(--rj-accent)' : 'var(--rj-border)',
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
                      {r?.title ?? 'ملاحظة يومية'}
                    </p>
                    {!isEditing && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => beginEdit(ref)}
                          aria-label="تعديل الملاحظة"
                          className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center cursor-pointer"
                          style={{ color: 'var(--rj-ink-soft)' }}
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteReflection(ref.ritualId)}
                          aria-label="حذف الملاحظة"
                          className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center cursor-pointer"
                          style={{ color: 'var(--rj-signal-red-ink)' }}
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        maxLength={600}
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        aria-label="نص الملاحظة المعدّل"
                        className="w-full p-3 rounded-xl border text-sm leading-relaxed"
                        style={{
                          backgroundColor: 'var(--rj-surface-elevated)',
                          borderColor: 'var(--rj-border-strong)',
                          color: 'var(--rj-ink)',
                        }}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => commitEdit(ref.ritualId)}
                          className="min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          style={{
                            backgroundColor: 'var(--rj-accent)',
                            color: 'var(--rj-accent-contrast)',
                          }}
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>حفظ التعديل</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRitualId(null);
                            setEditDraft('');
                          }}
                          className="min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          style={{ borderColor: 'var(--rj-border)', color: 'var(--rj-ink)' }}
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>إلغاء</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed">{ref.text}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Safe in-page reset control */}
      <div
        className="pt-4 border-t flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: 'var(--rj-border)' }}
      >
        <p className="text-xs" style={{ color: 'var(--rj-ink-muted)' }}>
          جميع بيانات «رحلة الحرير» محفوظة ومشفّرة على الجهاز فقط.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[42px] px-4 rounded-xl border text-xs font-bold cursor-pointer"
            style={{
              borderColor: 'var(--rj-border)',
              color: 'var(--rj-signal-red-ink)',
              backgroundColor: 'var(--rj-surface)',
            }}
          >
            إعادة تصفير تقدّم الرحلة
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="min-h-[42px] px-4 rounded-xl text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--rj-signal-red-ink)',
                color: '#fff8fa',
              }}
            >
              تأكيد المسح
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[42px] px-3 rounded-xl border text-xs font-bold cursor-pointer"
              style={{ borderColor: 'var(--rj-border)', color: 'var(--rj-ink)' }}
            >
              إلغاء
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
