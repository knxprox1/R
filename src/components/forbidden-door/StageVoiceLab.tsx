/**
 * الفصل ٤: صالون الصوت والمبادرة الزوجية
 * مستوى جرأة واحد موحّد وصريح مصنّف حسب ٦ مواقف حقيقية (٣٦ همسة + ٨ محاكيات + صانعة الرسائل).
 * يتضمّن بطاقات قلب الهمسة (Flip & Copy) لكسر حاجز الصوت بمتعة وخصوصية.
 */

import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Eye, EyeOff, Flame } from 'lucide-react';
import {
  ANAL_VOICE_PHRASES,
  ANAL_VOICE_ROLEPLAYS,
  generateAnalIgnitionMessage,
  VOICE_SITUATIONS,
} from '../../forbidden-door/stage3Data.ts';
import type { VoiceMessageSelection, VoiceSituationFilter } from '../../forbidden-door/types.ts';
import {
  ArchCrownOrnament,
  AtelierSilkSpandrel,
  CornerRoseFiligree,
  RoseDivider,
  RoseStarOrnament,
  WaxSealCrest,
} from '../RoseFiligree.tsx';
import { getForbiddenDoorTheme, toArabicDigits, usePrefersReducedMotion } from './themeTokens.ts';
import { useCopyAction } from './useCopyAction.ts';

const VOICE_STUDIO_ARTWORK = '/src/assets/images/chapter_voice_studio_1797630649948.jpg';

export interface StageVoiceLabProps {
  candlelightMode: boolean;
  selectedSituation?: VoiceSituationFilter;
  onChangeSelectedSituation?: (situation: VoiceSituationFilter) => void;
  practicedPhraseIds: string[];
  voiceRoleplayChoices: Record<string, string>;
  voiceMessageSelection: VoiceMessageSelection;
  onTogglePracticedPhrase: (phraseId: string) => void;
  onSelectVoiceRoleplay: (scenarioId: string, responseId: string) => void;
  onUpdateVoiceMessageSelection: (sel: VoiceMessageSelection) => void;
  onBackToFantasy: () => void;
  onContinueToArena: () => void;
}

export const StageVoiceLab: React.FC<StageVoiceLabProps> = ({
  candlelightMode,
  selectedSituation: controlledSituation,
  onChangeSelectedSituation,
  practicedPhraseIds,
  voiceRoleplayChoices,
  voiceMessageSelection,
  onTogglePracticedPhrase,
  onSelectVoiceRoleplay,
  onUpdateVoiceMessageSelection,
  onBackToFantasy,
  onContinueToArena,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const reducedMotion = usePrefersReducedMotion();
  const [internalSituation, setInternalSituation] = useState<VoiceSituationFilter>('self-mirror');
  const selectedSituation = controlledSituation ?? internalSituation;
  const setSelectedSituation = (next: VoiceSituationFilter) => {
    setInternalSituation(next);
    onChangeSelectedSituation?.(next);
  };
  const [revealedCardIds, setRevealedCardIds] = useState<Record<string, boolean>>({});
  const [revealAll, setRevealAll] = useState<boolean>(true);
  const { copiedId, copyText } = useCopyAction(1800);

  const visiblePhrases =
    selectedSituation === 'all'
      ? ANAL_VOICE_PHRASES
      : ANAL_VOICE_PHRASES.filter((item) => item.situationId === selectedSituation);

  const toggleRevealCard = (id: string) => {
    setRevealedCardIds((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? revealAll),
    }));
  };

  const handleToggleRevealAll = () => {
    const next = !revealAll;
    setRevealAll(next);
    setRevealedCardIds({});
  };

  const customMessage = generateAnalIgnitionMessage(voiceMessageSelection);

  return (
    <section
      aria-label="اللغة والصوت"
      className="flex flex-col gap-6 text-right"
    >
      {/* Bound Couture Correspondence Salon Header */}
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
                <span>الفصل الرابع · صالون الهمس والصوت</span>
              </span>
              <h1 className={`font-display-ar text-2xl sm:text-3xl font-extrabold leading-[1.26] text-balance ${t.inkPrimary}`}>
                جرأةٌ واحدةٌ واضحة… مصنّفة حسب الموقف الذي تعيشينه
              </h1>
              <p className={`text-sm font-medium leading-relaxed ${t.inkSecondary}`}>
                لا توجد مستوياتٌ خجولةٌ هنا؛ بل {toArabicDigits(ANAL_VOICE_PHRASES.length)} همسة زوجية صريحة جاهزة عبر {toArabicDigits(VOICE_SITUATIONS.length)} مواقف حقيقية من المرآة حتى الصباح.
              </p>
            </div>

            <div className="sm:col-span-5 flex flex-col items-center gap-2">
              <ArchCrownOrnament color={t.dividerColor} />
              <div className="relative overflow-hidden ad-welcome-arch-frame w-full max-w-[260px] sm:max-w-none aspect-[4/3] p-1.5 rounded-[36px_36px_14px_14px]">
                <img
                  src={VOICE_STUDIO_ARTWORK}
                  alt="ورق رسائل فاخر مع قلم ذهبي وختم شمعي قرمزي"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-[30px_30px_8px_8px]"
                />
                <AtelierSilkSpandrel position="top-right" className="text-[#F5C5B8] opacity-65" />
                <AtelierSilkSpandrel position="top-left" className="text-[#F5C5B8] opacity-65" />
              </div>
              <p className={`text-[11px] font-bold text-center ${t.inkMuted}`}>
                جملةٌ واحدةٌ صادقة تُشعل إيقاع الليلة كلّها
              </p>
            </div>
          </div>

          {/* Quiet Underline Situation Tabs (6 Situations + All) */}
          <div
            role="tablist"
            aria-label="مواقف الصوت والهمس"
            className={`flex flex-wrap items-center gap-x-4 gap-y-1 border-b ${t.hairline}`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedSituation === 'all'}
              onClick={() => setSelectedSituation('all')}
              className={`min-h-[44px] text-xs sm:text-[13px] font-extrabold whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
                selectedSituation === 'all' ? t.quietTabActive : t.quietTabIdle
              }`}
            >
              الكل ({toArabicDigits(ANAL_VOICE_PHRASES.length)})
            </button>
            {VOICE_SITUATIONS.map((sit) => {
              const active = selectedSituation === sit.id;
              return (
                <button
                  key={sit.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedSituation(sit.id)}
                  className={`min-h-[44px] text-xs sm:text-[13px] font-extrabold whitespace-nowrap border-b-2 -mb-px cursor-pointer transition-colors ${
                    active ? t.quietTabActive : t.quietTabIdle
                  }`}
                >
                  {sit.title}
                </button>
              );
            })}
          </div>
        </div>
      </article>

      {/* Flip & Copy Whisper Card Deck */}
      <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className={`text-[11px] font-extrabold ${t.accentText}`}>
              مجموعة بطاقات الهمس · اضغطي لقلب البطاقة أو نسخها
            </p>
            <h2 className={`font-display-ar text-lg sm:text-xl font-extrabold ${t.inkPrimary}`}>
              {selectedSituation === 'all'
                ? 'كل الهمسات الزوجية الجاهزة'
                : VOICE_SITUATIONS.find((s) => s.id === selectedSituation)?.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleToggleRevealAll}
            className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
          >
            {revealAll ? (
              <>
                <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>وضعية القلب التفاعلي</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>إظهار كل الهمسات</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visiblePhrases.map((item) => {
            const practiced = practicedPhraseIds.includes(item.id);
            const isCopied = copiedId === item.id;
            const isRevealed = revealedCardIds[item.id] ?? revealAll;
            return (
              <div
                key={item.id}
                className={`relative overflow-hidden rounded-[18px] border p-5 flex flex-col justify-between gap-4 ${
                  reducedMotion ? '' : 'transition-all duration-300'
                } ${isRevealed ? `${t.surfaceElevated} ${t.borderStrong}` : `${t.surfaceSoft} ${t.hairline}`}`}
              >
                {isRevealed && (
                  <CornerRoseFiligree position="bottom-left" color={t.dividerColor} className="w-4 h-4 opacity-35" />
                )}
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <p className={`text-[11px] font-extrabold ${t.accentText}`}>
                        {item.situationLabel}
                      </p>
                      <p className={`text-xs font-semibold ${t.inkMuted}`}>{item.moment}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleRevealCard(item.id)}
                      aria-expanded={isRevealed}
                      className={`min-h-[44px] px-3 rounded-[10px_4px_10px_4px] text-[11px] font-extrabold shrink-0 cursor-pointer ${t.ghostBtn}`}
                    >
                      {isRevealed ? 'إخفاء' : 'اكشفي الهمسة'}
                    </button>
                  </div>

                  {isRevealed ? (
                    <div className="space-y-2 pt-1">
                      <p className={`font-display-ar text-base sm:text-lg font-extrabold leading-relaxed ${t.inkPrimary}`}>
                        {item.phrase}
                      </p>
                      <p className={`text-xs leading-relaxed ${t.inkSecondary}`}>
                        {item.whyItWorks}
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleRevealCard(item.id)}
                      className={`w-full min-h-[76px] rounded-[14px] border border-dashed ${t.border} flex items-center justify-center text-xs sm:text-sm font-extrabold cursor-pointer ${t.accentText}`}
                    >
                      تخيّلي اللحظة أولاً… ثم انقري لكشف الهمسة
                    </button>
                  )}
                </div>

                {isRevealed && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-current/10">
                    <button
                      type="button"
                      onClick={() => onTogglePracticedPhrase(item.id)}
                      aria-pressed={practiced}
                      className={`min-h-[44px] px-3.5 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                        practiced ? t.primaryBtn : t.secondaryBtn
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{practiced ? 'نطقتها ✓' : 'نطقتها الآن'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(item.id, item.phrase)}
                      aria-label="نسخ الهمسة"
                      className={`min-h-[44px] px-3 rounded-[12px_4px_12px_4px] text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${t.ghostBtn}`}
                    >
                      <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isCopied ? 'تم النسخ ✓' : 'نسخ'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </article>

      {/* 8 Marital Roleplay Dialogues */}
      <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
        <div className="text-center space-y-1">
          <p className={`text-[11px] font-extrabold ${t.accentText}`}>
            محاكاة الحوار الزوجي ({toArabicDigits(ANAL_VOICE_ROLEPLAYS.length)} مواقف)
          </p>
          <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
            ردود واثقة تحفظ الشغف وتوقف التسرّع بلطف
          </h2>
          <RoseDivider color={t.dividerColor} className="max-w-[160px] mx-auto opacity-65 pt-1" />
        </div>

        <div className={`divide-y border-y ${t.hairline}`}>
          {ANAL_VOICE_ROLEPLAYS.map((rp) => {
            const chosenId = voiceRoleplayChoices[rp.id];
            const chosen = rp.boldResponses.find((r) => r.id === chosenId);
            return (
              <div key={rp.id} className="py-6 space-y-4">
                <div className="space-y-1.5">
                  <p className={`text-[11px] font-extrabold ${t.accentText}`}>{rp.momentLabel}</p>
                  <p className={`font-display-ar text-lg sm:text-xl font-extrabold leading-snug ${t.inkPrimary}`}>
                    {rp.husbandPrompt}
                  </p>
                  <p className={`text-xs leading-relaxed ${t.inkMuted}`}>{rp.timidTrap}</p>
                </div>

                <div className="flex flex-col gap-2">
                  {rp.boldResponses.map((resp) => {
                    const selected = chosenId === resp.id;
                    return (
                      <button
                        key={resp.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelectVoiceRoleplay(rp.id, resp.id)}
                        className={`w-full min-h-[52px] text-right rounded-[14px_4px_14px_4px] px-4 py-3 transition-all space-y-1 cursor-pointer ${
                          selected ? t.primaryBtn : t.secondaryBtn
                        }`}
                      >
                        <p className={`text-[11px] font-extrabold ${selected ? 'text-white/95' : t.accentText}`}>
                          {resp.tone}
                        </p>
                        <p className="text-sm font-bold leading-relaxed">{resp.line}</p>
                      </button>
                    );
                  })}
                </div>

                {chosen && (
                  <div className={`rounded-[14px] px-4 py-3 flex items-center justify-between gap-3 ${t.surfaceSoft}`}>
                    <p className={`text-xs sm:text-sm font-bold leading-relaxed ${t.accentText}`}>
                      أثر هذا الردّ: {chosen.impact}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyText(chosen.id, chosen.line)}
                      className={`min-h-[44px] px-3.5 rounded-[12px_4px_12px_4px] text-xs font-bold shrink-0 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
                    >
                      {copiedId === chosen.id ? 'نُسخ ✓' : 'نسخ'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </article>

      {/* Wax-Seal Ignition Message Studio */}
      <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
        <div className="text-center space-y-1">
          <p className={`text-[11px] font-extrabold ${t.accentText}`}>صانعة رسالة الإشعال الزوجية</p>
          <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
            ركّبي رسالة تشعل يوم زوجكِ الآن
          </h2>
        </div>

        <div className="space-y-5">
          {(
            [
              {
                key: 'timing',
                title: 'التوقيت',
                options: [
                  { id: 'workday', label: 'في منتصف النهار (تشويق مبكر)' },
                  { id: 'evening', label: 'قبل بدء الليلة بساعة' },
                  { id: 'bedside', label: 'همس مباشر عند إغلاق الباب' },
                ],
              },
              {
                key: 'heat',
                title: 'نبرة الرسالة',
                options: [
                  { id: 'tease', label: 'غواية ماكرة وذكية' },
                  { id: 'direct', label: 'تصريح واضح بالرغبة' },
                  { id: 'wild', label: 'صراحة حسّية جامحة' },
                ],
              },
              {
                key: 'focus',
                title: 'محور الرسالة',
                options: [
                  { id: 'curves', label: 'جمال المؤخّرة واللمس الخلفي' },
                  { id: 'confession', label: 'طلب التجربة الخلفية صراحةً' },
                  { id: 'command', label: 'قيادة الليلة وفرض إيقاعكِ' },
                ],
              },
            ] as const
          ).map((group) => (
            <div key={group.key} className={`space-y-2.5 pb-4 border-b last:border-b-0 ${t.hairline}`}>
              <p className={`text-xs font-extrabold ${t.accentText}`}>{group.title}</p>
              <div className="flex flex-wrap items-center gap-2">
                {group.options.map((opt) => {
                  const selected = voiceMessageSelection[group.key] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onUpdateVoiceMessageSelection({
                          ...voiceMessageSelection,
                          [group.key]: opt.id,
                        })
                      }
                      className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs sm:text-sm font-bold cursor-pointer transition-all ${
                        selected ? t.primaryBtn : t.secondaryBtn
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Ready-to-Send Wax-Seal Postcard */}
        <div className={`relative overflow-hidden fd-ornate-frame p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${t.surfaceElevated}`}>
          <CornerRoseFiligree position="top-right" color={t.dividerColor} className="w-4 h-4 opacity-45" />
          <CornerRoseFiligree position="bottom-left" color={t.dividerColor} className="w-4 h-4 opacity-45" />
          <div className="flex items-start gap-3.5 min-w-0">
            <WaxSealCrest
              stamped
              accentHex={candlelightMode ? '#B01953' : '#9E194D'}
              className="w-12 h-12 shrink-0"
            />
            <div className="space-y-1 min-w-0">
              <p className={`text-[11px] font-extrabold ${t.accentText}`}>رسالتكِ الجاهزة للإرسال</p>
              <p className={`font-display-ar text-base sm:text-lg font-extrabold leading-relaxed ${t.inkPrimary}`}>
                {customMessage}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => copyText('custom-msg', customMessage)}
            className={`min-h-[38px] px-4 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ad-shimmer-btn ${t.primaryBtn}`}
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copiedId === 'custom-msg' ? 'تم النسخ ✓' : 'نسخ الرسالة'}</span>
          </button>
        </div>
      </article>

      {/* Sleek Compact Couture Footer Bar */}
      <footer className="fd-footer-bar px-2.5 py-2 flex items-center justify-between gap-2 max-w-xl w-full mx-auto">
        <button
          type="button"
          onClick={onBackToFantasy}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
        >
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>السابق: مسرح الخيال</span>
        </button>

        <button
          type="button"
          onClick={onContinueToArena}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ad-shimmer-btn ${t.primaryBtn}`}
        >
          <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>التالي: الدليل والميثاق</span>
          <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </footer>
    </section>
  );
};
