import React, { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
} from 'lucide-react';
import type {
  MagazineCoverPageData,
  MagazineIssue,
  MagazinePageData,
} from '../../data/magazineIssues';
import { getIssueAngleLabels, getPrivacyNote } from '../../data/magazineEditorialMeta';
import type { DeviceRole } from '../../data/types';
import { toArabicDigits } from '../../game/engine';
import { RoseDivider } from '../RoseFiligree';
import { EditorialPrivacyLine, RichEditorialText } from './MagazinePageWidgets';

export interface IssueIndexEntry {
  key: string;
  cardIndex: number;
  kind: 'page' | 'discovery';
  page?: MagazinePageData;
  title: string;
  subtitle: string;
  sectionTag: string;
  lensLabel: string;
  thumbnailSrc?: string;
}

export function buildPageIndexMeta(
  page: MagazinePageData,
  lensLabel: string
): Pick<IssueIndexEntry, 'title' | 'subtitle' | 'sectionTag' | 'lensLabel' | 'thumbnailSrc'> {
  switch (page.kind) {
    case 'cover':
      return {
        title: page.headline,
        subtitle: page.subline,
        sectionTag: page.sectionTag,
        lensLabel,
      };
    case 'curtain-slider':
      return {
        title: page.title,
        subtitle: page.instruction,
        sectionTag: page.sectionTag,
        lensLabel,
        thumbnailSrc: page.visualPlateSrc,
      };
    case 'hotspot-map':
      return {
        title: page.title,
        subtitle: page.subtitle,
        sectionTag: page.sectionTag,
        lensLabel,
      };
    case 'wax-seal':
      return {
        title: page.title,
        subtitle: page.envelopeTeaser,
        sectionTag: page.sectionTag,
        lensLabel,
        thumbnailSrc: page.visualPlateSrc,
      };
    case 'sensory-panels':
      return {
        title: page.title,
        subtitle: page.subtitle,
        sectionTag: page.sectionTag,
        lensLabel,
        thumbnailSrc: page.visualPlateSrc,
      };
    case 'xray-lens':
      return {
        title: page.title,
        subtitle: page.instruction,
        sectionTag: page.sectionTag,
        lensLabel,
      };
    case 'scratch-cards':
      return {
        title: page.title,
        subtitle: page.subtitle,
        sectionTag: page.sectionTag,
        lensLabel,
      };
    case 'branching-story':
      return {
        title: page.title,
        subtitle: page.subtitle,
        sectionTag: page.sectionTag,
        lensLabel,
        thumbnailSrc: page.visualPlateSrc,
      };
    case 'covenant-contract':
      return {
        title: page.title,
        subtitle: page.subtitle,
        sectionTag: page.sectionTag,
        lensLabel,
        thumbnailSrc: page.visualPlateSrc,
      };
  }
}

function formatArabicOrder(num: number): string {
  return num < 10 ? `٠${toArabicDigits(num)}` : toArabicDigits(num);
}

function EditorialSealEmblem({ accentHex }: { accentHex: string }) {
  const uid = React.useId().replace(/:/g, '');
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 80 80"
      className="w-8 h-8 shrink-0 block select-none"
      fill="none"
    >
      <defs>
        <radialGradient id={`idx-seal-wax-${uid}`} cx="34%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#E6528A" />
          <stop offset="42%" stopColor={accentHex} />
          <stop offset="82%" stopColor="#6D0E38" />
          <stop offset="100%" stopColor="#420721" />
        </radialGradient>
        <linearGradient id={`idx-seal-gold-${uid}`} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#FFF0DC" />
          <stop offset="48%" stopColor="#E7BA9E" />
          <stop offset="100%" stopColor="#B8765A" />
        </linearGradient>
      </defs>
      <path
        d="M40 4 C45 4 47 7.5 51.5 8.8 C56 10 60 8.5 63.5 11.8 C67 15 66 19.2 68.8 23.2 C71.5 27.2 75.5 29 76 34 C76.5 39 73.2 42 73.2 46.5 C73.2 51 76 54.8 73.8 59.2 C71.5 63.6 67.2 63.8 64 67 C60.8 70.2 59.5 74.5 54.8 75.8 C50 77 46.5 74 42 74 C37.5 74 34 77 29.2 75.8 C24.5 74.5 23.2 70.2 20 67 C16.8 63.8 12.5 63.6 10.2 59.2 C8 54.8 10.8 51 10.8 46.5 C10.8 42 7.5 39 8 34 C8.5 29 12.5 27.2 15.2 23.2 C18 19.2 17 15 20.5 11.8 C24 8.5 28 10 32.5 8.8 C37 7.5 35 4 40 4 Z"
        fill={`url(#idx-seal-wax-${uid})`}
        stroke={`url(#idx-seal-gold-${uid})`}
        strokeWidth="1.5"
      />
      <circle
        cx="40"
        cy="40"
        r="27"
        fill="#4A0926"
        fillOpacity="0.28"
        stroke={`url(#idx-seal-gold-${uid})`}
        strokeWidth="1.25"
      />
      <path
        d="M40 21.5 L43.6 33.8 L56 30.2 L47.2 40 L56 49.8 L43.6 46.2 L40 58.5 L36.4 46.2 L24 49.8 L32.8 40 L24 30.2 L36.4 33.8 Z"
        fill={`url(#idx-seal-gold-${uid})`}
        fillOpacity="0.92"
      />
      <circle cx="40" cy="40" r="2.1" fill="#FFF4E6" />
    </svg>
  );
}

export function EditorialIssueIndex({
  issue,
  entries,
  openedKeys,
  activeEntryKey = null,
  role,
  motionEnabled = true,
  onSelectEntry,
  onBackToCover,
}: {
  issue: MagazineIssue;
  entries: IssueIndexEntry[];
  openedKeys: ReadonlySet<string>;
  activeEntryKey?: string | null;
  role?: DeviceRole | null;
  motionEnabled?: boolean;
  onSelectEntry: (cardIndex: number) => void;
  onBackToCover: () => void;
}) {
  const isHusband = role === 'husband';
  const totalCount = entries.length;
  const openedCount = entries.reduce((acc, item) => acc + (openedKeys.has(item.key) ? 1 : 0), 0);
  const progressPct = totalCount > 0 ? Math.round((openedCount / totalCount) * 100) : 0;
  const openVerb = isHusband ? 'افتح' : 'افتحي';
  const coverPage = issue.pages.find(
    (p): p is MagazineCoverPageData => p.kind === 'cover'
  );
  const angleLabels = getIssueAngleLabels(issue.id);
  const [openingExpanded, setOpeningExpanded] = useState<boolean>(
    () => !activeEntryKey && openedKeys.size === 0
  );
  const [fullLetterOpen, setFullLetterOpen] = useState<boolean>(false);
  const chaptersAnchorRef = useRef<HTMLDivElement | null>(null);
  const hookParagraphs = coverPage?.editorialHook
    ? coverPage.editorialHook
        .split(/\n{2,}/)
        .map((part) => part.trim())
        .filter(Boolean)
    : [];
  const leadParagraph = hookParagraphs[0] ?? '';
  const hasMoreParagraphs = hookParagraphs.length > 1;
  const visibleOpeningText =
    fullLetterOpen || !hasMoreParagraphs
      ? coverPage?.editorialHook ?? ''
      : leadParagraph;

  return (
    <section
      role="region"
      aria-label="فهرس العدد"
      className={`relative overflow-hidden ad-cut-card ad-mag-card-sheet border ps-5 pe-4 py-4.5 flex flex-col gap-3.5 text-right shadow-[0_12px_28px_-16px_rgba(148,22,74,0.18)] ${
        motionEnabled ? 'ad-anim-screen-curtain' : ''
      }`}
    >
      {/* Bound Magazine Spine, Gilded Page Edges & Top 2px Gleam */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2.5 z-20 ad-book-spine-edge"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-2.5 left-0 w-[3px] z-20 ad-welcome-page-edges opacity-80"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] z-20 ad-contrast-modal-gleam-silk"
      />

      {/* Centered Pure Editorial Typographic Masthead */}
      <header className="relative z-10 flex flex-col items-center text-center gap-1.5 pb-3.5 border-b border-[#D8B4C0]/45">
        <div className="w-full flex items-center justify-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-px flex-1 max-w-[44px] bg-gradient-to-l from-[#D69A86]/75 to-transparent"
          />
          <div className="min-w-0 inline-flex items-center gap-1.5 text-[11.5px] font-extrabold ad-contrast-ink-warm tracking-wide tabular-nums-ar">
            <span dir="ltr" className="font-display-en text-[13px] font-bold tracking-[0.14em] shrink-0">
              {issue.romanNumeral}
            </span>
            <span aria-hidden="true" className="opacity-40 shrink-0">·</span>
            <span className="shrink-0">{issue.numberArabic}</span>
            <span aria-hidden="true" className="opacity-40 shrink-0">·</span>
            <span className="truncate">{issue.themeTag}</span>
          </div>
          <span
            aria-hidden="true"
            className="h-px flex-1 max-w-[44px] bg-gradient-to-r from-[#D69A86]/75 to-transparent"
          />
        </div>

        <h2 className="font-display-ar text-[clamp(1.36rem,4.8vw,1.72rem)] font-extrabold ad-contrast-ink-primary leading-[1.26] max-w-[22ch] [text-wrap:balance]">
          {issue.title}
        </h2>

        {/* Show Reading Progress Strip Only Once Reading Begins */}
        {openedCount > 0 && (
          <div className="flex items-center justify-center gap-2.5 pt-0.5 w-full max-w-[220px]">
            <div className="h-[3px] flex-1 rounded-full bg-[#D8B4C0]/45 overflow-hidden">
              <span
                aria-hidden="true"
                className="block h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: issue.accentHex,
                }}
              />
            </div>
            <span className="text-[11px] font-bold ad-contrast-ink-secondary tabular-nums-ar whitespace-nowrap">
              {`فُتح ${toArabicDigits(openedCount)} من ${toArabicDigits(totalCount)}`}
            </span>
          </div>
        )}
      </header>

      {/* Smart Collapsible In-Flow Editorial Opening Letter (الافتتاحية) */}
      {coverPage && coverPage.editorialHook && (
        <section
          aria-label="افتتاحية العدد"
          className="relative z-10 flex flex-col gap-2 pb-0.5"
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-expanded={openingExpanded}
              onClick={() => setOpeningExpanded((prev) => !prev)}
              className="min-h-[44px] inline-flex items-center gap-2 text-right cursor-pointer group min-w-0"
            >
              <EditorialSealEmblem accentHex={issue.accentHex} />
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[12px] font-extrabold ad-contrast-ink-warm tracking-wide leading-tight inline-flex items-center gap-1">
                  <span>افتتاحية العدد</span>
                  {openingExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                  )}
                </span>
                <span className="text-[11px] font-semibold ad-contrast-ink-secondary tabular-nums-ar leading-tight">
                  {toArabicDigits(coverPage.readingMinutes)} د قراءة ·{' '}
                  {openingExpanded ? 'طيّ الافتتاحية' : 'قراءة الافتتاحية'}
                </span>
              </div>
            </button>

            {openingExpanded && fullLetterOpen && entries.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  chaptersAnchorRef.current?.scrollIntoView({
                    behavior: motionEnabled ? 'smooth' : 'auto',
                    block: 'start',
                  })
                }
                className="min-h-[44px] px-2.5 ad-cut-chip text-[11.5px] font-extrabold ad-contrast-ink-warm hover:opacity-80 inline-flex items-center gap-1 cursor-pointer shrink-0 transition-opacity"
              >
                <span>الأبواب</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {openingExpanded ? (
            <div className="flex flex-col gap-2">
              <RichEditorialText
                text={visibleOpeningText}
                dropCapFirst
                className="text-[12.5px] sm:text-[13px] font-bold ad-contrast-ink-body ad-mag-illuminated-prose leading-[1.88] [text-wrap:pretty]"
              />

              {hasMoreParagraphs && (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-expanded={fullLetterOpen}
                    onClick={() => setFullLetterOpen((prev) => !prev)}
                    className="min-h-[44px] text-[12px] font-extrabold ad-contrast-ink-warm hover:opacity-80 inline-flex items-center gap-1 cursor-pointer transition-opacity"
                  >
                    <span>
                      {fullLetterOpen ? 'اختصار الافتتاحية' : 'قراءة بقية الافتتاحية'}
                    </span>
                    {fullLetterOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}

              {(fullLetterOpen || !hasMoreParagraphs) && (
                <div className="pt-0.5 flex flex-col gap-1">
                  {angleLabels.length > 0 && (
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] font-bold ad-contrast-ink-warm opacity-90">
                      {angleLabels.map((label, idx) => (
                        <span key={label} className="inline-flex items-center gap-1.5">
                          {idx > 0 && (
                            <span aria-hidden="true" className="opacity-45">·</span>
                          )}
                          <span>{label}</span>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="opacity-85">
                    <EditorialPrivacyLine text={getPrivacyNote('cover', role)} />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setOpeningExpanded(true)}
              className="text-right text-[12px] font-medium ad-contrast-ink-secondary line-clamp-2 leading-[1.65] cursor-pointer hover:opacity-90 transition-opacity"
            >
              {coverPage.editorialHook}
            </button>
          )}

          <div className="pt-0.5 w-24 mx-auto opacity-75">
            <RoseDivider color={issue.accentHex} />
          </div>
        </section>
      )}

      {/* Whisper-quiet Section Label */}
      <div
        ref={chaptersAnchorRef}
        className="relative z-10 flex items-center justify-between gap-2 px-0.5 scroll-mt-2"
      >
        <span className="text-[12px] font-extrabold ad-contrast-ink-warm tracking-wide">
          أبواب هذا العدد
        </span>
        <span className="text-[11px] font-semibold ad-contrast-ink-secondary tabular-nums-ar">
          {toArabicDigits(totalCount)} أبواب · {isHusband ? 'اختر باباً للبدء' : 'اختاري باباً للبدء'}
        </span>
      </div>

      {/* Print-Editorial Hairline Contents List (Single Numeral Medallion, Zero Nested Cards) */}
      <ul
        role="list"
        aria-label="أبواب العدد"
        data-no-deck-swipe="true"
        className="relative z-10 flex flex-col divide-y divide-[#D8B4C0]/45 border-y border-[#D8B4C0]/45 -mx-1"
      >
        {entries.map((entry, idx) => {
          const isOpened = openedKeys.has(entry.key);
          const isCurrent = Boolean(activeEntryKey && entry.key === activeEntryKey);
          return (
            <li key={entry.key}>
              <button
                type="button"
                aria-current={isCurrent ? 'location' : undefined}
                onClick={() => onSelectEntry(entry.cardIndex)}
                className={`group w-full min-h-[64px] ad-index-row px-2.5 py-3.5 flex items-center gap-3 text-right cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D6286C]/60 ${
                  isCurrent
                    ? 'bg-[#FCEEF3]/85'
                    : isOpened
                      ? 'ad-index-row-opened'
                      : ''
                }`}
              >
                {/* Single Clean Numeral Medallion (turns ✓ after opened) */}
                <span
                  aria-hidden="true"
                  style={
                    isOpened || isCurrent
                      ? { backgroundColor: issue.accentHex, borderColor: issue.accentHex }
                      : undefined
                  }
                  className={`relative w-9 h-9 rounded-full border inline-flex items-center justify-center shrink-0 transition-all ${
                    isOpened || isCurrent
                      ? 'text-white'
                      : 'ad-index-medallion ad-contrast-ink-warm group-hover:border-[#C41D5F]'
                  }`}
                >
                  {isOpened && !isCurrent ? (
                    <Check className="w-4 h-4 stroke-[2.6]" />
                  ) : (
                    <span className="text-[12px] font-extrabold tabular-nums-ar leading-none">
                      {formatArabicOrder(idx + 1)}
                    </span>
                  )}
                </span>

                {/* Editorial Kicker + Chapter Headline + Complete Teaser */}
                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0 text-[11px] font-bold ad-contrast-ink-warm leading-snug">
                    <span className="font-extrabold">{entry.sectionTag}</span>
                    {entry.lensLabel && (
                      <>
                        <span aria-hidden="true" className="opacity-40">·</span>
                        <span className="ad-contrast-ink-secondary font-semibold">{entry.lensLabel}</span>
                      </>
                    )}
                  </span>
                  <span className="font-display-ar text-[14.5px] font-extrabold ad-contrast-ink-primary leading-[1.35] transition-colors [text-wrap:balance]">
                    {entry.title}
                  </span>
                  {entry.subtitle && (
                    <span className="text-[12px] font-medium ad-contrast-ink-secondary leading-[1.52] [text-wrap:pretty]">
                      {entry.subtitle}
                    </span>
                  )}
                </div>

                {/* Quiet Right-to-Left Open Cue */}
                <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-extrabold ad-contrast-ink-warm ps-0.5">
                  {isCurrent ? (
                    <span>{isHusband ? 'الآن' : 'الآن'}</span>
                  ) : isOpened ? (
                    <span className="ad-contrast-ink-secondary">قُرئ</span>
                  ) : (
                    <span className="sr-only">{openVerb}</span>
                  )}
                  <ChevronLeft
                    className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Quiet Footer Return to Cover */}
      <footer className="relative z-10 pt-1 flex flex-col items-center gap-1.5">
        <div className="w-28 opacity-75">
          <RoseDivider color={issue.accentHex} />
        </div>
        <button
          type="button"
          onClick={onBackToCover}
          className="min-h-[44px] px-4 ad-cut-chip text-[11px] font-extrabold ad-contrast-ink-warm hover:opacity-80 inline-flex items-center gap-1 cursor-pointer transition-opacity"
        >
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span>العودة لغلاف العدد</span>
        </button>
      </footer>
    </section>
  );
}
