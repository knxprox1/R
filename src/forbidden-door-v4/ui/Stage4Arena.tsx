/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 5: Stage 4 «حلبة الجنون» Arena Hub + Drill Runner + Live Incremental
 *          7-Card Personal Fingerprint Dossier & Warning-Gated Local Print Summary.
 *
 * Guarantees:
 * - Zero Choice Paralysis Hub (Smart Hero Card + 4 Collapsible Wings + Live Fingerprint)
 * - Zero gamification (no XP, no streaks, no red failure marks)
 * - Hard clinical safety blocks (Trauma Guard, Full-Stop, Outer-Only)
 * - Live 7-Card Fingerprint available from Drill 1 (zero 100% completion prison)
 */

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FileText,
  Lock,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Sparkles,
  Wind,
  X,
} from 'lucide-react';
import type {
  ArenaWingId,
  DifferentialDiagnosisResult,
  DrillCompletionRecord,
  DrillId,
  HydratedArenaContext,
  PersonalFingerprintDossier,
  TemplateStatePayload,
} from '../data/types.ts';
import {
  ARENA_DRILLS,
  ARENA_DRILLS_BY_ID,
  ARENA_TRACKS_BY_ID,
  ARENA_WINGS,
  DRILL_STATUS_LABELS,
  type ArenaDrillDefinition,
} from '../data/stage4Data.ts';
import { SENSORY_STATIONS_META } from '../data/stage2Data.ts';
import {
  buildLocalPrintSummary,
  UNENCRYPTED_PRINT_PRIVACY_WARNING,
} from '../data/vault.ts';
import {
  AUTONOMIC_ROOM_VOICE,
  BOUNDARY_ROOM_VOICE,
  BRAKE_ROOM_VOICE_LABELS,
  getForbiddenDoorTheme,
  SENSORY_RATING_LABELS,
  toArabicDigits,
  usePrefersReducedMotion,
} from './themeTokens.ts';
import { DrillTemplateRenderer, MidDrillCalmEscape } from './ArenaTemplates.tsx';

export interface Stage4ArenaProps {
  candlelightMode: boolean;
  reducedMotion?: boolean;
  gentleArenaFraming?: boolean;
  silentVoiceMode: boolean;
  onToggleSilentVoice: () => void;
  diagnosis: DifferentialDiagnosisResult;
  hydratedContext: HydratedArenaContext;
  arenaDrills: Partial<Record<DrillId, DrillCompletionRecord>>;
  dossier: PersonalFingerprintDossier;
  onSaveDrillRecord: (record: DrillCompletionRecord) => void;
  onOpenRecheck?: () => void;
  onBackToStage3?: () => void;
  onScrollTop?: () => void;
}

const VAGAL_POST_LABELS = {
  melted: 'ذاب الشدّ ولان الحوض',
  eased: 'خفّ التوتر قليلاً',
  tense: 'ما زال هناك شدّ يحتاج بطئاً',
  numb: 'تجمّد صامت يحتاج احتواءً وتوقفاً',
} as const;

export const Stage4Arena: React.FC<Stage4ArenaProps> = ({
  candlelightMode,
  reducedMotion,
  gentleArenaFraming = false,
  silentVoiceMode,
  onToggleSilentVoice,
  diagnosis,
  hydratedContext,
  arenaDrills,
  dossier,
  onSaveDrillRecord,
  onOpenRecheck,
  onBackToStage3,
  onScrollTop,
}) => {
  const t = useMemo(() => getForbiddenDoorTheme(candlelightMode), [candlelightMode]);
  const isReducedMotion = usePrefersReducedMotion(reducedMotion);
  const arenaName = gentleArenaFraming ? 'مساحة التدريب الفردي الآمنة' : 'حلبة الجنون';

  const [subView, setSubView] = useState<'hub' | 'drill' | 'dossier'>('hub');
  const [activeDrillId, setActiveDrillId] = useState<DrillId | null>(null);
  const [calmEscapeOpen, setCalmEscapeOpen] = useState(false);
  const [showPrintWarning, setShowPrintWarning] = useState(false);
  const [lastSavedDrillTitle, setLastSavedDrillTitle] = useState<string | null>(null);

  // Draft state inside active drill before saving completion
  const [draftPayload, setDraftPayload] = useState<TemplateStatePayload | undefined>(
    undefined
  );
  const [draftSecondaryPayload, setDraftSecondaryPayload] = useState<
    TemplateStatePayload | undefined
  >(undefined);
  const [draftNote, setDraftNote] = useState<string>('');

  const blockedSet = useMemo(() => {
    const set = new Set<DrillId>(diagnosis.blockedDrillIds);
    for (const d of ARENA_DRILLS) {
      if (diagnosis.safetyOverrides.flag_trauma_coercion && d.blockedByTrauma) {
        set.add(d.id);
      }
      if (hydratedContext.boundaryTier === 'full-stop' && d.blockedByFullStop) {
        set.add(d.id);
      }
      if (diagnosis.religiousFullStopLock && d.excludesReligiousFullStop) {
        set.add(d.id);
      }
    }
    return set;
  }, [diagnosis, hydratedContext.boundaryTier]);

  // Smart Hero Drill: pick recommendedFirstDrill if not done & not blocked, else first uncompleted in recommended tracks
  const smartHeroDrill = useMemo<ArenaDrillDefinition>(() => {
    const firstRec = ARENA_DRILLS_BY_ID[diagnosis.recommendedFirstDrill];
    if (
      firstRec &&
      !blockedSet.has(firstRec.id) &&
      arenaDrills[firstRec.id]?.status !== 'completed'
    ) {
      return firstRec;
    }
    for (const trackId of diagnosis.recommendedArenaTracks) {
      const track = ARENA_TRACKS_BY_ID[trackId];
      if (!track) continue;
      for (const id of track.drillIds) {
        if (!blockedSet.has(id) && arenaDrills[id]?.status !== 'completed') {
          return ARENA_DRILLS_BY_ID[id];
        }
      }
    }
    return ARENA_DRILLS.find((d) => !blockedSet.has(d.id)) ?? ARENA_DRILLS[0];
  }, [diagnosis, blockedSet, arenaDrills]);

  // Expand only the wing of the smartHeroDrill by default (Zero Choice Paralysis)
  const [openWings, setOpenWings] = useState<Record<ArenaWingId, boolean>>(() => ({
    W1: smartHeroDrill.wingId === 'W1',
    W2: smartHeroDrill.wingId === 'W2',
    W3: smartHeroDrill.wingId === 'W3',
    W4: smartHeroDrill.wingId === 'W4',
  }));

  const openDrill = (drillId: DrillId) => {
    if (blockedSet.has(drillId)) return;
    const existing = arenaDrills[drillId];
    setActiveDrillId(drillId);
    setDraftPayload(existing?.payload);
    setDraftSecondaryPayload(existing?.secondaryPayload);
    setDraftNote(existing?.optionalPrivateNote ?? '');
    setLastSavedDrillTitle(null);
    setSubView('drill');
    onScrollTop?.();
  };

  const handleCompleteDrill = () => {
    if (!activeDrillId) return;
    const savedTitle = ARENA_DRILLS_BY_ID[activeDrillId]?.title ?? null;
    onSaveDrillRecord({
      drillId: activeDrillId,
      status: 'completed',
      payload: draftPayload,
      secondaryPayload: draftSecondaryPayload,
      optionalPrivateNote: draftNote.trim() || undefined,
      updatedAt: Date.now(),
    });
    setLastSavedDrillTitle(savedTitle);
    setSubView('hub');
    setActiveDrillId(null);
    onScrollTop?.();
  };

  const handleSkipDrill = () => {
    if (!activeDrillId) return;
    onSaveDrillRecord({
      drillId: activeDrillId,
      status: 'skipped-by-choice',
      updatedAt: Date.now(),
    });
    setLastSavedDrillTitle(null);
    setSubView('hub');
    setActiveDrillId(null);
    onScrollTop?.();
  };

  const handleLocalPrint = () => {
    setShowPrintWarning(false);
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  // ── Sub-View 1: Active Drill Runner ────────────────────────────────────────
  if (subView === 'drill' && activeDrillId) {
    const drill = ARENA_DRILLS_BY_ID[activeDrillId];
    const track = ARENA_TRACKS_BY_ID[drill.trackId];

    return (
      <section
        dir="rtl"
        className={`w-full min-h-full flex flex-col justify-between ${t.canvas}`}
      >
        <MidDrillCalmEscape
          open={calmEscapeOpen}
          t={t}
          reducedMotion={isReducedMotion}
          onClose={() => setCalmEscapeOpen(false)}
        />

        <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-8 lg:pb-12 space-y-6">
          {/* Top Drill Utility Row with constant «دقيقة هدوء» button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setSubView('hub');
                setActiveDrillId(null);
                onScrollTop?.();
              }}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 ${t.secondaryBtn}`}
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>العودة إلى ساحة {arenaName}</span>
            </button>

            <button
              type="button"
              onClick={() => setCalmEscapeOpen(true)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${t.secondaryBtn}`}
            >
              <Wind className="w-4 h-4" aria-hidden="true" />
              <span>دقيقة هدوء</span>
            </button>
          </div>

          <article className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-7 space-y-6`}>
            <header className="space-y-2 border-b pb-4 border-current/10">
              <p className={`text-xs font-medium ${t.accentText}`}>
                {track.title} · قرابة {toArabicDigits(drill.durationMinutes)} دقائق
              </p>
              <h1 className={`font-display-ar text-xl sm:text-2xl font-bold leading-snug ${t.inkPrimary}`}>
                {drill.title}
              </h1>
              <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                {drill.goalLine}
              </p>
              <p className={`text-xs leading-relaxed ${t.inkMuted}`}>
                {drill.prepHint}
              </p>
            </header>

            <DrillTemplateRenderer
              drill={drill}
              hydratedContext={hydratedContext}
              t={t}
              reducedMotion={isReducedMotion}
              silentVoiceMode={silentVoiceMode}
              onToggleSilentVoice={onToggleSilentVoice}
              initialPayload={draftPayload}
              initialSecondaryPayload={draftSecondaryPayload}
              initialPrivateNote={draftNote}
              onPayloadChange={setDraftPayload}
              onSecondaryPayloadChange={setDraftSecondaryPayload}
              onPrivateNoteChange={setDraftNote}
            />
          </article>

          {/* Desktop Action Row */}
          <div className="hidden lg:flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleSkipDrill}
              className={`min-h-[48px] px-5 py-3 rounded-xl text-sm font-medium inline-flex items-center gap-2 ${t.secondaryBtn}`}
            >
              <SkipForward className="w-4 h-4" aria-hidden="true" />
              <span>تجاوز التمرين باختياركِ</span>
            </button>

            <button
              type="button"
              onClick={handleCompleteDrill}
              className={`min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2 ${t.primaryBtn}`}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>حفظ في بصمتكِ الشخصية</span>
            </button>
          </div>
        </div>

        {/* Mobile Sticky Thumb-Zone Bar */}
        <div
          className={`sticky bottom-0 inset-x-0 z-30 lg:hidden ${t.stickyBar} px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))]`}
        >
          <div className="max-w-xl mx-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleSkipDrill}
              className={`min-h-[46px] px-3.5 py-2 rounded-xl text-xs font-medium ${t.secondaryBtn}`}
            >
              تجاوز باختياركِ
            </button>
            <button
              type="button"
              onClick={handleCompleteDrill}
              className={`flex-1 min-h-[46px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-1.5 ${t.primaryBtn}`}
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>حفظ في بصمتكِ</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ── Sub-View 2: Live Incremental 7-Card Personal Fingerprint Dossier ───────
  if (subView === 'dossier') {
    const cards = dossier.cards;
    const printSummary = buildLocalPrintSummary(dossier);

    return (
      <section
        dir="rtl"
        className={`w-full min-h-[78vh] ${t.canvas} print:bg-white print:text-black print:min-h-0 px-4 sm:px-6 py-8 sm:py-10 print:p-0`}
      >
        {/* Clean Ink-Friendly White Print Layout (hidden on screen, active on window.print()) */}
        <article
          aria-label="نسخة الطباعة المحلية لوثيقة البصمة الشخصية"
          className="hidden print:block bg-white text-black p-6 space-y-5 text-right"
        >
          <header className="border-b border-black/20 pb-3 space-y-1.5">
            <h1 className="font-display-ar text-2xl font-bold text-black">
              {printSummary.headline}
            </h1>
            <p className="text-xs text-black/75 leading-relaxed">
              {printSummary.privacyWarning}
            </p>
          </header>
          <div className="space-y-4">
            {printSummary.sections.map((sec, idx) => (
              <section key={idx} className="space-y-1.5 break-inside-avoid">
                <h2 className="text-base font-bold text-black">
                  {toArabicDigits(idx + 1)} · {sec.title}
                </h2>
                <ul className="space-y-1 text-sm text-black/90 pr-3">
                  {sec.items.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </article>

        <div className="max-w-4xl mx-auto space-y-6 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setSubView('hub');
                onScrollTop?.();
              }}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium inline-flex items-center gap-2 ${t.secondaryBtn}`}
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>العودة إلى {arenaName}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowPrintWarning(true)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 ${t.secondaryBtn}`}
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>نسخة قراءة وطباعة محلية</span>
            </button>
          </div>

          {/* Warning-Gated Local Print Confirmation */}
          {showPrintWarning && (
            <div
              className={`rounded-2xl border ${t.warningBorder} ${t.warningSurface} p-5 space-y-3`}
            >
              <div className="flex items-start gap-2.5">
                <ShieldAlert className={`w-5 h-5 shrink-0 mt-0.5 ${t.warningText}`} aria-hidden="true" />
                <p className={`text-sm leading-relaxed ${t.warningText}`}>
                  {UNENCRYPTED_PRINT_PRIVACY_WARNING}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleLocalPrint}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold ${t.primaryBtn}`}
                >
                  أفهم ذلك · فتح نافذة الطباعة المحلية ({toArabicDigits(printSummary.sections.length)} أقسام)
                </button>
                <button
                  type="button"
                  onClick={() => setShowPrintWarning(false)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium ${t.secondaryBtn}`}
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}

          <header className="space-y-2 border-b pb-5 border-current/10">
            <div className={`flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold ${t.accentText}`}>
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>وثيقة البصمة الشخصية للتحرر</span>
              <span aria-hidden="true">·</span>
              <span className={t.inkMuted}>
                تتحدّث تلقائياً ({toArabicDigits(dossier.completedDrillsCount)} تمارين مكتملة)
              </span>
            </div>
            <h1 className={`font-display-ar text-2xl sm:text-3xl font-bold ${t.inkPrimary}`}>
              {dossier.isIntegratedCrown
                ? 'بصمتكِ الشخصية المتكاملة · سيادة ووضوح'
                : 'بصمتكِ الحية المتراكمة'}
            </h1>
            {dossier.isIntegratedCrown && (
              <p className={`inline-flex items-center gap-1.5 text-sm font-medium ${t.accentText}`}>
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>تُوّجت بإنجاز التحدي المركّب الختامي وتبقى مفتوحة للتحديث متى شئتِ.</span>
              </p>
            )}
          </header>

          {/* 7 Structured Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Card 1: pattern_evolution */}
            <article className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 space-y-2`}>
              <p className={`text-xs font-semibold ${t.accentText}`}>١ · النمط والوعي والتحوّل</p>
              <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
                {cards.pattern_evolution.mirrorHeadline}
              </h2>
              <p className={`text-xs ${t.inkMuted}`}>
                لقطات إعادة المعايرة الزمنية المسجّلة: {toArabicDigits(cards.pattern_evolution.recheckCount)}
              </p>
            </article>

            {/* Card 2: brakes_autonomic */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-2.5`}>
              <p className={`text-xs font-semibold ${t.accentText}`}>٢ · المكابح وبصمة الجهاز العصبي</p>
              <h2 className={`text-sm font-bold ${t.inkPrimary}`}>
                {AUTONOMIC_ROOM_VOICE[cards.brakes_autonomic.autonomicState].label}
              </h2>
              {cards.brakes_autonomic.tensionZones.length > 0 && (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  بؤر الشدّ المرصودة: {cards.brakes_autonomic.tensionZones.join(' · ')}
                </p>
              )}
              {cards.brakes_autonomic.protectorNeed && (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  حاجة الجزء الحارس: {cards.brakes_autonomic.protectorNeed}
                </p>
              )}
              {cards.brakes_autonomic.activeBrakes.length > 0 && (
                <p className={`text-xs leading-relaxed ${t.inkMuted}`}>
                  المكابح الأبرز:{' '}
                  {cards.brakes_autonomic.activeBrakes
                    .slice(0, 3)
                    .map((b) => BRAKE_ROOM_VOICE_LABELS[b].title)
                    .join(' · ')}
                </p>
              )}
            </article>

            {/* Card 3: prep_vagal_routine */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-2.5`}>
              <p className={`text-xs font-semibold ${t.accentText}`}>٣ · روتين التهيئة والتنفس والفكّ</p>
              <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                {cards.prep_vagal_routine.atmosphereChips.length > 0
                  ? cards.prep_vagal_routine.atmosphereChips.join(' · ')
                  : 'لم تُحدَّد عناصر تهيئة إضافية بعد (يمكنكِ إضافتها من المسار ٥).'}
              </p>
              {cards.prep_vagal_routine.vagalPostState && (
                <p className={`text-xs font-medium ${t.accentText}`}>
                  استجابة الجسد بعد تنفّس ٤–٦:{' '}
                  {VAGAL_POST_LABELS[cards.prep_vagal_routine.vagalPostState]}
                </p>
              )}
            </article>

            {/* Card 4: sensory_safety_aftercare */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-2.5`}>
              <p className={`text-xs font-semibold ${t.accentText}`}>
                ٤ · الطيف الحسي والوقاية و١٥ دقيقة بعد اللقاء
              </p>
              <p className={`text-xs ${t.inkMuted}`}>
                النطاق المعتمد: {cards.sensory_safety_aftercare.allowedMaxStation === 5 ? 'المحطات الخمس الخارجية فقط' : 'الطيف السباعي الكامل وفق اختياركِ'}
              </p>
              {Object.keys(cards.sensory_safety_aftercare.stationRatings).length > 0 && (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  {SENSORY_STATIONS_META.filter(
                    (s) =>
                      s.id <= cards.sensory_safety_aftercare.allowedMaxStation &&
                      cards.sensory_safety_aftercare.stationRatings[s.id]
                  )
                    .map(
                      (s) =>
                        `${s.title}: ${
                          SENSORY_RATING_LABELS[
                            cards.sensory_safety_aftercare.stationRatings[s.id]!
                          ]
                        }`
                    )
                    .join(' · ')}
                </p>
              )}
              {cards.sensory_safety_aftercare.safetyChecklist.length > 0 && (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  قائمة السلامة والوقاية: {cards.sensory_safety_aftercare.safetyChecklist.join(' · ')}
                </p>
              )}
              {cards.sensory_safety_aftercare.aftercareRitual.length > 0 && (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  طقس ما بعد اللقاء: {cards.sensory_safety_aftercare.aftercareRitual.join(' · ')}
                </p>
              )}
            </article>

            {/* Card 5: comfort_lexicon */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-2.5`}>
              <p className={`text-xs font-semibold ${t.accentText}`}>٥ · المعجم اللغوي المريح</p>
              {cards.comfort_lexicon.preferredPhrase && (
                <p className={`text-sm font-medium ${t.inkPrimary}`}>
                  {cards.comfort_lexicon.preferredPhrase}
                </p>
              )}
              {cards.comfort_lexicon.comfortableTerms.length > 0 ? (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  مريح الآن: {cards.comfort_lexicon.comfortableTerms.join(' · ')}
                </p>
              ) : (
                !cards.comfort_lexicon.preferredPhrase && (
                  <p className={`text-xs ${t.inkMuted}`}>
                    تتجمّع هنا عباراتكِ المختارة تلقائياً من المسار ٣.
                  </p>
                )
              )}
              {cards.comfort_lexicon.secretL6Notes.length > 0 && (
                <p className={`text-xs leading-relaxed ${t.accentText}`}>
                  تدويناتكِ السرية المشفّرة: {cards.comfort_lexicon.secretL6Notes.join(' · ')}
                </p>
              )}
            </article>

            {/* Card 6: fantasy_reality_split */}
            <article className={`rounded-2xl border ${t.border} ${t.surface} p-5 space-y-2.5`}>
              <p className={`text-xs font-semibold ${t.accentText}`}>٦ · مسرح الخيال المفرز عن الواقع</p>
              {cards.fantasy_reality_split.sceneChips.length > 0 && (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  عناصر المشهد: {cards.fantasy_reality_split.sceneChips.join(' · ')}
                </p>
              )}
              {cards.fantasy_reality_split.fantasyOnlyItems.length > 0 && (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  للخيال فقط: {cards.fantasy_reality_split.fantasyOnlyItems.join(' · ')}
                </p>
              )}
              {cards.fantasy_reality_split.readinessBridgeItems.length > 0 && (
                <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                  مساحة الاستعداد المشروط: {cards.fantasy_reality_split.readinessBridgeItems.join(' · ')}
                </p>
              )}
              {cards.fantasy_reality_split.sceneChips.length === 0 &&
                cards.fantasy_reality_split.fantasyOnlyItems.length === 0 && (
                  <p className={`text-xs ${t.inkMuted}`}>
                    تُحفظ هنا خياراتكِ من استوديو الخيال (المسار ٤) دون أي إلزام بالواقع.
                  </p>
                )}
            </article>

            {/* Card 7: voice_boundaries_vault */}
            <article className={`md:col-span-2 rounded-2xl border ${t.borderStrong} ${t.surface} p-5 space-y-2.5`}>
              <p className={`text-xs font-semibold ${t.accentText}`}>٧ · حافظة الصوت والحدود وإشارة الأمان</p>
              <p className={`text-sm font-bold ${t.inkPrimary}`}>
                {BOUNDARY_ROOM_VOICE[cards.voice_boundaries_vault.boundaryTier].label}
              </p>
              {cards.voice_boundaries_vault.silentFreezeSignal && (
                <p className={`text-sm leading-relaxed ${t.accentText}`}>
                  الإشارة الجسدية الصامتة حال التجمّد: {cards.voice_boundaries_vault.silentFreezeSignal}
                </p>
              )}
              {cards.voice_boundaries_vault.savedPhrases.length > 0 ? (
                <ul className={`space-y-1.5 text-sm leading-relaxed ${t.inkSecondary}`}>
                  {cards.voice_boundaries_vault.savedPhrases.map((p, idx) => (
                    <li key={idx}>• {p}</li>
                  ))}
                </ul>
              ) : (
                <p className={`text-xs ${t.inkMuted}`}>
                  تُحفظ هنا صياغات الرفض والإبطاء والطلبات من المسار ٨.
                </p>
              )}
            </article>
          </div>
        </div>
      </section>
    );
  }

  // ── Sub-View 3: Zero Choice Paralysis Arena Hub ────────────────────────────
  return (
    <section
      dir="rtl"
      className={`w-full min-h-[78vh] ${t.canvas} px-4 sm:px-6 py-7 sm:py-10`}
    >
      <div className="max-w-5xl mx-auto space-y-7">
        {/* Clean Editorial Hub Header */}
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b pb-5 border-current/10">
          <div className="space-y-1.5">
            <p className={`text-xs sm:text-sm font-medium ${t.accentText}`}>
              المرحلة الرابعة · {arenaName} · ٤ أجنحة و٩ مسارات فردية لكِ وحدكِ
            </p>
            <h1 className={`font-display-ar text-2xl sm:text-3xl font-bold ${t.inkPrimary}`}>
              مساحتكِ التطبيقية لإعادة التوصيل والسيادة
            </h1>
            <p className={`text-sm ${t.inkMuted}`}>
              أنجزتِ {toArabicDigits(dossier.completedDrillsCount)} من ٢٧ تمريناً · لكِ حرية الترتيب أو التجاوز بلا أي التزام.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSubView('dossier');
                onScrollTop?.();
              }}
              className={`min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 ${t.secondaryBtn}`}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>وثيقة بصمتكِ الحية (٧ بطاقات)</span>
            </button>

            {onOpenRecheck && (
              <button
                type="button"
                onClick={onOpenRecheck}
                className={`min-h-[46px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 ${t.secondaryBtn}`}
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>إعادة معايرة (٥ دقائق)</span>
              </button>
            )}
          </div>
        </header>

        {/* Warm Non-Gamified Post-Drill Affirmation Banner */}
        {lastSavedDrillTitle && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-2xl border ${t.borderStrong} ${t.calmNoteSurface} p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
          >
            <div className="space-y-1">
              <p className={`text-xs font-semibold ${t.accentText}`}>
                تم حفظ بصمتكِ من هذا التمرين بأمان
              </p>
              <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>
                أُضيفت تفاصيل «{lastSavedDrillTitle}» تلقائياً إلى وثيقة بصمتكِ الحية؛ خطوة هادئة تملكها سيادتكِ وحدكِ.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSubView('dossier');
                  onScrollTop?.();
                }}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 ${t.primaryBtn}`}
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>معاينة بصمتكِ المحدّثة</span>
              </button>
              <button
                type="button"
                onClick={() => setLastSavedDrillTitle(null)}
                aria-label="إغلاق رسالة التأكيد"
                className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center ${t.ghostBtn}`}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* Layer 1: Smart Hero Card («خطوتكِ المقترحة الآن») */}
        <article className={`rounded-2xl border ${t.borderStrong} ${t.surface} p-5 sm:p-7 space-y-4`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${t.accentText}`}>
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>خطوتكِ المقترحة الآن بناءً على خريطتكِ</span>
            </span>
            <span className={`inline-flex items-center gap-1 text-xs ${t.inkMuted}`}>
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>قرابة {toArabicDigits(smartHeroDrill.durationMinutes)} دقائق</span>
            </span>
          </div>

          <div className="space-y-1.5">
            <h2 className={`font-display-ar text-xl sm:text-2xl font-bold leading-snug ${t.inkPrimary}`}>
              {smartHeroDrill.title}
            </h2>
            <p className={`text-sm sm:text-[15px] leading-relaxed ${t.inkSecondary}`}>
              {smartHeroDrill.goalLine}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => openDrill(smartHeroDrill.id)}
              className={`min-h-[48px] px-6 py-3 rounded-xl text-sm sm:text-base font-semibold inline-flex items-center gap-2 ${t.primaryBtn}`}
            >
              <span>ابدئي هذا التمرين الآن</span>
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            {diagnosis.safetyGuidanceNote && (
              <span className={`inline-flex items-center gap-1.5 text-xs ${t.accentText}`}>
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>حواجز الأمان مفعّلة تلقائياً في هذه الساحة</span>
              </span>
            )}
          </div>
        </article>

        {/* Layer 2: 4 Collapsible Wings -> 9 Tracks -> 27 Drills */}
        <div className="space-y-3.5">
          {ARENA_WINGS.map((wing) => {
            const isOpen = openWings[wing.id];
            const wingDrills = wing.trackIds.flatMap(
              (tid) => ARENA_TRACKS_BY_ID[tid].drillIds
            );
            const completedInWing = wingDrills.filter(
              (id) => arenaDrills[id]?.status === 'completed'
            ).length;

            return (
              <div
                key={wing.id}
                className={`rounded-2xl border ${t.border} ${t.surface} overflow-hidden`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setOpenWings((prev) => ({ ...prev, [wing.id]: !prev[wing.id] }))
                  }
                  className={`w-full min-h-[64px] px-5 py-4 text-right flex items-center justify-between gap-4 hover:opacity-95 transition-opacity`}
                >
                  <div className="space-y-0.5">
                    <h2 className={`font-display-ar text-lg font-bold ${t.inkPrimary}`}>
                      {wing.title}
                    </h2>
                    <p className={`text-xs sm:text-sm ${t.inkSecondary}`}>
                      {wing.subtitle} · أُنجز {toArabicDigits(completedInWing)} من{' '}
                      {toArabicDigits(wingDrills.length)}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className={`w-5 h-5 shrink-0 ${t.accentText}`} aria-hidden="true" />
                  ) : (
                    <ChevronDown className={`w-5 h-5 shrink-0 ${t.inkMuted}`} aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div className={`px-4 sm:px-5 pb-5 pt-2 border-t ${t.border} space-y-5`}>
                    {wing.trackIds.map((trackId) => {
                      const track = ARENA_TRACKS_BY_ID[trackId];
                      const isRecommendedTrack =
                        diagnosis.recommendedArenaTracks.includes(trackId);
                      return (
                        <div key={track.id} className="space-y-2.5">
                          <div className="space-y-0.5 pt-1">
                            <p className={`text-sm font-bold ${t.inkPrimary}`}>
                              {track.title}
                              {isRecommendedTrack && (
                                <span className={`mr-2 text-xs font-medium ${t.accentText}`}>
                                  · مرشّح لخريطتكِ
                                </span>
                              )}
                            </p>
                            <p className={`text-xs ${t.inkMuted}`}>{track.goal}</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                            {track.drillIds.map((drillId) => {
                              const drill = ARENA_DRILLS_BY_ID[drillId];
                              const isBlocked = blockedSet.has(drillId);
                              const status = arenaDrills[drillId]?.status ?? 'not-started';

                              return (
                                <button
                                  key={drillId}
                                  type="button"
                                  disabled={isBlocked}
                                  onClick={() => openDrill(drillId)}
                                  className={`min-h-[104px] p-4 rounded-xl border text-right flex flex-col justify-between gap-2.5 transition-colors disabled:opacity-55 disabled:cursor-not-allowed ${
                                    status === 'completed'
                                      ? t.activeCard
                                      : t.inactiveCard
                                  }`}
                                >
                                  <div className="space-y-1">
                                    <p className={`text-sm font-bold leading-snug ${t.inkPrimary}`}>
                                      {drill.title}
                                    </p>
                                    <p className={`text-xs leading-relaxed ${t.inkMuted}`}>
                                      {isBlocked
                                        ? 'محجوب تلقائياً لحماية حدودكِ وأمانكِ'
                                        : `قرابة ${toArabicDigits(drill.durationMinutes)} دقائق`}
                                    </p>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 text-xs font-medium">
                                    <span className={status === 'completed' ? t.accentText : t.inkMuted}>
                                      {isBlocked ? (
                                        <span className="inline-flex items-center gap-1">
                                          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                          <span>محمي</span>
                                        </span>
                                      ) : (
                                        DRILL_STATUS_LABELS[status]
                                      )}
                                    </span>
                                    {!isBlocked && (
                                      <Compass className={`w-3.5 h-3.5 ${t.accentText}`} aria-hidden="true" />
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {onBackToStage3 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onBackToStage3}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 ${t.secondaryBtn}`}
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
              <span>مراجعة وحدات المعرفة (المرحلة الثالثة)</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
