/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 1: Deterministic Funnel State Machine, Silent Signal Vector,
 *          6-Pattern Differential Diagnosis, Cross-Stage Hydration,
 *          Live Incremental 7-Card Fingerprint, & Evolution Delta Engine.
 */

import {
  FORBIDDEN_DOOR_PROTOCOL_ID,
  FORBIDDEN_DOOR_SCHEMA_VERSION,
  type AcceleratorKey,
  type ArenaTrackId,
  type AutonomicState,
  type AxisId,
  type BoundaryTier,
  type BrakeKey,
  type DesireDriver,
  type DifferentialDiagnosisResult,
  type DifferentialPatternId,
  type DistinctStateKey,
  type DistinctStateLevel,
  type DrillId,
  type EvolutionDeltaSummary,
  type EvolutionRecheckSnapshot,
  type ForbiddenDoorV4State,
  type FunnelQuestion,
  type FunnelTrigger,
  type HydratedArenaContext,
  type PersonalFingerprintDossier,
  type QuestionAnswer,
  type SafetyOverrides,
  type SensoryStationId,
  type SensoryStationRating,
  type SilentSignalVector,
  type SplitKey,
  type Stage1AxisId,
  type Stage2AxisId,
  type Stage3UnitId,
} from './types.ts';

// ── Strict Question Budgets (Spec Section 3) ─────────────────────────────────

export const STAGE1_BUDGET = {
  min: 10,
  typicalMin: 16,
  typicalMax: 22,
  max: 28,
  maxPerAxis: 4,
} as const;

export const STAGE2_BUDGET = {
  min: 9,
  typicalMin: 15,
  typicalMax: 22,
  max: 28,
  maxPerAxis: 4,
} as const;

export const MAX_RECHECK_SNAPSHOTS = 12;

export const STAGE1_AXIS_ORDER: readonly Stage1AxisId[] = [
  's1-social',
  's1-family',
  's1-beliefs',
  's1-religious',
  's1-knowledge',
  's1-psychological',
  's1-relational',
] as const;

export const STAGE2_AXIS_ORDER: readonly Stage2AxisId[] = [
  's2-curiosity',
  's2-fantasy',
  's2-arousal',
  's2-desire',
  's2-boundaries',
  's2-preferences',
  's2-sensory',
] as const;

const ALL_DISTINCT_STATES: readonly DistinctStateKey[] = [
  'curiosity',
  'attraction',
  'fantasy',
  'arousal',
  'desire',
  'preference',
  'readiness',
  'consent',
] as const;

const RELATIONAL_BRAKES: readonly BrakeKey[] = [
  'relational_rush',
  'stop_button_fear',
  'attachment_fawn',
  'attachment_avoid',
];

const SOMATIC_BRAKES: readonly BrakeKey[] = [
  'somatic_guard',
  'past_rushed_memory',
  'body_shame_spectatoring',
  'disgust_hygiene',
];

const TRAUMA_BLOCKED_DRILLS: readonly DrillId[] = ['D3.3', 'D4.2', 'D6.3'];
const FULL_STOP_BLOCKED_DRILLS: readonly DrillId[] = ['D4.2', 'D9.2'];

// ── State Initializer & Safe Normalizer ──────────────────────────────────────

export function createInitialV4State(now: number = Date.now()): ForbiddenDoorV4State {
  return {
    schemaVersion: FORBIDDEN_DOOR_SCHEMA_VERSION,
    protocolId: FORBIDDEN_DOOR_PROTOCOL_ID,
    activeStage: 'welcome',
    candlelightMode: true,
    reducedMotionOverride: false,
    silentVoiceMode: false,
    answers: {},
    stage1Completed: false,
    stage2Completed: false,
    stage3ViewedUnits: [],
    stage3Completed: false,
    dualExitDecision: 'pending',
    arenaDrills: {},
    recheckTimeline: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function normalizeV4State(raw: unknown): ForbiddenDoorV4State | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<ForbiddenDoorV4State>;
  if (
    candidate.protocolId !== FORBIDDEN_DOOR_PROTOCOL_ID ||
    candidate.schemaVersion !== FORBIDDEN_DOOR_SCHEMA_VERSION
  ) {
    return null;
  }

  const base = createInitialV4State(
    typeof candidate.createdAt === 'number' ? candidate.createdAt : Date.now()
  );

  const validStages = new Set<ForbiddenDoorV4State['activeStage']>([
    'welcome',
    'stage1',
    'stage1-map',
    'stage2',
    'stage2-map',
    'stage3',
    'dual-exit-gate',
    'sanctuary-exit',
    'liberation-covenant',
    'stage4',
    'recheck',
  ]);

  const validExit = new Set<ForbiddenDoorV4State['dualExitDecision']>([
    'pending',
    'enter-arena',
    'sanctuary-exit',
  ]);

  return {
    ...base,
    activeStage:
      candidate.activeStage && validStages.has(candidate.activeStage)
        ? candidate.activeStage
        : base.activeStage,
    candlelightMode:
      typeof candidate.candlelightMode === 'boolean'
        ? candidate.candlelightMode
        : base.candlelightMode,
    reducedMotionOverride: Boolean(candidate.reducedMotionOverride),
    silentVoiceMode: Boolean(candidate.silentVoiceMode),
    answers:
      candidate.answers && typeof candidate.answers === 'object'
        ? { ...candidate.answers }
        : {},
    stage1Completed: Boolean(candidate.stage1Completed),
    stage2Completed: Boolean(candidate.stage2Completed),
    stage3ViewedUnits: Array.isArray(candidate.stage3ViewedUnits)
      ? candidate.stage3ViewedUnits.slice(0, 5)
      : [],
    stage3Completed: Boolean(candidate.stage3Completed),
    dualExitDecision:
      candidate.dualExitDecision && validExit.has(candidate.dualExitDecision)
        ? candidate.dualExitDecision
        : 'pending',
    covenantAcceptedAt:
      typeof candidate.covenantAcceptedAt === 'number'
        ? candidate.covenantAcceptedAt
        : undefined,
    arenaDrills:
      candidate.arenaDrills && typeof candidate.arenaDrills === 'object'
        ? { ...candidate.arenaDrills }
        : {},
    recheckTimeline: Array.isArray(candidate.recheckTimeline)
      ? candidate.recheckTimeline.slice(-MAX_RECHECK_SNAPSHOTS)
      : [],
    updatedAt:
      typeof candidate.updatedAt === 'number' ? candidate.updatedAt : Date.now(),
  };
}

// ── Pure Signal Extractor (Zero Numeric Grading, Strict SKIP_RULE) ───────────

function addUnique<T>(set: Set<T>, items?: readonly T[]): void {
  if (!items) return;
  for (const item of items) set.add(item);
}

function mergeAutonomicState(
  observed: Set<AutonomicState>
): AutonomicState {
  const hasSymp = observed.has('sympathetic-guard');
  const hasFreeze = observed.has('dorsal-freeze');
  if (observed.has('mixed') || (hasSymp && hasFreeze)) return 'mixed';
  if (hasFreeze) return 'dorsal-freeze';
  if (hasSymp) return 'sympathetic-guard';
  if (observed.has('ventral-safe')) return 'ventral-safe';
  return 'unassessed';
}

export function extractSignalVector(
  questions: readonly FunnelQuestion[],
  answers: Record<string, QuestionAnswer>
): SilentSignalVector {
  const safetyOverrides: SafetyOverrides = {
    flag_trauma_coercion: false,
    flag_medical_redflag: false,
    flag_settled_religious_fullstop: false,
  };

  const brakes = new Set<BrakeKey>();
  const accelerators = new Set<AcceleratorKey>();
  const splits = new Set<SplitKey>();
  const autonomicObserved = new Set<AutonomicState>();
  const axisTriggersMap = new Map<AxisId, Set<FunnelTrigger>>();
  const axisSkippedAnchor: Partial<Record<AxisId, boolean>> = {};

  const mythBelievedIds: string[] = [];
  const unsureIds: string[] = [];
  const spotlightFromKnowledge = new Set<Stage3UnitId>();
  let accurateCount = 0;

  let boundaryTier: BoundaryTier = 'untested';
  let hasExplicitStage2Boundary = false;
  let desireDriver: DesireDriver = 'unsure';

  const distinctStates: Record<DistinctStateKey, DistinctStateLevel> = {
    curiosity: 'unexamined',
    attraction: 'unexamined',
    fantasy: 'unexamined',
    arousal: 'unexamined',
    desire: 'unexamined',
    preference: 'unexamined',
    readiness: 'unexamined',
    consent: 'unexamined',
  };

  let answeredCountStage1 = 0;
  let skippedCountStage1 = 0;
  let answeredCountStage2 = 0;
  let skippedCountStage2 = 0;

  const ensureAxisTriggerSet = (axisId: AxisId): Set<FunnelTrigger> => {
    let set = axisTriggersMap.get(axisId);
    if (!set) {
      set = new Set<FunnelTrigger>();
      axisTriggersMap.set(axisId, set);
    }
    return set;
  };

  for (const q of questions) {
    const ans = answers[q.id];
    if (!ans) continue;

    // Neutral SKIP_RULE: never emit negative/positive inference on skip
    if (ans.skipped) {
      if (q.stage === 1) skippedCountStage1 += 1;
      else skippedCountStage2 += 1;
      if (q.layer === 1) {
        axisSkippedAnchor[q.axisId] = true;
      }
      continue;
    }

    if (q.stage === 1) answeredCountStage1 += 1;
    else answeredCountStage2 += 1;

    const triggerSet = ensureAxisTriggerSet(q.axisId);

    // 1. Single / Multi Choice options
    if (q.options && (ans.selectedId || (ans.selectedIds && ans.selectedIds.length > 0))) {
      const pickedIds = new Set<string>(
        ans.selectedIds && ans.selectedIds.length > 0
          ? ans.selectedIds
          : ans.selectedId
            ? [ans.selectedId]
            : []
      );

      for (const opt of q.options) {
        if (!pickedIds.has(opt.id) || !opt.signals) continue;
        const sig = opt.signals;

        addUnique(triggerSet, sig.triggers);
        addUnique(brakes, sig.brakes);
        addUnique(accelerators, sig.accelerators);
        addUnique(splits, sig.splits);

        if (sig.autonomicState) autonomicObserved.add(sig.autonomicState);

        if (sig.safetyOverrides) {
          if (sig.safetyOverrides.flag_trauma_coercion) {
            safetyOverrides.flag_trauma_coercion = true;
          }
          if (sig.safetyOverrides.flag_medical_redflag) {
            safetyOverrides.flag_medical_redflag = true;
          }
          if (sig.safetyOverrides.flag_settled_religious_fullstop) {
            safetyOverrides.flag_settled_religious_fullstop = true;
          }
        }

        if (sig.desireDriver) {
          desireDriver = sig.desireDriver;
        }

        if (sig.boundaryTier) {
          if (q.axisId === 's2-boundaries') {
            boundaryTier = sig.boundaryTier;
            hasExplicitStage2Boundary = true;
          } else if (!hasExplicitStage2Boundary) {
            boundaryTier = sig.boundaryTier;
          }
        }

        if (sig.distinctStates) {
          for (const key of ALL_DISTINCT_STATES) {
            const val = sig.distinctStates[key];
            if (val) distinctStates[key] = val;
          }
        }
      }
    }

    // 2. Heritage Matrix (agree / unsure / reject / never-heard)
    if (q.kind === 'heritage-matrix' && q.heritageItems && ans.heritageValues) {
      for (const item of q.heritageItems) {
        const choice = ans.heritageValues[item.id];
        if (choice === 'agree') {
          addUnique(brakes, item.agreeBrakes);
          triggerSet.add('SIS_TRIGGER');
        } else if (choice === 'unsure') {
          addUnique(splits, item.unsureSplits);
          triggerSet.add('CONFLICT_TRIGGER');
        }
      }
    }

    // 3. True Epistemic Knowledge Matrix (fact / myth / dont-know)
    if (q.kind === 'knowledge-matrix' && q.knowledgeItems && ans.knowledgeValues) {
      let localMyths = 0;
      let localUnsure = 0;

      for (const item of q.knowledgeItems) {
        const choice = ans.knowledgeValues[item.id];
        if (!choice) continue;

        if (choice === 'dont-know') {
          unsureIds.push(item.id);
          spotlightFromKnowledge.add(item.relatedUnit);
          localUnsure += 1;
        } else if (choice === item.scientificTruth) {
          accurateCount += 1;
        } else {
          // Answered with confidence on the wrong side
          mythBelievedIds.push(item.id);
          spotlightFromKnowledge.add(item.relatedUnit);
          localMyths += 1;
        }
      }

      if (localMyths >= 1) {
        brakes.add('epistemic_myth');
        splits.add('high_confidence_myth');
      }
      if (localMyths >= 1 || localUnsure >= 2) {
        triggerSet.add('EPISTEMIC_GAP');
      }
    }

    // 4. 7-Station Sensory Continuum
    if (q.kind === 'sensory-continuum' && ans.sensoryValues) {
      const entries = Object.entries(ans.sensoryValues) as Array<
        [string, SensoryStationRating | undefined]
      >;
      let outerPositive = false;
      let deepPositive = false;

      for (const [stationStr, rating] of entries) {
        const stationNum = Number(stationStr) as SensoryStationId;
        if (rating === 'comfortable' || rating === 'curious') {
          if (stationNum <= 5) outerPositive = true;
          if (stationNum >= 6) deepPositive = true;
        }
      }

      if (outerPositive) {
        accelerators.add('outer_sensory');
        triggerSet.add('SES_TRIGGER');
      }
      if (deepPositive) {
        accelerators.add('deep_curiosity');
        triggerSet.add('SES_TRIGGER');
      }
    }

    // 5. 8-State Separator
    if (q.kind === 'state-separator' && ans.stateValues) {
      for (const key of ALL_DISTINCT_STATES) {
        const val = ans.stateValues[key];
        if (val) distinctStates[key] = val;
      }
      if (
        (ans.stateValues.fantasy === 'present' || ans.stateValues.arousal === 'present') &&
        ans.stateValues.readiness === 'absent'
      ) {
        splits.add('body_yes_mind_no');
        triggerSet.add('CONFLICT_TRIGGER');
      }
    }
  }

  // Respect settled religious full-stop unless outer-only was explicitly scoped
  if (
    safetyOverrides.flag_settled_religious_fullstop &&
    boundaryTier !== 'outer-only' &&
    !hasExplicitStage2Boundary
  ) {
    boundaryTier = 'full-stop';
  }

  const axisTriggers: Partial<Record<AxisId, FunnelTrigger[]>> = {};
  for (const [axisId, set] of axisTriggersMap.entries()) {
    axisTriggers[axisId] = Array.from(set);
  }

  return {
    safetyOverrides,
    boundary_tier: boundaryTier,
    autonomic_state: mergeAutonomicState(autonomicObserved),
    active_brakes: Array.from(brakes),
    active_accelerators: Array.from(accelerators),
    desire_driver: desireDriver,
    knowledge_matrix: {
      accurateCount,
      mythBelievedIds,
      unsureIds,
      relatedSpotlightUnits: Array.from(spotlightFromKnowledge),
    },
    detected_splits: Array.from(splits),
    distinct_states: distinctStates,
    axisTriggers,
    axisSkippedAnchor,
    answeredCountStage1,
    skippedCountStage1,
    answeredCountStage2,
    skippedCountStage2,
  };
}

// ── Deterministic Funnel State Machine (Spec Section 3) ──────────────────────

function matchesOpenCondition(
  q: FunnelQuestion,
  vector: SilentSignalVector,
  answers: Record<string, QuestionAnswer>
): boolean {
  if (q.layer === 1) return true;
  if (!q.openCondition) return false;

  const cond = q.openCondition;

  if (cond.anyTriggerOnAxis && cond.anyTriggerOnAxis.length > 0) {
    const fired = vector.axisTriggers[q.axisId] ?? [];
    if (cond.anyTriggerOnAxis.some((t) => fired.includes(t))) {
      return true;
    }
  }

  if (cond.requiresOptionIds) {
    const prior = answers[cond.requiresOptionIds.questionId];
    if (prior && !prior.skipped) {
      const picked = new Set<string>(
        prior.selectedIds && prior.selectedIds.length > 0
          ? prior.selectedIds
          : prior.selectedId
            ? [prior.selectedId]
            : []
      );
      if (cond.requiresOptionIds.anyOf.some((id) => picked.has(id))) {
        return true;
      }
    }
  }

  if (cond.anyBrakeActive && cond.anyBrakeActive.length > 0) {
    if (cond.anyBrakeActive.some((b) => vector.active_brakes.includes(b))) {
      return true;
    }
  }

  if (cond.requiresEpistemicGap) {
    const km = vector.knowledge_matrix;
    if (km.mythBelievedIds.length >= 1 || km.unsureIds.length >= 2) {
      return true;
    }
  }

  return false;
}

export interface ResolvedFunnelQuestion {
  question: FunnelQuestion;
  /** When true, sensory UI renders Stations 1–5 only (Outer-Only short-circuit) */
  restrictSensoryToOuterOnly: boolean;
}

export function resolveVisibleStageQuestions(
  stage: 1 | 2,
  allQuestions: readonly FunnelQuestion[],
  answers: Record<string, QuestionAnswer>,
  vector?: SilentSignalVector
): ResolvedFunnelQuestion[] {
  const signalVector = vector ?? extractSignalVector(allQuestions, answers);
  const budget = stage === 1 ? STAGE1_BUDGET : STAGE2_BUDGET;
  const axisOrder: readonly AxisId[] =
    stage === 1 ? STAGE1_AXIS_ORDER : STAGE2_AXIS_ORDER;

  const visible: ResolvedFunnelQuestion[] = [];
  const boundary = signalVector.boundary_tier;

  for (const axisId of axisOrder) {
    const axisQuestions = allQuestions
      .filter((q) => q.stage === stage && q.axisId === axisId)
      .sort((a, b) => a.layer - b.layer);

    let axisCount = 0;
    const anchorSkipped = Boolean(signalVector.axisSkippedAnchor[axisId]);

    for (const q of axisQuestions) {
      if (visible.length >= budget.max) break;
      if (axisCount >= budget.maxPerAxis) break;

      // Cross-Axis Boundary Short-Circuit (Full-Stop & Outer-Only)
      if (q.skipOnBoundaryTiers && q.skipOnBoundaryTiers.includes(boundary)) {
        continue;
      }

      // Neutral SKIP_RULE: skipping Layer 1 closes the axis funnel cleanly
      if (q.layer > 1 && anchorSkipped) {
        continue;
      }

      // Deterministic OPEN_DEEP check
      if (!matchesOpenCondition(q, signalVector, answers)) {
        continue;
      }

      visible.push({
        question: q,
        restrictSensoryToOuterOnly:
          Boolean(q.scopeOuterOnlyStations) && boundary === 'outer-only',
      });
      axisCount += 1;
    }

    if (visible.length >= budget.max) break;
  }

  return visible;
}

// ── Deterministic 6-Pattern Differential Diagnosis (Spec Section 11.أ.2–3) ───

function buildMirrorCopy(
  primary: DifferentialPatternId,
  secondary: DifferentialPatternId | null,
  safetyOverrides: SafetyOverrides
): { headline: string; summary: string; safetyGuidanceNote: string | null } {
  let safetyGuidanceNote: string | null = null;
  if (safetyOverrides.flag_trauma_coercion && safetyOverrides.flag_medical_redflag) {
    safetyGuidanceNote =
      'بناءً على ما أشرتِ إليه حول تجربة ضاغطة سابقة ووجود مؤشر جسدي يستحق الرعاية، جرى إيقاف التمارين المكثّفة تلقائياً وتقديم مسارات الأمان والحدود، مع ترشيح مراجعة طبيبة مختصة أو دعم نفسي متخصص كأضمن مساحة لكِ.';
  } else if (safetyOverrides.flag_trauma_coercion) {
    safetyGuidanceNote =
      'بناءً على إشارتكِ لتجربة سابقة تضمنت ضغطاً أو إكراهاً، حجب التطبيق تلقائياً تمارين التعرّض المكثف لحمايتكِ، وركّز المسارات المقترحة على الأمان والحدود والتهدئة؛ وتبقى الاستشارة المتخصصة المساحة الأضمن لمرافقة هذا الأثر.';
  } else if (safetyOverrides.flag_medical_redflag) {
    safetyGuidanceNote =
      'أشارت إجاباتكِ لوجود عرض جسدي أو شدّ حوضي مزمن يستحق تقييماً طبياً أو علاجاً طبيعياً لقاع الحوض قبل أي تجربة جسدية؛ الأولوية هنا لسلامة جسدكِ وراحته أولاً.';
  }

  const secondarySuffix: Record<DifferentialPatternId, string> = {
    P1_LOW_BRAKE_EXPLORATORY: '',
    P2_EPISTEMIC_GAP: ' ويصاحبه أيضاً حاجة واضحة لتصحيح بعض المعلومات التشريحية والطبية.',
    P3_NEURO_SOMATIC_GUARD: ' ويصاحبه أيضاً شدّ جسدي أو تجمّد تلقائي يحتاج لتهدئة الجهاز العصبي.',
    P4_RELATIONAL_ATTACHMENT: ' ويصاحبه أيضاً حاجة لتثبيت الأمان العلائقي وزر التوقف الفوري.',
    P5_OUTER_ONLY_SOVEREIGN: ' مع وضوح تفضيلكِ للبقاء ضمن المساحة الخارجية.',
    P6_CLEAR_SOVEREIGN_BOUNDARY: '',
  };

  const extra = secondary ? secondarySuffix[secondary] : '';

  switch (primary) {
    case 'P6_CLEAR_SOVEREIGN_BOUNDARY':
      return {
        headline: 'وضوح الحدّ القاطع وسيادة القرار',
        summary:
          'إجاباتكِ تعكس قراراً واضحاً ومحسوماً بإغلاق هذا المسار حالياً دون صراع داخلي يستدعي مراجعة. وضوح حدّكِ هنا قيمة مكتملة بذاتها ولا ينقصكِ أي شيء بالتوقف عنده.',
        safetyGuidanceNote,
      };
    case 'P5_OUTER_ONLY_SOVEREIGN':
      return {
        headline: 'سيادة المساحة الخارجية المريحة',
        summary: `تفضيلكِ واضح بالاستمتاع ضمن المساحة الخارجية فقط دون أي عبور داخلي؛ وهو نطاق مكتمل ومشروع بذاته تتكيّف معه جميع الأدوات القادمة ضمن المحطات الخمس الأولى فقط.${extra}`,
        safetyGuidanceNote,
      };
    case 'P4_RELATIONAL_ATTACHMENT':
      return {
        headline: 'الأمان العلائقي وزر التوقف قبل أي خطوة',
        summary: `ما ظهر في إجاباتكِ ليس نفوراً من جسدكِ ولا غياب فضول؛ بل حاجة واضحة لأن تملكي زر التوقف الفوري بلا استعجال ولا مجاملة إرضائية ولا قلق من الصباح التالي. لذلك يبدأ طريقكِ من امتلاك الصوت والحدود قبل أي خطوة حسية.${extra}`,
        safetyGuidanceNote,
      };
    case 'P3_NEURO_SOMATIC_GUARD':
      return {
        headline: 'فضول ذهني يقابله حراسة أو تجمّد في الجسد',
        summary: `ذهنكِ يملك فضولاً أو انفتاحاً، لكن جسدكِ يتخذ وضع التأهّب السريع أو الصمت البارد أو المراقبة الخارجية قبل أن يبدأ الإحساس. الأولوية هنا ليست زيادة الجرأة، بل تعليم جهازكِ العصبي كيف يطمئن ويلين.${extra}`,
        safetyGuidanceNote,
      };
    case 'P2_EPISTEMIC_GAP':
      return {
        headline: 'فضول حيّ يحتاج إلى حقائق تشريحية صافية',
        summary: `الأمان العلائقي حاضر لديكِ وكذلك الفضول، لكن عدداً من الخرافات أو النقاط غير الواضحة في التشريح والتزليق والنظافة يضغط على المكبح. تصحيح الصورة العلمية أولاً يزيل الارتباك من جذوره.${extra}`,
        safetyGuidanceNote,
      };
    case 'P1_LOW_BRAKE_EXPLORATORY':
      return {
        headline: 'استكشاف واعٍ بمكابح منخفضة',
        summary: `إجاباتكِ تُظهر أماناً علائقياً مستقراً ومكابح منخفضة مع دافع شخصي واعٍ؛ ما يفتح أمامكِ مباشرة مساحات صقل اللغة والخيال والطيف الحسي والرعاية اللاحقة وفق إيقاعكِ وحدكِ.${extra}`,
        safetyGuidanceNote,
      };
  }
}

export function runDifferentialDiagnosis(
  vector: SilentSignalVector
): DifferentialDiagnosisResult {
  const { safetyOverrides, boundary_tier, autonomic_state, active_brakes, desire_driver, knowledge_matrix } =
    vector;

  const hasRelationalBrake =
    RELATIONAL_BRAKES.some((b) => active_brakes.includes(b)) ||
    desire_driver === 'fawning_compliance';

  const hasSomaticGuard =
    autonomic_state === 'sympathetic-guard' ||
    autonomic_state === 'dorsal-freeze' ||
    autonomic_state === 'mixed' ||
    SOMATIC_BRAKES.some((b) => active_brakes.includes(b));

  const hasEpistemicGap =
    knowledge_matrix.mythBelievedIds.length >= 2 ||
    knowledge_matrix.unsureIds.length >= 3;

  const hasOuterOrDeepCuriosity =
    vector.active_accelerators.includes('outer_sensory') ||
    vector.active_accelerators.includes('deep_curiosity') ||
    vector.active_accelerators.includes('fantasy_autonomous') ||
    vector.active_accelerators.includes('verbal_boldness');

  let primaryPattern: DifferentialPatternId;
  let secondaryModifier: DifferentialPatternId | null = null;
  let tieBreakerApplied = false;

  // Deterministic Priority Hierarchy (Spec Section 11.أ.2)
  if (
    boundary_tier === 'full-stop' &&
    (!hasOuterOrDeepCuriosity || safetyOverrides.flag_settled_religious_fullstop)
  ) {
    primaryPattern = 'P6_CLEAR_SOVEREIGN_BOUNDARY';
  } else if (boundary_tier === 'outer-only') {
    primaryPattern = 'P5_OUTER_ONLY_SOVEREIGN';
    if (hasRelationalBrake) secondaryModifier = 'P4_RELATIONAL_ATTACHMENT';
    else if (hasSomaticGuard) secondaryModifier = 'P3_NEURO_SOMATIC_GUARD';
    else if (hasEpistemicGap) secondaryModifier = 'P2_EPISTEMIC_GAP';
  } else if (hasRelationalBrake) {
    primaryPattern = 'P4_RELATIONAL_ATTACHMENT';
    if (hasSomaticGuard) {
      secondaryModifier = 'P3_NEURO_SOMATIC_GUARD';
      tieBreakerApplied = true;
    } else if (hasEpistemicGap) {
      secondaryModifier = 'P2_EPISTEMIC_GAP';
      tieBreakerApplied = true;
    }
  } else if (hasSomaticGuard) {
    primaryPattern = 'P3_NEURO_SOMATIC_GUARD';
    if (hasEpistemicGap) secondaryModifier = 'P2_EPISTEMIC_GAP';
  } else if (hasEpistemicGap) {
    primaryPattern = 'P2_EPISTEMIC_GAP';
  } else {
    primaryPattern = 'P1_LOW_BRAKE_EXPLORATORY';
  }

  // Stage 3 Spotlight Units (Spec Section 11.أ.3)
  const spotlightUnits = new Set<Stage3UnitId>(knowledge_matrix.relatedSpotlightUnits);
  if (hasEpistemicGap || active_brakes.includes('epistemic_myth')) {
    spotlightUnits.add('u1-anatomy');
    spotlightUnits.add('u2-neuro-lube');
  }
  if (
    autonomic_state === 'dorsal-freeze' ||
    autonomic_state === 'sympathetic-guard' ||
    autonomic_state === 'mixed' ||
    active_brakes.includes('past_rushed_memory') ||
    active_brakes.includes('somatic_guard')
  ) {
    spotlightUnits.add('u2-neuro-lube');
    spotlightUnits.add('u3-sensation-rair');
  }
  if (
    active_brakes.includes('disgust_hygiene') ||
    active_brakes.includes('morning_after_fear') ||
    safetyOverrides.flag_medical_redflag
  ) {
    spotlightUnits.add('u4-hygiene-safety-pcd');
  }
  if (
    boundary_tier === 'outer-only' ||
    boundary_tier === 'conditional' ||
    hasRelationalBrake ||
    spotlightUnits.size === 0
  ) {
    spotlightUnits.add('u5-continuum-ses-sis');
  }

  // Stage 4 Adaptive Track Routing & Recommended First Drill
  let recommendedArenaTracks: ArenaTrackId[];
  let recommendedFirstDrill: DrillId;

  switch (primaryPattern) {
    case 'P1_LOW_BRAKE_EXPLORATORY':
      recommendedArenaTracks = ['track-3', 'track-4', 'track-7', 'track-9'];
      recommendedFirstDrill = 'D3.1';
      break;
    case 'P2_EPISTEMIC_GAP':
      recommendedArenaTracks = ['track-5', 'track-7', 'track-1'];
      recommendedFirstDrill = 'D5.1';
      break;
    case 'P3_NEURO_SOMATIC_GUARD':
      recommendedArenaTracks = ['track-6', 'track-2', 'track-5'];
      recommendedFirstDrill = 'D6.1';
      break;
    case 'P4_RELATIONAL_ATTACHMENT':
      recommendedArenaTracks = ['track-8', 'track-1', 'track-5'];
      recommendedFirstDrill = 'D8.1';
      break;
    case 'P5_OUTER_ONLY_SOVEREIGN':
      recommendedArenaTracks = ['track-2', 'track-3', 'track-4', 'track-7', 'track-8'];
      recommendedFirstDrill = 'D7.1';
      break;
    case 'P6_CLEAR_SOVEREIGN_BOUNDARY':
      recommendedArenaTracks = ['track-2', 'track-6', 'track-8'];
      recommendedFirstDrill = 'D8.1';
      break;
  }

  // Hard Clinical Safety Blocks
  const blockedSet = new Set<DrillId>();
  if (safetyOverrides.flag_trauma_coercion) {
    for (const id of TRAUMA_BLOCKED_DRILLS) blockedSet.add(id);
    // Prioritize safety, boundaries & grounding under Trauma Guard
    recommendedArenaTracks = ['track-8', 'track-6', 'track-2'];
    recommendedFirstDrill = 'D8.1';
  }
  if (boundary_tier === 'full-stop') {
    for (const id of FULL_STOP_BLOCKED_DRILLS) blockedSet.add(id);
  }

  const { headline, summary, safetyGuidanceNote } = buildMirrorCopy(
    primaryPattern,
    secondaryModifier,
    safetyOverrides
  );

  return {
    safetyOverrides,
    primaryPattern,
    secondaryModifier,
    tieBreakerApplied,
    stage3SpotlightUnits: Array.from(spotlightUnits),
    recommendedArenaTracks,
    recommendedFirstDrill,
    blockedDrillIds: Array.from(blockedSet),
    scopedToOuterOnly: boundary_tier === 'outer-only',
    religiousFullStopLock: safetyOverrides.flag_settled_religious_fullstop,
    mirrorHeadline: headline,
    mirrorSummary: summary,
    safetyGuidanceNote,
  };
}

// ── Cross-Stage Hydration (Stage 2 → Stage 4 Tools) ──────────────────────────

export function buildHydratedArenaContext(
  questions: readonly FunnelQuestion[],
  answers: Record<string, QuestionAnswer>,
  diagnosis: DifferentialDiagnosisResult
): HydratedArenaContext {
  const atmosphere = new Set<string>();
  const verbalTone = new Set<string>();
  const pace = new Set<string>();
  const boundaryNotes = new Set<string>();
  const sensoryRatings: Partial<Record<SensoryStationId, SensoryStationRating>> = {};

  const allowedMaxStation: 5 | 7 = diagnosis.scopedToOuterOnly ? 5 : 7;

  for (const q of questions) {
    if (q.stage !== 2) continue;
    const ans = answers[q.id];
    if (!ans || ans.skipped) continue;

    if (q.kind === 'sensory-continuum' && ans.sensoryValues) {
      for (const [key, rating] of Object.entries(ans.sensoryValues)) {
        const station = Number(key) as SensoryStationId;
        if (station <= allowedMaxStation && rating) {
          sensoryRatings[station] = rating;
        }
      }
    }

    if (q.options) {
      const picked = new Set<string>(
        ans.selectedIds && ans.selectedIds.length > 0
          ? ans.selectedIds
          : ans.selectedId
            ? [ans.selectedId]
            : []
      );
      for (const opt of q.options) {
        if (!picked.has(opt.id) || !opt.signals) continue;
        if (opt.signals.preferenceChips) {
          for (const chip of opt.signals.preferenceChips) {
            if (q.preferenceChannel === 'verbal-sound') verbalTone.add(chip);
            else if (q.preferenceChannel === 'pace-pause') pace.add(chip);
            else atmosphere.add(chip);
          }
        }
        if (opt.signals.boundaryNote) {
          boundaryNotes.add(opt.signals.boundaryNote);
        }
      }
    }
  }

  const vector = extractSignalVector(questions, answers);

  return {
    preferredAtmosphereChips: Array.from(atmosphere),
    preferredVerbalToneChips: Array.from(verbalTone),
    preferredPaceChips: Array.from(pace),
    sensoryRatings,
    allowedMaxStation,
    boundaryTier: vector.boundary_tier,
    boundaryStatements: Array.from(boundaryNotes),
  };
}

// ── Live Incremental 7-Card Fingerprint Dossier (Spec Section 6.٢) ───────────

export function buildLiveFingerprintDossier(
  state: ForbiddenDoorV4State,
  questions: readonly FunnelQuestion[],
  now: number = Date.now()
): PersonalFingerprintDossier {
  const vector = extractSignalVector(questions, state.answers);
  const diagnosis = runDifferentialDiagnosis(vector);
  const hydrated = buildHydratedArenaContext(questions, state.answers, diagnosis);

  const drills = state.arenaDrills;
  const completedDrills = Object.values(drills).filter(
    (r) => r && r.status === 'completed'
  );

  // Merge drill outputs (primary & secondary payloads) into the 7 structured cards incrementally
  const d1_1 = drills['D1.1']?.payload;
  const d2_2 = drills['D2.2']?.payload;
  const d2_3 = drills['D2.3'];
  const d3_1 = drills['D3.1']?.payload;
  const d3_2 = drills['D3.2']?.payload;
  const d3_3 = drills['D3.3'];
  const d4_1 = drills['D4.1']?.payload;
  const d4_3 = drills['D4.3']?.payload;
  const d5_1 = drills['D5.1']?.payload;
  const d5_2 = drills['D5.2']?.payload;
  const d5_3 = drills['D5.3']?.payload;
  const d6_1 = drills['D6.1']?.payload;
  const d6_2 = drills['D6.2'];
  const d6_3 = drills['D6.3'];
  const d7_1 = drills['D7.1']?.payload;
  const d7_2 = drills['D7.2']?.payload;
  const d7_3 = drills['D7.3']?.payload;
  const d8_1 = drills['D8.1']?.payload;
  const d8_2 = drills['D8.2']?.payload;
  const d8_3 = drills['D8.3'];
  const d9_1 = drills['D9.1'];
  const d9_2 = drills['D9.2'];
  const d9_3 = drills['D9.3'];

  // Card 2: Tension zones (D6.1 + D2.2) & Protector need (D1.1 / D6.3 / D9.3)
  const tensionZonesSet = new Set<string>();
  if (d6_1?.template === 'T6' && d6_1.tensionZones) {
    d6_1.tensionZones.forEach((z) => tensionZonesSet.add(z));
  }
  if (d2_2?.template === 'T6' && d2_2.tensionZones) {
    d2_2.tensionZones.forEach((z) => tensionZonesSet.add(z));
  }

  const protectorNeed =
    (d1_1?.template === 'T3' && d1_1.protectorNeed) ||
    (d6_3?.payload?.template === 'T3' && d6_3.payload.protectorNeed) ||
    (d9_3?.payload?.template === 'T3' && d9_3.payload.protectorNeed) ||
    undefined;

  // Card 3: Prep atmosphere chips (Stage 2 + D5.1 + D5.2 + D5.3 + D9.2 secondary) & latest T4 vagalPostState
  const atmosphereSet = new Set<string>(hydrated.preferredAtmosphereChips);
  if (d5_1?.template === 'T7') d5_1.selectedChips.forEach((c) => atmosphereSet.add(c));
  if (d5_2?.template === 'T8') d5_2.prepChecked.forEach((c) => atmosphereSet.add(c));
  if (d5_3?.template === 'T7') d5_3.selectedChips.forEach((c) => atmosphereSet.add(c));
  if (d9_2?.secondaryPayload?.template === 'T7') {
    d9_2.secondaryPayload.selectedChips.forEach((c) => atmosphereSet.add(c));
  }

  const t4Candidates: Array<{ updatedAt: number; postState: 'melted' | 'eased' | 'tense' | 'numb' }> = [];
  for (const rec of [d2_3, d6_2, d6_3, d9_1]) {
    if (!rec) continue;
    if (rec.payload?.template === 'T4') {
      t4Candidates.push({ updatedAt: rec.updatedAt, postState: rec.payload.postState });
    }
    if (rec.secondaryPayload?.template === 'T4') {
      t4Candidates.push({ updatedAt: rec.updatedAt, postState: rec.secondaryPayload.postState });
    }
  }
  t4Candidates.sort((a, b) => b.updatedAt - a.updatedAt);
  const vagalPostState = t4Candidates[0]?.postState;

  // Card 4: Sensory Continuum + Safety Checklist (D7.2 + D9.2) + Aftercare Ritual (D7.3 + D5.2 + D9.2)
  const stationRatings: Partial<Record<SensoryStationId, SensoryStationRating>> = {
    ...hydrated.sensoryRatings,
  };
  if (d7_1?.template === 'T6' && d7_1.stationRatings) {
    for (const [k, v] of Object.entries(d7_1.stationRatings)) {
      const s = Number(k) as SensoryStationId;
      if (s <= hydrated.allowedMaxStation && v) stationRatings[s] = v;
    }
  }

  const safetyChecklistSet = new Set<string>();
  if (d7_2?.template === 'T8') d7_2.prepChecked.forEach((item) => safetyChecklistSet.add(item));
  if (d9_2?.payload?.template === 'T8') {
    d9_2.payload.prepChecked.forEach((item) => safetyChecklistSet.add(item));
  }

  const aftercareRitualSet = new Set<string>();
  if (d7_3?.template === 'T8') d7_3.aftercareRitual.forEach((item) => aftercareRitualSet.add(item));
  if (d5_2?.template === 'T8') d5_2.aftercareRitual.forEach((item) => aftercareRitualSet.add(item));
  if (d9_2?.payload?.template === 'T8') {
    d9_2.payload.aftercareRitual.forEach((item) => aftercareRitualSet.add(item));
  }

  // Card 7: Voice & Boundaries Vault (Stage 2 + D8.1 + D8.2 + D8.3 + D9.1 + D9.3)
  const savedVoicePhrases = new Set<string>(hydrated.boundaryStatements);
  let silentFreezeSignal: string | undefined;
  for (const p of [d8_1, d8_2, d8_3?.payload, d9_1?.payload, d9_3?.secondaryPayload]) {
    if (p?.template === 'T9') {
      if (p.phrase.trim()) savedVoicePhrases.add(p.phrase.trim());
      if (p.silentSignal?.trim()) silentFreezeSignal = p.silentSignal.trim();
    }
  }
  if (d8_3?.optionalPrivateNote?.trim()) {
    savedVoicePhrases.add(d8_3.optionalPrivateNote.trim());
  }
  if (d9_3?.payload?.template === 'T3' && d9_3.payload.bridgeStatement.trim()) {
    savedVoicePhrases.add(d9_3.payload.bridgeStatement.trim());
  }

  const secretL6Notes: string[] = [];
  if (d3_3?.payload?.template === 'T10' && d3_3.payload.noteText.trim()) {
    secretL6Notes.push(d3_3.payload.noteText.trim());
  }
  if (d3_3?.optionalPrivateNote?.trim()) {
    secretL6Notes.push(d3_3.optionalPrivateNote.trim());
  }

  return {
    generatedAt: now,
    completedDrillsCount: completedDrills.length,
    isIntegratedCrown: drills['D9.3']?.status === 'completed',
    cards: {
      pattern_evolution: {
        primaryPattern: diagnosis.primaryPattern,
        secondaryModifier: diagnosis.secondaryModifier,
        mirrorHeadline: diagnosis.mirrorHeadline,
        recheckCount: state.recheckTimeline.length,
      },
      brakes_autonomic: {
        autonomicState: vector.autonomic_state,
        activeBrakes: vector.active_brakes,
        tensionZones: Array.from(tensionZonesSet),
        protectorNeed,
      },
      prep_vagal_routine: {
        atmosphereChips: Array.from(atmosphereSet),
        vagalPostState,
        pauseWindowConfirmed:
          drills['D6.2']?.status === 'completed' ||
          drills['D9.1']?.status === 'completed',
      },
      sensory_safety_aftercare: {
        allowedMaxStation: hydrated.allowedMaxStation,
        stationRatings,
        safetyChecklist: Array.from(safetyChecklistSet),
        aftercareRitual: Array.from(aftercareRitualSet),
      },
      comfort_lexicon: {
        comfortableTerms:
          d3_1?.template === 'T1' ? d3_1.buckets['comfortable'] ?? [] : [],
        gradualTerms:
          d3_1?.template === 'T1' ? d3_1.buckets['gradual'] ?? [] : [],
        preferredPhrase:
          d3_2?.template === 'T2' ? d3_2.savedPhrase : undefined,
        secretL6Notes,
      },
      fantasy_reality_split: {
        sceneChips: d4_1?.template === 'T7' ? d4_1.selectedChips : [],
        fantasyOnlyItems:
          d4_3?.template === 'T1' ? d4_3.buckets['fantasy-only'] ?? [] : [],
        readinessBridgeItems:
          d4_3?.template === 'T1' ? d4_3.buckets['readiness-bridge'] ?? [] : [],
      },
      voice_boundaries_vault: {
        boundaryTier: vector.boundary_tier,
        savedPhrases: Array.from(savedVoicePhrases),
        silentFreezeSignal,
      },
    },
  };
}

// ── 5-Minute Evolution Re-Check Delta Comparison (Non-Judgmental Dignity) ────

const BOUNDARY_STRICTNESS_RANK: Record<BoundaryTier, number> = {
  'full-stop': 4,
  'outer-only': 3,
  conditional: 2,
  untested: 1,
  open: 0,
};

export function appendEvolutionSnapshot(
  timeline: readonly EvolutionRecheckSnapshot[],
  snapshot: EvolutionRecheckSnapshot
): EvolutionRecheckSnapshot[] {
  return [...timeline, snapshot].slice(-MAX_RECHECK_SNAPSHOTS);
}

export function compareEvolutionSnapshots(
  older: EvolutionRecheckSnapshot,
  newer: EvolutionRecheckSnapshot
): EvolutionDeltaSummary {
  const daysElapsed = Math.max(
    0,
    Math.round((newer.recordedAt - older.recordedAt) / (1000 * 60 * 60 * 24))
  );

  let boundaryShiftNote: string;
  if (older.boundaryTier === newer.boundaryTier) {
    boundaryShiftNote =
      'بقي نطاق حدودكِ ثابتاً بوضوح قرار وسيادة متجددة.';
  } else if (
    BOUNDARY_STRICTNESS_RANK[newer.boundaryTier] >
    BOUNDARY_STRICTNESS_RANK[older.boundaryTier]
  ) {
    // Spec Section 11.ب: Tightening a boundary is ALWAYS honored as renewed sovereign clarity
    boundaryShiftNote =
      'أصبحت حدودكِ أكثر تحديداً وحمايةً الآن؛ وهذا وضوح قرار وسيادة متجددة بوعيكِ وحدكِ.';
  } else {
    boundaryShiftNote =
      'اتّسعت مساحة ارتياحكِ وحدودكِ مقارنة باللقطة السابقة وفق إيقاعكِ الخاص.';
  }

  let autonomicShiftNote: string;
  if (older.autonomicState === newer.autonomicState) {
    autonomicShiftNote = 'بقيت استجابة جهازكِ العصبي مشابهة للّقطة السابقة.';
  } else if (newer.autonomicState === 'ventral-safe') {
    autonomicShiftNote =
      'انتقل جسدكِ إلى حالة أمان وهدوء أوضح مقارنة باللقطة السابقة.';
  } else {
    autonomicShiftNote =
      'تغيّرت إشارة جسدكِ العصبية في هذه الفترة، ما يستدعي مزيداً من البطء والتهدئة.';
  }

  const brakeShiftNote =
    older.topActiveBrake === newer.topActiveBrake
      ? 'المكبح الأبرز ما زال هو نفسه في الفترتين.'
      : newer.topActiveBrake === 'none'
        ? 'تراجع المكبح الأبرز الذي كان نشطاً في اللقطة السابقة.'
        : 'تغيّر المكبح الأبرز إلى أولوية جديدة تستحق الالتفات.';

  const sensoryShiftNote =
    older.maxComfortableStation === newer.maxComfortableStation
      ? 'استقر موقعكِ على الطيف الحسي في النطاق ذاته.'
      : newer.maxComfortableStation > older.maxComfortableStation
        ? `توسّع نطاق راحتكِ الحسية من المحطة ${older.maxComfortableStation} إلى المحطة ${newer.maxComfortableStation}.`
        : `اخترتِ حالياً نطاقاً حسياً أكثر هدوءاً (${newer.maxComfortableStation} بدل ${older.maxComfortableStation}) وفق راحتكِ الراهنة.`;

  return {
    olderSnapshotId: older.id,
    newerSnapshotId: newer.id,
    daysElapsed,
    boundaryShiftNote,
    autonomicShiftNote,
    brakeShiftNote,
    sensoryShiftNote,
  };
}
