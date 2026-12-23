import React, { useState } from 'react';
import { Copy, Ticket } from 'lucide-react';
import { JOURNEY_ARTWORK } from '../data/assets';
import {
  TICKET_MOOD_OPTIONS,
  TICKET_PACE_OPTIONS,
  TICKET_SETTING_OPTIONS,
} from '../data/frameworks';
import { copyTextSafely, toArabicDigits } from '../arabicUtils';
import type { JourneyRole, NightTicket } from '../types';

interface NightTicketComposerProps {
  role: JourneyRole;
  ticketsCount: number;
  onSaveTicket: (ticket: Omit<NightTicket, 'id' | 'createdAt'>) => void;
  onNotify: (message: string) => void;
}

export function NightTicketComposer({
  role,
  ticketsCount,
  onSaveTicket,
  onNotify,
}: NightTicketComposerProps) {
  const isHusband = role === 'husband';
  const [ticketMood, setTicketMood] = useState<string>(TICKET_MOOD_OPTIONS[0]);
  const [ticketPace, setTicketPace] = useState<string>(TICKET_PACE_OPTIONS[0]);
  const [ticketSetting, setTicketSetting] = useState<string>(TICKET_SETTING_OPTIONS[0]);
  const [ticketOpener, setTicketOpener] = useState<string>(
    isHusband
      ? 'أغلقتُ هاتفي باكراً الليلة؛ أحبّ أن نستريح بهدوء ويكون المساء كله لكِ.'
      : 'أغلقتُ هاتفي باكراً الليلة؛ أحببتُ أن نجلس بهدوء ونستريح قرب بعضنا.'
  );
  const [ticketNote, setTicketNote] = useState<string>('');

  const previewArtwork = JOURNEY_ARTWORK.champagneVeil;

  const formattedTicketCopy = [
    'تذكرة ليلة — رحلة الحرير',
    `المزاج: ${ticketMood}`,
    `الإيقاع: ${ticketPace}`,
    `الأجواء: ${ticketSetting}`,
    `الكلمة الافتتاحية: «${ticketOpener.trim()}»`,
    ticketNote.trim() ? `ملاحظة: ${ticketNote.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleSaveTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedOpener = ticketOpener.trim();
    if (!cleanedOpener) {
      onNotify(
        isHusband
          ? 'اكتب عبارة افتتاحية قصيرة قبل حفظ التذكرة.'
          : 'اكتبي عبارة افتتاحية قصيرة قبل حفظ التذكرة.'
      );
      return;
    }
    onSaveTicket({
      mood: ticketMood,
      pace: ticketPace,
      setting: ticketSetting,
      opener: cleanedOpener,
      note: ticketNote.trim(),
    });
    setTicketNote('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-6 items-start">
      <form
        onSubmit={handleSaveTicket}
        className="rj-cut-card border p-5 sm:p-7 space-y-5"
        style={{
          backgroundColor: 'var(--rj-surface-elevated)',
          borderColor: 'var(--rj-border)',
        }}
      >
        <div>
          <h2 className="font-display-ar text-2xl font-bold">صانع تذكرة الليلة</h2>
          <p className="text-sm mt-1" style={{ color: 'var(--rj-ink-soft)' }}>
            {isHusband
              ? 'اكتب دعوتك الهادئة للمساء واحفظها في محفوظاتك أو انسخها لإرسالها بلطف قبل الموعد.'
              : 'اكتبي تفضيلكِ للمساء واحفظيه في محفوظاتكِ أو انسخيه لإرساله بلطف قبل الموعد.'}
          </p>
        </div>

        <div>
          <p className="text-xs font-bold mb-2">المزاج المطلوب</p>
          <div className="flex flex-wrap gap-2">
            {TICKET_MOOD_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={ticketMood === opt}
                onClick={() => setTicketMood(opt)}
                className="min-h-[40px] px-3.5 rounded-full border text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: ticketMood === opt ? 'var(--rj-accent)' : 'var(--rj-surface)',
                  borderColor: ticketMood === opt ? 'var(--rj-accent)' : 'var(--rj-border)',
                  color: ticketMood === opt ? 'var(--rj-accent-contrast)' : 'var(--rj-ink)',
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold mb-2">الإيقاع المفضّل</p>
          <div className="flex flex-wrap gap-2">
            {TICKET_PACE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={ticketPace === opt}
                onClick={() => setTicketPace(opt)}
                className="min-h-[40px] px-3.5 rounded-full border text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor: ticketPace === opt ? 'var(--rj-accent)' : 'var(--rj-surface)',
                  borderColor: ticketPace === opt ? 'var(--rj-accent)' : 'var(--rj-border)',
                  color: ticketPace === opt ? 'var(--rj-accent-contrast)' : 'var(--rj-ink)',
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="rj-ticket-setting" className="block text-xs font-bold mb-2">
            الأجواء
          </label>
          <select
            id="rj-ticket-setting"
            value={ticketSetting}
            onChange={(e) => setTicketSetting(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm"
            style={{
              backgroundColor: 'var(--rj-surface)',
              borderColor: 'var(--rj-border)',
              color: 'var(--rj-ink)',
            }}
          >
            {TICKET_SETTING_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="rj-ticket-opener" className="block text-xs font-bold mb-2">
            الجملة الافتتاحية
          </label>
          <textarea
            id="rj-ticket-opener"
            rows={3}
            maxLength={320}
            value={ticketOpener}
            onChange={(e) => setTicketOpener(e.target.value)}
            className="w-full p-3.5 rounded-xl border text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--rj-surface)',
              borderColor: 'var(--rj-border)',
              color: 'var(--rj-ink)',
            }}
          />
        </div>

        <div>
          <label htmlFor="rj-ticket-note" className="block text-xs font-bold mb-2">
            ملاحظة خاصة اختيارية
          </label>
          <input
            id="rj-ticket-note"
            type="text"
            maxLength={180}
            value={ticketNote}
            onChange={(e) => setTicketNote(e.target.value)}
            placeholder="مثال: نؤجّل حديث المهام للصباح"
            className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm"
            style={{
              backgroundColor: 'var(--rj-surface)',
              borderColor: 'var(--rj-border)',
              color: 'var(--rj-ink)',
            }}
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="flex-1 min-w-[180px] min-h-[48px] px-5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--rj-accent)',
              color: 'var(--rj-accent-contrast)',
            }}
          >
            <Ticket className="w-4 h-4" aria-hidden="true" />
            <span>حفظ التذكرة في محفوظاتي</span>
          </button>
          <button
            type="button"
            onClick={async () => {
              const ok = await copyTextSafely(formattedTicketCopy);
              onNotify(ok ? 'نُسخت تذكرة الليلة بنجاح.' : 'تعذّر النسخ في هذا المتصفح.');
            }}
            className="min-h-[48px] px-4 rounded-xl border text-sm font-bold flex items-center gap-1.5 cursor-pointer"
            style={{
              borderColor: 'var(--rj-border-strong)',
              backgroundColor: 'var(--rj-surface)',
              color: 'var(--rj-ink)',
            }}
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            <span>نسخ</span>
          </button>
        </div>
      </form>

      {/* Live Keepsake Preview */}
      <aside
        aria-label="معاينة تذكرة الليلة"
        className="rj-cut-card border overflow-hidden"
        style={{
          backgroundColor: 'var(--rj-surface-tint)',
          borderColor: 'var(--rj-border-strong)',
          boxShadow: 'var(--rj-shadow)',
        }}
      >
        <div className="relative h-36">
          <img
            src={previewArtwork.src}
            alt={previewArtwork.alt}
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(54,13,33,0.12) 0%, rgba(34,8,21,0.78) 100%)',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between text-[#fff8fa]">
            <span className="font-display-ar text-xl font-bold">تذكرة ليلة هادئة</span>
            <span className="font-display-en text-xs tracking-widest uppercase opacity-90">
              Silk Pass
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between gap-3">
              <dt style={{ color: 'var(--rj-ink-muted)' }}>المزاج</dt>
              <dd className="font-bold">{ticketMood}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt style={{ color: 'var(--rj-ink-muted)' }}>الإيقاع</dt>
              <dd className="font-bold">{ticketPace}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt style={{ color: 'var(--rj-ink-muted)' }}>الأجواء</dt>
              <dd className="font-bold text-left">{ticketSetting}</dd>
            </div>
          </dl>

          <blockquote
            className="pt-4 border-t font-display-ar text-lg leading-relaxed"
            style={{ borderColor: 'var(--rj-border)', color: 'var(--rj-ink)' }}
          >
            «{ticketOpener.trim() || 'اكتبي جملتكِ الافتتاحية…'}»
          </blockquote>

          {ticketNote.trim() && (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--rj-ink-soft)' }}>
              ملاحظة: {ticketNote.trim()}
            </p>
          )}

          <p className="text-xs pt-2 rj-tabular" style={{ color: 'var(--rj-ink-muted)' }}>
            إجمالي التذاكر المحفوظة: {toArabicDigits(ticketsCount)}
          </p>
        </div>
      </aside>
    </div>
  );
}
