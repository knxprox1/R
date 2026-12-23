/**
 * الفصل ٣: مسرح الخيال التفاعلي المتشعّب
 * ١٠ مشاهد × ٣ قرارات تفاعلية لكل مشهد = ٣٠ مساراً ونهاية مختلفة + حفظ ونسخ الخيال المركّب.
 */

import React, { useState } from 'react';
import { BookmarkPlus, Check, ChevronLeft, ChevronRight, Copy, Flame, Heart, Trash2 } from 'lucide-react';
import {
  ANAL_FANTASY_SCENES,
  composeCustomAnalFantasy,
  CUSTOM_FANTASY_OPTIONS,
} from '../../forbidden-door/stage2Data.ts';
import type {
  CustomFantasySelection,
  FantasyHeatMode,
  FantasySceneId,
  SceneLayerTab,
} from '../../forbidden-door/types.ts';
import {
  AtelierSilkSpandrel,
  CornerRoseFiligree,
  RoseDivider,
  RoseStarOrnament,
} from '../RoseFiligree.tsx';
import { getForbiddenDoorTheme, toArabicDigits } from './themeTokens.ts';
import { useCopyAction } from './useCopyAction.ts';
import { SCENE_ARTWORK_MAP } from './artworkMap.ts';

const FOCUS_KIND_LABEL = {
  solo: 'خلوة فردية',
  lead: 'قيادة ومبادرة',
  surrender: 'استسلام واعٍ',
} as const;

export interface StageFantasyTheaterProps {
  candlelightMode: boolean;
  selectedSceneId?: FantasySceneId;
  onChangeSelectedScene?: (sceneId: FantasySceneId) => void;
  heatMode?: FantasyHeatMode;
  onChangeHeatMode?: (mode: FantasyHeatMode) => void;
  layerTab?: SceneLayerTab;
  onChangeLayerTab?: (tab: SceneLayerTab) => void;
  fantasyBranchChoices: Record<string, string>;
  onSelectBranch: (sceneId: FantasySceneId, branchId: string) => void;
  favoriteFantasyIds: FantasySceneId[];
  customFantasy: CustomFantasySelection;
  savedCustomFantasies: string[];
  onToggleFavoriteFantasy: (sceneId: FantasySceneId) => void;
  onUpdateCustomFantasy: (selection: CustomFantasySelection) => void;
  onSaveCustomFantasy: (script: string) => void;
  onRemoveSavedCustomFantasy?: (index: number) => void;
  onBackToDeconstruct: () => void;
  onContinueToVoice: () => void;
}

export const StageFantasyTheater: React.FC<StageFantasyTheaterProps> = ({
  candlelightMode,
  selectedSceneId: controlledSceneId,
  onChangeSelectedScene,
  heatMode: controlledHeatMode,
  onChangeHeatMode,
  layerTab: controlledLayerTab,
  onChangeLayerTab,
  fantasyBranchChoices,
  onSelectBranch,
  favoriteFantasyIds,
  customFantasy,
  savedCustomFantasies,
  onToggleFavoriteFantasy,
  onUpdateCustomFantasy,
  onSaveCustomFantasy,
  onRemoveSavedCustomFantasy,
  onBackToDeconstruct,
  onContinueToVoice,
}) => {
  const t = getForbiddenDoorTheme(candlelightMode);
  const { copiedId, copyText } = useCopyAction(1800);
  const [internalSceneId, setInternalSceneId] = useState<FantasySceneId>(ANAL_FANTASY_SCENES[0].id);
  const selectedSceneId = controlledSceneId ?? internalSceneId;
  const setSelectedSceneId = (id: FantasySceneId) => {
    setInternalSceneId(id);
    onChangeSelectedScene?.(id);
  };
  const [internalLayerTab, setInternalLayerTab] = useState<SceneLayerTab>('scene');
  const layerTab = controlledLayerTab ?? internalLayerTab;
  const setLayerTab = (tab: SceneLayerTab) => {
    setInternalLayerTab(tab);
    onChangeLayerTab?.(tab);
  };
  const [internalHeatMode, setInternalHeatMode] = useState<FantasyHeatMode>('raw');
  const heatMode = controlledHeatMode ?? internalHeatMode;
  const setHeatMode = (mode: FantasyHeatMode) => {
    setInternalHeatMode(mode);
    onChangeHeatMode?.(mode);
  };

  const activeIdx = Math.max(
    0,
    ANAL_FANTASY_SCENES.findIndex((s) => s.id === selectedSceneId)
  );
  const activeScene = ANAL_FANTASY_SCENES[activeIdx] ?? ANAL_FANTASY_SCENES[0];
  const activeArtwork = SCENE_ARTWORK_MAP[activeScene.id];
  const hasPrev = activeIdx > 0;
  const hasNext = activeIdx < ANAL_FANTASY_SCENES.length - 1;
  const isFav = favoriteFantasyIds.includes(activeScene.id);
  const customScript = composeCustomAnalFantasy(customFantasy);
  const isCustomAlreadySaved = savedCustomFantasies.includes(customScript);
  const activeNarrative =
    heatMode === 'raw' ? activeScene.rawLayers[layerTab] : activeScene.layers[layerTab];

  const chosenBranchId = fantasyBranchChoices[activeScene.id];
  const chosenBranch = activeScene.branches.find((b) => b.id === chosenBranchId);

  return (
    <section
      aria-label="مسرح الخيال"
      className="flex flex-col gap-6 text-right"
    >
      {/* Bound Couture Theater Folio */}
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
          {/* Masthead */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5 max-w-xl">
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold tabular-nums-ar ${t.accentText}`}>
                <RoseStarOrnament className="w-3 h-3 shrink-0" />
                <span>
                  الفصل الثالث · مشهد {toArabicDigits(activeScene.order)} من {toArabicDigits(ANAL_FANTASY_SCENES.length)} · {FOCUS_KIND_LABEL[activeScene.focusKind]}
                </span>
              </span>
              <h1 className={`font-display-ar text-2xl sm:text-3xl font-extrabold leading-snug text-balance ${t.inkPrimary}`}>
                أيقظي خيالكِ الخلفي… واختاري نهاية كل مشهدٍ بيدكِ
              </h1>
            </div>

            <button
              type="button"
              onClick={() => onToggleFavoriteFantasy(activeScene.id)}
              aria-pressed={isFav}
              className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer transition-all ${
                isFav ? t.primaryBtn : t.secondaryBtn
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isFav ? 'أشعلني المشهد ✓' : 'أشعلني المشهد'}</span>
            </button>
          </div>

          {/* Unobstructed Framed Widescreen Scene Plate (Unique per Scene) */}
          <div className="relative overflow-hidden ad-welcome-arch-frame p-2 rounded-[22px]">
            <div className="relative overflow-hidden rounded-[14px]">
              <img
                key={activeArtwork.src}
                src={activeArtwork.src}
                alt={activeArtwork.alt}
                referrerPolicy="no-referrer"
                className="w-full aspect-[16/9] object-cover transition-opacity duration-500"
              />
              <AtelierSilkSpandrel position="top-right" className="text-[#F5C5B8] opacity-70" />
              <AtelierSilkSpandrel position="top-left" className="text-[#F5C5B8] opacity-70" />
            </div>
          </div>

          {/* Quiet Underline Scene Strip for 10 Scenes */}
          <div className={`flex flex-wrap items-center justify-between gap-2 border-b ${t.hairline}`}>
            <div className="flex flex-wrap items-center gap-0.5" role="tablist" aria-label="قائمة مشاهد الخيال">
              {ANAL_FANTASY_SCENES.map((scene) => {
                const active = scene.id === activeScene.id;
                const fav = favoriteFantasyIds.includes(scene.id);
                const branched = Boolean(fantasyBranchChoices[scene.id]);
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${toArabicDigits(scene.order)} · ${scene.title}`}
                    onClick={() => setSelectedSceneId(scene.id)}
                    className={`min-h-[44px] min-w-[44px] px-1.5 text-xs sm:text-sm font-extrabold tabular-nums-ar inline-flex items-center justify-center gap-0.5 border-b-2 -mb-px cursor-pointer transition-colors ${
                      active
                        ? t.quietTabActive
                        : fav || branched
                          ? `${t.accentText} border-transparent opacity-85 hover:opacity-100`
                          : t.quietTabIdle
                    }`}
                  >
                    <span>{toArabicDigits(scene.order)}</span>
                    {fav && !active && <Heart className="w-2.5 h-2.5 fill-current" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-0.5 pb-0.5">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => hasPrev && setSelectedSceneId(ANAL_FANTASY_SCENES[activeIdx - 1].id)}
                aria-label="المشهد السابق"
                className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center cursor-pointer ${
                  hasPrev ? t.ghostBtn : 'opacity-25 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => hasNext && setSelectedSceneId(ANAL_FANTASY_SCENES[activeIdx + 1].id)}
                aria-label="المشهد التالي"
                className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center cursor-pointer ${
                  hasNext ? t.ghostBtn : 'opacity-25 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Centered Novel-Style Narrative Stage */}
          <div className="space-y-5">
            <div className="text-center space-y-1.5 max-w-2xl mx-auto">
              <p className={`text-[11px] font-bold ${t.accentText}`}>{activeScene.moodLabel}</p>
              <h2 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
                {activeScene.title}
              </h2>
              <p className={`text-sm font-medium ${t.inkSecondary}`}>{activeScene.hook}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div role="group" aria-label="درجة حرارة السرد" className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHeatMode('warm')}
                  aria-pressed={heatMode === 'warm'}
                  className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                    heatMode === 'warm' ? t.primaryBtn : t.secondaryBtn
                  }`}
                >
                  خيال حسي متدرّج
                </button>
                <button
                  type="button"
                  onClick={() => setHeatMode('raw')}
                  aria-pressed={heatMode === 'raw'}
                  className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                    heatMode === 'raw' ? t.primaryBtn : t.secondaryBtn
                  }`}
                >
                  النسخة الجريئة المباشرة
                </button>
              </div>

              <div role="tablist" aria-label="زوايا المشهد" className="flex flex-wrap items-center gap-4 text-xs sm:text-[13px] font-extrabold">
                {(
                  [
                    { id: 'gaze', label: 'النظرة والجو' },
                    { id: 'scene', label: 'تفاصيل المشهد' },
                    { id: 'command', label: 'جرأتكِ وقيادتكِ' },
                  ] as const
                ).map((tab) => {
                  const active = layerTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setLayerTab(tab.id)}
                      className={`min-h-[44px] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                        active ? t.quietTabActive : t.quietTabIdle
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className={`ad-mag-illuminated-prose max-w-2xl mx-auto text-base sm:text-lg leading-[2.05] font-medium text-center py-3 ${t.inkPrimary}`}>
              {activeNarrative}
            </p>

            {/* Interactive 3-Branch Decision Stage */}
            <div className={`rounded-[20px] border ${t.borderStrong} p-5 sm:p-6 space-y-4 ${t.surfaceSoft}`}>
              <div className="space-y-1 text-center">
                <p className={`text-[11px] font-extrabold ${t.accentText}`}>
                  نقطة القرار التفاعلية · ٣ نهايات مختلفة
                </p>
                <p className={`font-display-ar text-base sm:text-lg font-extrabold ${t.inkPrimary}`}>
                  {activeScene.branchPrompt}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {activeScene.branches.map((branch) => {
                  const isPicked = chosenBranchId === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      aria-pressed={isPicked}
                      onClick={() => onSelectBranch(activeScene.id, branch.id)}
                      className={`min-h-[60px] text-right rounded-[14px_4px_14px_4px] p-3.5 text-xs sm:text-sm font-extrabold leading-snug cursor-pointer transition-all flex items-start justify-between gap-2 ${
                        isPicked ? t.primaryBtn : t.secondaryBtn
                      }`}
                    >
                      <span>{branch.label}</span>
                      {isPicked && <Check className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>

              {chosenBranch && (
                <div className={`pt-4 border-t ${t.hairline} space-y-3`}>
                  <p className={`text-sm sm:text-base leading-[1.95] font-medium ${t.inkPrimary}`}>
                    {chosenBranch.continuation}
                  </p>
                  <div className={`rounded-[14px] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${t.surfaceElevated}`}>
                    <p className={`font-display-ar text-sm sm:text-base font-extrabold ${t.accentText}`}>
                      {chosenBranch.whisper}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyText(`branch-${chosenBranch.id}`, chosenBranch.whisper)}
                      className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copiedId === `branch-${chosenBranch.id}` ? 'نُسخت ✓' : 'نسخ الهمسة'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="fd-quote-sheet relative overflow-hidden px-5 py-5 text-center space-y-2">
              <CornerRoseFiligree position="top-right" color={t.dividerColor} className="w-4 h-4 opacity-45" />
              <CornerRoseFiligree position="bottom-left" color={t.dividerColor} className="w-4 h-4 opacity-45" />
              <RoseDivider color={t.dividerColor} className="max-w-[140px] mx-auto opacity-70" />
              <p className={`text-[11px] font-bold ${t.inkMuted}`}>الهمسة الرئيسية لهذا المشهد</p>
              <p className={`font-display-ar text-lg sm:text-xl font-extrabold max-w-xl mx-auto ${t.accentText}`}>
                {activeScene.hotWhisper}
              </p>
            </div>
          </div>
        </div>
      </article>

      {/* Open Hairline Custom Fantasy Composer with Save & Copy */}
      <article className={`ad-cut-card ad-atelier-mat border ${t.border} ${t.surface} p-5 sm:p-8 space-y-6`}>
        <div className="text-center space-y-1">
          <p className={`text-[11px] font-extrabold ${t.accentText}`}>استوديو خيالكِ الخاص</p>
          <h3 className={`font-display-ar text-xl sm:text-2xl font-extrabold ${t.inkPrimary}`}>
            ركّبي مشهدكِ الخلفي الخاص واحفظيه لليلة القادمة
          </h3>
        </div>

        <div className={`grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 divide-y md:divide-y-0 ${t.hairline}`}>
          {(
            [
              { key: 'setting', title: 'المكان والإضاءة', options: CUSTOM_FANTASY_OPTIONS.settings },
              { key: 'mood', title: 'مزاج الليلة', options: CUSTOM_FANTASY_OPTIONS.moods },
              { key: 'role', title: 'دوركِ وجرأتكِ', options: CUSTOM_FANTASY_OPTIONS.roles },
              { key: 'spark', title: 'شرارة الاشتعال', options: CUSTOM_FANTASY_OPTIONS.sparks },
            ] as const
          ).map((group) => (
            <div key={group.key} className="pt-5 md:pt-0 space-y-2">
              <p className={`text-xs font-extrabold ${t.accentText}`}>{group.title}</p>
              <div className={`flex flex-col divide-y border-y ${t.hairline}`}>
                {group.options.map((opt) => {
                  const selected = customFantasy[group.key] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        onUpdateCustomFantasy({ ...customFantasy, [group.key]: opt })
                      }
                      className={`w-full min-h-[44px] py-2.5 px-2 text-right text-xs sm:text-sm font-bold leading-snug cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                        selected ? t.accentText : `${t.inkPrimary} hover:opacity-80`
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && (
                        <span
                          aria-hidden="true"
                          className="w-2 h-2 rounded-full bg-current shrink-0"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className={`rounded-[18px] p-5 sm:p-6 text-center space-y-4 ${t.surfaceSoft}`}>
          <p className={`text-[11px] font-extrabold ${t.accentText}`}>سيناريو خيالكِ الجاهز الآن</p>
          <p className={`font-display-ar text-base sm:text-lg font-bold leading-relaxed max-w-2xl mx-auto ${t.inkPrimary}`}>
            {customScript}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onSaveCustomFantasy(customScript)}
              disabled={isCustomAlreadySaved}
              className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                isCustomAlreadySaved ? `${t.secondaryBtn} opacity-75 cursor-default` : t.primaryBtn
              }`}
            >
              <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isCustomAlreadySaved ? 'محفوظ في خيالاتي ✓' : 'احفظي هذا المشهد'}</span>
            </button>
            <button
              type="button"
              onClick={() => copyText('custom-fantasy', customScript)}
              className={`min-h-[44px] px-4 rounded-[12px_4px_12px_4px] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copiedId === 'custom-fantasy' ? 'نُسخ المشهد ✓' : 'نسخ المشهد'}</span>
            </button>
          </div>
        </div>

        {savedCustomFantasies.length > 0 && (
          <div className={`pt-4 border-t ${t.hairline} space-y-3`}>
            <p className={`text-xs font-extrabold ${t.accentText}`}>
              خيالاتكِ المحفوظة ({toArabicDigits(savedCustomFantasies.length)})
            </p>
            <div className={`divide-y border-y ${t.hairline}`}>
              {savedCustomFantasies.map((script, idx) => (
                <div key={`${idx}-${script.slice(0, 16)}`} className="py-3.5 flex items-start justify-between gap-3">
                  <p className={`text-xs sm:text-sm leading-relaxed ${t.inkPrimary}`}>{script}</p>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyText(`saved-${idx}`, script)}
                      aria-label="نسخ الخيال المحفوظ"
                      className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center cursor-pointer ${t.ghostBtn}`}
                    >
                      {copiedId === `saved-${idx}` ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Copy className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                    {onRemoveSavedCustomFantasy && (
                      <button
                        type="button"
                        onClick={() => onRemoveSavedCustomFantasy(idx)}
                        aria-label="حذف الخيال المحفوظ"
                        className={`min-h-[44px] min-w-[44px] rounded-full inline-flex items-center justify-center cursor-pointer ${t.ghostBtn}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </article>

      {/* Sleek Compact Couture Footer Bar */}
      <footer className="fd-footer-bar px-2.5 py-2 flex items-center justify-between gap-2 max-w-xl w-full mx-auto">
        <button
          type="button"
          onClick={onBackToDeconstruct}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer ${t.secondaryBtn}`}
        >
          <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>السابق: الجسد واللذة</span>
        </button>

        <button
          type="button"
          onClick={onContinueToVoice}
          className={`min-h-[36px] px-3.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ad-shimmer-btn ${t.primaryBtn}`}
        >
          <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>التالي: اللغة والصوت</span>
          <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </footer>
    </section>
  );
};
