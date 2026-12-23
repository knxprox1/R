import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  loadMagazineContentPack,
  type LoadedMagazinePack,
} from '../data/contentPacks';
import type { MagazineIssue } from '../data/magazineIssues';
import {
  getTrackForTopicId,
  sortIssuesLogically,
} from '../data/magazineTracks';
import type { ExplorationAngleId } from '../data/magazineEditorialMeta';
import {
  SPECIAL_DOSSIERS,
  readSavedToneMode,
  saveToneMode,
  type EditorialToneMode,
} from '../data/magazineEnrichments';
import {
  DOSSIER_CATEGORY_MAP,
  EXTRA_SPECIAL_DOSSIERS,
  type DossierCategoryId,
  type NightHeatLevelId,
} from '../data/magazineLibraryPlus';
import type { ChatDiscussInput, GameMode, GameProgress } from '../data/types';
import {
  createInitialMagazineProgress,
  toArabicDigits,
} from '../game/engine';
import { useBackOverlay } from '../utils/backNavigation';
import {
  hasSeenMagazineWelcomeSplash,
  loadForbiddenDoorOpen,
  markMagazineWelcomeSplashSeen,
  saveForbiddenDoorOpen,
} from '../utils/sessionDrafts';
import { ArtworkFrame } from './ArtworkFrame';
import { EditorialIssueArticle } from './magazine/EditorialIssueArticle';
import { FantasyChapterView } from './magazine/FantasyChapterView';
import {
  MagazineDossierModal,
  type MagazineModalMode,
} from './magazine/MagazineDossierModal';
import {
  DossiersBoutiqueView,
  IssuesBoutiqueView,
  TonightSalonView,
  type IssueShelfFilterId,
  type MagazineTopicEntry,
} from './magazine/MagazineShelfViews';
import {
  MagazineTransformationStudio,
  type TransformationLabId,
} from './magazine/MagazineTransformationStudio';
import { ForbiddenDoorOverlay } from './magazine/protocol/ForbiddenDoorOverlay';
import { ClosedDoorsHubOverlay } from './magazine/protocol/ClosedDoorsHubOverlay';
import {
  RoseAtmosphere,
  RoseDivider,
  RoseStarOrnament,
} from './RoseFiligree';

interface MagazineScreenProps {
  mode: GameMode;
  progress: GameProgress;
  initialIssueId?: string | null;
  onInitialIssueHandled?: () => void;
  onBack: () => void;
  onExploreRealms?: () => void;
  onExplorePage: (issueId: string, pageId: string, issuePageIds: readonly string[]) => void;
  onToggleFavoriteIssue: (issueId: string) => void;
  onRevealScratch: (scratchId: string) => void;
  onSelectMoodChoice: (issueId: string, choiceId: string) => void;
  onMarkFantasySeen?: (sceneId: string) => void;
  onToggleFavoriteFantasy?: (sceneId: string) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onOpenSanctuary?: () => void;
  onOpenRoseJourney?: () => void;
  onOpenForbiddenDoorV4?: () => void;
  onTapFeedback?: () => void;
  motionEnabled: boolean;
  transitionClassName?: string;
}

const WELCOME_SPLASH_DURATION_MS = 7000;
const WELCOME_SPLASH_EXIT_MS = 260;
const WELCOME_COVER_ARTWORK_SRC = '/src/assets/images/magazine_queen_cover_1796327978730.jpg';
const FANTASY_PORTAL_ARTWORK_SRC = '/src/assets/images/fantasy_golden_hour_window_1796306391887.jpg';

export function MagazineScreen({
  mode,
  progress,
  initialIssueId = null,
  onInitialIssueHandled,
  onBack,
  onExploreRealms,
  onExplorePage,
  onToggleFavoriteIssue,
  onRevealScratch,
  onSelectMoodChoice,
  onMarkFantasySeen,
  onToggleFavoriteFantasy,
  onDiscussInChat,
  onOpenSanctuary,
  onOpenRoseJourney,
  onOpenForbiddenDoorV4,
  onTapFeedback,
  motionEnabled,
  transitionClassName: _transitionClassName = 'ad-anim-screen-curtain',
}: MagazineScreenProps) {
  const magProgress = progress.modeProgress.magazine ?? createInitialMagazineProgress();
  const isHusbandRole = progress.role === 'husband';
  const isInitialFantasy = Boolean(
    initialIssueId && (initialIssueId === 'fantasies' || initialIssueId.startsWith('fant-'))
  );

  const [pack, setPack] = useState<LoadedMagazinePack | null>(null);
  const [packError, setPackError] = useState<boolean>(false);
  const [packRetryKey, setPackRetryKey] = useState<number>(0);

  const [showWelcomeSplash, setShowWelcomeSplash] = useState<boolean>(
    () => !initialIssueId && !hasSeenMagazineWelcomeSplash() && !loadForbiddenDoorOpen()
  );
  const [isClosingSplash, setIsClosingSplash] = useState<boolean>(false);

  const [activeIssueId, setActiveIssueId] = useState<string | null>(() =>
    initialIssueId && !isInitialFantasy ? initialIssueId : null
  );
  const [focusPageId, setFocusPageId] = useState<string | null>(null);
  const [showFantasyChapter, setShowFantasyChapter] = useState<boolean>(() => isInitialFantasy);
  const [initialFantasySceneId, setInitialFantasySceneId] = useState<string | null>(() =>
    initialIssueId && initialIssueId.startsWith('fant-') ? initialIssueId : null
  );
  const [activeFantasySceneId, setActiveFantasySceneId] = useState<string | null>(() =>
    initialIssueId && initialIssueId.startsWith('fant-') ? initialIssueId : null
  );
  const [showTransformationScreen, setShowTransformationScreen] = useState<boolean>(false);
  const [showDossiersScreen, setShowDossiersScreen] = useState<boolean>(false);
  const [showTonightScreen, setShowTonightScreen] = useState<boolean>(false);
  const [showLiveProtocol, setShowLiveProtocol] = useState<boolean>(
    () => !initialIssueId && loadForbiddenDoorOpen()
  );
  const [showClosedDoorsHub, setShowClosedDoorsHub] = useState<boolean>(false);
  useEffect(() => {
    saveForbiddenDoorOpen(showLiveProtocol);
  }, [showLiveProtocol]);
  const [initialTransformationLab, setInitialTransformationLab] = useState<TransformationLabId>('shackles');
  const [issueFilter, setIssueFilter] = useState<IssueShelfFilterId>('all');
  const [selectedAngleId, setSelectedAngleId] = useState<ExplorationAngleId>('knowledge');
  const [toneMode, setToneMode] = useState<EditorialToneMode>(() => readSavedToneMode());
  const [modalMode, setModalMode] = useState<MagazineModalMode>(null);
  const [activeDossierId, setActiveDossierId] = useState<string | null>(null);
  const [dossierCategory, setDossierCategory] = useState<DossierCategoryId>('all');
  const [nightHeatId, setNightHeatId] = useState<NightHeatLevelId>('spicy');

  const allDossiers = useMemo(
    () => [...SPECIAL_DOSSIERS, ...EXTRA_SPECIAL_DOSSIERS],
    []
  );

  const dossierCountsByCategory = useMemo(() => {
    const counts: Record<Exclude<DossierCategoryId, 'all'>, number> = {
      liberation: 0,
      techniques: 0,
      fantasy: 0,
      reality: 0,
    };
    for (const d of allDossiers) {
      const cat = DOSSIER_CATEGORY_MAP[d.id];
      if (cat) {
        counts[cat] += 1;
      }
    }
    return counts;
  }, [allDossiers]);

  const handleToneModeChange = useCallback((next: EditorialToneMode) => {
    setToneMode(next);
    saveToneMode(next);
  }, []);

  const openDossier = useCallback(
    (id: string) => {
      onTapFeedback?.();
      setActiveDossierId(id);
      setModalMode('dossier');
    },
    [onTapFeedback]
  );

  const handleOpenTransformationScreen = useCallback(
    (lab?: TransformationLabId) => {
      onTapFeedback?.();
      if (lab) setInitialTransformationLab(lab);
      setActiveIssueId(null);
      setShowFantasyChapter(false);
      setShowDossiersScreen(false);
      setShowTonightScreen(false);
      setShowTransformationScreen(true);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    },
    [onTapFeedback]
  );

  const handleOpenDossiersScreen = useCallback(
    (category?: DossierCategoryId) => {
      onTapFeedback?.();
      if (category) setDossierCategory(category);
      setActiveIssueId(null);
      setShowFantasyChapter(false);
      setShowTransformationScreen(false);
      setShowTonightScreen(false);
      setShowDossiersScreen(true);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    },
    [onTapFeedback]
  );

  const handleOpenTonightScreen = useCallback(() => {
    onTapFeedback?.();
    setActiveIssueId(null);
    setShowFantasyChapter(false);
    setShowTransformationScreen(false);
    setShowDossiersScreen(false);
    setShowTonightScreen(true);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [onTapFeedback]);

  const handleCloseTransformationToShelf = useCallback(() => {
    onTapFeedback?.();
    setShowTransformationScreen(false);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [onTapFeedback]);

  const handleCloseDossiersToShelf = useCallback(() => {
    onTapFeedback?.();
    setShowDossiersScreen(false);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [onTapFeedback]);

  const handleCloseTonightToShelf = useCallback(() => {
    onTapFeedback?.();
    setShowTonightScreen(false);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [onTapFeedback]);

  const activeDossier = useMemo(
    () => allDossiers.find((d) => d.id === activeDossierId) ?? null,
    [allDossiers, activeDossierId]
  );

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const articleDispatchedRef = useRef<Set<string>>(new Set());
  const splashDismissTimerRef = useRef<number | null>(null);
  const [coverTilt, setCoverTilt] = useState<{ rx: number; ry: number; fx: number; fy: number }>({
    rx: 0,
    ry: 0,
    fx: 52,
    fy: 28,
  });

  const dismissWelcomeSplash = useCallback(() => {
    if (!showWelcomeSplash || isClosingSplash) return;
    markMagazineWelcomeSplashSeen();
    if (!motionEnabled) {
      setShowWelcomeSplash(false);
      return;
    }
    setIsClosingSplash(true);
    if (splashDismissTimerRef.current !== null) {
      window.clearTimeout(splashDismissTimerRef.current);
    }
    splashDismissTimerRef.current = window.setTimeout(() => {
      setShowWelcomeSplash(false);
      setIsClosingSplash(false);
      splashDismissTimerRef.current = null;
    }, WELCOME_SPLASH_EXIT_MS);
  }, [showWelcomeSplash, isClosingSplash, motionEnabled]);

  useEffect(() => {
    if (!showWelcomeSplash) return;
    const autoTimer = window.setTimeout(() => {
      dismissWelcomeSplash();
    }, WELCOME_SPLASH_DURATION_MS);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismissWelcomeSplash();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(autoTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showWelcomeSplash, dismissWelcomeSplash]);

  useEffect(() => {
    return () => {
      if (splashDismissTimerRef.current !== null) {
        window.clearTimeout(splashDismissTimerRef.current);
      }
    };
  }, []);

  const handleScrollTop = useCallback(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    let active = true;
    setPackError(false);
    void loadMagazineContentPack()
      .then((loaded) => {
        if (active) {
          setPack(loaded);
          setPackError(false);
        }
      })
      .catch(() => {
        if (active) setPackError(true);
      });
    return () => {
      active = false;
    };
  }, [packRetryKey]);

  useEffect(() => {
    if (!initialIssueId) return;
    markMagazineWelcomeSplashSeen();
    setShowWelcomeSplash(false);
    setIsClosingSplash(false);
    if (initialIssueId === 'fantasies' || initialIssueId.startsWith('fant-')) {
      const targetScene = initialIssueId.startsWith('fant-') ? initialIssueId : null;
      setInitialFantasySceneId(targetScene);
      setActiveFantasySceneId(targetScene);
      setShowFantasyChapter(true);
      setActiveIssueId(null);
      onInitialIssueHandled?.();
      return;
    }
    setInitialFantasySceneId(null);
    setActiveFantasySceneId(null);
    setShowFantasyChapter(false);
    setActiveIssueId(initialIssueId);
    onInitialIssueHandled?.();
  }, [initialIssueId, onInitialIssueHandled]);

  const rawIssues = useMemo(() => pack?.issues ?? [], [pack]);
  const issues = useMemo(() => sortIssuesLogically(rawIssues), [rawIssues]);
  const fantasyChapters = useMemo(() => pack?.fantasyChapters ?? [], [pack]);
  const totalFantasyScenes = useMemo(
    () => fantasyChapters.reduce((acc, ch) => acc + ch.scenes.length, 0),
    [fantasyChapters]
  );

  const activeIssue: MagazineIssue | null = useMemo(
    () => (activeIssueId ? issues.find((i) => i.id === activeIssueId) ?? null : null),
    [issues, activeIssueId]
  );

  useBackOverlay(
    showWelcomeSplash &&
      !activeIssue &&
      !showFantasyChapter &&
      !showTransformationScreen &&
      !showDossiersScreen &&
      !showTonightScreen,
    'magazine-welcome-splash',
    dismissWelcomeSplash
  );
  useBackOverlay(showTransformationScreen, 'magazine-transformation', () => {
    setShowTransformationScreen(false);
  });
  useBackOverlay(showDossiersScreen, 'magazine-dossiers', () => {
    setShowDossiersScreen(false);
  });
  useBackOverlay(showTonightScreen, 'magazine-tonight', () => {
    setShowTonightScreen(false);
  });
  useBackOverlay(Boolean(activeIssue), 'magazine-issue', () => {
    setActiveIssueId(null);
  });
  useBackOverlay(showFantasyChapter, 'magazine-fantasy', () => {
    setActiveFantasySceneId(null);
    setShowFantasyChapter(false);
  });
  useBackOverlay(
    showFantasyChapter && activeFantasySceneId !== null,
    'magazine-fantasy-scene',
    () => {
      setActiveFantasySceneId(null);
    }
  );
  useBackOverlay(modalMode !== null, 'magazine-dossier-modal', () => {
    setModalMode(null);
    setActiveDossierId(null);
  });

  const exploredIdsRef = useRef(magProgress.exploredPageIds);
  exploredIdsRef.current = magProgress.exploredPageIds;

  const handleActivePageChange = useCallback(
    (pageId: string, issuePageIds: readonly string[]) => {
      if (!activeIssue) return;
      if (
        !exploredIdsRef.current.includes(pageId) &&
        !articleDispatchedRef.current.has(pageId)
      ) {
        articleDispatchedRef.current.add(pageId);
        onExplorePage(activeIssue.id, pageId, issuePageIds);
      }
    },
    [activeIssue, onExplorePage]
  );

  useEffect(() => {
    if (showFantasyChapter) {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [showFantasyChapter]);

  const handleOpenIssue = useCallback(
    (issueId: string, pageId?: string) => {
      onTapFeedback?.();
      markMagazineWelcomeSplashSeen();
      setShowWelcomeSplash(false);
      setIsClosingSplash(false);
      setInitialFantasySceneId(null);
      setActiveFantasySceneId(null);
      setFocusPageId(pageId ?? null);
      setShowFantasyChapter(false);
      setActiveIssueId(issueId);
      if (!pageId) {
        scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [onTapFeedback]
  );

  const handleOpenFantasy = useCallback(
    (sceneId?: string) => {
      onTapFeedback?.();
      markMagazineWelcomeSplashSeen();
      setShowWelcomeSplash(false);
      setIsClosingSplash(false);
      setFocusPageId(null);
      setActiveIssueId(null);
      setInitialFantasySceneId(sceneId ?? null);
      setActiveFantasySceneId(sceneId ?? null);
      setShowFantasyChapter(true);
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    },
    [onTapFeedback]
  );

  const handleCloseIssueToShelf = useCallback(() => {
    onTapFeedback?.();
    setActiveIssueId(null);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [onTapFeedback]);

  const handleCloseFantasyToShelf = useCallback(() => {
    onTapFeedback?.();
    setActiveFantasySceneId(null);
    setShowFantasyChapter(false);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [onTapFeedback]);

  const nextIssue = useMemo(() => {
    if (!activeIssue || issues.length === 0) return null;
    const idx = issues.findIndex((i) => i.id === activeIssue.id);
    return idx >= 0 && idx + 1 < issues.length ? issues[idx + 1] : null;
  }, [activeIssue, issues]);

  const completedSet = useMemo(
    () => new Set(magProgress.completedIssueIds),
    [magProgress.completedIssueIds]
  );
  const favoriteSet = useMemo(
    () => new Set(magProgress.favoriteIssueIds),
    [magProgress.favoriteIssueIds]
  );

  const seenFantasySceneIds = useMemo(() => {
    const set = new Set(magProgress.seenFantasyIds ?? []);
    if (magProgress.moodChoicesByIssue) {
      for (const [k, v] of Object.entries(magProgress.moodChoicesByIssue)) {
        if (k.startsWith('fantasy-seen-') && v === '1') {
          set.add(k.slice('fantasy-seen-'.length));
        }
      }
    }
    return Array.from(set);
  }, [magProgress.seenFantasyIds, magProgress.moodChoicesByIssue]);

  const favoriteFantasySceneIds = useMemo(() => {
    const set = new Set(magProgress.favoriteFantasyIds ?? []);
    if (magProgress.moodChoicesByIssue) {
      for (const [k, v] of Object.entries(magProgress.moodChoicesByIssue)) {
        if (k.startsWith('fantasy-fav-') && v === '1') {
          set.add(k.slice('fantasy-fav-'.length));
        }
      }
    }
    return Array.from(set);
  }, [magProgress.favoriteFantasyIds, magProgress.moodChoicesByIssue]);

  const seenFantasySet = useMemo(() => new Set(seenFantasySceneIds), [seenFantasySceneIds]);
  const favFantasySet = useMemo(
    () => new Set(favoriteFantasySceneIds),
    [favoriteFantasySceneIds]
  );

  const topicEntries: MagazineTopicEntry[] = useMemo(() => {
    const exploredSet = new Set(magProgress.exploredPageIds);
    const issueItems: MagazineTopicEntry[] = issues.map((issue) => {
      const exploredCount = issue.pages.filter((p) => exploredSet.has(p.id)).length;
      const isDone = completedSet.has(issue.id);
      const percent = isDone
        ? 100
        : issue.pages.length > 0
          ? Math.max(exploredCount > 0 ? 18 : 0, Math.round((exploredCount / issue.pages.length) * 100))
          : 0;

      const coverPage = issue.pages.find((p) => p.kind === 'cover');
      const readingMinutes = coverPage && 'readingMinutes' in coverPage ? coverPage.readingMinutes : 8;
      const track = getTrackForTopicId(issue.id);
      const issueNumeralOnly = issue.numberArabic.replace('العدد ', '').trim();

      return {
        id: issue.id,
        kind: 'issue',
        trackId: track.id,
        trackLabel: track.label,
        numberLabel: issue.numberArabic,
        readingMinutes,
        title: issue.title,
        subtitle: issue.subtitle,
        coverSrc: issue.coverSrc,
        accentHex: issue.accentHex,
        motif: issue.motif,
        orderLabel: issueNumeralOnly,
        percent,
        isDone,
        isFav: favoriteSet.has(issue.id),
        ariaLabel:
          percent > 0 && !isDone
            ? `تصفّح العدد ${issue.numberArabic}: ${issue.title} — استكمال: ${issue.title}`
            : `تصفّح العدد ${issue.numberArabic}: ${issue.title}`,
      };
    });

    if (fantasyChapters.length > 0) {
      const seenFantasies = fantasyChapters.reduce(
        (acc, ch) => acc + ch.scenes.filter((s) => seenFantasySet.has(s.id)).length,
        0
      );
      const favFantasies = fantasyChapters.reduce(
        (acc, ch) => acc + ch.scenes.filter((s) => favFantasySet.has(s.id)).length,
        0
      );
      const fantasyPercent =
        totalFantasyScenes > 0
          ? Math.round((seenFantasies / totalFantasyScenes) * 100)
          : 0;
      const track = getTrackForTopicId('fantasies');

      issueItems.push({
        id: 'fantasies',
        kind: 'fantasy',
        trackId: track.id,
        trackLabel: track.label,
        numberLabel: `${toArabicDigits(fantasyChapters.length)} فصول · ${toArabicDigits(totalFantasyScenes)} مشهداً${
          favFantasies > 0 ? ` · ${toArabicDigits(favFantasies)} محفوظة` : ''
        }`,
        readingMinutes: 12,
        title: 'باب الخيالات الزوجية المصوّرة',
        subtitle: 'مشاهد بصرية متدرّجة من الاعتراف الصريح وفتح الجسد إلى ذروة الصورة واحتواء الليلة.',
        coverSrc: FANTASY_PORTAL_ARTWORK_SRC,
        accentHex: '#C41D5F',
        motif: 'crescent',
        orderLabel: '✦',
        percent: fantasyPercent,
        isDone: totalFantasyScenes > 0 && seenFantasies >= totalFantasyScenes,
        isFav: favFantasies > 0,
        ariaLabel: 'دخول باب الخيالات الزوجية المصوّرة',
      });
    }

    return issueItems;
  }, [
    issues,
    fantasyChapters,
    totalFantasyScenes,
    completedSet,
    favoriteSet,
    magProgress.exploredPageIds,
    seenFantasySet,
    favFantasySet,
  ]);

  const resumeEntry = useMemo(
    () =>
      topicEntries.find((t) => t.kind === 'issue' && t.percent > 0 && !t.isDone) ??
      topicEntries.find((t) => t.kind === 'issue' && t.percent > 0) ??
      null,
    [topicEntries]
  );

  const completedIssuesCount = useMemo(
    () => issues.filter((i) => completedSet.has(i.id)).length,
    [issues, completedSet]
  );

  const isDedicatedView = Boolean(
    activeIssue ||
      showFantasyChapter ||
      showTransformationScreen ||
      showDossiersScreen ||
      showTonightScreen
  );
  const isHorizontalDeckActive = Boolean(activeIssue || (showFantasyChapter && activeFantasySceneId));

  if (!isDedicatedView) {
    return (
      <section
        data-theme-mode="silk"
        className={`relative flex-1 min-h-0 flex flex-col justify-between overflow-hidden ${
          motionEnabled ? 'ad-anim-screen-curtain' : ''
        }`}
        aria-label="شاشة مواضيع المجلة"
      >
        {showWelcomeSplash ? (
          /* Haute-Couture Collector's Edition Magazine Entry Cover */
          <div
            role="dialog"
            aria-modal="true"
            aria-label="غلاف مجلة ليالي الورد"
            onClick={() => {
              onTapFeedback?.();
              dismissWelcomeSplash();
            }}
            className={`relative flex-1 min-h-0 flex flex-col items-center justify-center pt-safe px-4 sm:px-6 pb-nav-dock cursor-pointer overflow-hidden ${
              motionEnabled
                ? isClosingSplash
                  ? 'ad-anim-scale-out'
                  : 'ad-anim-scale-in'
                : ''
            }`}
          >
            <RoseAtmosphere accentHex="#D6286C" motionEnabled={motionEnabled} />

            <div
              className="relative z-10 w-full max-w-[344px] sm:max-w-[382px] max-h-full flex flex-col items-center"
              onPointerMove={
                motionEnabled
                  ? (e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      if (!rect.width || !rect.height) return;
                      const nx = (e.clientX - rect.left) / rect.width;
                      const ny = (e.clientY - rect.top) / rect.height;
                      setCoverTilt({
                        rx: (0.5 - ny) * 5.2,
                        ry: (nx - 0.5) * 5.2,
                        fx: Math.round(nx * 100),
                        fy: Math.round(ny * 100),
                      });
                    }
                  : undefined
              }
              onPointerLeave={
                motionEnabled
                  ? () => setCoverTilt({ rx: 0, ry: 0, fx: 52, fy: 28 })
                  : undefined
              }
            >
              {/* Soft Breathing Champagne-Rose Aura behind Folio */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -inset-4 rounded-[34px] blur-2xl ${
                  motionEnabled ? 'ad-anim-halo' : 'opacity-55'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at 50% 42%, rgba(214, 40, 108, 0.22) 0%, rgba(244, 198, 180, 0.22) 48%, transparent 74%)',
                }}
              />

              <article
                style={
                  {
                    transform: motionEnabled
                      ? `perspective(1000px) rotateX(${coverTilt.rx.toFixed(2)}deg) rotateY(${coverTilt.ry.toFixed(2)}deg)`
                      : undefined,
                    transition: motionEnabled
                      ? 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1)'
                      : undefined,
                    '--foil-x': `${coverTilt.fx}%`,
                    '--foil-y': `${coverTilt.fy}%`,
                  } as React.CSSProperties
                }
                className="relative z-10 w-full max-h-[calc(100dvh-104px)] overflow-hidden ad-cut-card ad-welcome-folio flex flex-col justify-between text-center"
              >
                {/* Specular Foil Glare, Bound Spine (right), Gilded Fanned Pages (left), Top Gleam & Quiet Inner Hairline */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 ad-cover-foil-glare opacity-75"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-3 z-20 ad-book-spine-edge"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-2.5 left-0 w-[4px] z-20 ad-welcome-page-edges opacity-85"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-[2px] z-20 ad-contrast-modal-gleam-silk"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[8px] z-20 ad-ornate-card-ring"
                />

                {/* Inner Editorial Stack */}
                <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-between gap-2.5 sm:gap-3 ps-5 pe-4.5 pt-4 pb-3.5 sm:ps-6 sm:pe-5.5 sm:pt-5 sm:pb-4">
                  {/* Top Signature Magazine Masthead (clean space above artwork) */}
                  <header className="shrink-0 flex flex-col items-center gap-1">
                    <div className="w-full flex items-center justify-between gap-2 text-[11.5px] font-extrabold tracking-wide ad-contrast-ink-warm opacity-90 tabular-nums-ar px-0.5">
                      <span>
                        إصدار خاص · {toArabicDigits(issues.length || 12)} عدداً
                      </span>
                      <span dir="ltr" className="font-display-en tracking-[0.18em] text-[10.5px]">
                        EDITION
                      </span>
                    </div>

                    <div className="w-full flex items-center justify-center gap-2.5 pt-0.5">
                      <span
                        aria-hidden="true"
                        className="h-px flex-1 bg-gradient-to-l from-[#D29684]/80 to-transparent"
                      />
                      <h1 className="font-display-ar text-[clamp(1.7rem,6.8vw,2.2rem)] font-extrabold ad-contrast-ink-primary leading-[1.08] tracking-[0.02em] [text-wrap:balance]">
                        ليالي الورد
                      </h1>
                      <span
                        aria-hidden="true"
                        className="h-px flex-1 bg-gradient-to-r from-[#D29684]/80 to-transparent"
                      />
                    </div>
                  </header>

                  {/* Unobstructed Sculpted Arched Portrait Artwork */}
                  <div className="relative shrink-0 pb-2.5">
                    <div className="ad-welcome-arch-frame relative w-full h-[clamp(188px,32dvh,258px)] p-1.5 sm:p-2 rounded-[52px_52px_16px_16px] flex flex-col">
                      <div className="relative flex-1 min-h-0 w-full overflow-hidden rounded-[45px_45px_11px_11px] bg-[#FCEEF3]">
                        <ArtworkFrame
                          src={WELCOME_COVER_ARTWORK_SRC}
                          alt="غلاف مجلة ليالي الورد"
                          accentHex={mode.accentHex}
                          motif={mode.motif}
                          loading="eager"
                          decoding="async"
                          fetchPriority="high"
                          className={`w-full h-full object-cover object-[50%_58%] ${
                            motionEnabled ? 'ad-anim-kenburns' : ''
                          }`}
                        />
                      </div>

                      {/* Petite Embossed Rose-Gold Diamond Crest at Arch Base */}
                      <span
                        aria-hidden="true"
                        className="ad-welcome-crest absolute -bottom-2.5 left-1/2 -translate-x-1/2 z-20 w-7 h-7 rounded-full flex items-center justify-center ad-contrast-ink-warm"
                      >
                        <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="currentColor">
                          <path d="M8 1.4L9.7 6.3L14.6 8L9.7 9.7L8 14.6L6.3 9.7L1.4 8L6.3 6.3L8 1.4Z" />
                        </svg>
                      </span>
                    </div>
                  </div>

                  {/* Poetic Greeting & Luminous Primary Entry Action */}
                  <div className="shrink-0 flex flex-col items-center gap-1.5 px-1">
                    <p className="font-display-ar text-[clamp(0.98rem,3.9vw,1.14rem)] font-extrabold ad-contrast-ink-warm leading-snug [text-wrap:balance]">
                      {isHusbandRole
                        ? 'مرحباً بك في مجلة ليالي الورد'
                        : 'مرحباً بكِ في مجلتكِ أيتها الملكة'}
                    </p>

                    <p className="text-[11.5px] sm:text-[12.5px] font-medium ad-contrast-ink-secondary leading-[1.6] max-w-[31ch] line-clamp-2 [text-wrap:pretty]">
                      {isHusbandRole
                        ? 'إصدارٌ كُتب بقلب زوجتك ليكون دليلك الهادئ نحو رقتها، مفاتيح شغفها، وطمأنينة قربكما معاً.'
                        : 'مساحةٌ صُمّمت لتحتفي بأنوثتكِ وثقتكِ… استمعي لنبضكِ بهدوء، وتدلّلي بإيقاعكِ الخاص دون عجلة.'}
                    </p>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTapFeedback?.();
                        dismissWelcomeSplash();
                      }}
                      style={{
                        backgroundImage: 'linear-gradient(135deg, #D6286C 0%, #7C123F 100%)',
                      }}
                      className={`mt-1.5 w-full max-w-[232px] min-h-[44px] px-5 rounded-[15px_5px_15px_5px] text-white text-[12px] font-extrabold inline-flex items-center justify-center gap-1.5 shadow-[0_12px_26px_-12px_rgba(148,22,74,0.52)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer ${
                        motionEnabled ? 'ad-shimmer-btn' : ''
                      }`}
                    >
                      <span>دخول المجلة</span>
                      <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Whisper-Thin Auto-Dismiss Progress Hairline */}
                <div
                  aria-hidden="true"
                  className="h-[2px] w-full bg-[#D8A5B0]/25 overflow-hidden shrink-0"
                >
                  <div
                    className={`h-full w-full bg-gradient-to-l from-[#D6286C] via-[#D69A86] to-[#E8B4C6] ${
                      motionEnabled && !isClosingSplash ? 'ad-cover-timer-bar' : ''
                    }`}
                    style={
                      { '--cover-dur': `${WELCOME_SPLASH_DURATION_MS}ms` } as React.CSSProperties
                    }
                  />
                </div>
              </article>
            </div>
          </div>
        ) : packError ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="font-display-ar text-base font-bold text-[#360D21]">
              تعذّر تحميل أعداد المجلة الآن
            </p>
            <p className="text-xs text-[#5E364A] max-w-xs leading-relaxed">
              تأكّد من ثبات الاتصال ثم أعد المحاولة لفتح الأعداد والمشاهد المصوّرة.
            </p>
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                setPackError(false);
                setPackRetryKey((k) => k + 1);
              }}
              className="min-h-[44px] px-5 ad-cut-tile bg-[#D6286C] text-white text-xs font-bold cursor-pointer shadow-sm"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : !pack ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2.5 text-center">
            <span className="w-8 h-8 rounded-full border-2 border-[#F1AFC8] border-t-[#D6286C] animate-spin" />
            <span className="text-xs font-bold ad-contrast-ink-secondary">
              جارٍ تحضير مسارات المجلة...
            </span>
          </div>
        ) : (
          <div className="relative flex-1 min-h-0 flex flex-col">
            {/* Subtle top fade scrim so scrolled shelf items glide cleanly beneath floating controls */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-11 z-20 ad-top-scrim"
            />
            {/* Compact floating back button at top-left; content scrolls underneath */}
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onBack();
              }}
              aria-label="العودة"
              className="absolute top-[max(0.55rem,calc(env(safe-area-inset-top)-0.35rem))] left-1.5 sm:left-2.5 z-30 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform group"
            >
              <span className="ad-cover-bookmark w-7 h-7 rounded-full border shadow-[0_4px_12px_rgba(148,22,74,0.16)] backdrop-blur-xs flex items-center justify-center transition-colors group-hover:border-[#D6286C]">
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
            <div
              ref={scrollContainerRef}
              className="flex-1 min-h-0 overflow-y-auto ad-no-scrollbar px-3.5 pt-[max(0.85rem,env(safe-area-inset-top))] pb-nav-dock"
            >
              <div className="max-w-md mx-auto flex flex-col gap-4">
              {/* Centered Luxury Couture Editorial Masthead (zero nav links, zero filter tabs) */}
              <header
                aria-label="ترويسة المجلة"
                className="px-10 pt-0.5 pb-1 flex flex-col items-center text-center gap-1"
              >
                <div className="inline-flex items-center justify-center gap-1.5 text-[11.5px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                  <RoseStarOrnament className="w-3 h-3 text-[#D6286C] shrink-0" />
                  <span>إصدار خاص</span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span>{toArabicDigits(issues.length)} عدداً</span>
                  {completedIssuesCount > 0 && (
                    <>
                      <span aria-hidden="true" className="opacity-45">
                        ·
                      </span>
                      <span>أُتمّت {toArabicDigits(completedIssuesCount)}</span>
                    </>
                  )}
                </div>

                <h1 className="font-display-ar text-[22px] font-extrabold ad-contrast-ink-primary leading-tight [text-wrap:balance]">
                  مجلة ليالي الورد
                </h1>

                <p className="text-[11.5px] font-medium ad-contrast-ink-secondary leading-snug max-w-[30ch] [text-wrap:balance]">
                  {isHusbandRole
                    ? 'دليلُكَ الهادئ نحو رقتها، رغباتها، ومفاتيح شغفها'
                    : 'قراءاتٌ ومشاهد مصوّرة بإيقاعٍ يجمع الرقّة والجرأة'}
                </p>

                <RoseDivider color="#D6286C" className="max-w-[188px] mt-1 opacity-65" />
              </header>

              <IssuesBoutiqueView
                topicEntries={topicEntries}
                resumeEntry={resumeEntry}
                totalDossiersCount={allDossiers.length}
                dossierCountsByCategory={dossierCountsByCategory}
                role={progress.role}
                selectedFilter={issueFilter}
                onChangeFilter={setIssueFilter}
                onOpenIssue={(id) => handleOpenIssue(id)}
                onOpenFantasy={handleOpenFantasy}
                onToggleFavoriteIssue={onToggleFavoriteIssue}
                onSwitchToDossiers={(cat) => handleOpenDossiersScreen(cat ?? 'all')}
                onSwitchToTonight={handleOpenTonightScreen}
                onSwitchToTransformation={(lab) => handleOpenTransformationScreen(lab)}
                onOpenLiveProtocol={() => setShowClosedDoorsHub(true)}
                onTapFeedback={onTapFeedback}
                motionEnabled={motionEnabled}
              />
              </div>
            </div>
          </div>
        )}

        <MagazineDossierModal
          mode={modalMode}
          dossier={activeDossier}
          role={progress.role}
          toneMode={toneMode}
          onChangeToneMode={handleToneModeChange}
          onClose={() => {
            setModalMode(null);
            setActiveDossierId(null);
          }}
          onDiscussInChat={onDiscussInChat}
          onTapFeedback={onTapFeedback}
        />

        <ClosedDoorsHubOverlay
          isOpen={showClosedDoorsHub}
          onClose={() => setShowClosedDoorsHub(false)}
          onOpenOriginalDoor={() => setShowLiveProtocol(true)}
          onOpenSanctuaryDoor={onOpenSanctuary}
          onOpenRoseJourneyDoor={onOpenRoseJourney}
          onOpenForbiddenDoorV4={onOpenForbiddenDoorV4}
          onTapFeedback={onTapFeedback}
        />

        <ForbiddenDoorOverlay
          isOpen={showLiveProtocol}
          onClose={() => setShowLiveProtocol(false)}
          onTapFeedback={onTapFeedback}
        />
      </section>
    );
  }

  return (
    <section
      data-theme-mode="silk"
      className={`flex-1 min-h-0 flex flex-col justify-between overflow-hidden ${
        motionEnabled ? 'ad-anim-screen-curtain' : ''
      }`}
      aria-label={
        showTransformationScreen && !activeIssue && !showFantasyChapter
          ? 'شاشة التحرّر والخيال'
          : showDossiersScreen && !activeIssue && !showFantasyChapter
            ? 'شاشة الملاحق الخاصة'
            : showTonightScreen && !activeIssue && !showFantasyChapter
              ? 'شاشة ليلة اليوم'
              : 'المجلة المصوّرة'
      }
    >
      {/* Reader & Dedicated Sub-Screen Host */}
      <div
        ref={scrollContainerRef}
        className={`flex-1 min-h-0 px-3.5 pt-[max(0.65rem,env(safe-area-inset-top))] flex flex-col pb-nav-dock ${
          isHorizontalDeckActive ? 'overflow-hidden' : 'overflow-y-auto ad-no-scrollbar gap-3'
        }`}
      >
        {packError ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
            <p className="font-display-ar text-base font-bold ad-contrast-ink-primary">
              تعذّر تحميل صفحات المجلة الآن
            </p>
            <p className="text-xs ad-contrast-ink-secondary max-w-xs leading-relaxed">
              أعد المحاولة لتحميل النص والصور التحريرية بأمان.
            </p>
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                setPackError(false);
                setPackRetryKey((k) => k + 1);
              }}
              className="min-h-[44px] px-5 ad-cut-tile bg-[#D6286C] text-white text-xs font-bold cursor-pointer shadow-sm"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : !pack ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-2.5 py-12 text-center">
            <span className="w-8 h-8 rounded-full border-2 border-[#F1AFC8] border-t-[#D6286C] animate-spin" />
            <span className="text-xs font-bold ad-contrast-ink-secondary">
              جارٍ تحضير صفحات المجلة...
            </span>
          </div>
        ) : showFantasyChapter ? (
          <FantasyChapterView
            chapters={fantasyChapters}
            issues={issues}
            onOpenIssue={handleOpenIssue}
            onCloseToShelf={handleCloseFantasyToShelf}
            initialSceneId={initialFantasySceneId}
            controlledSceneId={activeFantasySceneId}
            onControlledSceneChange={setActiveFantasySceneId}
            seenSceneIds={seenFantasySceneIds}
            favoriteSceneIds={favoriteFantasySceneIds}
            isHusbandRole={isHusbandRole}
            moodChoicesByIssue={magProgress.moodChoicesByIssue}
            onScrollTop={handleScrollTop}
            onToggleFavoriteScene={(sceneId) => {
              if (onToggleFavoriteFantasy) {
                onToggleFavoriteFantasy(sceneId);
                return;
              }
              const key = `fantasy-fav-${sceneId}`;
              const currentlyFav = favFantasySet.has(sceneId);
              onSelectMoodChoice(key, currentlyFav ? '0' : '1');
            }}
            onMarkSceneExplored={(sceneId) => {
              if (onMarkFantasySeen) {
                onMarkFantasySeen(sceneId);
                return;
              }
              onSelectMoodChoice(`fantasy-seen-${sceneId}`, '1');
            }}
            onDiscussInChat={onDiscussInChat}
            onTapFeedback={onTapFeedback}
            motionEnabled={motionEnabled}
          />
        ) : activeIssue ? (
          <EditorialIssueArticle
            issue={activeIssue}
            role={progress.role}
            initialPageId={focusPageId}
            onActivePageChange={handleActivePageChange}
            onCloseToShelf={handleCloseIssueToShelf}
            isFavorite={favoriteSet.has(activeIssue.id)}
            onToggleFavorite={() => onToggleFavoriteIssue(activeIssue.id)}
            nextIssue={nextIssue}
            onExploreRealms={onExploreRealms}
            moodChoicesByIssue={magProgress.moodChoicesByIssue}
            revealedScratchIds={magProgress.revealedScratchIds ?? []}
            onRevealScratch={onRevealScratch}
            onSelectMoodChoice={onSelectMoodChoice}
            onDiscussInChat={onDiscussInChat}
            allIssues={issues}
            fantasyChapters={fantasyChapters}
            onOpenIssue={handleOpenIssue}
            onOpenFantasyScene={handleOpenFantasy}
            onTapFeedback={onTapFeedback}
            motionEnabled={motionEnabled}
          />
        ) : showTransformationScreen ? (
          <div className="flex flex-col gap-3">
            <div className="-my-1 flex items-center justify-between gap-2 text-right">
              <button
                type="button"
                onClick={handleCloseTransformationToShelf}
                aria-label="العودة لرف الأعداد"
                className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
              >
                <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary group-hover:text-[#D6286C] text-[11px] font-bold inline-flex items-center gap-1">
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>الأعداد</span>
                </span>
              </button>

              <span className="text-[11px] font-bold ad-contrast-ink-warm tabular-nums-ar shrink-0">
                ٧ مختبرات تحوّلية حيّة
              </span>
            </div>

            <MagazineTransformationStudio
              role={progress.role}
              initialLab={initialTransformationLab}
              onOpenIssue={(id) => handleOpenIssue(id)}
              onOpenDossier={openDossier}
              onOpenFantasy={handleOpenFantasy}
              onDiscussInChat={onDiscussInChat}
              onTapFeedback={onTapFeedback}
              motionEnabled={motionEnabled}
            />
          </div>
        ) : showDossiersScreen ? (
          <div className="flex flex-col gap-3">
            <div className="-my-1 flex items-center justify-between gap-2 text-right">
              <button
                type="button"
                onClick={handleCloseDossiersToShelf}
                aria-label="العودة لرف الأعداد"
                className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
              >
                <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary group-hover:text-[#D6286C] text-[11px] font-bold inline-flex items-center gap-1">
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>الأعداد</span>
                </span>
              </button>

              <span className="text-[11px] font-bold ad-contrast-ink-warm tabular-nums-ar shrink-0">
                ٤ أرفف متخصّصة
              </span>
            </div>

            <DossiersBoutiqueView
              dossiers={allDossiers}
              role={progress.role}
              toneMode={toneMode}
              onChangeToneMode={handleToneModeChange}
              dossierCategory={dossierCategory}
              onChangeCategory={setDossierCategory}
              onOpenDossier={openDossier}
              onOpenGlossary={() => {
                setActiveDossierId(null);
                setModalMode('glossary');
              }}
              onTapFeedback={onTapFeedback}
            />
          </div>
        ) : showTonightScreen ? (
          <div className="flex flex-col gap-3">
            <div className="-my-1 flex items-center justify-between gap-2 text-right">
              <button
                type="button"
                onClick={handleCloseTonightToShelf}
                aria-label="العودة لرف الأعداد"
                className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
              >
                <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary group-hover:text-[#D6286C] text-[11px] font-bold inline-flex items-center gap-1">
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>الأعداد</span>
                </span>
              </button>

              <span className="text-[11px] font-bold ad-contrast-ink-warm tabular-nums-ar shrink-0">
                صالون ليلة اليوم
              </span>
            </div>

            <TonightSalonView
              issues={issues}
              dossiers={allDossiers}
              favoriteSet={favoriteSet}
              role={progress.role}
              nightHeatId={nightHeatId}
              onChangeNightHeat={setNightHeatId}
              selectedAngleId={selectedAngleId}
              onChangeAngle={setSelectedAngleId}
              onOpenIssue={(id) => handleOpenIssue(id)}
              onOpenDossier={openDossier}
              onOpenFantasy={handleOpenFantasy}
              onOpenSeries={() => {
                setActiveDossierId(null);
                setModalMode('series');
              }}
              onOpenVault={() => {
                setActiveDossierId(null);
                setModalMode('vault');
              }}
              onOpenGlossary={() => {
                setActiveDossierId(null);
                setModalMode('glossary');
              }}
              onSwitchToTransformation={(lab) => handleOpenTransformationScreen(lab)}
              onDiscussInChat={onDiscussInChat}
              onTapFeedback={onTapFeedback}
            />
          </div>
        ) : null}
      </div>

      <MagazineDossierModal
        mode={modalMode}
        dossier={activeDossier}
        role={progress.role}
        toneMode={toneMode}
        onChangeToneMode={handleToneModeChange}
        onClose={() => {
          setModalMode(null);
          setActiveDossierId(null);
        }}
        onDiscussInChat={onDiscussInChat}
        onTapFeedback={onTapFeedback}
      />

      <ClosedDoorsHubOverlay
        isOpen={showClosedDoorsHub}
        onClose={() => setShowClosedDoorsHub(false)}
        onOpenOriginalDoor={() => setShowLiveProtocol(true)}
        onOpenSanctuaryDoor={onOpenSanctuary}
        onOpenRoseJourneyDoor={onOpenRoseJourney}
        onOpenForbiddenDoorV4={onOpenForbiddenDoorV4}
        onTapFeedback={onTapFeedback}
      />

      <ForbiddenDoorOverlay
        isOpen={showLiveProtocol}
        onClose={() => setShowLiveProtocol(false)}
        onTapFeedback={onTapFeedback}
      />
    </section>
  );
}
