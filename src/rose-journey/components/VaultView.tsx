import React, { useMemo, useState } from 'react';
import { BookOpen, Scale, Search, Ticket } from 'lucide-react';
import { JOURNEY_ARTWORK } from '../data/assets';
import {
  CURATED_DISTINCTIONS,
  CURATED_DOSSIERS,
  CURATED_STATS,
} from '../data/magazineCurated';
import { EXPRESSIVE_PROMPTS, GUIDED_RITUALS } from '../data/frameworks';
import { matchesNormalizedQuery, toArabicDigits } from '../arabicUtils';
import { DossierReaderModal } from './DossierReaderModal';
import { SavedVaultSection } from './SavedVaultSection';
import type { CuratedDossier, JourneyRole, RoseJourneyState } from '../types';

type VaultTab = 'magazine' | 'distinctions' | 'saved';

interface VaultViewProps {
  role: JourneyRole;
  state: RoseJourneyState;
  activeDossierId: string | null;
  onOpenDossier: (id: string | null) => void;
  onOpenFullMagazine?: () => void;
  onDeleteTicket: (id: string) => void;
  onToggleSavePrompt: (id: string) => void;
  onToggleBookmarkRitual: (id: string) => void;
  onSaveReflection: (ritualId: string, text: string) => void;
  onDeleteReflection: (ritualId: string) => void;
  onResetProgress: () => void;
  onNotify: (message: string) => void;
}

export function VaultView({
  role,
  state,
  activeDossierId,
  onOpenDossier,
  onOpenFullMagazine,
  onDeleteTicket,
  onToggleSavePrompt,
  onToggleBookmarkRitual,
  onSaveReflection,
  onDeleteReflection,
  onResetProgress,
  onNotify,
}: VaultViewProps) {
  const [tab, setTab] = useState<VaultTab>('magazine');
  const [query, setQuery] = useState('');

  const activeDossier: CuratedDossier | null = useMemo(
    () => CURATED_DOSSIERS.find((d) => d.id === activeDossierId) ?? null,
    [activeDossierId]
  );

  const teaArt = JOURNEY_ARTWORK.jasmineTea;

  const filteredDossiers = useMemo(
    () =>
      CURATED_DOSSIERS.filter((d) =>
        matchesNormalizedQuery(
          `${d.title} ${d.summary} ${d.sections.map((s) => `${s.title} ${s.body}`).join(' ')}`,
          query
        )
      ),
    [query]
  );

  const filteredDistinctions = useMemo(
    () =>
      CURATED_DISTINCTIONS.filter((item) =>
        matchesNormalizedQuery(
          `${item.leftTerm} ${item.rightTerm} ${item.headline} ${item.clarity} ${item.phraseToSay}`,
          query
        )
      ),
    [query]
  );

  const savedPrompts = useMemo(
    () =>
      EXPRESSIVE_PROMPTS.filter(
        (p) =>
          state.savedPromptIds.includes(p.id) &&
          matchesNormalizedQuery(`${p.text} ${p.toneNote}`, query)
      ),
    [state.savedPromptIds, query]
  );

  const bookmarkedRituals = useMemo(
    () =>
      GUIDED_RITUALS.filter(
        (r) =>
          state.bookmarkedRitualIds.includes(r.id) &&
          matchesNormalizedQuery(`${r.title} ${r.whyItMatters}`, query)
      ),
    [state.bookmarkedRitualIds, query]
  );

  const savedTickets = useMemo(
    () =>
      state.nightTickets.filter((t) =>
        matchesNormalizedQuery(`${t.mood} ${t.pace} ${t.setting} ${t.opener} ${t.note}`, query)
      ),
    [state.nightTickets, query]
  );

  const filteredReflections = useMemo(
    () =>
      state.reflections.filter((ref) => {
        const ritual = GUIDED_RITUALS.find((item) => item.id === ref.ritualId);
        return matchesNormalizedQuery(`${ref.text} ${ritual?.title ?? ''}`, query);
      }),
    [state.reflections, query]
  );

  const savedCount =
    state.nightTickets.length +
    state.savedPromptIds.length +
    state.bookmarkedRitualIds.length +
    state.reflections.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6 rj-enter">
      {/* Editorial Masthead Banner */}
      <div
        className="rj-cut-card border overflow-hidden grid grid-cols-1 md:grid-cols-[0.32fr_0.68fr]"
        style={{
          backgroundColor: 'var(--rj-surface-elevated)',
          borderColor: 'var(--rj-border-strong)',
          boxShadow: 'var(--rj-shadow-soft)',
        }}
      >
        <div className="h-36 md:h-auto relative">
          <img src={teaArt.src} alt={teaArt.alt} className="w-full h-full object-cover" />
        </div>
        <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold rj-tabular" style={{ color: 'var(--rj-accent-ink)' }}>
                منتقاة بعناية من أصل {toArabicDigits(CURATED_STATS.sourceTotalDossiers)} ملفّاً في المجلة
              </p>
              <h1 className="font-display-ar text-2xl sm:text-3xl font-bold mt-1 rj-balance">
                المختارات والمحفوظات الخاصة
              </h1>
            </div>
            {onOpenFullMagazine && (
              <button
                type="button"
                onClick={onOpenFullMagazine}
                className="min-h-[42px] px-4 rounded-full border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                style={{
                  borderColor: 'var(--rj-border-strong)',
                  backgroundColor: 'var(--rj-surface)',
                  color: 'var(--rj-ink)',
                }}
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>المجلة الكاملة</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="أقسام المختارات">
            {[
              { id: 'magazine' as const, label: `مختارات المجلة (${toArabicDigits(CURATED_STATS.dossiersCount)})`, Icon: BookOpen },
              { id: 'distinctions' as const, label: `الفواصل (${toArabicDigits(CURATED_STATS.distinctionsCount)})`, Icon: Scale },
              { id: 'saved' as const, label: `محفوظاتي (${toArabicDigits(savedCount)})`, Icon: Ticket },
            ].map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(id)}
                  className="min-h-[42px] px-4 rounded-full border text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: active ? 'var(--rj-accent)' : 'var(--rj-surface)',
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
      </div>

      {/* Arabic-normalized Search Bar */}
      <div className="relative max-w-xl">
        <Search
          className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--rj-ink-muted)' }}
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحثي بالعربية (يدعم البحث بدون همزات أو تشكيل)…"
          aria-label="بحث في المختارات والمحفوظات"
          className="w-full min-h-[46px] pr-10 pl-4 rounded-full border text-sm"
          style={{
            backgroundColor: 'var(--rj-surface-elevated)',
            borderColor: 'var(--rj-border)',
            color: 'var(--rj-ink)',
          }}
        />
      </div>

      {tab === 'magazine' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDossiers.map((dossier) => (
            <article
              key={dossier.id}
              className="rj-cut-card border p-5 flex flex-col justify-between gap-4"
              style={{
                backgroundColor: 'var(--rj-surface-elevated)',
                borderColor: 'var(--rj-border)',
                boxShadow: 'var(--rj-shadow-soft)',
              }}
            >
              <div>
                <p className="text-xs font-bold rj-tabular" style={{ color: 'var(--rj-accent-ink)' }}>
                  {dossier.sourceLabel} · {toArabicDigits(dossier.readingMinutes)} د قراءة
                </p>
                <h2 className="font-display-ar text-xl font-bold leading-snug mt-2">
                  {dossier.title}
                </h2>
                <p className="text-sm leading-relaxed mt-2" style={{ color: 'var(--rj-ink-soft)' }}>
                  {dossier.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenDossier(dossier.id)}
                className="min-h-[44px] w-full rounded-xl border text-sm font-bold cursor-pointer transition-colors"
                style={{
                  borderColor: 'var(--rj-border-strong)',
                  backgroundColor: 'var(--rj-surface)',
                  color: 'var(--rj-accent-ink)',
                }}
              >
                قراءة الخلاصة المنتقاة
              </button>
            </article>
          ))}
          {filteredDossiers.length === 0 && (
            <p className="text-sm col-span-full py-8 text-center" style={{ color: 'var(--rj-ink-muted)' }}>
              لم نعثر على نتيجة مطابقة لبحثك. جرّبي كلمة أبسط.
            </p>
          )}
        </div>
      )}

      {tab === 'distinctions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDistinctions.map((item) => (
            <article
              key={item.id}
              className="rj-cut-card border p-5 sm:p-6 space-y-3"
              style={{
                backgroundColor: 'var(--rj-surface-elevated)',
                borderColor: 'var(--rj-border-strong)',
                boxShadow: 'var(--rj-shadow-soft)',
              }}
            >
              <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
                {item.leftTerm} ≠ {item.rightTerm}
              </p>
              <h2 className="font-display-ar text-xl font-bold leading-snug">{item.headline}</h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--rj-ink-soft)' }}>
                {item.clarity}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--rj-ink-muted)' }}>
                <strong>اللبس الشائع:</strong> {item.commonMixup}
              </p>
              <blockquote
                className="p-3.5 rounded-xl text-sm leading-relaxed"
                style={{ backgroundColor: 'var(--rj-surface-tint)', color: 'var(--rj-ink)' }}
              >
                «{role === 'husband' ? item.partnerReassurance : item.phraseToSay}»
              </blockquote>
            </article>
          ))}
        </div>
      )}

      {tab === 'saved' && (
        <SavedVaultSection
          savedTickets={savedTickets}
          savedPrompts={savedPrompts}
          bookmarkedRituals={bookmarkedRituals}
          reflections={filteredReflections}
          onDeleteTicket={onDeleteTicket}
          onToggleSavePrompt={onToggleSavePrompt}
          onToggleBookmarkRitual={onToggleBookmarkRitual}
          onSaveReflection={onSaveReflection}
          onDeleteReflection={onDeleteReflection}
          onResetProgress={onResetProgress}
          onNotify={onNotify}
        />
      )}

      <DossierReaderModal
        dossier={activeDossier}
        role={role}
        onClose={() => onOpenDossier(null)}
        onOpenFullMagazine={onOpenFullMagazine}
        onNotify={onNotify}
      />
    </div>
  );
}
