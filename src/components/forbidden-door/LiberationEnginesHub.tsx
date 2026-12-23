/**
 * محركات الفصل الخامس — النسخة السادسة المتكاملة:
 *   1. برنامج ١٤ ليلة (أسبوعان متصاعدان)
 *   2. خزانة الجرأة الزوجية (٣٦ بطاقة · ٦ فئات تشمل قفل الصباح)
 *   3. مهندس الليلة الزوجية بـ ٥ مراحل (يقرأ نية الدخول وخريطتكِ الحيّة)
 *   4. عجلة التحدّي الدوّارة التفاعلية (١٤ تحدّياً طازجاً + تفضيل وإعادة لف)
 *   5. ميثاق التحرر (١٠ بنود) + بوصلة التحوّل ذات المحاور الخمسة
 */

import React, { useMemo, useState } from 'react';
import { Check, Compass, Copy, Flame, Heart, RotateCw } from 'lucide-react';
import {
  ANAL_ARSENAL,
  ANAL_ARSENAL_CATEGORIES,
  ANAL_NIGHT_BUILDER_OPTIONS,
  ANAL_NIGHT_DARES,
  FOURTEEN_NIGHTS_ANAL_PROGRAM,
  generateAnalNightBlueprint,
} from '../../forbidden-door/liberationEngineData.ts';
import { LIBERATION_CHARTER_VOWS } from '../../forbidden-door/bodyPleasureData.ts';
import type {
  ArsenalFilterId,
  IgnitionMode,
  NightBuilderSelection,
  PersonalizedLiberationPlan,
  TransformationCompassAxis,
} from '../../forbidden-door/types.ts';
import {
  ArchCrownOrnament,
  CornerRoseFiligree,
  RoseDivider,
  WaxSealCrest,
} from '../RoseFiligree.tsx';
import { getForbiddenDoorTheme, toArabicDigits, usePrefersReducedMotion } from './themeTokens.ts';
import { useCopyAction } from './useCopyAction.ts';

// ── ١. برنامج ١٤ ليلة بقوس تحوّل أسبوعين ─────────────────────────────────────

export interface NightsProgramViewProps {
  candlelightMode: boolean;
  completedNightNumbers: number[];
  onToggleNightCompleted: (nightNumber: number) => void;
}

export const TenNightsProgramView: React.FC<NightsProgramViewProps> = ({
  candlelightMode,
  completedNightNumbers,
  onToggleNightCompleted,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const { copiedId: copiedKey, copyText: copyValue } = useCopyAction();
  const [weekFilter, setWeekFilter] = useState<'all' | 1 | 2>('all');

  const visibleNights = useMemo(() => {
    if (weekFilter === 'all') return FOURTEEN_NIGHTS_ANAL_PROGRAM;
    return FOURTEEN_NIGHTS_ANAL_PROGRAM.filter((n) => n.weekNumber === weekFilter);
  }, [weekFilter]);

  return (
    <article className={`relative overflow-hidden ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
      <CornerRoseFiligree position="top-right" color={t.dividerColor} className="w-5 h-5 opacity-45" />
      <CornerRoseFiligree position="bottom-left" color={t.dividerColor} className="w-5 h-5 opacity-40" />
      <div className="space-y-1.5">
        <p className={`text-[11px] font-extrabold ${t.accentText}`}>
          قوس التحوّل ({toArabicDigits(FOURTEEN_NIGHTS_ANAL_PROGRAM.length)} ليلة) · منجز {toArabicDigits(completedNightNumbers.length)} من {toArabicDigits(FOURTEEN_NIGHTS_ANAL_PROGRAM.length)}
        </p>
        <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
          أربع عشرة ليلة من الألفة الفردية إلى الشغف الزوجي الكامل
        </h2>
        <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
          الأسبوع الأول يذيب الأقنعة ويبني الألفة والصوت؛ والأسبوع الثاني يحوّل المعرفة إلى مبادرة ولذة مزدوجة وثبات صباحي.
        </p>
      </div>

      {/* Quiet Underline Week Filter */}
      <div className={`flex flex-wrap items-center gap-x-5 gap-y-1 border-b ${t.hairline}`} role="tablist" aria-label="تصفية الأسابيع">
        {(
          [
            { id: 'all', label: 'كل الليالي (١٤)' },
            { id: 1, label: 'الأسبوع الأول (١–٧)' },
            { id: 2, label: 'الأسبوع الثاني (٨–١٤)' },
          ] as const
        ).map((tab) => {
          const active = weekFilter === tab.id;
          return (
            <button
              key={String(tab.id)}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setWeekFilter(tab.id)}
              className={`min-h-[44px] text-xs sm:text-[13px] font-extrabold whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
                active ? t.quietTabActive : t.quietTabIdle
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className={`divide-y border-y ${t.hairline}`}>
        {visibleNights.map((night) => {
          const done = completedNightNumbers.includes(night.nightNumber);
          const paddedNum =
            night.nightNumber < 10
              ? `٠${toArabicDigits(night.nightNumber)}`
              : toArabicDigits(night.nightNumber);
          return (
            <div key={night.nightNumber} className="py-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <p className={`text-[11px] font-extrabold ${t.accentText}`}>
                    {night.phaseTitle} · {night.heatLevel}
                  </p>
                  <h3 className={`font-display-ar text-lg sm:text-xl font-extrabold ${t.inkPrimary}`}>
                    {night.title}
                  </h3>
                  <p className={`text-xs ${t.inkMuted}`}>تكسر عقدة: {night.brokenChain}</p>
                </div>
                <span className={`font-display-ar text-2xl sm:text-3xl font-extrabold tabular-nums-ar shrink-0 opacity-90 ${t.accentText}`}>
                  {paddedNum}
                </span>
              </div>

              <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>
                <span className={`font-extrabold ${t.accentText}`}>شرارة النهار: </span>
                {night.daytimeSpark}
              </p>

              <ul className="space-y-1.5">
                {night.bedroomMoves.map((move, idx) => (
                  <li
                    key={idx}
                    className={`flex items-start gap-2.5 text-sm leading-relaxed ${t.inkSecondary}`}
                  >
                    <span className={`font-extrabold tabular-nums-ar shrink-0 ${t.accentText}`}>
                      {toArabicDigits(idx + 1)}.
                    </span>
                    <span>{move}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className={`rounded-[14px] px-4 py-2.5 flex items-center justify-between gap-3 flex-1 min-w-0 ${t.surfaceSoft}`}>
                  <p className={`text-xs sm:text-sm font-bold ${t.inkPrimary}`}>{night.burningWhisper}</p>
                  <button
                    type="button"
                    onClick={() => copyValue(`night-${night.nightNumber}`, night.burningWhisper)}
                    aria-label="نسخ همسة الليلة"
                    className={`min-h-[44px] px-3.5 rounded-[12px_4px_12px_4px] text-xs font-bold shrink-0 inline-flex items-center gap-1 cursor-pointer ${t.secondaryBtn}`}
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copiedKey === `night-${night.nightNumber}` ? 'نُسخت' : 'نسخ'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleNightCompleted(night.nightNumber)}
                  aria-pressed={done}
                  className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${
                    done ? t.primaryBtn : t.secondaryBtn
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{done ? 'نُفّذت هذه الليلة ✓' : 'تثبيت تنفيذ الليلة'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
};

// ── ٢. خزانة الجرأة الزوجية (٣٦ بطاقة · ٦ فئات) ───────────────────────────────

export interface ArsenalViewProps {
  candlelightMode: boolean;
  categoryFilter?: ArsenalFilterId;
  onChangeCategoryFilter?: (filter: ArsenalFilterId) => void;
  favoriteArsenalIds: string[];
  onToggleFavoriteArsenal: (itemId: string) => void;
}

export const AnalArsenalView: React.FC<ArsenalViewProps> = ({
  candlelightMode,
  categoryFilter: controlledFilter,
  onChangeCategoryFilter,
  favoriteArsenalIds,
  onToggleFavoriteArsenal,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const [internalFilter, setInternalFilter] = useState<ArsenalFilterId>('all');
  const categoryFilter = controlledFilter ?? internalFilter;
  const setCategoryFilter = (next: ArsenalFilterId) => {
    setInternalFilter(next);
    onChangeCategoryFilter?.(next);
  };
  const { copiedId, copyText } = useCopyAction();

  const items = useMemo(() => {
    if (categoryFilter === 'all') return ANAL_ARSENAL;
    if (categoryFilter === 'favorites') {
      return ANAL_ARSENAL.filter((item) => favoriteArsenalIds.includes(item.id));
    }
    return ANAL_ARSENAL.filter((item) => item.category === categoryFilter);
  }, [categoryFilter, favoriteArsenalIds]);

  return (
    <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
      <div className="space-y-1">
        <p className={`text-[11px] font-extrabold ${t.accentText}`}>
          الترسانة الكاملة · {toArabicDigits(ANAL_ARSENAL.length)} بطاقة في {toArabicDigits(ANAL_ARSENAL_CATEGORIES.length)} فئات · المفضلة {toArabicDigits(favoriteArsenalIds.length)}
        </p>
        <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
          أدوات الإغواء، الهمس الصريح، وقفل الصباح
        </h2>
      </div>

      {/* Quiet Underline Filter Strip */}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 border-b ${t.hairline}`}>
        <button
          type="button"
          aria-pressed={categoryFilter === 'all'}
          onClick={() => setCategoryFilter('all')}
          className={`min-h-[44px] text-xs font-extrabold whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
            categoryFilter === 'all' ? t.quietTabActive : t.quietTabIdle
          }`}
        >
          الكل ({toArabicDigits(ANAL_ARSENAL.length)})
        </button>
        {ANAL_ARSENAL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={categoryFilter === cat.id}
            onClick={() => setCategoryFilter(cat.id)}
            className={`min-h-[44px] text-xs font-extrabold whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
              categoryFilter === cat.id ? t.quietTabActive : t.quietTabIdle
            }`}
          >
            {cat.title}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={categoryFilter === 'favorites'}
          onClick={() => setCategoryFilter('favorites')}
          className={`min-h-[44px] text-xs font-extrabold whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
            categoryFilter === 'favorites' ? t.quietTabActive : t.quietTabIdle
          }`}
        >
          مفضلتي ({toArabicDigits(favoriteArsenalIds.length)})
        </button>
      </div>

      {items.length === 0 ? (
        <div className={`rounded-[16px] p-8 text-center space-y-1.5 ${t.surfaceSoft}`}>
          <p className={`text-sm font-bold ${t.inkPrimary}`}>مفضلتكِ ما زالت فارغة</p>
          <p className={`text-xs ${t.inkMuted}`}>انقري على حفظ في أي بطاقة لإضافتها إلى قائمتكِ الخاصة.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-0">
          {items.map((item) => {
            const fav = favoriteArsenalIds.includes(item.id);
            const catTitle =
              ANAL_ARSENAL_CATEGORIES.find((c) => c.id === item.category)?.title ?? '';
            return (
              <div
                key={item.id}
                className={`py-5 border-b ${t.hairline} flex flex-col justify-between gap-3.5`}
              >
                <div className="space-y-2">
                  <p className={`text-[11px] font-extrabold ${t.accentText}`}>
                    {catTitle} · {item.intensity}
                  </p>
                  <h3 className={`font-display-ar text-base sm:text-lg font-extrabold ${t.inkPrimary}`}>
                    {item.title}
                  </h3>
                  <p className={`text-sm font-bold leading-relaxed ${t.inkPrimary}`}>
                    {item.content}
                  </p>
                  <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                    {item.executionTip}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavoriteArsenal(item.id)}
                    aria-pressed={fav}
                    className={`min-h-[44px] px-3.5 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                      fav ? t.primaryBtn : t.secondaryBtn
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-current' : ''}`} aria-hidden="true" />
                    <span>{fav ? 'في مفضلتي' : 'حفظ'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => copyText(item.id, item.content)}
                    className={`min-h-[44px] px-3.5 rounded-[12px_4px_12px_4px] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${t.ghostBtn}`}
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{copiedId === item.id ? 'تم النسخ ✓' : 'نسخ'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
};

// ── ٣. مهندس الليلة الزوجية (٥ مراحل متكاملة) ──────────────────────────────────

export interface NightBuilderViewProps {
  candlelightMode: boolean;
  ignitionMode?: IgnitionMode;
  personalizedPlan?: PersonalizedLiberationPlan;
  selection: NightBuilderSelection;
  onUpdateSelection: (sel: NightBuilderSelection) => void;
}

export const AnalNightBuilderView: React.FC<NightBuilderViewProps> = ({
  candlelightMode,
  ignitionMode = 'tonight-couple',
  personalizedPlan,
  selection,
  onUpdateSelection,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const { copiedId, copyText } = useCopyAction(1800);
  const blueprintCopied = copiedId === 'blueprint';

  const blueprint = useMemo(
    () => generateAnalNightBlueprint(selection, ignitionMode),
    [selection, ignitionMode]
  );

  const handleCopyBlueprint = () => {
    const fullPlan = [
      blueprint.headline,
      blueprint.ignitionContext,
      `١. شرارة النهار: ${blueprint.daytimeHook}`,
      `٢. تجهيز المسرح: ${blueprint.stagePrep}`,
      `٣. طقس الافتتاح: ${blueprint.openingRitual}`,
      '٤. التصاعد داخل الغرفة:',
      ...blueprint.escalationSteps.map((s, idx) => `   - ${toArabicDigits(idx + 1)}. ${s}`),
      `همسة القوة الليلة: ${blueprint.powerWhisper}`,
      `٥. قفل الصباح: ${blueprint.morningAnchor}`,
    ].join('\n');
    copyText('blueprint', fullPlan);
  };

  return (
    <div className="space-y-6">
      <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
        <div className="space-y-1">
          <p className={`text-[11px] font-extrabold ${t.accentText}`}>مهندس الليلة الزوجية · ٥ مراحل</p>
          <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
            فصّلي خطة ليلتكِ كاملةً من شرارة النهار حتى قفل الصباح
          </h2>
        </div>

        <div className="space-y-5">
          <div className={`space-y-2.5 pb-5 border-b ${t.hairline}`}>
            <p className={`text-xs font-extrabold ${t.accentText}`}>١. إيقاع وحرارة الليلة</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {ANAL_NIGHT_BUILDER_OPTIONS.heats.map((opt) => {
                const selected = selection.heat === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdateSelection({ ...selection, heat: opt.id })}
                    className={`min-h-[64px] w-full rounded-[14px_4px_14px_4px] p-3.5 text-right cursor-pointer transition-all space-y-1 ${
                      selected ? t.primaryBtn : t.secondaryBtn
                    }`}
                  >
                    <p className="text-sm font-extrabold">{opt.label}</p>
                    <p className={`text-xs leading-snug ${selected ? 'text-white/95' : t.inkSecondary}`}>
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className={`space-y-2.5 pb-5 border-b ${t.hairline}`}>
            <p className={`text-xs font-extrabold ${t.accentText}`}>٢. دوركِ في الغرفة</p>
            <div className="flex flex-wrap items-center gap-2">
              {ANAL_NIGHT_BUILDER_OPTIONS.roles.map((opt) => {
                const selected = selection.role === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdateSelection({ ...selection, role: opt.id })}
                    className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs sm:text-sm font-extrabold cursor-pointer transition-all ${
                      selected ? t.primaryBtn : t.secondaryBtn
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className={`text-xs font-extrabold ${t.accentText}`}>٣. محور الليلة الخلفية</p>
            <div className="flex flex-wrap items-center gap-2">
              {ANAL_NIGHT_BUILDER_OPTIONS.focuses.map((opt) => {
                const selected = selection.focus === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onUpdateSelection({ ...selection, focus: opt.id })}
                    className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs sm:text-sm font-extrabold cursor-pointer transition-all ${
                      selected ? t.primaryBtn : t.secondaryBtn
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </article>

      {/* Live 5-Stage Blueprint Folio */}
      <div className={`ad-cut-card ad-atelier-mat p-5 sm:p-8 border ${t.border} ${t.surface} space-y-6`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>{blueprint.subtitle}</p>
            <h3 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
              {blueprint.headline}
            </h3>
            <p className={`text-sm ${t.inkSecondary}`}>{blueprint.ignitionContext}</p>
          </div>

          <button
            type="button"
            onClick={handleCopyBlueprint}
            className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
          >
            <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{blueprintCopied ? 'نُسخت الخطة ✓' : 'نسخ خطة الليلة كاملة'}</span>
          </button>
        </div>

        <div className={`divide-y border-y ${t.hairline}`}>
          {[
            { num: '٠١', title: 'شرارة النهار', body: blueprint.daytimeHook },
            { num: '٠٢', title: 'تجهيز المسرح', body: blueprint.stagePrep },
            { num: '٠٣', title: 'طقس الافتتاح', body: blueprint.openingRitual },
          ].map((stage) => (
            <div key={stage.num} className="py-4 flex items-start gap-4">
              <span className={`font-display-ar text-lg font-extrabold tabular-nums-ar shrink-0 ${t.accentText}`}>
                {stage.num}
              </span>
              <div className="space-y-0.5">
                <p className={`text-xs font-extrabold ${t.accentText}`}>{stage.title}</p>
                <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>{stage.body}</p>
              </div>
            </div>
          ))}

          <div className="py-4 flex items-start gap-4">
            <span className={`font-display-ar text-lg font-extrabold tabular-nums-ar shrink-0 ${t.accentText}`}>
              ٠٤
            </span>
            <div className="space-y-2 flex-1">
              <p className={`text-xs font-extrabold ${t.accentText}`}>التصاعد داخل الغرفة</p>
              <ul className="space-y-1.5">
                {blueprint.escalationSteps.map((step, idx) => (
                  <li key={idx} className={`flex items-start gap-2 text-sm leading-relaxed ${t.inkPrimary}`}>
                    <span className={`font-extrabold tabular-nums-ar shrink-0 ${t.accentText}`}>
                      {toArabicDigits(idx + 1)}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="py-4 flex items-start gap-4">
            <span className={`font-display-ar text-lg font-extrabold tabular-nums-ar shrink-0 ${t.accentText}`}>
              ٠٥
            </span>
            <div className="space-y-0.5">
              <p className={`text-xs font-extrabold ${t.accentText}`}>قفل الصباح</p>
              <p className={`text-sm leading-relaxed ${t.inkPrimary}`}>{blueprint.morningAnchor}</p>
            </div>
          </div>
        </div>

        <div className={`rounded-[16px] p-5 text-center space-y-2 ${t.surfaceSoft}`}>
          <p className={`text-[11px] font-extrabold ${t.accentText}`}>همسة القوة الليلة</p>
          <p className={`font-display-ar text-lg font-extrabold ${t.inkPrimary}`}>{blueprint.powerWhisper}</p>
          {personalizedPlan && (
            <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
              جسر خريطتكِ الشخصية: {personalizedPlan.fiveStageBridge.peakProtection}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// ── ٤. عجلة التحدّي الدوّارة التفاعلية (١٤ تحدّياً طازجاً) ──────────────────────

export interface DareWheelViewProps {
  candlelightMode: boolean;
  activeDareIndex: number;
  favoriteDareIds: string[];
  acceptedDareIds?: string[];
  onChangeActiveDareIndex: (idx: number) => void;
  onToggleFavoriteDare: (dareId: string) => void;
  onToggleAcceptDare?: (dareId: string) => void;
}

export const DareWheelView: React.FC<DareWheelViewProps> = ({
  candlelightMode,
  activeDareIndex,
  favoriteDareIds,
  acceptedDareIds = [],
  onChangeActiveDareIndex,
  onToggleFavoriteDare,
  onToggleAcceptDare,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const reducedMotion = usePrefersReducedMotion();
  const { copiedId, copyText } = useCopyAction(1800);
  const count = ANAL_NIGHT_DARES.length;
  const sliceDeg = 360 / count;
  // Start slice 1 (activeDareIndex) dead-center beneath the 12 o'clock pointer needle
  const [rotationDeg, setRotationDeg] = useState<number>(
    () => -activeDareIndex * sliceDeg - sliceDeg / 2
  );
  const [spinning, setSpinning] = useState<boolean>(false);
  const [localAcceptedIds, setLocalAcceptedIds] = useState<string[]>([]);

  const activeDare = ANAL_NIGHT_DARES[activeDareIndex] ?? ANAL_NIGHT_DARES[0];
  const isFav = favoriteDareIds.includes(activeDare.id);
  const effectiveAcceptedIds = onToggleAcceptDare ? acceptedDareIds : localAcceptedIds;
  const isAccepted = effectiveAcceptedIds.includes(activeDare.id);

  const handleAcceptToggle = (dareId: string) => {
    if (onToggleAcceptDare) {
      onToggleAcceptDare(dareId);
      return;
    }
    setLocalAcceptedIds((prev) =>
      prev.includes(dareId) ? prev.filter((id) => id !== dareId) : [...prev, dareId]
    );
  };

  const spinWheel = () => {
    if (spinning) return;
    const candidates = ANAL_NIGHT_DARES.map((_, idx) => idx).filter((idx) => idx !== activeDareIndex);
    const nextIdx = candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
    const targetAngle = 360 - nextIdx * sliceDeg - sliceDeg / 2;

    if (reducedMotion) {
      onChangeActiveDareIndex(nextIdx);
      setRotationDeg(targetAngle);
      return;
    }

    setSpinning(true);
    const nextTotal = rotationDeg + 1440 + ((targetAngle - (rotationDeg % 360) + 360) % 360);
    setRotationDeg(nextTotal);
    window.setTimeout(() => {
      onChangeActiveDareIndex(nextIdx);
      setSpinning(false);
    }, 950);
  };

  const buildSlicePath = (idx: number) => {
    const startAngle = ((idx * sliceDeg - 90) * Math.PI) / 180;
    const endAngle = (((idx + 1) * sliceDeg - 90) * Math.PI) / 180;
    const x1 = 150 + 138 * Math.cos(startAngle);
    const y1 = 150 + 138 * Math.sin(startAngle);
    const x2 = 150 + 138 * Math.cos(endAngle);
    const y2 = 150 + 138 * Math.sin(endAngle);
    return `M150,150 L${x1.toFixed(2)},${y1.toFixed(2)} A138,138 0 0,1 ${x2.toFixed(2)},${y2.toFixed(2)} Z`;
  };

  const sliceColors = candlelightMode
    ? ['#591133', '#3D0B23', '#7A1745', '#490E2B']
    : ['#F7DCE7', '#FCEBF2', '#EFC2D4', '#F9E3EC'];

  const strokeHex = candlelightMode ? '#F5C5B8' : '#9E194D';
  const labelHex = candlelightMode ? '#FFF4F7' : '#4C0D2A';

  return (
    <article className={`relative overflow-hidden ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-7`}>
      <CornerRoseFiligree position="top-right" color={t.dividerColor} className="w-5 h-5 opacity-45" />
      <CornerRoseFiligree position="top-left" color={t.dividerColor} className="w-5 h-5 opacity-45" />
      <CornerRoseFiligree position="bottom-right" color={t.dividerColor} className="w-5 h-5 opacity-40" />
      <CornerRoseFiligree position="bottom-left" color={t.dividerColor} className="w-5 h-5 opacity-40" />

      <div className="text-center space-y-1.5 max-w-xl mx-auto">
        <ArchCrownOrnament color={t.dividerColor} />
        <p className={`text-[11px] font-extrabold ${t.accentText}`}>
          عجلة التحدّي الحسية · {toArabicDigits(count)} تحدّياً طازجاً
        </p>
        <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
          أديري العجلة… ودعي الصدفة تختار شرارة ليلتكِ
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
        {/* Physical Spinning SVG Wheel with Ornate Halo */}
        <div className="md:col-span-6 flex flex-col items-center gap-4">
          <div className="relative w-full max-w-[290px] aspect-square flex items-center justify-center p-2 fd-wheel-ring">
            {/* Pointer Needle */}
            <div
              aria-hidden="true"
              className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[18px]"
              style={{ borderTopColor: strokeHex }}
            />

            <svg
              viewBox="0 0 300 300"
              role="img"
              aria-label="عجلة دوّارة تضم أربعة عشر تحدياً زوجياً"
              className="w-full h-full drop-shadow-xl"
              style={{
                transform: `rotate(${rotationDeg}deg)`,
                transition: reducedMotion ? 'none' : 'transform 950ms cubic-bezier(0.2, 0.85, 0.25, 1)',
              }}
            >
              {ANAL_NIGHT_DARES.map((dare, idx) => {
                const midAngle = idx * sliceDeg + sliceDeg / 2 - 90;
                const rad = (midAngle * Math.PI) / 180;
                const tx = 150 + 102 * Math.cos(rad);
                const ty = 150 + 102 * Math.sin(rad);
                const labelRot = midAngle + 90;
                const isActiveSlice = idx === activeDareIndex;
                return (
                  <g key={dare.id}>
                    <path
                      d={buildSlicePath(idx)}
                      fill={
                        isActiveSlice
                          ? candlelightMode
                            ? '#D6286C'
                            : '#8E184B'
                          : sliceColors[idx % sliceColors.length]
                      }
                      stroke={strokeHex}
                      strokeOpacity={isActiveSlice ? '0.9' : '0.45'}
                      strokeWidth={isActiveSlice ? '2' : '1.2'}
                    />
                    <text
                      x={tx}
                      y={ty + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="bold"
                      fill={isActiveSlice ? '#FFFFFF' : labelHex}
                      transform={`rotate(${labelRot} ${tx} ${ty})`}
                    >
                      {toArabicDigits(idx + 1)}
                    </text>
                  </g>
                );
              })}
              <circle
                cx="150"
                cy="150"
                r="26"
                fill={candlelightMode ? '#1F0612' : '#FFFFFF'}
                stroke={strokeHex}
                strokeWidth="2.5"
              />
              <circle cx="150" cy="150" r="7" fill="#B01953" />
            </svg>
          </div>

          <button
            type="button"
            onClick={spinWheel}
            disabled={spinning}
            className={`min-h-[40px] px-6 rounded-full text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ad-shimmer-btn ${t.primaryBtn}`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${spinning ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{spinning ? 'العجلة تدور…' : 'أديري العجلة الآن'}</span>
          </button>
        </div>

        {/* Active Dare Reveal Panel */}
        <div className={`md:col-span-6 rounded-[20px] border ${t.borderStrong} p-5 sm:p-6 space-y-4 ${t.surfaceElevated}`}>
          <div className="space-y-1">
            <p className={`text-[11px] font-extrabold tabular-nums-ar ${t.accentText}`}>
              التحدّي رقم {toArabicDigits(activeDareIndex + 1)} من {toArabicDigits(count)}
            </p>
            <h3 className={`font-display-ar text-xl font-extrabold ${t.inkPrimary}`}>
              {activeDare.title}
            </h3>
          </div>

          <p className={`text-sm sm:text-base leading-[1.9] ${t.inkPrimary}`}>
            {activeDare.challenge}
          </p>

          <div className={`rounded-[14px] p-4 ${t.surfaceSoft}`}>
            <p className={`text-[10.5px] font-extrabold mb-1 ${t.accentText}`}>الهمسة المرافقة</p>
            <p className={`font-display-ar text-sm sm:text-base font-extrabold ${t.inkPrimary}`}>
              {activeDare.whisper}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleAcceptToggle(activeDare.id)}
              aria-pressed={isAccepted}
              className={`min-h-[38px] px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                isAccepted ? t.primaryBtn : t.secondaryBtn
              }`}
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isAccepted ? 'قبلتُ التحدّي الليلة ✓' : 'أقبل هذا التحدّي'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavoriteDare(activeDare.id)}
              aria-pressed={isFav}
              className={`min-h-[44px] px-3.5 rounded-[12px_4px_12px_4px] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${t.secondaryBtn}`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isFav ? 'محفوظ' : 'حفظ'}</span>
            </button>

            <button
              type="button"
              onClick={() => copyText(activeDare.id, `${activeDare.title}: ${activeDare.challenge} ${activeDare.whisper}`)}
              className={`min-h-[44px] px-3.5 rounded-[12px_4px_12px_4px] text-xs font-bold inline-flex items-center gap-1 cursor-pointer ${t.ghostBtn}`}
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copiedId === activeDare.id ? 'نُسخ ✓' : 'نسخ'}</span>
            </button>
          </div>
        </div>
      </div>

      {effectiveAcceptedIds.length > 0 && (
        <div className={`pt-4 border-t ${t.hairline} space-y-2.5`}>
          <p className={`text-xs font-extrabold ${t.accentText}`}>
            تحدّيات قبلتِها ({toArabicDigits(effectiveAcceptedIds.length)})
          </p>
          <div className="flex flex-wrap gap-2">
            {effectiveAcceptedIds.map((id) => {
              const idx = ANAL_NIGHT_DARES.findIndex((d) => d.id === id);
              const dare = ANAL_NIGHT_DARES[idx];
              if (!dare) return null;
              return (
                <button
                  key={`acc-${id}`}
                  type="button"
                  onClick={() => onChangeActiveDareIndex(idx)}
                  className={`min-h-[36px] px-3 rounded-full text-xs font-bold cursor-pointer ${
                    idx === activeDareIndex ? t.primaryBtn : t.secondaryBtn
                  }`}
                >
                  ✓ {dare.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {favoriteDareIds.length > 0 && (
        <div className={`pt-5 border-t ${t.hairline} space-y-2.5`}>
          <p className={`text-xs font-extrabold ${t.accentText}`}>
            تحدّياتكِ المحفوظة ({toArabicDigits(favoriteDareIds.length)})
          </p>
          <div className="flex flex-wrap gap-2">
            {favoriteDareIds.map((id) => {
              const idx = ANAL_NIGHT_DARES.findIndex((d) => d.id === id);
              const dare = ANAL_NIGHT_DARES[idx];
              if (!dare) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeActiveDareIndex(idx)}
                  className={`min-h-[36px] px-3 rounded-full text-xs font-bold cursor-pointer ${
                    idx === activeDareIndex ? t.primaryBtn : t.secondaryBtn
                  }`}
                >
                  {dare.title}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
};

// ── ٥. ميثاق التحرر (١٠ بنود) + بوصلة التحوّل ذات المحاور الخمسة ──────────────

export interface LiberationCharterViewProps {
  candlelightMode: boolean;
  compass?: readonly TransformationCompassAxis[];
  charterVowIds: string[];
  charterCustomLine: string;
  charterSealed: boolean;
  onToggleCharterVow: (vowId: string) => void;
  onUpdateCharterCustomLine: (line: string) => void;
  onToggleSealCharter: () => void;
}

export const LiberationCharterView: React.FC<LiberationCharterViewProps> = ({
  candlelightMode,
  compass = [],
  charterVowIds,
  charterCustomLine,
  charterSealed,
  onToggleCharterVow,
  onUpdateCharterCustomLine,
  onToggleSealCharter,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const { copiedId, copyText } = useCopyAction(1800);

  const selectedVows = LIBERATION_CHARTER_VOWS.filter((v) => charterVowIds.includes(v.id));
  const handleCopyCharter = () => {
    const lines = [
      'ميثاق التحرر الزوجي — الباب المغلق',
      ...selectedVows.map((v, idx) => `${toArabicDigits(idx + 1)}. ${v.title}: ${v.statement}`),
      ...(charterCustomLine.trim() ? [`عهدي الخاص: ${charterCustomLine.trim()}`] : []),
      charterSealed ? 'الحالة: ميثاق مختوم بإرادتي الكاملة ✓' : 'الحالة: مسودة قيد الصياغة',
    ].join('\n');
    copyText('charter-full', lines);
  };

  return (
    <div className="space-y-6">
      {/* 5-Axis Transformation Compass */}
      {compass.length > 0 && (
        <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold ${t.accentText}`}>
                <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>بوصلة التحوّل الحقيقية</span>
              </span>
              <h2 className={`font-display-ar text-lg sm:text-xl font-extrabold ${t.inkPrimary}`}>
                أين وصلتِ عبر محاوركِ الخمسة الآن
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
            {compass.map((axis) => (
              <div key={axis.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className={`font-extrabold ${t.inkPrimary}`}>{axis.label}</span>
                  <span className={`font-bold tabular-nums-ar ${t.accentText}`}>
                    {axis.levelLabel} · {toArabicDigits(axis.score)}٪
                  </span>
                </div>
                <div className={`w-full h-2 rounded-full overflow-hidden ${t.progressTrack}`}>
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${t.progressFill}`}
                    style={{ width: `${Math.max(4, axis.score)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      )}

      {/* Wax-Sealed Charter Document */}
      <div className="relative overflow-hidden ad-cut-card ad-welcome-folio">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-3 z-20 ad-book-spine-edge"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-3 left-0 w-[4px] z-20 ad-welcome-page-edges opacity-85"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8px] z-20 ad-ornate-card-ring"
        />
        <CornerRoseFiligree position="top-left" color={t.dividerColor} insetFrame className="opacity-60" />
        <CornerRoseFiligree position="top-right" color={t.dividerColor} insetFrame className="opacity-60" />
        <CornerRoseFiligree position="bottom-left" color={t.dividerColor} insetFrame className="opacity-55" />
        <CornerRoseFiligree position="bottom-right" color={t.dividerColor} insetFrame className="opacity-55" />

        <div className="relative z-10 ps-7 pe-5 sm:ps-10 sm:pe-8 py-7 sm:py-10 space-y-6">
          <div className="flex flex-col items-center text-center max-w-xl mx-auto space-y-2.5">
            <ArchCrownOrnament color={t.dividerColor} />
            <WaxSealCrest
              stamped={charterSealed}
              accentHex={candlelightMode ? '#B01953' : '#9E194D'}
              className={`w-14 h-14 ${charterSealed ? 'ad-wax-stamped' : ''}`}
            />
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>
              ميثاقكِ الحرّ بإرادتكِ · مختار {toArabicDigits(charterVowIds.length)} من {toArabicDigits(LIBERATION_CHARTER_VOWS.length)} بنود
            </p>
            <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold leading-snug ${t.inkPrimary}`}>
              ميثاق التحرر الزوجي: توقيعكِ على نسختكِ الجريئة المتحرّرة
            </h2>
            <p className={`text-sm leading-relaxed ${t.inkSecondary}`}>
              هذا الميثاق عهدٌ حرٌّ بينكِ وبين أنوثتكِ على كسر التردّد واستقبال اللذة الخلفية مع زوجكِ بالفضول والاسترخاء والوضوح.
            </p>
            <RoseDivider color={t.dividerColor} className="max-w-[180px] opacity-75" />
          </div>

          <div className={`divide-y border-y ${t.hairline}`}>
            {LIBERATION_CHARTER_VOWS.map((vow) => {
              const picked = charterVowIds.includes(vow.id);
              return (
                <button
                  key={vow.id}
                  type="button"
                  onClick={() => onToggleCharterVow(vow.id)}
                  aria-pressed={picked}
                  className="w-full min-h-[58px] py-4 px-2 text-right flex items-start justify-between gap-4 cursor-pointer transition-opacity hover:opacity-90"
                >
                  <div className="space-y-1">
                    <h3 className={`font-display-ar text-base font-extrabold ${picked ? t.accentText : t.inkPrimary}`}>
                      {vow.title}
                    </h3>
                    <p className={`text-xs sm:text-sm leading-relaxed ${t.inkSecondary}`}>{vow.statement}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`mt-1 w-6 h-6 rounded-full shrink-0 inline-flex items-center justify-center ${
                      picked ? t.primaryBtn : `border ${t.borderStrong}`
                    }`}
                  >
                    {picked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="charter-custom-line" className={`block text-xs font-extrabold ${t.accentText}`}>
                جملتكِ الخاصة في هذا الميثاق (اختياري)
              </label>
              <input
                id="charter-custom-line"
                type="text"
                value={charterCustomLine}
                onChange={(e) => onUpdateCharterCustomLine(e.target.value)}
                placeholder="اكتبي عهداً شخصياً لنفسكِ أو قراراً لليلة القادمة مع زوجكِ..."
                className={`w-full min-h-[44px] px-4 py-2 rounded-[12px_4px_12px_4px] text-sm ${t.inputField}`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className={`text-xs sm:text-sm font-bold ${t.inkSecondary}`}>
                {charterSealed
                  ? 'تم ختم ميثاقكِ بنجاح — كل خطوة تخطينها الآن تنبع من اختياركِ وحريتكِ.'
                  : 'حين تشعرين أن هذه الكلمات تمثّلكِ الآن، اختمي ميثاق تحرّركِ بضغطة واحدة.'}
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopyCharter}
                  className={`min-h-[38px] px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{copiedId === 'charter-full' ? 'نُسخ الميثاق ✓' : 'نسخ الميثاق كاملاً'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleSealCharter}
                  aria-pressed={charterSealed}
                  className={`min-h-[38px] px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    charterSealed ? t.secondaryBtn : `ad-shimmer-btn ${t.primaryBtn}`
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{charterSealed ? 'مختوم باسمي ✓' : 'أختم ميثاق تحرّري الآن'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
