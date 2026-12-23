import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Contrast,
  Copy,
  Flame,
  Heart,
  LayoutGrid,
  MessageCircleHeart,
  Moon,
  Quote,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Stamp,
  Sun,
} from 'lucide-react';
import {
  EditorialIssueIndex,
  buildPageIndexMeta,
  type IssueIndexEntry,
} from './EditorialIssueIndex';
import type { FantasyChapter, FantasyScene } from '../../data/magazineFantasies';
import type {
  MagazineBranchingStoryPageData,
  MagazineCovenantContractPageData,
  MagazineCoverPageData,
  MagazineCurtainSliderPageData,
  MagazineHotspotMapPageData,
  MagazineIssue,
  MagazinePageData,
  MagazinePageKind,
  MagazineScratchCardsPageData,
  MagazineSensoryPanelsPageData,
  MagazineStoryChoice,
  MagazineStoryNode,
  MagazineWaxSealPageData,
  MagazineXRayLensPageData,
} from '../../data/magazineIssues';
import {
  getDiscoveryForIssue,
  getDiscoveryOptionalityCue,
  getTrackForTopicId,
} from '../../data/magazineTracks';
import type { ChatDiscussInput, DeviceRole } from '../../data/types';
import { toArabicDigits } from '../../game/engine';
import {
  loadMagazinePageUiState,
  saveMagazinePageUiState,
} from '../../utils/sessionDrafts';
import { ArtworkFrame } from '../ArtworkFrame';
import {
  AtelierSilkSpandrel,
  CenterRoseScatterOverlay,
  RoseDivider,
  WaxSealCrest,
} from '../RoseFiligree';
import {
  EditorialCardKicker,
  EditorialPrivacyLine,
  EditorialReflectionCheckCard,
  EditorialScenePlate,
  RichEditorialText,
} from './MagazinePageWidgets';
import {
  getEditorialLensLabel,
  getIssueAngleLabels,
  getPrivacyNote,
  getReflectionCheckForIssue,
} from '../../data/magazineEditorialMeta';
import {
  HUSBAND_ISSUE_BRIEFINGS,
  ISSUE_WHISPER_TIERS,
  WHISPER_TIER_LABELS,
  type WhisperTierId,
} from '../../data/magazineEnrichments';
import {
  AmbientHaloButton,
  BreathingCoachButton,
  BreathingCoachDrawer,
  useBreathingCoach,
} from './ReaderErgonomicsBar';

const PAGE_READING_ARC_ORDER: Record<MagazinePageKind, number> = {
  cover: 0,
  'xray-lens': 1,
  'curtain-slider': 2,
  'hotspot-map': 3,
  'sensory-panels': 4,
  'wax-seal': 5,
  'branching-story': 6,
  'scratch-cards': 7,
  'covenant-contract': 8,
};

function buildBranchingStoryArc(
  page: MagazineBranchingStoryPageData,
  selectedChoicesByNode: Record<string, string>
): MagazineStoryNode[] {
  const trail: MagazineStoryNode[] = [];
  const visited = new Set<string>();
  let currentId: string | undefined = page.startNodeId;

  while (currentId && !visited.has(currentId) && trail.length < 10) {
    const node: MagazineStoryNode | undefined = page.nodes[currentId];
    if (!node) break;
    visited.add(currentId);
    trail.push(node);
    if (node.ending || !node.choices || node.choices.length === 0) break;
    const chosenId: string | undefined = selectedChoicesByNode[node.id];
    const pickedChoice: MagazineStoryChoice | undefined =
      (chosenId ? node.choices.find((c) => c.id === chosenId) : undefined) ??
      node.choices[0];
    currentId = pickedChoice?.nextNodeId;
  }

  return trail;
}

function EditorialCoverLead({
  issue,
  page,
  chapterCount = 0,
  onOpenIndex,
}: {
  issue: MagazineIssue;
  page: MagazineCoverPageData;
  chapterCount?: number;
  onOpenIndex?: () => void;
}) {
  return (
    <header
      data-mag-page-id={page.id}
      className="relative h-full min-h-0 overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet ad-cover-royal-surface border ps-4.5 pe-3.5 py-3 sm:ps-6 sm:pe-5 sm:py-4.5 flex flex-col justify-between gap-2 sm:gap-3 text-right"
    >
      {/* Subtle Specular Foil Glare, Bound Spine (right), Gilded Fanned Paper Edge (left), Top Gleam & Quiet Inner Hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 ad-cover-foil-glare opacity-55"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2.5 sm:w-3 z-20 ad-book-spine-edge"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-2 left-0 w-[3.5px] z-20 ad-welcome-page-edges opacity-85"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] z-20 ad-contrast-modal-gleam-silk"
      />

      {/* Quiet Top Couture Masthead Bar + Subtle Signature Hairline */}
      <div className="relative z-10 shrink-0 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0 flex items-center gap-1.5 text-[11.5px] font-bold ad-contrast-ink-warm tabular-nums-ar truncate">
            <span className="font-extrabold shrink-0">{issue.numberArabic}</span>
            <span aria-hidden="true" className="opacity-35 shrink-0">·</span>
            <span className="truncate opacity-90">{issue.themeTag}</span>
            {chapterCount > 0 && (
              <>
                <span aria-hidden="true" className="opacity-35 shrink-0">·</span>
                <span className="ad-contrast-ink-secondary shrink-0">
                  {toArabicDigits(chapterCount)} فصول
                </span>
              </>
            )}
            <span aria-hidden="true" className="opacity-35 shrink-0">·</span>
            <span className="ad-contrast-ink-secondary shrink-0">
              {toArabicDigits(page.readingMinutes)} د
            </span>
          </div>

          <span
            dir="ltr"
            className="font-display-en text-[17px] sm:text-[19px] leading-none font-bold tracking-[0.12em] ad-contrast-ink-warm opacity-90 shrink-0"
          >
            {issue.romanNumeral}
          </span>
        </div>

        <div className="flex items-center justify-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-l from-[#D29684]/75 to-transparent"
          />
          <span className="font-display-ar text-[11px] font-extrabold tracking-[0.12em] ad-contrast-ink-warm opacity-85 leading-none">
            ليالي الورد
          </span>
          <span
            aria-hidden="true"
            className="h-px flex-1 bg-gradient-to-r from-[#D29684]/75 to-transparent"
          />
        </div>
      </div>

      {/* Clean Unobstructed Single-Framed Artwork Plate */}
      <div className="relative z-10 flex-1 min-h-[148px] w-full overflow-hidden rounded-[20px_6px_20px_6px] border border-[#EFCBD7]/85 bg-[#FCEEF3]">
        <ArtworkFrame
          src={issue.coverSrc}
          alt={issue.title}
          accentHex={issue.accentHex}
          motif={issue.motif}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#240615]/18 via-transparent to-transparent z-10"
        />
      </div>

      {/* Monumental Centered Editorial Title Block */}
      <div className="relative z-10 shrink-0 flex flex-col items-center text-center gap-1.5 px-1.5 pt-0.5">
        <span className="text-[11px] font-extrabold ad-contrast-ink-warm opacity-95 tracking-wide">
          {issue.title}
        </span>

        <h1 className="font-display-ar text-[clamp(1.26rem,4.7vw,1.72rem)] font-extrabold ad-contrast-ink-primary leading-[1.24] max-w-[20ch] [text-wrap:balance]">
          {page.headline}
        </h1>

        <p className="font-display-ar text-[clamp(0.79rem,2.9vw,0.9rem)] font-semibold ad-contrast-ink-secondary leading-[1.58] max-w-[35ch] [text-wrap:pretty]">
          {page.subline}
        </p>

        <span
          aria-hidden="true"
          className="mt-0.5 h-px w-14 bg-gradient-to-l from-transparent via-[#D69A86]/75 to-transparent"
        />
      </div>

      {/* Single Authoritative Centered Primary Entry Action */}
      {onOpenIndex && chapterCount > 0 && (
        <div
          data-no-deck-swipe="true"
          className="relative z-10 shrink-0 flex items-center justify-center pt-0.5"
        >
          <button
            type="button"
            onClick={onOpenIndex}
            style={{
              backgroundImage: `linear-gradient(135deg, ${issue.accentHex} 0%, #7C123F 100%)`,
              boxShadow:
                '0 12px 28px -12px rgba(148, 22, 74, 0.54), inset 0 1px 0 rgba(255, 255, 255, 0.28)',
            }}
            className="w-full max-w-[248px] min-h-[46px] sm:min-h-[48px] px-5 ad-cut-tile text-white text-[12.5px] sm:text-[13px] font-extrabold inline-flex items-center justify-center gap-2 hover:brightness-105 active:scale-[0.985] transition-all cursor-pointer"
          >
            <span>دخول العدد</span>
            <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      )}
    </header>
  );
}

function stripOuterGuillemets(text: string): string {
  return text
    .trim()
    .replace(/^[«»"“”'‘’]+/, '')
    .replace(/[«»"“”'‘’]+$/, '')
    .trim();
}

function RoyalRosetteCrest({
  accentHex,
  progressRatio,
  motionEnabled,
}: {
  accentHex: string;
  progressRatio: number;
  motionEnabled: boolean;
}) {
  const isComplete = progressRatio >= 1;
  return (
    <div
      aria-hidden="true"
      className="relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center"
    >
      <span
        className={`pointer-events-none absolute -inset-1.5 rounded-full blur-md transition-opacity duration-500 ${
          motionEnabled && isComplete ? 'ad-anim-halo' : ''
        }`}
        style={{
          background: `radial-gradient(circle, ${accentHex} 0%, transparent 72%)`,
          opacity: 0.12 + progressRatio * 0.28,
        }}
      />
      <svg viewBox="0 0 64 64" className="relative z-10 w-full h-full overflow-visible">
        <defs>
          <radialGradient id="xray-rosette-gem" cx="38%" cy="34%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#F8BCD2" />
            <stop offset="100%" stopColor={accentHex} />
          </radialGradient>
        </defs>

        {/* Outer double engraved rose-gold rings */}
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="none"
          stroke="#D69A86"
          strokeOpacity="0.62"
          strokeWidth="0.9"
        />
        <circle
          cx="32"
          cy="32"
          r="25.5"
          fill="none"
          stroke="#D69A86"
          strokeOpacity="0.32"
          strokeWidth="0.7"
        />

        {/* Rotating filigree dashed orbit */}
        <circle
          cx="32"
          cy="32"
          r="22.5"
          fill="none"
          stroke={accentHex}
          strokeOpacity={isComplete ? 0.85 : 0.38}
          strokeWidth="1.15"
          strokeDasharray="2.2 3.4"
          className={motionEnabled ? 'ad-seal-orbit' : ''}
        />

        {/* Live progress arc */}
        <circle
          cx="32"
          cy="32"
          r="25.5"
          fill="none"
          stroke={accentHex}
          strokeWidth="2"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={Math.round((1 - progressRatio) * 100)}
          transform="rotate(-90 32 32)"
          className={motionEnabled ? 'transition-[stroke-dashoffset] duration-500 ease-out' : ''}
        />

        {/* 4 cardinal rose-gold diamond studs */}
        <polygon points="32,0.5 34.2,3.2 32,5.9 29.8,3.2" fill="#D69A86" />
        <polygon points="32,58.1 34.2,60.8 32,63.5 29.8,60.8" fill="#D69A86" />
        <polygon points="0.5,32 3.2,29.8 5.9,32 3.2,34.2" fill="#D69A86" />
        <polygon points="58.1,32 60.8,29.8 63.5,32 60.8,34.2" fill="#D69A86" />

        {/* 4 diagonal pearl micro-dots */}
        <circle cx="12.2" cy="12.2" r="1.15" fill="#D69A86" fillOpacity="0.8" />
        <circle cx="51.8" cy="12.2" r="1.15" fill="#D69A86" fillOpacity="0.8" />
        <circle cx="12.2" cy="51.8" r="1.15" fill="#D69A86" fillOpacity="0.8" />
        <circle cx="51.8" cy="51.8" r="1.15" fill="#D69A86" fillOpacity="0.8" />

        {/* 8-Point Andalusian Royal Star (two overlapping rotated squares) */}
        <rect
          x="21.5"
          y="21.5"
          width="21"
          height="21"
          rx="1.5"
          fill="#FFFDFD"
          fillOpacity="0.92"
          stroke="#D69A86"
          strokeWidth="1.1"
        />
        <rect
          x="21.5"
          y="21.5"
          width="21"
          height="21"
          rx="1.5"
          transform="rotate(45 32 32)"
          fill="#FFF7FA"
          fillOpacity="0.9"
          stroke={accentHex}
          strokeOpacity="0.78"
          strokeWidth="1.15"
        />

        {/* Faceted Central Rose-Diamond Gem */}
        <polygon
          points="32,22.8 41.2,32 32,41.2 22.8,32"
          fill="url(#xray-rosette-gem)"
          stroke={accentHex}
          strokeWidth="0.95"
        />
        {/* Crisp 4-point pearl star glint */}
        <path
          d="M32 26.8 L33.2 30.8 L37.2 32 L33.2 33.2 L32 37.2 L30.8 33.2 L26.8 32 L30.8 30.8 Z"
          fill="#FFFFFF"
        />
      </svg>
    </div>
  );
}

function EditorialXRayEssay({
  page,
  accentHex,
  role,
  motionEnabled = true,
  onTapFeedback,
}: {
  page: MagazineXRayLensPageData;
  accentHex: string;
  role?: DeviceRole;
  motionEnabled?: boolean;
  onTapFeedback?: () => void;
}) {
  const isHusbandRole = role === 'husband';
  const totalCount = page.points.length;

  // Always start with zero checkmarks; a checkmark only appears after the user actually opens an item.
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    setRevealedIds([]);
    setExpandedId(null);
  }, [page.id, role]);

  const revealedSet = useMemo(() => new Set(revealedIds), [revealedIds]);
  const revealedCount = page.points.filter((p) => revealedSet.has(p.id)).length;
  const allRevealed = totalCount > 0 && revealedCount === totalCount;
  const progressRatio = totalCount > 0 ? revealedCount / totalCount : 0;

  const togglePoint = (id: string, forceOpen = false) => {
    onTapFeedback?.();
    setExpandedId((prev) => (!forceOpen && prev === id ? null : id));
    setRevealedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const formatFolio = (idx: number) =>
    idx + 1 < 10 ? `٠${toArabicDigits(idx + 1)}` : toArabicDigits(idx + 1);

  const revealHint = isHusbandRole ? 'اكشف' : 'اكشفي';
  const readAgainHint = isHusbandRole ? 'اقرأ' : 'اقرئي';

  return (
    <section
      data-mag-page-id={page.id}
      className="relative overflow-hidden ad-cut-card ad-mag-card-sheet ad-atelier-mat border ps-5 pe-4 py-5 sm:ps-7 sm:pe-6 sm:py-6 flex flex-col gap-4 text-right"
    >
      {/* Bound Magazine Spine (clean single outer border — no redundant double inner frames) */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2.5 sm:w-3 z-10 ad-book-spine-edge"
      />

      <EditorialCardKicker
        tag={page.sectionTag}
        lensLabel={getEditorialLensLabel(page.kind, page.id)}
        accentHex={accentHex}
      />

      {/* Header with Royal Rosette Progress Crest */}
      <header className="relative z-10 flex items-center gap-3.5">
        <RoyalRosetteCrest
          accentHex={accentHex}
          progressRatio={progressRatio}
          motionEnabled={motionEnabled}
        />
        <div className="min-w-0 flex-1">
          <h2 className="font-display-ar text-[1.24rem] sm:text-[1.44rem] font-extrabold ad-contrast-ink-primary leading-[1.3] [text-wrap:balance]">
            {page.title}
          </h2>
          {page.instruction && (
            <p className="text-[11.5px] sm:text-[12.5px] font-medium ad-contrast-ink-secondary mt-0.5 leading-relaxed">
              {page.instruction}
            </p>
          )}
        </div>
      </header>

      {/* Delicate Ornamental Hairline Divider */}
      <div className="relative z-10 flex items-center gap-2.5 opacity-80" aria-hidden="true">
        <span className="h-px flex-1 bg-gradient-to-l from-[#D69A86]/70 to-transparent" />
        <span className="w-1.5 h-1.5 rotate-45 bg-[#D69A86]" />
        <span className="w-2 h-2 rotate-45 border border-[#C2185B]/60" />
        <span className="w-1.5 h-1.5 rotate-45 bg-[#D69A86]" />
        <span className="h-px flex-1 bg-gradient-to-r from-[#D69A86]/70 to-transparent" />
      </div>

      {/* Inline Living Paper-Fold Myth -> Truth Cards (zero floating popups) */}
      <div
        data-no-deck-swipe="true"
        className={`relative z-10 flex flex-col gap-3 ${
          motionEnabled ? 'ad-xray-bloom' : ''
        }`}
      >
        {page.points.map((item, idx) => {
          const isDiscovered = revealedSet.has(item.id);
          const isExpanded = expandedId === item.id;
          const numLabel = formatFolio(idx);
          const cleanMythTitle = stripOuterGuillemets(item.mythTitle);

          return (
            <article
              key={item.id}
              className={`relative overflow-hidden ad-cut-tile border transition-colors ${
                isExpanded
                  ? 'ad-xray-spotlight-card border-[#D69A86]/75'
                  : isDiscovered
                    ? 'ad-xray-folio-row ad-xray-folio-row-done'
                    : 'ad-xray-folio-row'
              }`}
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                onClick={() => togglePoint(item.id)}
                className="group relative w-full min-h-[68px] px-4 py-3.5 flex items-center gap-3 text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2185B]"
              >
                {/* Double-Ring Folio Numeral Medallion */}
                <span
                  aria-hidden="true"
                  className="relative w-10 h-10 shrink-0 rounded-full p-[2px] border border-[#D69A86]/65 flex items-center justify-center"
                >
                  <span
                    style={
                      isDiscovered
                        ? {
                            backgroundColor: accentHex,
                            color: '#FFFFFF',
                          }
                        : undefined
                    }
                    className={`w-full h-full rounded-full flex items-center justify-center font-display-ar text-[13px] font-extrabold tabular-nums-ar transition-all duration-200 ${
                      isDiscovered
                        ? 'shadow-[0_3px_10px_rgba(194,24,91,0.28)]'
                        : 'bg-white/85 text-[#9E194D] border border-[#E89CB7]/60'
                    }`}
                  >
                    {isDiscovered ? (
                      <Check className="w-4 h-4" strokeWidth={2.75} />
                    ) : (
                      numLabel
                    )}
                  </span>
                </span>

                {/* Myth Kicker & Headline */}
                <div className="relative z-10 min-w-0 flex-1 flex flex-col gap-0.5">
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold ad-contrast-ink-warm">
                    <span>{page.outerMythLabel || 'ما يُشاع خطأً'}</span>
                    {isDiscovered && (
                      <>
                        <span aria-hidden="true" className="opacity-40">
                          ·
                        </span>
                        <span>تمّ الكشف</span>
                      </>
                    )}
                  </span>
                  <h3
                    className={`font-display-ar text-[15px] font-extrabold leading-[1.38] [text-wrap:balance] ${
                      isExpanded
                        ? 'ad-contrast-ink-secondary line-through decoration-[#C2185B]/40'
                        : 'ad-contrast-ink-primary'
                    }`}
                  >
                    {cleanMythTitle}
                  </h3>
                </div>

                {/* Clean Unboxed Expand / Collapse Cue */}
                <span
                  style={
                    !isDiscovered && !isExpanded
                      ? { color: accentHex }
                      : undefined
                  }
                  className={`relative z-10 shrink-0 inline-flex items-center gap-0.5 text-[11.5px] font-extrabold transition-colors ${
                    isExpanded
                      ? 'ad-contrast-ink-warm'
                      : isDiscovered
                        ? 'ad-contrast-ink-secondary'
                        : ''
                  }`}
                >
                  <span>
                    {isExpanded ? 'إخفاء' : isDiscovered ? readAgainHint : revealHint}
                  </span>
                  <ChevronLeft
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      isExpanded ? '-rotate-90' : ''
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </button>

              {isExpanded && (
                <div
                  className={`relative z-10 px-4 pb-4 pt-1 flex flex-col gap-2.5 text-right ${
                    motionEnabled ? 'ad-anim-content-swap' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 opacity-75" aria-hidden="true">
                    <span className="h-px flex-1 bg-gradient-to-l from-[#D69A86]/70 to-transparent" />
                    <span className="w-1.5 h-1.5 rotate-45 bg-[#D69A86]" />
                    <span className="h-px flex-1 bg-gradient-to-r from-[#D69A86]/70 to-transparent" />
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold ad-contrast-ink-warm">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{page.innerTruthLabel || 'الحقيقة تحت العدسة'}</span>
                  </div>

                  <h4 className="font-display-ar text-[1.06rem] font-extrabold ad-contrast-ink-primary leading-[1.35] [text-wrap:balance]">
                    {item.truthTitle}
                  </h4>

                  <RichEditorialText
                    text={item.truthText}
                    className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]"
                  />

                  {totalCount > 1 && (
                    <div className="pt-2 mt-0.5 border-t border-black/[0.07] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const prevIdx = (idx - 1 + totalCount) % totalCount;
                          togglePoint(page.points[prevIdx].id, true);
                        }}
                        className="min-h-[42px] px-2 -ms-1 inline-flex items-center gap-1 text-[11.5px] font-extrabold ad-contrast-ink-secondary hover:opacity-100 opacity-85 cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        <span>السابقة</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const nextIdx = (idx + 1) % totalCount;
                          togglePoint(page.points[nextIdx].id, true);
                        }}
                        style={{ color: accentHex }}
                        className="min-h-[42px] px-2 -me-1 inline-flex items-center gap-1 text-[11.5px] font-extrabold hover:brightness-90 cursor-pointer"
                      >
                        <span>
                          {idx < totalCount - 1 ? 'النقطة التالية' : 'العودة للأولى'}
                        </span>
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Ornate Diamond Discovery Progress Footer */}
      {totalCount > 0 && (
        <div className="relative z-10 pt-1 flex flex-col items-center gap-2 text-center">
          {allRevealed ? (
            <>
              <RoseDivider color={accentHex} className="w-36 opacity-75" />
              <p className="text-[11.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {isHusbandRole
                    ? 'اكتملت الرؤية — كشفت جميع البطاقات'
                    : 'اكتملت الرؤية — كشفتِ جميع البطاقات'}
                </span>
              </p>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-2" aria-hidden="true">
                {page.points.map((pt) => {
                  const done = revealedSet.has(pt.id);
                  return (
                    <span
                      key={pt.id}
                      style={
                        done
                          ? { backgroundColor: accentHex, borderColor: accentHex }
                          : undefined
                      }
                      className={`w-2 h-2 rotate-45 border transition-all duration-300 ${
                        done
                          ? 'scale-110 shadow-[0_0_8px_rgba(194,24,91,0.4)]'
                          : 'border-[#D69A86] bg-transparent opacity-75'
                      }`}
                    />
                  );
                })}
              </div>
              <p className="text-[11px] font-bold ad-contrast-ink-secondary tabular-nums-ar">
                {revealedCount === 0
                  ? isHusbandRole
                    ? 'اختر أي عنوان لكشف حقيقته هنا'
                    : 'اختاري أي عنوان لكشف حقيقته هنا'
                  : `مكشوف ${toArabicDigits(revealedCount)} من ${toArabicDigits(totalCount)}`}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function splitSensoryCues(note: string): string[] {
  return note
    .split(/[·•|،]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 3);
}

function EditorialContrastEssay({
  page,
  accentHex,
  role,
  motionEnabled = true,
  onTapFeedback,
}: {
  page: MagazineCurtainSliderPageData;
  accentHex: string;
  role?: DeviceRole;
  motionEnabled?: boolean;
  onTapFeedback?: () => void;
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  // splitX: physical % from left edge (0 = full Before/Cool right side, 50 = split, 100 = full After/Warm left side)
  const [splitX, setSplitX] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const [readSides, setReadSides] = useState<Array<'before' | 'after'>>([]);

  useEffect(() => {
    setSplitX(50);
    setIsDragging(false);
    setHasInteracted(false);
    setReadSides([]);
  }, [page.id]);

  const markSideRead = (side: 'before' | 'after') => {
    setReadSides((prev) => (prev.includes(side) ? prev : [...prev, side]));
  };

  const updateSplitFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(4, Math.min(96, raw));
    setSplitX(clamped);
    if (!hasInteracted) setHasInteracted(true);
    if (clamped < 32) markSideRead('before');
    else if (clamped > 68) markSideRead('after');
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.stopPropagation();
    updateSplitFromClientX(e.clientX);
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if capture already released
    }
    setIsDragging(false);
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setHasInteracted(true);
      setSplitX((prev) => Math.min(96, prev + 10));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setHasInteracted(true);
      setSplitX((prev) => Math.max(4, prev - 10));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHasInteracted(true);
      setSplitX(8);
      markSideRead('before');
    } else if (e.key === 'End') {
      e.preventDefault();
      setHasInteracted(true);
      setSplitX(92);
      markSideRead('after');
    }
  };

  const snapCurtain = (target: 'before' | 'split' | 'after') => {
    onTapFeedback?.();
    setIsDragging(false);
    setHasInteracted(true);
    if (target === 'before') {
      setSplitX(8);
      markSideRead('before');
    } else if (target === 'after') {
      setSplitX(92);
      markSideRead('after');
    } else {
      setSplitX(50);
    }
  };

  const beforeLabel = page.beforeSide.badge?.trim() || 'المشهد الأول';
  const afterLabel = page.afterSide.badge?.trim() || 'المشهد الثاني';
  const beforeCues = useMemo(
    () => splitSensoryCues(page.beforeSide.sensoryNote),
    [page.beforeSide.sensoryNote]
  );
  const afterCues = useMemo(
    () => splitSensoryCues(page.afterSide.sensoryNote),
    [page.afterSide.sensoryNote]
  );
  const readBefore = readSides.includes('before');
  const readAfter = readSides.includes('after');
  const isHusband = role === 'husband';
  const dragHint = isHusband ? 'اسحب الستارة' : 'اسحبي الستارة';
  const readShort = isHusband ? 'اقرأ هنا' : 'اقرئي هنا';
  const lensLabel = getEditorialLensLabel(page.kind, page.id);

  const focusMode: 'before' | 'split' | 'after' =
    splitX < 32 ? 'before' : splitX > 68 ? 'after' : 'split';

  const isAfterFocused = focusMode === 'after';
  const activeSideData = isAfterFocused ? page.afterSide : page.beforeSide;
  const activeCues = isAfterFocused ? afterCues : beforeCues;

  const smoothTransition = !isDragging && motionEnabled;

  return (
    <section
      data-mag-page-id={page.id}
      className="relative overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet ad-cover-royal-surface border ps-4 pe-3.5 py-3.5 sm:ps-5.5 sm:pe-5 sm:py-4.5 flex flex-col gap-3 text-right"
    >
      {/* Bound Magazine Spine */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2.5 sm:w-3 z-20 ad-book-spine-edge"
      />

      {/* Quiet Editorial Kicker (zero static pills) */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[11.5px] font-bold">
        <span className="inline-flex items-center gap-1.5 min-w-0 ad-contrast-ink-warm">
          <span className="font-extrabold truncate">{page.sectionTag}</span>
          {lensLabel && (
            <>
              <span aria-hidden="true" className="opacity-35">·</span>
              <span className="ad-contrast-ink-secondary opacity-85 truncate">{lensLabel}</span>
            </>
          )}
        </span>
        {focusMode !== 'split' ? (
          <button
            type="button"
            onClick={() => snapCurtain('split')}
            className="min-h-[44px] -my-2 px-1 text-[11.5px] font-extrabold ad-contrast-ink-warm hover:opacity-100 opacity-90 underline decoration-current/35 underline-offset-4 shrink-0 cursor-pointer transition-opacity"
          >
            عرض المقارنة
          </button>
        ) : (
          <span className="text-[11px] font-bold ad-contrast-ink-secondary opacity-85 shrink-0 tabular-nums-ar">
            {readSides.length === 2
              ? 'مكتمل ✓'
              : readSides.length > 0
                ? `قُرئ ${toArabicDigits(readSides.length)} / ٢`
                : hasInteracted
                  ? 'قبل · بعد'
                  : dragHint}
          </span>
        )}
      </div>

      {/* Centered Editorial Title & Concise Subtitle */}
      <header className="relative z-10 text-center flex flex-col items-center gap-0.5 px-1">
        <h2 className="font-display-ar text-[clamp(1.12rem,4vw,1.46rem)] font-extrabold ad-contrast-ink-primary leading-[1.26] max-w-[24ch] [text-wrap:balance]">
          {page.title}
        </h2>
        {page.instruction && (
          <p className="text-[11px] sm:text-[11.5px] font-medium ad-contrast-ink-secondary max-w-[40ch] leading-[1.55] [text-wrap:pretty]">
            {page.instruction}
          </p>
        )}
      </header>

      {/* Interactive Luminous Silk-Veil Curtain Stage */}
      <div data-no-deck-swipe="true" className="relative z-10 flex flex-col gap-2">
        <div
          ref={stageRef}
          role="slider"
          tabIndex={0}
          aria-label={`ستارة المقارنة بين ${beforeLabel} و${afterLabel}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(splitX)}
          aria-valuetext={
            focusMode === 'before'
              ? beforeLabel
              : focusMode === 'after'
                ? afterLabel
                : 'مقارنة متوازنة بين المشهدين'
          }
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          onKeyDown={handleStageKeyDown}
          className={`relative w-full overflow-hidden ad-curtain-stage rounded-[18px_6px_18px_6px] cursor-ew-resize focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E194D]/55 ${
            page.visualPlateSrc
              ? 'h-[clamp(124px,22dvh,176px)]'
              : 'h-[clamp(80px,13dvh,106px)]'
          }`}
        >
          {/* Base Layer: Cool Desaturated Pearl-Mist (BEFORE — visible on Right half) */}
          <div className="absolute inset-0 ad-contrast-mist border-0">
            {page.visualPlateSrc ? (
              <>
                <ArtworkFrame
                  src={page.visualPlateSrc}
                  alt={page.visualPlateCaption ?? page.title}
                  accentHex={accentHex}
                  variant="full"
                  loading="lazy"
                  className="w-full h-full object-cover object-center ad-curtain-mist-img pointer-events-none"
                />
                <div className="absolute inset-0 ad-curtain-mist-veil pointer-events-none" />
              </>
            ) : (
              <div className="absolute inset-0 flex items-center justify-start ps-6 sm:ps-8 pointer-events-none">
                <Moon className="w-6 h-6 ad-contrast-ink-cool opacity-55" aria-hidden="true" />
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-8 ad-curtain-top-scrim-mist"
            />
            <span
              style={{ opacity: splitX > 84 ? 0 : 1 }}
              className="pointer-events-none absolute top-1.5 right-2.5 text-[11px] font-extrabold ad-contrast-ink-cool-title tracking-wide transition-opacity duration-200 inline-flex items-center gap-1"
            >
              <Moon className="w-3 h-3 shrink-0 opacity-80" aria-hidden="true" />
              <span>قبل</span>
            </span>
          </div>

          {/* Clipped Overlay Layer: Warm Sunlit Rose-Champagne Silk (AFTER — revealed from Left) */}
          <div
            style={{ clipPath: `inset(0 ${100 - splitX}% 0 0)` }}
            className={`absolute inset-0 ad-contrast-silk border-0 ${
              smoothTransition ? 'transition-[clip-path] duration-300 ease-out' : ''
            }`}
          >
            {page.visualPlateSrc ? (
              <>
                <ArtworkFrame
                  src={page.visualPlateSrc}
                  alt=""
                  accentHex={accentHex}
                  variant="full"
                  loading="lazy"
                  className="w-full h-full object-cover object-center ad-curtain-silk-img pointer-events-none"
                />
                <div className="absolute inset-0 ad-curtain-silk-veil pointer-events-none" />
              </>
            ) : (
              <div className="absolute inset-0 flex items-center justify-end pe-6 sm:pe-8 pointer-events-none">
                <Sun
                  className="w-6 h-6 opacity-75"
                  style={{ color: accentHex }}
                  aria-hidden="true"
                />
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-8 ad-curtain-top-scrim-silk"
            />
            <span
              style={{ opacity: splitX < 16 ? 0 : 1 }}
              className="pointer-events-none absolute top-1.5 left-2.5 text-[11px] font-extrabold ad-contrast-ink-warm tracking-wide transition-opacity duration-200 inline-flex items-center gap-1"
            >
              <span>بعد</span>
              <Sun className="w-3 h-3 shrink-0 opacity-90" aria-hidden="true" />
            </span>
          </div>

          {/* Luminous Silk Seam + Tactile Jewel Medallion Handle */}
          <div
            aria-hidden="true"
            style={{ left: `${splitX}%` }}
            className={`pointer-events-none absolute inset-y-0 z-10 -translate-x-1/2 flex items-center justify-center ${
              smoothTransition ? 'transition-[left] duration-300 ease-out' : ''
            }`}
          >
            <span className="w-[2px] h-full ad-curtain-seam" />
            <span
              className={`absolute w-8 h-8 sm:w-9 sm:h-9 rounded-full ad-curtain-handle inline-flex items-center justify-center ${
                isDragging
                  ? 'ad-curtain-handle-active'
                  : !hasInteracted && motionEnabled
                    ? 'ad-curtain-handle-idle'
                    : ''
              }`}
            >
              <ChevronRight className="w-3.5 h-3.5 -ms-0.5 stroke-[2.4]" />
              <ChevronLeft className="w-3.5 h-3.5 -me-0.5 stroke-[2.4]" />
            </span>
          </div>
        </div>

        {/* Spacious 2-Column Editorial Switcher */}
        <div
          role="tablist"
          aria-label="التركيز على أحد المشهدين"
          className="grid grid-cols-2 items-center gap-1 p-1 rounded-[12px_4px_12px_4px] ad-contrast-seg-track"
        >
          <button
            type="button"
            role="tab"
            aria-selected={focusMode === 'before'}
            onClick={() => snapCurtain(focusMode === 'before' ? 'split' : 'before')}
            className={`min-h-[42px] px-2.5 rounded-[9px_3px_9px_3px] text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 min-w-0 cursor-pointer transition-all ${
              focusMode === 'before'
                ? 'bg-[#5A4D6B] text-white shadow-sm'
                : 'ad-contrast-ink-cool hover:opacity-100 opacity-90'
            }`}
          >
            {readBefore ? (
              <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.7]" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{beforeLabel}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={focusMode === 'after'}
            onClick={() => snapCurtain(focusMode === 'after' ? 'split' : 'after')}
            style={focusMode === 'after' ? { backgroundColor: accentHex } : undefined}
            className={`min-h-[42px] px-2.5 rounded-[9px_3px_9px_3px] text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 min-w-0 cursor-pointer transition-all ${
              focusMode === 'after'
                ? 'text-white shadow-sm'
                : 'ad-contrast-ink-warm hover:opacity-100 opacity-95'
            }`}
          >
            {readAfter ? (
              <Check className="w-3.5 h-3.5 shrink-0 stroke-[2.7]" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="truncate">{afterLabel}</span>
          </button>
        </div>
      </div>

      {/* Synced Live Comparison Surface (Inline Split Overview OR Full Living Editorial Story on Page) */}
      <div data-no-deck-swipe="true" className="relative z-10">
        {focusMode === 'split' ? (
          <div className="grid grid-cols-2 rounded-[18px_6px_18px_6px] overflow-hidden border border-[#D8BBC6]/60 shadow-[0_10px_24px_-18px_rgba(92,22,56,0.22)]">
            {/* Right Column: Cool Pearl-Mist (BEFORE) */}
            <button
              type="button"
              onClick={() => snapCurtain('before')}
              className="group ad-contrast-mist border-0 border-e border-[#BFAFC8]/55 px-3 py-3 sm:px-4 sm:py-3.5 text-right flex flex-col justify-between gap-2.5 cursor-pointer hover:brightness-[0.985] active:brightness-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5A4D6B]/55 transition-all"
            >
              <div className="flex flex-col gap-2">
                <h3 className="font-display-ar text-[13px] sm:text-[14px] font-extrabold ad-contrast-ink-cool-title leading-[1.38] [text-wrap:balance]">
                  {page.beforeSide.sceneTitle}
                </h3>
                {beforeCues.length > 0 && (
                  <ul className="flex flex-col gap-1 text-[10.5px] font-medium ad-contrast-ink-cool leading-[1.45]">
                    {beforeCues.map((cue) => (
                      <li key={cue} className="flex items-start gap-1.5">
                        <span
                          aria-hidden="true"
                          className="mt-[5px] w-1 h-1 rounded-full bg-current opacity-55 shrink-0"
                        />
                        <span>{cue}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <span className="pt-2 border-t border-black/[0.06] inline-flex items-center justify-between gap-1 text-[10.5px] font-extrabold ad-contrast-ink-cool group-hover:opacity-100 opacity-90">
                <span className="inline-flex items-center gap-1">
                  {readBefore && <Check className="w-3 h-3 stroke-[2.6]" aria-hidden="true" />}
                  <span>{readBefore ? 'مقروء' : readShort}</span>
                </span>
                <ChevronLeft
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>

            {/* Left Column: Warm Sunlit Rose-Champagne Silk (AFTER) */}
            <button
              type="button"
              onClick={() => snapCurtain('after')}
              className="group ad-contrast-silk border-0 px-3 py-3 sm:px-4 sm:py-3.5 text-right flex flex-col justify-between gap-2.5 cursor-pointer hover:brightness-[0.99] active:brightness-[0.975] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9E194D]/55 transition-all"
            >
              <div className="flex flex-col gap-2">
                <h3 className="font-display-ar text-[13px] sm:text-[14px] font-extrabold ad-contrast-ink-primary leading-[1.38] [text-wrap:balance]">
                  {page.afterSide.sceneTitle}
                </h3>
                {afterCues.length > 0 && (
                  <ul className="flex flex-col gap-1 text-[10.5px] font-semibold ad-contrast-ink-warm leading-[1.45]">
                    {afterCues.map((cue) => (
                      <li key={cue} className="flex items-start gap-1.5">
                        <span
                          aria-hidden="true"
                          className="mt-[5px] w-1.5 h-1.5 rotate-45 bg-current opacity-60 shrink-0"
                        />
                        <span>{cue}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <span className="pt-2 border-t border-[#D69A86]/25 inline-flex items-center justify-between gap-1 text-[10.5px] font-extrabold ad-contrast-ink-warm">
                <span className="inline-flex items-center gap-1">
                  {readAfter && <Check className="w-3 h-3 stroke-[2.6]" aria-hidden="true" />}
                  <span>{readAfter ? 'مقروء' : readShort}</span>
                </span>
                <ChevronLeft
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        ) : (
          /* Full Living Editorial Reading Card Directly Below the Curtain */
          <article
            key={`${page.id}-${focusMode}`}
            className={`rounded-[18px_6px_18px_6px] px-4 py-4 flex flex-col gap-3 ${
              isAfterFocused ? 'ad-contrast-silk' : 'ad-contrast-mist'
            } ${motionEnabled ? 'ad-anim-content-swap' : ''}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold truncate ${
                  isAfterFocused ? 'ad-contrast-ink-warm' : 'ad-contrast-ink-cool'
                }`}
              >
                {isAfterFocused ? (
                  <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">
                  {isAfterFocused ? afterLabel : beforeLabel}
                </span>
              </span>

              <button
                type="button"
                onClick={() => snapCurtain('split')}
                className="min-h-[44px] -my-2 px-2 text-[11.5px] font-bold ad-contrast-ink-secondary hover:opacity-100 opacity-90 cursor-pointer shrink-0"
              >
                العودة للمقارنة
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <h3
                className={`font-display-ar text-[1.06rem] font-extrabold leading-[1.35] [text-wrap:balance] ${
                  isAfterFocused
                    ? 'ad-contrast-ink-primary'
                    : 'ad-contrast-ink-cool-title'
                }`}
              >
                {activeSideData.sceneTitle}
              </h3>
              <span
                aria-hidden="true"
                className="h-px w-12 opacity-45"
                style={{
                  backgroundColor: isAfterFocused ? accentHex : '#7E7091',
                }}
              />
            </div>

            <RichEditorialText
              text={activeSideData.narrative}
              className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]"
            />

            {activeCues.length > 0 && (
              <div
                className={`rounded-[12px_4px_12px_4px] px-3.5 py-2.5 flex flex-col gap-1.5 text-[11.5px] leading-[1.58] ${
                  isAfterFocused
                    ? 'ad-contrast-cues-box-silk ad-contrast-ink-warm font-semibold'
                    : 'ad-contrast-cues-box-mist ad-contrast-ink-cool font-medium'
                }`}
              >
                <span className="text-[10px] font-extrabold opacity-75 tracking-wide">
                  الأثر الحسّي
                </span>
                <ul className="flex flex-col gap-1">
                  {activeCues.map((cue) => (
                    <li key={cue} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className={`mt-[7px] shrink-0 bg-current opacity-65 ${
                          isAfterFocused
                            ? 'w-1.5 h-1.5 rotate-45'
                            : 'w-1 h-1 rounded-full'
                        }`}
                      />
                      <span>{cue}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-2 border-t border-black/[0.08] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => snapCurtain('split')}
                className="min-h-[42px] px-2.5 text-[11.5px] font-bold ad-contrast-ink-secondary hover:opacity-100 opacity-85 cursor-pointer"
              >
                عرض المشهدين
              </button>

              {focusMode === 'before' ? (
                <button
                  type="button"
                  onClick={() => snapCurtain('after')}
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${accentHex} 0%, #7C123F 100%)`,
                  }}
                  className="min-h-[42px] px-3.5 max-w-[68%] ad-cut-chip text-white text-[11px] font-extrabold inline-flex items-center gap-1.5 shadow-[0_6px_16px_-8px_rgba(148,22,74,0.45)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Sun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{afterLabel}</span>
                  <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => snapCurtain('before')}
                  className="min-h-[42px] px-3 max-w-[68%] rounded-[10px_4px_10px_4px] border border-[#8C7E9E]/40 text-[11px] font-bold ad-contrast-ink-cool hover:opacity-100 opacity-90 inline-flex items-center gap-1 cursor-pointer transition-opacity"
                >
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{beforeLabel}</span>
                </button>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}

function computeSafeAtlasCoords(
  hotspots: MagazineHotspotMapPageData['hotspots']
): Array<{ x: number; y: number }> {
  const pts = hotspots.map((h, idx) => ({
    x: Number.isFinite(h.xPct) ? Math.max(18, Math.min(82, h.xPct)) : 22 + (idx * 18) % 56,
    y: Number.isFinite(h.yPct) ? Math.max(20, Math.min(73, h.yPct)) : 26 + (idx % 2) * 32,
  }));

  for (let iter = 0; iter < 8; iter++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[j].x - pts[i].x;
        const dy = pts[j].y - pts[i].y;
        const dist = Math.hypot(dx * 0.85, dy);
        const minDist = 23;
        if (dist < minDist) {
          const angle = dist > 0.01 ? Math.atan2(dy, dx) : (i + 1) * 1.1;
          const push = (minDist - dist) * 0.52;
          pts[i].x -= Math.cos(angle) * push * 1.1;
          pts[i].y -= Math.sin(angle) * push;
          pts[j].x += Math.cos(angle) * push * 1.1;
          pts[j].y += Math.sin(angle) * push;
        }
      }
    }
    for (const p of pts) {
      p.x = Math.max(16, Math.min(84, p.x));
      p.y = Math.max(19, Math.min(74, p.y));
    }
  }
  return pts;
}

function AtlasVariantBackdropSVG({
  variant,
  accentHex,
}: {
  variant: MagazineHotspotMapPageData['sceneVariant'];
  accentHex: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 220"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 w-full h-full"
    >
      {/* Subtle architectural compass grid common to all atlas plates */}
      <circle cx="180" cy="110" r="88" fill="none" stroke={accentHex} strokeOpacity="0.11" strokeWidth="0.8" />
      <circle cx="180" cy="110" r="56" fill="none" stroke={accentHex} strokeOpacity="0.09" strokeWidth="0.7" strokeDasharray="3 4" />
      <line x1="180" y1="12" x2="180" y2="208" stroke={accentHex} strokeOpacity="0.08" strokeWidth="0.7" />
      <line x1="36" y1="110" x2="324" y2="110" stroke={accentHex} strokeOpacity="0.07" strokeWidth="0.7" />

      {/* Bespoke poetic fine-art botanical / meridian ink motif per sceneVariant */}
      {variant === 'nerve-bloom' && (
        <g fill="none" stroke={accentHex} strokeOpacity="0.22" strokeWidth="1">
          <path d="M180 28 C162 66 156 108 180 192 C204 108 198 66 180 28 Z" />
          <path d="M180 112 C140 94 114 70 98 46" strokeOpacity="0.16" />
          <path d="M180 112 C220 94 246 70 262 46" strokeOpacity="0.16" />
          <path d="M180 128 C136 126 104 140 82 164" strokeOpacity="0.15" />
          <path d="M180 128 C224 126 256 140 278 164" strokeOpacity="0.15" />
        </g>
      )}
      {variant === 'pelvic-bridge' && (
        <g fill="none" stroke={accentHex} strokeOpacity="0.22" strokeWidth="1">
          <path d="M52 152 Q180 42 308 152" />
          <path d="M78 164 Q180 72 282 164" strokeOpacity="0.15" />
          <path d="M116 172 Q180 110 244 172" strokeOpacity="0.13" />
        </g>
      )}
      {variant === 'spine-breath' && (
        <g fill="none" stroke={accentHex} strokeOpacity="0.22" strokeWidth="1">
          <path d="M180 20 C212 56 148 92 180 128 C212 164 148 188 180 204" />
          <path d="M180 20 C148 56 212 92 180 128 C148 164 212 188 180 204" strokeOpacity="0.14" />
        </g>
      )}
      {variant === 'oral-warmth' && (
        <g fill="none" stroke={accentHex} strokeOpacity="0.2" strokeWidth="1">
          <path d="M62 128 C118 68 152 146 180 104 C208 62 242 140 298 84" />
          <path d="M74 152 C126 102 158 166 180 130 C202 94 234 158 286 112" strokeOpacity="0.14" />
        </g>
      )}
      {(variant === 'veil-softness' || variant === 'sovereign-pace') && (
        <g fill="none" stroke={accentHex} strokeOpacity="0.2" strokeWidth="1">
          <ellipse cx="180" cy="110" rx="116" ry="52" transform="rotate(-10 180 110)" />
          <ellipse cx="180" cy="110" rx="116" ry="52" transform="rotate(10 180 110)" strokeOpacity="0.14" />
        </g>
      )}

      {/* Corner delicate rose-gold 4-point compass stars */}
      <path d="M24 22L25.2 25.2L28.4 26.4L25.2 27.6L24 30.8L22.8 27.6L19.6 26.4L22.8 25.2Z" fill={accentHex} fillOpacity="0.32" />
      <path d="M336 189L337.2 192.2L340.4 193.4L337.2 194.6L336 197.8L334.8 194.6L331.6 193.4L334.8 192.2Z" fill={accentHex} fillOpacity="0.32" />
    </svg>
  );
}

function EditorialAnatomyEssay({
  page,
  accentHex,
  motionEnabled = true,
  onTapFeedback,
}: {
  page: MagazineHotspotMapPageData;
  accentHex: string;
  role?: DeviceRole;
  motionEnabled?: boolean;
  onTapFeedback?: () => void;
}) {
  const [activeSpotIdx, setActiveSpotIdx] = useState(0);
  const [visitedIds, setVisitedIds] = useState<string[]>([]);

  useEffect(() => {
    setActiveSpotIdx(0);
    setVisitedIds([]);
  }, [page.id]);

  const coords = useMemo(() => computeSafeAtlasCoords(page.hotspots), [page.hotspots]);
  const total = page.hotspots.length;
  const safeIdx = Math.min(Math.max(activeSpotIdx, 0), Math.max(total - 1, 0));
  const spot = page.hotspots[safeIdx];
  const activeCoord = coords[safeIdx] ?? { x: 50, y: 50 };

  const selectSpot = (idx: number) => {
    const target = page.hotspots[idx];
    if (!target) return;
    onTapFeedback?.();
    setActiveSpotIdx(idx);
    setVisitedIds((prev) => (prev.includes(target.id) ? prev : [...prev, target.id]));
  };

  const tapAtlasHint = `${toArabicDigits(total)} محطات`;
  const lensLabel = getEditorialLensLabel(page.kind, page.id);
  const visitedCount = visitedIds.length;
  const allVisited = total > 0 && visitedCount >= total;
  const isSpotVisited = spot ? visitedIds.includes(spot.id) : false;

  return (
    <section
      data-mag-page-id={page.id}
      className="relative flex-1 overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet ad-cover-royal-surface border ps-4.5 pe-4 py-4 sm:ps-5.5 sm:pe-5 sm:py-5 flex flex-col justify-between gap-3 text-right"
    >
      {/* Bound Magazine Spine */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2.5 sm:w-3 z-20 ad-book-spine-edge"
      />

      {/* Quiet Editorial Kicker (zero static pills) */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[11.5px] font-bold">
        <span className="inline-flex items-center gap-1.5 min-w-0 ad-contrast-ink-warm">
          <span className="font-extrabold truncate">{page.sectionTag}</span>
          {lensLabel && (
            <>
              <span aria-hidden="true" className="opacity-35">·</span>
              <span className="ad-contrast-ink-secondary opacity-85 truncate">{lensLabel}</span>
            </>
          )}
        </span>
        <span className="text-[11px] font-bold ad-contrast-ink-secondary opacity-85 shrink-0 tabular-nums-ar">
          {allVisited
            ? 'مكتمل ✓'
            : visitedCount > 0
              ? `اكتُشف ${toArabicDigits(visitedCount)} / ${toArabicDigits(total)}`
              : tapAtlasHint}
        </span>
      </div>

      {/* Centered Editorial Title & Subtitle */}
      <header className="relative z-10 text-center flex flex-col items-center gap-0.5 px-1">
        <h2 className="font-display-ar text-[clamp(1.12rem,4vw,1.46rem)] font-extrabold ad-contrast-ink-primary leading-[1.26] max-w-[24ch] [text-wrap:balance]">
          {page.title}
        </h2>
        {page.subtitle && (
          <p className="text-[11px] sm:text-[11.5px] font-medium ad-contrast-ink-secondary max-w-[40ch] leading-[1.55] [text-wrap:pretty]">
            {page.subtitle}
          </p>
        )}
      </header>

      {/* Hero 2D Interactive Luminous Silk Constellation Atlas */}
      <div
        data-no-deck-swipe="true"
        className="relative z-10 w-full h-[clamp(180px,30dvh,232px)] rounded-[20px_6px_20px_6px] overflow-hidden ad-atlas-canvas"
      >
        <span
          aria-hidden="true"
          style={{
            left: `${activeCoord.x}%`,
            top: `${activeCoord.y}%`,
            background: `radial-gradient(circle, ${accentHex}30 0%, ${accentHex}10 42%, transparent 72%)`,
          }}
          className="pointer-events-none absolute w-40 h-40 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left,top] duration-500 ease-out"
        />

        <AtlasVariantBackdropSVG variant={page.sceneVariant} accentHex={accentHex} />

        {coords.length > 1 && (
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 w-full h-full"
          >
            {coords.slice(0, -1).map((from, idx) => {
              const to = coords[idx + 1];
              const midX = (from.x + to.x) / 2;
              const midY = (from.y + to.y) / 2 - (idx % 2 === 0 ? 5 : -5);
              const d = `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
              const segmentLit =
                visitedIds.includes(page.hotspots[idx].id) ||
                idx < safeIdx;
              return (
                <g key={`seg-${page.hotspots[idx].id}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={accentHex}
                    strokeOpacity="0.28"
                    strokeWidth="1.2"
                    strokeDasharray="2.5 3.5"
                    vectorEffect="non-scaling-stroke"
                  />
                  {segmentLit && (
                    <path
                      d={d}
                      fill="none"
                      stroke={accentHex}
                      strokeOpacity="0.72"
                      strokeWidth="1.7"
                      vectorEffect="non-scaling-stroke"
                      className="transition-opacity duration-300"
                    />
                  )}
                </g>
              );
            })}
          </svg>
        )}

        {page.hotspots.map((item, idx) => {
          const pt = coords[idx];
          const isActive = idx === safeIdx;
          const isVisited = visitedIds.includes(item.id);
          const placeLabelAbove = pt.y > 70;
          const alignClass =
            pt.x < 28
              ? 'left-0 translate-x-0 text-left'
              : pt.x > 72
                ? 'right-0 translate-x-0 text-right'
                : 'left-1/2 -translate-x-1/2 text-center';

          return (
            <button
              key={item.id}
              type="button"
              aria-label={`المحطة ${toArabicDigits(idx + 1)}: ${item.label || item.title}${
                isVisited ? ' (مقروءة)' : ''
              }`}
              aria-pressed={isActive}
              onClick={() => selectSpot(idx)}
              style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E194D]/55 rounded-full transition-transform duration-200 ${
                isActive ? 'z-20 scale-105' : 'z-10 hover:scale-105'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  style={{ borderColor: accentHex }}
                  className={`pointer-events-none absolute w-9 h-9 rounded-full border-[1.5px] ${
                    motionEnabled ? 'ad-atlas-node-ring' : 'opacity-45'
                  }`}
                />
              )}

              <span
                style={
                  isActive
                    ? {
                        backgroundImage: `linear-gradient(145deg, ${accentHex} 0%, #7C123F 100%)`,
                        borderColor: '#FFF5F8',
                      }
                    : { borderColor: `${accentHex}88` }
                }
                className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-full border text-[11px] font-extrabold tabular-nums-ar inline-flex items-center justify-center transition-all duration-200 ${
                  isActive
                    ? 'text-white shadow-[0_6px_16px_-4px_rgba(158,25,77,0.52)]'
                    : isVisited
                      ? 'ad-atlas-node-visited'
                      : 'ad-atlas-node-idle'
                }`}
              >
                {isVisited ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.7]" aria-hidden="true" />
                ) : (
                  toArabicDigits(idx + 1)
                )}
              </span>

              {item.label && (
                <span
                  className={`pointer-events-none absolute z-20 ${alignClass} ${
                    placeLabelAbove ? 'bottom-[calc(100%-2px)]' : 'top-[calc(100%-2px)]'
                  } max-w-[118px] truncate text-[11px] leading-tight transition-all ${
                    isActive
                      ? 'font-extrabold ad-atlas-label-active'
                      : 'font-bold ad-atlas-label opacity-95 group-hover:opacity-100'
                  }`}
                >
                  {item.label}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Full Docked Station Reader Card Directly Below the Map (Zero Floating Modal) */}
      {spot && (
        <div
          data-no-deck-swipe="true"
          className="relative z-10 flex flex-col gap-2.5"
        >
          {total > 1 && (
            <div className="flex items-center justify-between gap-2 px-1">
              <div
                role="tablist"
                aria-label="محطات الخريطة"
                className="inline-flex items-center gap-1"
              >
                {page.hotspots.map((item, idx) => {
                  const active = idx === safeIdx;
                  return (
                    <button
                      key={`dot-${item.id}`}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={`${toArabicDigits(idx + 1)}. ${item.label || item.title}`}
                      onClick={() => selectSpot(idx)}
                      className="min-w-[36px] min-h-[44px] flex items-center justify-center cursor-pointer"
                    >
                      <span
                        style={active ? { backgroundColor: accentHex } : undefined}
                        className={`block rounded-full transition-all duration-200 ${
                          active
                            ? 'w-5 h-1.5'
                            : visitedIds.includes(item.id)
                              ? 'w-2 h-2 bg-[#C87D6A]'
                              : 'w-1.5 h-1.5 bg-[#C9A6B4]/65 hover:bg-[#9E194D]/60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <span className="text-[11.5px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                المحطة {toArabicDigits(safeIdx + 1)} / {toArabicDigits(total)}
              </span>
            </div>
          )}

          <article
            key={spot.id}
            className={`w-full ad-atlas-focus-tray rounded-[18px_6px_18px_6px] px-4 py-4 text-right flex flex-col gap-2.5 ${
              motionEnabled ? 'ad-anim-content-swap' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="inline-flex items-center gap-1.5 min-w-0 text-[10.5px] font-extrabold ad-contrast-ink-warm">
                <span className="tabular-nums-ar opacity-75">
                  ٠{toArabicDigits(safeIdx + 1)}
                </span>
                <span aria-hidden="true" className="opacity-35">·</span>
                <span className="truncate">{spot.label || `المحطة ${toArabicDigits(safeIdx + 1)}`}</span>
              </span>
              {isSpotVisited && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold ad-contrast-ink-warm shrink-0">
                  <Check className="w-3 h-3 stroke-[2.7]" aria-hidden="true" />
                  <span>مقروء</span>
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="font-display-ar text-[1.06rem] font-extrabold ad-contrast-ink-primary leading-[1.35] [text-wrap:balance]">
                {spot.title}
              </h3>
              <span
                aria-hidden="true"
                className="h-px w-10 opacity-45"
                style={{ backgroundColor: accentHex }}
              />
            </div>

            <RichEditorialText
              text={spot.revelation}
              className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]"
            />

            {spot.touchCue && (
              <div className="mt-0.5 rounded-[12px_4px_12px_4px] ad-atlas-cue-box px-3.5 py-2.5 flex flex-col gap-1">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold ad-contrast-ink-warm opacity-80 tracking-wide">
                  <Heart className="w-3 h-3" aria-hidden="true" />
                  <span>همسة التطبيق</span>
                </span>
                <p className="text-[12px] font-bold ad-contrast-ink-warm leading-[1.65] [text-wrap:pretty]">
                  {spot.touchCue}
                </p>
              </div>
            )}

            {total > 1 && (
              <div className="pt-2 border-t border-black/[0.08] flex items-center justify-between gap-2">
                {safeIdx > 0 ? (
                  <button
                    type="button"
                    onClick={() => selectSpot(safeIdx - 1)}
                    className="min-h-[44px] px-2.5 text-[12px] font-bold ad-contrast-ink-secondary hover:opacity-100 opacity-90 inline-flex items-center gap-1 shrink-0 cursor-pointer transition-opacity"
                  >
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>السابقة</span>
                  </button>
                ) : (
                  <span />
                )}

                {safeIdx < total - 1 ? (
                  <button
                    type="button"
                    onClick={() => selectSpot(safeIdx + 1)}
                    style={{
                      backgroundImage: `linear-gradient(135deg, ${accentHex} 0%, #7C123F 100%)`,
                    }}
                    className="min-h-[44px] px-3.5 max-w-[74%] ad-cut-chip text-white text-[11.5px] font-extrabold inline-flex items-center gap-1 shadow-[0_6px_16px_-8px_rgba(148,22,74,0.45)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <span className="truncate">
                      التالي: {page.hotspots[safeIdx + 1]?.label || page.hotspots[safeIdx + 1]?.title}
                    </span>
                    <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => selectSpot(0)}
                    className="min-h-[44px] px-3 ad-cut-chip border border-[#D69A86]/60 ad-contrast-ink-warm text-[11.5px] font-extrabold inline-flex items-center gap-1 cursor-pointer hover:brightness-95 transition-all"
                  >
                    <span>العودة للمحطة الأولى</span>
                    <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </article>
        </div>
      )}
    </section>
  );
}

function getSensoryMoodMeta(mood: MagazineSensoryPanelsPageData['panels'][number]['sceneMood']) {
  switch (mood) {
    case 'candle':
      return { surface: 'ad-sensory-mood-candle', Icon: Flame, label: 'دفء الشموع' };
    case 'silk':
      return { surface: 'ad-sensory-mood-silk', Icon: Sparkles, label: 'ملمس الحرير' };
    case 'moon':
      return { surface: 'ad-sensory-mood-moon', Icon: Moon, label: 'سكون القمر' };
    case 'breath':
    default:
      return { surface: 'ad-sensory-mood-breath', Icon: Sun, label: 'إيقاع النَفَس' };
  }
}

function EditorialSensoryMoodEssay({
  page,
  accentHex,
  isHusbandRole,
  selectedMoodId,
  motionEnabled = true,
  onSelectMoodChoice,
  onTapFeedback,
}: {
  page: MagazineSensoryPanelsPageData;
  accentHex: string;
  isHusbandRole: boolean;
  selectedMoodId?: string;
  motionEnabled?: boolean;
  onSelectMoodChoice: (choiceId: string) => void;
  onTapFeedback?: () => void;
}) {
  const [activePanelIdx, setActivePanelIdx] = useState(0);

  useEffect(() => {
    setActivePanelIdx(0);
  }, [page.id]);

  const panelCount = page.panels.length;
  const safePanelIdx = Math.min(Math.max(activePanelIdx, 0), Math.max(panelCount - 1, 0));
  const activePanel = page.panels[safePanelIdx];
  const moodMeta = getSensoryMoodMeta(activePanel?.sceneMood ?? 'silk');
  const MoodIcon = moodMeta.Icon;

  const selectedEnding = useMemo(
    () =>
      selectedMoodId
        ? page.endingChoices.find((c) => c.id === selectedMoodId)
        : undefined,
    [page.endingChoices, selectedMoodId]
  );
  const hasSavedMood = Boolean(selectedEnding);

  const lensLabel = getEditorialLensLabel(page.kind, page.id);

  const photoPanClass =
    safePanelIdx % 3 === 0
      ? 'object-[50%_26%] scale-100'
      : safePanelIdx % 3 === 1
        ? 'object-center scale-[1.05]'
        : 'object-[50%_74%] scale-[1.09]';

  const handlePickEnding = (choiceId: string) => {
    onTapFeedback?.();
    onSelectMoodChoice(choiceId);
  };

  return (
    <section
      data-mag-page-id={page.id}
      className="relative overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet ad-cover-royal-surface border ps-4 pe-3.5 py-3.5 sm:ps-5.5 sm:pe-5 sm:py-4.5 flex flex-col gap-3 text-right"
    >
      {/* Bound Magazine Spine & Single Quiet Inner Hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2.5 sm:w-3 z-20 ad-book-spine-edge"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[8px] ad-ornate-card-ring"
      />

      {/* Quiet Editorial Kicker (zero static pills) */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[10.5px] font-bold">
        <span className="inline-flex items-center gap-1.5 min-w-0 ad-contrast-ink-warm">
          <span className="font-extrabold truncate">{page.sectionTag}</span>
          {lensLabel && (
            <>
              <span aria-hidden="true" className="opacity-35">·</span>
              <span className="ad-contrast-ink-secondary opacity-80 truncate">{lensLabel}</span>
            </>
          )}
        </span>
        <span className="text-[10px] font-bold ad-contrast-ink-secondary opacity-80 shrink-0 tabular-nums-ar">
          {panelCount > 0
            ? `اللوحة ${toArabicDigits(safePanelIdx + 1)} / ${toArabicDigits(panelCount)}`
            : ''}
        </span>
      </div>

      {/* Centered Editorial Title & Concise Subtitle */}
      <header className="relative z-10 text-center flex flex-col items-center gap-0.5 px-1">
        <h2 className="font-display-ar text-[clamp(1.12rem,4vw,1.44rem)] font-extrabold ad-contrast-ink-primary leading-[1.28] max-w-[24ch] [text-wrap:balance]">
          {page.title}
        </h2>
        {page.subtitle && (
          <p className="text-[11.5px] font-medium ad-contrast-ink-secondary max-w-[40ch] leading-[1.52] [text-wrap:pretty]">
            {page.subtitle}
          </p>
        )}
      </header>

      {/* Hero Luminous Mood-Light Triptych Cinema Frame — Complete Inline Reading */}
      {activePanel && (
        <div
          data-no-deck-swipe="true"
          className={`relative z-10 overflow-hidden rounded-[20px_6px_20px_6px] transition-all duration-300 shadow-[0_12px_28px_-18px_rgba(138,24,78,0.24)] ${moodMeta.surface}`}
        >
          {/* Slim Ken-Burns Mood-Panned Artwork Ribbon */}
          {page.visualPlateSrc && (
            <div className="relative h-[clamp(78px,13dvh,112px)] w-full overflow-hidden">
              <ArtworkFrame
                src={page.visualPlateSrc}
                alt={page.visualPlateCaption ?? page.title}
                accentHex={accentHex}
                variant="full"
                loading="lazy"
                className={`w-full h-full object-cover transition-all duration-700 ease-out ${photoPanClass}`}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10"
              />
              <span className="pointer-events-none absolute bottom-1.5 right-3 inline-flex items-center gap-1 text-[10px] font-extrabold text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]">
                <MoodIcon className="w-3 h-3" aria-hidden="true" />
                <span>{moodMeta.label}</span>
              </span>
            </div>
          )}

          {/* Complete Unclipped Story Panel Text */}
          <article
            key={activePanel.id}
            className={`px-4 pt-3.5 pb-2.5 flex flex-col gap-2 text-right ${
              motionEnabled ? 'ad-anim-content-swap' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="inline-flex items-center gap-1.5 min-w-0 text-[11px] font-extrabold ad-contrast-ink-warm">
                {!page.visualPlateSrc && (
                  <MoodIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{activePanel.caption}</span>
              </span>
              {!page.visualPlateSrc && (
                <span className="text-[10px] font-bold ad-contrast-ink-secondary opacity-75 shrink-0">
                  {moodMeta.label}
                </span>
              )}
            </div>

            <RichEditorialText
              text={activePanel.whisper}
              className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]"
            />
          </article>

          {/* Triptych Filmstrip Progress Bars + Comfortable Touch Prev/Next Controls */}
          {panelCount > 1 && (
            <div className="px-3 pb-2.5 pt-1 border-t border-black/[0.06] flex items-center gap-1.5">
              <button
                type="button"
                aria-label="اللوحة السابقة"
                onClick={() => {
                  onTapFeedback?.();
                  setActivePanelIdx((safePanelIdx - 1 + panelCount) % panelCount);
                }}
                className="min-w-[40px] min-h-[40px] rounded-full hover:bg-black/[0.06] ad-contrast-ink-secondary inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <div
                role="tablist"
                aria-label="لوحات الرواية الحسّية"
                className="flex-1 grid gap-1.5"
                style={{ gridTemplateColumns: `repeat(${panelCount}, minmax(0, 1fr))` }}
              >
                {page.panels.map((p, idx) => {
                  const active = idx === safePanelIdx;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      aria-label={p.caption}
                      onClick={() => {
                        onTapFeedback?.();
                        setActivePanelIdx(idx);
                      }}
                      className="min-h-[36px] flex items-center cursor-pointer"
                    >
                      <span
                        style={
                          active
                            ? { backgroundColor: accentHex }
                            : undefined
                        }
                        className={`block w-full rounded-full transition-all duration-300 ${
                          active
                            ? 'h-[3.5px]'
                            : idx < safePanelIdx
                              ? 'h-[2.5px] bg-[#C87D6A]/65'
                              : 'h-[2.5px] bg-black/[0.14] hover:bg-black/[0.26]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                aria-label="اللوحة التالية"
                onClick={() => {
                  onTapFeedback?.();
                  setActivePanelIdx((safePanelIdx + 1) % panelCount);
                }}
                className="min-w-[40px] min-h-[40px] rounded-full hover:bg-black/[0.06] ad-contrast-ink-secondary inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Ending Rhythm Selector + Inline Saved Ending Plaque */}
      {page.endingChoices.length > 0 && (
        <div data-no-deck-swipe="true" className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-extrabold ad-contrast-ink-secondary">
              {isHusbandRole
                ? 'اختر إيقاع الختام المفضّل معها'
                : 'اختاري إيقاع الختام المفضّل لديكِ'}
            </span>
            {hasSavedMood && (
              <span className="text-[10px] font-extrabold ad-contrast-ink-warm">
                محفوظ ✓
              </span>
            )}
          </div>

          <div className="rounded-[16px_5px_16px_5px] overflow-hidden ad-sensory-choice-list divide-y divide-black/[0.06]">
            {page.endingChoices.map((choice, idx) => {
              const isSelected = hasSavedMood && choice.id === selectedMoodId;
              return (
                <button
                  key={choice.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handlePickEnding(choice.id)}
                  className={`group w-full min-h-[46px] px-3.5 py-2.5 text-right flex items-center justify-between gap-2 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9E194D]/45 ${
                    isSelected
                      ? 'ad-sensory-choice-row-active'
                      : 'hover:bg-black/[0.025]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0 flex-1">
                    <span
                      style={
                        isSelected
                          ? { backgroundColor: accentHex, borderColor: accentHex }
                          : undefined
                      }
                      className={`w-5.5 h-5.5 rounded-full border text-[10px] font-extrabold tabular-nums-ar inline-flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'text-white'
                          : 'border-[#D8B4C0] ad-contrast-ink-secondary opacity-80'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-3 h-3 stroke-[2.8]" aria-hidden="true" />
                      ) : (
                        toArabicDigits(idx + 1)
                      )}
                    </span>
                    <span
                      className={`text-[12px] font-extrabold leading-[1.42] ${
                        isSelected
                          ? 'ad-contrast-ink-primary'
                          : 'ad-contrast-ink-body'
                      }`}
                    >
                      {choice.label}
                    </span>
                  </span>

                  {choice.moodTag && (
                    <span className="text-[10px] font-bold ad-contrast-ink-warm opacity-80 shrink-0">
                      {choice.moodTag}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedEnding && (
            <article
              key={selectedEnding.id}
              className={`rounded-[18px_6px_18px_6px] ad-contrast-silk border border-[#D69A86]/40 px-4 py-3.5 flex flex-col gap-2.5 ${
                motionEnabled ? 'ad-anim-content-swap' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-extrabold ad-contrast-ink-warm">
                  <Check className="w-3.5 h-3.5 stroke-[2.6]" aria-hidden="true" />
                  <span>
                    {selectedEnding.moodTag ||
                      (isHusbandRole ? 'اختيارك المحفوظ' : 'اختياركِ المحفوظ')}
                  </span>
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-display-ar text-[1.04rem] font-extrabold ad-contrast-ink-primary leading-[1.34] [text-wrap:balance]">
                  {selectedEnding.visualTitle}
                </h3>
                <span
                  aria-hidden="true"
                  className="h-px w-10 opacity-45"
                  style={{ backgroundColor: accentHex }}
                />
              </div>

              <RichEditorialText
                text={selectedEnding.visualDescription}
                className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]"
              />

              {selectedEnding.affirmation && (
                <div className="rounded-[12px_4px_12px_4px] ad-atlas-cue-box px-3.5 py-2.5 flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold ad-contrast-ink-warm opacity-80">
                    <Heart className="w-3 h-3" aria-hidden="true" />
                    <span>همسة الختام</span>
                  </span>
                  <p className="text-[12px] font-bold ad-contrast-ink-warm leading-[1.65] [text-wrap:pretty]">
                    {selectedEnding.affirmation}
                  </p>
                </div>
              )}
            </article>
          )}
        </div>
      )}
    </section>
  );
}

function formatQuotedConfession(raw: string): string {
  const cleaned = raw.trim().replace(/^[«"“]+|[»"”]+$/g, '').trim();
  return `«${cleaned}»`;
}

function EditorialConfessionQuote({
  issue,
  page,
  role,
  motionEnabled = true,
  onDiscussInChat,
  onTapFeedback,
}: {
  issue: MagazineIssue;
  page: MagazineWaxSealPageData;
  role: DeviceRole;
  motionEnabled?: boolean;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}) {
  const isHusbandRole = role === 'husband';
  const [opened, setOpened] = useState<boolean>(false);
  const [letterOpen, setLetterOpen] = useState<boolean>(false);
  const [scatterKey, setScatterKey] = useState(0);

  useEffect(() => {
    setOpened(false);
    setLetterOpen(false);
    setScatterKey(0);
  }, [page.id, role]);

  const handleBreakSealAndOpen = () => {
    onTapFeedback?.();
    if (!opened) {
      setOpened(true);
      saveMagazinePageUiState(page.id, { waxOpened: true }, role);
      if (motionEnabled) {
        setScatterKey((k) => k + 1);
      }
    }
    setLetterOpen(true);
  };

  const handleCloseLetter = () => {
    onTapFeedback?.();
    setLetterOpen(false);
  };

  const handleShareToChat = () => {
    if (!onDiscussInChat) return;
    onTapFeedback?.();
    onDiscussInChat({
      text: page.confessionQuote,
      cardRef: {
        kind: 'magazine',
        title: page.title,
        subtitle: page.confessionQuote,
        badge: issue.numberArabic,
        accentHex: issue.accentHex,
        modeId: 'mode-magazine',
        itemId: issue.id,
      },
    });
  };

  const lensLabel = getEditorialLensLabel(page.kind, page.id);
  const formattedQuote = useMemo(
    () => formatQuotedConfession(page.confessionQuote),
    [page.confessionQuote]
  );
  const rawSeal = page.sealWord?.trim();
  const sealCta = opened
    ? 'إعادة فتح الرسالة'
    : rawSeal || (isHusbandRole ? 'اكشف السرّ' : 'اكشفي السرّ');
  const quietPrompt = isHusbandRole
    ? 'المس الختم الشمعي لفضّ المظروف وقراءة الرسالة هنا'
    : 'المسي الختم الشمعي لفضّ المظروف وقراءة الرسالة هنا';

  return (
    <section
      data-mag-page-id={page.id}
      className="relative overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet ad-cover-royal-surface border ps-4 pe-3.5 py-3.5 sm:ps-5.5 sm:pe-5 sm:py-4.5 flex flex-col gap-3 text-right"
    >
      {/* Bound Magazine Spine & Single Quiet Inner Hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2.5 sm:w-3 z-20 ad-book-spine-edge"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[8px] ad-ornate-card-ring"
      />

      {motionEnabled && scatterKey > 0 && (
        <CenterRoseScatterOverlay
          scatterKey={scatterKey}
          variant="transition"
          accentHex={issue.accentHex}
          zIndexClass="z-20"
        />
      )}

      {/* Quiet Editorial Kicker (zero static pills) */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[10.5px] font-bold">
        <span className="inline-flex items-center gap-1.5 min-w-0 ad-contrast-ink-warm">
          <span className="font-extrabold truncate">{page.sectionTag}</span>
          {lensLabel && (
            <>
              <span aria-hidden="true" className="opacity-35">·</span>
              <span className="ad-contrast-ink-secondary opacity-80 truncate">{lensLabel}</span>
            </>
          )}
        </span>
        <span className="text-[10px] font-bold ad-contrast-ink-secondary opacity-80 shrink-0">
          {opened ? 'فُضّ الختم ✓' : 'رسالة مختومة'}
        </span>
      </div>

      {/* Centered Editorial Title & Sender Signature */}
      <header className="relative z-10 text-center flex flex-col items-center gap-1 px-1">
        <h2 className="font-display-ar text-[clamp(1.14rem,4.1vw,1.48rem)] font-extrabold ad-contrast-ink-primary leading-[1.28] max-w-[24ch] [text-wrap:balance]">
          {page.title}
        </h2>
        {page.confessionAuthor && (
          <p className="text-[11px] font-bold ad-contrast-ink-warm opacity-85 max-w-full">
            — {page.confessionAuthor}
          </p>
        )}
      </header>

      {/* In-Place Living Envelope -> Unfolds Directly into Full Royal Stationery Letter */}
      <div data-no-deck-swipe="true" className="relative z-10">
        {!letterOpen ? (
          <button
            type="button"
            onClick={handleBreakSealAndOpen}
            aria-label={`${sealCta}: ${page.title}`}
            className="group relative w-full min-h-[clamp(216px,35dvh,274px)] ad-wax-envelope rounded-[22px_7px_22px_7px] overflow-hidden px-5 py-5 sm:px-7 sm:py-6 flex flex-col items-center justify-between gap-3 text-center cursor-pointer active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E194D]/55"
          >
            {page.visualPlateSrc && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-multiply"
              >
                <ArtworkFrame
                  src={page.visualPlateSrc}
                  alt=""
                  accentHex={issue.accentHex}
                  variant="full"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            {/* Architectural Paper Fold Lines (V-Flap + Bottom Diagonal Seams) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 240"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              <path
                d="M 0 0 L 180 132 L 360 0 Z"
                fill={issue.accentHex}
                fillOpacity={opened ? '0.03' : '0.055'}
              />
              <line
                x1="0"
                y1="240"
                x2="136"
                y2="128"
                stroke={issue.accentHex}
                strokeOpacity="0.16"
                strokeWidth="0.9"
                vectorEffect="non-scaling-stroke"
              />
              <line
                x1="360"
                y1="240"
                x2="224"
                y2="128"
                stroke={issue.accentHex}
                strokeOpacity="0.16"
                strokeWidth="0.9"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M 0 0 L 180 132 L 360 0"
                fill="none"
                stroke={issue.accentHex}
                strokeOpacity={opened ? '0.26' : '0.38'}
                strokeWidth="1.2"
                vectorEffect="non-scaling-stroke"
              />
              <rect
                x="10"
                y="10"
                width="340"
                height="220"
                rx="10"
                fill="none"
                stroke={issue.accentHex}
                strokeOpacity="0.12"
                strokeWidth="0.7"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* Upper Flap Teaser Inscription */}
            <div className="relative z-10 flex flex-col items-center gap-1 max-w-[32ch] pt-0.5">
              <Quote
                className="w-4 h-4 ad-contrast-ink-warm opacity-45"
                aria-hidden="true"
              />
              <p className="font-display-ar text-[13px] font-bold ad-contrast-ink-primary leading-[1.62] [text-wrap:balance]">
                {page.envelopeTeaser || page.afterNote}
              </p>
            </div>

            {/* Centerpiece Embossed Crimson Wax Seal */}
            <div className="relative z-10 flex flex-col items-center gap-2">
              <span
                className={`relative rounded-full inline-flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${
                  !opened && motionEnabled
                    ? 'ad-wax-seal-breathe'
                    : 'ad-wax-seal-halo'
                }`}
              >
                <WaxSealCrest
                  stamped={opened}
                  accentHex={issue.accentHex}
                  className="w-16 h-16 sm:w-[72px] sm:h-[72px]"
                />
                {opened && (
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: issue.accentHex }}
                    className="absolute -bottom-0.5 -left-0.5 w-5 h-5 rounded-full border-2 border-[#FFF8FA] text-white inline-flex items-center justify-center shadow-sm"
                  >
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </span>

              <span className="inline-flex items-center gap-1 text-[11.5px] font-extrabold ad-contrast-ink-warm tracking-wide">
                <span>{sealCta}</span>
                <ChevronLeft
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>

            <span
              aria-hidden="true"
              className="relative z-10 h-px w-14 opacity-30"
              style={{ backgroundColor: issue.accentHex }}
            />
          </button>
        ) : (
          <article
            className={`relative rounded-[20px_6px_20px_6px] ad-contrast-silk border border-[#D69A86]/45 px-4 py-4 flex flex-col gap-3 text-right ${
              motionEnabled ? 'ad-anim-content-swap' : ''
            }`}
          >
            {/* Unfolded Stationery Top Bar */}
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/[0.07]">
              <div className="inline-flex items-center gap-2 min-w-0">
                <WaxSealCrest
                  stamped
                  accentHex={issue.accentHex}
                  className="w-6 h-6 shrink-0"
                />
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm truncate">
                  نص الرسالة المفتوحة
                </span>
              </div>

              <button
                type="button"
                onClick={handleCloseLetter}
                aria-label="إغلاق الرسالة"
                className="min-h-[38px] px-2.5 rounded-full bg-black/[0.05] hover:bg-black/[0.09] ad-contrast-ink-secondary inline-flex items-center gap-1 text-[11px] font-extrabold shrink-0 cursor-pointer transition-colors"
              >
                <span>طيّ الرسالة</span>
              </button>
            </div>

            {page.visualPlateSrc && (
              <div className="relative h-[88px] w-full overflow-hidden rounded-[12px_4px_12px_4px] border border-[#D69A86]/35">
                <ArtworkFrame
                  src={page.visualPlateSrc}
                  alt={page.visualPlateCaption ?? page.title}
                  accentHex={issue.accentHex}
                  variant="full"
                  loading="lazy"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            )}

            <blockquote className="flex flex-col gap-2.5">
              <RichEditorialText
                text={formattedQuote}
                className="text-[13px] font-bold ad-contrast-ink-body leading-[1.92] [text-wrap:pretty]"
              />

              {page.confessionAuthor && (
                <footer className="pt-1 flex flex-col items-center gap-1.5 text-center">
                  <div className="w-24 opacity-60">
                    <RoseDivider color={issue.accentHex} />
                  </div>
                  <span className="text-[11.5px] font-extrabold ad-contrast-ink-warm">
                    — {page.confessionAuthor}
                  </span>
                </footer>
              )}
            </blockquote>

            {page.afterNote && (
              <div className="rounded-[12px_4px_12px_4px] ad-atlas-cue-box px-3.5 py-2.5 text-center">
                <p className="text-[12px] font-bold ad-contrast-ink-warm leading-[1.64] [text-wrap:pretty]">
                  {page.afterNote}
                </p>
              </div>
            )}

            <div className="pt-2 border-t border-black/[0.08] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCloseLetter}
                className="min-h-[42px] px-2.5 text-[11.5px] font-bold ad-contrast-ink-secondary hover:opacity-100 opacity-85 cursor-pointer transition-opacity"
              >
                طيّ المظروف
              </button>

              {onDiscussInChat && (
                <button
                  type="button"
                  onClick={handleShareToChat}
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${issue.accentHex} 0%, #7C123F 100%)`,
                  }}
                  className="min-h-[42px] px-4 ad-cut-chip text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 shadow-[0_6px_16px_-8px_rgba(148,22,74,0.45)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                  <span>إرسال للدردشة</span>
                </button>
              )}
            </div>
          </article>
        )}
      </div>

      {/* Quiet Bottom Reflection when Envelope is Closed */}
      {!letterOpen && (
        <div className="relative z-10 flex items-center justify-between gap-2.5 px-1 min-h-[28px]">
          {opened && page.afterNote ? (
            <>
              <p className="text-[11.5px] font-semibold ad-contrast-ink-secondary leading-[1.58] flex-1 [text-wrap:pretty]">
                {page.afterNote}
              </p>
              {onDiscussInChat && (
                <button
                  type="button"
                  onClick={handleShareToChat}
                  className="shrink-0 min-h-[40px] px-2.5 text-[11px] font-extrabold ad-contrast-ink-warm opacity-90 hover:opacity-100 inline-flex items-center gap-1 cursor-pointer transition-opacity"
                >
                  <MessageCircleHeart className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>للدردشة</span>
                </button>
              )}
            </>
          ) : (
            <p className="w-full text-center text-[11px] font-medium ad-contrast-ink-secondary opacity-80">
              {quietPrompt}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function computeStoryMaxDepth(page: MagazineBranchingStoryPageData): number {
  const start = page.nodes[page.startNodeId];
  if (!start) return 1;
  let maxDepth = 1;
  const queue: Array<{ id: string; depth: number; seen: Set<string> }> = [
    { id: start.id, depth: 1, seen: new Set([start.id]) },
  ];
  while (queue.length > 0) {
    const item = queue.shift()!;
    if (item.depth > maxDepth) maxDepth = item.depth;
    const node = page.nodes[item.id];
    if (!node || node.ending || !node.choices || item.depth >= 8) continue;
    for (const choice of node.choices) {
      if (choice.nextNodeId && page.nodes[choice.nextNodeId] && !item.seen.has(choice.nextNodeId)) {
        const nextSeen = new Set(item.seen);
        nextSeen.add(choice.nextNodeId);
        queue.push({ id: choice.nextNodeId, depth: item.depth + 1, seen: nextSeen });
      }
    }
  }
  return maxDepth;
}

function buildExplicitStoryPath(
  page: MagazineBranchingStoryPageData,
  savedChoices: Record<string, string>
): string[] {
  if (!page.nodes[page.startNodeId]) return [];
  const path: string[] = [page.startNodeId];
  const visited = new Set<string>([page.startNodeId]);
  let currId = page.startNodeId;
  while (path.length < 10) {
    const node = page.nodes[currId];
    if (!node || node.ending || !node.choices || node.choices.length === 0) break;
    const chosenId = savedChoices[currId];
    if (!chosenId) break;
    const choice = node.choices.find((c) => c.id === chosenId);
    if (!choice || !page.nodes[choice.nextNodeId] || visited.has(choice.nextNodeId)) break;
    visited.add(choice.nextNodeId);
    path.push(choice.nextNodeId);
    currId = choice.nextNodeId;
  }
  return path;
}

function EditorialSceneNarrative({
  issue,
  page,
  role,
  motionEnabled = true,
  onDiscussInChat,
  onTapFeedback,
}: {
  issue: MagazineIssue;
  page: MagazineBranchingStoryPageData;
  role: DeviceRole;
  motionEnabled?: boolean;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}) {
  const isHusbandRole = role === 'husband';
  const initialChoices = loadMagazinePageUiState(page.id, role).branchingChoices ?? {};

  const [selectedChoicesByNode, setSelectedChoicesByNode] =
    useState<Record<string, string>>(initialChoices);
  const [pathNodeIds, setPathNodeIds] = useState<string[]>(() =>
    buildExplicitStoryPath(page, initialChoices)
  );
  const [exploredChoiceIds, setExploredChoiceIds] = useState<string[]>(() =>
    Object.values(initialChoices)
  );
  const [discoveredEndingIds, setDiscoveredEndingIds] = useState<string[]>(() => {
    const initialPath = buildExplicitStoryPath(page, initialChoices);
    const tail = page.nodes[initialPath[initialPath.length - 1] ?? ''];
    return tail?.ending ? [tail.id] : [];
  });
  const [previewEndingId, setPreviewEndingId] = useState<string | null>(null);
  const [showEndingsGallery, setShowEndingsGallery] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [endingScatterKey, setEndingScatterKey] = useState(0);

  useEffect(() => {
    const saved = loadMagazinePageUiState(page.id, role).branchingChoices ?? {};
    const restoredPath = buildExplicitStoryPath(page, saved);
    const tail = page.nodes[restoredPath[restoredPath.length - 1] ?? ''];
    setSelectedChoicesByNode(saved);
    setPathNodeIds(restoredPath);
    setExploredChoiceIds(Object.values(saved));
    setDiscoveredEndingIds(tail?.ending ? [tail.id] : []);
    setPreviewEndingId(null);
    setShowEndingsGallery(false);
    setCopyStatus('idle');
    setEndingScatterKey(0);
  }, [page, role]);

  const allEndings = useMemo(
    () => Object.values(page.nodes).filter((node) => Boolean(node.ending)),
    [page.nodes]
  );
  const maxDepth = useMemo(() => computeStoryMaxDepth(page), [page]);
  const fallbackArc = useMemo(
    () => buildBranchingStoryArc(page, selectedChoicesByNode),
    [page, selectedChoicesByNode]
  );

  const currentNodeId = pathNodeIds[pathNodeIds.length - 1] ?? page.startNodeId;
  const currentNode = page.nodes[currentNodeId] ?? fallbackArc[0];
  const currentDepthIdx = Math.max(0, pathNodeIds.length - 1);
  const isAtEnding = Boolean(currentNode?.ending);
  const moodMeta = getSensoryMoodMeta(currentNode?.sceneMood ?? 'candle');
  const MoodIcon = moodMeta.Icon;
  const lensLabel = getEditorialLensLabel(page.kind, page.id);

  const displayedEnding =
    (previewEndingId ? page.nodes[previewEndingId] : undefined) ??
    (currentNode?.ending ? currentNode : allEndings[0]);

  const handleChoose = (nodeId: string, choice: MagazineStoryChoice) => {
    onTapFeedback?.();
    const nextChoices = {
      ...selectedChoicesByNode,
      [nodeId]: choice.id,
    };
    setSelectedChoicesByNode(nextChoices);
    saveMagazinePageUiState(page.id, { branchingChoices: nextChoices }, role);

    setExploredChoiceIds((prev) => (prev.includes(choice.id) ? prev : [...prev, choice.id]));

    const nextNode = page.nodes[choice.nextNodeId];
    setPathNodeIds((prev) => {
      const idx = prev.indexOf(nodeId);
      const base = idx >= 0 ? prev.slice(0, idx + 1) : [page.startNodeId];
      return nextNode ? [...base, nextNode.id] : base;
    });

    if (nextNode?.ending) {
      setPreviewEndingId(null);
      setCopyStatus('idle');
      setDiscoveredEndingIds((prev) =>
        prev.includes(nextNode.id) ? prev : [...prev, nextNode.id]
      );
      if (motionEnabled) {
        setEndingScatterKey((k) => k + 1);
      }
    }
  };

  const handleRewindToStep = (stepIdx: number) => {
    if (stepIdx < 0 || stepIdx >= pathNodeIds.length) return;
    onTapFeedback?.();
    setPathNodeIds((prev) => prev.slice(0, stepIdx + 1));
    setPreviewEndingId(null);
  };

  const handleRestartStory = () => {
    onTapFeedback?.();
    setPathNodeIds([page.startNodeId]);
    setPreviewEndingId(null);
    setShowEndingsGallery(false);
    setCopyStatus('idle');
  };

  const handleCopyWhisper = async (whisper: string) => {
    onTapFeedback?.();
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(whisper);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('failed');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    }
  };

  const handleShareEnding = (node: MagazineStoryNode) => {
    if (!onDiscussInChat || !node.ending) return;
    onTapFeedback?.();
    onDiscussInChat({
      text: node.ending.whisperToSend,
      cardRef: {
        kind: 'magazine',
        title: node.ending.title,
        subtitle: node.ending.whisperToSend,
        badge: issue.numberArabic,
        accentHex: issue.accentHex,
        modeId: 'mode-magazine',
        itemId: issue.id,
      },
    });
  };

  if (!currentNode) return null;

  const stepSlots = Array.from({ length: maxDepth }, (_, idx) => {
    const visitedId = pathNodeIds[idx];
    const visitedNode = visitedId ? page.nodes[visitedId] : undefined;
    const isCurrent = idx === currentDepthIdx;
    const isPast = idx < currentDepthIdx;
    const isLastSlot = idx === maxDepth - 1;
    const label = isLastSlot
      ? 'الختام'
      : idx === 0
        ? 'البداية'
        : `الفصل ${toArabicDigits(idx + 1)}`;
    return { idx, visitedNode, isCurrent, isPast, isLastSlot, label };
  });

  return (
    <section
      data-mag-page-id={page.id}
      className="relative overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet border ps-5 pe-4 py-3.5 sm:ps-6 sm:pe-5 sm:py-4 flex flex-col gap-3 text-right"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-3 z-10 ad-book-spine-edge"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[6px] ad-ornate-card-ring"
      />
      {motionEnabled && endingScatterKey > 0 && (
        <CenterRoseScatterOverlay
          scatterKey={endingScatterKey}
          variant="qissasa"
          accentHex={issue.accentHex}
          zIndexClass="z-20"
        />
      )}

      {/* Quiet Editorial Kicker */}
      <header className="relative z-10 flex items-center justify-between gap-2 text-[10.5px] font-bold">
        <div className="min-w-0 truncate flex items-center gap-1.5 ad-contrast-ink-warm">
          <span className="truncate">{page.sectionTag}</span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="truncate opacity-80">{lensLabel}</span>
        </div>
        <span className="shrink-0 tabular-nums-ar ad-contrast-ink-secondary inline-flex items-center gap-1">
          {discoveredEndingIds.length > 0 ? (
            <>
              <Check className="w-3 h-3 ad-contrast-ink-warm stroke-[2.8]" aria-hidden="true" />
              <span className="ad-contrast-ink-warm">
                {toArabicDigits(discoveredEndingIds.length)} / {toArabicDigits(allEndings.length)}{' '}
                نهايات
              </span>
            </>
          ) : (
            <span>{toArabicDigits(allEndings.length)} نهايات</span>
          )}
        </span>
      </header>

      {/* Centered Title & Full Subtitle */}
      <div className="relative z-10 text-center px-1">
        <h2 className="font-display-ar text-[clamp(1.12rem,4.3vw,1.38rem)] font-extrabold ad-contrast-ink-primary leading-[1.28] [text-wrap:balance]">
          {page.title}
        </h2>
        <p className="text-[11.5px] leading-[1.52] ad-contrast-ink-secondary mt-0.5 [text-wrap:pretty]">
          {page.subtitle}
        </p>
      </div>

      {/* Live Silk-Thread Chapter Constellation Bar */}
      <nav
        aria-label="مسار فصول القصة"
        className="relative z-10 flex items-center justify-between gap-1 px-1.5 py-0.5"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 inset-x-7 h-[1px] bg-[#D8A5B0]/45"
        />
        {stepSlots.map((slot) => {
          const canClick = slot.isPast;
          return (
            <button
              key={slot.idx}
              type="button"
              disabled={!canClick}
              onClick={() => canClick && handleRewindToStep(slot.idx)}
              className={`relative z-10 min-h-[36px] inline-flex items-center gap-1.5 px-1.5 py-1 rounded-full text-[10.5px] font-extrabold transition-colors ${
                slot.isCurrent
                  ? 'ad-contrast-ink-warm'
                  : slot.isPast
                    ? 'ad-contrast-ink-primary hover:opacity-80 cursor-pointer'
                    : 'ad-contrast-ink-secondary opacity-55 cursor-default'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-5 h-5 rounded-full border text-[9.5px] tabular-nums-ar flex items-center justify-center transition-all ${
                  slot.isCurrent
                    ? 'bg-[#B82864] border-[#B82864] text-white scale-105 shadow-[0_2px_8px_rgba(184,40,100,0.34)]'
                    : slot.isPast
                      ? 'bg-[#FFF5F8] border-[#B82864] text-[#9E194D]'
                      : 'bg-white/70 border-[#D8A5B0]/70 text-[#7C5365]'
                }`}
              >
                {slot.isPast ? (
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                ) : (
                  toArabicDigits(slot.idx + 1)
                )}
              </span>
              <span>{slot.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Luminous Complete Inline Scene Stage OR Complete Inline Ending Finale */}
      {!isAtEnding ? (
        <div
          key={currentNode.id}
          className={`relative z-10 flex flex-col gap-3 ${
            motionEnabled ? 'ad-story-fade' : ''
          }`}
        >
          {/* Full Active Mood-Tinted Literary Stage */}
          <article
            className={`relative overflow-hidden rounded-[20px_6px_20px_6px] p-4 ad-story-stage flex flex-col gap-2.5 ${moodMeta.surface}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 320 40"
              preserveAspectRatio="none"
              className="pointer-events-none absolute top-0 inset-x-0 w-full h-5 opacity-40"
            >
              <path
                d="M16 14 Q160 2 304 14"
                fill="none"
                stroke="#C88B86"
                strokeWidth="0.9"
              />
            </svg>

            <div className="relative flex items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold ad-contrast-ink-warm">
                  <MoodIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{moodMeta.label}</span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span className="tabular-nums-ar">
                    المشهد {toArabicDigits(currentDepthIdx + 1)}
                  </span>
                </div>
                <h3 className="font-display-ar text-[16px] font-extrabold ad-contrast-ink-primary leading-snug mt-0.5">
                  {currentNode.chapterLabel}
                </h3>
              </div>

              {page.visualPlateSrc && (
                <div className="w-12 h-12 rounded-[12px_4px_12px_4px] overflow-hidden border border-[#DFAFB8]/70 shrink-0 shadow-sm">
                  <ArtworkFrame
                    src={page.visualPlateSrc}
                    alt={page.visualPlateCaption ?? page.title}
                    accentHex={issue.accentHex}
                    variant="thumb"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}
            </div>

            <RichEditorialText
              text={currentNode.narrative}
              className="relative text-[12.5px] leading-[1.9] ad-contrast-ink-body font-bold [text-wrap:pretty]"
            />

            {currentNode.sensoryCue && (
              <div className="relative rounded-[12px_4px_12px_4px] ad-atlas-cue-box px-3.5 py-2 text-[11.5px] font-bold ad-contrast-ink-warm leading-[1.58]">
                {currentNode.sensoryCue}
              </div>
            )}
          </article>

          {/* Interactive Crossroads Deck */}
          {currentNode.choices && currentNode.choices.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 opacity-85" aria-hidden="true" />
                  <span>
                    {isHusbandRole ? 'وجّه مسار المشهد:' : 'وجّهي مسار المشهد:'}
                  </span>
                </span>
                {currentDepthIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => handleRewindToStep(currentDepthIdx - 1)}
                    className="min-h-[38px] px-2 text-[11px] font-bold ad-contrast-ink-secondary hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>الخطوة السابقة</span>
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-2">
                {currentNode.choices.map((choice) => {
                  const wasExplored = exploredChoiceIds.includes(choice.id);
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleChoose(currentNode.id, choice)}
                      className={`w-full min-h-[52px] px-3.5 py-3 rounded-[15px_5px_15px_5px] text-right flex items-center justify-between gap-2.5 cursor-pointer ad-story-choice ${
                        wasExplored ? 'ad-story-choice-visited' : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold ad-contrast-ink-warm">
                          <span className="truncate">{choice.toneTag}</span>
                          {wasExplored && (
                            <span className="inline-flex items-center gap-0.5 opacity-80 shrink-0">
                              <span aria-hidden="true">·</span>
                              <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                              <span>مُستكشف</span>
                            </span>
                          )}
                        </div>
                        <span className="block text-[12.5px] font-bold ad-contrast-ink-primary leading-[1.48] mt-0.5 [text-wrap:pretty]">
                          «{stripOuterGuillemets(choice.label)}»
                        </span>
                      </div>
                      <ChevronLeft
                        className="w-4 h-4 shrink-0 ad-contrast-ink-warm opacity-75"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        displayedEnding && (
          <article
            key={displayedEnding.id}
            className={`relative z-10 overflow-hidden rounded-[22px_7px_22px_7px] p-4 ad-story-ending-stage flex flex-col gap-3 ${
              motionEnabled ? 'ad-story-fade' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {displayedEnding.id === currentNode.id
                      ? isHusbandRole
                        ? 'ختام مسارك المختار'
                        : 'ختام مساركِ المختار'
                      : 'معاينة ختام بديل'}
                    {displayedEnding.ending?.boldnessTag
                      ? ` · ${displayedEnding.ending.boldnessTag}`
                      : ''}
                  </span>
                </span>
                <h3 className="font-display-ar text-[17px] font-extrabold ad-contrast-ink-primary leading-snug mt-0.5">
                  {displayedEnding.ending?.title ?? displayedEnding.chapterLabel}
                </h3>
              </div>
              <span className="shrink-0 w-6 h-6 rounded-full bg-[#B82864] text-white flex items-center justify-center shadow-sm">
                <Check className="w-3.5 h-3.5 stroke-[2.8]" aria-hidden="true" />
              </span>
            </div>

            <RichEditorialText
              text={displayedEnding.narrative}
              className="text-[12.5px] leading-[1.9] ad-contrast-ink-body font-bold [text-wrap:pretty]"
            />

            {displayedEnding.sensoryCue && (
              <p className="text-[11px] font-semibold ad-contrast-ink-secondary leading-[1.55]">
                {displayedEnding.sensoryCue}
              </p>
            )}

            {displayedEnding.ending?.affirmation && (
              <div className="rounded-[12px_4px_12px_4px] ad-atlas-cue-box px-3.5 py-2.5 text-[12px] font-bold ad-contrast-ink-warm leading-[1.6]">
                {displayedEnding.ending.affirmation}
              </div>
            )}

            {displayedEnding.ending?.whisperToSend && (
              <div className="rounded-[14px_5px_14px_5px] ad-foil-solo px-3.5 py-3 flex flex-col gap-2">
                <span className="text-[10px] font-extrabold ad-contrast-ink-warm">
                  همسة جاهزة للشريك
                </span>
                <p className="font-display-ar text-[13.5px] font-bold ad-contrast-ink-primary leading-[1.65] [text-wrap:pretty]">
                  «{stripOuterGuillemets(displayedEnding.ending.whisperToSend)}»
                </p>

                <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyWhisper(displayedEnding.ending!.whisperToSend)
                    }
                    className="min-h-[42px] px-3 rounded-[10px_4px_10px_4px] border border-[#D8B4C0]/70 ad-contrast-ink-primary text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-black/[0.03]"
                  >
                    {copyStatus === 'copied' ? (
                      <Check
                        className="w-3.5 h-3.5 ad-contrast-ink-warm stroke-[2.6]"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {copyStatus === 'copied'
                        ? 'تم النسخ'
                        : copyStatus === 'failed'
                          ? 'تعذّر'
                          : 'نسخ'}
                    </span>
                  </button>

                  {onDiscussInChat && displayedEnding.ending && (
                    <button
                      type="button"
                      onClick={() => handleShareEnding(displayedEnding)}
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${issue.accentHex} 0%, #7C123F 100%)`,
                      }}
                      className="min-h-[42px] px-3.5 ad-cut-chip text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 shadow-[0_6px_16px_-8px_rgba(148,22,74,0.45)] cursor-pointer hover:brightness-105 transition-all"
                    >
                      <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                      <span>إرسال للدردشة</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {allEndings.length > 1 && (
              <div className="pt-1 flex flex-col gap-2">
                <div className="opacity-70 pb-0.5">
                  <RoseDivider color={issue.accentHex} />
                </div>
                <button
                  type="button"
                  aria-expanded={showEndingsGallery}
                  onClick={() => {
                    onTapFeedback?.();
                    setShowEndingsGallery((prev) => !prev);
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2.5 ad-cut-chip ad-foil-partner border border-[#DFB0BE] text-[12px] font-extrabold ad-contrast-ink-primary flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 ad-contrast-ink-warm" aria-hidden="true" />
                    <span>معرض النهايات</span>
                    <span className="tabular-nums-ar text-[11px] ad-contrast-ink-secondary">
                      ({toArabicDigits(discoveredEndingIds.length)} / {toArabicDigits(allEndings.length)})
                    </span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 ad-contrast-ink-warm transition-transform duration-200 ${
                      showEndingsGallery ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {showEndingsGallery && (
                  <div className="grid grid-cols-1 gap-1.5 pt-0.5">
                    {allEndings.map((endNode) => {
                      const isShown = endNode.id === displayedEnding.id;
                      const isUnlocked = discoveredEndingIds.includes(endNode.id);
                      return (
                        <button
                          key={endNode.id}
                          type="button"
                          onClick={() => {
                            onTapFeedback?.();
                            setPreviewEndingId(endNode.id === currentNode.id ? null : endNode.id);
                            setShowEndingsGallery(false);
                            setCopyStatus('idle');
                          }}
                          className={`min-h-[44px] px-3 py-2 rounded-[11px_4px_11px_4px] text-right flex items-center justify-between gap-2 text-[11.5px] font-bold cursor-pointer ${
                            isShown ? 'ad-covenant-choice-active' : 'ad-covenant-choice'
                          }`}
                        >
                          <span className="ad-contrast-ink-primary leading-snug">
                            {endNode.ending?.title ?? endNode.chapterLabel}
                          </span>
                          <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-extrabold ad-contrast-ink-warm">
                            {isUnlocked ? (
                              <>
                                <Check className="w-3 h-3 stroke-[2.8]" aria-hidden="true" />
                                <span>مكتشفة</span>
                              </>
                            ) : (
                              <span className="ad-contrast-ink-secondary">معاينة</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="pt-1 border-t border-black/[0.07] flex items-center justify-start">
              <button
                type="button"
                onClick={handleRestartStory}
                className="min-h-[42px] px-2 text-[11.5px] font-extrabold ad-contrast-ink-secondary hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
                <span>تجربة مسار آخر</span>
              </button>
            </div>
          </article>
        )
      )}
    </section>
  );
}

function EditorialSparksTakeaway({
  issue,
  page,
  isHusbandRole,
  isPartnerRevealed,
  motionEnabled = true,
  onRevealScratch,
  onDiscussInChat,
  onTapFeedback,
}: {
  issue: MagazineIssue;
  page: MagazineScratchCardsPageData;
  isHusbandRole: boolean;
  isPartnerRevealed: boolean;
  motionEnabled?: boolean;
  onRevealScratch?: (scratchId: string) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}) {
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const [soloOpened, setSoloOpened] = useState(false);
  const [soloExpanded, setSoloExpanded] = useState(false);
  const [localRevealed, setLocalRevealed] = useState(false);
  const [partnerExpanded, setPartnerExpanded] = useState<boolean>(isPartnerRevealed);
  const [scratchPct, setScratchPct] = useState(0);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [revealScatterKey, setRevealScatterKey] = useState(0);
  const [selectedTier, setSelectedTier] = useState<'original' | WhisperTierId>('original');

  useEffect(() => {
    setSoloOpened(false);
    setSoloExpanded(false);
    setLocalRevealed(false);
    setPartnerExpanded(isPartnerRevealed);
    setScratchPct(0);
    setCopyStatus('idle');
    setRevealScatterKey(0);
    setSelectedTier('original');
  }, [page.id, isPartnerRevealed]);

  const revealed = isPartnerRevealed || localRevealed;
  const tierEntry = ISSUE_WHISPER_TIERS[issue.id];
  const tierWhispers = tierEntry
    ? isHusbandRole
      ? tierEntry.husband
      : tierEntry.wife
    : null;
  const displayedWhisper =
    selectedTier === 'original' || !tierWhispers
      ? page.partnerCard.whisperToCopy
      : tierWhispers[selectedTier];

  const handleToggleSolo = () => {
    onTapFeedback?.();
    if (!soloOpened) setSoloOpened(true);
    setSoloExpanded((prev) => !prev);
  };

  const triggerRevealAndExpand = () => {
    onTapFeedback?.();
    if (!revealed) {
      setLocalRevealed(true);
      setScratchPct(100);
      if (motionEnabled) {
        setRevealScatterKey((k) => k + 1);
      }
      onRevealScratch?.(page.partnerCard.id);
    }
    setPartnerExpanded(true);
  };

  const handleCloseWhisper = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onTapFeedback?.();
    setPartnerExpanded(false);
  };

  const handleCopyWhisper = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onTapFeedback?.();
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(displayedWhisper);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 1800);
    } catch {
      setCopyStatus('failed');
      window.setTimeout(() => setCopyStatus('idle'), 2200);
    }
  };

  const handleShareWhisper = () => {
    if (!onDiscussInChat) return;
    onTapFeedback?.();
    onDiscussInChat({
      text: displayedWhisper,
      cardRef: {
        kind: 'magazine',
        title: page.partnerCard.title,
        subtitle: displayedWhisper,
        badge: issue.numberArabic,
        accentHex: issue.accentHex,
        modeId: 'mode-magazine',
        itemId: issue.id,
      },
    });
  };

  const openedCount = (soloOpened ? 1 : 0) + (revealed ? 1 : 0);
  const lensLabel = getEditorialLensLabel(page.kind, page.id);
  const headingText = isHusbandRole
    ? 'خلاصة الليلة وهمسة لزوجتك'
    : page.title || 'خلاصة الليلة وهمسة لزوجكِ';

  return (
    <section
      data-mag-page-id={page.id}
      className="relative overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet ad-cover-royal-surface border ps-4 pe-3.5 py-3.5 sm:ps-5.5 sm:pe-5 sm:py-4.5 flex flex-col gap-3 text-right"
    >
      {/* Bound Magazine Spine & Single Quiet Inner Hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2.5 sm:w-3 z-20 ad-book-spine-edge"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[8px] ad-ornate-card-ring"
      />

      {motionEnabled && revealScatterKey > 0 && (
        <CenterRoseScatterOverlay
          scatterKey={revealScatterKey}
          variant="qissasa"
          accentHex={issue.accentHex}
          zIndexClass="z-20"
        />
      )}

      {/* Quiet Editorial Kicker */}
      <div className="relative z-10 flex items-center justify-between gap-2 text-[10.5px] font-bold">
        <span className="inline-flex items-center gap-1.5 min-w-0 ad-contrast-ink-warm">
          <span className="font-extrabold truncate">{page.sectionTag}</span>
          {lensLabel && (
            <>
              <span aria-hidden="true" className="opacity-35">·</span>
              <span className="ad-contrast-ink-secondary opacity-80 truncate">{lensLabel}</span>
            </>
          )}
        </span>
        <span className="text-[10px] font-bold ad-contrast-ink-secondary opacity-80 shrink-0 tabular-nums-ar">
          {openedCount === 2
            ? 'مكتمل ✓'
            : openedCount === 1
              ? 'كُشِف ١ / ٢'
              : 'تذكاران'}
        </span>
      </div>

      {/* Centered Editorial Title & Full Subtitle */}
      <header className="relative z-10 text-center flex flex-col items-center gap-0.5 px-1">
        <h2 className="font-display-ar text-[clamp(1.12rem,4vw,1.44rem)] font-extrabold ad-contrast-ink-primary leading-[1.28] max-w-[24ch] [text-wrap:balance]">
          {headingText}
        </h2>
        {page.subtitle && (
          <p className="text-[11.5px] font-medium ad-contrast-ink-secondary max-w-[40ch] leading-[1.52] [text-wrap:pretty]">
            {page.subtitle}
          </p>
        )}
      </header>

      {/* Twin Rose-Gold Foil Keepsake Plaques — Direct Inline Expansion */}
      <div data-no-deck-swipe="true" className="relative z-10 flex flex-col gap-3">
        {/* Keepsake 1: Solo Ritual Inline Expandable Plaque */}
        <article className="relative w-full ad-foil-solo rounded-[20px_6px_20px_6px] overflow-hidden text-right">
          <button
            type="button"
            aria-expanded={soloExpanded}
            onClick={handleToggleSolo}
            className="group w-full px-4 py-3.5 text-right flex flex-col gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9E194D]/55"
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span
                  style={
                    soloOpened
                      ? { backgroundColor: issue.accentHex, borderColor: issue.accentHex }
                      : { color: issue.accentHex }
                  }
                  className={`w-6 h-6 rounded-full border inline-flex items-center justify-center shrink-0 transition-colors ${
                    soloOpened
                      ? 'text-white'
                      : 'border-[#E2B2A0] bg-white/80'
                  }`}
                >
                  {soloOpened ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.7]" aria-hidden="true" />
                  ) : (
                    <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </span>
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm tracking-wide truncate">
                  {page.soloCard.badge || (isHusbandRole ? 'لخلوتك وحدك' : 'لخلوتكِ وحدكِ')}
                </span>
              </span>

              <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold ad-contrast-ink-warm opacity-90 shrink-0">
                <span>
                  {soloExpanded
                    ? 'إخفاء'
                    : soloOpened
                      ? 'فتح الطقس'
                      : isHusbandRole
                        ? 'اقرأ الطقس'
                        : 'اقرئي الطقس'}
                </span>
                <ChevronLeft
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    soloExpanded ? '-rotate-90' : 'group-hover:-translate-x-0.5'
                  }`}
                  aria-hidden="true"
                />
              </span>
            </div>

            <h3 className="font-display-ar text-[15.5px] font-extrabold ad-contrast-ink-primary leading-[1.35] [text-wrap:balance]">
              {page.soloCard.title}
            </h3>

            {!soloExpanded && page.soloCard.closingCue && (
              <p className="text-[12px] font-medium ad-contrast-ink-secondary leading-[1.6] [text-wrap:pretty]">
                {page.soloCard.closingCue}
              </p>
            )}
          </button>

          {soloExpanded && (
            <div
              className={`px-4 pb-4 pt-1 flex flex-col gap-2.5 border-t border-black/[0.06] ${
                motionEnabled ? 'ad-anim-content-swap' : ''
              }`}
            >
              <RichEditorialText
                text={page.soloCard.prompt}
                className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]"
              />

              {page.soloCard.closingCue && (
                <div className="rounded-[12px_4px_12px_4px] ad-atlas-cue-box px-3.5 py-2.5 text-center">
                  <p className="text-[12px] font-bold ad-contrast-ink-warm leading-[1.62] [text-wrap:pretty]">
                    {page.soloCard.closingCue}
                  </p>
                </div>
              )}

              <div className="pt-1 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setSoloExpanded(false)}
                  className="min-h-[40px] px-2.5 text-[11px] font-bold ad-contrast-ink-secondary hover:opacity-100 opacity-85 cursor-pointer"
                >
                  طيّ الطقس
                </button>

                {!revealed && (
                  <button
                    type="button"
                    onClick={triggerRevealAndExpand}
                    style={{
                      backgroundImage: `linear-gradient(135deg, ${issue.accentHex} 0%, #7C123F 100%)`,
                    }}
                    className="min-h-[40px] px-3.5 ad-cut-chip text-white text-[11px] font-extrabold inline-flex items-center gap-1.5 shadow-[0_6px_16px_-8px_rgba(148,22,74,0.45)] hover:brightness-105 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>كشف همسة الشريك</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </article>

        {/* Keepsake 2: Brushed Champagne Rose-Gold Foil Scratch Plaque -> Unfolds In Place */}
        {!revealed ? (
          <button
            type="button"
            onClick={triggerRevealAndExpand}
            onPointerDown={(e) => {
              swipeStartRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              const start = swipeStartRef.current;
              if (!start || revealed) return;
              const dx = Math.abs(e.clientX - start.x);
              const dy = Math.abs(e.clientY - start.y);
              if (dx > 8 && dx > dy) {
                const pct = Math.min(100, Math.round((dx / 92) * 100));
                setScratchPct(pct);
                if (pct >= 72) {
                  swipeStartRef.current = null;
                  triggerRevealAndExpand();
                }
              }
            }}
            onPointerUp={() => {
              swipeStartRef.current = null;
              if (!revealed) setScratchPct(0);
            }}
            onPointerCancel={() => {
              swipeStartRef.current = null;
              if (!revealed) setScratchPct(0);
            }}
            aria-label={`${isHusbandRole ? 'اكشف الهمسة السرية' : 'اكشفي الهمسة السرية'}: ${page.partnerCard.title}`}
            className="group relative overflow-hidden w-full min-h-[156px] ad-foil-gold rounded-[20px_6px_20px_6px] px-5 py-5 text-center flex flex-col items-center justify-center gap-2.5 cursor-pointer active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E194D]/55"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[7px] rounded-[14px_4px_14px_4px] border border-white/45"
            />

            {motionEnabled && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/3 ad-foil-sheen"
              />
            )}

            <div className="relative z-10 inline-flex items-center gap-1.5 text-[10.5px] font-extrabold ad-contrast-ink-primary opacity-85 tracking-wide">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {page.partnerCard.badge ||
                  (isHusbandRole ? 'حيلة صامتة مع زوجتك' : 'حيلة صامتة مع زوجكِ')}
              </span>
            </div>

            <h3 className="relative z-10 font-display-ar text-[16px] font-extrabold ad-contrast-ink-primary leading-[1.35] max-w-[24ch] [text-wrap:balance]">
              {page.partnerCard.title}
            </h3>

            <div className="relative z-10 w-36 h-[3.5px] rounded-full bg-black/[0.12] overflow-hidden">
              <span
                style={{
                  width: `${Math.max(scratchPct, 0)}%`,
                  backgroundColor: issue.accentHex,
                }}
                className="block h-full rounded-full transition-[width] duration-100"
              />
            </div>

            <span className="relative z-10 inline-flex items-center gap-1 text-[11.5px] font-extrabold ad-contrast-ink-warm">
              <span>
                {isHusbandRole
                  ? 'امسح الرقاقة الذهبية أو اضغط للكشف'
                  : 'امسحي الرقاقة الذهبية أو اضغطي للكشف'}
              </span>
              <ChevronLeft
                className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </button>
        ) : partnerExpanded ? (
          <article
            className={`relative w-full ad-contrast-silk rounded-[20px_6px_20px_6px] border border-[#D69A86]/45 px-4 py-4 text-right flex flex-col gap-3 ${
              motionEnabled ? 'ad-anim-content-swap' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/[0.07]">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span
                  style={{
                    backgroundColor: issue.accentHex,
                    borderColor: issue.accentHex,
                  }}
                  className="w-6 h-6 rounded-full border text-white inline-flex items-center justify-center shrink-0"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.7]" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm tracking-wide truncate">
                  {page.partnerCard.badge ||
                    (isHusbandRole ? 'همسة لزوجتك' : 'همسة لزوجكِ')}
                </span>
              </span>

              <button
                type="button"
                onClick={handleCloseWhisper}
                aria-label="إغلاق الهمسة"
                className="min-h-[38px] px-2.5 rounded-full bg-black/[0.05] hover:bg-black/[0.09] ad-contrast-ink-secondary inline-flex items-center gap-1 text-[11px] font-extrabold shrink-0 cursor-pointer transition-colors"
              >
                <span>طيّ الهمسة</span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="font-display-ar text-[16px] font-extrabold ad-contrast-ink-primary leading-[1.35] [text-wrap:balance]">
                {page.partnerCard.title}
              </h3>
              <span
                aria-hidden="true"
                className="h-px w-10 opacity-45"
                style={{ backgroundColor: issue.accentHex }}
              />
            </div>

            <RichEditorialText
              text={page.partnerCard.secretTrick}
              className="text-[12.5px] font-bold ad-contrast-ink-body leading-[1.9] [text-wrap:pretty]"
            />

            {/* Ready-to-Send Whisper Stationery Box with 4-Tone Selector */}
            <div className="rounded-[14px_5px_14px_5px] ad-atlas-cue-box p-3.5 flex flex-col gap-2.5">
              {tierWhispers && (
                <div
                  role="tablist"
                  aria-label="اختيار نبرة الهمسة"
                  className="grid grid-cols-4 gap-1 p-1 rounded-[10px_4px_10px_4px] ad-contrast-seg-track"
                >
                  {(
                    [
                      { id: 'original', label: 'الأساسية' },
                      { id: 'gentle', label: WHISPER_TIER_LABELS.gentle },
                      { id: 'warm', label: WHISPER_TIER_LABELS.warm },
                      { id: 'bold', label: WHISPER_TIER_LABELS.bold },
                    ] as const
                  ).map((opt) => {
                    const active = selectedTier === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          onTapFeedback?.();
                          setSelectedTier(opt.id);
                          setCopyStatus('idle');
                        }}
                        style={active ? { backgroundColor: issue.accentHex } : undefined}
                        className={`min-h-[36px] px-1 rounded-[8px_3px_8px_3px] text-[10px] font-extrabold truncate cursor-pointer transition-all ${
                          active
                            ? 'text-white shadow-sm'
                            : 'ad-contrast-ink-secondary opacity-85 hover:opacity-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <p
                key={selectedTier}
                className={`text-[13.5px] font-bold ad-contrast-ink-primary leading-[1.72] [text-wrap:pretty] ${
                  motionEnabled ? 'ad-anim-content-swap' : ''
                }`}
              >
                «{displayedWhisper}»
              </p>
            </div>

            <div className="pt-1 border-t border-black/[0.08] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyWhisper}
                className="min-h-[42px] px-3 rounded-[10px_4px_10px_4px] border border-[#D8B4C0]/70 ad-contrast-ink-primary text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-black/[0.03] transition-colors"
              >
                {copyStatus === 'copied' ? (
                  <Check className="w-3.5 h-3.5 ad-contrast-ink-warm stroke-[2.6]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {copyStatus === 'copied'
                    ? 'تم النسخ'
                    : copyStatus === 'failed'
                      ? 'تعذّر النسخ'
                      : 'نسخ الهمسة'}
                </span>
              </button>

              {onDiscussInChat && (
                <button
                  type="button"
                  onClick={handleShareWhisper}
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${issue.accentHex} 0%, #7C123F 100%)`,
                  }}
                  className="min-h-[42px] px-3.5 ad-cut-chip text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 shadow-[0_6px_16px_-8px_rgba(148,22,74,0.45)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                  <span>إرسال للدردشة</span>
                </button>
              )}
            </div>
          </article>
        ) : (
          <div
            className={`relative w-full ad-contrast-silk rounded-[20px_6px_20px_6px] px-4 py-3.5 text-right flex flex-col gap-2 ${
              motionEnabled ? 'ad-anim-content-swap' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2 w-full">
              <span className="inline-flex items-center gap-2 min-w-0">
                <span
                  style={{
                    backgroundColor: issue.accentHex,
                    borderColor: issue.accentHex,
                  }}
                  className="w-6 h-6 rounded-full border text-white inline-flex items-center justify-center shrink-0"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.7]" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-extrabold ad-contrast-ink-warm tracking-wide truncate">
                  {page.partnerCard.title}
                </span>
              </span>

              <button
                type="button"
                onClick={triggerRevealAndExpand}
                className="min-h-[40px] px-2.5 text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <span>فتح الهمسة</span>
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="pt-1 border-t border-black/[0.06] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleCopyWhisper}
                className="min-h-[40px] text-[11px] font-extrabold ad-contrast-ink-secondary hover:opacity-100 opacity-90 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copyStatus === 'copied' ? (
                  <Check className="w-3.5 h-3.5 ad-contrast-ink-warm" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {copyStatus === 'copied'
                    ? 'تم النسخ'
                    : copyStatus === 'failed'
                      ? 'تعذّر النسخ'
                      : 'نسخ الهمسة'}
                </span>
              </button>

              {tierWhispers && (
                <span className="text-[10px] font-bold ad-contrast-ink-warm opacity-75">
                  ٤ نبرات بالداخل
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function EditorialGentleIntention({
  issue,
  page,
  role,
  motionEnabled,
  onDiscussInChat,
  onTapFeedback,
}: {
  issue: MagazineIssue;
  page: MagazineCovenantContractPageData;
  role: DeviceRole;
  motionEnabled: boolean;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}) {
  const isHusbandRole = role === 'husband';
  const initialCov = loadMagazinePageUiState(page.id, role).covenant;

  const [activeRoleId, setActiveRoleId] = useState<string>(
    () =>
      (initialCov?.roleId && page.roles.some((r) => r.id === initialCov.roleId)
        ? initialCov.roleId
        : page.roles[0]?.id) ?? ''
  );
  const [selectedClauseIds, setSelectedClauseIds] = useState<string[]>(
    () => initialCov?.clauseIds ?? []
  );
  const [selectedSafeword, setSelectedSafeword] = useState<string>(
    () => initialCov?.safeword ?? page.safewords[0] ?? ''
  );
  const [selectedAftercare, setSelectedAftercare] = useState<string>(
    () => initialCov?.aftercare ?? page.aftercareRituals[0] ?? ''
  );
  const [touchedTabs, setTouchedTabs] = useState<Array<'role' | 'clauses' | 'safety'>>(() =>
    initialCov?.sealed
      ? ['role', 'clauses', 'safety']
      : [
          ...(initialCov?.roleId ? (['role'] as const) : []),
          ...(initialCov?.clauseIds && initialCov.clauseIds.length > 0
            ? (['clauses'] as const)
            : []),
          ...(initialCov?.safeword || initialCov?.aftercare ? (['safety'] as const) : []),
        ]
  );
  const [sealed, setSealed] = useState<boolean>(() => Boolean(initialCov?.sealed));
  const [expandedRow, setExpandedRow] = useState<'role' | 'clauses' | 'safety' | null>(null);
  const [showCertificateDetails, setShowCertificateDetails] = useState<boolean>(() =>
    Boolean(initialCov?.sealed)
  );
  const [contractCopyStatus, setContractCopyStatus] = useState<'idle' | 'copied' | 'failed'>(
    'idle'
  );
  const [sealScatterKey, setSealScatterKey] = useState(0);

  useEffect(() => {
    const saved = loadMagazinePageUiState(page.id, role).covenant;
    setActiveRoleId(
      (saved?.roleId && page.roles.some((r) => r.id === saved.roleId)
        ? saved.roleId
        : page.roles[0]?.id) ?? ''
    );
    setSelectedClauseIds(saved?.clauseIds ?? []);
    setSelectedSafeword(saved?.safeword ?? page.safewords[0] ?? '');
    setSelectedAftercare(saved?.aftercare ?? page.aftercareRituals[0] ?? '');
    setTouchedTabs(
      saved?.sealed
        ? ['role', 'clauses', 'safety']
        : [
            ...(saved?.roleId ? (['role'] as const) : []),
            ...(saved?.clauseIds && saved.clauseIds.length > 0 ? (['clauses'] as const) : []),
            ...(saved?.safeword || saved?.aftercare ? (['safety'] as const) : []),
          ]
    );
    setSealed(Boolean(saved?.sealed));
    setExpandedRow(null);
    setShowCertificateDetails(Boolean(saved?.sealed));
    setContractCopyStatus('idle');
    setSealScatterKey(0);
  }, [page.id, page.roles, page.clauses, page.safewords, page.aftercareRituals, role]);

  const activeRole = page.roles.find((r) => r.id === activeRoleId) ?? page.roles[0];
  const activeClauses = page.clauses.filter((c) => selectedClauseIds.includes(c.id));
  const greenClauseIds = useMemo(
    () => page.clauses.filter((c) => c.category === 'green').map((c) => c.id),
    [page.clauses]
  );
  const allGreenSelected =
    greenClauseIds.length > 0 && greenClauseIds.every((id) => selectedClauseIds.includes(id));

  const lensLabel = getEditorialLensLabel(page.kind, page.id);
  const hasRoleTouched = sealed || touchedTabs.includes('role');
  const hasClausesTouched = sealed || touchedTabs.includes('clauses');
  const hasSafetyTouched = sealed || touchedTabs.includes('safety');
  const readyCount = [hasRoleTouched, hasClausesTouched, hasSafetyTouched].filter(Boolean).length;

  const markTabTouched = (tab: 'role' | 'clauses' | 'safety') => {
    setTouchedTabs((prev) => (prev.includes(tab) ? prev : [...prev, tab]));
  };

  const toggleRow = (tab: 'role' | 'clauses' | 'safety') => {
    onTapFeedback?.();
    setExpandedRow((prev) => (prev === tab ? null : tab));
  };

  const persistCovenant = (patch: {
    roleId?: string;
    clauseIds?: string[];
    safeword?: string;
    aftercare?: string;
    sealed?: boolean;
  }) => {
    saveMagazinePageUiState(
      page.id,
      {
        covenant: {
          roleId: patch.roleId ?? activeRoleId,
          clauseIds: patch.clauseIds ?? selectedClauseIds,
          safeword: patch.safeword ?? selectedSafeword,
          aftercare: patch.aftercare ?? selectedAftercare,
          sealed: patch.sealed ?? sealed,
        },
      },
      role
    );
  };

  const toggleClause = (id: string) => {
    onTapFeedback?.();
    markTabTouched('clauses');
    setSelectedClauseIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      persistCovenant({ clauseIds: next });
      return next;
    });
  };

  const handleEnableGreenClauses = () => {
    onTapFeedback?.();
    markTabTouched('clauses');
    const merged = Array.from(new Set([...selectedClauseIds, ...greenClauseIds]));
    setSelectedClauseIds(merged);
    persistCovenant({ clauseIds: merged });
  };

  const contractSummaryText = [
    `ميثاق «${issue.title}»`,
    activeRole ? `الدور المختار: ${activeRole.title} (${activeRole.badge})` : '',
    activeClauses.length > 0
      ? `البنود المفعّلة: ${activeClauses.map((c) => c.label).join(' · ')}`
      : 'البنود المفعّلة: دفء وتمهيد حر بلا التزام محدد',
    selectedSafeword ? `كلمة الأمان: «${selectedSafeword}»` : '',
    selectedAftercare ? `طقس الاحتواء بعد اللعب: ${selectedAftercare}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleSeal = () => {
    onTapFeedback?.();
    setSealed(true);
    setExpandedRow(null);
    setShowCertificateDetails(true);
    setTouchedTabs(['role', 'clauses', 'safety']);
    if (motionEnabled) {
      setSealScatterKey((k) => k + 1);
    }
    persistCovenant({ sealed: true });
  };

  const handleUnsealToEdit = () => {
    onTapFeedback?.();
    setSealed(false);
    setShowCertificateDetails(false);
    setExpandedRow('role');
    persistCovenant({ sealed: false });
  };

  const handleCopyContract = async () => {
    onTapFeedback?.();
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(contractSummaryText);
      setContractCopyStatus('copied');
      window.setTimeout(() => setContractCopyStatus('idle'), 2000);
    } catch {
      setContractCopyStatus('failed');
      window.setTimeout(() => setContractCopyStatus('idle'), 2200);
    }
  };

  const handleShareContract = () => {
    if (!onDiscussInChat) return;
    onTapFeedback?.();
    onDiscussInChat({
      text: contractSummaryText,
      cardRef: {
        kind: 'magazine',
        title: `${issue.title} · ${activeRole?.title ?? 'ميثاق الأمسية'}`,
        subtitle: contractSummaryText,
        badge: issue.numberArabic,
        accentHex: issue.accentHex,
        modeId: 'mode-magazine',
        itemId: issue.id,
      },
    });
  };

  const ledgerRows: Array<{
    id: 'role' | 'clauses' | 'safety';
    num: string;
    label: string;
    summary: string;
    meta: string;
    done: boolean;
  }> = [
    {
      id: 'role',
      num: '١',
      label: 'المسار والدور',
      summary: hasRoleTouched && activeRole
        ? activeRole.title
        : isHusbandRole
          ? 'اختر إيقاع الأمسية أو الدور'
          : 'اختاري إيقاع الأمسية أو الدور',
      meta: hasRoleTouched && activeRole ? activeRole.badge : `${toArabicDigits(page.roles.length)} خيارات`,
      done: hasRoleTouched,
    },
    {
      id: 'clauses',
      num: '٢',
      label: 'بنود المساحة الآمنة',
      summary:
        selectedClauseIds.length > 0
          ? activeClauses[0]?.label ?? 'تم تحديد بنود الليلة'
          : hasClausesTouched
            ? 'دفء وتمهيد حر بلا التزام محدد'
            : isHusbandRole
              ? 'فعّل الحدود التي تمنحكما الطمأنينة'
              : 'فعّلي الحدود التي تمنحكِ الطمأنينة',
      meta:
        selectedClauseIds.length > 0
          ? `${toArabicDigits(selectedClauseIds.length)} / ${toArabicDigits(page.clauses.length)}`
          : `${toArabicDigits(page.clauses.length)} بنود`,
      done: hasClausesTouched,
    },
    {
      id: 'safety',
      num: '٣',
      label: 'كلمة الأمان والاحتواء',
      summary:
        hasSafetyTouched && selectedSafeword
          ? `«${selectedSafeword}»`
          : isHusbandRole
            ? 'حدّد إشارة التوقّف وطقس الاحتواء'
            : 'حدّدي إشارة التوقّف وطقس الاحتواء',
      meta: hasSafetyTouched && selectedAftercare ? 'مؤمّن' : 'الأمان',
      done: hasSafetyTouched,
    },
  ];

  return (
    <section
      data-mag-page-id={page.id}
      className="relative overflow-hidden ad-cut-card ad-atelier-mat ad-mag-card-sheet border ps-5 pe-4 py-3.5 sm:ps-6 sm:pe-5 sm:py-4 flex flex-col gap-3 text-right"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-3 z-10 ad-book-spine-edge"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[6px] ad-ornate-card-ring"
      />
      {motionEnabled && sealScatterKey > 0 && (
        <CenterRoseScatterOverlay
          scatterKey={sealScatterKey}
          variant="qissasa"
          accentHex={issue.accentHex}
          zIndexClass="z-20"
        />
      )}

      {/* Quiet Editorial Kicker */}
      <header className="relative z-10 flex items-center justify-between gap-2 text-[10.5px] font-bold">
        <div className="min-w-0 truncate flex items-center gap-1.5 ad-contrast-ink-warm">
          <span className="truncate">{page.sectionTag}</span>
          <span aria-hidden="true" className="opacity-45">
            ·
          </span>
          <span className="truncate opacity-80">{lensLabel}</span>
        </div>
        <span className="shrink-0 tabular-nums-ar ad-contrast-ink-secondary inline-flex items-center gap-1">
          {sealed ? (
            <>
              <Check className="w-3 h-3 ad-contrast-ink-warm stroke-[2.8]" aria-hidden="true" />
              <span className="ad-contrast-ink-warm">مختوم</span>
            </>
          ) : readyCount > 0 ? (
            <span>
              جُهِّز {toArabicDigits(readyCount)} / ٣
            </span>
          ) : (
            <span>مسودة · ٣ فصول</span>
          )}
        </span>
      </header>

      {/* Centered Title & Full Subtitle */}
      <div className="relative z-10 text-center px-1">
        <h2 className="font-display-ar text-[clamp(1.12rem,4.3vw,1.38rem)] font-extrabold ad-contrast-ink-primary leading-[1.3] [text-wrap:balance]">
          {page.title}
        </h2>
        <p className="text-[11.5px] leading-[1.52] ad-contrast-ink-secondary mt-1 [text-wrap:pretty]">
          {page.subtitle}
        </p>
      </div>

      {/* Luminous Vellum Couture Deed — Inline Accordion Editor + Inline Certificate */}
      <div
        data-no-deck-swipe="true"
        className={`relative z-10 overflow-hidden rounded-[20px_6px_20px_6px] ad-covenant-deed ${
          sealed ? 'ad-covenant-deed-sealed' : ''
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 320 200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-45"
        >
          <path d="M12 24 V12 H24" fill="none" stroke="#C88B86" strokeWidth="1" />
          <path d="M296 12 H308 V24" fill="none" stroke="#C88B86" strokeWidth="1" />
          <path d="M12 176 V188 H24" fill="none" stroke="#C88B86" strokeWidth="1" />
          <path d="M296 188 H308 V176" fill="none" stroke="#C88B86" strokeWidth="1" />
        </svg>

        {/* Subtle deed crest line */}
        <div className="relative px-3.5 pt-2.5 pb-2 flex items-center justify-between gap-2 border-b border-[#D8A5B0]/30">
          <span className="text-[10.5px] font-extrabold tracking-wide ad-contrast-ink-warm inline-flex items-center gap-1.5">
            <ScrollText className="w-3.5 h-3.5 opacity-85" aria-hidden="true" />
            <span>وثيقة التراضي والخصوصية</span>
          </span>
          <span className="text-[10px] font-bold ad-contrast-ink-secondary tabular-nums-ar">
            {issue.numberArabic}
          </span>
        </div>

        {/* 3 Interactive Inline Accordion Charter Ledger Rows */}
        <div className="relative divide-y divide-[#D8A5B0]/25">
          {ledgerRows.map((row) => {
            const isRowOpen = expandedRow === row.id;
            return (
              <div key={row.id} className="flex flex-col">
                <button
                  type="button"
                  aria-expanded={isRowOpen}
                  onClick={() => toggleRow(row.id)}
                  className="w-full min-h-[54px] px-3.5 py-2.5 text-right flex items-center justify-between gap-2.5 ad-covenant-row cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span
                      aria-hidden="true"
                      className={`w-6 h-6 rounded-full border text-[10.5px] font-extrabold tabular-nums-ar flex items-center justify-center shrink-0 transition-colors ${
                        row.done
                          ? 'border-[#B82864] bg-[#B82864] text-white'
                          : 'border-[#D4A0A8]/70 ad-contrast-ink-secondary bg-white/40'
                      }`}
                    >
                      {row.done ? (
                        <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                      ) : (
                        row.num
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[10.5px] font-bold ad-contrast-ink-warm leading-tight">
                        {row.label}
                      </span>
                      <span
                        className={`block text-[12px] leading-snug mt-0.5 ${
                          row.done
                            ? 'font-extrabold ad-contrast-ink-primary'
                            : 'font-semibold ad-contrast-ink-secondary'
                        }`}
                      >
                        {row.summary}
                      </span>
                    </div>
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold ad-contrast-ink-secondary">
                    <span className="tabular-nums-ar max-w-[78px] truncate">{row.meta}</span>
                    <ChevronLeft
                      className={`w-3.5 h-3.5 opacity-70 transition-transform duration-200 ${
                        isRowOpen ? '-rotate-90' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </button>

                {isRowOpen && (
                  <div
                    className={`px-3.5 pb-3.5 pt-2 bg-black/[0.015] border-t border-[#D8A5B0]/25 flex flex-col gap-2.5 ${
                      motionEnabled ? 'ad-anim-content-swap' : ''
                    }`}
                  >
                    {row.id === 'role' && (
                      <>
                        <p className="text-[11.5px] font-semibold ad-contrast-ink-secondary leading-[1.5]">
                          {isHusbandRole
                            ? 'اختر مسار الأمسية الذي يمنحكما أكبر قدر من الراحة والتناغم:'
                            : 'اختاري مسار الأمسية الذي يمنحكِ أكبر قدر من الراحة والتناغم:'}
                        </p>
                        <div className="flex flex-col gap-2">
                          {page.roles.map((covRole) => {
                            const isSelected = covRole.id === activeRole?.id && hasRoleTouched;
                            return (
                              <button
                                key={covRole.id}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => {
                                  onTapFeedback?.();
                                  markTabTouched('role');
                                  setActiveRoleId(covRole.id);
                                  persistCovenant({ roleId: covRole.id });
                                }}
                                className={`w-full min-h-[48px] p-3 rounded-[13px_4px_13px_4px] text-right flex items-start justify-between gap-2.5 cursor-pointer ${
                                  isSelected ? 'ad-covenant-choice-active' : 'ad-covenant-choice'
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <span className="text-[10px] font-extrabold ad-contrast-ink-warm block">
                                    {covRole.badge}
                                  </span>
                                  <h4 className="font-display-ar text-[14px] font-extrabold ad-contrast-ink-primary leading-snug mt-0.5">
                                    {covRole.title}
                                  </h4>
                                  <p className="text-[11.5px] leading-[1.52] ad-contrast-ink-body mt-0.5">
                                    {covRole.subtitle}
                                  </p>
                                </div>
                                <span
                                  aria-hidden="true"
                                  className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 mt-1 ${
                                    isSelected
                                      ? 'bg-[#B82864] border-[#B82864] text-white'
                                      : 'border-[#D4A0A8]/80'
                                  }`}
                                >
                                  {isSelected && <Check className="w-3 h-3 stroke-[2.8]" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              onTapFeedback?.();
                              markTabTouched('role');
                              setExpandedRow('clauses');
                            }}
                            style={{ color: issue.accentHex }}
                            className="min-h-[40px] px-2 text-[11.5px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>التالي: بنود المساحة الآمنة</span>
                            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </>
                    )}

                    {row.id === 'clauses' && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold ad-contrast-ink-secondary tabular-nums-ar">
                            مفعّل {toArabicDigits(selectedClauseIds.length)} من{' '}
                            {toArabicDigits(page.clauses.length)}
                          </span>
                          {greenClauseIds.length > 0 && !allGreenSelected && (
                            <button
                              type="button"
                              onClick={handleEnableGreenClauses}
                              className="min-h-[38px] px-2 text-[11px] font-extrabold ad-contrast-ink-warm underline underline-offset-2 cursor-pointer"
                            >
                              تفعيل البنود الخضراء
                            </button>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          {page.clauses.map((clause) => {
                            const isChecked = selectedClauseIds.includes(clause.id);
                            return (
                              <button
                                key={clause.id}
                                type="button"
                                aria-pressed={isChecked}
                                onClick={() => toggleClause(clause.id)}
                                className={`w-full min-h-[46px] px-3 py-2.5 rounded-[12px_4px_12px_4px] text-right flex items-start gap-2.5 cursor-pointer ${
                                  isChecked ? 'ad-covenant-choice-active' : 'ad-covenant-choice'
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`w-4.5 h-4.5 rounded-[5px] border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                    isChecked
                                      ? 'bg-[#B82864] border-[#B82864] text-white'
                                      : 'border-[#D4A0A8]/80'
                                  }`}
                                >
                                  {isChecked && <Check className="w-3 h-3 stroke-[2.8]" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <span className="block text-[12px] font-bold ad-contrast-ink-primary leading-[1.48]">
                                    {clause.label}
                                  </span>
                                  <span
                                    className={`block text-[10px] font-extrabold mt-0.5 ${
                                      clause.category === 'green'
                                        ? 'ad-covenant-cat-green'
                                        : 'ad-covenant-cat-yellow'
                                    }`}
                                  >
                                    {clause.category === 'green'
                                      ? 'نطاق أخضر · مريح وآمن'
                                      : 'نطاق أصفر · بتمهيد وتدرّج'}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onTapFeedback?.();
                              setExpandedRow('role');
                            }}
                            className="min-h-[40px] px-2 text-[11px] font-bold ad-contrast-ink-secondary inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>السابق</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onTapFeedback?.();
                              markTabTouched('clauses');
                              setExpandedRow('safety');
                            }}
                            style={{ color: issue.accentHex }}
                            className="min-h-[40px] px-2 text-[11.5px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>التالي: كلمة الأمان والاحتواء</span>
                            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </>
                    )}

                    {row.id === 'safety' && (
                      <>
                        {page.safewords.length > 0 && (
                          <div className="flex flex-col gap-1.5">
                            <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                              كلمة الأمان الفورية
                            </span>
                            <div className="flex flex-wrap gap-2">
                              {page.safewords.map((word) => {
                                const isActive = word === selectedSafeword && hasSafetyTouched;
                                return (
                                  <button
                                    key={word}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => {
                                      onTapFeedback?.();
                                      markTabTouched('safety');
                                      setSelectedSafeword(word);
                                      persistCovenant({ safeword: word });
                                    }}
                                    className={`min-h-[40px] px-3.5 rounded-[10px_4px_10px_4px] text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                                      isActive
                                        ? 'ad-covenant-choice-active ad-contrast-ink-primary'
                                        : 'ad-covenant-choice ad-contrast-ink-secondary'
                                    }`}
                                  >
                                    {isActive && (
                                      <Check
                                        className="w-3.5 h-3.5 ad-contrast-ink-warm stroke-[2.8]"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span>«{word}»</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {page.aftercareRituals.length > 0 && (
                          <div className="flex flex-col gap-1.5 pt-0.5">
                            <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                              طقس الاحتواء بعد اللعب
                            </span>
                            <div className="flex flex-col gap-2">
                              {page.aftercareRituals.map((ritual) => {
                                const isActive = ritual === selectedAftercare && hasSafetyTouched;
                                return (
                                  <button
                                    key={ritual}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => {
                                      onTapFeedback?.();
                                      markTabTouched('safety');
                                      setSelectedAftercare(ritual);
                                      persistCovenant({ aftercare: ritual });
                                    }}
                                    className={`w-full min-h-[44px] px-3 py-2.5 rounded-[12px_4px_12px_4px] text-right flex items-center justify-between gap-2 text-[12px] font-bold cursor-pointer ${
                                      isActive
                                        ? 'ad-covenant-choice-active ad-contrast-ink-primary'
                                        : 'ad-covenant-choice ad-contrast-ink-body'
                                    }`}
                                  >
                                    <span className="leading-snug">{ritual}</span>
                                    <span
                                      aria-hidden="true"
                                      className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center shrink-0 ${
                                        isActive
                                          ? 'bg-[#B82864] border-[#B82864] text-white'
                                          : 'border-[#D4A0A8]/80'
                                      }`}
                                    >
                                      {isActive && <Check className="w-3 h-3 stroke-[3]" />}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onTapFeedback?.();
                              setExpandedRow('clauses');
                            }}
                            className="min-h-[40px] px-2 text-[11px] font-bold ad-contrast-ink-secondary inline-flex items-center gap-1 cursor-pointer"
                          >
                            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>السابق</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              onTapFeedback?.();
                              markTabTouched('safety');
                              setExpandedRow(null);
                            }}
                            style={{ color: issue.accentHex }}
                            className="min-h-[40px] px-2 text-[11.5px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>إتمام البنود</span>
                            <Check className="w-3.5 h-3.5 stroke-[2.6]" aria-hidden="true" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Signature & Seal Footer Strip — Inline Sealed Certificate View */}
        {!sealed ? (
          <div className="relative px-3.5 py-3 border-t border-[#D8A5B0]/30 bg-white/25">
            <button
              type="button"
              onClick={handleSeal}
              style={{
                backgroundImage: `linear-gradient(135deg, ${issue.accentHex} 0%, #7C123F 100%)`,
              }}
              className={`w-full min-h-[46px] px-4 rounded-[14px_5px_14px_5px] text-white text-[12.5px] font-extrabold flex items-center justify-center gap-2 shadow-[0_10px_22px_-10px_rgba(148,22,74,0.48)] hover:brightness-105 active:scale-[0.985] transition-all cursor-pointer ${
                motionEnabled ? 'ad-shimmer-btn' : ''
              }`}
            >
              <Stamp className="w-4 h-4 text-[#FFE4BC]" aria-hidden="true" />
              <span>{page.sealButtonLabel}</span>
            </button>
          </div>
        ) : (
          <div className="relative px-3.5 py-3 border-t border-[#D8A5B0]/35 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <WaxSealCrest
                  stamped
                  accentHex={issue.accentHex}
                  className={`w-10 h-10 shrink-0 ${motionEnabled ? 'ad-wax-stamped' : ''}`}
                />
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-[11.5px] font-extrabold ad-contrast-ink-primary">
                    <ShieldCheck
                      className="w-4 h-4 ad-contrast-ink-warm shrink-0"
                      aria-hidden="true"
                    />
                    <span>مختوم بالتراضي والخصوصية</span>
                  </span>
                  <button
                    type="button"
                    aria-expanded={showCertificateDetails}
                    onClick={() => {
                      onTapFeedback?.();
                      setShowCertificateDetails((prev) => !prev);
                    }}
                    className="min-h-[34px] text-[11px] font-bold ad-contrast-ink-warm underline underline-offset-2 cursor-pointer inline-flex items-center gap-0.5"
                  >
                    <span>
                      {showCertificateDetails ? 'إخفاء تفاصيل الوثيقة' : 'عرض الوثيقة كاملة'}
                    </span>
                    <ChevronLeft
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        showCertificateDetails ? '-rotate-90' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            </div>

            {showCertificateDetails && (
              <div
                className={`rounded-[14px_5px_14px_5px] ad-contrast-silk border border-[#D69A86]/40 p-3.5 flex flex-col gap-2.5 ${
                  motionEnabled ? 'ad-anim-content-swap' : ''
                }`}
              >
                {activeRole && (
                  <div className="rounded-[12px_4px_12px_4px] ad-atlas-cue-box p-2.5">
                    <span className="text-[10px] font-extrabold ad-contrast-ink-warm block">
                      المسار والدور المختار
                    </span>
                    <p className="font-display-ar text-[14px] font-extrabold ad-contrast-ink-primary mt-0.5">
                      {activeRole.title}
                      <span className="text-[11px] font-bold ad-contrast-ink-warm mr-1.5">
                        · {activeRole.badge}
                      </span>
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                    البنود المعتمدة لهذه الليلة
                  </span>
                  {activeClauses.length > 0 ? (
                    <ul className="flex flex-col gap-1.5 text-[11.5px] ad-contrast-ink-body font-bold leading-[1.78]">
                      {activeClauses.map((clause) => (
                        <li key={clause.id} className="flex items-start gap-2">
                          <Check
                            className="w-3.5 h-3.5 ad-contrast-ink-warm stroke-[2.8] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span className="leading-[1.5]">{clause.label}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[12px] ad-contrast-ink-secondary">
                      دفء وتمهيد حر بلا التزام إضافي الليلة.
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-black/[0.08] flex flex-col gap-1.5 text-[12px]">
                  {selectedSafeword && (
                    <p className="ad-contrast-ink-primary font-bold">
                      كلمة الأمان:{' '}
                      <span className="ad-contrast-ink-warm font-extrabold">
                        «{selectedSafeword}»
                      </span>
                    </p>
                  )}
                  {selectedAftercare && (
                    <p className="ad-contrast-ink-primary font-bold">
                      طقس الاحتواء:{' '}
                      <span className="ad-contrast-ink-body font-bold">
                        {selectedAftercare}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleUnsealToEdit}
                className="min-h-[42px] px-3 rounded-[10px_4px_10px_4px] border border-[#D8A5B0]/70 ad-contrast-ink-secondary text-[11px] font-bold cursor-pointer hover:bg-black/[0.03]"
              >
                تعديل
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyContract()}
                  aria-label="نسخ الميثاق"
                  className="min-h-[42px] px-3 rounded-[10px_4px_10px_4px] border border-[#D8A5B0]/70 ad-contrast-ink-primary text-[11.5px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer hover:bg-black/[0.03] transition-colors"
                >
                  {contractCopyStatus === 'copied' ? (
                    <Check
                      className="w-3.5 h-3.5 ad-contrast-ink-warm stroke-[2.6]"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{contractCopyStatus === 'copied' ? 'نُسخ' : 'نسخ'}</span>
                </button>
                {onDiscussInChat && (
                  <button
                    type="button"
                    onClick={handleShareContract}
                    style={{
                      backgroundImage: `linear-gradient(135deg, ${issue.accentHex} 0%, #7C123F 100%)`,
                    }}
                    className="min-h-[42px] px-3.5 rounded-[10px_4px_10px_4px] text-white text-[11.5px] font-extrabold inline-flex items-center gap-1.5 shadow-[0_6px_14px_-8px_rgba(148,22,74,0.48)] cursor-pointer hover:brightness-105 transition-all"
                  >
                    <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                    <span>إرسال</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quiet Closing Blessing Whisper */}
      <p className="relative z-10 text-center text-[11.5px] leading-[1.52] font-semibold ad-contrast-ink-warm px-1">
        <Sparkles className="w-3.5 h-3.5 inline ml-1 opacity-80" aria-hidden="true" />
        <span>{page.closingBlessing}</span>
      </p>
    </section>
  );
}

export function EditorialIssueArticle({
  issue,
  role = 'wife',
  initialPageId = null,
  onActivePageChange,
  onCloseToShelf,
  isFavorite = false,
  onToggleFavorite,
  nextIssue = null,
  onExploreRealms,
  moodChoicesByIssue,
  revealedScratchIds = [],
  onRevealScratch,
  onSelectMoodChoice,
  onDiscussInChat,
  allIssues,
  fantasyChapters,
  onOpenIssue,
  onOpenFantasyScene,
  onTapFeedback,
  motionEnabled = true,
}: {
  issue: MagazineIssue;
  role?: DeviceRole;
  initialPageId?: string | null;
  onActivePageChange?: (pageId: string, issuePageIds: readonly string[]) => void;
  onCloseToShelf?: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  nextIssue?: MagazineIssue | null;
  onExploreRealms?: () => void;
  moodChoicesByIssue?: Record<string, string>;
  revealedScratchIds?: string[];
  onRevealScratch?: (scratchId: string) => void;
  onSelectMoodChoice: (pageId: string, choiceId: string) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  allIssues?: MagazineIssue[];
  fantasyChapters?: FantasyChapter[];
  onOpenIssue?: (issueId: string, pageId?: string) => void;
  onOpenFantasyScene?: (sceneId?: string) => void;
  onTapFeedback?: () => void;
  motionEnabled?: boolean;
}) {
  const isHusbandRole = role === 'husband';
  const orderedPages = useMemo(
    () =>
      [...issue.pages].sort(
        (a, b) => PAGE_READING_ARC_ORDER[a.kind] - PAGE_READING_ARC_ORDER[b.kind]
      ),
    [issue.pages]
  );

  const orderedPageIds = useMemo(() => orderedPages.map((p) => p.id), [orderedPages]);

  const discovery = useMemo(() => getDiscoveryForIssue(issue.id), [issue.id]);
  const issueTrack = useMemo(() => getTrackForTopicId(issue.id), [issue.id]);

  const relatedIssues = useMemo(() => {
    if (!discovery || !allIssues || !onOpenIssue) return [];
    const byId = new Map(allIssues.map((it) => [it.id, it]));
    return discovery.relatedIssueIds
      .map((id) => byId.get(id))
      .filter((it): it is MagazineIssue => Boolean(it));
  }, [discovery, allIssues, onOpenIssue]);

  const relatedFantasies = useMemo(() => {
    if (!discovery || !fantasyChapters || !onOpenFantasyScene) return [];
    const byId = new Map<string, FantasyScene>();
    for (const ch of fantasyChapters) {
      for (const sc of ch.scenes) {
        byId.set(sc.id, sc);
      }
    }
    return discovery.relatedFantasyIds
      .map((id) => byId.get(id))
      .filter((sc): sc is FantasyScene => Boolean(sc));
  }, [discovery, fantasyChapters, onOpenFantasyScene]);

  const hasDiscovery = Boolean(
    discovery && (relatedFantasies.length > 0 || relatedIssues.length > 0)
  );

  type IssueDeckCard =
    | { key: string; kind: 'page'; page: MagazinePageData }
    | { key: string; kind: 'discovery' };

  const deckCards: IssueDeckCard[] = useMemo(() => {
    const cards: IssueDeckCard[] = orderedPages.map((page) => ({
      key: page.id,
      kind: 'page',
      page,
    }));
    if (hasDiscovery) {
      cards.push({ key: `${issue.id}-discovery`, kind: 'discovery' });
    }
    return cards;
  }, [orderedPages, hasDiscovery, issue.id]);

  const [activeCardIndex, setActiveCardIndex] = useState<number>(() => {
    if (initialPageId) {
      const idx = orderedPages.findIndex((p) => p.id === initialPageId);
      if (idx >= 0) return idx;
    }
    return 0;
  });
  const [showIndex, setShowIndex] = useState(false);
  const [openedCardKeys, setOpenedCardKeys] = useState<Set<string>>(() => new Set());
  const [cardNavDir, setCardNavDir] = useState<'next' | 'prev' | null>(null);
  const [ambientOn, setAmbientOn] = useState(false);
  const [finaleScatterKey, setFinaleScatterKey] = useState(0);
  const { breathOpen, setBreathOpen, cycleSecond } = useBreathingCoach();

  const cardViewportRef = useRef<HTMLDivElement | null>(null);
  const deckSwipeRef = useRef<{ x: number; y: number } | null>(null);
  const celebratedIssueRef = useRef<string | null>(null);

  useEffect(() => {
    setCardNavDir(null);
    setShowIndex(false);
    setOpenedCardKeys(new Set());
    setFinaleScatterKey(0);
    celebratedIssueRef.current = null;
    if (initialPageId) {
      const idx = orderedPages.findIndex((p) => p.id === initialPageId);
      if (idx >= 0) {
        setActiveCardIndex(idx);
        return;
      }
    }
    setActiveCardIndex(0);
  }, [issue.id, initialPageId, orderedPages]);

  const indexEntries: IssueIndexEntry[] = useMemo(() => {
    const items: IssueIndexEntry[] = [];
    deckCards.forEach((card, idx) => {
      if (card.kind === 'page') {
        if (card.page.kind === 'cover') return;
        const meta = buildPageIndexMeta(
          card.page,
          getEditorialLensLabel(card.page.kind, card.page.id)
        );
        items.push({
          key: card.key,
          cardIndex: idx,
          kind: 'page',
          page: card.page,
          ...meta,
        });
      } else {
        items.push({
          key: card.key,
          cardIndex: idx,
          kind: 'discovery',
          title: 'مواضيع متّصلة وخيالات مختارة',
          subtitle: 'اختيارات إضافية مرتبطة بهذا العدد وتمرين تأمّل ختامي',
          sectionTag: 'امتداد العدد',
          lensLabel: 'اكتشاف اختياري',
        });
      }
    });
    return items;
  }, [deckCards]);

  const safeCardIndex = Math.min(Math.max(activeCardIndex, 0), Math.max(deckCards.length - 1, 0));
  const currentCard = deckCards[safeCardIndex] ?? null;

  useEffect(() => {
    cardViewportRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [safeCardIndex, showIndex, issue.id]);

  useEffect(() => {
    if (
      motionEnabled &&
      !showIndex &&
      deckCards.length > 1 &&
      safeCardIndex === deckCards.length - 1 &&
      celebratedIssueRef.current !== issue.id
    ) {
      celebratedIssueRef.current = issue.id;
      setFinaleScatterKey((k) => k + 1);
    }
  }, [motionEnabled, showIndex, deckCards.length, safeCardIndex, issue.id]);

  useEffect(() => {
    if (!showIndex && currentCard?.kind === 'page' && onActivePageChange) {
      onActivePageChange(currentCard.page.id, orderedPageIds);
    }
  }, [showIndex, currentCard, orderedPageIds, onActivePageChange]);

  useEffect(() => {
    if (showIndex || safeCardIndex === 0 || !currentCard) return;
    setOpenedCardKeys((prev) => {
      if (prev.has(currentCard.key)) return prev;
      const next = new Set(prev);
      next.add(currentCard.key);
      return next;
    });
  }, [showIndex, safeCardIndex, currentCard]);

  const goToCard = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= deckCards.length || (nextIdx === safeCardIndex && !showIndex)) {
      return;
    }
    onTapFeedback?.();
    setShowIndex(false);
    setCardNavDir(nextIdx > safeCardIndex ? 'next' : 'prev');
    setActiveCardIndex(nextIdx);
  };

  const openIndex = () => {
    onTapFeedback?.();
    setShowIndex(true);
  };

  const closeIndexToCover = () => {
    onTapFeedback?.();
    setShowIndex(false);
    setCardNavDir('prev');
    setActiveCardIndex(0);
  };

  const openChapterFromIndex = (cardIndex: number) => {
    onTapFeedback?.();
    setShowIndex(false);
    setCardNavDir('next');
    setActiveCardIndex(cardIndex);
  };

  const renderSection = (page: MagazinePageData) => {
    switch (page.kind) {
      case 'cover':
        return (
          <EditorialCoverLead
            issue={issue}
            page={page}
            chapterCount={indexEntries.length}
            onOpenIndex={indexEntries.length > 0 ? openIndex : undefined}
          />
        );
      case 'xray-lens':
        return (
          <EditorialXRayEssay
            page={page}
            accentHex={issue.accentHex}
            role={role}
            motionEnabled={motionEnabled}
            onTapFeedback={onTapFeedback}
          />
        );
      case 'curtain-slider':
        return (
          <EditorialContrastEssay
            page={page}
            accentHex={issue.accentHex}
            role={role ?? undefined}
            motionEnabled={motionEnabled}
            onTapFeedback={onTapFeedback}
          />
        );
      case 'hotspot-map':
        return (
          <EditorialAnatomyEssay
            page={page}
            accentHex={issue.accentHex}
            role={role ?? undefined}
            motionEnabled={motionEnabled}
            onTapFeedback={onTapFeedback}
          />
        );
      case 'sensory-panels':
        return (
          <EditorialSensoryMoodEssay
            page={page}
            accentHex={issue.accentHex}
            isHusbandRole={isHusbandRole}
            selectedMoodId={moodChoicesByIssue?.[page.id] ?? moodChoicesByIssue?.[issue.id]}
            motionEnabled={motionEnabled}
            onSelectMoodChoice={(choiceId) => onSelectMoodChoice(page.id, choiceId)}
            onTapFeedback={onTapFeedback}
          />
        );
      case 'wax-seal':
        return (
          <EditorialConfessionQuote
            issue={issue}
            page={page}
            role={role}
            motionEnabled={motionEnabled}
            onDiscussInChat={onDiscussInChat}
            onTapFeedback={onTapFeedback}
          />
        );
      case 'branching-story':
        return (
          <EditorialSceneNarrative
            issue={issue}
            page={page}
            role={role}
            motionEnabled={motionEnabled}
            onDiscussInChat={onDiscussInChat}
            onTapFeedback={onTapFeedback}
          />
        );
      case 'scratch-cards':
        return (
          <EditorialSparksTakeaway
            issue={issue}
            page={page}
            isHusbandRole={isHusbandRole}
            isPartnerRevealed={revealedScratchIds.includes(page.partnerCard.id)}
            motionEnabled={motionEnabled}
            onRevealScratch={onRevealScratch}
            onDiscussInChat={onDiscussInChat}
            onTapFeedback={onTapFeedback}
          />
        );
      case 'covenant-contract':
        return (
          <EditorialGentleIntention
            issue={issue}
            page={page}
            role={role}
            motionEnabled={motionEnabled}
            onDiscussInChat={onDiscussInChat}
            onTapFeedback={onTapFeedback}
          />
        );
    }
  };

  const isFirstCard = safeCardIndex === 0;
  const isLastCard = safeCardIndex >= deckCards.length - 1;
  const cardMotionClass = motionEnabled
    ? cardNavDir === 'next'
      ? 'ad-anim-card-next'
      : cardNavDir === 'prev'
        ? 'ad-anim-card-prev'
        : 'ad-anim-content-swap'
    : '';

  return (
    <article
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          goToCard(safeCardIndex + 1);
        } else if (e.key === 'ArrowRight') {
          goToCard(safeCardIndex - 1);
        }
      }}
      className="flex-1 min-h-0 flex flex-col gap-2"
      aria-label={issue.title}
    >
      {/* Slim Top Navigation, Breathing Coach & Bookmark Strip */}
      <div className="shrink-0 -my-1 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {onCloseToShelf && (
            <button
              type="button"
              onClick={onCloseToShelf}
              aria-label="العودة لرف الأعداد"
              className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
            >
              <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#D8B4C0]/70 ad-contrast-ink-primary group-hover:border-[#D6286C] text-[11px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap">
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span>الأعداد</span>
              </span>
            </button>
          )}
          {showIndex ? (
            <button
              type="button"
              onClick={closeIndexToCover}
              aria-label="العودة لغلاف العدد"
              className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
            >
              <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#D8B4C0]/70 ad-contrast-ink-warm group-hover:border-[#D6286C] text-[11px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap">
                <span>الغلاف</span>
              </span>
            </button>
          ) : (
            !isFirstCard &&
            indexEntries.length > 0 && (
              <button
                type="button"
                onClick={openIndex}
                aria-label="فتح فهرس العدد"
                className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
              >
                <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#D8B4C0]/70 ad-contrast-ink-warm group-hover:border-[#D6286C] text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors whitespace-nowrap">
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>الفهرس</span>
                </span>
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
          {!showIndex && !isFirstCard && (
            <span className="px-1.5 text-[11.5px] font-extrabold ad-contrast-ink-warm tabular-nums-ar shrink-0">
              {toArabicDigits(safeCardIndex)} / {toArabicDigits(indexEntries.length)}
            </span>
          )}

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

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onToggleFavorite();
              }}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `إزالة ${issue.title} من المفضلة`
                  : `حفظ ${issue.title} في المفضلة`
              }
              className="min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer shrink-0 group"
            >
              <span
                className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                  isFavorite
                    ? 'bg-[#D6286C] border-[#D6286C] text-white'
                    : 'ad-keycap border-[#D8B4C0]/70 ad-contrast-ink-secondary group-hover:border-[#D6286C]'
                }`}
              >
                {isFavorite ? (
                  <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>
            </button>
          )}
        </div>
      </div>

      {breathOpen && (
        <BreathingCoachDrawer
          accentHex={issue.accentHex}
          cycleSecond={cycleSecond}
          isHusbandRole={isHusbandRole}
          onClose={() => {
            onTapFeedback?.();
            setBreathOpen(false);
          }}
        />
      )}

      {/* Horizontal Swipeable Card Stage */}
      <div
        ref={cardViewportRef}
        onTouchStart={(e) => {
          const targetEl = e.target as HTMLElement | null;
          if (targetEl?.closest('[data-no-deck-swipe="true"]')) {
            deckSwipeRef.current = null;
            return;
          }
          const touch = e.touches[0];
          if (touch) deckSwipeRef.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(e) => {
          const start = deckSwipeRef.current;
          deckSwipeRef.current = null;
          if (!start) return;
          const touch = e.changedTouches[0];
          if (!touch) return;
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.25) {
            if (showIndex) {
              if (dx < 0) closeIndexToCover();
            } else if (safeCardIndex === 0 && dx > 0 && indexEntries.length > 0) {
              openIndex();
            } else if (dx > 0) {
              goToCard(safeCardIndex + 1);
            } else {
              goToCard(safeCardIndex - 1);
            }
          }
        }}
        className={`flex-1 min-h-0 overflow-y-auto ad-no-scrollbar transition-shadow duration-300 ${
          ambientOn ? 'ad-ambient-stage p-1.5 sm:p-2' : ''
        }`}
      >
        {showIndex ? (
          <EditorialIssueIndex
            issue={issue}
            entries={indexEntries}
            openedKeys={openedCardKeys}
            activeEntryKey={!isFirstCard && currentCard ? currentCard.key : null}
            role={role}
            motionEnabled={motionEnabled}
            onSelectEntry={openChapterFromIndex}
            onBackToCover={closeIndexToCover}
          />
        ) : (
          currentCard && (
          <div
            key={currentCard.key}
            className={`flex flex-col gap-3 ${
              isFirstCard ? 'h-full min-h-0' : 'min-h-full justify-between'
            } ${cardMotionClass}`}
          >
            {currentCard.kind === 'page' ? (
              renderSection(currentCard.page)
            ) : (
              <aside
                aria-label="شبكة الاكتشاف الاختيارية"
                className="relative overflow-hidden ad-cut-card ad-mag-card-sheet border ps-5 pe-4 py-4 sm:ps-6 sm:pe-5 sm:py-5 flex flex-col gap-3.5 text-right"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-3 z-10 ad-book-spine-edge"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-2 left-0 w-[3px] z-10 ad-welcome-page-edges opacity-75"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[6px] ad-ornate-card-ring"
                />
                <div className="relative z-10 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold ad-contrast-ink-warm">
                    <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {issueTrack.divisionLabel} · {discovery!.journeyStageLabel}
                    </span>
                  </div>
                  <p className="ad-reader-note ad-contrast-ink-secondary leading-relaxed">
                    {getDiscoveryOptionalityCue(issue.id, role)}
                  </p>
                  <EditorialPrivacyLine text={getPrivacyNote('shareable', role)} />
                </div>

                {isHusbandRole && HUSBAND_ISSUE_BRIEFINGS[issue.id] && (() => {
                  const brief = HUSBAND_ISSUE_BRIEFINGS[issue.id];
                  return (
                    <div className="relative z-10 ad-mag-cue-band ad-cut-tile p-3.5 flex flex-col gap-2 text-right">
                      <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                        ماذا يعني هذا العدد لك كزوج؟
                      </span>
                      <p className="text-[11.5px] font-bold ad-contrast-ink-body leading-[1.8]">
                        <strong className="font-extrabold ad-contrast-ink-primary">الهدف:</strong> {brief.emotionalGoal}
                      </p>
                      <p className="text-[11.5px] font-bold ad-contrast-ink-body leading-[1.8]">
                        <strong className="font-extrabold ad-contrast-ink-primary">كيف تبدأ:</strong> {brief.howToStart}
                      </p>
                      <p className="text-[12px] font-medium ad-contrast-ink-secondary leading-relaxed">
                        <strong className="font-extrabold ad-contrast-ink-warm">تجنّب:</strong>{' '}
                        {brief.whatToAvoid}
                      </p>
                    </div>
                  );
                })()}

                {(() => {
                  const reflectionCheck = getReflectionCheckForIssue(issue.id);
                  if (!reflectionCheck) return null;
                  return (
                    <EditorialReflectionCheckCard
                      key={`reflect-${issue.id}`}
                      check={reflectionCheck}
                      role={role}
                      onSelect={onTapFeedback}
                    />
                  );
                })()}

                {relatedFantasies.length > 0 && onOpenFantasyScene && (
                  <div className="relative z-10 flex flex-col gap-1.5 pt-2 border-t border-[#D8B4C0]/55">
                    <span className="text-[11px] font-bold ad-contrast-ink-warm inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>الخيال المصوّر المخصّص لهذا الموضوع (اختياري):</span>
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {relatedFantasies.map((scene) => (
                        <button
                          key={`rel-fant-${scene.id}`}
                          type="button"
                          onClick={() => {
                            onTapFeedback?.();
                            onOpenFantasyScene(scene.id);
                          }}
                          className="min-h-[44px] px-3 py-2 ad-cut-tile ad-surface-blush border border-[#D8B4C0]/70 hover:border-[#C41D5F] flex items-center justify-between gap-2 text-right cursor-pointer active:scale-[0.985] transition-[transform,border-color]"
                        >
                          <div className="min-w-0 flex flex-col gap-0.5">
                            <span className="text-xs font-extrabold ad-contrast-ink-primary leading-snug">
                              {scene.title}
                            </span>
                            <span className="text-[10.5px] font-semibold ad-contrast-ink-secondary">
                              {scene.numberArabic} · {scene.boldnessLabel}
                            </span>
                          </div>
                          <ChevronLeft className="w-4 h-4 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {relatedIssues.length > 0 && onOpenIssue && (
                  <div className="relative z-10 flex flex-col gap-1.5 pt-2 border-t border-[#D8B4C0]/55">
                    <span className="text-[11px] font-bold ad-contrast-ink-warm">
                      {isHusbandRole ? 'مواضيع متّصلة قد تهمّك الآن:' : 'مواضيع متّصلة قد تهمّكِ الآن:'}
                    </span>
                    <div className="grid grid-cols-1 gap-1.5">
                      {relatedIssues.map((rel) => {
                        const relTrack = getTrackForTopicId(rel.id);
                        return (
                          <button
                            key={`rel-issue-${rel.id}`}
                            type="button"
                            onClick={() => {
                              onTapFeedback?.();
                              onOpenIssue(rel.id);
                            }}
                            className="min-h-[44px] px-3 py-2 ad-cut-tile ad-surface-porcelain-soft border border-[#D8B4C0]/65 hover:border-[#D6286C] flex items-center justify-between gap-2 text-right cursor-pointer active:scale-[0.985] transition-[transform,border-color]"
                          >
                            <div className="min-w-0 flex flex-col gap-0.5">
                              <span className="text-xs font-bold ad-contrast-ink-primary leading-snug">
                                {rel.title}
                              </span>
                              <span className="text-[10.5px] font-semibold ad-contrast-ink-secondary">
                                {relTrack.label} · {rel.numberArabic}
                              </span>
                            </div>
                            <ChevronLeft className="w-4 h-4 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </aside>
            )}

            {/* Quiet Luminous Issue Completion Finale Ribbon on the Final Card */}
            {isLastCard && !isFirstCard && (
              <div
                role="region"
                aria-label="ختام العدد"
                className="relative overflow-hidden ad-cut-card ad-issue-finale-ribbon border px-4 py-4 sm:px-5 sm:py-4.5 flex flex-col items-center gap-2.5 text-center"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-14 ad-contrast-modal-gleam-silk opacity-80"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[5px] ad-ornate-card-ring"
                />
                {motionEnabled && finaleScatterKey > 0 && (
                  <CenterRoseScatterOverlay
                    scatterKey={finaleScatterKey}
                    variant="qissasa"
                    accentHex={issue.accentHex}
                    zIndexClass="z-10"
                  />
                )}

                <div className="relative z-10 w-28 opacity-80">
                  <RoseDivider color={issue.accentHex} />
                </div>

                <div className="relative z-10 flex flex-col items-center gap-0.5">
                  <span className="text-[10px] font-extrabold ad-contrast-ink-warm tracking-[0.06em]">
                    {isHusbandRole ? 'أتممت قراءة هذا العدد' : 'أتممتِ قراءة هذا العدد'} · {issue.numberArabic}
                  </span>
                  <p className="font-display-ar text-[15px] sm:text-[16px] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                    «{issue.title}»
                  </p>
                </div>

                <div className="relative z-10 w-full flex flex-wrap items-center justify-center gap-2 pt-0.5">
                  {nextIssue && onOpenIssue ? (
                    <button
                      type="button"
                      onClick={() => {
                        onTapFeedback?.();
                        onOpenIssue(nextIssue.id);
                      }}
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${nextIssue.accentHex} 0%, #7C123F 100%)`,
                      }}
                      className="flex-1 min-w-[168px] min-h-[42px] px-4 ad-cut-chip text-white text-[11.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_8px_18px_-10px_rgba(148,22,74,0.5)] hover:brightness-105 active:scale-[0.985] transition-all"
                    >
                      <span className="truncate">العدد التالي: {nextIssue.title}</span>
                      <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  ) : onExploreRealms ? (
                    <button
                      type="button"
                      onClick={() => {
                        onTapFeedback?.();
                        onExploreRealms();
                      }}
                      style={{
                        backgroundImage: `linear-gradient(135deg, ${issue.accentHex} 0%, #7C123F 100%)`,
                      }}
                      className="flex-1 min-w-[168px] min-h-[42px] px-4 ad-cut-chip text-white text-[11.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_8px_18px_-10px_rgba(148,22,74,0.5)] hover:brightness-105 active:scale-[0.985] transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {isHusbandRole ? 'انتقل الآن لنمط الأسئلة' : 'انتقلي الآن لنمط الأسئلة'}
                      </span>
                    </button>
                  ) : null}

                  {onCloseToShelf && (
                    <button
                      type="button"
                      onClick={() => {
                        onTapFeedback?.();
                        onCloseToShelf();
                      }}
                      className="min-h-[42px] px-3.5 ad-cut-chip border border-[#D8B4C0]/75 ad-contrast-ink-primary text-[11px] font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer hover:border-[#C2185B] transition-colors"
                    >
                      <span>رف الأعداد</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Whisper-light inline footer inside opened chapters only (no heavy bottom slide-deck bar) */}
            {!isFirstCard && (
              <nav
                aria-label="التنقل داخل العدد"
                className="pt-1 pb-2 px-1 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={openIndex}
                  className="min-h-[44px] px-2 -ms-1 text-[12px] font-bold ad-contrast-ink-secondary hover:opacity-100 opacity-90 inline-flex items-center gap-1 cursor-pointer transition-opacity shrink-0"
                >
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>الفهرس</span>
                </button>

                {!isLastCard && (() => {
                  const nextEntry = indexEntries.find((e) => e.cardIndex === safeCardIndex + 1);
                  return (
                    <button
                      type="button"
                      onClick={() => goToCard(safeCardIndex + 1)}
                      className="min-h-[44px] px-2 -me-1 text-[12px] font-extrabold ad-contrast-ink-warm hover:opacity-85 inline-flex items-center gap-1 min-w-0 cursor-pointer transition-opacity"
                    >
                      <span className="truncate max-w-[230px] sm:max-w-[270px]">
                        {nextEntry ? `التالي: ${nextEntry.title}` : 'الباب التالي'}
                      </span>
                      <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  );
                })()}
              </nav>
            )}
          </div>
          )
        )}
      </div>
    </article>
  );
}
