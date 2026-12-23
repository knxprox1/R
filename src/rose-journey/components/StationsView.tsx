import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  GitBranch,
  SlidersHorizontal,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { JOURNEY_ARTWORK } from '../data/assets';
import {
  BRANCHING_SCENARIOS,
  DUAL_CONTROL_ACCELERATORS,
  DUAL_CONTROL_BRAKES,
  GUIDED_RITUALS,
  TRANSFORMATION_STAGES,
} from '../data/frameworks';
import { toArabicDigits } from '../arabicUtils';
import type { NightTicket, RoseJourneyState, StageId } from '../types';

type StationMode = 'path' | 'compass' | 'scenarios';

interface StationsViewProps {
  state: RoseJourneyState;
  onSelectStage: (stageId: StageId) => void;
  onToggleCompleteRitual: (ritualId: string) => void;
  onToggleBookmarkRitual: (ritualId: string) => void;
  onToggleBrake: (id: string) => void;
  onToggleAccelerator: (id: string) => void;
  onSelectScenarioChoice: (scenarioId: string, choiceId: string) => void;
  onSaveTicket: (ticket: Omit<NightTicket, 'id' | 'createdAt'>) => void;
}

export function StationsView({
  state,
  onSelectStage,
  onToggleCompleteRitual,
  onToggleBookmarkRitual,
  onToggleBrake,
  onToggleAccelerator,
  onSelectScenarioChoice,
  onSaveTicket,
}: StationsViewProps) {
  const [mode, setMode] = useState<StationMode>('path');
  const chosenMap = state.chosenScenarioChoices;

  const activeStage = useMemo(
    () => TRANSFORMATION_STAGES.find((s) => s.id === state.activeStageId) ?? TRANSFORMATION_STAGES[0],
    [state.activeStageId]
  );

  const stageRituals = useMemo(
    () => GUIDED_RITUALS.filter((r) => r.stageId === activeStage.id),
    [activeStage.id]
  );

  const stageArtwork = JOURNEY_ARTWORK[activeStage.imageKey];

  const activeBrakes = useMemo(
    () => DUAL_CONTROL_BRAKES.filter((b) => state.activeBrakeIds.includes(b.id)),
    [state.activeBrakeIds]
  );
  const activeAccs = useMemo(
    () => DUAL_CONTROL_ACCELERATORS.filter((a) => state.activeAcceleratorIds.includes(a.id)),
    [state.activeAcceleratorIds]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6 rj-enter">
      {/* Header & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--rj-border)' }}>
        <div>
          <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
            خريطة التحوّل من {toArabicDigits(TRANSFORMATION_STAGES.length)} محطّات
          </p>
          <h1 className="font-display-ar text-2xl sm:text-3xl font-bold mt-1 rj-balance">
            مسار متدرّج من الأمان إلى التجدّد
          </h1>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="أدوات المحطّات">
          {[
            { id: 'path' as const, label: 'الخطوات الموجّهة', Icon: Sparkles },
            { id: 'compass' as const, label: 'المكابح والمحرّكات', Icon: SlidersHorizontal },
            { id: 'scenarios' as const, label: 'مسارات المساء', Icon: GitBranch },
          ].map(({ id, label, Icon }) => {
            const active = mode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(id)}
                className="min-h-[44px] px-4 rounded-full border text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                style={{
                  backgroundColor: active ? 'var(--rj-accent)' : 'var(--rj-surface-elevated)',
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

      {/* Mode 1: Guided 5-Stage Arc */}
      {mode === 'path' && (
        <div className="space-y-6">
          {/* Horizontal Stage Selector */}
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {TRANSFORMATION_STAGES.map((stage) => {
              const stageCount = GUIDED_RITUALS.filter((r) => r.stageId === stage.id);
              const doneCount = stageCount.filter((r) => state.completedRitualIds.includes(r.id)).length;
              const active = stage.id === activeStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => onSelectStage(stage.id)}
                  aria-pressed={active}
                  className="shrink-0 min-w-[148px] sm:flex-1 p-3.5 text-right rj-cut-tile border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--rj-accent)' : 'var(--rj-surface)',
                    borderColor: active ? 'var(--rj-accent)' : 'var(--rj-border)',
                    color: active ? 'var(--rj-accent-contrast)' : 'var(--rj-ink)',
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-bold opacity-90 rj-tabular">
                    <span>{toArabicDigits(stage.order)}</span>
                    <span>
                      {toArabicDigits(doneCount)}/{toArabicDigits(stageCount.length)}
                    </span>
                  </div>
                  <p className="text-sm font-bold mt-1.5 whitespace-nowrap">{stage.shortTitle}</p>
                </button>
              );
            })}
          </div>

          {/* Active Stage Banner */}
          <div
            className="grid grid-cols-1 md:grid-cols-[0.42fr_0.58fr] gap-0 overflow-hidden rj-cut-card border"
            style={{
              backgroundColor: 'var(--rj-surface-elevated)',
              borderColor: 'var(--rj-border-strong)',
              boxShadow: 'var(--rj-shadow-soft)',
            }}
          >
            <div className="h-52 md:h-auto min-h-[220px] relative">
              <img src={stageArtwork.src} alt={stageArtwork.alt} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 sm:p-7 flex flex-col justify-center">
              <p className="text-xs font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
                المحطة {toArabicDigits(activeStage.order)} · {activeStage.frameworkRef}
              </p>
              <h2 className="font-display-ar text-2xl sm:text-3xl font-bold mt-1.5 rj-balance">
                {activeStage.title}
              </h2>
              <p className="text-sm sm:text-[15px] leading-relaxed mt-2" style={{ color: 'var(--rj-ink-soft)' }}>
                {activeStage.tagline}
              </p>
              <p
                className="mt-4 pt-3 border-t text-xs sm:text-sm leading-relaxed"
                style={{ borderColor: 'var(--rj-border)', color: 'var(--rj-ink-muted)' }}
              >
                <strong>{activeStage.culturalNote.origin} ({activeStage.culturalNote.term}):</strong>{' '}
                {activeStage.culturalNote.meaning}
              </p>
              <p className="mt-2.5 text-xs sm:text-sm font-medium" style={{ color: 'var(--rj-accent-ink)' }}>
                سؤال التأمّل: {activeStage.reflectionPrompt}
              </p>
            </div>
          </div>

          {/* Stage Rituals List */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {stageRituals.map((ritual) => {
              const done = state.completedRitualIds.includes(ritual.id);
              const saved = state.bookmarkedRitualIds.includes(ritual.id);
              return (
                <article
                  key={ritual.id}
                  className="rj-cut-card border p-5 flex flex-col justify-between gap-4"
                  style={{
                    backgroundColor: 'var(--rj-surface)',
                    borderColor: done ? 'var(--rj-signal-green-ink)' : 'var(--rj-border)',
                    boxShadow: 'var(--rj-shadow-soft)',
                  }}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold rj-tabular" style={{ color: 'var(--rj-ink-muted)' }}>
                        {toArabicDigits(ritual.durationMinutes)} دقائق · {ritual.frameworkSource}
                      </p>
                      <button
                        type="button"
                        onClick={() => onToggleBookmarkRitual(ritual.id)}
                        aria-label={saved ? 'إزالة من المحفوظات' : 'حفظ الخطوة'}
                        aria-pressed={saved}
                        className="min-w-[40px] min-h-[40px] rounded-full border flex items-center justify-center shrink-0 cursor-pointer"
                        style={{
                          borderColor: saved ? 'var(--rj-accent)' : 'var(--rj-border)',
                          color: saved ? 'var(--rj-accent-ink)' : 'var(--rj-ink-soft)',
                        }}
                      >
                        <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
                      </button>
                    </div>
                    <h3 className="font-display-ar text-xl font-bold leading-snug mt-2">
                      {ritual.title}
                    </h3>
                    <p className="text-sm leading-relaxed mt-2" style={{ color: 'var(--rj-ink-soft)' }}>
                      {ritual.whyItMatters}
                    </p>
                    <ol className="mt-3 space-y-2 text-sm leading-relaxed">
                      {ritual.steps.map((s, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-bold rj-tabular shrink-0" style={{ color: 'var(--rj-accent-ink)' }}>
                            {toArabicDigits(idx + 1)}.
                          </span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="pt-3 border-t space-y-3" style={{ borderColor: 'var(--rj-border)' }}>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--rj-accent-ink)' }}>
                      «{ritual.closingPhrase}»
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleCompleteRitual(ritual.id)}
                      className="w-full min-h-[44px] rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: done ? 'var(--rj-signal-green-bg)' : 'var(--rj-accent)',
                        color: done ? 'var(--rj-signal-green-ink)' : 'var(--rj-accent-contrast)',
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>{done ? 'أتممتِها' : 'تحديد كمُنجَزة'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Mode 2: Dual Control Brakes & Accelerators Board */}
      {mode === 'compass' && (
        <div className="space-y-6">
          <div
            className="rj-cut-card border p-5 sm:p-6"
            style={{
              backgroundColor: 'var(--rj-surface-elevated)',
              borderColor: 'var(--rj-border-strong)',
            }}
          >
            <h2 className="font-display-ar text-xl sm:text-2xl font-bold">
              خريطة الفرامل والمحرّكات (Dual Control)
            </h2>
            <p className="text-sm leading-relaxed mt-1.5" style={{ color: 'var(--rj-ink-soft)' }}>
              اختاري ما يبطئ راحتكِ اليوم (الفرامل)، وما يشعل دفئكِ وطمأنينتكِ (المحرّكات). أحياناً يكفي تخفيف فرملة واحدة قبل أي محاولة جديدة.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section aria-label="الفرامل اليومية" className="space-y-3">
              <h3 className="font-display-ar text-lg font-bold flex items-center justify-between">
                <span>ما يبطئ قربي اليوم</span>
                <span className="text-xs font-medium rj-tabular" style={{ color: 'var(--rj-ink-muted)' }}>
                  {toArabicDigits(activeBrakes.length)} مختار
                </span>
              </h3>
              {DUAL_CONTROL_BRAKES.map((item) => {
                const selected = state.activeBrakeIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onToggleBrake(item.id)}
                    className="w-full p-4 text-right rj-cut-tile border cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--rj-signal-amber-bg)' : 'var(--rj-surface)',
                      borderColor: selected ? 'var(--rj-signal-amber-ink)' : 'var(--rj-border)',
                      color: selected ? 'var(--rj-signal-amber-ink)' : 'var(--rj-ink)',
                    }}
                  >
                    <p className="text-sm font-bold">{item.label}</p>
                    <p className="text-xs mt-1 leading-relaxed opacity-90">{item.insight}</p>
                    {selected && (
                      <p className="text-xs font-bold mt-2 pt-2 border-t border-current/20">
                        خطوة لطيفة: {item.gentleShift}
                      </p>
                    )}
                  </button>
                );
              })}
            </section>

            <section aria-label="المحرّكات الدافئة" className="space-y-3">
              <h3 className="font-display-ar text-lg font-bold flex items-center justify-between">
                <span>ما يعيد دفئي وشوقي</span>
                <span className="text-xs font-medium rj-tabular" style={{ color: 'var(--rj-ink-muted)' }}>
                  {toArabicDigits(activeAccs.length)} مختار
                </span>
              </h3>
              {DUAL_CONTROL_ACCELERATORS.map((item) => {
                const selected = state.activeAcceleratorIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onToggleAccelerator(item.id)}
                    className="w-full p-4 text-right rj-cut-tile border cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--rj-accent-soft)' : 'var(--rj-surface)',
                      borderColor: selected ? 'var(--rj-accent)' : 'var(--rj-border)',
                      color: selected ? 'var(--rj-accent-ink)' : 'var(--rj-ink)',
                    }}
                  >
                    <p className="text-sm font-bold">{item.label}</p>
                    <p className="text-xs mt-1 leading-relaxed opacity-90">{item.insight}</p>
                    {selected && (
                      <p className="text-xs font-bold mt-2 pt-2 border-t border-current/20">
                        اقتراح لليوم: {item.gentleShift}
                      </p>
                    )}
                  </button>
                );
              })}
            </section>
          </div>
        </div>
      )}

      {/* Mode 3: Branching Evening Scenarios */}
      {mode === 'scenarios' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {BRANCHING_SCENARIOS.map((scn) => {
            const pickedId = chosenMap[scn.id];
            const pickedChoice = scn.choices.find((c) => c.id === pickedId) ?? null;
            return (
              <article
                key={scn.id}
                className="rj-cut-card border p-5 sm:p-6 flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: 'var(--rj-surface-elevated)',
                  borderColor: 'var(--rj-border-strong)',
                  boxShadow: 'var(--rj-shadow-soft)',
                }}
              >
                <div>
                  <p className="text-xs font-bold" style={{ color: 'var(--rj-ink-muted)' }}>
                    {scn.setting}
                  </p>
                  <h3 className="font-display-ar text-xl font-bold mt-1">{scn.title}</h3>
                  <p className="text-sm leading-relaxed mt-2" style={{ color: 'var(--rj-ink-soft)' }}>
                    {scn.prompt}
                  </p>

                  <div className="mt-4 space-y-2.5">
                    {scn.choices.map((choice) => {
                      const active = pickedId === choice.id;
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectScenarioChoice(scn.id, choice.id)}
                          className="w-full min-h-[48px] p-3.5 text-right rounded-xl border text-sm font-bold cursor-pointer transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--rj-accent)' : 'var(--rj-surface)',
                            borderColor: active ? 'var(--rj-accent)' : 'var(--rj-border)',
                            color: active ? 'var(--rj-accent-contrast)' : 'var(--rj-ink)',
                          }}
                        >
                          {choice.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {pickedChoice && (
                  <div
                    className="pt-4 border-t space-y-3 rj-enter"
                    style={{ borderColor: 'var(--rj-border)' }}
                  >
                    <p className="text-sm font-bold" style={{ color: 'var(--rj-accent-ink)' }}>
                      {pickedChoice.outcomeTitle}
                    </p>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--rj-ink-soft)' }}>
                      {pickedChoice.outcomeBody}
                    </p>
                    <blockquote
                      className="p-3.5 rounded-xl text-sm leading-relaxed"
                      style={{
                        backgroundColor: 'var(--rj-surface-tint)',
                        color: 'var(--rj-ink)',
                      }}
                    >
                      «{pickedChoice.whisperToSay}»
                    </blockquote>
                    <button
                      type="button"
                      onClick={() =>
                        onSaveTicket({
                          mood: pickedChoice.ticketMood,
                          pace: pickedChoice.ticketPace,
                          setting: scn.setting,
                          opener: pickedChoice.whisperToSay,
                          note: scn.title,
                        })
                      }
                      className="min-h-[44px] px-4 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      style={{
                        borderColor: 'var(--rj-border-strong)',
                        backgroundColor: 'var(--rj-surface)',
                        color: 'var(--rj-accent-ink)',
                      }}
                    >
                      <Ticket className="w-4 h-4" aria-hidden="true" />
                      <span>حفظ كتذكرة ليلة في محفوظاتي</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
