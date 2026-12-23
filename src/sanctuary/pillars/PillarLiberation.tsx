import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Flame,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
} from 'lucide-react';
import { SHACKLE_BREAKERS } from '../../data/magazineTransformation';
import {
  ARABIC_HERITAGE_CARDS,
  BLUEPRINT_QUESTIONS,
  HENSEL_2022_STATS,
  HIDDEN_BRAKES,
  JAIYA_BLUEPRINTS,
  LEHMILLER_2018_STATS,
  MIRROR_WORK_STEPS,
  type EmpiricalStatItem,
} from '../data/globalResearch';
import {
  ENCOURAGEMENT_QUOTES,
  LIBERATION_MANIFESTO_PILLARS,
  LIBERATION_MICRO_DARES,
  WIFE_ENCOURAGEMENT_LETTERS,
} from '../data/liberationManifesto';
import {
  FOURTEEN_DAY_REWIRING,
  FROZEN_TO_BLAZING_REFRAMES,
  NEURO_IGNITION_PHASES,
} from '../data/neuroIgnitionProtocol';
import { SANCTUARY_ASSETS } from '../data/assets';
import type { BlueprintId, FavoriteItem, LiberationTabId, SanctuaryState } from '../types';
import { SanctuaryPlate } from '../components/SanctuaryPlate';
import { RichProse } from '../components/RichProse';
import { CollapsibleSection } from '../components/CollapsibleSection';

interface PillarLiberationProps {
  state: SanctuaryState;
  initialTab?: string;
  updateState: (updater: (prev: SanctuaryState) => SanctuaryState) => void;
  onToggleFavorite: (item: Omit<FavoriteItem, 'savedAt'>) => void;
  isFavorite: (id: string) => boolean;
  onJumpNext: (pillar: 'fantasy', subTab?: string) => void;
}

const TABS: { id: LiberationTabId; label: string }[] = [
  { id: 'shackles', label: 'كسر القيود والأقفال' },
  { id: 'ignition', label: 'الإشعال العصبي (٧ مراحل)' },
  { id: 'manifesto', label: 'البيان والأُذون والرسائل' },
  { id: 'identity', label: 'هويّتكِ الليلية' },
  { id: 'plan', label: '١٤ يوماً والتحدّيات' },
];

const HER_LETTERS = WIFE_ENCOURAGEMENT_LETTERS.filter((l) => l.audience === 'wife');

function StatBarList({ title, items }: { title: string; items: readonly EmpiricalStatItem[] }) {
  return (
    <div className="space-y-4">
      <h3 className="sc-font-display text-lg font-bold text-[#360d21]">{title}</h3>
      <div className="divide-y divide-[#d6286c]/10">
        {items.map((item) => (
          <div key={item.id} className="py-4 space-y-2">
            <div className="flex items-baseline justify-between gap-4">
              <p className="text-sm font-bold text-[#360d21]">{item.label}</p>
              <span className="sc-font-latin sc-tabular text-2xl font-bold text-[#d6286c] shrink-0">
                {item.percent}%
              </span>
            </div>
            <div className="h-1 w-full bg-[#fceef3] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#d6286c] rounded-full transition-[width] duration-500"
                style={{ width: `${Math.min(100, item.percent)}%` }}
              />
            </div>
            <p className="text-xs text-[#4c1e34] leading-relaxed">{item.detail}</p>
            <p className="text-[11px] text-[#7a465f]">{item.source}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function resolveTab(input?: string): LiberationTabId {
  if (
    input === 'shackles' ||
    input === 'ignition' ||
    input === 'manifesto' ||
    input === 'identity' ||
    input === 'plan'
  ) {
    return input;
  }
  return 'ignition';
}

export function PillarLiberation({
  state,
  initialTab,
  updateState,
  onToggleFavorite,
  isFavorite,
  onJumpNext,
}: PillarLiberationProps) {
  const [tab, setTab] = useState<LiberationTabId>(() => resolveTab(initialTab));
  const [activeShackleId, setActiveShackleId] = useState<string>(SHACKLE_BREAKERS[0]?.id ?? '');
  const [activePhase, setActivePhase] = useState<number>(1);
  const [showBlazing, setShowBlazing] = useState<boolean>(true);
  const [dareFilter, setDareFilter] = useState<
    'all' | 'تحرّر نفسي' | 'عهر زوجي' | 'صوت وحضور' | 'تجربة خلفية'
  >('all');

  const [mirrorRunning, setMirrorRunning] = useState(false);
  const [mirrorStepIdx, setMirrorStepIdx] = useState(0);
  const [mirrorSec, setMirrorSec] = useState(MIRROR_WORK_STEPS[0].sec);

  useEffect(() => {
    if (initialTab) setTab(resolveTab(initialTab));
  }, [initialTab]);

  const switchTab = (next: LiberationTabId) => {
    setTab(next);
    document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!mirrorRunning) return;
    const t = window.setInterval(() => {
      setMirrorSec((s) => {
        if (s > 1) return s - 1;
        const next = mirrorStepIdx + 1;
        if (next >= MIRROR_WORK_STEPS.length) {
          setMirrorRunning(false);
          updateState((prev) => ({ ...prev, mirrorWorkDoneCount: prev.mirrorWorkDoneCount + 1 }));
          setMirrorStepIdx(0);
          return MIRROR_WORK_STEPS[0].sec;
        }
        setMirrorStepIdx(next);
        return MIRROR_WORK_STEPS[next].sec;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [mirrorRunning, mirrorStepIdx, updateState]);

  const activeShackle =
    SHACKLE_BREAKERS.find((s) => s.id === activeShackleId) ?? SHACKLE_BREAKERS[0];
  const isBurned = state.burnedShackleIds.includes(activeShackle.id);

  const toggleBurn = (id: string) => {
    updateState((prev) => ({
      ...prev,
      burnedShackleIds: prev.burnedShackleIds.includes(id)
        ? prev.burnedShackleIds.filter((x) => x !== id)
        : [...prev.burnedShackleIds, id],
    }));
  };

  const togglePhase = (phaseNum: number) => {
    updateState((prev) => ({
      ...prev,
      completedIgnitionPhases: prev.completedIgnitionPhases.includes(phaseNum)
        ? prev.completedIgnitionPhases.filter((x) => x !== phaseNum)
        : [...prev.completedIgnitionPhases, phaseNum],
    }));
  };

  const togglePermission = (id: string) => {
    updateState((prev) => ({
      ...prev,
      acceptedPermissions: prev.acceptedPermissions.includes(id)
        ? prev.acceptedPermissions.filter((x) => x !== id)
        : [...prev.acceptedPermissions, id],
    }));
  };

  const toggleBrake = (id: string) => {
    updateState((prev) => ({
      ...prev,
      releasedBrakeIds: prev.releasedBrakeIds.includes(id)
        ? prev.releasedBrakeIds.filter((x) => x !== id)
        : [...prev.releasedBrakeIds, id],
    }));
  };

  const toggleDay = (day: number) => {
    updateState((prev) => ({
      ...prev,
      completedRewireDays: prev.completedRewireDays.includes(day)
        ? prev.completedRewireDays.filter((x) => x !== day)
        : [...prev.completedRewireDays, day],
    }));
  };

  const toggleDare = (id: string) => {
    updateState((prev) => ({
      ...prev,
      completedDareIds: prev.completedDareIds.includes(id)
        ? prev.completedDareIds.filter((x) => x !== id)
        : [...prev.completedDareIds, id],
    }));
  };

  const currentPhaseObj =
    NEURO_IGNITION_PHASES.find((p) => p.phase === activePhase) ?? NEURO_IGNITION_PHASES[0];
  const phaseDone = state.completedIgnitionPhases.includes(currentPhaseObj.phase);

  const meltScore = Math.min(
    100,
    Math.round(
      ((state.completedIgnitionPhases.length + state.completedRewireDays.length * 0.5 + state.burnedShackleIds.length * 0.25) /
        17) *
        100
    )
  );

  const brakeReadiness = Math.round((state.releasedBrakeIds.length / HIDDEN_BRAKES.length) * 100);

  const topBlueprint = (() => {
    const counts: Partial<Record<BlueprintId, number>> = {};
    for (const val of Object.values(state.blueprintAnswers)) {
      counts[val] = (counts[val] ?? 0) + 1;
    }
    const sorted = (Object.entries(counts) as [BlueprintId, number][]).sort((a, b) => b[1] - a[1]);
    return sorted[0] ? JAIYA_BLUEPRINTS[sorted[0][0]] : null;
  })();

  const filteredDares =
    dareFilter === 'all'
      ? LIBERATION_MICRO_DARES
      : LIBERATION_MICRO_DARES.filter((d) => d.axis === dareFilter);

  return (
    <div className="sc-enter w-full max-w-7xl mx-auto px-5 md:px-10 py-6 space-y-8">
      {/* Single Pillar Header */}
      <header className="relative rounded-2xl overflow-hidden min-h-[200px] sc-surface">
        <SanctuaryPlate
          src={SANCTUARY_ASSETS.liberationHero}
          alt="التحرّر والإشعال العصبي"
          accent="#d6286c"
          className="absolute inset-0 w-full h-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#ffe8f0]/95 via-[#ffe8f0]/82 to-[#ffe8f0]/35"
        />
        <div className="relative z-10 p-6 md:p-9 flex flex-col justify-end min-h-[200px] space-y-2">
          <p className="text-xs text-[#9e194d] font-semibold sc-tabular">
            المحطّة ٠١ · موجّهة لكِ وحدكِ · درجة الذوبان والاشتعال {meltScore}%
          </p>
          <h1 className="sc-font-display text-3xl md:text-4xl font-bold text-[#360d21]">
            التحرّر والإشعال العصبي
          </h1>
          <p className="text-sm text-[#4c1e34] max-w-2xl leading-relaxed">
            من تفكيك الخجل والبرمجة القديمة، إلى المراحل السبع التي تحوّلكِ من قطعة ثلج إلى امرأة مشتعلة واثقة بصوتها وجسدها وخيالها.
          </p>
        </div>
      </header>

      {/* Single Clean Rail */}
      <nav
        aria-label="أقسام التحرّر والإشعال"
        className="flex items-center gap-6 overflow-x-auto sc-no-scrollbar sc-hairline-b pb-0.5"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className={`min-h-[44px] pb-3 text-sm whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
              tab === t.id
                ? 'border-[#d6286c] text-[#360d21] font-bold'
                : 'border-transparent text-[#7a465f] hover:text-[#4c1e34]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* TAB 1: Shackles + 6 Frozen-to-Blazing Locks + Evidence */}
      {tab === 'shackles' && (
        <div className="space-y-12">
          <section className="grid grid-cols-1 lg:grid-cols-[0.36fr_0.64fr] gap-6 items-start">
            <div className="divide-y divide-[#d6286c]/10 sc-surface rounded-2xl overflow-hidden">
              {SHACKLE_BREAKERS.map((item, idx) => {
                const burned = state.burnedShackleIds.includes(item.id);
                const selected = item.id === activeShackle.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveShackleId(item.id)}
                    className={`w-full px-4 py-3.5 text-right flex items-center justify-between gap-3 transition-colors cursor-pointer min-h-[52px] ${
                      selected ? 'bg-[#fceef3]' : 'hover:bg-[#fff2f7]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-[#7a465f] sc-tabular">
                        {String(idx + 1).padStart(2, '0')} · {burned ? 'محترق' : 'قائم'}
                      </p>
                      <p className="text-sm font-bold text-[#360d21] truncate">{item.rootLabel}</p>
                    </div>
                    {burned && <Check className="w-4 h-4 text-[#1f7a62] shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="sc-surface rounded-2xl p-6 md:p-8 space-y-6">
              <div>
                <p className="text-xs text-[#9e194d]">
                  {isBurned ? 'تم تفكيك هذا القيد من جذوره' : 'القيد الذي أبطأ رغبتكِ'}
                </p>
                <h2 className="sc-font-display text-2xl font-bold text-[#360d21] mt-1">
                  {activeShackle.rootLabel}
                </h2>
              </div>

              {!isBurned ? (
                <div className="space-y-5">
                  <div className="p-5 rounded-xl bg-[#fceef3]">
                    <p className="text-xs text-[#7a465f]">الهمس الصامت الذي كان يقيّدكِ:</p>
                    <p className="text-base text-[#360d21] leading-relaxed mt-2">
                      «{activeShackle.silentScriptWife}»
                    </p>
                  </div>
                  <p className="text-sm text-[#4c1e34] leading-relaxed">
                    {activeShackle.crackQuestionWife}
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleBurn(activeShackle.id)}
                    className="min-h-[48px] px-7 rounded-xl bg-[#d6286c] text-[#fff8fa] font-bold text-sm inline-flex items-center gap-2 hover:brightness-110 cursor-pointer"
                  >
                    <Flame className="w-4 h-4" />
                    <span>احرقي القيد واكشفي حقيقتكِ</span>
                  </button>
                </div>
              ) : (
                <div className="sc-enter space-y-5">
                  <h3 className="text-lg font-bold text-[#9e194d]">
                    {activeShackle.deconstructionTitle}
                  </h3>
                  <p className="text-sm text-[#4c1e34] leading-loose">
                    {activeShackle.deconstructionProseWife}
                  </p>
                  <dl className="divide-y divide-[#d6286c]/10 sc-hairline-t sc-hairline-b text-sm">
                    <div className="py-3.5">
                      <dt className="text-xs text-[#7a465f]">هويّتكِ المستعادة</dt>
                      <dd className="text-[#360d21] font-bold mt-1">
                        {activeShackle.reclaimedIdentityWife}
                      </dd>
                    </div>
                    <div className="py-3.5">
                      <dt className="text-xs text-[#7a465f]">أول خطوة جسدية لكِ</dt>
                      <dd className="text-[#4c1e34] mt-1">{activeShackle.somaticActionWife}</dd>
                    </div>
                    <div className="py-3.5">
                      <dt className="text-xs text-[#7a465f]">همسة تحرّركِ</dt>
                      <dd className="text-[#9e194d] mt-1 italic">
                        «{activeShackle.liberationWhisperWife}»
                      </dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => toggleBurn(activeShackle.id)}
                    className="text-xs text-[#7a465f] hover:text-[#360d21] underline cursor-pointer"
                  >
                    إعادة عرض القيد كما كان
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* 6 Frozen-to-Blazing Locks */}
          <section className="space-y-5 pt-4 sc-hairline-t">
            <div>
              <p className="text-xs text-[#9e194d]">تحطيم البرمجة القديمة · ٦ أقفال نفسية</p>
              <h2 className="sc-font-display text-2xl font-bold text-[#360d21] mt-1">
                من القفل المتجمّد إلى الهويّة المشتعلة
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {FROZEN_TO_BLAZING_REFRAMES.map((r) => (
                <article key={r.id} className="sc-surface rounded-2xl p-6 space-y-4">
                  <p className="text-xs text-[#7a465f]">{r.lockName}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-[#ffe8f0] p-4 space-y-1.5">
                      <p className="text-[#2f5d87] font-semibold">قبل (قطعة الثلج)</p>
                      <p className="text-[#4c1e34] leading-relaxed">{r.frozenScript}</p>
                    </div>
                    <div className="rounded-xl bg-[#fff0f5] border border-[#f1afc8] p-4 space-y-1.5">
                      <p className="text-[#9e194d] font-semibold">بعد (كرة اللهب)</p>
                      <p className="text-[#360d21] leading-relaxed">{r.blazingIdentity}</p>
                    </div>
                  </div>
                  <p className="text-xs text-[#4c1e34] leading-relaxed">{r.shatterStrike}</p>
                  <p className="text-xs text-[#ab3b65] leading-relaxed pt-2 sc-hairline-t">
                    التوكيد: «{r.mantra}»
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Evidence Lens tucked cleanly behind disclosure so emotional tone stays pure */}
          <CollapsibleSection
            kicker="لمن تريد الاطّلاع على الأرقام"
            title="الأبحاث والدليل العلمي الموثّق"
            summary="إحصاءات واقعية هادئة عن المتعة الخلفية والخيال الزوجي."
            accent="#d6286c"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-[#ffe8f0] p-6">
                <StatBarList
                  title="أبحاث المتعة الخلفية (PLOS ONE · 2022)"
                  items={HENSEL_2022_STATS}
                />
              </div>
              <div className="rounded-2xl bg-[#ffe8f0] p-6">
                <StatBarList
                  title="أبحاث الخيال وتبادل القوى (Kinsey · 2018)"
                  items={LEHMILLER_2018_STATS}
                />
              </div>
            </div>
          </CollapsibleSection>
        </div>
      )}

      {/* TAB 2: 7-Phase NLP Neuro-Ignition Protocol */}
      {tab === 'ignition' && (
        <div className="space-y-8">
          <div className="sc-surface rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-[#9e194d] sc-tabular">
                {state.completedIgnitionPhases.length} من {NEURO_IGNITION_PHASES.length} مراحل مُنجَزة
              </p>
              <p className="text-sm text-[#360d21]">
                اتّبعي المراحل بالترتيب وفعّلي التبديل بين «قطعة الثلج» و«كرة اللهب» لترسيخ الصورة الذهنية الجديدة.
              </p>
            </div>
            <div className="w-full sm:w-52 h-2 rounded-full bg-[#fceef3] overflow-hidden">
              <div
                className="h-full bg-[#d6286c] rounded-full transition-[width] duration-500"
                style={{ width: `${meltScore}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[0.34fr_0.66fr] gap-6 items-start">
            <div className="divide-y divide-[#d6286c]/10 sc-surface rounded-2xl overflow-hidden">
              {NEURO_IGNITION_PHASES.map((ph) => {
                const done = state.completedIgnitionPhases.includes(ph.phase);
                const selected = ph.phase === currentPhaseObj.phase;
                return (
                  <button
                    key={ph.phase}
                    type="button"
                    onClick={() => setActivePhase(ph.phase)}
                    className={`w-full px-4 py-4 text-right flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      selected ? 'bg-[#fceef3]' : 'hover:bg-[#fff2f7]'
                    }`}
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-[11px] text-[#9e194d] sc-tabular">{ph.code}</p>
                      <p className="text-sm font-bold text-[#360d21] truncate">{ph.title}</p>
                    </div>
                    {done && <Check className="w-4 h-4 text-[#1f7a62] shrink-0" />}
                  </button>
                );
              })}
            </div>

            <article className="sc-surface rounded-2xl p-6 md:p-9 space-y-7">
              <div className="space-y-2 pb-5 sc-hairline-b">
                <p className="text-xs text-[#9e194d]">
                  {currentPhaseObj.code} · {currentPhaseObj.nlpTechnique}
                </p>
                <h2 className="sc-font-display text-2xl md:text-3xl font-bold text-[#360d21]">
                  {currentPhaseObj.title}
                </h2>
                <p className="text-sm text-[#4c1e34]">{currentPhaseObj.tagline}</p>
              </div>

              {/* Ice / Fire Toggle */}
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#ffe8f0]">
                  <button
                    type="button"
                    onClick={() => setShowBlazing(false)}
                    className={`min-h-[40px] px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      !showBlazing ? 'bg-[#dfeaf6] border border-[#b9cfe6] text-[#1d3e5e]' : 'text-[#7a465f]'
                    }`}
                  >
                    <Snowflake className="w-3.5 h-3.5" />
                    <span>قبل: قطعة الثلج</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBlazing(true)}
                    className={`min-h-[40px] px-4 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      showBlazing ? 'bg-[#d6286c] text-[#fff8fa]' : 'text-[#7a465f]'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>بعد: كرة اللهب</span>
                  </button>
                </div>
                <p
                  className={`p-5 rounded-xl text-sm md:text-base leading-loose ${
                    showBlazing
                      ? 'bg-[#fff0f5] border border-[#f1afc8] text-[#360d21]'
                      : 'bg-[#edf3fa] border border-[#c7d9ec] text-[#25496c]'
                  }`}
                >
                  {showBlazing ? currentPhaseObj.afterBlazing : currentPhaseObj.beforeFrozen}
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold text-[#7a465f]">تفكيك عميق وإعادة برمجة</h3>
                <RichProse text={currentPhaseObj.longEssay} />
              </div>

              <div className="rounded-xl bg-[#ffe8f0] p-6 space-y-3">
                <h3 className="text-xs font-bold text-[#9e194d]">تلقين صوتي اقرئيه لنفسكِ بصوت منخفض</h3>
                {currentPhaseObj.spokenHypnoScript.map((line, i) => (
                  <p key={i} className="text-sm md:text-base text-[#360d21] leading-relaxed">
                    «{line}»
                  </p>
                ))}
              </div>

              <dl className="divide-y divide-[#d6286c]/10 sc-hairline-t text-sm">
                <div className="py-4">
                  <dt className="text-xs text-[#ab3b65] font-semibold">طقس التثبيت الجسدي</dt>
                  <dd className="text-[#4c1e34] leading-relaxed mt-1">
                    {currentPhaseObj.anchoringRitual}
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-xs text-[#9e194d] font-semibold">حلقة الاشتياق المستمرة</dt>
                  <dd className="text-[#360d21] leading-relaxed mt-1">
                    {currentPhaseObj.obsessionLoop}
                  </dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => togglePhase(currentPhaseObj.phase)}
                  className={`min-h-[48px] px-7 rounded-xl font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-colors ${
                    phaseDone
                      ? 'bg-[#1f7a62] text-[#fff8fa]'
                      : 'bg-[#d6286c] text-[#fff8fa] hover:brightness-110'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{phaseDone ? 'مُنجَزة ومُثبّتة في وعيكِ' : 'ثبّتي إنجاز هذه المرحلة'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onToggleFavorite({
                      id: `phase-${currentPhaseObj.phase}`,
                      kind: 'phase',
                      title: currentPhaseObj.title,
                      text: currentPhaseObj.spokenHypnoScript[0] ?? currentPhaseObj.tagline,
                    })
                  }
                  className={`min-h-[48px] px-5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${
                    isFavorite(`phase-${currentPhaseObj.phase}`)
                      ? 'bg-[#d6286c]/25 text-[#9e194d]'
                      : 'bg-[#fceef3] text-[#4c1e34]'
                  }`}
                >
                  <Heart
                    className="w-4 h-4"
                    fill={isFavorite(`phase-${currentPhaseObj.phase}`) ? 'currentColor' : 'none'}
                  />
                  <span>{isFavorite(`phase-${currentPhaseObj.phase}`) ? 'في المفضّلة' : 'حفظ'}</span>
                </button>
              </div>
            </article>
          </div>
        </div>
      )}

      {/* TAB 3: Manifesto + Self Permissions + Her Letters Only + Quotes */}
      {tab === 'manifesto' && (
        <div className="space-y-12">
          <section className="space-y-6">
            <div>
              <p className="text-xs text-[#9e194d] sc-tabular">
                {state.acceptedPermissions.length} من {LIBERATION_MANIFESTO_PILLARS.length} أُذون مُوقَّعة لنفسكِ
              </p>
              <h2 className="sc-font-display text-2xl md:text-3xl font-bold text-[#360d21] mt-1">
                البيان الكامل للتحرّر والأنوثة المشتعلة
              </h2>
            </div>

            <div className="space-y-6">
              {LIBERATION_MANIFESTO_PILLARS.map((p) => {
                const signed = state.acceptedPermissions.includes(p.id);
                return (
                  <article key={p.id} className="sc-surface rounded-2xl p-6 md:p-9 space-y-4">
                    <p className="text-xs text-[#9e194d]">
                      {p.number} · {p.kicker}
                    </p>
                    <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21]">
                      {p.title}
                    </h3>
                    <p className="text-base text-[#8a224b] font-semibold leading-relaxed">
                      {p.coreCall}
                    </p>
                    <RichProse
                      text={p.prose}
                      className="text-sm md:text-base text-[#4c1e34] leading-[1.95] max-w-[70ch]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 sc-hairline-t">
                      <p className="text-xs text-[#7a465f] max-w-xl">
                        إذنكِ الشخصي: «{p.permissionLine}»
                      </p>
                      <button
                        type="button"
                        onClick={() => togglePermission(p.id)}
                        className={`min-h-[42px] px-5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
                          signed
                            ? 'bg-[#1f7a62] text-[#fff8fa]'
                            : 'bg-[#fceef3] text-[#360d21] border border-[#f1afc8] hover:bg-[#d6286c] hover:text-[#fff8fa] transition-colors'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{signed ? 'منحتُ نفسي الإذن' : 'أمنح نفسي هذا الإذن'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Her-Only Open Letters */}
          <section className="space-y-6 pt-4 sc-hairline-t">
            <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
              رسائل مفتوحة لكِ وحدكِ
            </h2>
            <div className="space-y-5">
              {HER_LETTERS.map((l) => (
                <article key={l.id} className="sc-surface rounded-2xl p-6 md:p-9 space-y-4">
                  <p className="text-xs text-[#ab3b65]">{l.tag}</p>
                  <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21]">
                    {l.title}
                  </h3>
                  <p className="text-base text-[#8a224b] leading-relaxed">{l.opening}</p>
                  <RichProse
                    text={l.body}
                    className="text-sm md:text-base text-[#4c1e34] leading-[1.95] max-w-[70ch]"
                  />
                  <p className="text-sm text-[#9e194d] italic pt-3 sc-hairline-t">
                    «{l.closingWhisper}»
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Quotes */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 sc-hairline-t">
            {ENCOURAGEMENT_QUOTES.map((q) => (
              <blockquote key={q.id} className="sc-surface rounded-2xl p-6 space-y-3">
                <p className="text-base text-[#360d21] leading-relaxed">«{q.text}»</p>
                <footer className="text-xs text-[#7a465f]">{q.origin}</footer>
              </blockquote>
            ))}
          </section>
        </div>
      )}

      {/* TAB 4: Night Identity (Alter Ego, Mirror Work, Blueprint, Brakes, Heritage) */}
      {tab === 'identity' && (
        <div className="space-y-12">
          {/* Alter Ego + Mirror Work */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div className="sc-surface rounded-2xl p-6 space-y-4">
              <div>
                <p className="text-xs text-[#9e194d]">الشخصية المسائية البديلة</p>
                <h2 className="sc-font-display text-xl font-bold text-[#360d21] mt-1">
                  صمّمي هويّتكِ الليلية للتحرّر الكامل
                </h2>
              </div>
              <div className="space-y-3 text-sm">
                {(
                  [
                    { key: 'name', label: 'اسمكِ المسائي السرّي', placeholder: 'مثال: ليال / شغف' },
                    { key: 'scentCue', label: 'عطركِ المخصّص لليلة', placeholder: 'عنبر ومسك دافئ' },
                    { key: 'textureCue', label: 'الملمس الذي يغيّر مزاجكِ', placeholder: 'حرير داكن / وشاح' },
                    { key: 'voiceRule', label: 'قاعدة صوتكِ وجرأتكِ', placeholder: 'زفير مسموع وصراحة' },
                    {
                      key: 'transitionRitual',
                      label: 'طقس العبور من النهار إلى الليل',
                      placeholder: 'دش دافئ ثم إشعال شمعة',
                    },
                  ] as const
                ).map((field) => (
                  <label key={field.key} className="block space-y-1.5">
                    <span className="text-xs text-[#7a465f]">{field.label}</span>
                    <input
                      type="text"
                      value={state.alterEgo[field.key]}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        updateState((prev) => ({
                          ...prev,
                          alterEgo: { ...prev.alterEgo, [field.key]: e.target.value },
                        }))
                      }
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#fceef3] border border-[#d6286c]/14 text-sm text-[#360d21] placeholder:text-[#7a465f]/60 focus:border-[#d6286c] focus:outline-none"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="sc-surface rounded-2xl p-6 space-y-6">
              <div>
                <p className="text-xs text-[#7a465f] sc-tabular">
                  تمرين المرآة · دقيقتان لكِ وحدكِ · أتممتِ {state.mirrorWorkDoneCount} جلسة
                </p>
                <h2 className="sc-font-display text-xl font-bold text-[#360d21] mt-1">
                  {MIRROR_WORK_STEPS[mirrorStepIdx].title}
                </h2>
              </div>

              <div className="py-6 text-center sc-hairline-t sc-hairline-b space-y-3">
                <span className="sc-font-latin sc-tabular text-5xl font-bold text-[#d6286c]">
                  {String(mirrorSec).padStart(2, '0')}
                </span>
                <p className="text-sm text-[#360d21] leading-loose max-w-md mx-auto">
                  {MIRROR_WORK_STEPS[mirrorStepIdx].cue}
                </p>
                <p className="text-xs text-[#7a465f] sc-tabular">
                  الخطوة {mirrorStepIdx + 1} من {MIRROR_WORK_STEPS.length}
                </p>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setMirrorRunning((r) => !r)}
                  className="min-h-[48px] px-7 rounded-xl bg-[#d6286c] text-[#fff8fa] font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                >
                  {mirrorRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{mirrorRunning ? 'إيقاف' : 'ابدئي الدقيقتين'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMirrorRunning(false);
                    setMirrorStepIdx(0);
                    setMirrorSec(MIRROR_WORK_STEPS[0].sec);
                  }}
                  aria-label="إعادة الضبط"
                  className="min-w-[48px] min-h-[48px] rounded-xl sc-surface-2 flex items-center justify-center text-[#4c1e34] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Daily Brakes — clean disclosure */}
          <CollapsibleSection
            kicker={`العوائق اليومية · جاهزيّتكِ الآن ${brakeReadiness}%`}
            title="أطفئي فرامل اليوم قبل أي لمسة"
            summary="٦ عوائق يومية خفية تسرق مزاجكِ — اضغطي لإطفائها واحدة بواحدة."
            accent="#1f7a62"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {HIDDEN_BRAKES.map((b) => {
                const off = state.releasedBrakeIds.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => toggleBrake(b.id)}
                    className={`rounded-2xl bg-[#ffe8f0] border p-5 text-right space-y-2 transition-colors cursor-pointer ${
                      off ? 'border-[#1f7a62]/55' : 'border-[#d6286c]/10 hover:border-[#d6286c]/45'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-sm font-bold text-[#360d21]">{b.title}</h3>
                      <span
                        className="text-xs font-bold shrink-0"
                        style={{ color: off ? '#1f7a62' : '#9a5611' }}
                      >
                        {off ? 'مطفأة' : 'فعّالة'}
                      </span>
                    </div>
                    <p className="text-xs text-[#7a465f] leading-relaxed">{b.whyItBlocks}</p>
                    <p className="text-xs text-[#4c1e34] leading-relaxed pt-2 sc-hairline-t">
                      {b.releaseAction}
                    </p>
                  </button>
                );
              })}
            </div>
          </CollapsibleSection>

          {/* Jaiya 5 Blueprints — clean disclosure */}
          <CollapsibleSection
            kicker="اختبار سريع (٤ أسئلة)"
            title="اكتشفي بصمتكِ الشهوانية"
            summary={
              topBlueprint
                ? `بصمتكِ الأقرب الآن: ${topBlueprint.title}`
                : 'حدّدي ما يُشعل جسدكِ فوراً وما يطفئه دون قصد.'
            }
            accent="#9e194d"
          >
            <div className="grid grid-cols-1 lg:grid-cols-[0.6fr_0.4fr] gap-6 items-start">
              <div className="space-y-4">
                {BLUEPRINT_QUESTIONS.map((q, idx) => (
                  <div key={q.id} className="rounded-2xl bg-[#ffe8f0] p-5 space-y-3">
                    <p className="text-xs text-[#7a465f] sc-tabular">سؤال {idx + 1}</p>
                    <p className="text-sm font-bold text-[#360d21]">{q.prompt}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const selected = state.blueprintAnswers[q.id] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              updateState((prev) => ({
                                ...prev,
                                blueprintAnswers: { ...prev.blueprintAnswers, [q.id]: opt.id },
                              }))
                            }
                            className={`min-h-[46px] p-3 rounded-xl text-xs text-right leading-snug transition-colors cursor-pointer ${
                              selected
                                ? 'bg-[#d6286c]/25 text-[#360d21] border border-[#d6286c]'
                                : 'bg-[#fceef3] text-[#4c1e34] border border-transparent hover:border-[#d6286c]/25'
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

              <div className="rounded-2xl bg-[#ffe8f0] p-6 space-y-4">
                <p className="text-xs text-[#7a465f]">نتيجتكِ الحيّة</p>
                {topBlueprint ? (
                  <div className="sc-enter space-y-4">
                    <div>
                      <span className="sc-font-latin text-sm text-[#9e194d]">
                        {topBlueprint.english}
                      </span>
                      <h3 className="sc-font-display text-2xl font-bold text-[#360d21]">
                        {topBlueprint.title}
                      </h3>
                    </div>
                    <p className="text-sm text-[#4c1e34] leading-relaxed">{topBlueprint.coreDrive}</p>
                    <dl className="divide-y divide-[#d6286c]/10 sc-hairline-t text-xs">
                      <div className="py-3">
                        <dt className="text-[#7a465f]">قوّتكِ الفائقة</dt>
                        <dd className="text-[#360d21] mt-1">{topBlueprint.superpower}</dd>
                      </div>
                      <div className="py-3">
                        <dt className="text-[#7a465f]">ما الذي يطفئكِ</dt>
                        <dd className="text-[#4c1e34] mt-1">{topBlueprint.shadowBrake}</dd>
                      </div>
                    </dl>
                  </div>
                ) : (
                  <p className="text-sm text-[#7a465f] leading-relaxed">
                    أجيبي عن الأسئلة الـ ٤ لاكتشاف بصمتكِ الأساسية وما يُشعل جسدكِ فوراً.
                  </p>
                )}
              </div>
            </div>
          </CollapsibleSection>

          {/* Arabic Heritage — clean disclosure */}
          <CollapsibleSection
            kicker="جذور الثقافة"
            title="الأصالة العربية وتراث الاحتفاء بالأنثى"
            summary="شواهد تاريخية على أن الجرأة واللعب الحسي ليسا غريبَين على ثقافتنا."
            accent="#ab3b65"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {ARABIC_HERITAGE_CARDS.map((card) => (
                <article key={card.source} className="rounded-2xl bg-[#ffe8f0] p-6 space-y-3">
                  <p className="text-xs text-[#ab3b65]">{card.era}</p>
                  <h3 className="sc-font-display text-xl font-bold text-[#360d21]">{card.source}</h3>
                  <p className="text-sm text-[#4c1e34] leading-loose">{card.insight}</p>
                  <p className="text-xs text-[#7a465f] pt-3 sc-hairline-t">{card.boundaryNote}</p>
                </article>
              ))}
            </div>
          </CollapsibleSection>
        </div>
      )}

      {/* TAB 5: 14-Day Rewiring + 8 Max-Boldness Dares */}
      {tab === 'plan' && (
        <div className="space-y-12">
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#9e194d] sc-tabular">
                  {state.completedRewireDays.length}/14 يوماً مُنجَزاً
                </p>
                <h2 className="sc-font-display text-2xl md:text-3xl font-bold text-[#360d21] mt-1">
                  خريطة الترسيخ العصبي في ١٤ يوماً
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FOURTEEN_DAY_REWIRING.map((d) => {
                const done = state.completedRewireDays.includes(d.day);
                return (
                  <article
                    key={d.day}
                    className={`sc-surface rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                      done ? 'border-[#1f7a62]/55' : ''
                    }`}
                  >
                    <div className="space-y-2">
                      <p className="text-xs text-[#9e194d] sc-tabular">
                        اليوم {d.day} · {d.weekTitle}
                      </p>
                      <h3 className="text-base font-bold text-[#360d21]">{d.title}</h3>
                      <p className="text-xs text-[#7a465f]">المثير: {d.cue}</p>
                      <p className="text-sm text-[#4c1e34] leading-relaxed">{d.action}</p>
                      <p className="text-xs text-[#ab3b65] pt-2 sc-hairline-t">
                        الأثر العصبي: {d.neuralPayoff}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleDay(d.day)}
                      className={`min-h-[42px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                        done
                          ? 'bg-[#1f7a62] text-[#fff8fa]'
                          : 'bg-[#fceef3] text-[#360d21] border border-[#f1afc8] hover:bg-[#d6286c] hover:text-[#fff8fa] transition-colors'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{done ? 'أتممتِ هذا اليوم' : 'ثبّتي إنجاز اليوم'}</span>
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="space-y-6 pt-4 sc-hairline-t">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs text-[#9e194d] sc-tabular">
                  {state.completedDareIds.length}/{LIBERATION_MICRO_DARES.length} تحدّيات مُنجَزة
                </p>
                <h2 className="sc-font-display text-2xl font-bold text-[#360d21] mt-1">
                  تحدّيات الجرأة القصوى لكِ
                </h2>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto sc-no-scrollbar">
                {(['all', 'تحرّر نفسي', 'عهر زوجي', 'صوت وحضور', 'تجربة خلفية'] as const).map(
                  (axis) => (
                    <button
                      key={axis}
                      type="button"
                      onClick={() => setDareFilter(axis)}
                      className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                        dareFilter === axis
                          ? 'bg-[#d6286c] text-[#fff8fa]'
                          : 'bg-[#fceef3] text-[#4c1e34]'
                      }`}
                    >
                      {axis === 'all' ? 'الكل' : axis}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDares.map((dare) => {
                const done = state.completedDareIds.includes(dare.id);
                return (
                  <article
                    key={dare.id}
                    className={`sc-surface rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                      done ? 'border-[#1f7a62]/55' : ''
                    }`}
                  >
                    <div className="space-y-2">
                      <p className="text-xs text-[#9e194d]">{dare.axis}</p>
                      <h3 className="text-base font-bold text-[#360d21]">{dare.title}</h3>
                      <p className="text-sm text-[#4c1e34] leading-relaxed">{dare.dareText}</p>
                      <p className="text-xs text-[#7a465f] pt-2 sc-hairline-t">{dare.whyItWorks}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleDare(dare.id)}
                        className={`flex-1 min-h-[42px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                          done
                            ? 'bg-[#1f7a62] text-[#fff8fa]'
                            : 'bg-[#fceef3] text-[#360d21] border border-[#f1afc8] hover:bg-[#d6286c] hover:text-[#fff8fa] transition-colors'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{done ? 'نفّذتِ التحدّي' : 'تثبيت التنفيذ'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleFavorite({
                            id: `dare-${dare.id}`,
                            kind: 'dare',
                            title: dare.title,
                            text: dare.dareText,
                          })
                        }
                        aria-label="حفظ التحدّي بالمفضّلة"
                        className={`min-h-[42px] min-w-[42px] rounded-xl flex items-center justify-center cursor-pointer ${
                          isFavorite(`dare-${dare.id}`)
                            ? 'bg-[#d6286c]/25 text-[#9e194d]'
                            : 'bg-[#fceef3] text-[#7a465f]'
                        }`}
                      >
                        <Heart
                          className="w-4 h-4"
                          fill={isFavorite(`dare-${dare.id}`) ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Deliberate Cross-Link to Next Pillar */}
      <footer className="pt-6 sc-hairline-t flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#7a465f]">
          الخطوة التالية في رحلتكِ: حوّلي هذا التحرّر إلى صوت وهمس وخيال مشتعل.
        </p>
        <button
          type="button"
          onClick={() => onJumpNext('fantasy', 'verbal')}
          className="min-h-[46px] px-6 rounded-xl bg-[#b92859] text-[#fff8fa] text-sm font-bold inline-flex items-center gap-2 hover:brightness-110 cursor-pointer"
        >
          <span>انتقلي إلى الصوت والخيال</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
