import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  Flame,
  Shuffle,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { JOURNEY_ARTWORK } from '../data/assets';
import { GUIDED_RITUALS, MOOD_CHECKINS, TRANSFORMATION_STAGES } from '../data/frameworks';
import { toArabicDigits } from '../arabicUtils';
import type { JourneyRole, JourneyViewId, MoodId, RoseJourneyState } from '../types';

interface TodayViewProps {
  role: JourneyRole;
  state: RoseJourneyState;
  onSelectMood: (mood: MoodId) => void;
  onToggleCompleteRitual: (ritualId: string) => void;
  onToggleBookmarkRitual: (ritualId: string) => void;
  onSaveReflection: (ritualId: string, text: string) => void;
  onNavigate: (view: JourneyViewId, targetStageId?: RoseJourneyState['activeStageId']) => void;
  onOpenComposer: () => void;
}

export function TodayView({
  role,
  state,
  onSelectMood,
  onToggleCompleteRitual,
  onToggleBookmarkRitual,
  onSaveReflection,
  onNavigate,
  onOpenComposer,
}: TodayViewProps) {
  const isHusband = role === 'husband';
  const [shuffleOffset, setShuffleOffset] = useState(0);

  const moodMeta = useMemo(
    () => MOOD_CHECKINS.find((m) => m.id === state.selectedMood) ?? MOOD_CHECKINS[0],
    [state.selectedMood]
  );

  // Prioritize uncompleted matching rituals first so reopening always moves the journey forward
  const matchingRituals = useMemo(() => {
    const byMood = GUIDED_RITUALS.filter((r) => r.moods.includes(state.selectedMood));
    const pool = byMood.length > 0 ? byMood : GUIDED_RITUALS;
    const uncompleted = pool.filter((r) => !state.completedRitualIds.includes(r.id));
    const completed = pool.filter((r) => state.completedRitualIds.includes(r.id));
    return [...uncompleted, ...completed];
  }, [state.selectedMood, state.completedRitualIds]);

  const allMatchingDone = useMemo(
    () =>
      matchingRituals.length > 0 &&
      matchingRituals.every((r) => state.completedRitualIds.includes(r.id)),
    [matchingRituals, state.completedRitualIds]
  );

  const activeRitual = matchingRituals[shuffleOffset % matchingRituals.length];
  const stageMeta = useMemo(
    () => TRANSFORMATION_STAGES.find((s) => s.id === activeRitual.stageId) ?? TRANSFORMATION_STAGES[0],
    [activeRitual.stageId]
  );
  const artwork = JOURNEY_ARTWORK[stageMeta.imageKey];

  const isCompleted = state.completedRitualIds.includes(activeRitual.id);
  const isBookmarked = state.bookmarkedRitualIds.includes(activeRitual.id);

  const existingReflection = useMemo(
    () => state.reflections.find((r) => r.ritualId === activeRitual.id)?.text ?? '',
    [state.reflections, activeRitual.id]
  );
  const [reflectionDraft, setReflectionDraft] = useState(existingReflection);
  const [savedNotice, setSavedNotice] = useState(false);

  React.useEffect(() => {
    setReflectionDraft(existingReflection);
    setSavedNotice(false);
  }, [activeRitual.id, existingReflection]);

  const completionPercent = Math.round(
    (state.completedRitualIds.length / GUIDED_RITUALS.length) * 100
  );
  const latestTicket = state.nightTickets[0] ?? null;

  const handleReflectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveReflection(activeRitual.id, reflectionDraft);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 rj-enter">
      {/* Asymmetric Editorial Spread */}
      <div className="grid grid-cols-1 lg:grid-cols-[0.88fr_1.12fr] gap-6 lg:gap-10 items-start">
        {/* Right Column (RTL): Visual Anchor + Calm Journey Progress */}
        <section aria-label="إلهام اليوم وتقدّم الرحلة" className="space-y-5">
          <div
            className="relative overflow-hidden rj-arch-frame border aspect-[4/4.3] sm:aspect-[5/4.4] lg:aspect-[4/4.6] max-h-[440px] lg:max-h-[520px] w-full"
            style={{
              borderColor: 'var(--rj-border-strong)',
              boxShadow: 'var(--rj-shadow)',
              backgroundColor: 'var(--rj-surface)',
            }}
          >
            <img src={artwork.src} alt={artwork.alt} className="w-full h-full object-cover" />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(54,13,33,0.04) 28%, rgba(34,8,21,0.78) 100%)',
              }}
            />
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-[#fff8fa]">
              <p className="text-xs font-medium tracking-wide opacity-90">
                المحطة {toArabicDigits(stageMeta.order)} من {toArabicDigits(TRANSFORMATION_STAGES.length)} · {stageMeta.culturalNote.origin}
              </p>
              <h1 className="font-display-ar text-2xl sm:text-3xl font-bold leading-snug mt-1 rj-balance">
                {stageMeta.title}
              </h1>
              <p className="text-sm leading-relaxed mt-1.5 opacity-95">
                {stageMeta.culturalNote.term} — {stageMeta.culturalNote.meaning}
              </p>
            </div>
          </div>

          <div
            className="rj-cut-card border p-4 sm:p-5"
            style={{
              backgroundColor: 'var(--rj-surface)',
              borderColor: 'var(--rj-border)',
              boxShadow: 'var(--rj-shadow-soft)',
            }}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold" style={{ color: 'var(--rj-ink-muted)' }}>
                  {isHusband ? 'تقدّمك في المسار' : 'تقدّمكِ في المسار'}
                </p>
                <p className="font-display-ar text-xl font-bold mt-0.5 rj-tabular">
                  {toArabicDigits(state.completedRitualIds.length)} من {toArabicDigits(GUIDED_RITUALS.length)} خطوة
                </p>
              </div>
              <div className="text-left">
                <p className="text-xs font-bold" style={{ color: 'var(--rj-ink-muted)' }}>
                  استمرارية الأيام
                </p>
                <p
                  className="font-display-ar text-xl font-bold mt-0.5 rj-tabular flex items-center gap-1 justify-end"
                  style={{ color: 'var(--rj-accent-ink)' }}
                >
                  <Flame className="w-4 h-4" aria-hidden="true" />
                  <span>{toArabicDigits(state.streakCount)}</span>
                </p>
              </div>
            </div>
            <div
              className="mt-3 h-2 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--rj-accent-soft)' }}
              role="progressbar"
              aria-valuenow={completionPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="نسبة إنجاز خطوات رحلة الحرير"
            >
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${completionPercent}%`,
                  backgroundColor: 'var(--rj-accent)',
                }}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--rj-ink-soft)' }}>
              <span className="rj-tabular">
                {toArabicDigits(state.nightTickets.length)} تذكرة محفوظة · {toArabicDigits(state.savedPromptIds.length)} همسة مفضّلة
              </span>
              <button
                type="button"
                onClick={() => onNavigate('stations', stageMeta.id)}
                className="font-bold inline-flex items-center gap-0.5 cursor-pointer"
                style={{ color: 'var(--rj-accent-ink)' }}
              >
                <span>استعراض المحطّات</span>
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Left Column (RTL): Mood Check-in + ONE Focused Daily Ritual */}
        <section className="space-y-5">
          <div>
            <p className="text-xs font-bold mb-2.5" style={{ color: 'var(--rj-accent-ink)' }}>
              {isHusband
                ? 'كيف تشعران الآن؟ نقترح خطوة تناسب هدوء المساء'
                : 'كيف تشعرين الآن؟ نختار لكِ خطوة تناسب طاقتكِ'}
            </p>
            <div className="flex flex-wrap gap-2">
              {MOOD_CHECKINS.map((mood) => {
                const active = state.selectedMood === mood.id;
                return (
                  <button
                    key={mood.id}
                    type="button"
                    onClick={() => {
                      onSelectMood(mood.id);
                      setShuffleOffset(0);
                    }}
                    aria-pressed={active}
                    className="min-h-[44px] px-4 rounded-full border text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active ? 'var(--rj-accent)' : 'var(--rj-surface-elevated)',
                      borderColor: active ? 'var(--rj-accent)' : 'var(--rj-border)',
                      color: active ? 'var(--rj-accent-contrast)' : 'var(--rj-ink)',
                    }}
                  >
                    {mood.label}
                  </button>
                );
              })}
            </div>
            <p className="text-sm leading-relaxed mt-3" style={{ color: 'var(--rj-ink-soft)' }}>
              {moodMeta.guidanceLine}
            </p>
            {allMatchingDone && (
              <p
                className="text-xs font-bold mt-2"
                style={{ color: 'var(--rj-signal-green-ink)' }}
              >
                أتممتما جميع خطوات هذا المزاج — يمكنكِ إعادة أي خطوة أو الانتقال لمزاج آخر.
              </p>
            )}
          </div>

          <article
            className="rj-cut-card border p-5 sm:p-7"
            style={{
              backgroundColor: 'var(--rj-surface-elevated)',
              borderColor: 'var(--rj-border-strong)',
              boxShadow: 'var(--rj-shadow)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold rj-tabular" style={{ color: 'var(--rj-ink-muted)' }}>
                  خطوة اليوم · {toArabicDigits(activeRitual.durationMinutes)} دقائق · {activeRitual.frameworkSource}
                </p>
                <h2 className="font-display-ar text-2xl sm:text-[26px] font-bold leading-snug mt-1.5 rj-balance">
                  {activeRitual.title}
                </h2>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setShuffleOffset((prev) => prev + 1)}
                  aria-label="اقتراح خطوة أخرى تناسب مزاجي"
                  className="min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    borderColor: 'var(--rj-border)',
                    backgroundColor: 'var(--rj-surface)',
                    color: 'var(--rj-ink)',
                  }}
                >
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBookmarkRitual(activeRitual.id)}
                  aria-label={isBookmarked ? 'إزالة الخطوة من المحفوظات' : 'حفظ الخطوة في المحفوظات'}
                  aria-pressed={isBookmarked}
                  className="min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center cursor-pointer"
                  style={{
                    borderColor: isBookmarked ? 'var(--rj-accent)' : 'var(--rj-border)',
                    backgroundColor: isBookmarked ? 'var(--rj-accent-soft)' : 'var(--rj-surface)',
                    color: isBookmarked ? 'var(--rj-accent-ink)' : 'var(--rj-ink)',
                  }}
                >
                  <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] leading-relaxed mt-3" style={{ color: 'var(--rj-ink-soft)' }}>
              {activeRitual.whyItMatters}
            </p>

            <ol className="mt-5 space-y-3">
              {activeRitual.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span
                    className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-xs font-bold rj-tabular mt-0.5"
                    style={{
                      backgroundColor: 'var(--rj-accent-soft)',
                      color: 'var(--rj-accent-ink)',
                    }}
                  >
                    {toArabicDigits(idx + 1)}
                  </span>
                  <span className="text-sm sm:text-[15px] leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>

            <blockquote
              className="mt-5 pt-4 border-t text-sm sm:text-[15px] leading-relaxed font-medium"
              style={{ borderColor: 'var(--rj-border)', color: 'var(--rj-accent-ink)' }}
            >
              «{activeRitual.closingPhrase}»
            </blockquote>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  onToggleCompleteRitual(activeRitual.id);
                  setShuffleOffset(0);
                }}
                className="flex-1 min-w-[200px] min-h-[48px] px-5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer"
                style={{
                  backgroundColor: isCompleted ? 'var(--rj-signal-green-bg)' : 'var(--rj-accent)',
                  color: isCompleted ? 'var(--rj-signal-green-ink)' : 'var(--rj-accent-contrast)',
                  border: isCompleted ? '1px solid var(--rj-signal-green-ink)' : 'none',
                }}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {isCompleted
                    ? isHusband
                      ? 'أتممت هذه الخطوة'
                      : 'أتممتِ هذه الخطوة'
                    : 'أتممتُ هذه الخطوة'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenComposer}
                className="min-h-[48px] px-4 rounded-xl border text-sm font-bold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                style={{
                  borderColor: 'var(--rj-border-strong)',
                  backgroundColor: 'var(--rj-surface)',
                  color: 'var(--rj-ink)',
                }}
              >
                <Ticket className="w-4 h-4" style={{ color: 'var(--rj-accent-ink)' }} aria-hidden="true" />
                <span>تذكرة ليلة</span>
              </button>
            </div>

            <form onSubmit={handleReflectionSubmit} className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--rj-border)' }}>
              <label htmlFor="rj-today-reflection" className="block text-xs font-bold mb-1.5" style={{ color: 'var(--rj-ink-muted)' }}>
                ملاحظتك الخاصة (تُحفظ مشفّرةً على جهازك فقط)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="rj-today-reflection"
                  type="text"
                  maxLength={300}
                  value={reflectionDraft}
                  onChange={(e) => setReflectionDraft(e.target.value)}
                  placeholder="ماذا لاحظت في راحتك أو حواركما اليوم؟"
                  className="flex-1 min-h-[44px] px-3.5 rounded-xl border text-sm"
                  style={{
                    backgroundColor: 'var(--rj-surface)',
                    borderColor: 'var(--rj-border)',
                    color: 'var(--rj-ink)',
                  }}
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 rounded-xl border text-sm font-bold cursor-pointer whitespace-nowrap"
                  style={{
                    borderColor: 'var(--rj-border-strong)',
                    backgroundColor: 'var(--rj-surface-tint)',
                    color: 'var(--rj-ink)',
                  }}
                >
                  {savedNotice ? 'حُفظت' : 'حفظ الملاحظة'}
                </button>
              </div>
            </form>
          </article>

          {latestTicket && (
            <div
              className="rj-cut-tile border p-4 flex items-center justify-between gap-4"
              style={{
                backgroundColor: 'var(--rj-surface)',
                borderColor: 'var(--rj-border)',
              }}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--rj-accent-ink)' }}>
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>آخر تذكرة ليلة محفوظة · {latestTicket.mood}</span>
                </p>
                <p className="text-sm mt-1 truncate" style={{ color: 'var(--rj-ink)' }}>
                  {latestTicket.opener}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('vault')}
                className="min-h-[44px] px-3 text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
                style={{ color: 'var(--rj-accent-ink)' }}
              >
                عرض الكل
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
