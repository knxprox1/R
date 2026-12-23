import { useMemo, useState } from 'react';
import { BookOpen, Check, ChevronRight, Copy, Eye, EyeOff, Heart, Search } from 'lucide-react';
import {
  ISSUE_WHISPER_TIERS,
  SPECIAL_DOSSIERS,
  type SpecialEditorialDossier,
} from '../../data/magazineEnrichments';
import {
  DOSSIER_CATEGORY_LABELS,
  DOSSIER_CATEGORY_MAP,
  EXTRA_SPECIAL_DOSSIERS,
  type DossierCategoryId,
} from '../../data/magazineLibraryPlus';
import {
  MAGAZINE_ISSUES,
  type MagazineIssue,
  type MagazinePageData,
} from '../../data/magazineIssues';
import { FOUR_GOLDEN_DISTINCTIONS } from '../../data/magazinePsycheAtlas';
import { SANCTUARY_ASSETS } from '../data/assets';
import type { FavoriteItem, SanctuaryState } from '../types';
import { SanctuaryPlate } from '../components/SanctuaryPlate';

type LibraryTab = 'dossiers' | 'issues' | 'distinctions';

interface ChamberLibraryProps {
  state: SanctuaryState;
  updateState: (updater: (prev: SanctuaryState) => SanctuaryState) => void;
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  isFavorite: (id: string) => boolean;
}

const ALL_DOSSIERS: readonly SpecialEditorialDossier[] = [
  ...SPECIAL_DOSSIERS,
  ...EXTRA_SPECIAL_DOSSIERS,
];

function renderBoldText(text: string): React.ReactNode {
  return text.split('\n').map((para, pIdx) => {
    if (!para.trim()) return null;
    const segments = para.split(/(\*\*.*?\*\*)/g);
    return (
      <p key={pIdx} className="text-sm md:text-base text-[#4c1e34] leading-[1.95]">
        {segments.map((seg, sIdx) =>
          seg.startsWith('**') && seg.endsWith('**') ? (
            <strong key={sIdx} className="text-[#360d21] font-bold">
              {seg.slice(2, -2)}
            </strong>
          ) : (
            <span key={sIdx}>{seg}</span>
          )
        )}
      </p>
    );
  });
}

function IssuePageRenderer({
  page,
  onCopy,
  copiedId,
}: {
  page: MagazinePageData;
  onCopy: (id: string, text: string) => void;
  copiedId: string | null;
}) {
  const [revealWax, setRevealWax] = useState(false);
  const [curtainAfter, setCurtainAfter] = useState(true);
  const [storyNodeId, setStoryNodeId] = useState(
    page.kind === 'branching-story' ? page.startNodeId : ''
  );
  const [openXrayIds, setOpenXrayIds] = useState<string[]>([]);

  if (page.kind === 'cover') {
    return (
      <article className="sc-surface rounded-2xl p-6 md:p-10 space-y-5">
        <p className="text-xs text-[#9e194d] font-semibold">
          {page.sectionTag} · {page.readingMinutes} دقائق قراءة
        </p>
        <h3 className="sc-font-display text-2xl md:text-4xl font-bold text-[#360d21] leading-[1.25]">
          {page.headline}
        </h3>
        <p className="text-base text-[#c92a6a] font-medium leading-relaxed">{page.subline}</p>
        <div className="space-y-4 pt-2">{renderBoldText(page.editorialHook)}</div>
      </article>
    );
  }

  if (page.kind === 'curtain-slider') {
    const side = curtainAfter ? page.afterSide : page.beforeSide;
    return (
      <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 sc-hairline-b">
          <div>
            <p className="text-xs text-[#9e194d]">{page.sectionTag}</p>
            <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
              {page.title}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCurtainAfter(false)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                !curtainAfter ? 'bg-[#7a465f] text-[#fff8fa]' : 'bg-[#fceef3] text-[#7a465f]'
              }`}
            >
              {page.beforeSide.badge}
            </button>
            <button
              type="button"
              onClick={() => setCurtainAfter(true)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold cursor-pointer ${
                curtainAfter ? 'bg-[#9e194d] text-[#fff8fa]' : 'bg-[#fceef3] text-[#7a465f]'
              }`}
            >
              {page.afterSide.badge}
            </button>
          </div>
        </div>
        {page.visualPlateSrc && (
          <div className="relative rounded-xl overflow-hidden aspect-[16/9] max-h-[320px] w-full">
            <SanctuaryPlate src={page.visualPlateSrc} alt={page.title} accent="#9e194d" className="w-full h-full" />
          </div>
        )}
        <div className="space-y-3">
          <h4 className="text-lg font-bold text-[#360d21]">{side.sceneTitle}</h4>
          {renderBoldText(side.narrative)}
          <p className="text-xs text-[#9e194d] pt-2 sc-hairline-t">{side.sensoryNote}</p>
        </div>
      </article>
    );
  }

  if (page.kind === 'wax-seal') {
    return (
      <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-[#9e194d]">{page.sectionTag}</p>
            <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
              {page.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setRevealWax((r) => !r)}
            className="min-h-[42px] px-4 rounded-xl bg-[#9e194d] text-[#fff8fa] text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {revealWax ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span>{revealWax ? 'إخفاء' : `كسر ختم «${page.sealWord}»`}</span>
          </button>
        </div>
        {revealWax ? (
          <div className="sc-enter space-y-4 pt-2 sc-hairline-t">
            <p className="text-xs text-[#ab3b65]">{page.confessionAuthor}</p>
            <div className="space-y-3">{renderBoldText(page.confessionQuote)}</div>
            <p className="text-xs text-[#7a465f] leading-relaxed">{page.afterNote}</p>
          </div>
        ) : (
          <p className="text-sm text-[#4c1e34] leading-relaxed">{page.envelopeTeaser}</p>
        )}
      </article>
    );
  }

  if (page.kind === 'sensory-panels') {
    return (
      <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
        <div>
          <p className="text-xs text-[#9e194d]">{page.sectionTag}</p>
          <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
            {page.title}
          </h3>
          <p className="text-sm text-[#7a465f] mt-1">{page.subtitle}</p>
        </div>
        {page.visualPlateSrc && (
          <div className="relative rounded-xl overflow-hidden aspect-[16/9] max-h-[300px] w-full">
            <SanctuaryPlate src={page.visualPlateSrc} alt={page.title} accent="#9e194d" className="w-full h-full" />
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {page.panels.map((pn) => (
            <div key={pn.id} className="rounded-xl bg-[#fceef3] p-5 space-y-2">
              <p className="text-sm text-[#4c1e34] leading-relaxed">{pn.caption}</p>
              <p className="text-xs text-[#9e194d] font-semibold">«{pn.whisper}»</p>
            </div>
          ))}
        </div>
      </article>
    );
  }

  if (page.kind === 'xray-lens') {
    return (
      <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-4">
        <div>
          <p className="text-xs text-[#9e194d]">{page.sectionTag}</p>
          <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
            {page.title}
          </h3>
        </div>
        <div className="space-y-3">
          {page.points.map((pt) => {
            const revealed = openXrayIds.includes(pt.id);
            return (
              <div key={pt.id} className="rounded-xl bg-[#fceef3] p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-[#b92859] font-semibold">{page.outerMythLabel}</p>
                    <p className="text-sm font-bold text-[#360d21] mt-0.5">{pt.mythTitle}</p>
                    <p className="text-xs text-[#7a465f] mt-1 leading-relaxed">{pt.mythText}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenXrayIds((prev) =>
                        prev.includes(pt.id) ? prev.filter((id) => id !== pt.id) : [...prev, pt.id]
                      )
                    }
                    className="min-h-[38px] px-3 rounded-lg bg-[#ffe8f0] text-xs text-[#9e194d] shrink-0 cursor-pointer"
                  >
                    {revealed ? 'إخفاء الحقيقة' : 'اكشف الحقيقة'}
                  </button>
                </div>
                {revealed && (
                  <div className="sc-enter pt-3 sc-hairline-t space-y-1">
                    <p className="text-[11px] text-[#1f7a62] font-semibold">{page.innerTruthLabel}</p>
                    <p className="text-sm font-bold text-[#360d21]">{pt.truthTitle}</p>
                    <p className="text-sm text-[#4c1e34] leading-relaxed">{pt.truthText}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </article>
    );
  }

  if (page.kind === 'branching-story') {
    const node = page.nodes[storyNodeId] ?? page.nodes[page.startNodeId];
    return (
      <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
        <div>
          <p className="text-xs text-[#9e194d]">{page.sectionTag} · سرد تفاعلي</p>
          <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
            {page.title}
          </h3>
          <p className="text-xs text-[#7a465f] mt-1">{page.subtitle}</p>
        </div>
        {page.visualPlateSrc && (
          <div className="relative rounded-xl overflow-hidden aspect-[16/9] max-h-[280px] w-full">
            <SanctuaryPlate src={page.visualPlateSrc} alt={page.title} accent="#9e194d" className="w-full h-full" />
          </div>
        )}
        {node && (
          <div className="rounded-xl bg-[#ffe8f0] p-6 space-y-4">
            <p className="text-xs text-[#9e194d] font-semibold">{node.chapterLabel}</p>
            <div className="space-y-3">{renderBoldText(node.narrative)}</div>
            <p className="text-xs text-[#ab3b65]">{node.sensoryCue}</p>
            {node.choices && node.choices.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {node.choices.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setStoryNodeId(ch.nextNodeId)}
                    className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#9e194d] text-[#fff8fa] text-xs font-bold text-right cursor-pointer hover:brightness-110"
                  >
                    {ch.label}
                  </button>
                ))}
              </div>
            )}
            {node.ending && (
              <div className="pt-4 sc-hairline-t space-y-2.5">
                <p className="text-base font-bold text-[#360d21]">{node.ending.title}</p>
                <p className="text-sm text-[#4c1e34] leading-relaxed">{node.ending.affirmation}</p>
                <button
                  type="button"
                  onClick={() => onCopy(node.id, node.ending!.whisperToSend)}
                  className="min-h-[40px] px-3.5 rounded-lg bg-[#fceef3] text-xs text-[#360d21] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === node.id ? <Check className="w-3.5 h-3.5 text-[#1f7a62]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>«{node.ending.whisperToSend}»</span>
                </button>
              </div>
            )}
            {storyNodeId !== page.startNodeId && (
              <button
                type="button"
                onClick={() => setStoryNodeId(page.startNodeId)}
                className="text-xs text-[#7a465f] hover:text-[#360d21] cursor-pointer"
              >
                إعادة المسار من البداية
              </button>
            )}
          </div>
        )}
      </article>
    );
  }

  if (page.kind === 'hotspot-map') {
    return (
      <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-4">
        <div>
          <p className="text-xs text-[#9e194d]">{page.sectionTag}</p>
          <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
            {page.title}
          </h3>
          <p className="text-xs text-[#7a465f] mt-1">{page.subtitle}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {page.hotspots.map((hs) => (
            <div key={hs.id} className="rounded-xl bg-[#fceef3] p-5 space-y-2">
              <p className="text-xs text-[#9e194d] font-semibold">{hs.label}</p>
              <h4 className="text-sm font-bold text-[#360d21]">{hs.title}</h4>
              <p className="text-xs text-[#4c1e34] leading-relaxed">{hs.revelation}</p>
              <p className="text-xs text-[#1a6853]">{hs.touchCue}</p>
            </div>
          ))}
        </div>
      </article>
    );
  }

  if (page.kind === 'scratch-cards') {
    return (
      <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
        <div>
          <p className="text-xs text-[#9e194d]">{page.sectionTag}</p>
          <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
            {page.title}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#fceef3] p-5 space-y-2.5">
            <p className="text-xs text-[#9e194d] font-semibold">{page.soloCard.badge}</p>
            <h4 className="text-base font-bold text-[#360d21]">{page.soloCard.title}</h4>
            <p className="text-sm text-[#4c1e34] leading-relaxed">{page.soloCard.prompt}</p>
            <p className="text-xs text-[#7a465f]">{page.soloCard.closingCue}</p>
          </div>
          <div className="rounded-xl bg-[#fceef3] p-5 space-y-2.5">
            <p className="text-xs text-[#1a6853] font-semibold">{page.partnerCard.badge}</p>
            <h4 className="text-base font-bold text-[#360d21]">{page.partnerCard.title}</h4>
            <p className="text-sm text-[#4c1e34] leading-relaxed">{page.partnerCard.secretTrick}</p>
            <button
              type="button"
              onClick={() => onCopy(page.id, page.partnerCard.whisperToCopy)}
              className="min-h-[40px] px-3.5 rounded-lg bg-[#ffe8f0] text-xs text-[#360d21] inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === page.id ? <Check className="w-3.5 h-3.5 text-[#1f7a62]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>نسخ الهمسة</span>
            </button>
          </div>
        </div>
      </article>
    );
  }

  // covenant-contract fallback
  return (
    <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-4">
      <div>
        <p className="text-xs text-[#9e194d]">{page.sectionTag}</p>
        <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
          {page.title}
        </h3>
        <p className="text-sm text-[#4c1e34] mt-1">{page.subtitle}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        {page.clauses.map((cl) => (
          <div key={cl.id} className="rounded-xl bg-[#fceef3] p-4 text-[#4c1e34]">
            {cl.label}
          </div>
        ))}
      </div>
      <p className="text-xs text-[#ab3b65]">{page.closingBlessing}</p>
    </article>
  );
}

export function ChamberLibrary({
  state,
  updateState,
  onToggleFavorite,
  isFavorite,
}: ChamberLibraryProps) {
  const [tab, setTab] = useState<LibraryTab>('dossiers');
  const [category, setCategory] = useState<DossierCategoryId>('all');
  const [openDossierId, setOpenDossierId] = useState<string | null>(null);
  const [openIssueId, setOpenIssueId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDossiers = useMemo(() => {
    const q = searchQuery.trim();
    return ALL_DOSSIERS.filter((d) => {
      if (category !== 'all' && DOSSIER_CATEGORY_MAP[d.id] !== category) return false;
      if (q && !d.title.includes(q) && !d.subtitleBold.includes(q)) return false;
      return true;
    });
  }, [category, searchQuery]);

  const filteredIssues = useMemo(() => {
    const q = searchQuery.trim();
    if (!q) return MAGAZINE_ISSUES;
    return MAGAZINE_ISSUES.filter(
      (m) => m.title.includes(q) || m.subtitle.includes(q) || m.themeTag.includes(q)
    );
  }, [searchQuery]);

  const activeDossier = ALL_DOSSIERS.find((d) => d.id === openDossierId) ?? null;
  const activeIssue: MagazineIssue | null =
    MAGAZINE_ISSUES.find((m) => m.id === openIssueId) ?? null;

  const copyText = (id: string, text: string) => {
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard may be restricted
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const openDossier = (id: string) => {
    setOpenDossierId(id);
    updateState((prev) =>
      prev.readDossierIds.includes(id)
        ? prev
        : { ...prev, readDossierIds: [...prev.readDossierIds, id] }
    );
    document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openIssue = (id: string) => {
    setOpenIssueId(id);
    updateState((prev) =>
      prev.readIssueIds.includes(id)
        ? prev
        : { ...prev, readIssueIds: [...prev.readIssueIds, id] }
    );
    document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // FULL-SCREEN READER: Single Dossier (unabridged bodyBold!)
  if (activeDossier) {
    const dossierFavId = `dossier-${activeDossier.id}`;
    const dossierSaved = isFavorite(dossierFavId);
    const whisperFavId = `whisper-dossier-${activeDossier.id}`;
    const whisperSaved = isFavorite(whisperFavId);
    return (
      <div className="sc-enter w-full max-w-4xl mx-auto px-5 md:px-10 py-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenDossierId(null);
              document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[42px] px-4 rounded-xl bg-[#fceef3] text-[#360d21] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>العودة إلى قائمة الـ {ALL_DOSSIERS.length} ملفاً</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onToggleFavorite({
                id: dossierFavId,
                kind: 'dossier',
                title: activeDossier.title,
                text: activeDossier.subtitleBold,
              })
            }
            className={`min-h-[42px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              dossierSaved
                ? 'bg-[#9e194d] text-[#fff8fa]'
                : 'bg-[#fceef3] text-[#4c1e34] hover:text-[#360d21]'
            }`}
          >
            <Heart className="w-4 h-4" fill={dossierSaved ? 'currentColor' : 'none'} />
            <span>{dossierSaved ? 'في مفضّلتكِ' : 'حفظ الملف'}</span>
          </button>
        </div>

        <header className="space-y-3 pb-6 sc-hairline-b">
          <p className="text-xs text-[#9e194d] font-semibold">
            {activeDossier.badge} · {activeDossier.trackLabel} · {activeDossier.readingMinutes} دقائق قراءة
          </p>
          <h1 className="sc-font-display text-3xl md:text-5xl font-bold text-[#360d21] leading-[1.2]">
            {activeDossier.title}
          </h1>
          <p className="text-base md:text-lg text-[#c92a6a] font-medium leading-relaxed">
            {activeDossier.subtitleBold}
          </p>
        </header>

        <div className="space-y-8">
          {activeDossier.sections.map((sec) => (
            <article key={sec.id} className="sc-surface rounded-2xl p-6 md:p-9 space-y-4">
              <p className="text-xs text-[#9e194d] font-semibold">{sec.lensLabel}</p>
              <h2 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21]">
                {sec.title}
              </h2>
              <div className="space-y-4">{renderBoldText(sec.bodyBold)}</div>
              <p className="text-xs text-[#ab3b65] pt-3 sc-hairline-t leading-relaxed">
                {sec.cue}
              </p>
            </article>
          ))}
        </div>

        {/* Her Bold Whisper */}
        <section className="sc-surface rounded-2xl p-6 md:p-8 space-y-4">
          <h3 className="sc-font-display text-xl font-bold text-[#360d21]">
            همستكِ من هذا الملف بأعلى جرأة
          </h3>
          <div className="rounded-xl bg-[#ffe8f0] p-5 flex flex-col justify-between gap-4">
            <p className="text-sm md:text-base text-[#360d21] leading-relaxed">
              «{activeDossier.whispersWife.bold}»
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => copyText(`${activeDossier.id}-w`, activeDossier.whispersWife.bold)}
                className="min-h-[40px] px-3.5 rounded-lg bg-[#fceef3] text-xs text-[#360d21] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedId === `${activeDossier.id}-w` ? (
                  <Check className="w-3.5 h-3.5 text-[#1f7a62]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedId === `${activeDossier.id}-w` ? 'نُسخت' : 'نسخ الهمسة'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onToggleFavorite({
                    id: whisperFavId,
                    kind: 'whisper',
                    title: activeDossier.title,
                    text: activeDossier.whispersWife.bold,
                  })
                }
                aria-label={whisperSaved ? 'إزالة الهمسة من المفضّلة' : 'حفظ الهمسة بالمفضّلة'}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${
                  whisperSaved ? 'bg-[#9e194d] text-[#fff8fa]' : 'bg-[#fceef3] text-[#4c1e34]'
                }`}
              >
                <Heart className="w-3.5 h-3.5" fill={whisperSaved ? 'currentColor' : 'none'} />
                <span>{whisperSaved ? 'محفوظة' : 'مفضّلة'}</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // FULL-SCREEN READER: Single Magazine Issue (all pages + bold whispers)
  if (activeIssue) {
    const issueWhispers = ISSUE_WHISPER_TIERS[activeIssue.id];
    const issueFavId = `issue-${activeIssue.id}`;
    const issueSaved = isFavorite(issueFavId);
    const issueWhisperFavId = `whisper-issue-${activeIssue.id}`;
    const issueWhisperSaved = isFavorite(issueWhisperFavId);
    return (
      <div className="sc-enter w-full max-w-4xl mx-auto px-5 md:px-10 py-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setOpenIssueId(null);
              document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="min-h-[42px] px-4 rounded-xl bg-[#fceef3] text-[#360d21] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>العودة إلى الأعداد الـ {MAGAZINE_ISSUES.length}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onToggleFavorite({
                id: issueFavId,
                kind: 'issue',
                title: activeIssue.title,
                text: activeIssue.subtitle,
              })
            }
            className={`min-h-[42px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
              issueSaved
                ? 'bg-[#9e194d] text-[#fff8fa]'
                : 'bg-[#fceef3] text-[#4c1e34] hover:text-[#360d21]'
            }`}
          >
            <Heart className="w-4 h-4" fill={issueSaved ? 'currentColor' : 'none'} />
            <span>{issueSaved ? 'في مفضّلتكِ' : 'حفظ العدد'}</span>
          </button>
        </div>

        <header className="relative rounded-2xl overflow-hidden min-h-[240px] sc-surface">
          <SanctuaryPlate src={activeIssue.coverSrc} alt={activeIssue.title} accent={activeIssue.accentHex} className="w-full h-full" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#ffe8f0] via-[#ffe8f0]/75 to-transparent" />
          <div className="relative z-10 p-6 md:p-10 flex flex-col justify-end min-h-[240px] space-y-2">
            <p className="text-xs text-[#9e194d]">
              {activeIssue.numberArabic} · {activeIssue.themeTag} · {activeIssue.pages.length} صفحات كاملة
            </p>
            <h1 className="sc-font-display text-3xl md:text-5xl font-bold text-[#360d21]">
              {activeIssue.title}
            </h1>
            <p className="text-sm md:text-base text-[#4c1e34] max-w-[58ch] leading-relaxed">
              {activeIssue.subtitle}
            </p>
          </div>
        </header>

        <div className="space-y-6">
          {activeIssue.pages.map((pg) => (
            <IssuePageRenderer key={pg.id} page={pg} onCopy={copyText} copiedId={copiedId} />
          ))}
        </div>

        {issueWhispers && (
          <section className="sc-surface rounded-2xl p-6 md:p-8 space-y-4">
            <h3 className="sc-font-display text-xl font-bold text-[#360d21]">
              أجرأ همسة لكِ من هذا العدد
            </h3>
            <div className="rounded-xl bg-[#ffe8f0] p-5 space-y-3">
              <p className="text-sm md:text-base text-[#360d21] leading-relaxed">
                «{issueWhispers.wife.bold}»
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText(`${activeIssue.id}-wb`, issueWhispers.wife.bold)}
                  className="min-h-[38px] px-3.5 rounded-lg bg-[#fceef3] text-xs text-[#360d21] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedId === `${activeIssue.id}-wb` ? (
                    <Check className="w-3.5 h-3.5 text-[#1f7a62]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedId === `${activeIssue.id}-wb` ? 'نُسخت' : 'نسخ الهمسة'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToggleFavorite({
                      id: issueWhisperFavId,
                      kind: 'whisper',
                      title: activeIssue.title,
                      text: issueWhispers.wife.bold,
                    })
                  }
                  aria-label={issueWhisperSaved ? 'إزالة الهمسة من المفضّلة' : 'حفظ الهمسة بالمفضّلة'}
                  className={`min-h-[38px] px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${
                    issueWhisperSaved ? 'bg-[#9e194d] text-[#fff8fa]' : 'bg-[#fceef3] text-[#4c1e34]'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" fill={issueWhisperSaved ? 'currentColor' : 'none'} />
                  <span>{issueWhisperSaved ? 'محفوظة' : 'مفضّلة'}</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  // MAIN LIBRARY INDEX
  return (
    <div className="sc-enter w-full max-w-7xl mx-auto px-5 md:px-10 py-6 space-y-8">
      <header className="relative rounded-2xl overflow-hidden min-h-[200px] sc-surface">
        <SanctuaryPlate
          src={SANCTUARY_ASSETS.libraryHero}
          alt="المكتبة الجريئة الكاملة"
          accent="#9e194d"
          className="absolute inset-0 w-full h-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#ffe8f0]/95 via-[#ffe8f0]/82 to-[#ffe8f0]/35"
        />
        <div className="relative z-10 p-6 md:p-9 flex flex-col justify-end min-h-[200px] gap-4">
          <div className="space-y-2">
            <p className="text-xs text-[#9e194d] font-semibold sc-tabular">
              المحطّة ٠٤ · لكِ وحدكِ بلا حذف · {ALL_DOSSIERS.length} ملفاً · {MAGAZINE_ISSUES.length} عدداً · {state.readDossierIds.length + state.readIssueIds.length} مقروء
            </p>
            <h1 className="sc-font-display text-3xl md:text-4xl font-bold text-[#360d21]">
              المكتبة الجريئة الكاملة
            </h1>
            <p className="text-sm text-[#4c1e34] max-w-2xl leading-relaxed">
              كامل الملفات الخاصة الـ ٢٥ والأعداد التفاعلية الـ ١٢ والفروق الذهبية الأربعة بنسختها الأعلى جرأة، مع بحث فوري.
            </p>
          </div>
          <div className="relative w-full max-w-md">
            <Search className="w-4 h-4 text-[#7a465f] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحثي في الملفات أو الأعداد..."
              className="w-full min-h-[44px] pr-10 pl-4 rounded-xl bg-[#ffe8f0]/90 border border-[#d6286c]/20 text-sm text-[#360d21] placeholder:text-[#7a465f]/75 focus:outline-none focus:border-[#9e194d]"
            />
          </div>
        </div>
      </header>

      <nav aria-label="أقسام المكتبة" className="flex items-center gap-6 overflow-x-auto sc-no-scrollbar sc-hairline-b pb-0.5">
        {[
          { id: 'dossiers' as const, label: `الملفات الموسّعة (${ALL_DOSSIERS.length})` },
          { id: 'issues' as const, label: `الأعداد الكاملة (${MAGAZINE_ISSUES.length})` },
          { id: 'distinctions' as const, label: `الفروق الذهبية (${FOUR_GOLDEN_DISTINCTIONS.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[44px] pb-3 text-sm whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
              tab === item.id
                ? 'border-[#9e194d] text-[#360d21] font-bold'
                : 'border-transparent text-[#7a465f] hover:text-[#4c1e34]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* 25 DOSSIERS */}
      {tab === 'dossiers' && (
        <section className="space-y-6">
          <div className="flex items-center gap-2 overflow-x-auto sc-no-scrollbar">
            {(Object.keys(DOSSIER_CATEGORY_LABELS) as DossierCategoryId[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[#9e194d] text-[#fff8fa]'
                    : 'sc-surface text-[#4c1e34] hover:bg-[#fceef3]'
                }`}
              >
                {DOSSIER_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDossiers.map((dos) => {
              const read = state.readDossierIds.includes(dos.id);
              return (
                <button
                  key={dos.id}
                  type="button"
                  onClick={() => openDossier(dos.id)}
                  className="sc-surface rounded-2xl p-6 text-right flex flex-col justify-between gap-5 hover:border-[#9e194d]/60 transition-colors cursor-pointer group"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#9e194d]">
                      <span>{dos.badge}</span>
                      <span className="sc-tabular text-[#7a465f]">{dos.readingMinutes} د</span>
                    </div>
                    <h2 className="sc-font-display text-lg font-bold text-[#360d21] leading-snug group-hover:text-[#9e194d] transition-colors">
                      {dos.title}
                    </h2>
                    <p className="text-xs text-[#4c1e34] leading-relaxed line-clamp-3">
                      {dos.subtitleBold}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 sc-hairline-t text-xs font-bold text-[#4c1e34]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>قراءة الملف كاملاً</span>
                    </span>
                    {read && <Check className="w-4 h-4 text-[#1f7a62]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 12 FULL ISSUES */}
      {tab === 'issues' && (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIssues.map((issue) => {
            const read = state.readIssueIds.includes(issue.id);
            return (
              <button
                key={issue.id}
                type="button"
                onClick={() => openIssue(issue.id)}
                className="group sc-surface rounded-2xl overflow-hidden text-right flex flex-col hover:border-[#9e194d]/60 transition-colors cursor-pointer"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <SanctuaryPlate
                    src={issue.coverSrc}
                    alt={issue.title}
                    accent={issue.accentHex}
                    className="w-full h-full transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#fff7fa] via-[#fff7fa]/45 to-transparent" />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#9e194d] sc-tabular">
                      {issue.numberArabic} · {issue.themeTag} · {issue.pages.length} صفحات
                    </p>
                    <h2 className="sc-font-display text-xl font-bold text-[#360d21] group-hover:text-[#9e194d] transition-colors">
                      {issue.title}
                    </h2>
                    <p className="text-xs text-[#4c1e34] leading-relaxed line-clamp-3">
                      {issue.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 sc-hairline-t text-xs font-bold text-[#4c1e34]">
                    <span>افتح العدد كاملاً</span>
                    {read && <Check className="w-4 h-4 text-[#1f7a62]" />}
                  </div>
                </div>
              </button>
            );
          })}
        </section>
      )}

      {/* 4 GOLDEN DISTINCTIONS */}
      {tab === 'distinctions' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FOUR_GOLDEN_DISTINCTIONS.map((gd) => (
            <article key={gd.id} className="sc-surface rounded-2xl p-6 md:p-8 space-y-4">
              <p className="text-xs text-[#9e194d] font-semibold">
                {gd.leftTerm} ≠ {gd.rightTerm}
              </p>
              <h2 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] leading-snug">
                {gd.headline}
              </h2>
              <p className="text-sm text-[#4c1e34] leading-relaxed">{gd.scientificClarity}</p>
              <div className="grid grid-cols-1 gap-3 pt-2 text-xs">
                <div className="rounded-xl bg-[#fceef3] p-4">
                  <span className="text-[#b92859] font-semibold block mb-1">القيد القديم</span>
                  <p className="text-[#7a465f] leading-relaxed">{gd.bedroomScenarioWrong}</p>
                </div>
                <div className="rounded-xl bg-[#ffe8f0] p-4">
                  <span className="text-[#1f7a62] font-semibold block mb-1">الوعي المتحرّر</span>
                  <p className="text-[#360d21] leading-relaxed">{gd.bedroomScenarioLiberated}</p>
                </div>
              </div>
              <p className="text-xs text-[#ab3b65] pt-2 sc-hairline-t">
                همسة الإطلاق: «{gd.phraseToSayWife}»
              </p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
