import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  Flame,
  MessageCircleHeart,
  Sparkles,
  X,
} from 'lucide-react';
import {
  MAGAZINE_GLOSSARY,
  WHISPER_TIER_LABELS,
  type EditorialToneMode,
  type GlossaryEntry,
  type SpecialEditorialDossier,
  type WhisperTierId,
} from '../../data/magazineEnrichments';
import {
  AWAKENING_MINI_SERIES,
  HEALTH_DISCLAIMER_DOSSIER_IDS,
  HOTEL_MINI_SERIES,
  MARITAL_CONFESSIONS,
  WHISPER_VAULT,
  WHISPER_VAULT_STAGE_LABELS,
  readSavedWordZones,
  saveWordZones,
  type WhisperVaultStage,
  type WordConsentZone,
} from '../../data/magazineLibraryPlus';
import { getPrivacyNote } from '../../data/magazineEditorialMeta';
import type { ChatDiscussInput } from '../../data/types';
import { toArabicDigits } from '../../game/engine';
import { RoseDivider, RoseStarOrnament } from '../RoseFiligree';
import {
  EditorialCardKicker,
  EditorialPrivacyLine,
  RichEditorialText,
} from './MagazinePageWidgets';

export type MagazineModalMode = 'dossier' | 'glossary' | 'series' | 'vault' | null;

interface MagazineDossierModalProps {
  mode: MagazineModalMode;
  dossier: SpecialEditorialDossier | null;
  role: 'wife' | 'husband' | null | undefined;
  toneMode: EditorialToneMode;
  onChangeToneMode: (mode: EditorialToneMode) => void;
  onClose: () => void;
  onDiscussInChat?: (input: ChatDiscussInput) => void;
  onTapFeedback?: () => void;
}

const ZONE_CYCLE: readonly (WordConsentZone | undefined)[] = [undefined, 'green', 'yellow', 'red'];

const ZONE_BADGE_LABELS: Readonly<Record<WordConsentZone, string>> = {
  green: 'أخضر ✓',
  yellow: 'أصفر ~',
  red: 'أحمر ✕',
};

export function MagazineDossierModal({
  mode,
  dossier,
  role,
  toneMode,
  onChangeToneMode,
  onClose,
  onDiscussInChat,
  onTapFeedback,
}: MagazineDossierModalProps) {
  const isHusband = role === 'husband';
  const [whisperTier, setWhisperTier] = useState<WhisperTierId>(
    toneMode === 'bold' ? 'bold' : 'gentle'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [glossaryCategory, setGlossaryCategory] = useState<'all' | GlossaryEntry['category']>('all');
  const [episodeIdx, setEpisodeIdx] = useState<number>(0);
  const [activeSeriesId, setActiveSeriesId] = useState<'awakening' | 'hotel'>('awakening');
  const [povMode, setPovMode] = useState<'her' | 'his'>(isHusband ? 'his' : 'her');
  const [vaultStage, setVaultStage] = useState<WhisperVaultStage>('all');
  const [wordZones, setWordZones] = useState<Record<string, WordConsentZone>>(() =>
    readSavedWordZones()
  );
  const [sorterMode, setSorterMode] = useState<boolean>(false);

  useEffect(() => {
    setWhisperTier(toneMode === 'bold' ? 'bold' : 'gentle');
  }, [toneMode, dossier?.id]);

  useEffect(() => {
    setPovMode(isHusband ? 'his' : 'her');
  }, [isHusband]);

  useEffect(() => {
    if (!mode) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mode, onClose]);

  if (!mode) return null;
  if (mode === 'dossier' && !dossier) return null;

  const copyText = async (key: string, value: string) => {
    onTapFeedback?.();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1700);
    } catch {
      setCopiedKey(null);
    }
  };

  const cycleWordZone = (word: string) => {
    onTapFeedback?.();
    setWordZones((prev) => {
      const current = prev[word];
      const nextIdx = (ZONE_CYCLE.indexOf(current) + 1) % ZONE_CYCLE.length;
      const nextVal = ZONE_CYCLE[nextIdx];
      const updated = { ...prev };
      if (!nextVal) {
        delete updated[word];
      } else {
        updated[word] = nextVal;
      }
      saveWordZones(updated);
      return updated;
    });
  };

  const greenWords = Object.entries(wordZones)
    .filter(([, z]) => z === 'green')
    .map(([w]) => w);

  const activeWhisperSet =
    mode === 'dossier' && dossier
      ? isHusband
        ? dossier.whispersHusband
        : dossier.whispersWife
      : null;
  const activeWhisper = activeWhisperSet ? activeWhisperSet[whisperTier] : '';

  const filteredGlossary =
    glossaryCategory === 'all'
      ? MAGAZINE_GLOSSARY
      : MAGAZINE_GLOSSARY.filter((entry) => entry.category === glossaryCategory);

  const filteredVault =
    vaultStage === 'all'
      ? WHISPER_VAULT
      : WHISPER_VAULT.filter((entry) => entry.stage === vaultStage);

  const activeSeries = activeSeriesId === 'awakening' ? AWAKENING_MINI_SERIES : HOTEL_MINI_SERIES;
  const activeEpisode = activeSeries.episodes[episodeIdx] ?? activeSeries.episodes[0];
  const needsHealthDisclaimer = Boolean(
    dossier && HEALTH_DISCLAIMER_DOSSIER_IDS.has(dossier.id)
  );

  const dialogLabel =
    mode === 'glossary'
      ? 'المعجم العلمي والأمان'
      : mode === 'series'
        ? activeSeries.title
        : mode === 'vault'
          ? 'خزينة الهمسات المصنّفة'
          : dossier?.title ?? 'ملف تحريري';

  const headerKicker =
    mode === 'glossary'
      ? `المعجم العلمي والأمان · ${toArabicDigits(MAGAZINE_GLOSSARY.length)} مصطلحاً`
      : mode === 'series'
        ? 'سلسلة خيال متتابعة · منظور مزدوج (هي / هو)'
        : mode === 'vault'
          ? `خزينة الهمسات الجريئة · ${toArabicDigits(WHISPER_VAULT.length)} همسة`
          : `${dossier!.badge} · ${toArabicDigits(dossier!.readingMinutes)} د قراءة`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-5 ad-xray-backdrop ad-xray-backdrop-anim"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onTapFeedback?.();
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-[340px] sm:max-w-[392px] max-h-[76dvh] ad-cut-card ad-mag-card-sheet border border-[#EFCBD7] flex flex-col overflow-hidden shadow-[0_18px_42px_-12px_rgba(35,6,20,0.4)] ad-xray-bloom">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-12 z-10 ad-contrast-modal-gleam-silk opacity-75"
        />
        {/* Sticky Editorial Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-2 border-b border-[#D8B4C0]/55 ad-surface-porcelain-soft shrink-0">
          <div className="min-w-0 flex items-center gap-1.5 text-right">
            {mode === 'glossary' ? (
              <BookOpen className="w-3.5 h-3.5 text-[#C2185B] shrink-0" aria-hidden="true" />
            ) : mode === 'series' ? (
              <Flame className="w-3.5 h-3.5 text-[#C2185B] shrink-0" aria-hidden="true" />
            ) : (
              <RoseStarOrnament
                color={dossier?.accentHex ?? '#C2185B'}
                className="w-3 h-3 shrink-0"
              />
            )}
            <span className="text-[11.5px] font-extrabold ad-contrast-ink-warm truncate tabular-nums-ar">
              {headerKicker}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === 'dossier' && (
              <div
                role="group"
                aria-label="نبرة النص"
                className="flex items-center ad-cut-chip border border-[#EFCBD7] overflow-hidden"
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
                      className={`min-h-[34px] px-2.5 text-[11px] font-extrabold cursor-pointer transition-colors ${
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
            )}

            <button
              type="button"
              onClick={() => {
                onTapFeedback?.();
                onClose();
              }}
              aria-label="إغلاق"
              className="min-w-[44px] min-h-[44px] -me-2 flex items-center justify-center cursor-pointer group"
            >
              <span className="w-8 h-8 rounded-full ad-keycap border border-[#EFCBD7] ad-contrast-ink-primary group-hover:text-[#C2185B] group-hover:border-[#C2185B] flex items-center justify-center transition-colors">
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div className="relative flex-1 overflow-y-auto ad-no-scrollbar px-4 sm:px-5 pt-3.5 pb-8 flex flex-col gap-3 text-right">
          {/* MODE 1: GLOSSARY */}
          {mode === 'glossary' && (
            <>
              <div className="flex flex-col gap-1">
                <h2 className="font-display-ar text-[1.12rem] sm:text-[1.24rem] font-extrabold ad-contrast-ink-primary leading-snug">
                  المعجم المعرفي والأمان الزوجي
                </h2>
                <p className="text-[12.5px] ad-contrast-ink-secondary leading-relaxed">
                  شرح مبسّط لـ {toArabicDigits(MAGAZINE_GLOSSARY.length)} مفهوماً علمياً وتقنيةً مسمّاةً وقاعدة أمان متكرّرة داخل المجلة.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="تصنيف المعجم">
                {(['all', 'تشريح وأعصاب', 'نفس وعلاقة', 'أمان وممارسة'] as const).map((cat) => {
                  const active = glossaryCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        onTapFeedback?.();
                        setGlossaryCategory(cat);
                      }}
                      className={`min-h-[32px] px-2.5 py-1 ad-cut-chip border text-[10.5px] font-bold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#C2185B] border-[#C2185B] text-white'
                          : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary'
                      }`}
                    >
                      {cat === 'all' ? 'الكل' : cat}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2.5">
                {filteredGlossary.map((item) => (
                  <article
                    key={item.id}
                    className="ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] p-3 flex flex-col gap-1.5"
                  >
                    <EditorialCardKicker tag={item.category} accentHex="#C2185B" />
                    <h3 className="font-display-ar text-[14px] font-extrabold ad-contrast-ink-primary">
                      {item.term}
                    </h3>
                    <p className="text-[12px] font-bold ad-contrast-ink-body leading-[1.82]">
                      {item.definition}
                    </p>
                    <div className="ad-mag-cue-band ad-cut-tile px-2.5 py-1.5 text-[11.5px] font-semibold ad-contrast-ink-secondary">
                      {item.practicalNote}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* MODE 2: DUAL-POV 3-EPISODE FANTASY MINI-SERIES + CONFESSIONS */}
          {mode === 'series' && (
            <>
              <div
                role="tablist"
                aria-label="اختيار السلسلة القصصية"
                className="flex flex-wrap items-center gap-1.5"
              >
                {(
                  [
                    { id: 'awakening', label: AWAKENING_MINI_SERIES.title },
                    { id: 'hotel', label: HOTEL_MINI_SERIES.title },
                  ] as const
                ).map((ser) => {
                  const active = activeSeriesId === ser.id;
                  return (
                    <button
                      key={ser.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        onTapFeedback?.();
                        setActiveSeriesId(ser.id);
                        setEpisodeIdx(0);
                      }}
                      className={`min-h-[40px] px-3 py-1.5 ad-cut-chip border text-[11.5px] font-extrabold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#C2185B] border-[#C2185B] text-white'
                          : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary'
                      }`}
                    >
                      {ser.label}
                    </button>
                  );
                })}
              </div>

              <header className="flex flex-col gap-1.5">
                <h2 className="font-display-ar text-[1.12rem] sm:text-[1.24rem] font-extrabold ad-contrast-ink-primary leading-snug">
                  {activeSeries.title}
                </h2>
                <p className="text-[12.5px] ad-contrast-ink-secondary leading-relaxed">
                  {activeSeries.subtitle}
                </p>
                <EditorialPrivacyLine text={getPrivacyNote('fantasy', role)} />
              </header>

              {/* Connected 3-Chapter Illuminated Story Stepper */}
              <div
                role="tablist"
                aria-label="حلقات السلسلة"
                className="relative grid grid-cols-3 items-start gap-2 py-1"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[20px] inset-x-[16.66%] h-[2px] bg-[#EFCBD7]"
                />
                <span
                  aria-hidden="true"
                  style={{
                    width: episodeIdx === 0 ? '0%' : episodeIdx === 1 ? '33.33%' : '66.66%',
                  }}
                  className="pointer-events-none absolute top-[20px] right-[16.66%] h-[2px] bg-[#C2185B] transition-[width] duration-300"
                />
                {activeSeries.episodes.map((ep, idx) => {
                  const active = idx === episodeIdx;
                  const passed = idx < episodeIdx;
                  return (
                    <button
                      key={ep.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        onTapFeedback?.();
                        setEpisodeIdx(idx);
                      }}
                      className="relative z-10 flex flex-col items-center gap-1.5 text-center cursor-pointer min-h-[52px] px-1"
                    >
                      <span
                        className={`w-7 h-7 rounded-full border-2 text-[11px] font-extrabold tabular-nums-ar flex items-center justify-center transition-all ${
                          active
                            ? 'bg-[#C2185B] border-[#C2185B] text-white scale-110 shadow-[0_3px_10px_rgba(194,24,91,0.3)]'
                            : passed
                              ? 'bg-[#C2185B] border-[#C2185B] text-white'
                              : 'ad-surface-porcelain border-[#E89CB7] ad-contrast-ink-secondary'
                        }`}
                      >
                        {passed ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : toArabicDigits(idx + 1)}
                      </span>
                      <span
                        className={`text-[10.5px] sm:text-[11px] font-extrabold leading-snug line-clamp-2 ${
                          active ? 'text-[#360D21]' : 'text-[#5E364A]'
                        }`}
                      >
                        {ep.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Episode Card with Her/His POV Toggle */}
              <article className="ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] p-3 sm:p-3.5 flex flex-col gap-2.5">
                <EditorialCardKicker
                  tag={activeEpisode.numberLabel}
                  lensLabel={activeEpisode.vibeTag}
                  accentHex="#C2185B"
                  meta={`${toArabicDigits(activeEpisode.readingMinutes)} د`}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display-ar text-[1.04rem] sm:text-[1.12rem] font-extrabold ad-contrast-ink-primary">
                    {activeEpisode.title}
                  </h3>
                  <div
                    role="group"
                    aria-label="زاوية السرد"
                    className="flex items-center ad-cut-chip border border-[#E89CB7] overflow-hidden shrink-0"
                  >
                    {(
                      [
                        { id: 'her', label: 'منظورها (هي)' },
                        { id: 'his', label: 'منظوره (هو)' },
                      ] as const
                    ).map((opt) => {
                      const active = povMode === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            onTapFeedback?.();
                            setPovMode(opt.id);
                          }}
                          className={`min-h-[30px] px-2 py-1 text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#C2185B] text-white'
                              : 'ad-surface-blush-soft ad-contrast-ink-secondary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <RichEditorialText
                  text={povMode === 'her' ? activeEpisode.herPov : activeEpisode.hisPov}
                  dropCapFirst
                  className="text-[12.5px] sm:text-[13px] leading-[1.88] font-bold ad-contrast-ink-body [text-wrap:pretty]"
                />

                <div className="ad-mag-cue-band ad-cut-tile px-3 py-2.5 flex flex-col gap-1">
                  <span className="text-[10.5px] font-extrabold ad-contrast-ink-warm">
                    سؤال حوار اختياري بينكما:
                  </span>
                  <p className="text-[12px] font-bold ad-contrast-ink-primary">
                    {activeEpisode.discussionPrompt}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={episodeIdx === 0}
                    onClick={() => {
                      onTapFeedback?.();
                      setEpisodeIdx((i) => Math.max(0, i - 1));
                    }}
                    className="min-h-[38px] px-3 ad-cut-chip ad-surface-porcelain-soft border border-[#EFCBD7] text-[11.5px] font-bold ad-contrast-ink-primary disabled:opacity-40 cursor-pointer"
                  >
                    الحلقة السابقة
                  </button>
                  <button
                    type="button"
                    disabled={episodeIdx >= activeSeries.episodes.length - 1}
                    onClick={() => {
                      onTapFeedback?.();
                      setEpisodeIdx((i) =>
                        Math.min(activeSeries.episodes.length - 1, i + 1)
                      );
                    }}
                    className="min-h-[38px] px-3 ad-cut-chip bg-[#C2185B] text-white text-[11.5px] font-bold disabled:opacity-40 cursor-pointer"
                  >
                    الحلقة التالية
                  </button>
                </div>
              </article>

              <div className="w-28 mx-auto opacity-80">
                <RoseDivider color="#C2185B" />
              </div>

              {/* XConfessions-style Marital Confessions → Scene Sparks */}
              <section className="flex flex-col gap-2.5">
                <h3 className="font-display-ar text-[15px] font-extrabold ad-contrast-ink-primary">
                  اعترافٌ تحوّل إلى مشهد (أفكار مستلهمة)
                </h3>
                {MARITAL_CONFESSIONS.map((item) => (
                  <article
                    key={item.id}
                    className="ad-cut-tile ad-surface-blush-soft border border-[#F1AFC8] p-3.5 flex flex-col gap-2"
                  >
                    <EditorialCardKicker
                      tag={item.tag}
                      lensLabel="تجربة محرّرة · فردية"
                      accentHex="#C2185B"
                    />
                    <blockquote className="font-display-ar text-[13.5px] font-bold ad-contrast-ink-primary leading-relaxed">
                      {item.confession}
                    </blockquote>
                    <p className="text-[12px] font-semibold ad-contrast-ink-secondary leading-relaxed">
                      {item.sceneSpark}
                    </p>
                  </article>
                ))}
              </section>
            </>
          )}

          {/* MODE 3: 20-WHISPER CATEGORIZED VAULT */}
          {mode === 'vault' && (
            <>
              <header className="flex flex-col gap-1">
                <h2 className="font-display-ar text-[1.12rem] sm:text-[1.24rem] font-extrabold ad-contrast-ink-primary leading-snug">
                  خزينة الهمسات الجريئة المصنّفة
                </h2>
                <p className="text-[12.5px] ad-contrast-ink-secondary leading-relaxed">
                  {isHusband
                    ? 'اختَر اللحظة المناسبة وانسخ الهمسة أو أرسلها لزوجتك في الدردشة مباشرة.'
                    : 'اختاري اللحظة المناسبة وانسخي الهمسة أو شاركيها مع زوجكِ يدوياً متى شئتِ.'}
                </p>
              </header>

              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="تصنيف الهمسات">
                {(Object.keys(WHISPER_VAULT_STAGE_LABELS) as WhisperVaultStage[]).map((st) => {
                  const active = vaultStage === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        onTapFeedback?.();
                        setVaultStage(st);
                      }}
                      className={`min-h-[32px] px-2.5 py-1 ad-cut-chip border text-[10.5px] font-bold cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#C2185B] border-[#C2185B] text-white'
                          : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary'
                      }`}
                    >
                      {WHISPER_VAULT_STAGE_LABELS[st]}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2">
                {filteredVault.map((entry) => {
                  const text = isHusband ? entry.husbandText : entry.wifeText;
                  const isCopied = copiedKey === entry.id;
                  return (
                    <div
                      key={entry.id}
                      className="ad-mag-quote-stage ad-cut-tile border p-3 flex flex-col gap-2"
                    >
                      <span className="text-[10px] font-extrabold ad-contrast-ink-warm">
                        {WHISPER_VAULT_STAGE_LABELS[entry.stage]}
                      </span>
                      <p className="font-display-ar text-[13.5px] font-bold ad-contrast-ink-primary leading-[1.7]">
                        «{text}»
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyText(entry.id, text)}
                          className="min-h-[34px] px-2.5 ad-cut-chip ad-surface-porcelain-soft border border-[#E89CB7] text-[10.5px] font-bold ad-contrast-ink-primary inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {isCopied ? (
                            <Check className="w-3 h-3 text-[#C2185B]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3 h-3 ad-contrast-ink-warm" aria-hidden="true" />
                          )}
                          <span>{isCopied ? 'تم النسخ' : 'نسخ'}</span>
                        </button>
                        {onDiscussInChat && (
                          <button
                            type="button"
                            onClick={() => {
                              onTapFeedback?.();
                              onDiscussInChat({
                                text,
                                cardRef: {
                                  kind: 'magazine',
                                  title: 'خزينة الهمسات',
                                  subtitle: text,
                                  badge: WHISPER_VAULT_STAGE_LABELS[entry.stage],
                                  accentHex: '#C2185B',
                                  modeId: 'mode-magazine',
                                },
                              });
                              onClose();
                            }}
                            className="min-h-[34px] px-2.5 ad-cut-chip bg-[#C2185B] text-white text-[10.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <MessageCircleHeart className="w-3 h-3" aria-hidden="true" />
                            <span>إرسال للدردشة</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* MODE 4: SPECIAL DOSSIER */}
          {mode === 'dossier' && dossier && (
            <>
              <header className="flex flex-col gap-1.5">
                <span className="text-[10.5px] font-extrabold ad-contrast-ink-secondary">
                  {dossier.trackLabel}
                </span>
                <h2 className="font-display-ar text-[1.12rem] sm:text-[1.24rem] font-extrabold ad-contrast-ink-primary leading-[1.3] [text-wrap:balance]">
                  {dossier.title}
                </h2>
                <p className="font-display-ar text-[13px] sm:text-[13.5px] font-bold ad-contrast-ink-secondary leading-[1.68] [text-wrap:pretty]">
                  {toneMode === 'bold' ? dossier.subtitleBold : dossier.subtitleSoft}
                </p>
                <EditorialPrivacyLine text={getPrivacyNote('cover', role)} />
              </header>

              {needsHealthDisclaimer && (
                <div className="ad-cut-tile ad-mag-cue-band border border-[#E89CB7] p-2.5 flex items-start gap-2 text-[11px] font-semibold ad-contrast-ink-secondary leading-relaxed">
                  <AlertCircle className="w-3.5 h-3.5 ad-contrast-ink-warm shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    تنبيه تثقيفي: هذه المادة للتوعية العامة وليست تشخيصاً طبياً ولا بديلاً عن استشارة طبيبة نسائية أو مختصة مرخّصة عند وجود ألم متكرّر أو أعراض صحية.
                  </span>
                </div>
              )}

              <div className="w-24 mx-auto opacity-75">
                <RoseDivider color={dossier.accentHex} />
              </div>

              {/* Editorial Sections */}
              <div className="flex flex-col gap-2.5">
                {dossier.sections.map((sec) => (
                  <article
                    key={sec.id}
                    className="ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] p-3 flex flex-col gap-2"
                  >
                    <EditorialCardKicker tag={sec.lensLabel} accentHex={dossier.accentHex} />
                    <h3 className="font-display-ar text-[14px] sm:text-[15px] font-extrabold ad-contrast-ink-primary leading-snug">
                      {sec.title}
                    </h3>
                    <RichEditorialText
                      text={toneMode === 'bold' ? sec.bodyBold : sec.bodySoft}
                      className="text-[12.5px] leading-[1.88] font-bold ad-contrast-ink-body [text-wrap:pretty]"
                    />
                    <div className="ad-mag-cue-band ad-cut-tile px-2.5 py-1.5 text-[11.5px] font-bold ad-contrast-ink-secondary leading-relaxed">
                      {sec.cue}
                    </div>
                  </article>
                ))}
              </div>

              {/* Interactive Nickname Library + Local Green/Yellow/Red Sorter */}
              {dossier.nicknameGroups && dossier.nicknameGroups.length > 0 && (
                <section className="ad-cut-tile ad-surface-blush-soft border border-[#F1AFC8] p-4 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#F2D4DF]">
                    <span className="text-[11px] font-extrabold ad-contrast-ink-warm">
                      {sorterMode
                        ? 'وضع الفرز الخاص: اضغطي لتصنيف اللقب (أخضر / أصفر / أحمر)'
                        : 'مكتبة أسماء الدلع الحميمي · اضغطي للنسخ'}
                    </span>
                    <button
                      type="button"
                      aria-pressed={sorterMode}
                      onClick={() => {
                        onTapFeedback?.();
                        setSorterMode((s) => !s);
                      }}
                      className={`min-h-[32px] px-2.5 py-1 ad-cut-chip border text-[10.5px] font-extrabold cursor-pointer transition-colors ${
                        sorterMode
                          ? 'bg-[#C2185B] border-[#C2185B] text-white'
                          : 'ad-surface-porcelain-soft border-[#E89CB7] ad-contrast-ink-warm'
                      }`}
                    >
                      {sorterMode ? 'إنهاء الفرز (وضع النسخ)' : 'فرز: أخضر / أصفر / أحمر'}
                    </button>
                  </div>

                  {dossier.nicknameGroups.map((grp) => {
                    const list = isHusband ? grp.forWife : grp.forHusband;
                    const secondaryList = isHusband ? grp.forHusband : grp.forWife;
                    const renderChip = (nick: string, prefix: string, secondary: boolean) => {
                      const k = `${prefix}-${grp.id}-${nick}`;
                      const isCopied = copiedKey === k;
                      const zone = wordZones[nick];
                      const zoneClasses =
                        zone === 'green'
                          ? 'border-[#1E7E4E] ring-1 ring-[#1E7E4E]/30'
                          : zone === 'yellow'
                            ? 'border-[#B27B12] ring-1 ring-[#B27B12]/30'
                            : zone === 'red'
                              ? 'border-[#B4233C] opacity-60 line-through'
                              : secondary
                                ? 'border-[#EFCBD7]'
                                : 'border-[#E89CB7]';
                      return (
                        <button
                          key={k}
                          type="button"
                          onClick={() => (sorterMode ? cycleWordZone(nick) : copyText(k, nick))}
                          className={`min-h-[34px] px-2.5 py-1 ad-cut-chip ${
                            secondary ? 'ad-surface-blush' : 'ad-surface-porcelain-soft'
                          } border hover:border-[#C2185B] text-[12px] font-bold ad-contrast-ink-primary inline-flex items-center gap-1.5 cursor-pointer active:scale-[0.97] ${zoneClasses}`}
                        >
                          <span>{nick}</span>
                          {zone && (
                            <span className="text-[9.5px] font-extrabold ad-contrast-ink-secondary no-underline">
                              {ZONE_BADGE_LABELS[zone]}
                            </span>
                          )}
                          {!sorterMode && isCopied && (
                            <Check className="w-3 h-3 text-[#C2185B]" aria-hidden="true" />
                          )}
                        </button>
                      );
                    };

                    return (
                      <div
                        key={grp.id}
                        className="flex flex-col gap-2 pt-2 first:pt-0 border-t first:border-t-0 border-[#F2D4DF]"
                      >
                        <div className="flex flex-col gap-0.5">
                          <h4 className="font-display-ar text-[14px] font-extrabold ad-contrast-ink-primary">
                            {grp.moodLabel}
                          </h4>
                          <p className="text-[11.5px] font-medium ad-contrast-ink-secondary">
                            {grp.description}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10.5px] font-bold ad-contrast-ink-warm">
                            {isHusband ? 'ألقاب تهمس بها لزوجتك:' : 'ألقاب تهمسين بها لزوجكِ:'}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {list.map((nick) => renderChip(nick, 'n1', false))}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10.5px] font-bold ad-contrast-ink-secondary">
                            {isHusband ? 'ألقاب قد تناديك بها:' : 'ألقاب قد يناديكِ بها:'}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {secondaryList.map((nick) => renderChip(nick, 'n2', true))}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {greenWords.length > 0 && (
                    <div className="pt-2.5 border-t border-[#F2D4DF] flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold ad-contrast-ink-primary tabular-nums-ar">
                        قائمتك الخضراء المحفوظة محلياً ({toArabicDigits(greenWords.length)}):{' '}
                        {greenWords.slice(0, 5).join(' · ')}
                        {greenWords.length > 5 ? ' …' : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            'green-list',
                            `الألقاب التي تسعدني وتُشعلني: ${greenWords.join('، ')}`
                          )
                        }
                        className="min-h-[34px] px-3 ad-cut-chip bg-[#C2185B] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === 'green-list' ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {copiedKey === 'green-list' ? 'تم النسخ' : 'نسخ القائمة الخضراء'}
                        </span>
                      </button>
                    </div>
                  )}
                </section>
              )}

              {/* Green / Yellow / Red Verbal Consent Guide */}
              {dossier.consentBands && dossier.consentBands.length > 0 && (
                <section className="ad-cut-tile ad-surface-porcelain-soft border border-[#EFCBD7] p-4 flex flex-col gap-2.5">
                  <EditorialCardKicker
                    tag="إشارة الأمان في المشاغبة اللفظية"
                    accentHex={dossier.accentHex}
                  />
                  {dossier.consentBands.map((band) => (
                    <div
                      key={band.zone}
                      className="ad-cut-tile ad-mag-cue-band px-3 py-2.5 flex flex-col gap-0.5"
                    >
                      <span className="text-[12px] font-extrabold ad-contrast-ink-warm">
                        {band.label}
                      </span>
                      <p className="text-[11.5px] font-bold ad-contrast-ink-body leading-[1.8]">
                        {band.detail}
                      </p>
                    </div>
                  ))}
                </section>
              )}

              {/* 3-Tier Ready-to-Share Whisper Box */}
              {activeWhisperSet && (
                <section className="ad-mag-quote-stage ad-cut-tile p-3 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold ad-contrast-ink-warm inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {isHusband ? 'همسة جاهزة لزوجتك' : 'همسة جاهزة لزوجكِ'}
                      </span>
                    </span>
                    <div className="flex items-center gap-1" role="tablist" aria-label="درجة الهمسة">
                      {(['gentle', 'warm', 'bold'] as const).map((tier) => {
                        const active = whisperTier === tier;
                        return (
                          <button
                            key={tier}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => {
                              onTapFeedback?.();
                              setWhisperTier(tier);
                            }}
                            className={`min-h-[30px] px-2 py-1 ad-cut-chip border text-[10.5px] font-bold cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#C2185B] border-[#C2185B] text-white'
                                : 'ad-surface-porcelain-soft border-[#EFCBD7] ad-contrast-ink-primary'
                            }`}
                          >
                            {WHISPER_TIER_LABELS[tier]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <blockquote className="font-display-ar text-[13.5px] sm:text-[14.5px] font-bold ad-contrast-ink-primary leading-[1.72]">
                    «{activeWhisper}»
                  </blockquote>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyText('dossier-whisper', activeWhisper)}
                      className="min-h-[44px] px-3.5 ad-cut-tile ad-surface-porcelain-soft border border-[#E89CB7] text-[11.5px] font-bold ad-contrast-ink-primary inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedKey === 'dossier-whisper' ? (
                        <Check className="w-3.5 h-3.5 text-[#C2185B]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 ad-contrast-ink-warm" aria-hidden="true" />
                      )}
                      <span>
                        {copiedKey === 'dossier-whisper' ? 'تم النسخ' : 'نسخ الهمسة'}
                      </span>
                    </button>

                    {onDiscussInChat && (
                      <button
                        type="button"
                        onClick={() => {
                          onTapFeedback?.();
                          onDiscussInChat({
                            text: activeWhisper,
                            cardRef: {
                              kind: 'magazine',
                              title: dossier.title,
                              subtitle: activeWhisper,
                              badge: dossier.badge,
                              accentHex: dossier.accentHex,
                              modeId: 'mode-magazine',
                            },
                          });
                          onClose();
                        }}
                        className="min-h-[44px] px-3.5 ad-cut-tile bg-[#C2185B] text-white text-[11.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                      >
                        <MessageCircleHeart className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>مشاركة في الدردشة</span>
                      </button>
                    )}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
        {/* Subtle bottom scroll-fade hint so body prose never hard-clips */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 z-20 bg-gradient-to-t from-[#FFF9FB] via-[#FFF9FB]/75 to-transparent"
        />
      </div>
    </div>
  );
}
