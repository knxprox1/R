/**
 * الفصل ٥: الدليل، عجلة التحدّي، والميثاق
 * ٦ أقسام متكاملة: الخطوات (١٦) · ١٤ ليلة · الترسانة (٣٦) · مهندس الليلة · العجلة · الميثاق والبوصلة.
 */

import React, { useMemo, useState } from 'react';
import { Check, ChevronRight, Flame, Sparkles, Copy } from 'lucide-react';
import { ANAL_DRILLS, ANAL_WINGS } from '../../forbidden-door/stage4Data.ts';
import type {
  AnalWingId,
  ArenaSubTabId,
  ArsenalFilterId,
  IgnitionMode,
  LiberationProgressSummary,
  NightBuilderSelection,
  PersonalizedLiberationPlan,
  PulseCheckInEntry,
} from '../../forbidden-door/types.ts';
import {
  AtelierSilkSpandrel,
  CornerRoseFiligree,
  RoseStarOrnament,
} from '../RoseFiligree.tsx';
import {
  AnalArsenalView,
  AnalNightBuilderView,
  DareWheelView,
  LiberationCharterView,
  TenNightsProgramView,
} from './LiberationEnginesHub.tsx';
import { BreathJawPelvisTimer } from './SomaticTools.tsx';
import { getForbiddenDoorTheme, toArabicDigits } from './themeTokens.ts';
import { useCopyAction } from './useCopyAction.ts';

const ARENA_CHARTER_ARTWORK = '/src/assets/images/chapter_arena_charter_1797630650493.jpg';

const PULSE_FEELINGS: readonly { id: PulseCheckInEntry['feeling']; label: string }[] = [
  { id: 'warm-curious', label: 'دافئة وفضولية' },
  { id: 'ignited-bold', label: 'مشتعلة وجريئة' },
  { id: 'tense-slow', label: 'مترددة وأحتاج بطئاً' },
  { id: 'melted-deep', label: 'مسترخية ومذابة' },
];

const PULSE_DESIRES: readonly { id: PulseCheckInEntry['nextDesire']; label: string }[] = [
  { id: 'more-voice', label: 'صراحة وهمس أكثر' },
  { id: 'surface-linger', label: 'البقاء على السطح المزلّق' },
  { id: 'lead-pace', label: 'قيادة الإيقاع بنفسي' },
  { id: 'surrender-slow', label: 'الاستسلام الواعي البطيء' },
];

export interface Stage4ArenaProps {
  candlelightMode: boolean;
  ignitionMode?: IgnitionMode;
  activeTab?: ArenaSubTabId;
  onChangeActiveTab?: (tab: ArenaSubTabId) => void;
  activeWing?: AnalWingId;
  onChangeActiveWing?: (wing: AnalWingId) => void;
  arsenalCategoryFilter?: ArsenalFilterId;
  onChangeArsenalCategoryFilter?: (filter: ArsenalFilterId) => void;
  activeDareIndex?: number;
  onChangeActiveDareIndex?: (idx: number) => void;
  favoriteDareIds?: string[];
  acceptedDareIds?: string[];
  onToggleFavoriteDare?: (dareId: string) => void;
  onToggleAcceptDare?: (dareId: string) => void;
  pulseCheckIns?: PulseCheckInEntry[];
  onAddPulseCheckIn?: (feeling: PulseCheckInEntry['feeling'], nextDesire: PulseCheckInEntry['nextDesire']) => void;
  progress: LiberationProgressSummary;
  personalizedPlan: PersonalizedLiberationPlan;
  drillRehearsalChoices: Record<string, string>;
  completedDrillIds: string[];
  drillNotes: Record<string, string>;
  completedNightNumbers: number[];
  favoriteArsenalIds: string[];
  nightBuilder: NightBuilderSelection;
  charterVowIds: string[];
  charterCustomLine: string;
  charterSealed: boolean;
  onSelectDrillRehearsal: (drillId: string, optionId: string) => void;
  onToggleDrillCompleted: (drillId: string) => void;
  onUpdateDrillNote: (drillId: string, note: string) => void;
  onToggleNightCompleted: (nightNumber: number) => void;
  onToggleFavoriteArsenal: (itemId: string) => void;
  onUpdateNightBuilder: (sel: NightBuilderSelection) => void;
  onToggleCharterVow: (vowId: string) => void;
  onUpdateCharterCustomLine: (line: string) => void;
  onToggleSealCharter: () => void;
  onBackToVoice: () => void;
}

export const Stage4Arena: React.FC<Stage4ArenaProps> = ({
  candlelightMode,
  ignitionMode = 'tonight-couple',
  activeTab: controlledTab,
  onChangeActiveTab,
  activeWing: controlledWing,
  onChangeActiveWing,
  arsenalCategoryFilter,
  onChangeArsenalCategoryFilter,
  activeDareIndex = 0,
  onChangeActiveDareIndex,
  favoriteDareIds = [],
  acceptedDareIds = [],
  onToggleFavoriteDare,
  onToggleAcceptDare,
  pulseCheckIns = [],
  onAddPulseCheckIn,
  progress,
  personalizedPlan,
  drillRehearsalChoices,
  completedDrillIds,
  drillNotes,
  completedNightNumbers,
  favoriteArsenalIds,
  nightBuilder,
  charterVowIds,
  charterCustomLine,
  charterSealed,
  onSelectDrillRehearsal,
  onToggleDrillCompleted,
  onUpdateDrillNote,
  onToggleNightCompleted,
  onToggleFavoriteArsenal,
  onUpdateNightBuilder,
  onToggleCharterVow,
  onUpdateCharterCustomLine,
  onToggleSealCharter,
  onBackToVoice,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const [internalTab, setInternalTab] = useState<ArenaSubTabId>('drills');
  const [internalWing, setInternalWing] = useState<AnalWingId>('W1');
  const [internalDareIndex, setInternalDareIndex] = useState<number>(activeDareIndex);
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (tab: ArenaSubTabId) => {
    setInternalTab(tab);
    onChangeActiveTab?.(tab);
  };
  const activeWing = controlledWing ?? internalWing;
  const setActiveWing = (wing: AnalWingId) => {
    setInternalWing(wing);
    onChangeActiveWing?.(wing);
  };
  const currentDareIndex = onChangeActiveDareIndex ? activeDareIndex : internalDareIndex;
  const handleSetDareIndex = (idx: number) => {
    setInternalDareIndex(idx);
    onChangeActiveDareIndex?.(idx);
  };

  const [focusedDrillId, setFocusedDrillId] = useState<string | null>(null);
  const [pulseFeeling, setPulseFeeling] = useState<PulseCheckInEntry['feeling']>('warm-curious');
  const [pulseDesire, setPulseDesire] = useState<PulseCheckInEntry['nextDesire']>('more-voice');
  const [pulseUpdatedAt, setPulseUpdatedAt] = useState<number>(0);
  const { copiedId, copyText } = useCopyAction();

  const wingMeta = useMemo(
    () => ANAL_WINGS.find((w) => w.id === activeWing) ?? ANAL_WINGS[0],
    [activeWing]
  );

  const wingDrills = useMemo(
    () => ANAL_DRILLS.filter((d) => d.wingId === activeWing),
    [activeWing]
  );

  const recommendedDrills = useMemo(
    () =>
      personalizedPlan.recommendedDrillIds
        .map((id) => ANAL_DRILLS.find((d) => d.id === id))
        .filter((d): d is (typeof ANAL_DRILLS)[number] => Boolean(d)),
    [personalizedPlan.recommendedDrillIds]
  );

  const handleFocusRecommendedDrill = (drillId: string, wingId: AnalWingId) => {
    setActiveTab('drills');
    setActiveWing(wingId);
    setFocusedDrillId(drillId);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        document.getElementById(`drill-${drillId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  };

  return (
    <section
      aria-label="الدليل والميثاق"
      className="flex flex-col gap-6 text-right"
    >
      {/* Bound Couture Folio Banner */}
      <article className={`relative overflow-hidden ad-cut-card ad-atelier-mat border ${t.border} ${t.surface}`}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-2.5 z-20 ad-book-spine-edge"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-2.5 left-0 w-[3.5px] z-20 ad-welcome-page-edges opacity-80"
        />

        <CornerRoseFiligree position="top-left" color={t.dividerColor} insetFrame className="opacity-50" />
        <CornerRoseFiligree position="bottom-left" color={t.dividerColor} insetFrame className="opacity-45" />

        <div className="relative z-10 ps-7 pe-5 sm:ps-9 sm:pe-7 py-6 sm:py-8 space-y-6">
          <div className="space-y-1.5 text-center max-w-2xl mx-auto">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold ${t.accentText}`}>
              <RoseStarOrnament className="w-3 h-3 shrink-0" />
              <span>الفصل الخامس · الدليل والعجلة والميثاق</span>
            </span>
            <h1 className={`font-display-ar text-2xl sm:text-3xl font-extrabold leading-snug text-balance ${t.inkPrimary}`}>
              من الخيال واللسان إلى ليلةٍ حقيقيةٍ تقودينها بجرأتكِ
            </h1>
          </div>

          <div className="relative overflow-hidden ad-welcome-arch-frame p-2 rounded-[22px]">
            <div className="relative overflow-hidden rounded-[14px]">
              <img
                src={ARENA_CHARTER_ARTWORK}
                alt="مجلد جلدي فاخر مربوط بشريط حريري بجانب شموع مضاءة وورود قرمزية"
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/9] object-cover"
              />
              <AtelierSilkSpandrel position="top-right" className="text-[#F5C5B8] opacity-70" />
              <AtelierSilkSpandrel position="top-left" className="text-[#F5C5B8] opacity-70" />
            </div>
          </div>

          {/* Quiet Underline 6-Destination Nav */}
          <div
            role="tablist"
            aria-label="أقسام الدليل"
            className={`flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-5 gap-y-1 border-b ${t.hairline}`}
          >
            {(
              [
                { id: 'drills', label: 'الخطوات (١٦)' },
                { id: 'nights', label: 'برنامج ١٤ ليلة' },
                { id: 'arsenal', label: 'الترسانة (٣٦)' },
                { id: 'builder', label: 'مهندس الليلة' },
                { id: 'wheel', label: 'عجلة التحدّي' },
                { id: 'charter', label: 'الميثاق والبوصلة' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[44px] text-xs sm:text-[13px] font-extrabold whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
                    active ? t.quietTabActive : t.quietTabIdle
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </article>

      {/* Open Personalized Spotlight Summary + Quick Pulse Check-In */}
      <aside
        aria-label="خطة ولادتكِ المخصّصة"
        className={`ad-cut-card border ${t.borderStrong} p-5 sm:p-7 space-y-5 ${t.surfaceElevated}`}
      >
        <div className="space-y-1 text-center sm:text-right">
          <p className={`text-[11px] font-extrabold ${t.accentText}`}>
            {personalizedPlan.hasCustomSignals
              ? 'خريطتكِ الحيّة · محدّثة من إشاراتكِ السابقة'
              : 'خطة الانطلاق الموحّدة'}
          </p>
          <h2 className={`font-display-ar text-lg sm:text-xl font-extrabold ${t.inkPrimary}`}>
            {personalizedPlan.diagnosisHeadline}
          </h2>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 border-y py-4 ${t.hairline}`}>
          <div className="space-y-1">
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>التحوّل الذهني الأول</p>
            <p className={`text-xs sm:text-sm leading-relaxed ${t.inkPrimary}`}>
              {personalizedPlan.primaryMentalShift}
            </p>
          </div>
          <div className="space-y-1">
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>مفتاح الجسد</p>
            <p className={`text-xs sm:text-sm leading-relaxed ${t.inkPrimary}`}>
              {personalizedPlan.primaryBodyKey}
            </p>
          </div>
          <div className="space-y-1">
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>إشارة خيالكِ الخلفي</p>
            <p className={`text-xs sm:text-sm leading-relaxed ${t.inkPrimary}`}>
              {personalizedPlan.fantasyIgnitionLine}
            </p>
          </div>
          <div className="space-y-1">
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>تحدّي لسانكِ الليلة</p>
            <p className={`text-xs sm:text-sm leading-relaxed ${t.inkPrimary}`}>
              {personalizedPlan.voiceChallengeLine}
            </p>
          </div>
        </div>

        <div
          key={pulseUpdatedAt}
          className={`flex flex-wrap items-center justify-between gap-3 rounded-[12px] px-2 py-1 ${
            pulseUpdatedAt > 0 ? 'fd-pulse-confirm' : ''
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <span className={`font-bold ${t.inkMuted}`}>مُوصى لكِ الآن:</span>
            {recommendedDrills.map((rec) => (
              <button
                key={rec.id}
                type="button"
                onClick={() => handleFocusRecommendedDrill(rec.id, rec.wingId)}
                className={`min-h-[40px] px-1 underline underline-offset-4 font-extrabold hover:opacity-80 cursor-pointer ${t.accentText}`}
              >
                {toArabicDigits(rec.order)}. {rec.title}
              </button>
            ))}
          </div>

          <p className={`text-xs font-extrabold ${t.accentText}`}>
            أمركِ الآن: {personalizedPlan.tonightCommand}
          </p>
        </div>

        {/* Quick Pulse Check-In to dynamically steer recommendations */}
        {onAddPulseCheckIn && (
          <div className={`rounded-[16px] p-4 space-y-3 ${t.surfaceSoft}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold ${t.accentText}`}>
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>نبضة سريعة · تُعيد ترتيب التوصية فوراً</span>
              </span>
              {pulseCheckIns.length > 0 && (
                <span className={`text-[11px] font-bold tabular-nums-ar ${t.inkMuted}`}>
                  سُجّلت {toArabicDigits(pulseCheckIns.length)} نبضة
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <p className={`text-[11px] font-bold ${t.inkMuted}`}>كيف تشعرين الآن؟</p>
                <div className="flex flex-wrap gap-1.5">
                  {PULSE_FEELINGS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={pulseFeeling === f.id}
                      onClick={() => setPulseFeeling(f.id)}
                      className={`min-h-[44px] px-3 rounded-[10px_4px_10px_4px] text-xs font-bold cursor-pointer ${
                        pulseFeeling === f.id ? t.primaryBtn : t.secondaryBtn
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className={`text-[11px] font-bold ${t.inkMuted}`}>ما الذي تشتهينه خطوةً تالية؟</p>
                <div className="flex flex-wrap gap-1.5">
                  {PULSE_DESIRES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={pulseDesire === d.id}
                      onClick={() => setPulseDesire(d.id)}
                      className={`min-h-[44px] px-3 rounded-[10px_4px_10px_4px] text-xs font-bold cursor-pointer ${
                        pulseDesire === d.id ? t.primaryBtn : t.secondaryBtn
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span aria-live="polite" className={`text-xs font-extrabold ${t.accentText}`}>
                {pulseUpdatedAt > 0 ? 'تم تحديث توصيتكِ الآن ✓' : ''}
              </span>
              <button
                type="button"
                onClick={() => {
                  onAddPulseCheckIn(pulseFeeling, pulseDesire);
                  setPulseUpdatedAt(Date.now());
                }}
                className={`min-h-[38px] px-4 rounded-full text-xs font-extrabold cursor-pointer ${t.primaryBtn}`}
              >
                حدّثي توصيتي الآن
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Tab 1: 16 Practical Drills (4 Wings × 4) */}
      {activeTab === 'drills' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {ANAL_WINGS.map((wing) => {
              const active = wing.id === activeWing;
              const wingDrillList = ANAL_DRILLS.filter((d) => d.wingId === wing.id);
              const doneInWing = wingDrillList.filter((d) =>
                completedDrillIds.includes(d.id)
              ).length;
              return (
                <button
                  key={wing.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveWing(wing.id)}
                  className={`min-h-[60px] text-right rounded-[14px_4px_14px_4px] px-3.5 py-2.5 cursor-pointer transition-all ${
                    active ? t.primaryBtn : t.secondaryBtn
                  }`}
                >
                  <span className={`block text-[10.5px] font-bold tabular-nums-ar ${active ? 'text-white/90' : t.inkMuted}`}>
                    جناح {toArabicDigits(wing.order)} · {toArabicDigits(doneInWing)}/{toArabicDigits(wingDrillList.length)}
                  </span>
                  <span className="block text-xs sm:text-sm font-extrabold leading-snug mt-0.5">
                    {wing.title.replace(/^الجناح (الأول|الثاني|الثالث|الرابع): /, '')}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1 px-1">
            <h2 className={`font-display-ar text-xl font-extrabold ${t.inkPrimary}`}>
              {wingMeta.title}
            </h2>
            <p className={`text-sm ${t.inkSecondary}`}>{wingMeta.subtitle}</p>
          </div>

          <BreathJawPelvisTimer candlelightMode={candlelightMode} defaultPreset="15s" compact />

          <div className="flex flex-col gap-5">
            {wingDrills.map((drill) => {
              const isDone = completedDrillIds.includes(drill.id);
              const isFocused = focusedDrillId === drill.id;
              const isRecommended = personalizedPlan.recommendedDrillIds.includes(drill.id);
              const selectedChoiceId = drillRehearsalChoices[drill.id];
              const selectedChoice = drill.rehearsalOptions.find(
                (o) => o.id === selectedChoiceId
              );
              const noteValue = drillNotes[drill.id] ?? '';

              return (
                <article
                  key={drill.id}
                  id={`drill-${drill.id}`}
                  className={`ad-cut-card p-5 sm:p-7 border space-y-5 transition-all ${
                    isDone || isFocused ? t.activeCard : `${t.surface} ${t.border}`
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className={`text-[11px] font-extrabold ${t.accentText}`}>
                        خطوة {toArabicDigits(drill.order)} · {drill.heatTag}
                        {isRecommended ? ' · مُوصى لكِ الآن' : ''}
                      </p>
                      <h3 className={`font-display-ar text-lg sm:text-xl font-extrabold ${t.inkPrimary}`}>
                        {drill.title}
                      </h3>
                      <p className={`text-xs ${t.inkMuted}`}>
                        التحوّل: {drill.transformationShift}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleDrillCompleted(drill.id)}
                      aria-pressed={isDone}
                      className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${
                        isDone ? t.primaryBtn : t.secondaryBtn
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isDone ? 'تم التنفيذ ✓' : 'تثبيت الإنجاز'}</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <p className={`text-sm font-bold ${t.inkPrimary}`}>
                      {drill.rehearsalPrompt}
                    </p>
                    <div className={`flex flex-col divide-y border-y ${t.hairline}`}>
                      {drill.rehearsalOptions.map((opt) => {
                        const selected = selectedChoiceId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onSelectDrillRehearsal(drill.id, opt.id)}
                            className={`w-full min-h-[46px] py-3 px-2 text-right text-sm font-bold leading-snug cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                              selected ? t.accentText : `${t.inkPrimary} hover:opacity-80`
                            }`}
                          >
                            <span>{opt.label}</span>
                            {selected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                          </button>
                        );
                      })}
                    </div>
                    {selectedChoice && (
                      <p className={`text-xs sm:text-sm font-bold leading-relaxed pt-1 ${t.accentText}`}>
                        {selectedChoice.coachingLine}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed">
                    <p className={t.inkPrimary}>
                      <span className={`font-extrabold ${t.accentText}`}>لماذا يصنع هذا التحدّي فرقاً: </span>
                      {drill.whyItTransforms}
                    </p>
                    <p className={t.inkSecondary}>
                      <span className="font-bold">لو عاد صوت التردّد وسط اللحظة: </span>
                      {drill.antiRetreatTip}
                    </p>
                  </div>

                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed pt-3 border-t ${t.hairline}`}>
                    <div>
                      <p className={`text-[11px] font-extrabold mb-1 ${t.accentText}`}>خطوتكِ الليلة</p>
                      <p className={t.inkPrimary}>{drill.tonightAction}</p>
                    </div>
                    <div>
                      <p className={`text-[11px] font-extrabold mb-1 ${t.accentText}`}>التطبيق العملي في الغرفة</p>
                      <p className={t.inkPrimary}>{drill.coupleMove}</p>
                    </div>
                  </div>

                  <div className={`rounded-[16px] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${t.surfaceSoft}`}>
                    <div className="space-y-0.5">
                      <p className={`text-[10.5px] font-extrabold ${t.accentText}`}>الجملة الصريحة المرافقة</p>
                      <p className={`font-display-ar text-sm sm:text-base font-extrabold ${t.inkPrimary}`}>
                        {drill.accompanyingWhisper}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(drill.id, drill.accompanyingWhisper)}
                      className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copiedId === drill.id ? 'نُسخت ✓' : 'نسخ الجملة'}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor={`note-${drill.id}`}
                      className={`block text-xs font-bold ${t.inkMuted}`}
                    >
                      ملاحظتكِ أو إحساسكِ بعد التنفيذ (اختياري)
                    </label>
                    <input
                      id={`note-${drill.id}`}
                      type="text"
                      value={noteValue}
                      onChange={(e) => onUpdateDrillNote(drill.id, e.target.value)}
                      placeholder="اكتبي هنا ما أشعلكِ أو كسر خجلكِ في هذه الخطوة..."
                      className={`w-full min-h-[44px] px-4 py-2 rounded-[12px_4px_12px_4px] text-sm ${t.inputField}`}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'nights' && (
        <TenNightsProgramView
          candlelightMode={candlelightMode}
          completedNightNumbers={completedNightNumbers}
          onToggleNightCompleted={onToggleNightCompleted}
        />
      )}

      {activeTab === 'arsenal' && (
        <AnalArsenalView
          candlelightMode={candlelightMode}
          categoryFilter={arsenalCategoryFilter}
          onChangeCategoryFilter={onChangeArsenalCategoryFilter}
          favoriteArsenalIds={favoriteArsenalIds}
          onToggleFavoriteArsenal={onToggleFavoriteArsenal}
        />
      )}

      {activeTab === 'builder' && (
        <AnalNightBuilderView
          candlelightMode={candlelightMode}
          ignitionMode={ignitionMode}
          personalizedPlan={personalizedPlan}
          selection={nightBuilder}
          onUpdateSelection={onUpdateNightBuilder}
        />
      )}

      {activeTab === 'wheel' && (
        <DareWheelView
          candlelightMode={candlelightMode}
          activeDareIndex={currentDareIndex}
          favoriteDareIds={favoriteDareIds}
          acceptedDareIds={acceptedDareIds}
          onChangeActiveDareIndex={handleSetDareIndex}
          onToggleFavoriteDare={(id) => onToggleFavoriteDare?.(id)}
          onToggleAcceptDare={onToggleAcceptDare}
        />
      )}

      {activeTab === 'charter' && (
        <LiberationCharterView
          candlelightMode={candlelightMode}
          compass={progress.compass}
          charterVowIds={charterVowIds}
          charterCustomLine={charterCustomLine}
          charterSealed={charterSealed}
          onToggleCharterVow={onToggleCharterVow}
          onUpdateCharterCustomLine={onUpdateCharterCustomLine}
          onToggleSealCharter={onToggleSealCharter}
        />
      )}

      {/* Sleek Compact Couture Footer Bar */}
      <footer className="fd-footer-bar px-2.5 py-2 flex items-center justify-between gap-2 max-w-xl w-full mx-auto">
        <button
          type="button"
          onClick={onBackToVoice}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
        >
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>السابق: اللغة والصوت</span>
        </button>

        <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2 ${t.accentText}`}>
          <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>تُحفظ تلقائياً على جهازكِ</span>
        </div>
      </footer>
    </section>
  );
};
