import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { WHY_WOMEN_LOVE_REAR_EXPLORATION } from '../data/liberationManifesto';
import {
  AFTERCARE_CHECKLIST,
  ANATOMY_LAYERS,
  CONSENT_FRAMEWORKS,
  ENERGY_MIDDLE_GROUND,
  evaluateLubeCombo,
  LUBE_KINDS,
  LUBE_USE_CASES,
  MEDICAL_RED_FLAGS,
  PART_LADDER,
  POSITION_GUIDES,
  SENSATE_FOCUS_STAGES,
  type AnatomyLayerId,
  type LubeKind,
  type LubeUseCase,
} from '../data/globalResearch';
import {
  LIVE_NIGHT_SESSIONS,
  SOMATIC_BODY_ZONES,
  SOMATIC_TOUCH_STYLE_LABELS,
} from '../../data/magazineInteractiveLab';
import { AWAKENING_RITUALS } from '../../data/magazineTransformation';
import { ISSUE_REFLECTION_CHECKS } from '../../data/magazineEditorialMeta';
import { MAGAZINE_GLOSSARY } from '../../data/magazineEnrichments';
import { SANCTUARY_ASSETS } from '../data/assets';
import type { BodyTabId, SanctuaryState } from '../types';
import { BreathPacer } from '../components/BreathPacer';
import { CollapsibleSection } from '../components/CollapsibleSection';
import { SanctuaryPlate } from '../components/SanctuaryPlate';

interface PillarBodyProps {
  state: SanctuaryState;
  initialTab?: string;
  updateState: (updater: (prev: SanctuaryState) => SanctuaryState) => void;
  onOpenSafety: () => void;
  onJumpNext: (pillar: 'library') => void;
}

const TABS: { id: BodyTabId; label: string }[] = [
  { id: 'rear', label: 'إغواء التجربة الخلفية' },
  { id: 'training', label: 'التدريب والتدرّج' },
  { id: 'aftercare', label: 'الاحتواء والميثاق' },
  { id: 'map', label: 'خريطة جسدكِ' },
  { id: 'reference', label: 'المرجع العلمي الآمن' },
];

const COVENANT_CLAUSES = [
  { id: 'cl-slow', label: 'لا عجلة ولا خطوة لستِ أنتِ مَن تطلبينها الآن.' },
  { id: 'cl-lube', label: 'المزلق المتوازن وفصل المسارين التام خطٌّ أحمر ثابت لكِ.' },
  { id: 'cl-praise', label: 'نعم للّغة والمديح الصريح داخل منطقتكِ الخضراء فقط.' },
  { id: 'cl-stop', label: 'كلمة أمانكِ أو إشارتكِ الصامتة توقف كل شيء فوراً بلا تبرير.' },
  { id: 'cl-care', label: '١٠ دقائق احتواء بالماء والعناق بعد الذروة لحماية هدوئكِ.' },
];

const SUBDROP_MOODS: { id: 'glowing' | 'calm' | 'tired' | 'fragile'; label: string; note: string }[] = [
  {
    id: 'glowing',
    label: 'متوهّجة وممتنّة',
    note: 'ذروة الأوكسيتوسين رائعة! احتفظي بهذا الشعور في ذاكرتكِ واستمتعي بدفئكِ.',
  },
  {
    id: 'calm',
    label: 'هادئة ومتزنة',
    note: 'توازن كيميائي سليم. استمتعي بالنوم الهادئ وكوب ماء دافئ.',
  },
  {
    id: 'tired',
    label: 'مرهقة قليلاً',
    note: 'هبوط طبيعي بعد ارتفاع الدوبامين والأدرينالين. خذي راحة دافئة ووجبة خفيفة.',
  },
  {
    id: 'fragile',
    label: 'حسّاسة أو حزينة فجأة',
    note: 'هذا Sub-Drop كيميائي مؤقّت وليس فشلاً في التجربة! اطلبي عناقاً صامتاً وطمأنة دافئة الآن.',
  },
];

function formatTimer(totalSec: number): string {
  const m = Math.floor(Math.max(0, totalSec) / 60);
  const s = Math.max(0, totalSec) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function resolveTab(input?: string): BodyTabId {
  if (
    input === 'rear' ||
    input === 'training' ||
    input === 'aftercare' ||
    input === 'map' ||
    input === 'reference'
  ) {
    return input;
  }
  return 'rear';
}

export function PillarBody({
  state,
  initialTab,
  updateState,
  onOpenSafety,
  onJumpNext,
}: PillarBodyProps) {
  const [tab, setTab] = useState<BodyTabId>(() => resolveTab(initialTab));

  const switchTab = (next: BodyTabId) => {
    setTab(next);
    document.getElementById('sanctuary-scroll-host')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Training
  const [selectedRung, setSelectedRung] = useState(0);
  const [selectedPosId, setSelectedPosId] = useState(POSITION_GUIDES[0].id);
  const [liveSessionId, setLiveSessionId] = useState<string>(LIVE_NIGHT_SESSIONS[0].id);
  const [liveStageIdx, setLiveStageIdx] = useState(0);
  const [liveRunning, setLiveRunning] = useState(false);
  const liveSession =
    LIVE_NIGHT_SESSIONS.find((s) => s.id === liveSessionId) ?? LIVE_NIGHT_SESSIONS[0];
  const liveStage = liveSession.stages[liveStageIdx] ?? liveSession.stages[0];
  const [liveSecLeft, setLiveSecLeft] = useState(liveStage.durationSec);

  // Aftercare
  const [careSecLeft, setCareSecLeft] = useState(15 * 60);
  const [careRunning, setCareRunning] = useState(false);
  const [energyLevel, setEnergyLevel] = useState(55);

  // Reference
  const [layerId, setLayerId] = useState<AnatomyLayerId>('nerves');
  const [useCase, setUseCase] = useState<LubeUseCase>('silicone_toy');
  const [lubeKind, setLubeKind] = useState<LubeKind>('silicone');
  const [glossaryQuery, setGlossaryQuery] = useState('');

  useEffect(() => {
    if (initialTab) setTab(resolveTab(initialTab));
  }, [initialTab]);

  useEffect(() => {
    setLiveSecLeft(liveStage.durationSec);
    setLiveRunning(false);
  }, [liveSessionId, liveStageIdx, liveStage.durationSec]);

  useEffect(() => {
    if (!liveRunning) return;
    const t = window.setInterval(() => {
      setLiveSecLeft((prev) => {
        if (prev > 1) return prev - 1;
        setLiveRunning(false);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [liveRunning]);

  useEffect(() => {
    if (!careRunning) return;
    const t = window.setInterval(() => {
      setCareSecLeft((prev) => {
        if (prev > 1) return prev - 1;
        setCareRunning(false);
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [careRunning]);

  const activeRung = PART_LADDER[selectedRung] ?? PART_LADDER[0];
  const activePos = POSITION_GUIDES.find((p) => p.id === selectedPosId) ?? POSITION_GUIDES[0];
  const stageElapsedPct = Math.round(
    ((liveStage.durationSec - liveSecLeft) / Math.max(1, liveStage.durationSec)) * 100
  );
  const ritualsByDay = useMemo(
    () => [1, 2, 3].map((day) => ({ day, items: AWAKENING_RITUALS.filter((r) => r.dayNumber === day) })),
    []
  );
  const reflectionEntries = useMemo(() => Object.values(ISSUE_REFLECTION_CHECKS), []);
  const activeEnergyBand =
    energyLevel <= 40
      ? ENERGY_MIDDLE_GROUND[0]
      : energyLevel <= 70
        ? ENERGY_MIDDLE_GROUND[1]
        : ENERGY_MIDDLE_GROUND[2];
  const layer = ANATOMY_LAYERS.find((l) => l.id === layerId) ?? ANATOMY_LAYERS[0];
  const verdict = evaluateLubeCombo(useCase, lubeKind);
  const filteredGlossary = MAGAZINE_GLOSSARY.filter(
    (g) =>
      !glossaryQuery.trim() ||
      g.term.includes(glossaryQuery.trim()) ||
      g.definition.includes(glossaryQuery.trim())
  );

  return (
    <div className="sc-enter w-full max-w-7xl mx-auto px-5 md:px-10 py-6 space-y-8">
      {/* Single Pillar Header */}
      <header className="relative rounded-2xl overflow-hidden min-h-[200px] sc-surface">
        <SanctuaryPlate
          src={tab === 'reference' ? SANCTUARY_ASSETS.anatomyHero : SANCTUARY_ASSETS.bodyHero}
          alt="الجسد والتمكّن والاحتواء"
          accent={tab === 'reference' ? '#9e194d' : '#1f7a62'}
          className="absolute inset-0 w-full h-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-l from-[#ffe8f0]/95 via-[#ffe8f0]/82 to-[#ffe8f0]/35"
        />
        <div className="relative z-10 p-6 md:p-9 flex flex-col justify-end min-h-[200px] space-y-2">
          <p className="text-xs text-[#1a6853] font-semibold sc-tabular">
            المحطّة ٠٣ · جسدكِ وراحتكِ وفضولكِ · {state.completedPartRungs.length}/5 درجات PART
          </p>
          <h1 className="sc-font-display text-3xl md:text-4xl font-bold text-[#360d21]">
            الجسد والتمكّن والاحتواء
          </h1>
          <p className="text-sm text-[#4c1e34] max-w-2xl leading-relaxed">
            ابدئي بفضول التجربة الخلفية ومتعتها، ثم تدرّبي على إيقاعكِ وحدكِ مع درع احتواء كامل ومرجع علمي دقيق بلا خوف.
          </p>
        </div>
      </header>

      {/* Single Clean Rail */}
      <nav
        aria-label="أقسام الجسد والتمكّن"
        className="flex items-center gap-6 overflow-x-auto sc-no-scrollbar sc-hairline-b pb-0.5"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchTab(t.id)}
            className={`min-h-[44px] pb-3 text-sm whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors ${
              tab === t.id
                ? 'border-[#1f7a62] text-[#360d21] font-bold'
                : 'border-transparent text-[#7a465f] hover:text-[#4c1e34]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* TAB 1: Rear Exploration Seduction */}
      {tab === 'rear' && (
        <section className="space-y-6">
          <div>
            <p className="text-xs text-[#1a6853]">من الخوف الموروث إلى الفضول والاكتشاف</p>
            <h2 className="sc-font-display text-2xl md:text-3xl font-bold text-[#360d21] mt-1">
              لماذا تُشعل التجربة الخلفية خيال النساء حين تكون باختيارهن؟
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {WHY_WOMEN_LOVE_REAR_EXPLORATION.map((item) => (
              <article key={item.id} className="sc-surface rounded-2xl p-6 md:p-7 space-y-3">
                <p className="text-xs text-[#ab3b65] font-semibold">{item.kicker}</p>
                <h3 className="sc-font-display text-xl font-bold text-[#360d21]">{item.title}</h3>
                <p className="text-sm text-[#4c1e34] leading-[1.9]">{item.encouragement}</p>
                <p className="text-xs text-[#9e194d] pt-2 sc-hairline-t leading-relaxed">
                  إعادة التأطير: {item.reframing}
                </p>
                <p className="text-xs text-[#1a6853] leading-relaxed">
                  أول خطوة خفيفة: {item.actionSpark}
                </p>
              </article>
            ))}
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => switchTab('training')}
              className="min-h-[48px] px-7 rounded-xl bg-[#1f7a62] text-[#fff8fa] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>جاهزة للتدرّج؟ افتحي سلّم PART والتنفّس</span>
              <ArrowLeft className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* TAB 2: Training (PART + Breath + Positions/Sensate + Her Live Cues + Her 72h Rituals) */}
      {tab === 'training' && (
        <div className="space-y-12">
          {/* PART Ladder */}
          <section className="space-y-5">
            <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
              سلّم PART للتكيّف التدريجي على إيقاعكِ
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
              <div className="space-y-2">
                {PART_LADDER.map((rung) => {
                  const active = rung.rung === selectedRung;
                  const done = state.completedPartRungs.includes(rung.rung);
                  return (
                    <button
                      key={rung.rung}
                      type="button"
                      onClick={() => setSelectedRung(rung.rung)}
                      className={`w-full min-h-[54px] p-3.5 rounded-xl text-right flex items-center justify-between gap-3 cursor-pointer ${
                        active
                          ? 'bg-[#eaf6f1] border border-[#1a6853] border border-[#1f7a62]/50 text-[#360d21]'
                          : 'sc-surface text-[#6e3f56]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold">{rung.label}</p>
                        <p className="text-xs text-[#7a465f] sc-tabular">{rung.timeframe}</p>
                      </div>
                      <span
                        className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center ${
                          done ? 'bg-[#1f7a62] text-[#fff8fa]' : 'border border-[#d6286c]/25'
                        }`}
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <article className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
                <div className="pb-4 sc-hairline-b">
                  <p className="text-xs text-[#1a6853] sc-tabular">{activeRung.timeframe}</p>
                  <h3 className="sc-font-display text-xl md:text-2xl font-bold text-[#360d21] mt-1">
                    {activeRung.label}
                  </h3>
                  <p className="text-sm text-[#4c1e34] mt-2 leading-relaxed">{activeRung.neuralGoal}</p>
                </div>
                <ol className="space-y-3">
                  {activeRung.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="sc-tabular text-xs font-bold text-[#1f7a62] w-6 h-6 rounded-full bg-[#1f7a62]/15 flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <p className="text-sm text-[#4c1e34] leading-relaxed">{step}</p>
                    </li>
                  ))}
                </ol>
                <button
                  type="button"
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      completedPartRungs: prev.completedPartRungs.includes(activeRung.rung)
                        ? prev.completedPartRungs.filter((r) => r !== activeRung.rung)
                        : [...prev.completedPartRungs, activeRung.rung],
                    }))
                  }
                  className={`min-h-[46px] px-6 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer ${
                    state.completedPartRungs.includes(activeRung.rung)
                      ? 'bg-[#1f7a62] text-[#fff8fa]'
                      : 'bg-[#1f7a62] text-[#fff8fa]'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  <span>{activeRung.checkLabel}</span>
                </button>
              </article>
            </div>
          </section>

          {/* Breath Pacer */}
          <section className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
            <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
              التنفّس العكسي ومؤقّت ٤٠ ثانية
            </h2>
            <BreathPacer initialProgramId="reverse-kegel" embedded />
          </section>

          {/* Positions & Sensate Focus */}
          <CollapsibleSection
            kicker="راحة وتحكّم كامل"
            title="الزوايا الأكثر راحة وتحكّماً لكِ"
            summary="اختاري الزاوية والوسادة ومراحل التركيز الحسّي على إيقاعكِ."
            accent="#1f7a62"
          >
            <div className="space-y-6">
            <div className="flex items-center gap-2 overflow-x-auto sc-no-scrollbar">
              {POSITION_GUIDES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPosId(p.id)}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedPosId === p.id ? 'bg-[#1f7a62] text-[#fff8fa]' : 'sc-surface text-[#4c1e34]'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
            <article className="sc-surface rounded-2xl p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-[#360d21]">{activePos.title}</h3>
                <span className="text-xs text-[#1a6853]">{activePos.level}</span>
              </div>
              <p className="text-sm text-[#4c1e34] leading-relaxed">{activePos.note}</p>
              <p className="text-xs text-[#1a6853]">الوسادة والزاوية: {activePos.pillow} · تحكّم العمق: {activePos.depthControl}</p>
              <p className="text-xs text-[#ab3b65]">وصول البظر: {activePos.clitAccess}</p>
            </article>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SENSATE_FOCUS_STAGES.map((stage) => {
                const done = state.completedSensateStages.includes(stage.stage);
                return (
                  <article key={stage.stage} className="sc-surface rounded-2xl p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <p className="text-xs text-[#1a6853] sc-tabular">المرحلة {stage.stage}</p>
                      <h3 className="text-base font-bold text-[#360d21]">{stage.title}</h3>
                      <p className="text-xs text-[#4c1e34] leading-relaxed">{stage.rule}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          completedSensateStages: prev.completedSensateStages.includes(stage.stage)
                            ? prev.completedSensateStages.filter((x) => x !== stage.stage)
                            : [...prev.completedSensateStages, stage.stage],
                        }))
                      }
                      className={`min-h-[40px] rounded-xl text-xs font-bold cursor-pointer ${
                        done ? 'bg-[#1f7a62] text-[#fff8fa]' : 'bg-[#fceef3] text-[#4c1e34]'
                      }`}
                    >
                      {done ? 'مُنجَزة' : 'تثبيت المرحلة'}
                    </button>
                  </article>
                );
              })}
            </div>
            </div>
          </CollapsibleSection>

          {/* Her-Only Live Night Director */}
          <CollapsibleSection
            kicker="مؤقّت حيّ خطوة بخطوة"
            title="مُخرِج ليلتكِ الحيّ (توجيهات لكِ فقط)"
            summary="جلسات موجّهة بالوقت والهمس دون تشتيت."
            accent="#1f7a62"
          >
            <div className="space-y-5">
            <div className="flex items-center gap-2 overflow-x-auto sc-no-scrollbar">
              {LIVE_NIGHT_SESSIONS.map((sess) => (
                <button
                  key={sess.id}
                  type="button"
                  onClick={() => {
                    setLiveSessionId(sess.id);
                    setLiveStageIdx(0);
                  }}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    liveSessionId === sess.id ? 'bg-[#1f7a62] text-[#fff8fa]' : 'sc-surface text-[#4c1e34]'
                  }`}
                >
                  {sess.title}
                </button>
              ))}
            </div>

            <div className="sc-surface rounded-2xl p-6 md:p-8 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#1a6853] sc-tabular">
                    المرحلة {liveStageIdx + 1} من {liveSession.stages.length}
                  </p>
                  <h3 className="sc-font-display text-2xl font-bold text-[#360d21] mt-1">
                    {liveStage.title}
                  </h3>
                </div>
                <span className="sc-font-latin sc-tabular text-4xl font-semibold text-[#360d21]">
                  {formatTimer(liveSecLeft)}
                </span>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[#fceef3] overflow-hidden">
                <div
                  className="h-full bg-[#1f7a62] transition-[width] duration-500"
                  style={{ width: `${stageElapsedPct}%` }}
                />
              </div>

              <div className="rounded-xl bg-[#fceef3] p-5 space-y-2">
                <p className="text-xs text-[#1a6853] font-semibold">توجيهكِ الآن</p>
                <p className="text-sm md:text-base text-[#360d21] leading-relaxed">
                  {liveStage.cueWife}
                </p>
                <p className="text-xs text-[#9e194d] pt-2">«{liveStage.whisperLine}»</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 sc-hairline-t">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLiveRunning((r) => !r)}
                    className="min-h-[46px] px-6 rounded-xl bg-[#1f7a62] text-[#fff8fa] text-sm font-bold flex items-center gap-2 cursor-pointer"
                  >
                    {liveRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{liveRunning ? 'إيقاف مؤقت' : 'بدء المرحلة'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLiveRunning(false);
                      setLiveSecLeft(liveStage.durationSec);
                    }}
                    aria-label="إعادة ضبط"
                    className="min-h-[46px] min-w-[46px] rounded-xl bg-[#fceef3] text-[#4c1e34] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={liveStageIdx === 0}
                    onClick={() => setLiveStageIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[42px] px-3 rounded-xl bg-[#fceef3] text-[#4c1e34] text-xs disabled:opacity-35 cursor-pointer flex items-center gap-1"
                  >
                    <ChevronRight className="w-4 h-4" />
                    <span>السابقة</span>
                  </button>
                  <button
                    type="button"
                    disabled={liveStageIdx >= liveSession.stages.length - 1}
                    onClick={() =>
                      setLiveStageIdx((i) => Math.min(liveSession.stages.length - 1, i + 1))
                    }
                    className="min-h-[42px] px-3 rounded-xl bg-[#fceef3] text-[#4c1e34] text-xs disabled:opacity-35 cursor-pointer flex items-center gap-1"
                  >
                    <span>التالية</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onOpenSafety}
                    className="min-h-[42px] px-3 rounded-xl bg-[#b92859]/20 text-[#a61e53] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    <span>الأمان</span>
                  </button>
                </div>
              </div>

              {liveStageIdx === liveSession.stages.length - 1 && (
                <p className="text-xs text-[#c04d78] pt-2 sc-hairline-t">
                  همسة الصباح لكِ: «{liveSession.morningAfterWhisperWife}»
                </p>
              )}
            </div>
            </div>
          </CollapsibleSection>

          {/* 72-Hour Awakening Rituals (Her Version Only) */}
          <CollapsibleSection
            kicker="رحلة ثلاثة أيام"
            title={`طقوس ٧٢ ساعة لإيقاظ جسدكِ (${state.completedRitualIds.length}/${AWAKENING_RITUALS.length})`}
            summary="تمارين يومية خفيفة تُذيب التوتر وتوقظ الحساسية في جسدكِ."
            accent="#1f7a62"
          >
            <div className="space-y-6">
            {ritualsByDay.map(({ day, items }) => (
              <div key={day} className="space-y-3">
                <h3 className="text-sm font-bold text-[#1a6853] sc-tabular">
                  اليوم {day} · {items[0]?.phaseTitle ?? ''}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {items.map((rit) => {
                    const done = state.completedRitualIds.includes(rit.id);
                    return (
                      <article
                        key={rit.id}
                        className="sc-surface rounded-2xl p-5 flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <h4 className="text-sm font-bold text-[#360d21]">{rit.titleWife}</h4>
                          <p className="text-xs text-[#4c1e34] leading-relaxed">
                            {rit.challengeWife}
                          </p>
                          <p className="text-[11px] text-[#7a465f] leading-relaxed">
                            {rit.whyItTransforms}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              completedRitualIds: prev.completedRitualIds.includes(rit.id)
                                ? prev.completedRitualIds.filter((x) => x !== rit.id)
                                : [...prev.completedRitualIds, rit.id],
                            }))
                          }
                          className={`min-h-[42px] w-full rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                            done ? 'bg-[#1f7a62] text-[#fff8fa]' : 'bg-[#fceef3] text-[#4c1e34]'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                          <span>{done ? 'أنجزتِ الطقس' : 'تثبيت الإنجاز'}</span>
                        </button>
                      </article>
                    );
                  })}
                </div>
              </div>
            ))}
            </div>
          </CollapsibleSection>
        </div>
      )}

      {/* TAB 3: Aftercare, Covenant, Energy Bridge, Habits (Her Voice Only) */}
      {tab === 'aftercare' && (
        <div className="space-y-12">
          {/* Consent Frameworks + Wax Covenant */}
          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {CONSENT_FRAMEWORKS.map((fw) => (
                <article key={fw.code} className="sc-surface rounded-2xl p-5 space-y-2">
                  <p className="sc-font-latin text-xl font-semibold text-[#c04d78]">{fw.code}</p>
                  <h3 className="text-sm font-bold text-[#360d21]">{fw.title}</h3>
                  <p className="text-xs text-[#4c1e34] leading-relaxed">{fw.summary}</p>
                </article>
              ))}
            </div>

            <div className="sc-surface rounded-2xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 items-start">
              <div className="space-y-4">
                <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
                  ميثاق أمانكِ الشخصي
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5 text-xs">
                    <span className="text-[#c04d78]">كلمة الأمان الفورية</span>
                    <input
                      type="text"
                      value={state.safeword}
                      onChange={(e) =>
                        updateState((prev) => ({
                          ...prev,
                          safeword: e.target.value,
                          covenantSealedAt: null,
                        }))
                      }
                      className="w-full min-h-[44px] rounded-xl bg-[#ffe8f0] border border-[#d6286c]/20 px-3.5 text-sm text-[#360d21]"
                    />
                  </label>
                  <label className="block space-y-1.5 text-xs">
                    <span className="text-[#c04d78]">إشارتكِ الصامتة</span>
                    <input
                      type="text"
                      value={state.silentSignal}
                      onChange={(e) =>
                        updateState((prev) => ({
                          ...prev,
                          silentSignal: e.target.value,
                          covenantSealedAt: null,
                        }))
                      }
                      className="w-full min-h-[44px] rounded-xl bg-[#ffe8f0] border border-[#d6286c]/20 px-3.5 text-sm text-[#360d21]"
                    />
                  </label>
                </div>
                <div className="space-y-2">
                  {COVENANT_CLAUSES.map((clause) => {
                    const active = state.covenantClauseIds.includes(clause.id);
                    return (
                      <button
                        key={clause.id}
                        type="button"
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            covenantClauseIds: prev.covenantClauseIds.includes(clause.id)
                              ? prev.covenantClauseIds.filter((x) => x !== clause.id)
                              : [...prev.covenantClauseIds, clause.id],
                            covenantSealedAt: null,
                          }))
                        }
                        className={`w-full min-h-[44px] px-4 rounded-xl text-right text-sm flex items-center justify-between gap-3 cursor-pointer ${
                          active
                            ? 'bg-[#fff2f6] border border-[#c04d78]/50 text-[#360d21]'
                            : 'bg-[#fff7fa] border border-[#d6286c]/10 text-[#7a465f]'
                        }`}
                      >
                        <span>{clause.label}</span>
                        {active && <Check className="w-4 h-4 text-[#c04d78] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-[#ffe8f0] p-6 flex flex-col items-center justify-center text-center space-y-4 min-h-[260px]">
                {state.covenantSealedAt ? (
                  <div className="sc-wax-stamp space-y-3 flex flex-col items-center">
                    <ShieldCheck className="w-12 h-12 text-[#9e194d]" />
                    <p className="sc-font-display text-xl font-bold text-[#360d21]">مختوم لحمايتكِ</p>
                    <p className="text-xs text-[#7a465f] sc-tabular">
                      كلمة الأمان: {state.safeword} · {state.covenantClauseIds.length} بنود
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <ShieldCheck className="w-10 h-10 text-[#c04d78] mx-auto" />
                    <p className="text-sm text-[#4c1e34] leading-relaxed">
                      اختمي شروطكِ بكلمة أمان واضحة لتشعري بالتحرّر التام.
                    </p>
                    <button
                      type="button"
                      onClick={() => updateState((prev) => ({ ...prev, covenantSealedAt: Date.now() }))}
                      className="min-h-[46px] px-7 rounded-xl bg-[#9e194d] text-[#fff8fa] text-sm font-bold cursor-pointer"
                    >
                      ختم الميثاق بالشمع
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Aftercare Timer & Sub-Drop Shield */}
          <section className="space-y-6 pt-4 sc-hairline-t">
            <div className="sc-surface rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5">
                <p className="text-xs text-[#c04d78]">نافذة الأوكسيتوسين</p>
                <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">
                  مؤقّت الاحتواء بعد الجلسة (١٥ دقيقة)
                </h2>
                <p className="text-sm text-[#4c1e34] leading-relaxed">
                  بلا هواتف وبلا تفكير عملي — هذه الدقائق تحميكِ من هبوط الدوبامين المفاجئ.
                </p>
              </div>
              <div className="flex flex-col items-center gap-3 shrink-0">
                <span className="sc-font-latin sc-tabular text-5xl font-semibold text-[#360d21]">
                  {formatTimer(careSecLeft)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCareRunning((r) => !r)}
                    className="min-h-[42px] px-5 rounded-xl bg-[#c04d78] text-[#fff8fa] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {careRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{careRunning ? 'إيقاف' : 'بدء الاحتواء'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCareRunning(false);
                      setCareSecLeft(15 * 60);
                    }}
                    aria-label="إعادة ضبط"
                    className="min-h-[42px] min-w-[42px] rounded-xl bg-[#fceef3] text-[#4c1e34] flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SUBDROP_MOODS.map((m) => {
                const selected = state.lastSubDropCheck?.mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        lastSubDropCheck: { mood: m.id, at: Date.now() },
                      }))
                    }
                    className={`sc-surface rounded-2xl p-5 text-right space-y-1.5 cursor-pointer ${
                      selected ? 'border-[#c04d78]' : ''
                    }`}
                  >
                    <p className="text-sm font-bold text-[#360d21]">{m.label}</p>
                    <p className="text-xs text-[#4c1e34] leading-relaxed">{m.note}</p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {AFTERCARE_CHECKLIST.map((item) => {
                const done = state.aftercareDoneIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        aftercareDoneIds: prev.aftercareDoneIds.includes(item.id)
                          ? prev.aftercareDoneIds.filter((x) => x !== item.id)
                          : [...prev.aftercareDoneIds, item.id],
                      }))
                    }
                    className={`sc-surface rounded-xl p-4 text-right flex items-center justify-between gap-3 cursor-pointer ${
                      done ? 'border-[#1f7a62]/55' : ''
                    }`}
                  >
                    <span className="text-xs text-[#360d21]">{item.text}</span>
                    {done && <Check className="w-4 h-4 text-[#1f7a62] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Energy Bridge */}
          <section className="sc-surface rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="sc-font-display text-xl font-bold text-[#360d21]">
                جسر طاقتكِ اليوم ({energyLevel}%)
              </h2>
              <input
                type="range"
                min={10}
                max={100}
                value={energyLevel}
                onChange={(e) => setEnergyLevel(Number(e.target.value))}
                className="w-40 accent-[#c04d78]"
              />
            </div>
            <p className="text-sm font-bold text-[#c04d78]">{activeEnergyBand.title}</p>
            <p className="text-xs text-[#4c1e34] leading-relaxed">{activeEnergyBand.suggestion}</p>
          </section>

          {/* Habit Loop & Her Reflection Cards */}
          <section className="space-y-6 pt-4 sc-hairline-t">
            <div className="sc-surface rounded-2xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                [
                  { key: 'newCue', label: 'الإشارة الجديدة' },
                  { key: 'newRoutine', label: 'الطقس الجديد' },
                  { key: 'rewardAnchor', label: 'مكافأتكِ بعده' },
                ] as const
              ).map((field) => (
                <label key={field.key} className="block space-y-1.5 text-xs">
                  <span className="text-[#c04d78]">{field.label}</span>
                  <textarea
                    rows={3}
                    value={state.habitLoop[field.key]}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        habitLoop: { ...prev.habitLoop, [field.key]: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl bg-[#ffe8f0] border border-[#d6286c]/20 p-3 text-xs text-[#360d21] leading-relaxed"
                  />
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reflectionEntries.map((rc) => {
                const chosenId = state.reflectionAnswers[rc.issueId];
                const chosenOpt = rc.options.find((o) => o.id === chosenId);
                return (
                  <article key={rc.issueId} className="sc-surface rounded-2xl p-5 space-y-3">
                    <p className="text-sm font-bold text-[#360d21] leading-snug">{rc.promptWife}</p>
                    <div className="space-y-2">
                      {rc.options.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateState((prev) => ({
                              ...prev,
                              reflectionAnswers: { ...prev.reflectionAnswers, [rc.issueId]: opt.id },
                            }))
                          }
                          className={`w-full min-h-[40px] px-3.5 py-2 rounded-xl text-right text-xs cursor-pointer ${
                            chosenId === opt.id
                              ? 'bg-[#c04d78] text-[#fff8fa] font-bold'
                              : 'bg-[#fceef3] text-[#4c1e34]'
                          }`}
                        >
                          {opt.text}
                        </button>
                      ))}
                    </div>
                    {chosenOpt && (
                      <div className="rounded-xl bg-[#ffe8f0] p-3.5 text-xs space-y-1">
                        <p className="text-[#1f7a62] font-bold">{chosenOpt.verdictLabel}</p>
                        <p className="text-[#4c1e34] leading-relaxed">{chosenOpt.feedbackWife}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Her 8-Zone Body Map */}
      {tab === 'map' && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {(['warm_oil', 'ice_fire', 'firm_hold'] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => updateState((prev) => ({ ...prev, bodyTouchStyle: style }))}
                className={`min-h-[42px] px-4 rounded-lg text-xs font-bold cursor-pointer ${
                  state.bodyTouchStyle === style
                    ? 'bg-[#1f7a62] text-[#fff8fa]'
                    : 'bg-[#fff7fa] text-[#7a465f] border border-[#d6286c]/14'
                }`}
              >
                {SOMATIC_TOUCH_STYLE_LABELS[style]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SOMATIC_BODY_ZONES.map((zone) => {
              const vote = state.bodyZoneVotes[zone.id];
              return (
                <div key={zone.id} className="sc-surface rounded-2xl p-5 space-y-3">
                  <div>
                    <p className="text-xs text-[#7a465f]">{zone.subtitle}</p>
                    <h3 className="sc-font-display text-lg font-bold text-[#360d21]">{zone.label}</h3>
                  </div>
                  <p className="text-xs text-[#4c1e34] leading-relaxed">
                    {zone.styleInstructions[state.bodyTouchStyle]}
                  </p>
                  {zone.hygieneSafetyNote && (
                    <p className="text-[11px] text-[#9a5611]">{zone.hygieneSafetyNote}</p>
                  )}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {(
                      [
                        { id: 'ignite', label: 'يشعلني', color: '#1f7a62' },
                        { id: 'slow', label: 'ببطء', color: '#9a5611' },
                        { id: 'pause', label: 'لاحقاً', color: '#b92859' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            bodyZoneVotes: { ...prev.bodyZoneVotes, [zone.id]: opt.id },
                          }))
                        }
                        className="min-h-[40px] rounded-lg text-xs font-bold cursor-pointer"
                        style={{
                          backgroundColor: vote === opt.id ? `${opt.color}28` : '#fceef3',
                          border: `1px solid ${vote === opt.id ? opt.color : 'transparent'}`,
                          color: vote === opt.id ? '#360d21' : '#7a465f',
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 5: Calm Scientific Reference (Anatomy + Lube + Red Flags + Glossary) */}
      {tab === 'reference' && (
        <div className="space-y-12">
          {/* Layered Anatomy Atlas */}
          <section className="grid grid-cols-1 lg:grid-cols-[0.46fr_0.54fr] gap-6 items-start">
            <div className="sc-surface rounded-2xl p-6 space-y-5">
              <div className="grid grid-cols-2 gap-2">
                {ANATOMY_LAYERS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLayerId(l.id)}
                    className={`min-h-[42px] px-3 rounded-xl text-xs font-bold cursor-pointer ${
                      layerId === l.id
                        ? 'bg-[#9e194d]/20 text-[#360d21] border border-[#9e194d]/70'
                        : 'bg-[#fceef3] text-[#7a465f]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-[#fff7fa] p-4 flex items-center justify-center">
                <svg viewBox="0 0 320 260" className="w-full max-w-[300px] h-auto" role="img" aria-label="مخطّط تشريحي تفاعلي">
                  <ellipse cx="160" cy="132" rx="118" ry="98" fill="none" stroke={layerId === 'surface' ? '#9e194d' : '#c89cb1'} strokeWidth={layerId === 'surface' ? '2.2' : '1'} />
                  <g opacity={layerId === 'nerves' ? 1 : 0.24}>
                    <path d="M 160 28 C 122 52, 92 92, 96 144 C 98 178, 126 202, 160 202" fill="none" stroke="#ab3b65" strokeWidth="2.4" strokeDasharray="5 4" />
                    <path d="M 160 28 C 198 52, 228 92, 224 144 C 222 178, 194 202, 160 202" fill="none" stroke="#ab3b65" strokeWidth="2.4" strokeDasharray="5 4" />
                    <circle cx="160" cy="28" r="6" fill="#ab3b65" />
                    <text x="160" y="16" textAnchor="middle" fill="#9e194d" fontSize="11">S2–S4</text>
                  </g>
                  <g opacity={layerId === 'clitoral' ? 1 : 0.28}>
                    <path d="M 118 110 C 122 72, 198 72, 202 110 C 204 134, 186 156, 160 156 C 134 156, 116 134, 118 110 Z" fill="#8a1643" fillOpacity="0.3" stroke="#b92859" strokeWidth="2" />
                    <circle cx="160" cy="86" r="5" fill="#360d21" />
                    <line x1="128" y1="146" x2="192" y2="146" stroke="#9e194d" strokeWidth="2.5" />
                  </g>
                  <g opacity={layerId === 'sphincters' ? 1 : 0.28}>
                    <circle cx="160" cy="178" r="28" fill="none" stroke="#1f7a62" strokeWidth="3" />
                    <circle cx="160" cy="178" r="16" fill="#1f7a62" fillOpacity="0.22" stroke="#1a6853" strokeWidth="2" />
                  </g>
                </svg>
              </div>
            </div>
            <div className="sc-surface rounded-2xl p-6 md:p-8 space-y-4">
              {layer.correctionBadge && <p className="text-xs font-bold text-[#ab3b65]">{layer.correctionBadge}</p>}
              <h2 className="sc-font-display text-2xl font-bold text-[#360d21]">{layer.headline}</h2>
              <p className="text-sm text-[#4c1e34] leading-loose">{layer.summary}</p>
              <div className="divide-y divide-[#d6286c]/10 sc-hairline-t sc-hairline-b">
                {layer.highlights.map((h) => (
                  <div key={h.id} className="py-3 flex items-baseline justify-between gap-4 text-sm">
                    <span className="font-bold text-[#360d21] shrink-0">{h.title}</span>
                    <span className="text-xs text-[#7a465f] text-left">{h.role}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#9e194d]">{layer.sensationTip}</p>
              <p className="text-xs text-[#9a5611]">{layer.safetyNote}</p>
            </div>
          </section>

          {/* Lube Lab + Red Flags */}
          <section className="grid grid-cols-1 lg:grid-cols-[0.58fr_0.42fr] gap-6 items-start pt-4 sc-hairline-t">
            <div className="sc-surface rounded-2xl p-6 space-y-5">
              <h2 className="sc-font-display text-xl font-bold text-[#360d21]">مختبر المزلق الآمن</h2>
              <div className="grid grid-cols-2 gap-2">
                {LUBE_USE_CASES.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUseCase(u.id)}
                    className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold cursor-pointer ${
                      useCase === u.id ? 'bg-[#9e194d]/20 text-[#360d21] border border-[#9e194d]' : 'bg-[#fceef3] text-[#7a465f]'
                    }`}
                  >
                    {u.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {LUBE_KINDS.map((k) => (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => setLubeKind(k.id)}
                    className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold cursor-pointer ${
                      lubeKind === k.id ? 'bg-[#9e194d]/20 text-[#360d21] border border-[#9e194d]' : 'bg-[#fceef3] text-[#7a465f]'
                    }`}
                  >
                    {k.label}
                  </button>
                ))}
              </div>
              <div
                className="p-4 rounded-xl space-y-1.5 text-xs"
                style={{
                  backgroundColor:
                    verdict.status === 'safe'
                      ? 'rgba(91,168,130,0.14)'
                      : verdict.status === 'caution'
                        ? 'rgba(214,162,76,0.14)'
                        : 'rgba(201,69,91,0.16)',
                  border: `1px solid ${
                    verdict.status === 'safe' ? '#1f7a62' : verdict.status === 'caution' ? '#9a5611' : '#b92859'
                  }`,
                }}
              >
                <div className="flex items-center gap-2 font-bold text-sm text-[#360d21]">
                  {verdict.status === 'safe' ? (
                    <ShieldCheck className="w-4 h-4 text-[#1f7a62]" />
                  ) : verdict.status === 'caution' ? (
                    <AlertTriangle className="w-4 h-4 text-[#9a5611]" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#b92859]" />
                  )}
                  <span>{verdict.headline}</span>
                </div>
                <p className="text-[#4c1e34] leading-relaxed">{verdict.explanation}</p>
              </div>
            </div>

            <div className="sc-surface rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-[#360d21]">العلامات الطبية الحمراء الأربع</h3>
              <ul className="space-y-2 text-xs text-[#4c1e34] leading-relaxed">
                {MEDICAL_RED_FLAGS.map((flag) => (
                  <li key={flag}>· {flag}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* Scientific Glossary */}
          <section className="space-y-4 pt-4 sc-hairline-t">
            <input
              type="search"
              value={glossaryQuery}
              onChange={(e) => setGlossaryQuery(e.target.value)}
              placeholder="ابحثي عن مصطلح علمي..."
              className="w-full max-w-md min-h-[44px] px-4 rounded-xl bg-[#fff7fa] border border-[#d6286c]/16 text-sm text-[#360d21] placeholder:text-[#7a465f]"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGlossary.map((g) => (
                <div key={g.id} className="sc-surface rounded-2xl p-5 space-y-1.5">
                  <p className="text-[11px] text-[#7a465f]">{g.category}</p>
                  <h3 className="text-sm font-bold text-[#360d21]">{g.term}</h3>
                  <p className="text-xs text-[#4c1e34] leading-relaxed">{g.definition}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Deliberate Cross-Link to Library */}
      <footer className="pt-6 sc-hairline-t flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#7a465f]">
          تريدين الغوص في كل التفاصيل والملفات؟ المكتبة الكاملة تنتظركِ بلا أي حذف.
        </p>
        <button
          type="button"
          onClick={() => onJumpNext('library')}
          className="min-h-[46px] px-6 rounded-xl bg-[#9e194d] text-[#fff8fa] text-sm font-bold inline-flex items-center gap-2 hover:brightness-110 cursor-pointer"
        >
          <span>افتحي المكتبة الكاملة</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </footer>
    </div>
  );
}
