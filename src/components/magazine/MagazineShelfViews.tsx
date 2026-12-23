import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Flame,
  MessageCircleHeart,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { MagazineIssue } from '../../data/magazineIssues';
import {
  MAGAZINE_TRACKS,
  getTrackForTopicId,
  type MagazineTrackId,
} from '../../data/magazineTracks';
import {
  EXPLORATION_ANGLES,
  getPrivacyNote,
  type ExplorationAngleId,
} from '../../data/magazineEditorialMeta';
import {
  MAGAZINE_GLOSSARY,
  type EditorialToneMode,
  type SpecialEditorialDossier,
} from '../../data/magazineEnrichments';
import {
  DOSSIER_CATEGORY_LABELS,
  DOSSIER_CATEGORY_MAP,
  HEALTH_DISCLAIMER_DOSSIER_IDS,
  NIGHT_HEAT_PRESETS,
  WHISPER_VAULT,
  type DossierCategoryId,
  type NightHeatLevelId,
} from '../../data/magazineLibraryPlus';
import type { ChatDiscussInput, RealmMotif } from '../../data/types';
import { toArabicDigits } from '../../game/engine';
import { ArtworkFrame } from '../ArtworkFrame';
import {
  AtelierSilkSpandrel,
  RoseDivider,
  RoseStarOrnament,
} from '../RoseFiligree';
import { EditorialPrivacyLine } from './MagazinePageWidgets';
import type { TransformationLabId } from './MagazineTransformationStudio';

const SERIES_BANNER_ARTWORK = '/src/assets/images/fantasy_golden_hour_window_1796306391887.jpg';
const LEAD_DOSSIER_ARTWORK = '/src/assets/images/magazine_queen_cover_1796327978730.jpg';
const TONIGHT_SALON_ARTWORK = '/src/assets/images/fantasy_jasmine_tea_silk_dawn_1796306405627.jpg';

const DOSSIER_LEAD_ARTWORK_BY_CATEGORY: Record<DossierCategoryId, string> = {
  all: LEAD_DOSSIER_ARTWORK,
  liberation: '/src/assets/images/light_love_whispers_1796389147299.jpg',
  techniques: '/src/assets/images/editorial_amber_oil_petals_1796306390289.jpg',
  fantasy: '/src/assets/images/fantasy_mirror_glow_1796201160080.jpg',
  reality: '/src/assets/images/light_floral_journal_1796389149903.jpg',
};

const TRANSFORMATION_SHELF_COVERS: readonly {
  id: TransformationLabId;
  folio: string;
  title: string;
  meta: string;
  coverSrc: string;
  accentHex: string;
  motif: RealmMotif;
}[] = [
  {
    id: 'psyche',
    folio: '٠١',
    title: 'مرآة النفس والخيال',
    meta: 'بصمة ومفكّك خيال',
    coverSrc: '/src/assets/images/light_floral_journal_1796389149903.jpg',
    accentHex: '#8E184B',
    motif: 'orb',
  },
  {
    id: 'shackles',
    folio: '٠٢',
    title: 'محرقة القيود',
    meta: 'تفكيك الخجل',
    coverSrc: '/src/assets/images/light_pearl_mask_1796389147239.jpg',
    accentHex: '#C2185B',
    motif: 'crescent',
  },
  {
    id: 'desires',
    folio: '٠٣',
    title: 'بوصلة الرغبات',
    meta: 'خزنة سرية',
    coverSrc: '/src/assets/images/editorial_crimson_wax_ribbon_1796306390956.jpg',
    accentHex: '#9E194D',
    motif: 'ribbon',
  },
  {
    id: 'bodymap',
    folio: '٠٤',
    title: 'خريطة الجسد الحية',
    meta: '٨ بوابات حسية',
    coverSrc: '/src/assets/images/editorial_amber_oil_petals_1796306390289.jpg',
    accentHex: '#D6286C',
    motif: 'orb',
  },
  {
    id: 'live_night',
    folio: '٠٥',
    title: 'وضع الليلة الحيّ',
    meta: 'إيقاع موجّه',
    coverSrc: '/src/assets/images/fantasy_rain_glass_fireplace_1796306406732.jpg',
    accentHex: '#B82362',
    motif: 'crescent',
  },
  {
    id: 'architect',
    folio: '٠٦',
    title: 'مختبر المشهد',
    meta: 'صياغة خاصة',
    coverSrc: '/src/assets/images/fantasy_mirror_glow_1796201160080.jpg',
    accentHex: '#C41D5F',
    motif: 'orb',
  },
  {
    id: 'ritual',
    folio: '٠٧',
    title: 'رحلة ٧٢ ساعة',
    meta: '٣ أيام متدرّجة',
    coverSrc: '/src/assets/images/light_silk_covenant_1796389148948.jpg',
    accentHex: '#8E184B',
    motif: 'ribbon',
  },
];

const DOSSIER_SHELF_COVERS: readonly {
  category: Exclude<DossierCategoryId, 'all'>;
  folio: string;
  title: string;
  tag: string;
  coverSrc: string;
  accentHex: string;
  motif: RealmMotif;
}[] = [
  {
    category: 'liberation',
    folio: '٠١',
    title: 'التحرّر وكسر الخجل',
    tag: 'دلع وجرأة',
    coverSrc: '/src/assets/images/light_love_whispers_1796389147299.jpg',
    accentHex: '#C2185B',
    motif: 'crescent',
  },
  {
    category: 'techniques',
    folio: '٠٢',
    title: 'تقنيات علمية +١٨',
    tag: 'دراسات محكّمة',
    coverSrc: '/src/assets/images/editorial_moonlit_marble_spa_1796306390885.jpg',
    accentHex: '#9E194D',
    motif: 'orb',
  },
  {
    category: 'fantasy',
    folio: '٠٣',
    title: 'خيال وأدوار',
    tag: 'حوار ومسرح',
    coverSrc: '/src/assets/images/editorial_plum_silk_pearls_1796306390171.jpg',
    accentHex: '#C41D5F',
    motif: 'ribbon',
  },
  {
    category: 'reality',
    folio: '٠٤',
    title: 'الواقع والصحّة',
    tag: 'توازن وأمان',
    coverSrc: '/src/assets/images/light_floral_journal_1796389149903.jpg',
    accentHex: '#8E184B',
    motif: 'orb',
  },
];

const CLEAN_TRACK_LABELS: Record<MagazineTrackId, string> = {
  foundation: 'الأساسيات',
  oral: 'الفموي',
  anal: 'الخلفي',
  roles: 'الحواس والسيادة',
  fantasies: 'الخيال المصوّر',
};

export type IssueShelfFilterId = 'all' | Exclude<MagazineTrackId, 'fantasies'> | 'saved';

export interface MagazineTopicEntry {
  id: string;
  kind: 'issue' | 'fantasy';
  trackId: MagazineTrackId;
  trackLabel: string;
  numberLabel: string;
  readingMinutes: number;
  title: string;
  subtitle: string;
  coverSrc: string;
  accentHex: string;
  motif: RealmMotif;
  orderLabel: string;
  percent: number;
  isDone: boolean;
  isFav: boolean;
  ariaLabel: string;
}

interface IssuesBoutiqueViewProps {
  topicEntries: readonly MagazineTopicEntry[];
  resumeEntry: MagazineTopicEntry | null;
  totalDossiersCount: number;
  dossierCountsByCategory?: Partial<Record<Exclude<DossierCategoryId, 'all'>, number>>;
  role: 'wife' | 'husband' | null | undefined;
  selectedFilter: IssueShelfFilterId;
  onChangeFilter: (filter: IssueShelfFilterId) => void;
  onOpenIssue: (issueId: string) => void;
  onOpenFantasy: (sceneId?: string) => void;
  onToggleFavoriteIssue: (issueId: string) => void;
  onSwitchToDossiers: (category?: DossierCategoryId) => void;
  onSwitchToTonight: () => void;
  onSwitchToTransformation?: (lab?: TransformationLabId) => void;
  onOpenLiveProtocol?: () => void;
  onTapFeedback?: () => void;
  motionEnabled: boolean;
}

function formatTwoDigitArabic(num: number): string {
  return num < 10 ? `٠${toArabicDigits(num)}` : toArabicDigits(num);
}

function BoutiqueIssueCard({
  entry,
  folioNum,
  isCompactRail,
  isHighlightedResume,
  showSubtitle,
  onOpenIssue,
  onToggleFavoriteIssue,
  onTapFeedback,
}: {
  entry: MagazineTopicEntry;
  folioNum: string;
  isCompactRail: boolean;
  isHighlightedResume: boolean;
  showSubtitle: boolean;
  onOpenIssue: (issueId: string) => void;
  onToggleFavoriteIssue: (issueId: string) => void;
  onTapFeedback?: () => void;
}) {
  return (
    <article
      role="listitem"
      data-card-layout={isCompactRail ? 'boutique-rail' : 'boutique-grid'}
      className={`group relative flex flex-col text-right ${
        isCompactRail ? 'snap-start shrink-0 w-[146px]' : 'w-full'
      }`}
    >
      {/* Floating Bookmark Button at Top-Left of Cover (44px accessible hitbox) */}
      <button
        type="button"
        onClick={() => {
          onTapFeedback?.();
          onToggleFavoriteIssue(entry.id);
        }}
        aria-pressed={entry.isFav}
        aria-label={
          entry.isFav
            ? `إزالة ${entry.title} من المفضلة`
            : `حفظ ${entry.title} في المفضلة`
        }
        className="absolute top-0.5 left-0.5 z-20 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
      >
        <span
          data-fav={entry.isFav ? 'true' : 'false'}
          className="ad-cover-bookmark w-7 h-7 rounded-full border shadow-xs flex items-center justify-center transition-colors"
        >
          {entry.isFav ? (
            <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onOpenIssue(entry.id)}
        aria-label={entry.ariaLabel}
        className="flex flex-col text-right cursor-pointer active:scale-[0.98] transition-transform duration-150"
      >
        {/* Pure Portrait Magazine Cover Plate (zero text clutter over artwork) */}
        <div
          className={`relative aspect-[3/4] w-full overflow-hidden ad-cut-tile bg-[#FCEEF3] border transition-[border-color,box-shadow] duration-200 ${
            isHighlightedResume
              ? 'border-[#C2185B] shadow-[0_10px_24px_rgba(194,24,91,0.18)]'
              : 'border-[#EFCBD7] group-hover:border-[#C2185B]/75 shadow-[0_8px_20px_rgba(148,22,74,0.09)]'
          }`}
        >
          <ArtworkFrame
            src={entry.coverSrc}
            alt={entry.title}
            accentHex={entry.accentHex}
            motif={entry.motif}
            variant="thumb"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 ad-cover-foil-glare opacity-0 group-hover:opacity-55 transition-opacity duration-300"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-2.5 z-10 ad-book-spine-edge"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 left-0 w-[3px] z-10 ad-welcome-page-edges opacity-80"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[5px] z-10 ad-ornate-card-ring"
          />

          {entry.percent > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-[#360D21]/20"
            >
              <div
                className="h-full"
                style={{
                  width: `${entry.percent}%`,
                  backgroundColor: entry.accentHex,
                }}
              />
            </div>
          )}
        </div>

        {/* Clean Unboxed Editorial Caption Directly Below Cover */}
        <div className="pt-2 px-0.5 flex flex-col gap-0.5">
          <h3 className="font-display-ar text-[13.5px] font-extrabold ad-contrast-ink-primary leading-snug line-clamp-2 [text-wrap:balance] transition-colors">
            {entry.title}
          </h3>

          {showSubtitle && (
            <p className="text-[11px] font-medium ad-contrast-ink-secondary leading-relaxed line-clamp-2 mt-0.5">
              {entry.subtitle}
            </p>
          )}

          <div className="flex items-center gap-1 text-[11.5px] font-bold ad-contrast-ink-secondary tabular-nums-ar leading-tight">
            {entry.isDone ? (
              <span className="inline-flex items-center gap-1 ad-contrast-ink-warm">
                <CheckCircle2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>مكتمل</span>
              </span>
            ) : isHighlightedResume && entry.percent > 0 ? (
              <span className="ad-contrast-ink-warm font-extrabold">
                استكمال · {toArabicDigits(entry.percent)}٪
              </span>
            ) : (
              <>
                <span className="ad-contrast-ink-warm font-extrabold">{folioNum}</span>
                <span aria-hidden="true" className="opacity-40">
                  ·
                </span>
                <span>{toArabicDigits(entry.readingMinutes)} د</span>
              </>
            )}
          </div>
        </div>
      </button>
    </article>
  );
}

function BoutiquePortalCoverCard({
  title,
  folio,
  meta,
  coverSrc,
  accentHex,
  motif,
  ariaLabel,
  onClick,
}: {
  title: string;
  folio: string;
  meta: string;
  coverSrc: string;
  accentHex: string;
  motif: RealmMotif;
  ariaLabel: string;
  onClick: () => void;
}) {
  return (
    <article
      role="listitem"
      data-card-layout="boutique-rail"
      className="group relative flex flex-col text-right snap-start shrink-0 w-[146px]"
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        className="flex flex-col text-right cursor-pointer active:scale-[0.98] transition-transform duration-150"
      >
        <div className="relative aspect-[3/4] w-full overflow-hidden ad-cut-tile bg-[#FCEEF3] border border-[#EFCBD7] group-hover:border-[#C2185B]/75 shadow-[0_8px_20px_rgba(148,22,74,0.09)] transition-[border-color,box-shadow] duration-200">
          <ArtworkFrame
            src={coverSrc}
            alt={title}
            accentHex={accentHex}
            motif={motif}
            variant="thumb"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 ad-cover-foil-glare opacity-0 group-hover:opacity-55 transition-opacity duration-300"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-2.5 z-10 ad-book-spine-edge"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1 left-0 w-[3px] z-10 ad-welcome-page-edges opacity-80"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-[5px] z-10 ad-ornate-card-ring"
          />
        </div>

        <div className="pt-2 px-0.5 flex flex-col gap-0.5">
          <h4 className="font-display-ar text-[13.5px] font-extrabold ad-contrast-ink-primary leading-snug line-clamp-2 [text-wrap:balance] transition-colors">
            {title}
          </h4>
          <div className="flex items-center gap-1 text-[11.5px] font-bold ad-contrast-ink-secondary tabular-nums-ar leading-tight">
            <span className="ad-contrast-ink-warm font-extrabold">{folio}</span>
            <span aria-hidden="true" className="opacity-40">
              ·
            </span>
            <span className="truncate">{meta}</span>
          </div>
        </div>
      </button>
    </article>
  );
}

export function IssuesBoutiqueView({
  topicEntries,
  resumeEntry,
  totalDossiersCount,
  dossierCountsByCategory,
  role,
  selectedFilter,
  onChangeFilter,
  onOpenIssue,
  onOpenFantasy,
  onToggleFavoriteIssue,
  onSwitchToDossiers,
  onSwitchToTonight,
  onSwitchToTransformation,
  onOpenLiveProtocol,
  onTapFeedback,
  motionEnabled,
}: IssuesBoutiqueViewProps) {
  const isHusbandRole = role === 'husband';

  const issueEntries = useMemo(
    () => topicEntries.filter((entry) => entry.kind === 'issue'),
    [topicEntries]
  );

  const entryById = useMemo(
    () => new Map(topicEntries.map((entry) => [entry.id, entry])),
    [topicEntries]
  );

  const sequentialFolioMap = useMemo(() => {
    const map = new Map<string, string>();
    let seq = 1;
    for (const track of MAGAZINE_TRACKS) {
      if (track.id === 'fantasies') continue;
      for (const id of track.topicIds) {
        if (entryById.has(id)) {
          map.set(id, formatTwoDigitArabic(seq));
          seq += 1;
        }
      }
    }
    return map;
  }, [entryById]);

  const savedIssues = useMemo(
    () => issueEntries.filter((e) => e.isFav),
    [issueEntries]
  );

  const featuredIssue = useMemo(() => {
    if (selectedFilter === 'saved') return null;
    if (selectedFilter === 'all') {
      return (
        resumeEntry ??
        issueEntries.find((e) => !e.isDone) ??
        issueEntries[0] ??
        null
      );
    }
    const trackItems = issueEntries.filter((e) => e.trackId === selectedFilter);
    if (trackItems.length <= 1) return null;
    return (
      trackItems.find((e) => e.percent > 0 && !e.isDone) ??
      trackItems[0] ??
      null
    );
  }, [selectedFilter, resumeEntry, issueEntries]);

  const isFeaturedResuming = Boolean(
    featuredIssue && featuredIssue.percent > 0 && !featuredIssue.isDone
  );

  const focusedEntries = useMemo(() => {
    if (selectedFilter === 'all') return [];
    if (selectedFilter === 'saved') return savedIssues;
    return issueEntries.filter((e) => e.trackId === selectedFilter);
  }, [selectedFilter, savedIssues, issueEntries]);

  const activeTrackMeta = useMemo(
    () =>
      selectedFilter !== 'all' && selectedFilter !== 'saved'
        ? MAGAZINE_TRACKS.find((t) => t.id === selectedFilter) ?? null
        : null,
    [selectedFilter]
  );

  return (
    <div
      role="list"
      aria-label="أعداد المجلة"
      className="flex flex-col gap-5 text-right pb-2"
    >
      {/* Focused Track Return Strip (shown only when viewing a single track via عرض الكل) */}
      {selectedFilter !== 'all' && (
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onTapFeedback?.();
              onChangeFilter('all');
            }}
            aria-label="العودة لكل الأعداد"
            className="min-h-[44px] flex items-center cursor-pointer shrink-0 group"
          >
            <span className="h-8 px-2.5 ad-cut-chip ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary group-hover:text-[#D6286C] text-[11px] font-bold inline-flex items-center gap-1">
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>كل الأعداد</span>
            </span>
          </button>

          <span className="font-display-ar text-[14.5px] font-extrabold ad-contrast-ink-primary tabular-nums-ar">
            {activeTrackMeta ? CLEAN_TRACK_LABELS[activeTrackMeta.id] : 'المحفوظة'}
          </span>
        </div>
      )}

      {/* Compact Side-by-Side Hero Spotlight (keeps first magazine shelf visible above the fold on mobile) */}
      {featuredIssue && (
        <button
          type="button"
          onClick={() => onOpenIssue(featuredIssue.id)}
          aria-label={
            isFeaturedResuming
              ? `استكمال القراءة: ${featuredIssue.title}`
              : `فتح العدد المختار: ${featuredIssue.title}`
          }
          data-card-layout="featured-split"
          className="group relative ad-cut-card ad-mag-card-sheet ad-atelier-mat border border-[#D8B4C0]/75 hover:border-[#C2185B] overflow-hidden text-right cursor-pointer active:scale-[0.99] transition-[transform,border-color]"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-16 z-0 ad-contrast-modal-gleam-silk opacity-75"
          />
          <div className="grid grid-cols-[1fr_108px] items-stretch min-h-[136px]">
            <div className="relative z-10 p-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                  <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>
                    {isFeaturedResuming
                      ? `استكمال القراءة · ${toArabicDigits(featuredIssue.percent)}٪`
                      : `عدد مختار · ${sequentialFolioMap.get(featuredIssue.id) ?? '٠١'}`}
                  </span>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <span>{toArabicDigits(featuredIssue.readingMinutes)} د</span>
                </div>
                <h2 className="font-display-ar text-[16.5px] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                  {featuredIssue.title}
                </h2>
                <p className="text-[11.5px] font-medium ad-contrast-ink-secondary leading-[1.75] line-clamp-2">
                  {featuredIssue.subtitle}
                </p>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold ad-contrast-ink-warm">
                <span>
                  {isFeaturedResuming
                    ? isHusbandRole
                      ? 'استكمل القراءة'
                      : 'استكملي القراءة'
                    : isHusbandRole
                      ? 'تصفّح العدد'
                      : 'تصفّحي العدد'}
                </span>
                <ChevronLeft
                  className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="relative overflow-hidden bg-[#FCEEF3] border-r border-[#EFCBD7]/70">
              <ArtworkFrame
                src={featuredIssue.coverSrc}
                alt={featuredIssue.title}
                accentHex={featuredIssue.accentHex}
                motif={featuredIssue.motif}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              />
              <AtelierSilkSpandrel
                position="top-right"
                className="ad-filigree-spandrel opacity-70 z-10"
              />
              <AtelierSilkSpandrel
                position="top-left"
                className="ad-filigree-spandrel opacity-70 z-10"
              />
            </div>
          </div>

          {featuredIssue.percent > 0 && (
            <div
              aria-hidden="true"
              className="pointer-events-none h-[3px] w-full bg-[#360D21]/10"
            >
              <div
                className="h-full"
                style={{
                  width: `${featuredIssue.percent}%`,
                  backgroundColor: featuredIssue.accentHex,
                }}
              />
            </div>
          )}
        </button>
      )}

      {/* Magazine Kiosk Portrait Rails when 'all', Focused Responsive Cover Grid otherwise */}
      {selectedFilter === 'all' ? (
        <div className="flex flex-col gap-6">
          {MAGAZINE_TRACKS.map((track) => {
            const entries = track.topicIds
              .map((id) => entryById.get(id))
              .filter((item): item is MagazineTopicEntry => Boolean(item));
            if (entries.length === 0) return null;

            const cleanLabel = CLEAN_TRACK_LABELS[track.id];
            const isFantasyTrack = track.id === 'fantasies';
            const isSingleIssueTrack = !isFantasyTrack && entries.length === 1;

            return (
              <section
                key={track.id}
                aria-labelledby={`mag-track-title-${track.id}`}
                className="flex flex-col gap-2.5"
              >
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <RoseStarOrnament className="w-3 h-3 text-[#D6286C] shrink-0" />
                      <h3
                        id={`mag-track-title-${track.id}`}
                        className="font-display-ar text-[15.5px] font-extrabold ad-contrast-ink-primary leading-snug"
                      >
                        {cleanLabel}
                      </h3>
                      {!isFantasyTrack && (
                        <span className="text-[10.5px] font-bold ad-contrast-ink-warm tabular-nums-ar">
                          ({toArabicDigits(entries.length)})
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium ad-contrast-ink-secondary truncate">
                      {track.summary}
                    </p>
                  </div>

                  {!isFantasyTrack && entries.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onTapFeedback?.();
                        onChangeFilter(track.id as Exclude<MagazineTrackId, 'fantasies'>);
                      }}
                      className="min-h-[44px] px-1 inline-flex items-center gap-0.5 text-[11.5px] font-extrabold ad-contrast-ink-warm hover:opacity-100 shrink-0 cursor-pointer"
                    >
                      <span>عرض الكل</span>
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {isFantasyTrack ? (
                  /* Editorial Split Banner for Fantasy Portal */
                  entries.map((entry) => (
                    <div
                      key={entry.id}
                      role="listitem"
                      data-card-layout="fantasy-split"
                      className="group relative ad-cut-card ad-surface-blush border border-[#E89CB7] hover:border-[#C2185B] overflow-hidden transition-[border-color]"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenFantasy()}
                        aria-label={entry.ariaLabel}
                        className="w-full text-right cursor-pointer active:scale-[0.99] transition-transform"
                      >
                        <div className="grid grid-cols-[1fr_104px] items-stretch min-h-[112px]">
                          <div className="p-3.5 flex flex-col justify-between gap-2">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-[10px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                                {entry.numberLabel}
                              </span>
                              <h4 className="font-display-ar text-[15px] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                                {entry.title}
                              </h4>
                              <p className="text-[11px] font-medium ad-contrast-ink-secondary leading-[1.75] line-clamp-2">
                                {entry.subtitle}
                              </p>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                              <span className="inline-flex items-center gap-1">
                                <span>دخول باب الخيالات</span>
                                <ChevronLeft
                                  className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5"
                                  aria-hidden="true"
                                />
                              </span>
                              {entry.percent > 0 && (
                                <span className="text-[10px] font-bold ad-contrast-ink-warm">
                                  {toArabicDigits(entry.percent)}٪ مقروء
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="relative overflow-hidden bg-[#FCEEF3] border-r border-[#E89CB7]/60">
                            <ArtworkFrame
                              src={entry.coverSrc}
                              alt={entry.title}
                              accentHex={entry.accentHex}
                              motif={entry.motif}
                              className={`w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105 ${
                                motionEnabled ? 'ad-anim-kenburns' : ''
                              }`}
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
                              className="ad-filigree-photo ad-filigree-spandrel opacity-80 z-10"
                            />
                            <AtelierSilkSpandrel
                              position="top-left"
                              className="ad-filigree-photo ad-filigree-spandrel opacity-80 z-10"
                            />
                          </div>
                        </div>
                      </button>
                    </div>
                  ))
                ) : isSingleIssueTrack ? (
                  /* Sleek Compact Feature Plate for Single-Issue Track */
                  entries.map((entry) => {
                    const folioNum = sequentialFolioMap.get(entry.id) ?? '٠٠';
                    const isResumeCard = Boolean(
                      (resumeEntry && resumeEntry.id === entry.id) ||
                        (entry.percent > 0 && !entry.isDone)
                    );
                    return (
                      <article
                        key={entry.id}
                        role="listitem"
                        data-card-layout="single-split"
                        className={`group relative ad-cut-tile ad-mag-card-sheet border overflow-hidden transition-[border-color] ${
                          isResumeCard
                            ? 'border-[#C2185B]/75'
                            : 'border-[#EFCBD7] hover:border-[#C2185B]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onTapFeedback?.();
                            onToggleFavoriteIssue(entry.id);
                          }}
                          aria-pressed={entry.isFav}
                          aria-label={
                            entry.isFav
                              ? `إزالة ${entry.title} من المفضلة`
                              : `حفظ ${entry.title} في المفضلة`
                          }
                          className="absolute top-0.5 left-0.5 z-20 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                        >
                          <span
                            data-fav={entry.isFav ? 'true' : 'false'}
                            className="ad-cover-bookmark w-7 h-7 rounded-full border shadow-xs flex items-center justify-center transition-colors"
                          >
                            {entry.isFav ? (
                              <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            ) : (
                              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onOpenIssue(entry.id)}
                          aria-label={entry.ariaLabel}
                          className="w-full text-right cursor-pointer active:scale-[0.99] transition-transform"
                        >
                          <div className="grid grid-cols-[1fr_104px] items-stretch min-h-[110px]">
                            <div className="p-3.5 flex flex-col justify-between gap-2">
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5 text-[10px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                                  <span>{folioNum}</span>
                                  <span aria-hidden="true" className="opacity-40">
                                    ·
                                  </span>
                                  <span>{toArabicDigits(entry.readingMinutes)} د قراءة</span>
                                </div>
                                <h4 className="font-display-ar text-[14.5px] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                                  {entry.title}
                                </h4>
                                <p className="text-[11px] font-medium ad-contrast-ink-secondary leading-[1.75] line-clamp-2">
                                  {entry.subtitle}
                                </p>
                              </div>

                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                                {entry.isDone ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>مكتمل</span>
                                  </>
                                ) : isResumeCard && entry.percent > 0 ? (
                                  <span>استكمال · {toArabicDigits(entry.percent)}٪</span>
                                ) : (
                                  <span>{isHusbandRole ? 'اقرأ الآن' : 'اقرئي الآن'}</span>
                                )}
                                <ChevronLeft
                                  className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>

                            <div className="relative overflow-hidden bg-[#FCEEF3] border-r border-[#EFCBD7]/70">
                              <ArtworkFrame
                                src={entry.coverSrc}
                                alt={entry.title}
                                accentHex={entry.accentHex}
                                motif={entry.motif}
                                variant="thumb"
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                              />
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-y-0 right-0 w-2.5 z-10 ad-book-spine-edge"
                              />
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-[5px] z-10 ad-ornate-card-ring"
                              />
                            </div>
                          </div>

                          {entry.percent > 0 && (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none h-[3px] w-full bg-[#360D21]/10"
                            >
                              <div
                                className="h-full"
                                style={{
                                  width: `${entry.percent}%`,
                                  backgroundColor: entry.accentHex,
                                }}
                              />
                            </div>
                          )}
                        </button>
                      </article>
                    );
                  })
                ) : (
                  /* Snap-scrolling Magazine Stand of Pure Portrait 3:4 Covers */
                  <div className="flex items-start gap-3 overflow-x-auto ad-no-scrollbar snap-x snap-mandatory pb-1 -mx-1 px-1">
                    {entries.map((entry) => {
                      const folioNum = sequentialFolioMap.get(entry.id) ?? '٠٠';
                      const isResumeCard = Boolean(
                        (resumeEntry && resumeEntry.id === entry.id) ||
                          (entry.percent > 0 && !entry.isDone)
                      );
                      return (
                        <BoutiqueIssueCard
                          key={entry.id}
                          entry={entry}
                          folioNum={folioNum}
                          isCompactRail
                          isHighlightedResume={isResumeCard}
                          showSubtitle={false}
                          onOpenIssue={onOpenIssue}
                          onToggleFavoriteIssue={onToggleFavoriteIssue}
                          onTapFeedback={onTapFeedback}
                        />
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : focusedEntries.length === 0 ? (
        /* Graceful empty state for Saved Issues */
        <div className="ad-cut-card ad-surface-porcelain-soft border border-[#EFCBD7] p-6 flex flex-col items-center text-center gap-2.5">
          <Bookmark className="w-6 h-6 text-[#C2185B]/75" aria-hidden="true" />
          <p className="font-display-ar text-[15px] font-extrabold ad-contrast-ink-primary">
            لا توجد أعداد محفوظة بعد
          </p>
          <p className="text-[12px] font-medium ad-contrast-ink-secondary max-w-[30ch] leading-relaxed">
            {isHusbandRole
              ? 'اضغط على أيقونة الحفظ في زاوية أي عدد لتجد اختياراتك هنا بسرعة.'
              : 'المسي أيقونة الحفظ في زاوية أي عدد لتعودي لاختياراتكِ هنا بسرعة.'}
          </p>
          <button
            type="button"
            onClick={() => {
              onTapFeedback?.();
              onChangeFilter('all');
            }}
            className="min-h-[40px] mt-1 px-4 ad-cut-tile bg-[#C2185B] text-white text-[12px] font-extrabold cursor-pointer active:scale-95 transition-transform"
          >
            استعراض كل الأعداد
          </button>
        </div>
      ) : (
        /* Focused Airy Portrait Cover Grid for a Single Track or Saved Issues */
        <div className="flex flex-col gap-3">
          {activeTrackMeta && (
            <p className="text-[11.5px] font-medium ad-contrast-ink-secondary leading-relaxed">
              {activeTrackMeta.summary}
            </p>
          )}
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-5">
            {focusedEntries.map((entry) => {
              const folioNum = sequentialFolioMap.get(entry.id) ?? '٠٠';
              const isResumeCard = Boolean(
                (resumeEntry && resumeEntry.id === entry.id) ||
                  (entry.percent > 0 && !entry.isDone)
              );
              return (
                <BoutiqueIssueCard
                  key={entry.id}
                  entry={entry}
                  folioNum={folioNum}
                  isCompactRail={false}
                  isHighlightedResume={isResumeCard}
                  showSubtitle
                  onOpenIssue={onOpenIssue}
                  onToggleFavoriteIssue={onToggleFavoriteIssue}
                  onTapFeedback={onTapFeedback}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Harmonized Editorial Continuation: Transformation Studio, Special Dossiers & Tonight Salon */}
      {selectedFilter === 'all' && (
        <div className="flex flex-col gap-6 pt-1 text-right">
          {onOpenLiveProtocol && (
            <article className="ad-cut-card ad-surface-porcelain border border-[#DFAAC0] p-4 flex flex-col gap-3 shadow-[0_14px_30px_-22px_rgba(194,24,91,0.4)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold tracking-[0.04em] ad-contrast-ink-warm inline-flex items-center gap-1.5">
                  <RoseStarOrnament className="w-3 h-3 text-[#C2185B] shrink-0" />
                  بوابة واحدة · أربع تجارب مستقلّة
                </span>
                <span className="text-[10.5px] font-bold ad-contrast-ink-secondary tabular-nums-ar">
                  ٤ أبواب · اختيار مستقلّ
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-display-ar text-[18px] sm:text-[19px] font-extrabold ad-contrast-ink-primary leading-[1.3] [text-wrap:balance]">
                  الأبواب المغلقة
                </h3>
                <p className="text-[12px] font-bold ad-contrast-ink-body leading-[1.78] [text-wrap:pretty]">
                  اضغطي هنا لفتح شاشة الأبواب الأربعة المستقلّة: الباب المغلق السابق، والباب المغلق الجديد، ورحلة الحرير الوردية، والباب المغلق (الإصدار ٤.٠) — كل باب لحاله دون أي حذف أو دمج.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onOpenLiveProtocol();
                }}
                className="min-h-[46px] w-full px-4 ad-cut-tile bg-[#C2185B] hover:bg-[#A61C52] text-white text-[12.5px] font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>فتح شاشة الأبواب المغلقة</span>
                <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </article>
          )}

          {onSwitchToTransformation && (
            <section
              aria-label="مختبر التحرّر والخيال"
              className="flex flex-col gap-2.5"
            >
              <div className="flex items-end justify-between gap-2">
                <div className="min-w-0 flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    <RoseStarOrnament className="w-3 h-3 text-[#D6286C] shrink-0" />
                    <h3 className="font-display-ar text-[15.5px] font-extrabold ad-contrast-ink-primary leading-snug">
                      التحرّر والخيال
                    </h3>
                    <span className="text-[10.5px] font-bold ad-contrast-ink-warm tabular-nums-ar">
                      ({toArabicDigits(TRANSFORMATION_SHELF_COVERS.length)})
                    </span>
                  </div>
                  <p className="text-[11px] font-medium ad-contrast-ink-secondary truncate">
                    {isHusbandRole
                      ? 'مختبرات حيّة لكسر التردّد واستكشاف خريطة أعصابها وإيقاع الليلة'
                      : 'مختبرات حيّة لحرق القيود وبناء خريطتكِ الحسية وإيقاع الليلة'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onTapFeedback?.();
                    onSwitchToTransformation('shackles');
                  }}
                  className="min-h-[44px] px-1 inline-flex items-center gap-0.5 text-[11.5px] font-extrabold ad-contrast-ink-warm hover:opacity-100 shrink-0 cursor-pointer"
                >
                  <span>عرض الكل</span>
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div
                role="list"
                aria-label="مختبرات التحرّر والخيال"
                className="flex items-start gap-3 overflow-x-auto ad-no-scrollbar snap-x snap-mandatory pb-1 -mx-1 px-1"
              >
                {TRANSFORMATION_SHELF_COVERS.map((lab) => (
                  <BoutiquePortalCoverCard
                    key={lab.id}
                    title={lab.title}
                    folio={lab.folio}
                    meta={lab.meta}
                    coverSrc={lab.coverSrc}
                    accentHex={lab.accentHex}
                    motif={lab.motif}
                    ariaLabel={`فتح ${lab.title} في شاشة التحرّر والخيال`}
                    onClick={() => {
                      onTapFeedback?.();
                      onSwitchToTransformation(lab.id);
                    }}
                  />
                ))}
              </div>
            </section>
          )}

          <section
            aria-label="خزانة الملاحق الخاصة"
            className="flex flex-col gap-2.5"
          >
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0 flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <RoseStarOrnament className="w-3 h-3 text-[#D6286C] shrink-0" />
                  <h3 className="font-display-ar text-[15.5px] font-extrabold ad-contrast-ink-primary leading-snug">
                    الملاحق الخاصة
                  </h3>
                  <span className="text-[10.5px] font-bold ad-contrast-ink-warm tabular-nums-ar">
                    ({toArabicDigits(totalDossiersCount)})
                  </span>
                </div>
                <p className="text-[11px] font-medium ad-contrast-ink-secondary truncate">
                  ملفات متخصّصة في كسر الخجل، التقنيات العلمية، والخيال الزوجي
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onSwitchToDossiers('all');
                }}
                className="min-h-[44px] px-1 inline-flex items-center gap-0.5 text-[11.5px] font-extrabold ad-contrast-ink-warm hover:opacity-100 shrink-0 cursor-pointer"
              >
                <span>عرض الكل</span>
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div
              role="list"
              aria-label="أرفف الملاحق الخاصة"
              className="flex items-start gap-3 overflow-x-auto ad-no-scrollbar snap-x snap-mandatory pb-1 -mx-1 px-1"
            >
              {DOSSIER_SHELF_COVERS.map((shelf) => {
                const count = dossierCountsByCategory?.[shelf.category] ?? 5;
                return (
                  <BoutiquePortalCoverCard
                    key={shelf.category}
                    title={shelf.title}
                    folio={shelf.folio}
                    meta={`${toArabicDigits(count)} ملفات`}
                    coverSrc={shelf.coverSrc}
                    accentHex={shelf.accentHex}
                    motif={shelf.motif}
                    ariaLabel={`فتح ملاحق ${shelf.title} في شاشة الملاحق`}
                    onClick={() => {
                      onTapFeedback?.();
                      onSwitchToDossiers(shelf.category);
                    }}
                  />
                );
              })}
            </div>
          </section>

          <section
            aria-label="ليلة اليوم والهمسات"
            className="flex flex-col gap-2.5"
          >
            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0 flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <RoseStarOrnament className="w-3 h-3 text-[#D6286C] shrink-0" />
                  <h3 className="font-display-ar text-[15.5px] font-extrabold ad-contrast-ink-primary leading-snug">
                    ليلة اليوم
                  </h3>
                </div>
                <p className="text-[11px] font-medium ad-contrast-ink-secondary truncate">
                  مقياس حرارة الليلة، خزينة الهمسات الجاهزة، وأركان المساء
                </p>
              </div>
            </div>

            <div
              role="listitem"
              data-card-layout="tonight-split"
              className="group relative ad-cut-card ad-surface-blush border border-[#E89CB7] hover:border-[#C2185B] overflow-hidden transition-[border-color]"
            >
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onSwitchToTonight();
                }}
                aria-label="فتح مقياس حرارة الليلة والهمسات"
                className="w-full text-right cursor-pointer active:scale-[0.99] transition-transform"
              >
                <div className="grid grid-cols-[1fr_104px] items-stretch min-h-[112px]">
                  <div className="p-3.5 flex flex-col justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                        ٤ مستويات · {toArabicDigits(WHISPER_VAULT.length)} همسة جاهزة
                      </span>
                      <h4 className="font-display-ar text-[15px] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                        مقياس حرارة الليلة والهمسات
                      </h4>
                      <p className="text-[11px] font-medium ad-contrast-ink-secondary leading-[1.75] line-clamp-2">
                        {isHusbandRole
                          ? 'اختر درجة دفء المساء واحصل على همسة جاهزة وعددٍ وملحقٍ يناسبان إيقاعكما.'
                          : 'حدّدي حرارة ليلتكِ واحصلي على همسة افتتاحية وسلاسل المساء الزوجية.'}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold ad-contrast-ink-warm">
                      <span className="inline-flex items-center gap-1">
                        <span>دخول صالون الليلة</span>
                        <ChevronLeft
                          className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </div>

                  <div className="relative overflow-hidden bg-[#FCEEF3] border-r border-[#E89CB7]/60">
                    <ArtworkFrame
                      src={TONIGHT_SALON_ARTWORK}
                      alt="مقياس حرارة الليلة والهمسات"
                      accentHex="#C2185B"
                      motif="crescent"
                      variant="thumb"
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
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
                      className="ad-filigree-photo ad-filigree-spandrel opacity-80 z-10"
                    />
                    <AtelierSilkSpandrel
                      position="top-left"
                      className="ad-filigree-photo ad-filigree-spandrel opacity-80 z-10"
                    />
                  </div>
                </div>
              </button>
            </div>
          </section>
        </div>
      )}

      <EditorialPrivacyLine text={getPrivacyNote('shelf', role)} />
    </div>
  );
}

const ORDERED_DOSSIER_SHELVES: readonly Exclude<DossierCategoryId, 'all'>[] = [
  'liberation',
  'techniques',
  'fantasy',
  'reality',
];

const SHELF_SUBTITLES: Record<Exclude<DossierCategoryId, 'all'>, string> = {
  liberation: 'كسر الخجل، لغة الدلع والجرأة، والرسائل النهارية',
  techniques: 'تقنيات جسدية مبنية على دراسات محكّمة ومجرّبة',
  fantasy: 'مسرح الأدوار، الإيقاع البطيء، والحوار الحميمي',
  reality: 'الصحّة، التوازن الهرموني، وتفكيك توقعات الشاشة',
};

interface DossiersBoutiqueViewProps {
  dossiers: readonly SpecialEditorialDossier[];
  role: 'wife' | 'husband' | null | undefined;
  toneMode: EditorialToneMode;
  onChangeToneMode: (mode: EditorialToneMode) => void;
  dossierCategory: DossierCategoryId;
  onChangeCategory: (cat: DossierCategoryId) => void;
  onOpenDossier: (id: string) => void;
  onOpenGlossary: () => void;
  onTapFeedback?: () => void;
}

export function DossiersBoutiqueView({
  dossiers,
  role,
  toneMode,
  onChangeToneMode,
  dossierCategory,
  onChangeCategory,
  onOpenDossier,
  onOpenGlossary,
  onTapFeedback,
}: DossiersBoutiqueViewProps) {
  const isHusbandRole = role === 'husband';

  const dossierIndexMap = useMemo(() => {
    const map = new Map<string, string>();
    dossiers.forEach((d, idx) => {
      const num = idx + 1;
      map.set(d.id, num < 10 ? `٠${toArabicDigits(num)}` : toArabicDigits(num));
    });
    return map;
  }, [dossiers]);

  const categoryCounts = useMemo(() => {
    const counts: Record<DossierCategoryId, number> = {
      all: dossiers.length,
      liberation: 0,
      techniques: 0,
      fantasy: 0,
      reality: 0,
    };
    for (const d of dossiers) {
      const cat = DOSSIER_CATEGORY_MAP[d.id];
      if (cat) counts[cat] += 1;
    }
    return counts;
  }, [dossiers]);

  const featuredDossier = useMemo(() => {
    if (dossierCategory === 'all') return dossiers[0] ?? null;
    return dossiers.find((d) => DOSSIER_CATEGORY_MAP[d.id] === dossierCategory) ?? null;
  }, [dossiers, dossierCategory]);

  const filteredDossiers = useMemo(() => {
    if (dossierCategory === 'all') return dossiers;
    return dossiers.filter((d) => DOSSIER_CATEGORY_MAP[d.id] === dossierCategory);
  }, [dossiers, dossierCategory]);

  return (
    <div className="flex flex-col gap-5 text-right pb-2">
      {/* Compact Editorial Controls Row: Subtitle + Bold/Soft Tone Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0 flex flex-col gap-0.5">
          <h2 className="font-display-ar text-[17px] sm:text-[19px] font-extrabold ad-contrast-ink-primary leading-snug">
            خزانة الملاحق الخاصة
          </h2>
          <p className="text-[11.5px] font-medium ad-contrast-ink-secondary tabular-nums-ar">
            {toArabicDigits(dossiers.length)} ملفاً متخصّصاً{' '}
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>{' '}
            {toneMode === 'bold' ? 'بصياغة جريئة ومتحرّرة' : 'بصياغة شاعرية هادئة'}
          </p>
        </div>

        <div
          role="group"
          aria-label="نبرة قراءة الملاحق"
          className="inline-flex items-center ad-cut-chip border border-[#EFCBD7] overflow-hidden shrink-0"
        >
          {(
            [
              { id: 'bold', label: 'جريئة' },
              { id: 'soft', label: 'هادئة' },
            ] as const
          ).map((opt) => {
            const active = toneMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onTapFeedback?.();
                  onChangeToneMode(opt.id);
                }}
                className={`min-h-[34px] px-3 py-1 text-[11px] font-extrabold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#C2185B] text-white'
                    : 'ad-surface-porcelain-soft ad-contrast-ink-secondary hover:opacity-100'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimal Underline Category Filter Bar */}
      <div
        role="tablist"
        aria-label="تصنيف الملفات الخاصة"
        className="flex items-center gap-4 overflow-x-auto ad-no-scrollbar border-b border-[#EFCBD7]/75"
      >
        {(Object.keys(DOSSIER_CATEGORY_LABELS) as DossierCategoryId[]).map((cat) => {
          const active = dossierCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                onTapFeedback?.();
                onChangeCategory(cat);
              }}
              className={`relative min-h-[40px] pb-2 pt-1 text-[12px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors tabular-nums-ar ${
                active ? 'ad-contrast-ink-warm' : 'ad-contrast-ink-secondary hover:opacity-100'
              }`}
            >
              <span>{DOSSIER_CATEGORY_LABELS[cat]}</span>
              <span className="ms-1 text-[10px] font-bold opacity-70">
                {toArabicDigits(categoryCounts[cat])}
              </span>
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

      {/* Featured Editorial Lead Card (Artwork-Backed Collector Strip) */}
      {featuredDossier && (
        <button
          type="button"
          onClick={() => onOpenDossier(featuredDossier.id)}
          className="group relative ad-cut-card ad-mag-card-sheet ad-atelier-mat border border-[#E89CB7] hover:border-[#C2185B] overflow-hidden text-right cursor-pointer active:scale-[0.99] transition-[transform,border-color]"
        >
          <div className="grid grid-cols-[1fr_108px] items-stretch min-h-[132px]">
            <div className="relative z-10 p-3.5 flex flex-col justify-between gap-2.5">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-[10px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                  <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="shrink-0 whitespace-nowrap">ملحق مختار</span>
                  <span aria-hidden="true" className="opacity-45 shrink-0">
                    ·
                  </span>
                  <span className="min-w-0 truncate">{featuredDossier.badge}</span>
                  <span aria-hidden="true" className="opacity-45 shrink-0">
                    ·
                  </span>
                  <span className="shrink-0">{toArabicDigits(featuredDossier.readingMinutes)} د</span>
                </div>
                <h3 className="font-display-ar text-[16px] font-extrabold ad-contrast-ink-primary leading-snug [text-wrap:balance]">
                  {featuredDossier.title}
                </h3>
                <p className="text-[11.5px] font-medium ad-contrast-ink-secondary leading-relaxed line-clamp-2">
                  {toneMode === 'bold'
                    ? featuredDossier.subtitleBold
                    : featuredDossier.subtitleSoft}
                </p>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold ad-contrast-ink-warm">
                <span>{isHusbandRole ? 'افتح الملحق الكامل' : 'افتحي الملحق الكامل'}</span>
                <ChevronLeft
                  className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="relative overflow-hidden bg-[#FCEEF3] border-r border-[#EFCBD7]/70">
              <ArtworkFrame
                src={DOSSIER_LEAD_ARTWORK_BY_CATEGORY[dossierCategory] ?? LEAD_DOSSIER_ARTWORK}
                alt={featuredDossier.title}
                accentHex={featuredDossier.accentHex}
                motif="crescent"
                variant="thumb"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-[50%_40%] transition-transform duration-500 group-hover:scale-105"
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
                className="ad-filigree-spandrel opacity-70 z-10"
              />
              <AtelierSilkSpandrel
                position="top-left"
                className="ad-filigree-spandrel opacity-70 z-10"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 left-2 z-20 text-[10.5px] font-extrabold text-[#360D21] bg-[#FFFDFD]/88 px-1.5 py-0.5 ad-cut-chip tabular-nums-ar"
              >
                {dossierIndexMap.get(featuredDossier.id) ?? '٠١'}
              </span>
            </div>
          </div>
        </button>
      )}

      {/* When viewing 'all': Horizontal Boutique Swipe Shelves (Apple Books style — no endless vertical wall) */}
      {dossierCategory === 'all' ? (
        <div className="flex flex-col gap-5">
          {ORDERED_DOSSIER_SHELVES.map((cat) => {
            const items = dossiers.filter((d) => DOSSIER_CATEGORY_MAP[d.id] === cat);
            if (items.length === 0) return null;

            return (
              <section key={cat} className="flex flex-col gap-2.5">
                <div className="flex items-end justify-between gap-2">
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <RoseStarOrnament className="w-3 h-3 text-[#D6286C] shrink-0" />
                      <h3 className="font-display-ar text-[15px] sm:text-[16px] font-extrabold ad-contrast-ink-primary leading-snug">
                        {DOSSIER_CATEGORY_LABELS[cat]}
                      </h3>
                      <span className="text-[10.5px] font-bold ad-contrast-ink-warm tabular-nums-ar">
                        ({toArabicDigits(items.length)})
                      </span>
                    </div>
                    <p className="text-[11px] font-medium ad-contrast-ink-secondary truncate">
                      {SHELF_SUBTITLES[cat]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onTapFeedback?.();
                      onChangeCategory(cat);
                    }}
                    className="min-h-[34px] px-1.5 inline-flex items-center gap-0.5 text-[11px] font-extrabold ad-contrast-ink-warm hover:opacity-100 shrink-0 cursor-pointer"
                  >
                    <span>عرض الكل</span>
                    <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Snap-scrolling horizontal collector cards */}
                <div className="flex items-stretch gap-2.5 overflow-x-auto ad-no-scrollbar snap-x snap-mandatory pb-1 -mx-1 px-1">
                  {items.map((dos) => {
                    const isHealth = HEALTH_DISCLAIMER_DOSSIER_IDS.has(dos.id);
                    const folioNum = dossierIndexMap.get(dos.id) ?? '٠٠';
                    return (
                      <button
                        key={dos.id}
                        type="button"
                        onClick={() => onOpenDossier(dos.id)}
                        className="group snap-start shrink-0 w-[238px] ad-cut-tile ad-mag-card-sheet border hover:border-[#C2185B] p-3.5 flex flex-col justify-between gap-2.5 text-right cursor-pointer active:scale-[0.985] transition-[transform,border-color] relative overflow-hidden"
                      >
                        {/* Accent Folio Spine Rule (RTL right edge) */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 right-0 w-[3px]"
                          style={{ backgroundColor: dos.accentHex }}
                        />

                        <div className="flex flex-col gap-1.5 ps-0.5 pe-1.5">
                          <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                            <span className="truncate">{dos.badge}</span>
                            <span className="font-display-ar text-[12px] opacity-55 shrink-0">
                              {folioNum}
                            </span>
                          </div>

                          <h4 className="font-display-ar text-[14px] font-extrabold ad-contrast-ink-primary leading-snug line-clamp-2 [text-wrap:balance]">
                            {dos.title}
                          </h4>

                          <p className="text-[11px] font-medium ad-contrast-ink-secondary leading-relaxed line-clamp-2">
                            {toneMode === 'bold' ? dos.subtitleBold : dos.subtitleSoft}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFCBD7]/60 text-[10.5px] font-bold ad-contrast-ink-secondary tabular-nums-ar pe-1.5">
                          <span className="inline-flex items-center gap-1 truncate">
                            {isHealth && (
                              <ShieldCheck className="w-3 h-3 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
                            )}
                            <span>{toArabicDigits(dos.readingMinutes)} د قراءة</span>
                            <span aria-hidden="true" className="opacity-40">
                              ·
                            </span>
                            <span>{toArabicDigits(dos.sections.length)} محاور</span>
                          </span>
                          <ChevronLeft
                            className="w-3.5 h-3.5 ad-contrast-ink-warm shrink-0 transition-transform group-hover:-translate-x-0.5"
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        /* Focused single-column mobile list for a single category (3-5 items, crisp & spacious) */
        <div className="grid grid-cols-1 gap-2.5">
          {filteredDossiers.map((dos) => {
            const isHealth = HEALTH_DISCLAIMER_DOSSIER_IDS.has(dos.id);
            const folioNum = dossierIndexMap.get(dos.id) ?? '٠٠';
            return (
              <button
                key={dos.id}
                type="button"
                onClick={() => onOpenDossier(dos.id)}
                className="group relative overflow-hidden ad-cut-tile ad-mag-card-sheet border hover:border-[#C2185B] p-4 flex flex-col justify-between gap-2.5 text-right cursor-pointer active:scale-[0.985] transition-[transform,border-color]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-[3px]"
                  style={{ backgroundColor: dos.accentHex }}
                />

                <div className="flex flex-col gap-1 pe-1.5">
                  <div className="flex items-center justify-between gap-2 text-[10.5px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                    <span>
                      {dos.badge} · {toArabicDigits(dos.readingMinutes)} د
                    </span>
                    <span className="font-display-ar text-[12px] opacity-55">{folioNum}</span>
                  </div>
                  <h4 className="font-display-ar text-[14.5px] font-extrabold ad-contrast-ink-primary leading-snug">
                    {dos.title}
                  </h4>
                  <p className="text-[11.5px] font-medium ad-contrast-ink-secondary leading-relaxed line-clamp-2">
                    {toneMode === 'bold' ? dos.subtitleBold : dos.subtitleSoft}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EFCBD7]/60 text-[10.5px] font-bold ad-contrast-ink-secondary pe-1.5">
                  <span className="inline-flex items-center gap-1">
                    {isHealth && (
                      <ShieldCheck className="w-3 h-3 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {isHealth ? 'يتضمن تنبيهاً طبياً · ' : ''}
                      {toArabicDigits(dos.sections.length)} محاور تطبيقية
                    </span>
                  </span>
                  <ChevronLeft
                    className="w-3.5 h-3.5 ad-contrast-ink-warm shrink-0 transition-transform group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Quiet Glossary Strip at bottom of Dossiers */}
      <button
        type="button"
        onClick={() => {
          onTapFeedback?.();
          onOpenGlossary();
        }}
        className="min-h-[52px] px-4 py-3 ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] hover:border-[#C2185B] flex items-center justify-between gap-3 text-right cursor-pointer transition-colors"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <BookOpen className="w-4 h-4 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex flex-col">
            <span className="font-display-ar text-[13.5px] font-extrabold ad-contrast-ink-primary truncate">
              المعجم العلمي ومصطلحات الأمان
            </span>
            <span className="text-[11px] font-medium ad-contrast-ink-secondary tabular-nums-ar truncate">
              {toArabicDigits(MAGAZINE_GLOSSARY.length)} مصطلحاً مشروحاً ببساطة ودقّة
            </span>
          </div>
        </div>
        <ChevronLeft className="w-4 h-4 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
}

interface TonightSalonViewProps {
  issues: readonly MagazineIssue[];
  dossiers: readonly SpecialEditorialDossier[];
  favoriteSet: ReadonlySet<string>;
  role: 'wife' | 'husband' | null | undefined;
  nightHeatId: NightHeatLevelId;
  onChangeNightHeat: (id: NightHeatLevelId) => void;
  selectedAngleId: ExplorationAngleId;
  onChangeAngle: (id: ExplorationAngleId) => void;
  onOpenIssue: (issueId: string) => void;
  onOpenDossier: (dossierId: string) => void;
  onOpenFantasy: (sceneId?: string) => void;
  onOpenSeries: () => void;
  onOpenVault: () => void;
  onOpenGlossary: () => void;
  onSwitchToTransformation?: (lab?: TransformationLabId) => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}

export function TonightSalonView({
  issues,
  dossiers,
  favoriteSet,
  role,
  nightHeatId,
  onChangeNightHeat,
  selectedAngleId,
  onChangeAngle,
  onOpenIssue,
  onOpenDossier,
  onOpenFantasy,
  onOpenSeries,
  onOpenVault,
  onOpenGlossary,
  onSwitchToTransformation,
  onDiscussInChat,
  onTapFeedback,
}: TonightSalonViewProps) {
  const isHusbandRole = role === 'husband';
  const [heatCopied, setHeatCopied] = useState(false);

  const preset =
    NIGHT_HEAT_PRESETS.find((p) => p.id === nightHeatId) ?? NIGHT_HEAT_PRESETS[2];
  const pickIssue = issues.find((iss) => iss.id === preset.issueId);
  const pickDossier = dossiers.find((d) => d.id === preset.dossierId);
  const pickWhisper = isHusbandRole ? preset.whisperHusband : preset.whisperWife;

  const activeAngle =
    EXPLORATION_ANGLES.find((a) => a.id === selectedAngleId) ?? EXPLORATION_ANGLES[0];
  const angleIssues = activeAngle.issueIds
    .map((id) => issues.find((iss) => iss.id === id))
    .filter((iss): iss is MagazineIssue => Boolean(iss));
  const savedIssues = issues.filter((iss) => favoriteSet.has(iss.id));

  return (
    <div className="flex flex-col gap-5 text-right pb-2">
      {/* 1. Night Heat Hero Salon */}
      <section
        aria-labelledby="mag-heat-heading"
        className="ad-cut-card ad-mag-card-sheet border p-4 sm:p-5 flex flex-col gap-3.5"
      >
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-[#D6286C] shrink-0" aria-hidden="true" />
          <h2
            id="mag-heat-heading"
            className="font-display-ar text-[16px] sm:text-[18px] font-extrabold ad-contrast-ink-primary shrink-0"
          >
            مقياس حرارة الليلة
          </h2>
          <RoseDivider color="#D6286C" className="flex-1 min-w-[20px] opacity-60" />
        </div>

        {/* 2-Column Mobile Tactile Mood Selector */}
        <div
          role="tablist"
          aria-label="اختيار حرارة الليلة"
          className="grid grid-cols-2 gap-1.5"
        >
          {NIGHT_HEAT_PRESETS.map((item) => {
            const active = item.id === preset.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  onTapFeedback?.();
                  onChangeNightHeat(item.id);
                  setHeatCopied(false);
                }}
                className={`min-h-[40px] px-2.5 py-2 ad-cut-tile border text-[11.5px] font-extrabold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#C2185B] border-[#C2185B] text-white shadow-xs'
                    : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary hover:border-[#D6286C]/70'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <p className="text-[12.5px] font-medium ad-contrast-ink-secondary leading-relaxed">
          {isHusbandRole ? preset.taglineHusband : preset.taglineWife}
        </p>

        {/* Illuminated Ready-to-Send Whisper Band */}
        <div className="ad-mag-quote-stage ad-cut-tile px-4 py-3 flex flex-col gap-2.5">
          <span className="text-[10px] font-extrabold ad-contrast-ink-warm">
            همسة افتتاحية جاهزة للإرسال
          </span>
          <p className="font-display-ar text-[14.5px] sm:text-[15.5px] font-bold ad-contrast-ink-primary leading-relaxed">
            «{pickWhisper}»
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                onTapFeedback?.();
                try {
                  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                    await navigator.clipboard.writeText(pickWhisper);
                  }
                  setHeatCopied(true);
                  window.setTimeout(() => setHeatCopied(false), 1600);
                } catch {
                  setHeatCopied(false);
                }
              }}
              className="min-h-[34px] px-3 ad-cut-chip ad-surface-porcelain-soft border border-[#E89CB7] text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5 cursor-pointer"
            >
              {heatCopied ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{heatCopied ? 'تم النسخ' : 'نسخ الهمسة'}</span>
            </button>

            {onDiscussInChat && (
              <button
                type="button"
                onClick={() => {
                  onTapFeedback?.();
                  onDiscussInChat({
                    text: pickWhisper,
                    cardRef: {
                      kind: 'magazine',
                      title: `حرارة الليلة: ${preset.label}`,
                      subtitle: isHusbandRole ? preset.taglineHusband : preset.taglineWife,
                      badge: 'مقياس حرارة الليلة',
                      accentHex: '#C2185B',
                      modeId: 'mode-magazine',
                    },
                  });
                }}
                className="min-h-[34px] px-3 ad-cut-chip bg-[#C2185B] text-white text-[11px] font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3 h-3" aria-hidden="true" />
                <span>أرسلها في الدردشة</span>
              </button>
            )}
          </div>
        </div>

        {/* 3 Visual Curated Picks (Issue shows real cover thumbnail!) */}
        <div className="grid grid-cols-1 gap-2">
          {pickIssue && (
            <button
              type="button"
              onClick={() => onOpenIssue(pickIssue.id)}
              className="min-h-[60px] p-2 ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] hover:border-[#D6286C] flex items-center gap-2.5 text-right cursor-pointer transition-colors"
            >
              <div className="w-11 h-11 shrink-0 ad-cut-chip overflow-hidden bg-[#FCEEF3] border border-[#EFCBD7]">
                <ArtworkFrame
                  src={pickIssue.coverSrc}
                  alt={pickIssue.title}
                  accentHex={pickIssue.accentHex}
                  motif={pickIssue.motif}
                  variant="thumb"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1 flex flex-col">
                <span className="text-[10px] font-extrabold ad-contrast-ink-warm">عدد الليلة</span>
                <span className="text-[12px] font-extrabold ad-contrast-ink-primary truncate">
                  {pickIssue.title}
                </span>
              </div>
              <ChevronLeft className="w-3.5 h-3.5 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
            </button>
          )}

          {pickDossier && (
            <button
              type="button"
              onClick={() => onOpenDossier(pickDossier.id)}
              className="min-h-[60px] px-3 py-2 ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] hover:border-[#D6286C] flex items-center justify-between gap-2 text-right cursor-pointer transition-colors"
            >
              <div className="min-w-0 flex flex-col">
                <span className="text-[10px] font-extrabold ad-contrast-ink-warm">
                  ملحق مقترح · {toArabicDigits(pickDossier.readingMinutes)} د
                </span>
                <span className="text-[12px] font-extrabold ad-contrast-ink-primary truncate">
                  {pickDossier.title}
                </span>
              </div>
              <ChevronLeft className="w-3.5 h-3.5 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenFantasy(preset.fantasySceneId)}
            className="min-h-[60px] px-3 py-2 ad-cut-tile ad-surface-blush border border-[#E89CB7] hover:border-[#C2185B] flex items-center justify-between gap-2 text-right cursor-pointer transition-colors"
          >
            <div className="min-w-0 flex flex-col">
              <span className="text-[10px] font-extrabold ad-contrast-ink-warm">مشهد خيال</span>
              <span className="text-[12px] font-extrabold ad-contrast-ink-primary truncate">
                افتح المشهد المناسب
              </span>
            </div>
            <ChevronLeft className="w-3.5 h-3.5 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 2. Featured Corners: Dual-POV Mini-Series Banner + Whisper Vault & Glossary Pair */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <RoseStarOrnament className="w-3.5 h-3.5 text-[#D6286C] shrink-0" />
          <h3 className="font-display-ar text-[15px] sm:text-[16px] font-extrabold ad-contrast-ink-primary shrink-0">
            أركان المساء الخاصة
          </h3>
          <RoseDivider color="#D6286C" className="flex-1 min-w-[20px] opacity-60" />
        </div>

        {/* Mini-Series Wide Artwork Showcase */}
        <button
          type="button"
          onClick={() => {
            onTapFeedback?.();
            onOpenSeries();
          }}
          className="group relative ad-cut-card ad-surface-blush border border-[#E89CB7] hover:border-[#C2185B] overflow-hidden text-right cursor-pointer active:scale-[0.99] transition-[transform,border-color]"
        >
          <div className="grid grid-cols-[1fr_108px] items-stretch">
            <div className="p-3.5 flex flex-col justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-extrabold ad-contrast-ink-warm">
                  سلسلتان قصصيتان · ٣ حلقات · منظورها / منظوره
                </span>
                <h4 className="font-display-ar text-[15.5px] font-extrabold ad-contrast-ink-primary leading-snug">
                  ليلةُ سُقوطِ القِناع · غريبان في جناح الفندق
                </h4>
                <p className="text-[11.5px] font-medium ad-contrast-ink-secondary leading-relaxed line-clamp-2">
                  سلسلتان متكاملتان تتبدّل فيهما زاوية السرد بين الزوجة والزوج، مع ١٠ اعترافات زوجية ملهمة.
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold ad-contrast-ink-warm">
                <span>{isHusbandRole ? 'ابدأ السلسلة الآن' : 'ابدئي السلسلة الآن'}</span>
                <ChevronLeft
                  className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </div>

            <div className="relative overflow-hidden bg-[#FCEEF3] border-r border-[#E89CB7]/60">
              <ArtworkFrame
                src={SERIES_BANNER_ARTWORK}
                alt="سلاسل المساء الزوجية المصوّرة"
                accentHex="#C41D5F"
                motif="crescent"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        </button>

        {/* Paired Vault & Glossary Cards */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              onTapFeedback?.();
              onOpenVault();
            }}
            className="min-h-[96px] p-3.5 ad-cut-tile ad-mag-card-sheet border hover:border-[#C2185B] flex flex-col justify-between gap-2 text-right cursor-pointer active:scale-[0.985] transition-[transform,border-color]"
          >
            <div className="flex items-center justify-between gap-2">
              <MessageCircleHeart className="w-4 h-4 text-[#C2185B]" aria-hidden="true" />
              <span className="text-[10px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                {toArabicDigits(WHISPER_VAULT.length)} همسة
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-display-ar text-[13.5px] font-extrabold ad-contrast-ink-primary leading-snug">
                خزينة الهمسات الجريئة
              </span>
              <span className="text-[10.5px] font-medium ad-contrast-ink-secondary line-clamp-1">
                نهارية · تمهيد · مديح · احتواء
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onTapFeedback?.();
              onOpenGlossary();
            }}
            className="min-h-[96px] p-3.5 ad-cut-tile ad-mag-card-sheet border hover:border-[#C2185B] flex flex-col justify-between gap-2 text-right cursor-pointer active:scale-[0.985] transition-[transform,border-color]"
          >
            <div className="flex items-center justify-between gap-2">
              <BookOpen className="w-4 h-4 ad-contrast-ink-warm" aria-hidden="true" />
              <span className="text-[10px] font-extrabold ad-contrast-ink-warm tabular-nums-ar">
                {toArabicDigits(MAGAZINE_GLOSSARY.length)} مصطلحاً
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-display-ar text-[13.5px] font-extrabold ad-contrast-ink-primary leading-snug">
                المعجم العلمي والأمان
              </span>
              <span className="text-[10.5px] font-medium ad-contrast-ink-secondary line-clamp-1">
                تشريح · نفس · ممارسة آمنة
              </span>
            </div>
          </button>
        </div>

        {onSwitchToTransformation && (
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onSwitchToTransformation('desires');
              }}
              className="min-h-[78px] p-3.5 ad-cut-tile ad-surface-blush border border-[#E89CB7] hover:border-[#C2185B] flex items-center justify-between gap-2.5 text-right cursor-pointer transition-colors"
            >
              <div className="min-w-0 flex flex-col gap-0.5">
                <span className="text-[10px] font-extrabold ad-contrast-ink-warm">
                  بوصلة الرغبات السرية
                </span>
                <span className="font-display-ar text-[13.5px] font-extrabold ad-contrast-ink-primary truncate">
                  صنّفي رغباتكِ وابني ميثاق الليلة
                </span>
              </div>
              <Compass className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onSwitchToTransformation('architect');
              }}
              className="min-h-[78px] p-3.5 ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] hover:border-[#C2185B] flex items-center justify-between gap-2.5 text-right cursor-pointer transition-colors"
            >
              <div className="min-w-0 flex flex-col gap-0.5">
                <span className="text-[10px] font-extrabold ad-contrast-ink-warm">
                  مختبر صياغة المشهد الخاص
                </span>
                <span className="font-display-ar text-[13.5px] font-extrabold ad-contrast-ink-primary truncate">
                  اختاري الطاقة والجو والإيقاع فوراً
                </span>
              </div>
              <Wand2 className="w-4 h-4 text-[#C2185B] shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* 3. Streamlined Exploration Angle Compass */}
      <section
        aria-labelledby="mag-angles-heading"
        className="flex flex-col gap-2.5 pt-1"
      >
        <div className="flex items-center gap-2">
          <Compass className="w-3.5 h-3.5 text-[#D6286C] shrink-0" aria-hidden="true" />
          <h3
            id="mag-angles-heading"
            className="font-display-ar text-[15px] font-extrabold ad-contrast-ink-primary shrink-0"
          >
            {isHusbandRole ? 'تصفّح حسب زاوية الاستكشاف' : 'تصفّحي حسب زاوية الاستكشاف'}
          </h3>
          <RoseDivider color="#D6286C" className="flex-1 min-w-[20px] opacity-60" />
        </div>

        <div
          role="tablist"
          aria-label="مداخل الاستكشاف"
          className="flex items-center gap-3.5 overflow-x-auto ad-no-scrollbar border-b border-[#EFCBD7]/75"
        >
          {EXPLORATION_ANGLES.map((angle) => {
            const isActive = angle.id === activeAngle.id;
            return (
              <button
                key={angle.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  onTapFeedback?.();
                  onChangeAngle(angle.id);
                }}
                className={`relative min-h-[38px] pb-2 pt-1 text-[11.5px] font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive ? 'ad-contrast-ink-warm' : 'ad-contrast-ink-secondary hover:opacity-100'
                }`}
              >
                {angle.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C2185B]"
                  />
                )}
              </button>
            );
          })}
        </div>

        <p className="text-[11.5px] font-medium ad-contrast-ink-secondary leading-relaxed">
          {isHusbandRole ? activeAngle.husbandPrompt : activeAngle.wifePrompt}
        </p>

        <div className="grid grid-cols-1 gap-2">
          {angleIssues.map((iss) => {
            const issTrack = getTrackForTopicId(iss.id);
            return (
              <button
                key={`angle-${activeAngle.id}-${iss.id}`}
                type="button"
                onClick={() => onOpenIssue(iss.id)}
                className="min-h-[46px] px-3 py-2 ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] hover:border-[#D6286C] flex items-center justify-between gap-2 text-right cursor-pointer transition-colors"
              >
                <div className="min-w-0 flex flex-col">
                  <span className="text-[12px] font-extrabold ad-contrast-ink-primary truncate">
                    {iss.title}
                  </span>
                  <span className="text-[10.5px] font-medium ad-contrast-ink-secondary truncate">
                    {issTrack.label} · {iss.numberArabic}
                  </span>
                </div>
                <ChevronLeft className="w-3.5 h-3.5 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
              </button>
            );
          })}
          {activeAngle.includesFantasy && (
            <button
              type="button"
              onClick={() => onOpenFantasy()}
              className="min-h-[46px] px-3 py-2 ad-cut-tile ad-surface-blush border border-[#E89CB7] hover:border-[#C41D5F] flex items-center justify-between gap-2 text-right cursor-pointer transition-colors"
            >
              <div className="min-w-0 flex flex-col">
                <span className="text-[12px] font-extrabold ad-contrast-ink-primary truncate">
                  مكتبة الخيالات المصوّرة
                </span>
                <span className="text-[10.5px] font-medium ad-contrast-ink-secondary truncate">
                  ٥ فصول متدرّجة · اختياري
                </span>
              </div>
              <ChevronLeft className="w-3.5 h-3.5 ad-contrast-ink-warm shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>

        {savedIssues.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
            <span className="font-extrabold ad-contrast-ink-warm">
              {isHusbandRole ? 'محفوظاتك السريعة:' : 'محفوظاتكِ السريعة:'}
            </span>
            {savedIssues.slice(0, 4).map((fav) => (
              <button
                key={`quick-fav-${fav.id}`}
                type="button"
                onClick={() => onOpenIssue(fav.id)}
                className="font-bold ad-contrast-ink-primary underline decoration-[#D6286C]/50 underline-offset-4 hover:text-[#C2185B] cursor-pointer"
              >
                {fav.title}
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="pt-2 border-t border-[#EFCBD7]/65">
        <EditorialPrivacyLine text={getPrivacyNote('shelf', role)} />
      </div>
    </div>
  );
}
