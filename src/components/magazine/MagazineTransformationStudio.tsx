import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Flame,
  Lock,
  Send,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Unlock,
  Wand2,
} from 'lucide-react';
import {
  AWAKENING_RITUALS,
  DESIRE_COMPASS_ITEMS,
  DESIRE_REALM_LABELS,
  DESIRE_VOTE_META,
  SCENE_AXIS_OPTIONS,
  SHACKLE_BREAKERS,
  buildDesireBlueprint,
  generateCustomAwakeningScene,
  getAwakeningMomentum,
  readTransformationState,
  saveTransformationState,
  type DesireRealmId,
  type DesireVoteState,
  type SceneArchitectSelection,
  type TransformationStoredState,
} from '../../data/magazineTransformation';
import {
  readInteractiveLabState,
  saveInteractiveLabState,
  synthesizeDesireMirror,
  type LiveNightSessionId,
  type MagazineInteractiveLabState,
  type SomaticSignalState,
  type SomaticTouchStyle,
  type SomaticZoneId,
} from '../../data/magazineInteractiveLab';
import { getPrivacyNote } from '../../data/magazineEditorialMeta';
import type { ChatDiscussInput } from '../../data/types';
import { toArabicDigits } from '../../game/engine';
import { ArtworkFrame } from '../ArtworkFrame';
import { AtelierSilkSpandrel, RoseDivider, RoseStarOrnament } from '../RoseFiligree';
import { EditorialPrivacyLine, RichEditorialText } from './MagazinePageWidgets';
import {
  DesireMirrorBanner,
  LiveNightSessionLab,
  SomaticBodyMapLab,
} from './MagazineSomaticLiveLabs';

import { MagazinePsycheAtlas } from './MagazinePsycheAtlas';
import { renderInlineEditorialMarks } from './MagazinePageWidgets';

export type TransformationLabId =
  | 'psyche'
  | 'shackles'
  | 'desires'
  | 'architect'
  | 'ritual'
  | 'bodymap'
  | 'live_night';

interface MagazineTransformationStudioProps {
  role: 'wife' | 'husband' | null | undefined;
  initialLab?: TransformationLabId;
  onOpenIssue?: (issueId: string) => void;
  onOpenDossier?: (dossierId: string) => void;
  onOpenFantasy?: (sceneId?: string) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
  motionEnabled?: boolean;
}

const STUDIO_HERO_ARTWORK = '/src/assets/images/light_pearl_mask_1796389147239.jpg';
const ARCHITECT_PLATE_ARTWORK = '/src/assets/images/fantasy_mirror_glow_1796201160080.jpg';

const LAB_TABS: readonly {
  id: TransformationLabId;
  label: string;
  subtitle: string;
}[] = [
  {
    id: 'psyche',
    label: 'مرآة النفس والخيال',
    subtitle: 'بصمتكِ ومفكّك الخيال والفواصل',
  },
  {
    id: 'shackles',
    label: 'محرقة القيود',
    subtitle: 'تفكيك المسلّمات وكسر الخجل',
  },
  {
    id: 'desires',
    label: 'بوصلة الرغبات',
    subtitle: 'خزنتكِ السرية وميثاق الليلة',
  },
  {
    id: 'bodymap',
    label: 'خريطة الجسد الحية',
    subtitle: '٨ بوابات عصبية وإشارات حية',
  },
  {
    id: 'live_night',
    label: 'وضع الليلة الحيّ',
    subtitle: 'جلسة مسائية بالتنفّس والإيقاع',
  },
  {
    id: 'architect',
    label: 'مختبر المشهد',
    subtitle: 'صمّمي مشهدكِ الجريء فوراً',
  },
  {
    id: 'ritual',
    label: 'رحلة الـ ٧٢ ساعة',
    subtitle: 'من الصمت إلى السيادة والتوهّج',
  },
];

const HEAT_LEVEL_LABELS: Readonly<Record<1 | 2 | 3, string>> = {
  1: 'دفءٌ ناعم',
  2: 'اشتعالٌ صريح',
  3: 'أقصى جرأة',
};

const VOTE_ORDER: readonly DesireVoteState[] = ['ignite', 'curious', 'slow', 'pass'];

export function MagazineTransformationStudio({
  role,
  initialLab = 'shackles',
  onOpenIssue,
  onOpenDossier,
  onOpenFantasy,
  onDiscussInChat,
  onTapFeedback,
  motionEnabled = true,
}: MagazineTransformationStudioProps) {
  const isHusband = role === 'husband';
  const [activeLab, setActiveLab] = useState<TransformationLabId>(initialLab);
  const [state, setState] = useState<TransformationStoredState>(() => readTransformationState());
  const [interactiveLabState, setInteractiveLabState] = useState<MagazineInteractiveLabState>(() =>
    readInteractiveLabState()
  );

  useEffect(() => {
    setActiveLab(initialLab);
  }, [initialLab]);

  // Shackles state
  const [selectedShackleId, setSelectedShackleId] = useState<string>(SHACKLE_BREAKERS[0].id);
  const [revealedShackleIds, setRevealedShackleIds] = useState<Record<string, boolean>>({});

  // Desires compass state
  const [desireRealm, setDesireRealm] = useState<DesireRealmId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Scene architect state
  const [sceneSel, setSceneSel] = useState<SceneArchitectSelection>({
    dynamic: 'queen_command',
    setting: 'amber_oil',
    lexicon: 'praise_tease',
    tempo: 'slow_burn',
  });

  // Ritual day filter
  const [ritualDay, setRitualDay] = useState<1 | 2 | 3>(1);

  const updateState = (updater: (prev: TransformationStoredState) => TransformationStoredState) => {
    setState((prev) => {
      const next = updater(prev);
      saveTransformationState(next);
      return next;
    });
  };

  const updateInteractiveState = (
    updater: (prev: MagazineInteractiveLabState) => MagazineInteractiveLabState
  ) => {
    setInteractiveLabState((prev) => {
      const next = updater(prev);
      saveInteractiveLabState(next);
      return next;
    });
  };

  const handleCopy = async (key: string, text: string) => {
    onTapFeedback?.();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === key ? null : cur));
      }, 1700);
    } catch {
      setCopiedId(null);
    }
  };

  const momentum = useMemo(() => getAwakeningMomentum(state), [state]);
  const desireMirror = useMemo(
    () => synthesizeDesireMirror(state, interactiveLabState),
    [state, interactiveLabState]
  );
  const blueprint = useMemo(
    () => buildDesireBlueprint(state.desireVotes, role),
    [state.desireVotes, role]
  );
  const craftedScene = useMemo(
    () => generateCustomAwakeningScene(sceneSel, role),
    [sceneSel, role]
  );

  const activeShackle = useMemo(
    () => SHACKLE_BREAKERS.find((s) => s.id === selectedShackleId) ?? SHACKLE_BREAKERS[0],
    [selectedShackleId]
  );
  const isShackleRevealed = Boolean(revealedShackleIds[activeShackle.id]);
  const isShackleLiberated = state.liberatedShackleIds.includes(activeShackle.id);

  const filteredDesires = useMemo(
    () =>
      desireRealm === 'all'
        ? DESIRE_COMPASS_ITEMS
        : DESIRE_COMPASS_ITEMS.filter((item) => item.realm === desireRealm),
    [desireRealm]
  );

  const dayRituals = useMemo(
    () => AWAKENING_RITUALS.filter((r) => r.dayNumber === ritualDay),
    [ritualDay]
  );

  const isSceneSaved = state.savedSceneSignatures.includes(craftedScene.signatureKey);

  const toggleShackleLiberated = (id: string) => {
    onTapFeedback?.();
    updateState((prev) => {
      const exists = prev.liberatedShackleIds.includes(id);
      return {
        ...prev,
        liberatedShackleIds: exists
          ? prev.liberatedShackleIds.filter((item) => item !== id)
          : [...prev.liberatedShackleIds, id],
      };
    });
  };

  const setDesireVote = (itemId: string, vote: DesireVoteState) => {
    onTapFeedback?.();
    updateState((prev) => {
      const current = prev.desireVotes[itemId];
      const nextVotes = { ...prev.desireVotes };
      if (current === vote) {
        delete nextVotes[itemId];
      } else {
        nextVotes[itemId] = vote;
      }
      return {
        ...prev,
        desireVotes: nextVotes,
      };
    });
  };

  const toggleRitualDone = (ritualId: string) => {
    onTapFeedback?.();
    updateState((prev) => {
      const exists = prev.completedRitualIds.includes(ritualId);
      return {
        ...prev,
        completedRitualIds: exists
          ? prev.completedRitualIds.filter((id) => id !== ritualId)
          : [...prev.completedRitualIds, ritualId],
      };
    });
  };

  const toggleSceneSaved = () => {
    onTapFeedback?.();
    updateState((prev) => {
      const exists = prev.savedSceneSignatures.includes(craftedScene.signatureKey);
      return {
        ...prev,
        savedSceneSignatures: exists
          ? prev.savedSceneSignatures.filter((sig) => sig !== craftedScene.signatureKey)
          : [...prev.savedSceneSignatures, craftedScene.signatureKey],
      };
    });
  };

  const shuffleScene = () => {
    onTapFeedback?.();
    const pick = <T,>(arr: readonly { id: T }[]): T =>
      arr[Math.floor(Math.random() * arr.length)].id;
    setSceneSel({
      dynamic: pick(SCENE_AXIS_OPTIONS.dynamic),
      setting: pick(SCENE_AXIS_OPTIONS.setting),
      lexicon: pick(SCENE_AXIS_OPTIONS.lexicon),
      tempo: pick(SCENE_AXIS_OPTIONS.tempo),
    });
  };

  const handleSetZoneSignal = (zoneId: SomaticZoneId, signal: SomaticSignalState) => {
    updateInteractiveState((prev) => {
      const current = prev.zoneSignals[zoneId];
      const nextSignals = { ...prev.zoneSignals };
      if (current === signal) {
        delete nextSignals[zoneId];
      } else {
        nextSignals[zoneId] = signal;
      }
      return { ...prev, zoneSignals: nextSignals };
    });
  };

  const handleSetTouchStyle = (zoneTouchStyle: SomaticTouchStyle) => {
    updateInteractiveState((prev) => ({ ...prev, zoneTouchStyle }));
  };

  const handleMarkSessionComplete = (sessionId: LiveNightSessionId) => {
    updateInteractiveState((prev) => {
      const exists = prev.completedSessionIds.includes(sessionId);
      return {
        ...prev,
        completedSessionIds: exists
          ? prev.completedSessionIds.filter((id) => id !== sessionId)
          : [...prev.completedSessionIds, sessionId],
      };
    });
  };

  return (
    <div
      aria-label="مختبر التحوّل والخيال"
      className="flex flex-col gap-5 text-right pb-2"
    >
      {/* Couture Studio Sanctuary Header Banner */}
      <article className="relative overflow-hidden ad-cut-card ad-mag-card-sheet ad-atelier-mat border border-[#D8B4C0]/75">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 z-0 ad-contrast-modal-gleam-silk opacity-75"
        />
        <div className="grid grid-cols-[1fr_108px] items-stretch min-h-[136px]">
          <div className="relative z-10 p-3.5 flex flex-col justify-between gap-2.5">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="shrink-0 whitespace-nowrap">رحلة التوهّج والتحوّل</span>
                <span aria-hidden="true" className="opacity-45 shrink-0">
                  ·
                </span>
                <span className="min-w-0 truncate">{momentum.stageLabel}</span>
              </div>
              <h2 className="font-display-ar text-[16.5px] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                {isHusband
                  ? 'افتح لها أفقاً بلا خوف… واكتشفا شغفاً لا سقف له'
                  : 'من الصمت المقيّد إلى التوهّج والسيادة والخيال الحر'}
              </h2>
              <p className="text-[11.5px] font-medium ad-contrast-ink-secondary leading-relaxed line-clamp-2">
                {isHusband
                  ? 'ست مساحاتٍ تفاعلية لفهم قيودها الخفية، استكشاف خريطة أعصابها، وتفعيل ليالٍ جريئة موجّهة بالإيقاع.'
                  : 'ست تجارب نفسية وحسية حية: كسرُ القيود، بوصلةُ الرغبات، خريطةُ الجسد الحية، وضعُ الليلة الموجّه، صناعةُ المشهد، ورحلةُ الـ ٧٢ ساعة.'}
              </p>
            </div>

            {/* Quiet Momentum Resonance Track */}
            <div className="flex flex-col gap-1 pt-0.5">
              <div className="flex items-center justify-between gap-2 text-[10.5px] font-extrabold tabular-nums-ar">
                <span className="ad-contrast-ink-warm">
                  إشعاع التحرّر · {toArabicDigits(momentum.percent)}٪
                </span>
                <span className="ad-contrast-ink-secondary text-[10px] font-bold">
                  {toArabicDigits(state.liberatedShackleIds.length)}/{toArabicDigits(SHACKLE_BREAKERS.length)} قيود
                </span>
              </div>
              <div
                aria-hidden="true"
                className="h-[3.5px] w-full rounded-full bg-[#D8B4C0]/35 overflow-hidden"
              >
                <div
                  className="h-full transition-[width] duration-300"
                  style={{
                    width: `${Math.max(4, momentum.percent)}%`,
                    backgroundImage: 'linear-gradient(270deg, #C2185B 0%, #E05389 65%, #D69A86 100%)',
                  }}
                />
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden bg-[#FCEEF3] border-r border-[#EFCBD7]/70">
            <ArtworkFrame
              src={STUDIO_HERO_ARTWORK}
              alt="مختبر التحوّل والخيال في ليالي الورد"
              accentHex="#C2185B"
              motif="crescent"
              variant="thumb"
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover object-center"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-2.5 z-10 ad-book-spine-edge"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[5px] z-10 ad-ornate-card-ring"
            />
            <AtelierSilkSpandrel
              position="top-right"
              className="ad-filigree-photo ad-filigree-spandrel opacity-70 z-10"
            />
            <AtelierSilkSpandrel
              position="top-left"
              className="ad-filigree-photo ad-filigree-spandrel opacity-70 z-10"
            />
          </div>
        </div>
      </article>

      {/* Personalized Desire Archetype Mirror */}
      <DesireMirrorBanner
        mirror={desireMirror}
        role={role}
        onOpenIssue={onOpenIssue}
        onOpenFantasy={onOpenFantasy}
        onDiscussInChat={onDiscussInChat}
        onTapFeedback={onTapFeedback}
      />

      {/* 6-Lab Mobile-First Editorial Switcher */}
      <div
        role="tablist"
        aria-label="أدوات التحوّل والخيال"
        className="grid grid-cols-2 gap-2"
      >
        {LAB_TABS.map((lab) => {
          const active = activeLab === lab.id;
          return (
            <button
              key={lab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                onTapFeedback?.();
                setActiveLab(lab.id);
              }}
              className={`${lab.id === 'psyche' ? 'col-span-2 ' : ''}min-h-[54px] px-3 py-2.5 ad-cut-tile border text-right flex flex-col justify-center gap-0.5 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#C2185B] border-[#C2185B] text-white shadow-[0_8px_20px_-10px_rgba(194,24,91,0.55)]'
                  : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
              }`}
            >
              <span className="font-display-ar text-[13px] font-extrabold leading-tight">
                {lab.label}
              </span>
              <span
                className={`text-[10px] leading-snug line-clamp-1 ${
                  active ? 'text-white/90' : 'ad-contrast-ink-secondary'
                }`}
              >
                {lab.subtitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* LAB 1: SHACKLE-BREAKING MIRROR */}
      {activeLab === 'psyche' && (
        <MagazinePsycheAtlas
          role={role}
          onOpenIssue={onOpenIssue}
          onOpenDossier={onOpenDossier}
          onDiscussInChat={onDiscussInChat}
          onTapFeedback={onTapFeedback}
        />
      )}

      {activeLab === 'shackles' && (
        <section
          aria-labelledby="lab-shackles-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex items-center gap-2">
            <Unlock className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
            <h3
              id="lab-shackles-heading"
              className="font-display-ar text-[15.5px] sm:text-[17px] font-extrabold ad-contrast-ink-primary shrink-0"
            >
              {isHusband ? 'القيود الخفية التي تُخمد شغفها' : 'القيد الصامت الذي حان وقت حرقه'}
            </h3>
            <RoseDivider color="#C2185B" className="flex-1 min-w-[20px] opacity-60" />
          </div>

          {/* 8 Shackle Folio Selector Strip */}
          <div
            role="tablist"
            aria-label="اختيار القيد الفكري"
            className="flex items-stretch gap-2 overflow-x-auto ad-no-scrollbar pb-1"
          >
            {SHACKLE_BREAKERS.map((shackle, idx) => {
              const selected = shackle.id === activeShackle.id;
              const liberated = state.liberatedShackleIds.includes(shackle.id);
              return (
                <button
                  key={shackle.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    onTapFeedback?.();
                    setSelectedShackleId(shackle.id);
                  }}
                  className={`min-h-[46px] shrink-0 px-3.5 py-2 ad-cut-tile border text-right flex items-center gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#C2185B] border-[#C2185B] text-white'
                      : liberated
                        ? 'ad-surface-blush border-[#C2185B]/60 ad-contrast-ink-primary'
                        : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
                  }`}
                >
                  <span className="text-[11px] font-extrabold tabular-nums-ar opacity-80">
                    ٠{toArabicDigits(idx + 1)}
                  </span>
                  <span className="text-[12px] font-extrabold whitespace-nowrap">
                    {shackle.rootLabel}
                  </span>
                  {liberated && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${selected ? 'text-white' : 'text-[#C2185B]'}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Shackle Confrontation Card */}
          <article className="relative overflow-hidden ad-cut-card ad-mag-card-sheet border border-[#D8B4C0]/75 p-4 sm:p-5 flex flex-col gap-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-3 z-10 ad-book-spine-edge"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] ad-ornate-inner-frame"
            />

            <div className="relative z-10 flex flex-col gap-3 pe-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
                  {activeShackle.rootLabel}
                </span>
                <span className="text-[10.5px] font-bold ad-contrast-ink-secondary inline-flex items-center gap-1">
                  {isShackleLiberated ? (
                    <>
                      <Unlock className="w-3.5 h-3.5 text-[#C2185B]" aria-hidden="true" />
                      <span>متحرّرة منه</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                      <span>صوتٌ داخلي تحت المراجعة</span>
                    </>
                  )}
                </span>
              </div>

              {/* Silent Conditioning Script */}
              <div className="ad-xray-myth-band ad-cut-tile p-3.5 sm:p-4 flex flex-col gap-2">
                <span className="text-[10.5px] font-extrabold ad-contrast-ink-secondary">
                  {isHusband ? 'الرسالة المقيّدة الشائعة:' : 'الصوت المقيّد الذي يهمس في رأسكِ:'}
                </span>
                <p className="font-display-ar text-[15px] sm:text-[16.5px] font-extrabold ad-contrast-ink-primary leading-relaxed">
                  {isHusband ? activeShackle.silentScriptHusband : activeShackle.silentScriptWife}
                </p>
                <p className="text-[12px] font-bold ad-contrast-ink-warm leading-relaxed pt-1 border-t border-[#D8B4C0]/45">
                  {isHusband ? activeShackle.crackQuestionHusband : activeShackle.crackQuestionWife}
                </p>
              </div>

              {!isShackleRevealed && !isShackleLiberated ? (
                <button
                  type="button"
                  onClick={() => {
                    onTapFeedback?.();
                    setRevealedShackleIds((prev) => ({
                      ...prev,
                      [activeShackle.id]: true,
                    }));
                  }}
                  style={{
                    backgroundImage: 'linear-gradient(135deg, #D6286C 0%, #8E184B 100%)',
                  }}
                  className="min-h-[48px] px-5 ad-cut-tile text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_24px_-12px_rgba(148,22,74,0.5)] hover:brightness-105 active:scale-[0.985] transition-all"
                >
                  <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {isHusband ? 'تفكيك القيد وكشف الحقيقة' : 'حرْق القيد وكشف الحقيقة التحريرية'}
                  </span>
                </button>
              ) : (
                <div className="flex flex-col gap-3.5 pt-1 ad-anim-content-swap">
                  <h4 className="font-display-ar text-[17px] sm:text-[19px] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                    {activeShackle.deconstructionTitle}
                  </h4>

                  <div className="ad-reader-prose ad-contrast-ink-body space-y-3">
                    <RichEditorialText
                      text={
                        isHusband
                          ? activeShackle.deconstructionProseHusband
                          : activeShackle.deconstructionProseWife
                      }
                      className="ad-reader-prose ad-contrast-ink-body leading-relaxed"
                    />
                  </div>

                  {/* Reclaimed Identity Covenant */}
                  <div className="ad-mag-quote-stage ad-cut-tile p-3.5 sm:p-4 flex flex-col gap-1.5">
                    <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
                      {isHusband ? 'الموقف الجديد الواثق:' : 'الهوية الجديدة التي تستردّينها:'}
                    </span>
                    <p className="font-display-ar text-[14.5px] sm:text-[15.5px] font-extrabold ad-contrast-ink-primary leading-relaxed">
                      «{isHusband ? activeShackle.reclaimedIdentityHusband : activeShackle.reclaimedIdentityWife}»
                    </p>
                  </div>

                  {/* Somatic Night Action */}
                  <div className="ad-mag-cue-band p-3.5 flex flex-col gap-1">
                    <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
                      خطوة التحرّر الجسدية الليلة:
                    </span>
                    <p className="text-[12px] font-bold ad-contrast-ink-body leading-[1.82]">
                      {renderInlineEditorialMarks(
                        isHusband ? activeShackle.somaticActionHusband : activeShackle.somaticActionWife
                      )}
                    </p>
                  </div>

                  {/* Liberation Toggle & Partner Whisper Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => toggleShackleLiberated(activeShackle.id)}
                      aria-pressed={isShackleLiberated}
                      className={`min-h-[44px] px-4 ad-cut-chip border text-[12px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        isShackleLiberated
                          ? 'bg-[#C2185B] border-[#C2185B] text-white'
                          : 'ad-surface-blush border-[#C2185B] ad-contrast-ink-warm hover:bg-[#C2185B] hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isShackleLiberated
                          ? isHusband
                            ? 'تمّ تثبيت هذا التحوّل ✓'
                            : 'تحرّرتُ من هذا القيد ✓'
                          : isHusband
                            ? 'تثبيت هذا التحوّل في وعيي'
                            : 'أعلن تحرّري من هذا القيد'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `shk-${activeShackle.id}`,
                          isHusband
                            ? activeShackle.liberationWhisperHusband
                            : activeShackle.liberationWhisperWife
                        )
                      }
                      className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-porcelain-soft border border-[#E89CB7] text-[11.5px] font-extrabold ad-contrast-ink-primary inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === `shk-${activeShackle.id}` ? (
                        <Check className="w-3.5 h-3.5 text-[#C2185B]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {copiedId === `shk-${activeShackle.id}` ? 'نُسخ الاعتراف' : 'نسخ اعتراف التحرّر'}
                      </span>
                    </button>

                    {onDiscussInChat && (
                      <button
                        type="button"
                        onClick={() => {
                          onTapFeedback?.();
                          onDiscussInChat({
                            text: isHusband
                              ? activeShackle.liberationWhisperHusband
                              : activeShackle.liberationWhisperWife,
                            cardRef: {
                              kind: 'magazine',
                              title: `تحرّر: ${activeShackle.rootLabel}`,
                              subtitle: activeShackle.deconstructionTitle,
                              badge: 'محرقة القيود',
                              accentHex: activeShackle.accentHex,
                              modeId: 'mode-magazine',
                            },
                          });
                        }}
                        className="min-h-[44px] px-3.5 ad-cut-chip bg-[#8E184B] text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:brightness-110"
                      >
                        <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>أرسلها في الدردشة</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </article>
        </section>
      )}

      {/* LAB 2: PRIVATE DESIRE COMPASS */}
      {activeLab === 'desires' && (
        <section
          aria-labelledby="lab-desires-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Compass className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
              <h3
                id="lab-desires-heading"
                className="font-display-ar text-[15.5px] sm:text-[17px] font-extrabold ad-contrast-ink-primary truncate"
              >
                بوصلة الرغبات السرية ({toArabicDigits(DESIRE_COMPASS_ITEMS.length)} أفقاً)
              </h3>
            </div>
            <span className="text-[11px] font-bold ad-contrast-ink-warm shrink-0">
              سرية على جهازكِ وحده
            </span>
          </div>

          {/* Synthesized Personal Night Manifesto */}
          <article className="ad-cut-card ad-mag-quote-stage border p-4 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{blueprint.headline}</span>
              </span>
              <span className="text-[10.5px] font-bold ad-contrast-ink-secondary tabular-nums-ar">
                🔥 {toArabicDigits(blueprint.ignitedItems.length)} · ✨ {toArabicDigits(blueprint.curiousItems.length)}
              </span>
            </div>

            <p className="font-display-ar text-[14px] sm:text-[15px] font-bold ad-contrast-ink-primary leading-relaxed">
              {blueprint.combinedWhisper}
            </p>

            {(blueprint.ignitedItems.length > 0 || blueprint.curiousItems.length > 0) && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleCopy('desire-blueprint', blueprint.combinedWhisper)}
                  className="min-h-[40px] px-3 ad-cut-chip ad-surface-porcelain-soft border border-[#E89CB7] text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === 'desire-blueprint' ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedId === 'desire-blueprint' ? 'تم النسخ' : 'نسخ مانيفستو الليلة'}</span>
                </button>

                {onDiscussInChat && (
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      onDiscussInChat({
                        text: blueprint.combinedWhisper,
                        cardRef: {
                          kind: 'magazine',
                          title: 'دعوة من بوصلة الرغبات الخاصة',
                          subtitle: blueprint.headline,
                          badge: 'بوصلة الرغبات',
                          accentHex: '#C2185B',
                          modeId: 'mode-magazine',
                        },
                      });
                    }}
                    className="min-h-[40px] px-3.5 ad-cut-chip bg-[#C2185B] text-white text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>مشاركة المختارات للدردشة</span>
                  </button>
                )}
              </div>
            )}
          </article>

          {/* Realm Underline Filter */}
          <div
            role="tablist"
            aria-label="تصنيف آفاق البوصلة"
            className="flex items-center gap-4 overflow-x-auto ad-no-scrollbar border-b border-[#EFCBD7]/75"
          >
            {(Object.keys(DESIRE_REALM_LABELS) as DesireRealmId[]).map((realm) => {
              const active = desireRealm === realm;
              return (
                <button
                  key={realm}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onTapFeedback?.();
                    setDesireRealm(realm);
                  }}
                  className={`relative min-h-[40px] pb-2 pt-1 text-[12px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active ? 'ad-contrast-ink-warm' : 'ad-contrast-ink-secondary hover:opacity-100'
                  }`}
                >
                  <span>{DESIRE_REALM_LABELS[realm]}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[2.5px] bg-[#C2185B]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Interactive Desire Frontier Cards */}
          <div className="grid grid-cols-1 gap-3">
            {filteredDesires.map((item) => {
              const vote = state.desireVotes[item.id];
              return (
                <article
                  key={item.id}
                  className={`ad-cut-tile ad-mag-card-sheet border p-3.5 sm:p-4 flex flex-col justify-between gap-3 transition-colors ${
                    vote === 'ignite'
                      ? 'border-[#C2185B]'
                      : vote === 'curious'
                        ? 'border-[#D69A86]'
                        : 'border-[#EFCBD7]'
                  }`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2 text-[10.5px] font-extrabold ad-contrast-ink-warm">
                      <span>{DESIRE_REALM_LABELS[item.realm]}</span>
                      <span className="opacity-85">{HEAT_LEVEL_LABELS[item.heatLevel]}</span>
                    </div>
                    <h4 className="font-display-ar text-[14.5px] font-extrabold ad-contrast-ink-primary leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-[12px] font-medium ad-contrast-ink-secondary leading-relaxed">
                      {isHusband ? item.husbandPerspective : item.wifePerspective}
                    </p>
                    {item.safetyNote && (
                      <p className="text-[11px] font-bold ad-contrast-ink-warm inline-flex items-start gap-1 pt-0.5">
                        <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item.safetyNote}</span>
                      </p>
                    )}
                  </div>

                  {/* 4-Way Private Vote Controls */}
                  <div
                    role="group"
                    aria-label={`تحديد موقفك من ${item.title}`}
                    className="grid grid-cols-2 gap-1.5 pt-2 border-t border-[#EFCBD7]/60"
                  >
                    {VOTE_ORDER.map((choice) => {
                      const active = vote === choice;
                      const meta = DESIRE_VOTE_META[choice];
                      return (
                        <button
                          key={choice}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setDesireVote(item.id, choice)}
                          className={`min-h-[40px] px-2.5 py-1.5 ad-cut-chip border text-[11px] font-extrabold cursor-pointer transition-colors ${
                            active
                              ? choice === 'ignite'
                                ? 'bg-[#C2185B] border-[#C2185B] text-white'
                                : choice === 'curious'
                                  ? 'bg-[#9E194D] border-[#9E194D] text-white'
                                  : choice === 'slow'
                                    ? 'bg-[#6D2E46] border-[#6D2E46] text-white'
                                    : 'bg-[#4E3A44] border-[#4E3A44] text-white'
                              : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
                          }`}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* LAB 3: CUSTOM SCENE & AUDACITY ARCHITECT */}
      {activeLab === 'architect' && (
        <section
          aria-labelledby="lab-architect-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
              <h3
                id="lab-architect-heading"
                className="font-display-ar text-[15.5px] sm:text-[17px] font-extrabold ad-contrast-ink-primary"
              >
                مختبر الخيال وصياغة المشهد الخاص
              </h3>
            </div>
            <button
              type="button"
              onClick={shuffleScene}
              className="min-h-[40px] px-3 ad-cut-chip ad-surface-blush border border-[#E89CB7] hover:border-[#C2185B] text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>توليفة مفاجئة</span>
            </button>
          </div>

          {/* 4 Interactive Axis Pickers */}
          <div className="grid grid-cols-1 gap-2.5">
            {(
              [
                { key: 'dynamic', label: '١ · الطاقة والسيادة', opts: SCENE_AXIS_OPTIONS.dynamic },
                { key: 'setting', label: '٢ · المسرح والأجواء', opts: SCENE_AXIS_OPTIONS.setting },
                { key: 'lexicon', label: '٣ · الصوت والكلمات', opts: SCENE_AXIS_OPTIONS.lexicon },
                { key: 'tempo', label: '٤ · الإيقاع والاشتعال', opts: SCENE_AXIS_OPTIONS.tempo },
              ] as const
            ).map((axis) => (
              <div
                key={axis.key}
                className="ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] p-3 flex flex-col gap-2"
              >
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                  {axis.label}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {axis.opts.map((opt) => {
                    const active = sceneSel[axis.key] === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          onTapFeedback?.();
                          setSceneSel((prev) => ({ ...prev, [axis.key]: opt.id }));
                        }}
                        className={`min-h-[38px] px-2.5 py-1.5 ad-cut-chip border text-[11px] font-bold cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#C2185B] border-[#C2185B] text-white'
                            : 'ad-surface-porcelain border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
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

          {/* Live Crafted Scene Folio */}
          <article className="relative overflow-hidden ad-cut-card ad-mag-card-sheet ad-atelier-mat border border-[#D8B4C0]/80">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-3 z-20 ad-book-spine-edge"
            />
            <div className="relative h-36 sm:h-44 overflow-hidden bg-[#FCEEF3]">
              <ArtworkFrame
                src={ARCHITECT_PLATE_ARTWORK}
                alt={craftedScene.title}
                accentHex="#C2185B"
                motif="crescent"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 ad-mag-card-fade"
              />
              <AtelierSilkSpandrel
                position="top-right"
                className="ad-filigree-photo ad-filigree-spandrel opacity-75 z-10"
              />
              <AtelierSilkSpandrel
                position="top-left"
                className="ad-filigree-photo ad-filigree-spandrel opacity-75 z-10"
              />
              <div className="absolute inset-x-0 bottom-2.5 px-4 sm:px-5 z-10 flex flex-col gap-0.5">
                <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
                  {craftedScene.kicker}
                </span>
                <h4 className="font-display-ar text-[17px] sm:text-[19px] font-extrabold ad-contrast-ink-primary leading-snug">
                  {craftedScene.title}
                </h4>
              </div>
            </div>

            <div className="p-4 sm:p-5 flex flex-col gap-3.5 pe-5">
              <div className="ad-reader-prose ad-contrast-ink-body space-y-2.5">
                {craftedScene.paragraphs.map((para, idx) => (
                  <p key={`crafted-p-${idx}`} className="leading-relaxed">
                    {para}
                  </p>
                ))}
              </div>

              <div className="ad-mag-quote-stage ad-cut-tile p-3.5 flex flex-col gap-1.5">
                <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
                  الجملة المفتاح لبدء هذا المشهد:
                </span>
                <p className="font-display-ar text-[15px] font-extrabold ad-contrast-ink-primary leading-relaxed">
                  «{craftedScene.openingSpark}»
                </p>
              </div>

              <div className="ad-mag-cue-band p-3 text-[11.5px] font-bold ad-contrast-ink-body leading-[1.8]">
                {craftedScene.somaticAnchor}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={toggleSceneSaved}
                  aria-pressed={isSceneSaved}
                  className={`min-h-[44px] px-3.5 ad-cut-chip border text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isSceneSaved
                      ? 'bg-[#C2185B] border-[#C2185B] text-white'
                      : 'ad-surface-porcelain-soft border-[#E89CB7] ad-contrast-ink-primary hover:border-[#C2185B]'
                  }`}
                >
                  <RoseStarOrnament className="w-3.5 h-3.5 shrink-0" />
                  <span>{isSceneSaved ? 'محفوظ في خزنتكِ ✓' : 'حفظ هذا المشهد'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy('scene-spark', craftedScene.openingSpark)}
                  className="min-h-[44px] px-3.5 ad-cut-chip ad-surface-porcelain-soft border border-[#E89CB7] text-[11.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === 'scene-spark' ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedId === 'scene-spark' ? 'تم النسخ' : 'نسخ الجملة المفتاح'}</span>
                </button>

                {onDiscussInChat && (
                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      onDiscussInChat({
                        text: craftedScene.openingSpark,
                        cardRef: {
                          kind: 'magazine',
                          title: `مشهد مصمَّم: ${craftedScene.title}`,
                          subtitle: craftedScene.kicker,
                          badge: 'مختبر المشهد',
                          accentHex: '#C2185B',
                          modeId: 'mode-magazine',
                        },
                      });
                    }}
                    className="min-h-[44px] px-4 ad-cut-chip bg-[#C2185B] text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>إرسال البداية للدردشة</span>
                  </button>
                )}
              </div>
            </div>
          </article>
        </section>
      )}

      {/* LAB 4: 72-HOUR EMBODIED AWAKENING RITUALS */}
      {activeLab === 'ritual' && (
        <section
          aria-labelledby="lab-ritual-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
            <h3
              id="lab-ritual-heading"
              className="font-display-ar text-[15.5px] sm:text-[17px] font-extrabold ad-contrast-ink-primary shrink-0"
            >
              تحدّي الـ ٧٢ ساعة لنقل الجرأة إلى الواقع
            </h3>
            <RoseDivider color="#C2185B" className="flex-1 min-w-[20px] opacity-60" />
          </div>

          <div
            role="tablist"
            aria-label="مراحل تحدي التحول"
            className="grid grid-cols-3 gap-2"
          >
            {(
              [
                { day: 1, title: 'اليوم ١ · الذات والصوت' },
                { day: 2, title: 'اليوم ٢ · الشرارة والترقّب' },
                { day: 3, title: 'اليوم ٣ · ليلة السيادة' },
              ] as const
            ).map((d) => {
              const active = ritualDay === d.day;
              const doneInDay = AWAKENING_RITUALS.filter(
                (r) => r.dayNumber === d.day && state.completedRitualIds.includes(r.id)
              ).length;
              return (
                <button
                  key={d.day}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onTapFeedback?.();
                    setRitualDay(d.day);
                  }}
                  className={`min-h-[48px] px-2.5 py-2 ad-cut-tile border text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#C2185B] border-[#C2185B] text-white'
                      : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#C2185B]'
                  }`}
                >
                  <span className="text-[11.5px] font-extrabold">{d.title}</span>
                  <span
                    className={`text-[10px] tabular-nums-ar ${
                      active ? 'text-white/90' : 'ad-contrast-ink-secondary'
                    }`}
                  >
                    {toArabicDigits(doneInDay)} / ٣ مكتمل
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-3">
            {dayRituals.map((rit, idx) => {
              const done = state.completedRitualIds.includes(rit.id);
              const whisper = isHusband ? rit.whisperAfterHusband : rit.whisperAfterWife;
              return (
                <article
                  key={rit.id}
                  className={`ad-cut-card ad-mag-card-sheet border p-4 flex flex-col gap-3 transition-colors ${
                    done ? 'border-[#C2185B]' : 'border-[#EFCBD7]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                        خطوة {toArabicDigits(idx + 1)} · {rit.phaseTitle}
                      </span>
                      <h4 className="font-display-ar text-[15px] sm:text-[16px] font-extrabold ad-contrast-ink-primary leading-snug">
                        {isHusband ? rit.titleHusband : rit.titleWife}
                      </h4>
                    </div>
                  </div>

                  <p className="ad-reader-prose ad-contrast-ink-body leading-relaxed">
                    {isHusband ? rit.challengeHusband : rit.challengeWife}
                  </p>

                  <p className="text-[11.5px] font-bold ad-contrast-ink-warm leading-relaxed">
                    الأثر النفسي: {rit.whyItTransforms}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#EFCBD7]/55">
                    <button
                      type="button"
                      aria-pressed={done}
                      onClick={() => toggleRitualDone(rit.id)}
                      className={`min-h-[42px] px-3.5 ad-cut-chip border text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        done
                          ? 'bg-[#C2185B] border-[#C2185B] text-white'
                          : 'ad-surface-blush border-[#C2185B] ad-contrast-ink-warm hover:bg-[#C2185B] hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{done ? 'أتممتُ هذه الخطوة ✓' : 'تثبيت إتمام الخطوة'}</span>
                    </button>

                    {onDiscussInChat && (
                      <button
                        type="button"
                        onClick={() => {
                          onTapFeedback?.();
                          onDiscussInChat({
                            text: whisper,
                            cardRef: {
                              kind: 'magazine',
                              title: isHusband ? rit.titleHusband : rit.titleWife,
                              subtitle: rit.phaseTitle,
                              badge: 'تحدي الـ ٧٢ ساعة',
                              accentHex: '#C2185B',
                              modeId: 'mode-magazine',
                            },
                          });
                        }}
                        className="min-h-[42px] px-3.5 ad-cut-chip ad-surface-porcelain-soft border border-[#E89CB7] hover:border-[#C2185B] text-[11.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>أرسل همسة اليوم للدردشة</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* LAB 5: INTERACTIVE SOMATIC BODY MAP */}
      {activeLab === 'bodymap' && (
        <SomaticBodyMapLab
          role={role}
          labState={interactiveLabState}
          onSetZoneSignal={handleSetZoneSignal}
          onSetTouchStyle={handleSetTouchStyle}
          onOpenIssue={onOpenIssue}
          onOpenFantasy={onOpenFantasy}
          onDiscussInChat={onDiscussInChat}
          onTapFeedback={onTapFeedback}
        />
      )}

      {/* LAB 6: LIVE GUIDED NIGHT CADENCE SESSION */}
      {activeLab === 'live_night' && (
        <LiveNightSessionLab
          role={role}
          labState={interactiveLabState}
          onMarkSessionComplete={handleMarkSessionComplete}
          onDiscussInChat={onDiscussInChat}
          onTapFeedback={onTapFeedback}
          motionEnabled={motionEnabled}
        />
      )}

      <div className="pt-2 border-t border-[#EFCBD7]/65">
        <EditorialPrivacyLine text={getPrivacyNote('shelf', role)} />
      </div>
    </div>
  );
}
