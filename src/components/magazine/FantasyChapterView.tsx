import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  HeartHandshake,
  MessageCircleHeart,
  ShieldCheck,
} from 'lucide-react';
import type { FantasyChapter, FantasyScene } from '../../data/magazineFantasies';
import type { MagazineIssue } from '../../data/magazineIssues';
import {
  getBridgeForFantasyScene,
  getTrackForTopicId,
} from '../../data/magazineTracks';
import { getPrivacyNote } from '../../data/magazineEditorialMeta';
import {
  FANTASY_SCENE_VIBES,
  FANTASY_VIBE_LABELS,
  type FantasyVibeId,
} from '../../data/magazineLibraryPlus';
import { EditorialPrivacyLine } from './MagazinePageWidgets';
import type { ChatDiscussInput } from '../../data/types';
import { toArabicDigits } from '../../game/engine';
import { ArtworkFrame } from '../ArtworkFrame';
import {
  AtelierSilkSpandrel,
  CenterRoseScatterOverlay,
  RoseDivider,
} from '../RoseFiligree';
import {
  AmbientHaloButton,
  BreathingCoachButton,
  BreathingCoachDrawer,
  useBreathingCoach,
} from './ReaderErgonomicsBar';

interface FantasyChapterViewProps {
  chapters: FantasyChapter[];
  issues?: MagazineIssue[];
  onOpenIssue?: (issueId: string, pageId?: string) => void;
  onCloseToShelf?: () => void;
  initialSceneId?: string | null;
  controlledSceneId?: string | null;
  onControlledSceneChange?: (sceneId: string | null) => void;
  seenSceneIds?: string[];
  favoriteSceneIds?: string[];
  moodChoicesByIssue?: Record<string, string>;
  onScrollTop?: () => void;
  onToggleFavoriteScene: (sceneId: string) => void;
  onMarkSceneExplored: (sceneId: string) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
  motionEnabled: boolean;
  isHusbandRole?: boolean;
}

function RichNarrativeParagraphs({
  text,
  className,
  dropCapFirst = false,
}: {
  text: string;
  className: string;
  dropCapFirst?: boolean;
}) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="flex flex-col gap-2.5">
      {paragraphs.map((para, idx) => (
        <p
          key={idx}
          className={`ad-reader-prose ${className} ${
            dropCapFirst && idx === 0 ? 'ad-mag-dropcap ad-mag-illuminated-prose' : ''
          }`}
        >
          {para}
        </p>
      ))}
    </div>
  );
}

export function FantasyChapterView({
  chapters,
  issues,
  onOpenIssue,
  onCloseToShelf,
  initialSceneId = null,
  controlledSceneId,
  onControlledSceneChange,
  seenSceneIds,
  favoriteSceneIds,
  moodChoicesByIssue,
  onScrollTop,
  onToggleFavoriteScene,
  onMarkSceneExplored,
  onDiscussInChat,
  onTapFeedback,
  motionEnabled,
  isHusbandRole = false,
}: FantasyChapterViewProps) {
  const allScenes = useMemo(
    () => chapters.flatMap((chapter) => chapter.scenes),
    [chapters]
  );

  const initialMatchedScene = useMemo(
    () => (initialSceneId ? allScenes.find((s) => s.id === initialSceneId) ?? null : null),
    [allScenes, initialSceneId]
  );

  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    () => initialMatchedScene?.chapterId ?? chapters[0]?.id ?? 'fchap-exposure'
  );
  const [uncontrolledSceneId, setUncontrolledSceneId] = useState<string | null>(
    () => initialMatchedScene?.id ?? null
  );
  const isControlled = controlledSceneId !== undefined;
  const activeSceneId = isControlled ? controlledSceneId : uncontrolledSceneId;
  const setActiveSceneId = (nextId: string | null) => {
    if (onControlledSceneChange) {
      onControlledSceneChange(nextId);
    }
    if (!isControlled) {
      setUncontrolledSceneId(nextId);
    }
  };
  const [copyFeedback, setCopyFeedback] = useState<{ id: string; status: 'copied' | 'failed' } | null>(null);

  useEffect(() => {
    if (!initialSceneId) return;
    const match = allScenes.find((s) => s.id === initialSceneId);
    if (match) {
      setSelectedChapterId(match.chapterId);
      if (!isControlled) {
        setUncontrolledSceneId(match.id);
      }
    }
  }, [initialSceneId, allScenes, isControlled]);

  const seenSet = useMemo(() => {
    const s = new Set<string>(seenSceneIds ?? []);
    if (moodChoicesByIssue) {
      for (const [k, v] of Object.entries(moodChoicesByIssue)) {
        if (k.startsWith('fantasy-seen-') && v === '1') {
          s.add(k.slice('fantasy-seen-'.length));
        }
      }
    }
    return s;
  }, [seenSceneIds, moodChoicesByIssue]);

  const favSet = useMemo(() => {
    const s = new Set<string>(favoriteSceneIds ?? []);
    if (moodChoicesByIssue) {
      for (const [k, v] of Object.entries(moodChoicesByIssue)) {
        if (k.startsWith('fantasy-fav-') && v === '1') {
          s.add(k.slice('fantasy-fav-'.length));
        }
      }
    }
    return s;
  }, [favoriteSceneIds, moodChoicesByIssue]);

  const isFavoriteScene = (sceneId: string) => favSet.has(sceneId);
  const isSeenScene = (sceneId: string) => seenSet.has(sceneId);

  const favoriteScenes = useMemo(
    () => allScenes.filter((scene) => favSet.has(scene.id)),
    [allScenes, favSet]
  );

  const activeChapter = useMemo(
    () => chapters.find((ch) => ch.id === selectedChapterId) ?? chapters[0] ?? null,
    [chapters, selectedChapterId]
  );

  const activeScene: FantasyScene | null = useMemo(() => {
    if (!activeSceneId) return null;
    return allScenes.find((s) => s.id === activeSceneId) ?? null;
  }, [allScenes, activeSceneId]);

  const activeSceneChapter = useMemo(() => {
    if (!activeScene) return null;
    return chapters.find((ch) => ch.id === activeScene.chapterId) ?? null;
  }, [chapters, activeScene]);

  const activeSceneIndex = useMemo(() => {
    if (!activeScene) return -1;
    return allScenes.findIndex((s) => s.id === activeScene.id);
  }, [allScenes, activeScene]);

  const prevScene = activeSceneIndex > 0 ? allScenes[activeSceneIndex - 1] : null;
  const nextScene =
    activeSceneIndex >= 0 && activeSceneIndex + 1 < allScenes.length
      ? allScenes[activeSceneIndex + 1]
      : null;

  const [sceneCardIndex, setSceneCardIndex] = useState(0);
  const [sceneNavDir, setSceneNavDir] = useState<'next' | 'prev' | null>(null);
  const [finalInsightTab, setFinalInsightTab] = useState<'neuro' | 'safety'>('neuro');
  const [ambientOn, setAmbientOn] = useState(false);
  const [whisperScatterKey, setWhisperScatterKey] = useState(0);
  const [selectedVibe, setSelectedVibe] = useState<FantasyVibeId>('all');
  const { breathOpen, setBreathOpen, cycleSecond } = useBreathingCoach();
  const sceneCardViewportRef = useRef<HTMLDivElement | null>(null);
  const sceneSwipeRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setSceneNavDir(null);
    setSceneCardIndex(0);
    setFinalInsightTab('neuro');
    setWhisperScatterKey(0);
  }, [activeSceneId]);

  useEffect(() => {
    sceneCardViewportRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [sceneCardIndex, activeSceneId]);

  useEffect(() => {
    onScrollTop?.();
  }, [activeSceneId, selectedChapterId, onScrollTop]);

  useEffect(() => {
    if (!activeScene) return;
    if (!seenSet.has(activeScene.id)) {
      onMarkSceneExplored(activeScene.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeScene?.id]);

  const handleOpenScene = (scene: FantasyScene) => {
    onTapFeedback?.();
    setSelectedChapterId(scene.chapterId);
    setActiveSceneId(scene.id);
  };

  const handleCopyWhisper = async (scene: FantasyScene) => {
    onTapFeedback?.();
    try {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(scene.maritalWhisper);
      if (motionEnabled) {
        setWhisperScatterKey((k) => k + 1);
      }
      setCopyFeedback({ id: scene.id, status: 'copied' });
      window.setTimeout(() => {
        setCopyFeedback((cur) => (cur?.id === scene.id ? null : cur));
      }, 1800);
    } catch {
      setCopyFeedback({ id: scene.id, status: 'failed' });
      window.setTimeout(() => {
        setCopyFeedback((cur) => (cur?.id === scene.id ? null : cur));
      }, 2200);
    }
  };

  const handleSendToChat = (scene: FantasyScene, chapterTitle: string) => {
    if (!onDiscussInChat) return;
    onTapFeedback?.();
    if (motionEnabled) {
      setWhisperScatterKey((k) => k + 1);
    }
    onDiscussInChat({
      text: scene.maritalWhisper,
      cardRef: {
        kind: 'magazine',
        title: `${scene.title}`,
        subtitle: scene.maritalWhisper,
        badge: `${chapterTitle} · ${scene.numberArabic}`,
        accentHex: activeSceneChapter?.accentHex ?? '#C41D5F',
        modeId: 'mode-magazine',
        itemId: 'fantasies',
      },
    });
  };

  if (activeScene && activeSceneChapter) {
    const isFav = isFavoriteScene(activeScene.id);
    const sceneBridge = getBridgeForFantasyScene(activeScene.id);
    const foundationIssue =
      sceneBridge && issues
        ? issues.find((it) => it.id === sceneBridge.foundationIssueId) ?? null
        : null;
    const companionIssue =
      sceneBridge?.companionIssueId && issues
        ? issues.find((it) => it.id === sceneBridge.companionIssueId) ?? null
        : null;

    const totalSceneCards = activeScene.stages.length + 1;
    const safeCardIdx = Math.min(Math.max(sceneCardIndex, 0), totalSceneCards - 1);
    const isFirstCard = safeCardIdx === 0;
    const isLastCard = safeCardIdx === totalSceneCards - 1;
    const activeStage = !isLastCard ? activeScene.stages[safeCardIdx] : null;

    const goToSceneCard = (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= totalSceneCards || nextIdx === safeCardIdx) return;
      onTapFeedback?.();
      setSceneNavDir(nextIdx > safeCardIdx ? 'next' : 'prev');
      setSceneCardIndex(nextIdx);
    };

    const sceneCardMotionClass = motionEnabled
      ? sceneNavDir === 'next'
        ? 'ad-anim-card-next'
        : sceneNavDir === 'prev'
          ? 'ad-anim-card-prev'
          : 'ad-anim-content-swap'
      : '';

    return (
      <div
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            goToSceneCard(safeCardIdx + 1);
          } else if (e.key === 'ArrowRight') {
            goToSceneCard(safeCardIdx - 1);
          }
        }}
        className="flex-1 min-h-0 flex flex-col gap-2"
        aria-label="قارئ الصور الخيالية"
      >
        {/* Slim Top Breadcrumb, Breathing Coach & Bookmark Strip */}
        <div className="shrink-0 -my-1 flex items-center justify-between gap-1.5 text-xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                setActiveSceneId(null);
              }}
              className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
            >
              <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary group-hover:text-[#D6286C] font-bold text-[11px] inline-flex items-center gap-1">
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span>فصول الخيالات</span>
              </span>
            </button>

            <span className="hidden sm:inline font-bold ad-contrast-ink-secondary text-[11px] truncate">
              {activeSceneChapter.numberArabic} · {activeSceneChapter.title}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="text-[11px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
              {toArabicDigits(safeCardIdx + 1)} / {toArabicDigits(totalSceneCards)}
            </span>

            <BreathingCoachButton
              breathOpen={breathOpen}
              isHusbandRole={isHusbandRole}
              onToggle={() => {
                onTapFeedback?.();
                setBreathOpen((prev) => !prev);
              }}
            />

            <AmbientHaloButton
              active={ambientOn}
              onToggle={() => {
                onTapFeedback?.();
                setAmbientOn((prev) => !prev);
              }}
            />

            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onToggleFavoriteScene(activeScene.id);
              }}
              aria-pressed={isFav}
              aria-label={
                isFav
                  ? `إزالة ${activeScene.title} من الخيالات المفضلة`
                  : `حفظ ${activeScene.title} في الخيالات المفضلة`
              }
              className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer shrink-0 group"
            >
              <span
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                  isFav
                    ? 'bg-[#D6286C] border-[#D6286C] text-white'
                    : 'ad-keycap border-[#EFCBD7] ad-contrast-ink-secondary group-hover:text-[#D6286C]'
                }`}
              >
                {isFav ? (
                  <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>
            </button>
          </div>
        </div>

        {breathOpen && (
          <BreathingCoachDrawer
            accentHex={activeSceneChapter.accentHex}
            cycleSecond={cycleSecond}
            isHusbandRole={isHusbandRole}
            onClose={() => {
              onTapFeedback?.();
              setBreathOpen(false);
            }}
          />
        )}

        {/* Horizontal Swipeable Card Viewport */}
        <div
          ref={sceneCardViewportRef}
          onTouchStart={(e) => {
            const targetEl = e.target as HTMLElement | null;
            if (targetEl?.closest('[data-no-deck-swipe="true"]')) {
              sceneSwipeRef.current = null;
              return;
            }
            const touch = e.touches[0];
            if (touch) sceneSwipeRef.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchEnd={(e) => {
            const start = sceneSwipeRef.current;
            sceneSwipeRef.current = null;
            if (!start) return;
            const touch = e.changedTouches[0];
            if (!touch) return;
            const dx = touch.clientX - start.x;
            const dy = touch.clientY - start.y;
            if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
              if (dx > 0) {
                goToSceneCard(safeCardIdx + 1);
              } else {
                goToSceneCard(safeCardIdx - 1);
              }
            }
          }}
          className={`flex-1 min-h-0 overflow-y-auto ad-no-scrollbar transition-shadow duration-300 ${
            ambientOn ? 'ad-ambient-stage p-1.5 sm:p-2' : ''
          }`}
        >
          <article
            key={`${activeScene.id}-card-${safeCardIdx}`}
            className={`relative overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet border flex flex-col ${sceneCardMotionClass}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-3 z-20 ad-book-spine-edge"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[6px] z-10 ad-ornate-inner-frame"
            />
            {motionEnabled && whisperScatterKey > 0 && (
              <CenterRoseScatterOverlay
                scatterKey={whisperScatterKey}
                variant="transition"
                accentHex={activeSceneChapter.accentHex}
                zIndexClass="z-20"
              />
            )}

            {safeCardIdx === 0 && (
              <div className="relative w-full h-[156px] sm:h-[192px] bg-[#FCEEF3] overflow-hidden shrink-0">
                <ArtworkFrame
                  src={activeScene.visualPlateSrc}
                  alt={activeScene.title}
                  accentHex={activeSceneChapter.accentHex}
                  variant="full"
                  className={`w-full h-full object-cover object-center ${motionEnabled ? 'ad-anim-kenburns' : ''}`}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[5px] z-10 ad-ornate-card-ring"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-14 ad-mag-card-top-fade"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[68%] ad-mag-card-fade"
                />
                <AtelierSilkSpandrel
                  position="top-right"
                  className="ad-filigree-photo ad-filigree-spandrel opacity-85 z-10"
                />
                <AtelierSilkSpandrel
                  position="top-left"
                  className="ad-filigree-photo ad-filigree-spandrel opacity-85 z-10"
                />

                <div className="absolute top-3 inset-x-5 z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-extrabold ad-contrast-ink-warm">
                    <span>{activeScene.numberArabic}</span>
                    <span aria-hidden="true" className="opacity-55">·</span>
                    <span>{activeScene.boldnessLabel}</span>
                  </div>
                  <span className="text-[11px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                    {toArabicDigits(activeSceneIndex + 1)} / {toArabicDigits(allScenes.length)}
                  </span>
                </div>

                <div className="absolute bottom-3 ps-5 pe-4 sm:ps-6 sm:pe-5 inset-x-0 z-10 text-right">
                  <h2 className="font-display-ar text-[1.22rem] sm:text-[1.45rem] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                    {activeScene.title}
                  </h2>
                  <p className="text-[11px] font-bold ad-contrast-ink-secondary mt-0.5 line-clamp-1">
                    {activeScene.visualPlateCaption}
                  </p>
                </div>
              </div>
            )}

            <div className="ps-5 pe-4 py-4 sm:ps-6 sm:pe-5 sm:py-5 flex flex-col gap-3.5 text-right">
              {totalSceneCards > 1 && (
                <div
                  role="group"
                  aria-label="مسار المشهد"
                  data-no-deck-swipe="true"
                  className="flex items-center justify-between gap-1 pb-2 border-b border-[#F4D9E3] overflow-x-auto ad-no-scrollbar"
                >
                  {[
                    { num: '١', label: 'التمهيد' },
                    { num: '٢', label: 'التصاعد' },
                    { num: '٣', label: 'الذروة' },
                    { num: '٤', label: 'الاحتواء' },
                    { num: '✦', label: 'الخاتمة' },
                  ]
                    .slice(0, totalSceneCards)
                    .map((step, idx) => {
                      const isCurrent = idx === safeCardIdx;
                      const isPassed = idx < safeCardIdx;
                      return (
                        <button
                          key={step.label}
                          type="button"
                          aria-current={isCurrent ? 'step' : undefined}
                          aria-label={`الانتقال إلى ${step.label}`}
                          onClick={() => goToSceneCard(idx)}
                          className="min-h-[44px] flex-1 min-w-[54px] flex items-center justify-center cursor-pointer shrink-0 group"
                        >
                          <span
                            style={
                              isCurrent
                                ? {
                                    backgroundColor: activeSceneChapter.accentHex,
                                    borderColor: activeSceneChapter.accentHex,
                                  }
                                : undefined
                            }
                            className={`w-full h-8 px-1.5 ad-cut-chip border text-[10.5px] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap transition-colors ${
                              isCurrent
                                ? 'text-white shadow-xs'
                                : isPassed
                                  ? 'ad-surface-blush border-[#E89CB7] ad-contrast-ink-warm'
                                  : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-secondary group-hover:opacity-100'
                            }`}
                          >
                            <span className="tabular-nums-ar">{step.num}</span>
                            <span>{step.label}</span>
                          </span>
                        </button>
                      );
                    })}
                </div>
              )}
              {safeCardIdx === 0 && (
                <div className="flex flex-col gap-1.5 pb-2 border-b border-[#F1CEDB]">
                  <p className="text-[14px] font-bold ad-contrast-ink-secondary leading-relaxed">
                    {activeScene.kicker}
                  </p>
                  <EditorialPrivacyLine
                    text={getPrivacyNote('fantasy', isHusbandRole ? 'husband' : 'wife')}
                  />
                </div>
              )}

              {activeStage ? (
                <section className="flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#F4D9E3]/80 text-[12px] font-extrabold ad-contrast-ink-warm">
                    <span>{activeStage.stageLabel}</span>
                    <span className="text-[11.5px] ad-contrast-ink-secondary font-medium">
                      {activeStage.settingNote}
                    </span>
                  </div>
                  <RichNarrativeParagraphs
                    text={activeStage.prose}
                    dropCapFirst={safeCardIdx === 0}
                    className="font-bold ad-contrast-ink-body [text-wrap:pretty]"
                  />
                </section>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {/* Single-focus Science & Comfort Insight Tabs */}
                  <div
                    role="tablist"
                    aria-label="خلفية المشهد العلمية والأمان"
                    data-no-deck-swipe="true"
                    className="flex items-center gap-1.5 overflow-x-auto ad-no-scrollbar -mt-1"
                  >
                    {[
                      { id: 'neuro' as const, label: 'التفسير العصبي' },
                      { id: 'safety' as const, label: 'الأمان والراحة' },
                    ].map((tab) => {
                      const active = finalInsightTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            onTapFeedback?.();
                            setFinalInsightTab(tab.id);
                          }}
                          className="min-h-[44px] flex items-center shrink-0 cursor-pointer"
                        >
                          <span
                            style={
                              active
                                ? {
                                    backgroundColor: activeSceneChapter.accentHex,
                                    borderColor: activeSceneChapter.accentHex,
                                  }
                                : undefined
                            }
                            className={`h-8 px-3 ad-cut-chip border text-[11px] font-bold inline-flex items-center whitespace-nowrap transition-colors ${
                              active
                                ? 'text-white shadow-xs'
                                : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-secondary hover:opacity-100'
                            }`}
                          >
                            {tab.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {finalInsightTab === 'neuro' ? (
                    <div className="flex flex-col gap-1">
                      <div className="inline-flex items-center gap-1.5 text-[12.5px] font-bold ad-contrast-ink-warm">
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>التفسير العصبي والحسّي للمشهد</span>
                      </div>
                      <RichNarrativeParagraphs
                        text={activeScene.neuroScienceNote}
                        className="font-bold ad-contrast-ink-body"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      <div className="inline-flex items-center gap-1.5 text-[12.5px] font-bold ad-contrast-ink-secondary">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isHusbandRole
                            ? 'ضمان راحتها وأمانكما في الغرفة'
                            : 'ضمان راحتكِ وأمانكِ في الغرفة'}
                        </span>
                      </div>
                      <p className="ad-reader-note font-bold ad-contrast-ink-body">
                        {activeScene.safetyAnchor}
                      </p>
                    </div>
                  )}

                  <div className="opacity-75">
                    <RoseDivider color={activeSceneChapter.accentHex} />
                  </div>

                  {/* Marital Whisper Action Box */}
                  <div className="ad-cut-tile ad-mag-quote-stage border p-4 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold ad-contrast-ink-warm">
                      <span className="inline-flex items-center gap-1.5">
                        <HeartHandshake className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {isHusbandRole
                            ? 'همستك الجاهزة لإشعال هذا المشهد الليلة'
                            : 'همستكِ الجاهزة لإشعال هذا المشهد الليلة'}
                        </span>
                      </span>
                    </div>
                    <p className="ad-reader-prose font-bold ad-contrast-ink-primary leading-relaxed">
                      «{activeScene.maritalWhisper}»
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopyWhisper(activeScene)}
                        className="min-h-[44px] px-3 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copyFeedback?.id === activeScene.id && copyFeedback.status === 'copied' ? (
                          <>
                            <Check className="w-3.5 h-3.5 ad-contrast-ink-warm" aria-hidden="true" />
                            <span>تم النسخ</span>
                          </>
                        ) : copyFeedback?.id === activeScene.id && copyFeedback.status === 'failed' ? (
                          <>
                            <Copy className="w-3.5 h-3.5 ad-contrast-ink-warm" aria-hidden="true" />
                            <span>تعذّر النسخ</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 ad-contrast-ink-warm" aria-hidden="true" />
                            <span>نسخ الهمسة</span>
                          </>
                        )}
                      </button>

                      {onDiscussInChat && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSendToChat(activeScene, activeSceneChapter.title)
                          }
                          style={{
                            backgroundImage: `linear-gradient(135deg, ${activeSceneChapter.accentHex} 0%, #8E184B 100%)`,
                          }}
                          className="flex-1 min-w-[130px] min-h-[44px] px-3 ad-cut-chip text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(180,34,106,0.22)] cursor-pointer active:scale-[0.98] transition-transform"
                        >
                          <MessageCircleHeart className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>إرسال للدردشة</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Non-blocking Scientific & Safety Bridge back to Practice Worlds */}
                  {sceneBridge && onOpenIssue && foundationIssue && (
                    <aside
                      aria-label="المرجع العلمي والأمان المرتبط بهذا المشهد"
                      className="ad-cut-tile ad-surface-blush-soft border border-[#EFCBD7] p-2.5 flex flex-col gap-1.5 text-right"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-bold ad-contrast-ink-warm">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>المرجع العلمي والأمان لهذا المشهد (اختياري)</span>
                      </div>
                      <div
                        className={`grid grid-cols-1 gap-1.5 ${
                          companionIssue ? 'sm:grid-cols-2' : ''
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onTapFeedback?.();
                            onOpenIssue(foundationIssue.id);
                          }}
                          className="min-h-[44px] px-3 py-1.5 ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] hover:border-[#D6286C] flex items-center justify-between gap-2 text-right cursor-pointer active:scale-[0.985] transition-[transform,border-color]"
                        >
                          <div className="min-w-0 flex flex-col">
                            <span className="text-xs font-extrabold ad-contrast-ink-primary leading-snug">
                              {foundationIssue.title}
                            </span>
                            <span className="text-[10px] font-semibold ad-contrast-ink-secondary">
                              {getTrackForTopicId(foundationIssue.id).label} · {foundationIssue.numberArabic}
                            </span>
                          </div>
                          <ChevronLeft className="w-4 h-4 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
                        </button>

                        {companionIssue && (
                          <button
                            type="button"
                            onClick={() => {
                              onTapFeedback?.();
                              onOpenIssue(companionIssue.id);
                            }}
                            className="min-h-[44px] px-3 py-1.5 ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] hover:border-[#D6286C] flex items-center justify-between gap-2 text-right cursor-pointer active:scale-[0.985] transition-[transform,border-color]"
                          >
                            <div className="min-w-0 flex flex-col">
                              <span className="text-xs font-bold ad-contrast-ink-primary leading-snug">
                                {companionIssue.title}
                              </span>
                              <span className="text-[10px] font-semibold ad-contrast-ink-secondary">
                                {getTrackForTopicId(companionIssue.id).label} · {companionIssue.numberArabic}
                              </span>
                            </div>
                            <ChevronLeft className="w-4 h-4 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </aside>
                  )}

                  {/* Quick Next/Prev Scene Jump on Final Card */}
                  {(prevScene || nextScene) && (
                    <div className="flex items-center gap-2 pt-0.5">
                      {prevScene && (
                        <button
                          type="button"
                          onClick={() => handleOpenScene(prevScene)}
                          className="min-h-[44px] px-3 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>المشهد السابق</span>
                        </button>
                      )}
                      {nextScene && (
                        <button
                          type="button"
                          onClick={() => handleOpenScene(nextScene)}
                          style={{
                            backgroundImage: `linear-gradient(135deg, ${activeSceneChapter.accentHex} 0%, #8E184B 100%)`,
                          }}
                          className="flex-1 min-h-[44px] px-3 ad-cut-chip text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-[0_6px_14px_rgba(214,40,108,0.2)] cursor-pointer truncate"
                        >
                          <span className="truncate">التالي: {nextScene.title}</span>
                          <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </article>
        </div>

        {/* Sculpted Horizontal Scene Card Navigation Strip (Ergonomic 44px Hitboxes) */}
        <div
          role="navigation"
          aria-label="التنقل بين بطاقات المشهد"
          className="shrink-0 ad-folio-bar px-1.5 py-0.5 flex items-center justify-between gap-2 -mb-1"
        >
          <button
            type="button"
            disabled={isFirstCard}
            onClick={() => goToSceneCard(safeCardIdx - 1)}
            aria-label="البطاقة السابقة"
            className="min-h-[44px] flex items-center cursor-pointer disabled:cursor-default shrink-0 group"
          >
            <span className="h-9 px-3 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary group-disabled:opacity-35 text-[11px] font-bold inline-flex items-center gap-1">
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>السابق</span>
            </span>
          </button>

          <div
            data-no-deck-swipe="true"
            className="flex items-center justify-center min-w-0 overflow-x-auto ad-no-scrollbar"
          >
            {Array.from({ length: totalSceneCards }).map((_, idx) => {
              const active = idx === safeCardIdx;
              return (
                <button
                  key={`scene-dot-${idx}`}
                  type="button"
                  aria-label={`البطاقة ${toArabicDigits(idx + 1)}`}
                  aria-current={active ? 'step' : undefined}
                  onClick={() => goToSceneCard(idx)}
                  className="min-w-[32px] min-h-[44px] px-0.5 flex items-center justify-center cursor-pointer shrink-0 group"
                >
                  <span
                    style={active ? { backgroundColor: activeSceneChapter.accentHex } : undefined}
                    className={`transition-all ${
                      active
                        ? 'w-6 h-2 rounded-full ring-1 ring-white/75 shadow-[0_2px_6px_rgba(214,40,108,0.3)]'
                        : 'w-1.5 h-1.5 rotate-45 rounded-[1.5px] bg-[#D69A86]/75 group-hover:bg-[#D6286C]/85'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={isLastCard}
            onClick={() => goToSceneCard(safeCardIdx + 1)}
            aria-label="البطاقة التالية"
            className="min-h-[44px] flex items-center shrink-0 cursor-pointer disabled:cursor-default group"
          >
            <span
              style={
                !isLastCard
                  ? { backgroundImage: `linear-gradient(135deg, ${activeSceneChapter.accentHex} 0%, #8E184B 100%)` }
                  : undefined
              }
              className={`h-9 px-3.5 ad-cut-chip text-[11px] font-bold inline-flex items-center gap-1 transition-transform ${
                isLastCard
                  ? 'ad-keycap border border-[#EFCBD7] ad-contrast-ink-secondary opacity-35'
                  : 'text-white shadow-[0_4px_12px_rgba(180,34,106,0.22)] group-active:scale-95'
              }`}
            >
              <span>التالي</span>
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    );
  }

  /* CLEAN STREAMLINED CHAPTER DIRECTORY & SCENES LIST */
  return (
    <div
      className={`flex flex-col gap-3 ${motionEnabled ? 'ad-anim-content-swap' : ''}`}
      aria-label="باب الخيالات الزوجية المصوّرة"
    >
      {/* Slim Top Header Row */}
      <div className="-my-1 flex items-center justify-between gap-2 text-right">
        {onCloseToShelf ? (
          <button
            type="button"
            onClick={onCloseToShelf}
            aria-label="العودة لرف الأعداد"
            className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
          >
            <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary group-hover:text-[#D6286C] text-[11px] font-bold inline-flex items-center gap-1">
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>الأعداد</span>
            </span>
          </button>
        ) : (
          <span />
        )}

        <span className="text-[11px] font-bold ad-contrast-ink-warm tabular-nums-ar shrink-0">
          {toArabicDigits(chapters.length)} فصول · {toArabicDigits(allScenes.length)} مشهداً
        </span>
      </div>

      <h1 className="font-display-ar text-lg sm:text-xl font-extrabold ad-contrast-ink-primary leading-tight text-right [text-wrap:balance]">
        باب الخيالات الزوجية المصوّرة
      </h1>

      {/* Quiet Saved Row ONLY when favorites exist */}
      {favoriteScenes.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto ad-no-scrollbar ad-scroll-fade-x py-0.5 pl-3">
          <span className="text-[11px] font-bold ad-contrast-ink-warm shrink-0 inline-flex items-center gap-1">
            <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isHusbandRole ? 'محفوظاتك:' : 'محفوظاتكِ:'}</span>
          </span>
          {favoriteScenes.map((scene) => (
            <button
              key={`quick-fav-${scene.id}`}
              type="button"
              onClick={() => handleOpenScene(scene)}
              className="min-h-[44px] px-3 ad-cut-chip ad-surface-blush border border-[#E89CB7] text-[11px] font-bold ad-contrast-ink-primary whitespace-nowrap shrink-0 cursor-pointer hover:border-[#D6286C]"
            >
              {scene.title}
            </button>
          ))}
        </div>
      )}

      {activeChapter && (
        <div className="flex flex-col gap-2.5">
          {/* Sleek Single-Row Horizontal Chapter Tabs (zero tall stacked wall) */}
          <div
            role="tablist"
            aria-label="فصول الخيالات الزوجية"
            data-no-deck-swipe="true"
            className="flex items-center gap-1.5 overflow-x-auto ad-no-scrollbar -my-1"
          >
            {chapters.map((chapter) => {
              const selected = chapter.id === activeChapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    onTapFeedback?.();
                    setSelectedChapterId(chapter.id);
                  }}
                  className="min-h-[44px] flex items-center shrink-0 cursor-pointer tabular-nums-ar"
                >
                  <span
                    style={selected ? { backgroundColor: chapter.accentHex, borderColor: chapter.accentHex } : undefined}
                    className={`h-9 px-3 ad-cut-chip border text-right inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                      selected
                        ? 'text-white shadow-[0_4px_12px_rgba(214,40,108,0.22)]'
                        : 'ad-surface-porcelain border-[#F1CEDB] ad-contrast-ink-primary hover:border-[#D6286C]'
                    }`}
                  >
                    <span className={`text-[10.5px] font-bold ${selected ? 'text-[#FFE8F0]' : 'text-[#9E194D]'}`}>
                      {chapter.numberArabic}:
                    </span>
                    <span className="text-[12px] font-extrabold">
                      {chapter.title}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Clean Active Chapter Scenes Panel (zero duplicate hero banner) */}
          <article className="ad-cut-card ad-surface-porcelain border border-[#EFCBD7] p-3.5 flex flex-col gap-2.5 text-right shadow-[0_10px_24px_rgba(148,22,74,0.08)]">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F4D9E3]">
              <p className="text-xs font-medium ad-contrast-ink-secondary leading-relaxed">
                {activeChapter.subtitle}
              </p>
              <span dir="ltr" className="font-display-en text-base font-bold ad-contrast-ink-warm shrink-0">
                {activeChapter.romanNumeral}
              </span>
            </div>

            {/* Dipsea/Quinn-style Mood & Vibe Filter Rail */}
            <div
              role="group"
              aria-label="تصفية الخيالات حسب الأجواء"
              data-no-deck-swipe="true"
              className="flex items-center gap-1.5 overflow-x-auto ad-no-scrollbar pb-1"
            >
              {(Object.keys(FANTASY_VIBE_LABELS) as FantasyVibeId[]).map((vibe) => {
                const isActive = selectedVibe === vibe;
                return (
                  <button
                    key={vibe}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      onTapFeedback?.();
                      setSelectedVibe(vibe);
                    }}
                    className={`min-h-[32px] px-2.5 py-1 ad-cut-chip border text-[10.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#C2185B] border-[#C2185B] text-white'
                        : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#D6286C]/70'
                    }`}
                  >
                    {FANTASY_VIBE_LABELS[vibe]}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2" aria-label="أزرار الصور الخيالية">
                {(selectedVibe === 'all'
                  ? activeChapter.scenes
                  : allScenes.filter((s) =>
                      (FANTASY_SCENE_VIBES[s.id] ?? []).includes(selectedVibe)
                    )
                ).map((scene, idx) => {
                  const isFav = isFavoriteScene(scene.id);
                  const seen = isSeenScene(scene.id);
                  const vibes = FANTASY_SCENE_VIBES[scene.id] ?? [];
                  return (
                    <div
                      key={scene.id}
                      className="flex items-stretch gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleOpenScene(scene)}
                        aria-label={`${isHusbandRole ? 'تصفّح المشهد' : 'عيشي المشهد'}: ${scene.title} — ${scene.kicker}`}
                        className="group flex-1 min-w-0 ad-cut-tile ad-mag-scene-card border p-2 flex items-center gap-2.5 text-right shadow-[0_6px_16px_rgba(148,22,74,0.08)] active:scale-[0.985] transition-all cursor-pointer"
                      >
                        <div
                          className="relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 ad-cut-chip overflow-hidden border border-[#F1AFC8] ring-1 ring-inset ring-white/50 bg-[#FCEEF3]"
                          style={{ boxShadow: `0 4px 12px ${activeChapter.accentHex}28` }}
                        >
                          <ArtworkFrame
                            src={scene.visualPlateSrc}
                            alt=""
                            accentHex={activeChapter.accentHex}
                            variant="thumb"
                            loading="lazy"
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] ad-mag-card-fade"
                          />
                          <span className="absolute bottom-1 right-1 min-w-[18px] h-[18px] px-1 rounded-md ad-cover-order-badge text-[10px] font-extrabold tabular-nums-ar flex items-center justify-center">
                            {toArabicDigits(idx + 1)}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] font-bold ad-contrast-ink-warm">
                            <span>{scene.boldnessLabel}</span>
                            {vibes.length > 0 && (
                              <>
                                <span aria-hidden="true" className="opacity-45">·</span>
                                <span className="font-semibold ad-contrast-ink-secondary">
                                  {vibes.map((v) => FANTASY_VIBE_LABELS[v]).join(' · ')}
                                </span>
                              </>
                            )}
                            {seen && (
                              <>
                                <span aria-hidden="true" className="opacity-45">·</span>
                                <span className="text-[#7B1E48]">مقروء</span>
                              </>
                            )}
                          </div>
                          <h3 className="font-display-ar text-[14px] sm:text-[15px] font-extrabold ad-contrast-ink-primary group-hover:opacity-85 leading-snug [text-wrap:balance] transition-colors">
                            {scene.title}
                          </h3>
                          <p className="text-[11px] ad-contrast-ink-secondary leading-snug line-clamp-1">
                            {scene.kicker}
                          </p>
                        </div>

                        <div
                          style={{
                            backgroundImage: `linear-gradient(135deg, ${activeChapter.accentHex} 0%, #8E184B 100%)`,
                          }}
                          className="shrink-0 w-9 h-9 rounded-full text-white flex items-center justify-center shadow-[0_4px_12px_rgba(180,34,106,0.28)] group-hover:scale-105 transition-transform"
                          aria-hidden="true"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onTapFeedback?.();
                          onToggleFavoriteScene(scene.id);
                        }}
                        aria-pressed={isFav}
                        aria-label={
                          isFav
                            ? `إزالة ${scene.title} من المفضلة`
                            : `حفظ ${scene.title} في المفضلة`
                        }
                        className={`w-11 shrink-0 ad-cut-tile border flex items-center justify-center cursor-pointer transition-colors ${
                          isFav
                            ? 'bg-[#D6286C] border-[#D6286C] text-white shadow-[0_6px_14px_rgba(214,40,108,0.22)]'
                            : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-secondary hover:text-[#D6286C] hover:border-[#D6286C]'
                        }`}
                      >
                        {isFav ? (
                          <BookmarkCheck className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Bookmark className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  );
                })}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
