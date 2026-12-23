import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  Copy,
  Eye,
  EyeOff,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  DAYTIME_SPARKS,
  DIRTY_TALK_WORDS,
  EXTRA_SWIPE_CARDS,
  TELEPROMPTER_SCRIPTS,
  VOICE_UNLOCK_LADDER,
} from '../data/globalResearch';
import { AWAKENING_SCRIPTS } from '../data/liberationManifesto';
import { FUTURE_PACING_VISIONS, VERBAL_HEAT_LADDERS } from '../data/neuroIgnitionProtocol';
import {
  AWAKENING_MINI_SERIES,
  HOTEL_MINI_SERIES,
  MARITAL_CONFESSIONS,
  WHISPER_VAULT,
  WHISPER_VAULT_STAGE_LABELS,
  type WhisperVaultStage,
} from '../../data/magazineLibraryPlus';
import {
  DESIRE_COMPASS_ITEMS,
  DESIRE_REALM_LABELS,
  SCENE_AXIS_OPTIONS,
  generateCustomAwakeningScene,
  type SceneArchitectSelection,
  type SceneDynamicId,
  type SceneLexiconId,
  type SceneSettingId,
  type SceneTempoId,
} from '../../data/magazineTransformation';
import { FANTASY_CHAPTERS } from '../../data/magazineFantasies';
import { FANTASY_DECODER_MOTIFS } from '../../data/magazinePsycheAtlas';
import { SANCTUARY_ASSETS } from '../data/assets';
import type { FantasyTabId, FavoriteItem, SanctuaryState, SwipeVote, WordZone } from '../types';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { SanctuaryPlate } from '../components/SanctuaryPlate';

interface PillarFantasyProps {
  state: SanctuaryState;
  initialTab?: string;
  updateState: (updater: (prev: SanctuaryState) => SanctuaryState) => void;
  onJumpNext: (pillar: 'body', subTab?: string) => void;
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  isFavorite: (id: string) => boolean;
}

const TABS: { id: FantasyTabId; label: string }[] = [
  { id: 'verbal', label: 'الكلام الجريء والصوت' },
  { id: 'whispers', label: 'خزينة ٢٨٤ همسة' },
  { id: 'theater', label: 'مسرح الخيال والمشاهد' },
  { id: 'stories', label: 'الرؤى والقصص والاعترافات' },
  { id: 'compass', label: 'بوصلة رغبتكِ الخاصة' },
];

const ZONE_META: Record<WordZone, { label: string; color: string }> = {
  green: { label: 'أخضر · يشعلني', color: '#1f7a62' },
  yellow: { label: 'أصفر · بتمهيد', color: '#9a5611' },
  red: { label: 'أحمر · مستبعد', color: '#b92859' },
};

const VOTE_BUTTONS: { id: SwipeVote; label: string; color: string }[] = [
  { id: 'ignite', label: 'يُشعلني فوراً', color: '#b92859' },
  { id: 'curious', label: 'فضول يشدّني', color: '#ab3b65' },
  { id: 'slow', label: 'بتمهيد وبطء', color: '#1f7a62' },
  { id: 'pass', label: 'ليس الآن', color: '#c79ab0' },
];

function resolveTab(input?: string): FantasyTabId {
  if (
    input === 'verbal' ||
    input === 'whispers' ||
    input === 'theater' ||
    input === 'stories' ||
    input === 'compass'
  ) {
    return input;
  }
  return 'verbal';
}

export function PillarFantasy({
  state,
  initialTab,
  updateState,
  onJumpNext,
  onToggleFavorite,
  isFavorite,
}: PillarFantasyProps) {
  const [tab, setTab] = useState<FantasyTabId>(() => resolveTab(initialTab));
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const switchTab = (next: FantasyTabId) => {
    setTab(next);
    document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Teleprompter
  const [cueIdx, setCueIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const script = TELEPROMPTER_SCRIPTS.unmasked;
  const currentCue = script.cues[cueIdx] ?? script.cues[0];
  const [pauseLeft, setPauseLeft] = useState(currentCue.pauseSec);

  // Whisper Vault
  const [vaultStage, setVaultStage] = useState<WhisperVaultStage>('all');
  const [vaultQuery, setVaultQuery] = useState('');
  const [vaultLimit, setVaultLimit] = useState(18);

  // Theater Cinema
  const [chapterIdx, setChapterIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [frameIdx, setFrameIdx] = useState(0);
  const activeChapter = FANTASY_CHAPTERS[chapterIdx] ?? FANTASY_CHAPTERS[0];
  const activeScene = activeChapter.scenes[sceneIdx] ?? activeChapter.scenes[0];
  const activeFrame = activeScene.stages[frameIdx] ?? activeScene.stages[0];

  // Scene Architect (her voice only)
  const [selection, setSelection] = useState<SceneArchitectSelection>({
    dynamic: SCENE_AXIS_OPTIONS.dynamic[0].id as SceneDynamicId,
    setting: SCENE_AXIS_OPTIONS.setting[0].id as SceneSettingId,
    lexicon: SCENE_AXIS_OPTIONS.lexicon[0].id as SceneLexiconId,
    tempo: SCENE_AXIS_OPTIONS.tempo[0].id as SceneTempoId,
  });
  const [copiedTicket, setCopiedTicket] = useState(false);
  const generatedScene = useMemo(() => generateCustomAwakeningScene(selection, 'wife'), [selection]);

  // Decoder
  const [openMotifId, setOpenMotifId] = useState<string | null>(FANTASY_DECODER_MOTIFS[0]?.id ?? null);

  // Future-pacing visions + her-POV series
  const [visionIdx, setVisionIdx] = useState(0);
  const [visionLineIdx, setVisionLineIdx] = useState(0);
  const activeVision = FUTURE_PACING_VISIONS[visionIdx] ?? FUTURE_PACING_VISIONS[0];
  const [activeSeries, setActiveSeries] = useState<'hotel' | 'awakening'>('hotel');
  const [episodeIdx, setEpisodeIdx] = useState(0);
  const seriesObj = activeSeries === 'hotel' ? HOTEL_MINI_SERIES : AWAKENING_MINI_SERIES;
  const activeEpisode = seriesObj.episodes[episodeIdx] ?? seriesObj.episodes[0];

  // Her Private Desire Compass (NO husband turn or curtain)
  const compassDeck = useMemo(
    () => [
      ...EXTRA_SWIPE_CARDS.map((c) => ({
        id: c.id,
        kicker: c.kicker,
        title: c.title,
        text: c.wife,
      })),
      ...DESIRE_COMPASS_ITEMS.map((item) => ({
        id: item.id,
        kicker: DESIRE_REALM_LABELS[item.realm],
        title: item.title,
        text: item.wifePerspective,
      })),
    ],
    []
  );
  const [cardIdx, setCardIdx] = useState(0);
  const [showCompassSummary, setShowCompassSummary] = useState(false);
  const activeCard = compassDeck[cardIdx];

  useEffect(() => {
    if (initialTab) setTab(resolveTab(initialTab));
  }, [initialTab]);

  useEffect(() => {
    setPauseLeft(currentCue.pauseSec);
  }, [cueIdx, currentCue.pauseSec]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setPauseLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = (cueIdx + 1) % script.cues.length;
        setCueIdx(nextIdx);
        return script.cues[nextIdx].pauseSec;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [playing, cueIdx, script.cues]);

  const copyText = (id: string, text: string, incrementVault = false) => {
    try {
      void navigator.clipboard?.writeText(text);
    } catch {
      // Clipboard may be blocked
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    if (incrementVault) {
      updateState((prev) => ({ ...prev, copiedWhisperCount: prev.copiedWhisperCount + 1 }));
    }
  };

  const filteredWhispers = useMemo(() => {
    const q = vaultQuery.trim();
    return WHISPER_VAULT.filter((w) => {
      if (vaultStage !== 'all' && w.stage !== vaultStage) return false;
      if (q && !w.wifeText.includes(q)) return false;
      return true;
    });
  }, [vaultStage, vaultQuery]);

  const ignitedPicks = useMemo(
    () =>
      compassDeck.filter((c) => {
        const v = state.swipeWife[c.id];
        return v === 'ignite' || v === 'curious';
      }),
    [compassDeck, state.swipeWife]
  );

  const castCompassVote = (vote: SwipeVote) => {
    if (!activeCard) return;
    updateState((prev) => ({
      ...prev,
      swipeWife: { ...prev.swipeWife, [activeCard.id]: vote },
    }));
    if (cardIdx + 1 < compassDeck.length) {
      setCardIdx((i) => i + 1);
    } else {
      setShowCompassSummary(true);
    }
  };

  const saveTicket = () => {
    updateState((prev) => ({
      ...prev,
      savedSceneTickets: prev.savedSceneTickets.includes(generatedScene.signatureKey)
        ? prev.savedSceneTickets
        : [generatedScene.signatureKey, ...prev.savedSceneTickets].slice(0, 12),
    }));
    try {
      void navigator.clipboard?.writeText(
        `${generatedScene.title}\n${generatedScene.openingSpark}\n${generatedScene.somaticAnchor}`
      );
    } catch {
      // Clipboard may be blocked
    }
    setCopiedTicket(true);
    window.setTimeout(() => setCopiedTicket(false), 1800);
  };

  const greenCount = Object.values(state.wordZones).filter((z) => z === 'green').length;

  return (
    <div className="sc-enter w-full max-w-7xl mx-auto px-5 md:px-10 py-6 space-y-8">
      {/* Single Pillar Header */}
      <header className="relative rounded-2xl overflow-hidden min-h-[200px] sc-surface">
        <SanctuaryPlate
          src={SANCTUARY_ASSETS.fantasyHero}
          alt="الصوت والخيال والرغبة"
          accent="#b92859"
          className="absolute inset-0 w-full h-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#ffe8f0]/95 via-[#ffe8f0]/82 to-[#ffe8f0]/35"
        />
        <div className="relative z-10 p-6 md:p-9 flex flex-col justify-end min-h-[200px] space-y-2">
          <p className="text-xs text-[#9e194d] font-semibold sc-tabular">
            المحطّة ٠٢ · صوتكِ وخيالكِ وحدكِ · {state.unlockedVoiceSteps.length}/4 مراحل صوت · {ignitedPicks.length} رغبة مُشعَلة
          </p>
          <h1 className="sc-font-display text-3xl md:text-4xl font-bold text-[#360d21]">
            الصوت والخيال والرغبة
          </h1>
          <p className="text-sm text-[#4c1e34] max-w-2xl leading-relaxed">
            أدواتكِ الكاملة لإشعال عقلكِ وسمعكِ بأعلى جرأة: سلالم الكلام الصريح، خزينة الهمسات، مسرح ٢٠ مشهداً، الرؤى والقصص، وبوصلة رغبتكِ الخاصة.
          </p>
        </div>
      </header>

      {/* Single Clean Rail */}
      <nav
        aria-label="أقسام الصوت والخيال"
        className="flex items-center gap-6 overflow-x-auto sc-no-scrollbar sc-hairline-b pb-0.5"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className={`min-h-[44px] pb-3 text-sm whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
              tab === t.id
                ? 'border-[#b92859] text-[#360d21] font-bold'
                : 'border-transparent text-[#7a465f] hover:text-[#4c1e34]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* TAB 1: Verbal Heat Ladders + Teleprompter + Sorter + Voice Ladder */}
      {tab === 'verbal' && (
        <div className="space-y-12">
          {/* 5 Verbal Heat Ladders */}
          <section className="space-y-5">
            <div>
              <p className="text-xs text-[#9e194d]">برمجة السمع والجرأة · ٥ سلالم متصاعدة</p>
              <h2 className="sc-font-display text-2xl font-bold text-[#360d21] mt-1">
                سلالم الكلام الجريء والفاضح لكِ
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {VERBAL_HEAT_LADDERS.map((ladder) => (
                <article key={ladder.id} className="sc-surface rounded-2xl p-6 space-y-4">
                  <div>
                    <h3 className="sc-font-display text-xl font-bold text-[#360d21]">
                      {ladder.stageTitle}
                    </h3>
                    <p className="text-xs text-[#9e194d] mt-1">{ladder.targetEffect}</p>
                  </div>
                  <div className="space-y-2.5">
                    {ladder.lines.map((line, i) => {
                      const lid = `${ladder.id}-${i}`;
                      const favId = `verbal-${ladder.id}-${i}`;
                      const saved = isFavorite(favId);
                      return (
                        <div
                          key={lid}
                          className="rounded-xl bg-[#ffe8f0] p-4 flex items-start justify-between gap-2.5"
                        >
                          <p className="text-sm text-[#360d21] leading-relaxed">«{line}»</p>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                onToggleFavorite({
                                  id: favId,
                                  kind: 'verbal',
                                  title: ladder.stageTitle,
                                  text: line,
                                })
                              }
                              aria-label={saved ? 'إزالة من المفضّلة' : 'حفظ في المفضّلة'}
                              className={`min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center cursor-pointer ${
                                saved
                                  ? 'bg-[#b92859]/25 text-[#9e194d]'
                                  : 'bg-[#fceef3] text-[#7a465f] hover:text-[#9e194d]'
                              }`}
                            >
                              <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              type="button"
                              onClick={() => copyText(lid, line, true)}
                              aria-label="نسخ العبارة"
                              className="min-h-[38px] min-w-[38px] rounded-lg bg-[#fceef3] text-[#4c1e34] flex items-center justify-center cursor-pointer"
                            >
                              {copiedId === lid ? (
                                <Check className="w-4 h-4 text-[#1f7a62]" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* 5-Second Teleprompter */}
          <CollapsibleSection
            kicker="تدريب الإلقاء"
            title="مُلقّن الثواني الخمس (بصوتكِ المبحوح)"
            summary={script.title}
            accent="#b92859"
          >
            <div className="rounded-2xl bg-[#ffe8f0] p-8 md:p-12 text-center flex flex-col items-center justify-center min-h-[260px] space-y-5">
              <p className="text-xs text-[#9e194d] sc-tabular">
                سطر {cueIdx + 1} من {script.cues.length} · وقفة صمت: {pauseLeft} ثانية
              </p>
              <p className="sc-font-display text-2xl md:text-4xl font-bold text-[#360d21] leading-[1.45] max-w-[28ch]">
                «{currentCue.text}»
              </p>
              <div className="w-full max-w-sm h-1.5 rounded-full bg-[#fceef3] overflow-hidden">
                <div
                  className="h-full bg-[#b92859] transition-[width] duration-700"
                  style={{
                    width: `${Math.round(((currentCue.pauseSec - pauseLeft) / Math.max(1, currentCue.pauseSec)) * 100)}%`,
                  }}
                />
              </div>
              <div className="flex items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="min-h-[46px] px-6 rounded-xl bg-[#b92859] text-[#fff8fa] text-sm font-bold flex items-center gap-2 cursor-pointer"
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{playing ? 'إيقاف مؤقت' : 'تشغيل المُلقّن'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCueIdx((i) => (i + 1) % script.cues.length)}
                  className="min-h-[46px] px-4 rounded-xl bg-[#fceef3] text-[#4c1e34] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <span>التالي</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setCueIdx(0);
                    setPauseLeft(script.cues[0].pauseSec);
                  }}
                  aria-label="إعادة الضبط"
                  className="min-h-[46px] min-w-[46px] rounded-xl bg-[#fceef3] text-[#4c1e34] flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </CollapsibleSection>

          {/* Voice Unlock Ladder */}
          <CollapsibleSection
            kicker="تدريب عملي"
            title="سلّم تحرير صوتكِ (٤ خطوات)"
            summary={`أطلقتِ ${state.unlockedVoiceSteps.length} من ٤ مراحل صوتية.`}
            accent="#b92859"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {VOICE_UNLOCK_LADDER.map((item) => {
                const done = state.unlockedVoiceSteps.includes(item.step);
                return (
                  <article
                    key={item.step}
                    className="rounded-2xl bg-[#ffe8f0] p-6 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <p className="text-xs text-[#9e194d] sc-tabular font-semibold">
                        الخطوة {item.step} من 4
                      </p>
                      <h3 className="text-lg font-bold text-[#360d21]">{item.title}</h3>
                      <p className="text-sm text-[#4c1e34] leading-relaxed">{item.exercise}</p>
                      <p className="text-xs text-[#7a465f] leading-relaxed">{item.science}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          unlockedVoiceSteps: prev.unlockedVoiceSteps.includes(item.step)
                            ? prev.unlockedVoiceSteps.filter((s) => s !== item.step)
                            : [...prev.unlockedVoiceSteps, item.step],
                        }))
                      }
                      className={`min-h-[42px] w-full rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer ${
                        done ? 'bg-[#1f7a62] text-[#fff8fa]' : 'bg-[#fceef3] text-[#4c1e34]'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      <span>{done ? 'أطلقتِ هذه الدرجة' : 'تفعيل هذه المرحلة'}</span>
                    </button>
                  </article>
                );
              })}
            </div>
          </CollapsibleSection>

          {/* Word Zone Sorter */}
          <CollapsibleSection
            kicker="اختياركِ أنتِ فقط"
            title="مصفاة الكلمات والألقاب على مقاسكِ"
            summary={`أخضر: ${greenCount} من ${DIRTY_TALK_WORDS.length} عبارة تُشعل جسدكِ فوراً.`}
            accent="#b92859"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DIRTY_TALK_WORDS.map((word) => {
                const zone = state.wordZones[word.id];
                return (
                  <div key={word.id} className="rounded-2xl bg-[#ffe8f0] p-5 space-y-3">
                    <p className="text-[11px] text-[#7a465f]">{word.group}</p>
                    <p className="text-base font-bold text-[#360d21]">«{word.text}»</p>
                    <div className="grid grid-cols-3 gap-2">
                      {(['green', 'yellow', 'red'] as WordZone[]).map((z) => {
                        const active = zone === z;
                        return (
                          <button
                            key={z}
                            type="button"
                            onClick={() =>
                              updateState((prev) => ({
                                ...prev,
                                wordZones: { ...prev.wordZones, [word.id]: z },
                              }))
                            }
                            className={`min-h-[40px] px-2 rounded-lg text-[11px] font-semibold cursor-pointer ${
                              active ? 'text-[#fff8fa]' : 'bg-[#fceef3] text-[#6e3f56]'
                            }`}
                            style={active ? { backgroundColor: ZONE_META[z].color } : undefined}
                          >
                            {ZONE_META[z].label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </CollapsibleSection>
        </div>
      )}

      {/* TAB 2: Her 284-Whisper Vault + Awakening Scripts + Daytime Sparks */}
      {tab === 'whispers' && (
        <div className="space-y-12">
          {/* Daytime Sparks */}
          <section className="space-y-4">
            <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
              شرارات الإشعال النهاري (أرسليها لبدء الترقّب)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DAYTIME_SPARKS.map((spark, i) => {
                const id = `spark-${i}`;
                return (
                  <div
                    key={id}
                    className="sc-surface rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <p className="text-xs text-[#9e194d] sc-tabular">
                        {spark.time} · {spark.label}
                      </p>
                      <p className="text-sm text-[#360d21] leading-relaxed">«{spark.text}»</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(id, spark.text, true)}
                      className="min-h-[42px] w-full rounded-xl bg-[#fceef3] text-[#360d21] text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copiedId === id ? (
                        <Check className="w-4 h-4 text-[#1f7a62]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copiedId === id ? 'تم النسخ' : 'نسخ الرسالة'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Searchable Her-Only Whisper Vault */}
          <section className="space-y-5 pt-4 sc-hairline-t">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
                  خزينة همساتكِ الجريئة ({filteredWhispers.length} همسة)
                </h2>
                <p className="text-xs text-[#7a465f] mt-1">
                  مكتوبة بصوتكِ أنتِ فقط — ابحثي أو صفّي حسب لحظة الليلة وانسخي بلمسة واحدة.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#7a465f] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={vaultQuery}
                  onChange={(e) => {
                    setVaultQuery(e.target.value);
                    setVaultLimit(18);
                  }}
                  placeholder="ابحثي داخل الهمسات..."
                  className="w-full min-h-[42px] pr-9 pl-3 rounded-xl bg-[#fff7fa] border border-[#d6286c]/18 text-xs text-[#360d21] placeholder:text-[#7a465f]/70 focus:outline-none focus:border-[#b92859]"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto sc-no-scrollbar">
              {(Object.keys(WHISPER_VAULT_STAGE_LABELS) as WhisperVaultStage[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setVaultStage(st);
                    setVaultLimit(18);
                  }}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    vaultStage === st ? 'bg-[#b92859] text-[#fff8fa]' : 'bg-[#fceef3] text-[#4c1e34]'
                  }`}
                >
                  {WHISPER_VAULT_STAGE_LABELS[st]}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredWhispers.slice(0, vaultLimit).map((w) => {
                const favId = `whisper-${w.id}`;
                const saved = isFavorite(favId);
                return (
                  <div
                    key={w.id}
                    className="sc-surface rounded-2xl p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <p className="text-[11px] text-[#9e194d]">
                        {WHISPER_VAULT_STAGE_LABELS[w.stage]}
                      </p>
                      <p className="text-sm md:text-base text-[#360d21] leading-relaxed">
                        «{w.wifeText}»
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyText(w.id, w.wifeText, true)}
                        className="min-h-[38px] px-3.5 rounded-lg bg-[#fceef3] text-[#4c1e34] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedId === w.id ? (
                          <Check className="w-3.5 h-3.5 text-[#1f7a62]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === w.id ? 'نُسخت' : 'نسخ'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleFavorite({
                            id: favId,
                            kind: 'whisper',
                            title: WHISPER_VAULT_STAGE_LABELS[w.stage],
                            text: w.wifeText,
                          })
                        }
                        aria-label={saved ? 'إزالة من المفضّلة' : 'حفظ الهمسة بالمفضّلة'}
                        className={`min-h-[38px] min-w-[38px] rounded-lg flex items-center justify-center cursor-pointer ${
                          saved
                            ? 'bg-[#b92859]/25 text-[#9e194d]'
                            : 'bg-[#fceef3] text-[#7a465f] hover:text-[#9e194d]'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredWhispers.length > vaultLimit && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setVaultLimit((n) => n + 24)}
                  className="min-h-[46px] px-6 rounded-xl bg-[#fceef3] text-[#360d21] text-sm font-semibold cursor-pointer sc-tabular"
                >
                  عرض المزيد ({filteredWhispers.length - vaultLimit} متبقية)
                </button>
              </div>
            )}
          </section>

          {/* Guided Awakening Scripts */}
          <section className="space-y-5 pt-4 sc-hairline-t">
            <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
              طقوس الإشعال المسموعة لكِ
            </h2>
            <div className="space-y-5">
              {AWAKENING_SCRIPTS.map((sc) => (
                <article key={sc.id} className="sc-surface rounded-2xl p-6 md:p-8 space-y-4">
                  <p className="text-xs text-[#9e194d]">
                    {sc.vibe} · {sc.durationLabel}
                  </p>
                  <h3 className="sc-font-display text-xl font-bold text-[#360d21]">{sc.title}</h3>
                  <div className="space-y-2.5">
                    {sc.paragraphs.map((p, idx) => (
                      <p key={idx} className="text-sm md:text-base text-[#4c1e34] leading-loose">
                        {p}
                      </p>
                    ))}
                  </div>
                  <p className="text-sm text-[#9e194d] italic pt-3 sc-hairline-t">
                    «{sc.closingCommand}»
                  </p>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: 20-Scene Theater + 144 Architect + Decoder */}
      {tab === 'theater' && (
        <div className="space-y-12">
          {/* 20-Scene Theater */}
          <section className="space-y-5">
            <div className="flex items-center gap-2 overflow-x-auto sc-no-scrollbar">
              {FANTASY_CHAPTERS.map((chap, idx) => (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => {
                    setChapterIdx(idx);
                    setSceneIdx(0);
                    setFrameIdx(0);
                  }}
                  className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    idx === chapterIdx ? 'bg-[#b92859] text-[#fff8fa]' : 'sc-surface text-[#4c1e34]'
                  }`}
                >
                  {chap.romanNumeral} · {chap.title}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto sc-no-scrollbar">
              {activeChapter.scenes.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setSceneIdx(idx);
                    setFrameIdx(0);
                  }}
                  className={`min-h-[38px] px-3 rounded-lg text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                    idx === sceneIdx
                      ? 'bg-[#ffdce9] text-[#360d21] font-bold border border-[#b92859]/60'
                      : 'bg-[#fff7fa] text-[#7a465f]'
                  }`}
                >
                  {sc.title}
                </button>
              ))}
            </div>

            <article className="sc-surface rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
              <div className="relative min-h-[260px] lg:min-h-[400px]">
                <SanctuaryPlate
                  src={activeScene.visualPlateSrc}
                  alt={activeScene.title}
                  accent={activeChapter.accentHex}
                  className="w-full h-full"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#ffe8f0]/95 via-[#ffe8f0]/30 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-xs text-[#9e194d]">
                    {activeScene.numberArabic} · {activeScene.boldnessLabel}
                  </p>
                  <p className="text-xs text-[#4c1e34] mt-1">{activeScene.visualPlateCaption}</p>
                </div>
              </div>
              <div className="p-6 md:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="sc-font-display text-2xl font-bold text-[#360d21]">
                      {activeScene.title}
                    </h3>
                    <p className="text-xs text-[#7a465f] mt-1">{activeScene.kicker}</p>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {activeScene.stages.map((st, idx) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setFrameIdx(idx)}
                        className={`min-h-[38px] rounded-lg text-[11px] font-semibold cursor-pointer ${
                          idx === frameIdx
                            ? 'bg-[#b92859] text-[#fff8fa]'
                            : 'bg-[#fceef3] text-[#7a465f]'
                        }`}
                      >
                        مرحلة {idx + 1}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-2 pt-2">
                    <p className="text-xs text-[#ab3b65] font-semibold">
                      {activeFrame.stageLabel} · {activeFrame.settingNote}
                    </p>
                    <p className="text-sm text-[#4c1e34] leading-[1.85] whitespace-pre-line">
                      {activeFrame.prose}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 pt-4 sc-hairline-t text-xs">
                  <p className="text-[#1a6853] leading-relaxed">{activeScene.neuroScienceNote}</p>
                  <p className="text-[#360d21] font-medium">«{activeScene.maritalWhisper}»</p>
                </div>
              </div>
            </article>
          </section>

          {/* 144 Scene Architect */}
          <section className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-6 items-start pt-4 sc-hairline-t">
            <div className="sc-surface rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="sc-font-display text-xl font-bold text-[#360d21]">
                  صمّمي مشهد ليلتكِ (١٤٤ توليفة)
                </h2>
                <p className="text-xs text-[#7a465f] mt-1">اختاري المزاج الذي يشتعل في خيالكِ الليلة.</p>
              </div>
              {([
                { key: 'dynamic', label: 'الديناميكية' },
                { key: 'setting', label: 'الأجواء والمكان' },
                { key: 'lexicon', label: 'اللغة والصوت' },
                { key: 'tempo', label: 'الإيقاع والسرعة' },
              ] as const).map(({ key, label }) => (
                <div key={key} className="space-y-2">
                  <p className="text-xs text-[#9e194d] font-semibold">{label}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {SCENE_AXIS_OPTIONS[key].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelection((prev) => ({ ...prev, [key]: opt.id }))}
                        className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold cursor-pointer ${
                          selection[key] === opt.id
                            ? 'bg-[#b92859] text-[#fff8fa]'
                            : 'bg-[#fceef3] text-[#4c1e34]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
              <div className="flex items-start justify-between gap-4 pb-4 sc-hairline-b">
                <div>
                  <p className="text-xs text-[#ab3b65]">{generatedScene.kicker}</p>
                  <h3 className="sc-font-display text-2xl font-bold text-[#360d21] mt-1">
                    {generatedScene.title}
                  </h3>
                </div>
                <Sparkles className="w-5 h-5 text-[#9e194d] shrink-0" aria-hidden="true" />
              </div>
              <div className="space-y-3 text-sm text-[#4c1e34] leading-[1.85]">
                {generatedScene.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <div className="rounded-xl bg-[#fceef3] p-4 space-y-1.5 text-xs">
                <p className="text-[#360d21] font-semibold">الشرارة: {generatedScene.openingSpark}</p>
                <p className="text-[#1a6853]">مرساة جسدكِ: {generatedScene.somaticAnchor}</p>
              </div>
              <button
                type="button"
                onClick={saveTicket}
                className="min-h-[46px] w-full rounded-xl bg-[#b92859] text-[#fff8fa] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedTicket ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedTicket ? 'حُفظت التذكرة ونُسخت' : 'حفظ ونسخ تذكرة ليلتكِ'}</span>
              </button>
            </article>
          </section>

          {/* Fantasy Decoder */}
          <section className="space-y-4 pt-4 sc-hairline-t">
            <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
              فكّ شفرة خيالاتكِ بلا شعور بالذنب
            </h2>
            <div className="space-y-3">
              {FANTASY_DECODER_MOTIFS.map((motif) => {
                const isOpen = openMotifId === motif.id;
                return (
                  <article key={motif.id} className="sc-surface rounded-2xl overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenMotifId(isOpen ? null : motif.id)}
                      className="w-full p-5 text-right flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <div>
                        <p className="text-xs text-[#9e194d]">{motif.kicker}</p>
                        <h3 className="text-base md:text-lg font-bold text-[#360d21] mt-0.5">
                          {motif.title}
                        </h3>
                      </div>
                      <span className="text-xs text-[#7a465f] shrink-0">
                        {isOpen ? 'إغلاق' : 'فتح الشفرة'}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-6 space-y-4 sc-hairline-t pt-4">
                        <p className="text-sm text-[#4c1e34] leading-relaxed">
                          {motif.deepPsychology}
                        </p>
                        <p className="text-xs text-[#ab3b65]">
                          ما لا يعنيه هذا الخيال: {motif.notWhatItMeans}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Future-Pacing Visions + Her-POV Mini-Series + Wax Confessions */}
      {tab === 'stories' && (
        <div className="space-y-12">
          {/* Future-Pacing Visions */}
          <section className="space-y-5">
            <div>
              <p className="text-xs text-[#9e194d]">برمجة التخيل المستقبلي · ٤ مشاهد تلقينية</p>
              <h2 className="sc-font-display text-2xl font-bold text-[#360d21] mt-1">
                اغمضي عينيكِ وعِشي المشهد سطراً بسطر
              </h2>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto sc-no-scrollbar">
              {FUTURE_PACING_VISIONS.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setVisionIdx(idx);
                    setVisionLineIdx(0);
                  }}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    idx === visionIdx ? 'bg-[#b92859] text-[#fff8fa]' : 'sc-surface text-[#4c1e34]'
                  }`}
                >
                  {v.title}
                </button>
              ))}
            </div>
            <div className="sc-surface rounded-2xl p-8 md:p-12 text-center space-y-6">
              <p className="text-xs text-[#9e194d] sc-tabular">
                {activeVision.kicker} · {visionLineIdx + 1}/{activeVision.lines.length}
              </p>
              <p className="sc-font-display text-2xl md:text-3xl font-bold text-[#360d21] leading-[1.6] max-w-2xl mx-auto">
                «{activeVision.lines[visionLineIdx]}»
              </p>
              {visionLineIdx === activeVision.lines.length - 1 && (
                <p className="text-sm text-[#9e194d] italic">{activeVision.closingTrigger}</p>
              )}
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={visionLineIdx === 0}
                  onClick={() => setVisionLineIdx((i) => Math.max(0, i - 1))}
                  className="min-h-[44px] px-5 rounded-xl bg-[#fceef3] text-[#4c1e34] text-xs font-semibold disabled:opacity-35 cursor-pointer"
                >
                  السطر السابق
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setVisionLineIdx((i) => (i + 1) % activeVision.lines.length)
                  }
                  className="min-h-[44px] px-6 rounded-xl bg-[#b92859] text-[#fff8fa] text-xs font-bold cursor-pointer"
                >
                  {visionLineIdx === activeVision.lines.length - 1 ? 'إعادة المشهد' : 'السطر التالي'}
                </button>
              </div>
            </div>
          </section>

          {/* Her-POV Mini-Series Only */}
          <section className="space-y-5 pt-4 sc-hairline-t">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveSeries('hotel');
                  setEpisodeIdx(0);
                }}
                className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold cursor-pointer ${
                  activeSeries === 'hotel' ? 'bg-[#b92859] text-[#fff8fa]' : 'sc-surface text-[#4c1e34]'
                }`}
              >
                {HOTEL_MINI_SERIES.title}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveSeries('awakening');
                  setEpisodeIdx(0);
                }}
                className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold cursor-pointer ${
                  activeSeries === 'awakening'
                    ? 'bg-[#b92859] text-[#fff8fa]'
                    : 'sc-surface text-[#4c1e34]'
                }`}
              >
                {AWAKENING_MINI_SERIES.title}
              </button>
            </div>
            <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
              <div className="flex items-center gap-2 overflow-x-auto sc-no-scrollbar pb-2 sc-hairline-b">
                {seriesObj.episodes.map((ep, idx) => (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => setEpisodeIdx(idx)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs whitespace-nowrap shrink-0 cursor-pointer ${
                      idx === episodeIdx ? 'bg-[#ffdce9] text-[#360d21] font-bold' : 'text-[#7a465f]'
                    }`}
                  >
                    {ep.numberLabel}: {ep.title}
                  </button>
                ))}
              </div>
              <h3 className="sc-font-display text-2xl font-bold text-[#360d21]">
                {activeEpisode.title}
              </h3>
              <p className="text-sm md:text-base text-[#4c1e34] leading-[1.95] whitespace-pre-line">
                {activeEpisode.herPov}
              </p>
              <p className="text-xs text-[#ab3b65] pt-3 sc-hairline-t">
                تأمّل لكِ: {activeEpisode.discussionPrompt}
              </p>
            </article>
          </section>

          {/* Wax-Seal Confessions */}
          <section className="space-y-4 pt-4 sc-hairline-t">
            <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
              الاعترافات المختومة بالشمع
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {MARITAL_CONFESSIONS.map((conf) => {
                const opened = state.openedConfessionIds.includes(conf.id);
                return (
                  <article key={conf.id} className="sc-surface rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#9e194d] font-semibold">{conf.tag}</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            openedConfessionIds: prev.openedConfessionIds.includes(conf.id)
                              ? prev.openedConfessionIds
                              : [...prev.openedConfessionIds, conf.id],
                          }))
                        }
                        className="min-h-[38px] px-3 rounded-lg bg-[#fceef3] text-[#4c1e34] text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        {opened ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        <span>{opened ? 'مفتوح' : 'كسر الختم'}</span>
                      </button>
                    </div>
                    {opened ? (
                      <div className="sc-enter space-y-2.5">
                        <p className="text-sm text-[#360d21] leading-relaxed">{conf.confession}</p>
                        <p className="text-xs text-[#ab3b65] leading-relaxed">{conf.sceneSpark}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#7a465f] py-3">
                        اعتراف مختوم بانتظار لمستكِ.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: Her Private Desire Compass */}
      {tab === 'compass' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
                بوصلة رغبتكِ الخاصة
              </h2>
              <p className="text-xs text-[#7a465f] mt-1">
                اختاري بصدق تام ما يُشعل جسدكِ ويوقظ فضولكِ — محفوظة لكِ وحدكِ على جهازكِ.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCompassSummary((s) => !s)}
              className="min-h-[42px] px-4 rounded-xl bg-[#fceef3] text-[#360d21] text-xs font-bold cursor-pointer sc-tabular"
            >
              {showCompassSummary ? 'العودة للبطاقات' : `قائمتي المشتعلة (${ignitedPicks.length})`}
            </button>
          </div>

          {!showCompassSummary && activeCard ? (
            <div className="sc-surface rounded-2xl p-7 md:p-10 max-w-2xl mx-auto text-center space-y-6">
              <p className="text-xs text-[#9e194d] sc-tabular">
                {activeCard.kicker} · بطاقة {cardIdx + 1} من {compassDeck.length}
              </p>
              <h3 className="sc-font-display text-2xl md:text-3xl font-bold text-[#360d21]">
                {activeCard.title}
              </h3>
              <p className="text-sm md:text-base text-[#4c1e34] leading-loose">{activeCard.text}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                {VOTE_BUTTONS.map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => castCompassVote(btn.id)}
                    className="min-h-[46px] px-3 rounded-xl text-xs font-bold text-[#360d21] cursor-pointer hover:brightness-110"
                    style={{ backgroundColor: btn.color }}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {ignitedPicks.length === 0 ? (
                <p className="text-sm text-[#7a465f]">
                  لم تختاري بعدُ بطاقات مشتعلة — ابدئي بالتصويت من البطاقات.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ignitedPicks.map((m) => (
                    <article key={m.id} className="sc-surface rounded-2xl p-5 space-y-2">
                      <p className="text-xs text-[#9e194d] font-semibold">{m.kicker}</p>
                      <h4 className="text-base font-bold text-[#360d21]">{m.title}</h4>
                      <p className="text-xs text-[#4c1e34] leading-relaxed">{m.text}</p>
                    </article>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setCardIdx(0);
                  setShowCompassSummary(false);
                }}
                className="min-h-[42px] px-5 rounded-xl bg-[#fceef3] text-[#360d21] text-xs font-semibold cursor-pointer"
              >
                إعادة استعراض البطاقات
              </button>
            </div>
          )}
        </section>
      )}

      {/* Deliberate Cross-Link to Next Pillar */}
      <footer className="pt-6 sc-hairline-t flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#7a465f]">
          الخطوة التالية في رحلتكِ: انقلي هذه الجرأة إلى جسدكِ وتدرّبي بفضول واطمئنان.
        </p>
        <button
          type="button"
          onClick={() => onJumpNext('body', 'rear')}
          className="min-h-[46px] px-6 rounded-xl bg-[#1f7a62] text-[#fff8fa] text-sm font-bold inline-flex items-center gap-2 hover:brightness-110 cursor-pointer"
        >
          <span>انتقلي إلى الجسد والتمكّن</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
