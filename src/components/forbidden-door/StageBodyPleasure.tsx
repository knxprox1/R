/**
 * الفصل ٢: الجسد واللذة — أطلس الاسترخاء والأعصاب
 * ٦ ملفات عصبية غير مكرّرة · ٥ نقاط ساخنة · ٣ أقفال جسدية · ٤ أساطير · ٨ خطوات تهيئة
 */

import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Flame } from 'lucide-react';
import {
  BODY_MYTH_VS_REALITY,
  BODY_PLEASURE_PILLARS,
  REAR_PLEASURE_ZONES,
  RELAXATION_PREP_STEPS,
  TENSION_LOCK_MAP,
} from '../../forbidden-door/bodyPleasureData.ts';
import type { ScienceSubTab, TensionLockId } from '../../forbidden-door/types.ts';
import {
  ArchCrownOrnament,
  AtelierSilkSpandrel,
  CornerRoseFiligree,
  RoseDivider,
  RoseStarOrnament,
} from '../RoseFiligree.tsx';
import { BreathJawPelvisTimer, RearBodyHotspotMap } from './SomaticTools.tsx';
import { getForbiddenDoorTheme, toArabicDigits } from './themeTokens.ts';
import { useCopyAction } from './useCopyAction.ts';

const BODY_RITUAL_ARTWORK = '/src/assets/images/chapter_body_ritual_1797630649733.jpg';

export interface StageBodyPleasureProps {
  candlelightMode: boolean;
  subTab?: ScienceSubTab;
  onChangeSubTab?: (tab: ScienceSubTab) => void;
  activePillarIndex?: number;
  onChangePillarIndex?: (idx: number) => void;
  activeZoneIndex?: number;
  onChangeZoneIndex?: (idx: number) => void;
  readPillarIds: string[];
  exploredHotspotIds: string[];
  selectedTensionLocks: TensionLockId[];
  completedPrepStepIds: string[];
  onToggleReadPillar: (pillarId: string) => void;
  onToggleHotspotZone: (zoneId: string) => void;
  onToggleTensionLock: (lockId: TensionLockId) => void;
  onTogglePrepStep: (stepId: string) => void;
  onBackToDeconstruct: () => void;
  onContinueToFantasy: () => void;
}

export const StageBodyPleasure: React.FC<StageBodyPleasureProps> = ({
  candlelightMode,
  subTab: controlledSubTab,
  onChangeSubTab,
  activePillarIndex: controlledPillarIndex,
  onChangePillarIndex,
  activeZoneIndex: controlledZoneIndex,
  onChangeZoneIndex,
  readPillarIds,
  exploredHotspotIds,
  selectedTensionLocks,
  completedPrepStepIds,
  onToggleReadPillar,
  onToggleHotspotZone,
  onToggleTensionLock,
  onTogglePrepStep,
  onBackToDeconstruct,
  onContinueToFantasy,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const [internalSubTab, setInternalSubTab] = useState<ScienceSubTab>('pillars');
  const subTab = controlledSubTab ?? internalSubTab;
  const setSubTab = (next: ScienceSubTab) => {
    setInternalSubTab(next);
    onChangeSubTab?.(next);
  };
  const [internalPillarIndex, setInternalPillarIndex] = useState(0);
  const activePillarIndex = controlledPillarIndex ?? internalPillarIndex;
  const setActivePillarIndex = (idxOrFn: number | ((prev: number) => number)) => {
    const next = typeof idxOrFn === 'function' ? idxOrFn(activePillarIndex) : idxOrFn;
    setInternalPillarIndex(next);
    onChangePillarIndex?.(next);
  };
  const [internalZoneIndex, setInternalZoneIndex] = useState(0);
  const activeZoneIndex = controlledZoneIndex ?? internalZoneIndex;
  const setActiveZoneIndex = (idxOrFn: number | ((prev: number) => number)) => {
    const next = typeof idxOrFn === 'function' ? idxOrFn(activeZoneIndex) : idxOrFn;
    setInternalZoneIndex(next);
    onChangeZoneIndex?.(next);
  };
  const { copiedId, copyText } = useCopyAction();

  const activePillar = BODY_PLEASURE_PILLARS[activePillarIndex] ?? BODY_PLEASURE_PILLARS[0];
  const isPillarRead = readPillarIds.includes(activePillar.id);
  const hasPrevPillar = activePillarIndex > 0;
  const hasNextPillar = activePillarIndex < BODY_PLEASURE_PILLARS.length - 1;

  const activeZone = REAR_PLEASURE_ZONES[activeZoneIndex] ?? REAR_PLEASURE_ZONES[0];
  const isZoneExplored = exploredHotspotIds.includes(activeZone.id);

  return (
    <section
      aria-label="الجسد واللذة"
      className="flex flex-col gap-6 text-right"
    >
      {/* Bound Couture Folio Header */}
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
        <CornerRoseFiligree position="bottom-left" color={t.dividerColor} insetFrame className="opacity-40" />

        <div className="relative z-10 ps-7 pe-5 sm:ps-9 sm:pe-7 py-6 sm:py-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-7 space-y-3">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold ${t.accentText}`}>
                <RoseStarOrnament className="w-3 h-3 shrink-0" />
                <span>الفصل الثاني · مختبر اللذة والأعصاب</span>
              </span>
              <h1 className={`font-display-ar text-2xl sm:text-3xl font-extrabold leading-[1.26] text-balance ${t.inkPrimary}`}>
                لماذا جسدكِ مهيّأٌ للمتعة الخلفية… وكيف يفتح الزفير ما أغلقه التوتّر؟
              </h1>
            </div>

            <div className="sm:col-span-5 flex flex-col items-center gap-2">
              <ArchCrownOrnament color={t.dividerColor} />
              <div className="relative overflow-hidden ad-welcome-arch-frame w-full max-w-[260px] sm:max-w-none aspect-[4/3] p-1.5 rounded-[36px_36px_14px_14px]">
                <img
                  src={BODY_RITUAL_ARTWORK}
                  alt="زيت دافئ وشموع وبتلات ورد جاف على رخام دافئ"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-[30px_30px_8px_8px]"
                />
                <AtelierSilkSpandrel position="top-right" className="text-[#F5C5B8] opacity-65" />
                <AtelierSilkSpandrel position="top-left" className="text-[#F5C5B8] opacity-65" />
              </div>
              <p className={`text-[11px] font-bold text-center ${t.inkMuted}`}>
                الدفء أولاً… ثم تنفتح كل موجة إحساسٍ بلا مجهود
              </p>
            </div>
          </div>

          {/* Quiet Underline Section Nav matching v6 counts */}
          <div
            role="tablist"
            aria-label="أقسام أسرار اللذة والانفتاح"
            className={`flex flex-wrap items-center gap-x-5 gap-y-1 border-b ${t.hairline}`}
          >
            {(
              [
                { id: 'pillars', label: `أسرار الأعصاب (${toArabicDigits(BODY_PLEASURE_PILLARS.length)})` },
                { id: 'zones', label: `خريطة النقاط (${toArabicDigits(REAR_PLEASURE_ZONES.length)})` },
                { id: 'locks', label: `الأقفال الجسدية (${toArabicDigits(TENSION_LOCK_MAP.length)})` },
                { id: 'myths', label: `خرافة وحقيقة (${toArabicDigits(BODY_MYTH_VS_REALITY.length)})` },
                { id: 'prep', label: `طقس التهيئة (${toArabicDigits(RELAXATION_PREP_STEPS.length)})` },
              ] as const
            ).map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSubTab(tab.id)}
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

      {/* Sub-tab 1: Collector's Essay Spread */}
      {subTab === 'pillars' && (
        <article className={`relative overflow-hidden ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
          <div className={`flex flex-wrap items-center justify-between gap-3 pb-3 border-b ${t.hairline}`}>
            <div className="flex flex-wrap items-center gap-0.5" role="group" aria-label="اختيار السرّ">
              {BODY_PLEASURE_PILLARS.map((pillar, idx) => {
                const active = idx === activePillarIndex;
                const read = readPillarIds.includes(pillar.id);
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${toArabicDigits(pillar.order)} · ${pillar.title}`}
                    onClick={() => setActivePillarIndex(idx)}
                    className={`min-h-[44px] min-w-[44px] px-1.5 text-sm font-extrabold tabular-nums-ar inline-flex items-center justify-center gap-1 border-b-2 cursor-pointer transition-colors ${
                      active
                        ? t.quietTabActive
                        : read
                          ? `${t.accentText} border-transparent opacity-85 hover:opacity-100`
                          : t.quietTabIdle
                    }`}
                  >
                    <span>{toArabicDigits(pillar.order)}</span>
                    {read && !active && <Check className="w-3 h-3" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={!hasPrevPillar}
                onClick={() => hasPrevPillar && setActivePillarIndex((p) => p - 1)}
                aria-label="السرّ السابق"
                className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center cursor-pointer ${
                  hasPrevPillar ? t.ghostBtn : 'opacity-25 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!hasNextPillar}
                onClick={() => hasNextPillar && setActivePillarIndex((p) => p + 1)}
                aria-label="السرّ التالي"
                className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center cursor-pointer ${
                  hasNextPillar ? t.ghostBtn : 'opacity-25 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-2.5 text-center max-w-2xl mx-auto">
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>{activePillar.kicker}</p>
            <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold leading-snug ${t.inkPrimary}`}>
              {activePillar.title}
            </h2>
            <p className={`font-display-ar text-sm sm:text-base font-bold leading-relaxed ${t.accentText}`}>
              «{activePillar.hookQuote}»
            </p>
            <RoseDivider color={t.dividerColor} className="max-w-[160px] mx-auto opacity-65 pt-1" />
          </div>

          <div className="space-y-4 max-w-2xl mx-auto">
            {activePillar.extendedEssay.map((paragraph, idx) => (
              <p key={idx} className={`ad-mag-illuminated-prose text-[15px] sm:text-[16px] leading-[1.95] ${t.inkPrimary}`}>
                {paragraph}
              </p>
            ))}
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 md:divide-x md:divide-x-reverse border-y ${t.hairline}`}>
            <div className="py-5 md:pe-6 space-y-1.5">
              <p className={`text-[11px] font-extrabold ${t.inkMuted}`}>ما الذي يُغلق الباب (التوتّر)</p>
              <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>{activePillar.whyTensionLocks}</p>
            </div>
            <div className={`py-5 md:ps-6 border-t md:border-t-0 ${t.hairline} space-y-1.5`}>
              <p className={`text-[11px] font-extrabold ${t.accentText}`}>ما الذي يفتح الباب (الاسترخاء)</p>
              <p className={`text-sm font-bold leading-relaxed ${t.inkPrimary}`}>{activePillar.howRelaxationOpens}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm leading-relaxed">
            <p className={t.inkPrimary}>
              <span className={`font-extrabold ${t.accentText}`}>رابط المتعة: </span>
              {activePillar.pleasureBridge}
            </p>
            <p className={`font-bold ${t.inkPrimary}`}>
              <span className={t.accentText}>التطبيق الليلة: </span>
              {activePillar.tonightApplication}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (!isPillarRead) onToggleReadPillar(activePillar.id);
                if (hasNextPillar) setActivePillarIndex((prev) => prev + 1);
              }}
              className={`min-h-[38px] px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                isPillarRead ? t.secondaryBtn : `ad-shimmer-btn ${t.primaryBtn}`
              }`}
            >
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {isPillarRead
                  ? hasNextPillar
                    ? 'تم الاستيعاب · التالي'
                    : 'استوعبتُ هذا السرّ ✓'
                  : 'استوعبتُ هذا السرّ الآن'}
              </span>
            </button>
          </div>
        </article>
      )}

      {/* Sub-tab 2: Interactive Hotspot Atlas */}
      {subTab === 'zones' && (
        <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
          <div className="space-y-1">
            <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
              خريطة النقاط الساخنة الخلفية: من أسفل الظهر حتى الحافة
            </h2>
            <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
              المسي كل محطةٍ لتقرئي سرّ أعصابها وطريقة لمسها والهمسة الجاهزة لتوجيه اللمس نحوها مباشرةً.
            </p>
          </div>

          <RearBodyHotspotMap
            candlelightMode={candlelightMode}
            activeZoneIndex={activeZoneIndex}
            exploredHotspotIds={exploredHotspotIds}
            onSelectZoneIndex={setActiveZoneIndex}
          />

          <div className={`border-t ${t.hairline} pt-6 space-y-4`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-0.5">
                <p className={`text-[11px] font-extrabold ${t.accentText}`}>
                  المحطة {toArabicDigits(activeZone.order)} · {activeZone.subtitle}
                </p>
                <h3 className={`font-display-ar text-xl font-extrabold ${t.inkPrimary}`}>
                  {activeZone.label}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!isZoneExplored) onToggleHotspotZone(activeZone.id);
                  if (activeZoneIndex < REAR_PLEASURE_ZONES.length - 1) {
                    setActiveZoneIndex((prev) => prev + 1);
                  }
                }}
                className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isZoneExplored ? t.secondaryBtn : t.primaryBtn
                }`}
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isZoneExplored
                    ? activeZoneIndex < REAR_PLEASURE_ZONES.length - 1
                      ? 'تم استكشافها · التالية'
                      : 'اكتشفتُ هذه النقطة ✓'
                    : 'اكتشفتُ هذه النقطة الآن'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm leading-relaxed">
              <div>
                <p className={`text-[11px] font-extrabold mb-1 ${t.accentText}`}>السرّ العصبي في هذه النقطة</p>
                <p className={t.inkPrimary}>{activeZone.nerveSecret}</p>
              </div>
              <div>
                <p className={`text-[11px] font-extrabold mb-1 ${t.accentText}`}>طريقة اللمس والانسياب</p>
                <p className={`font-semibold ${t.inkPrimary}`}>{activeZone.howToTouch}</p>
              </div>
            </div>

            <p className={`text-xs sm:text-sm ${t.inkSecondary}`}>
              <span className="font-bold">قاعدة الراحة هنا: </span>
              {activeZone.prepTip}
            </p>

            <div className={`rounded-[16px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${t.surfaceSoft}`}>
              <div className="space-y-0.5">
                <p className={`text-[10.5px] font-extrabold ${t.accentText}`}>همسة التوجيه الجاهزة</p>
                <p className={`text-sm font-bold ${t.inkPrimary}`}>{activeZone.copyWhisper}</p>
              </div>
              <button
                type="button"
                onClick={() => copyText(activeZone.id, activeZone.copyWhisper)}
                className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
              >
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copiedId === activeZone.id ? 'تم النسخ ✓' : 'نسخ الهمسة'}</span>
              </button>
            </div>
          </div>
        </article>
      )}

      {/* Sub-tab 3: 3 Consolidated Tension Locks + Breathing Ring */}
      {subTab === 'locks' && (
        <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
          <div className="space-y-1">
            <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
              الأقفال الجسدية الثلاثة… وكيف ينفتح كل قفل في لحظته
            </h2>
            <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
              حدّدي الموضع الذي ينشدّ عندكِ عادةً لتخصيص خطوات التهيئة والتدريب فوراً.
            </p>
          </div>

          <BreathJawPelvisTimer candlelightMode={candlelightMode} defaultPreset="4-2-6" compact />

          <div className={`divide-y border-y ${t.hairline}`}>
            {TENSION_LOCK_MAP.map((item) => {
              const selected = selectedTensionLocks.includes(item.id);
              const isCopied = copiedId === item.id;
              return (
                <div key={item.id} className="py-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <h3 className={`font-display-ar text-base sm:text-lg font-extrabold ${t.inkPrimary}`}>
                        {item.label}
                      </h3>
                      <p className={`text-xs ${t.inkSecondary}`}>{item.whereItShows}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleTensionLock(item.id)}
                      aria-pressed={selected}
                      className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                        selected ? t.primaryBtn : t.secondaryBtn
                      }`}
                    >
                      {selected ? 'هذا يصف حالتي ✓' : 'أشعر بهذا القفل'}
                    </button>
                  </div>

                  <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
                    <span className={`font-bold ${t.inkPrimary}`}>لماذا يُغلق: </span>
                    {item.bodyMechanism}
                  </p>
                  <p className={`text-sm font-bold leading-relaxed ${t.inkPrimary}`}>
                    <span className={t.accentText}>مفتاح الفتح: </span>
                    {item.openingKey}
                  </p>

                  <div className={`rounded-[14px] px-4 py-3 flex items-center justify-between gap-3 ${t.surfaceSoft}`}>
                    <p className={`text-xs sm:text-sm font-bold ${t.accentText}`}>{item.instantShiftLine}</p>
                    <button
                      type="button"
                      onClick={() => copyText(item.id, item.instantShiftLine)}
                      className={`min-h-[44px] px-3.5 rounded-[12px_4px_12px_4px] text-xs font-bold inline-flex items-center gap-1 shrink-0 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isCopied ? 'تم النسخ ✓' : 'نسخ'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      )}

      {/* Sub-tab 4: 4 Decisive Myths vs Reality */}
      {subTab === 'myths' && (
        <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8`}>
          <div className={`divide-y ${t.hairline}`}>
            {BODY_MYTH_VS_REALITY.map((pair) => (
              <div key={pair.id} className="py-5 first:pt-0 last:pb-0 space-y-2.5">
                <p className={`text-[11px] font-extrabold ${t.accentText}`}>
                  تصحيح {toArabicDigits(pair.order)} · {pair.mythTitle}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-baseline">
                  <p className={`text-sm leading-relaxed line-through decoration-current/35 ${t.inkMuted}`}>
                    {pair.oldMyth}
                  </p>
                  <p className={`text-sm font-bold leading-relaxed ${t.inkPrimary}`}>
                    {pair.motivatingReality}
                  </p>
                </div>
                <p className={`text-xs font-bold ${t.accentText}`}>
                  الخلاصة: {pair.deepTakeaway}
                </p>
              </div>
            ))}
          </div>
        </article>
      )}

      {/* Sub-tab 5: 8 Sensory Prep Steps + Breathing Ring */}
      {subTab === 'prep' && (
        <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
          <div className="space-y-1">
            <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
              طقس التهيئة والاسترخاء والانفتاح خطوة بخطوة
            </h2>
            <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
              تتبّعي هذه الخطوات الثماني لتمنحي جسدكِ أعلى درجة دفء واسترخاء واستجابةٍ للّذة دون عجلة.
            </p>
          </div>

          <BreathJawPelvisTimer candlelightMode={candlelightMode} defaultPreset="4-2-6" />

          <div className={`divide-y border-y ${t.hairline}`}>
            {RELAXATION_PREP_STEPS.map((step) => {
              const done = completedPrepStepIds.includes(step.id);
              return (
                <div
                  key={step.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <p className={`text-[11px] font-extrabold ${t.accentText}`}>
                      الخطوة {toArabicDigits(step.order)} · {step.phaseLabel}
                    </p>
                    <h3 className={`font-display-ar text-base sm:text-lg font-extrabold leading-snug ${t.inkPrimary}`}>
                      {step.title}
                    </h3>
                    <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>{step.detailedGuide}</p>
                    <p className={`text-xs font-bold ${t.accentText}`}>
                      الأثر الحسي: {step.sensationShift}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePrepStep(step.id)}
                    aria-pressed={done}
                    className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${
                      done ? t.primaryBtn : t.secondaryBtn
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{done ? 'أضفتها لطقسي الليلة ✓' : 'تثبيت هذه الخطوة لليلة'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </article>
      )}

      {/* Sleek Compact Couture Footer Bar */}
      <footer className="fd-footer-bar px-2.5 py-2 flex items-center justify-between gap-2 max-w-xl w-full mx-auto">
        <button
          type="button"
          onClick={onBackToDeconstruct}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
        >
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>السابق: كاسر الأقنعة</span>
        </button>

        <button
          type="button"
          onClick={onContinueToFantasy}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ad-shimmer-btn ${t.primaryBtn}`}
        >
          <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>التالي: مسرح الخيال</span>
          <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </footer>
    </section>
  );
};
