/**
 * الفصل ١: كاسر الأقنعة — ١٢ عقدة نفسية وجنسية حقيقية
 * يتضمّن ستارة كشف تفاعلية لإزاحة «القناع الموروث» وإظهار «الحقيقة المحرّرة».
 */

import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Flame, Sparkles, Unlock } from 'lucide-react';
import { ANAL_DECONSTRUCT_CARDS } from '../../forbidden-door/stage1Data.ts';
import type { KnotId } from '../../forbidden-door/types.ts';
import {
  ArchCrownOrnament,
  AtelierSilkSpandrel,
  CornerRoseFiligree,
  RoseDivider,
  RoseStarOrnament,
} from '../RoseFiligree.tsx';
import { getForbiddenDoorTheme, toArabicDigits, usePrefersReducedMotion } from './themeTokens.ts';

const CONFIDENCE_ARTWORK = '/src/assets/images/chapter_confidence_1797630649371.jpg';

export interface StageDeconstructProps {
  candlelightMode: boolean;
  activeIndex?: number;
  onChangeActiveIndex?: (idx: number) => void;
  knotSelections: Partial<Record<KnotId, string>>;
  flippedKnotIds: KnotId[];
  onSelectShiftChoice: (knotId: KnotId, choiceId: string) => void;
  onUnlockKnot: (knotId: KnotId) => void;
  onContinueToFantasy: () => void;
}

export const StageDeconstruct: React.FC<StageDeconstructProps> = ({
  candlelightMode,
  activeIndex: controlledIndex,
  onChangeActiveIndex,
  knotSelections,
  flippedKnotIds,
  onSelectShiftChoice,
  onUnlockKnot,
  onContinueToFantasy,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const reducedMotion = usePrefersReducedMotion();
  const [internalIndex, setInternalIndex] = useState(0);
  const activeIndex = controlledIndex ?? internalIndex;
  const setActiveIndex = (idx: number) => {
    setInternalIndex(idx);
    onChangeActiveIndex?.(idx);
  };

  const currentCard = ANAL_DECONSTRUCT_CARDS[activeIndex] ?? ANAL_DECONSTRUCT_CARDS[0];
  const selectedChoiceId = knotSelections[currentCard.id];
  const selectedChoice = currentCard.shiftChoices.find((c) => c.id === selectedChoiceId);
  const isUnlocked = flippedKnotIds.includes(currentCard.id);
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < ANAL_DECONSTRUCT_CARDS.length - 1;

  // Interactive Mask-Breaker Curtain state (0 = veil over truth, 100 = mask peeled away)
  const [revealPercent, setRevealPercent] = useState<number>(isUnlocked ? 100 : 18);

  useEffect(() => {
    setRevealPercent(flippedKnotIds.includes(currentCard.id) ? 100 : 18);
  }, [currentCard.id, flippedKnotIds]);

  const maskFullyPeeled = revealPercent >= 78;

  return (
    <section
      aria-label="كاسر الأقنعة والنظرة الجديدة"
      className="flex flex-col gap-6 text-right"
    >
      {/* Bound Couture Folio Opener */}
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
          {/* Header Meta & Artwork Pair */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
            <div className="sm:col-span-7 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold tabular-nums-ar ${t.accentText}`}>
                  <RoseStarOrnament className="w-3 h-3 shrink-0" />
                  <span>
                    الفصل الأول · {toArabicDigits(activeIndex + 1)} من {toArabicDigits(ANAL_DECONSTRUCT_CARDS.length)}
                  </span>
                </span>

                <div className="flex items-center gap-1" role="group" aria-label="التنقل بين الأقنعة">
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={() => hasPrev && setActiveIndex(activeIndex - 1)}
                    aria-label="القناع السابق"
                    className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center cursor-pointer ${
                      hasPrev ? t.ghostBtn : 'opacity-25 cursor-not-allowed'
                    }`}
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={() => hasNext && setActiveIndex(activeIndex + 1)}
                    aria-label="القناع التالي"
                    className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center cursor-pointer ${
                      hasNext ? t.ghostBtn : 'opacity-25 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <h1 className={`font-display-ar text-2xl sm:text-3xl font-extrabold leading-[1.26] text-balance ${t.inkPrimary}`}>
                اسحبي القناع… لترين رغبتكِ كما هي بلا خجلٍ موروث
              </h1>

              <p className={`text-sm font-medium leading-relaxed ${t.inkSecondary}`}>
                {currentCard.kicker.split('·')[1]?.trim() || `القناع ${toArabicDigits(currentCard.order)}`} — قلّبي بين {toArabicDigits(ANAL_DECONSTRUCT_CARDS.length)} عقدة حقيقية وارفعي الستارة عن كل واحدة.
              </p>

              {/* Quiet Underline Numeral Strip for 12 Knots */}
              <div
                className={`flex flex-wrap items-center gap-0.5 border-b ${t.hairline} pt-1`}
                role="tablist"
                aria-label="العقد النفسية الاثنتا عشرة"
              >
                {ANAL_DECONSTRUCT_CARDS.map((card, idx) => {
                  const active = idx === activeIndex;
                  const unlocked = flippedKnotIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`${toArabicDigits(card.order)} · ${card.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`min-h-[44px] min-w-[44px] px-1.5 text-xs sm:text-sm font-extrabold tabular-nums-ar inline-flex items-center justify-center gap-0.5 border-b-2 -mb-px cursor-pointer transition-colors ${
                        active
                          ? t.quietTabActive
                          : unlocked
                            ? `${t.accentText} border-transparent opacity-85 hover:opacity-100`
                            : t.quietTabIdle
                      }`}
                    >
                      <span>{toArabicDigits(card.order)}</span>
                      {unlocked && !active && <Check className="w-2.5 h-2.5" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Unobstructed Arched Mirror Plate with Silk Spandrels */}
            <div className="sm:col-span-5 flex flex-col items-center gap-2.5">
              <ArchCrownOrnament color={t.dividerColor} />
              <div className="relative overflow-hidden ad-welcome-arch-frame w-full max-w-[260px] sm:max-w-none aspect-[4/3] p-1.5 rounded-[36px_36px_14px_14px]">
                <img
                  src={CONFIDENCE_ARTWORK}
                  alt="مرآة نحاسية عتيقة تعكس ضوء الشموع مع وردة دافئة"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-[30px_30px_8px_8px]"
                />
                <AtelierSilkSpandrel position="top-right" className="text-[#F5C5B8] opacity-65" />
                <AtelierSilkSpandrel position="top-left" className="text-[#F5C5B8] opacity-65" />
              </div>
              <div className="text-center">
                <span className={`text-[11px] font-bold tabular-nums-ar ${t.accentText}`}>
                  العقدة {toArabicDigits(currentCard.order)}
                </span>
                <h2 className={`font-display-ar text-base font-extrabold leading-snug ${t.inkPrimary}`}>
                  {currentCard.title}
                </h2>
              </div>
            </div>
          </div>

          <RoseDivider color={t.dividerColor} className="opacity-65" />

          {/* Interactive Mask-Breaker Reveal Curtain */}
          <div className={`rounded-[20px] border ${t.borderStrong} p-5 sm:p-6 space-y-4 ${t.surfaceSoft}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold ${t.accentText}`}>
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>ستارة كسر القناع التفاعلية</span>
              </span>

              <button
                type="button"
                onClick={() => setRevealPercent(maskFullyPeeled ? 12 : 100)}
                className={`min-h-[38px] px-3.5 rounded-full text-xs font-extrabold cursor-pointer transition-colors ${
                  maskFullyPeeled ? t.secondaryBtn : t.primaryBtn
                }`}
              >
                {maskFullyPeeled ? 'أعيدي القناع للمقارنة' : 'ارفعي القناع الآن'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              <div
                className={`rounded-[16px] p-4 sm:p-5 border ${t.hairline} space-y-2.5 flex flex-col justify-between ${
                  reducedMotion ? '' : 'transition-opacity duration-300'
                }`}
                style={{ opacity: Math.max(0.42, 1 - revealPercent / 180) }}
              >
                <div className="space-y-2">
                  <p className={`text-[11px] font-extrabold ${t.inkMuted}`}>القناع الموروث</p>
                  <p className={`font-display-ar text-base sm:text-lg font-bold leading-snug ${t.inkPrimary}`}>
                    {currentCard.oldScript}
                  </p>
                  <p className={`text-xs sm:text-sm leading-[1.8] ${t.inkSecondary}`}>
                    {currentCard.hiddenFeeling}
                  </p>
                </div>
                <p className={`text-xs leading-relaxed pt-2.5 border-t ${t.hairline} ${t.inkMuted}`}>
                  <span className="font-bold">الفخ النفسي: </span>
                  {currentCard.psychologicalTrap}
                </p>
              </div>

              <div
                className={`relative rounded-[16px] p-4 sm:p-5 border ${t.borderStrong} space-y-2.5 flex flex-col justify-between overflow-hidden ${t.surfaceElevated}`}
              >
                <div className="space-y-2">
                  <p className={`text-[11px] font-extrabold ${t.accentText}`}>الحقيقة المحرّرة</p>
                  <p className={`font-display-ar text-base sm:text-lg font-extrabold leading-snug ${t.inkPrimary}`}>
                    {currentCard.liberationTruth}
                  </p>
                  <p className={`text-xs sm:text-sm leading-[1.8] ${t.inkSecondary}`}>
                    {currentCard.boldShift}
                  </p>
                </div>
                <p className={`text-xs font-semibold leading-relaxed pt-2.5 border-t ${t.hairline} ${t.inkPrimary}`}>
                  <span className={`font-extrabold ${t.accentText}`}>الآن: </span>
                  {currentCard.restrainedVsLiberated.liberated}
                </p>

                {/* Velvet veil receding as the user peels the slider */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 flex items-center justify-center ${
                    reducedMotion ? '' : 'transition-opacity duration-200'
                  }`}
                  style={{
                    opacity: revealPercent >= 95 ? 0 : Math.max(0, (100 - revealPercent) / 100) * 0.92,
                    backdropFilter: revealPercent < 70 ? 'blur(4px)' : 'none',
                    backgroundColor: candlelightMode
                      ? 'rgba(34, 8, 21, 0.86)'
                      : 'rgba(255, 240, 246, 0.88)',
                  }}
                >
                  <span className={`text-xs font-extrabold ${t.accentText}`}>
                    اسحبي المؤشّر لكشف الحقيقة
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-[11px] font-bold">
                <label htmlFor="mask-reveal-slider" className={t.inkMuted}>
                  مقدار كشف الحقيقة المحرّرة
                </label>
                <span className={`tabular-nums-ar font-extrabold ${t.accentText}`}>
                  {toArabicDigits(revealPercent)}٪
                </span>
              </div>
              <input
                id="mask-reveal-slider"
                type="range"
                min={0}
                max={100}
                step={2}
                value={revealPercent}
                onChange={(e) => setRevealPercent(Number(e.target.value))}
                className="w-full h-11 accent-[#B01953] cursor-pointer"
              />
            </div>
          </div>

          {/* Soft Open Micro-Action Wash */}
          <div className={`rounded-[16px] p-5 space-y-1.5 ${t.surfaceSoft}`}>
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>خطوة البدء المباشرة</p>
            <p className={`text-sm sm:text-[15.5px] font-bold leading-relaxed ${t.inkPrimary}`}>
              {currentCard.microActionNow}
            </p>
          </div>

          {/* Open Hairline Reflection Choices wired to signalTag */}
          <div className="space-y-3">
            <p className={`text-xs font-bold ${t.inkMuted}`}>
              أي عبارةٍ تصف مكانكِ بدقة الآن؟ (تُخصّص خطّتكِ تلقائياً)
            </p>
            <div className={`flex flex-col divide-y border-y ${t.hairline}`}>
              {currentCard.shiftChoices.map((choice) => {
                const isSelected = selectedChoiceId === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectShiftChoice(currentCard.id, choice.id)}
                    className={`w-full min-h-[54px] py-3.5 px-2 text-right flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                      isSelected ? t.accentText : `${t.inkPrimary} hover:opacity-80`
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <span className="block text-sm font-bold leading-snug">{choice.label}</span>
                      <span className={`block text-[11px] font-semibold ${isSelected ? t.accentText : t.inkMuted}`}>
                        بصمة الإشارة: {choice.signalTag}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`w-6 h-6 rounded-full shrink-0 inline-flex items-center justify-center ${
                        isSelected ? t.primaryBtn : `border ${t.borderStrong}`
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedChoice && (
              <p className={`text-xs sm:text-sm font-bold leading-relaxed pt-1 ${t.accentText}`}>
                {selectedChoice.unlockInsight}
              </p>
            )}
          </div>

          {/* Ornate Pull-Quote Folio */}
          <blockquote className="fd-quote-sheet relative overflow-hidden px-5 py-5 sm:py-6 text-center space-y-2.5">
            <CornerRoseFiligree position="top-right" color={t.dividerColor} className="w-4 h-4 opacity-45" />
            <CornerRoseFiligree position="bottom-left" color={t.dividerColor} className="w-4 h-4 opacity-45" />
            <RoseDivider color={t.dividerColor} className="max-w-[140px] mx-auto opacity-70" />
            <p className={`font-display-ar text-lg sm:text-xl font-extrabold leading-relaxed max-w-xl mx-auto ${t.accentText}`}>
              «{currentCard.ownershipLine}»
            </p>
          </blockquote>
        </div>
      </article>

      {/* Sleek Compact Couture Footer Bar */}
      <footer className="fd-footer-bar px-2.5 py-2 flex items-center justify-between gap-2 max-w-xl w-full mx-auto">
        <button
          type="button"
          onClick={() => {
            if (!isUnlocked) {
              onUnlockKnot(currentCard.id);
            }
            if (hasNext) {
              setActiveIndex(activeIndex + 1);
            }
          }}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            isUnlocked ? t.secondaryBtn : `ad-shimmer-btn ${t.primaryBtn}`
          }`}
        >
          <Unlock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {isUnlocked
              ? hasNext
                ? 'تم التثبيت · التالي'
                : 'تم التثبيت ✓'
              : 'ثبّتي هذه الرؤية'}
          </span>
        </button>

        <button
          type="button"
          onClick={onContinueToFantasy}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
        >
          <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>التالي: الجسد واللذة</span>
          <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </footer>
    </section>
  );
};
