/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 1: Core TypeScript Domain Schema & Contracts
 *
 * Solo-Only Contract: 100% private to the wife. Zero partner accounts, zero cloud upload.
 * Clinical-Engine vs. Room-Voice Barrier: Clinical tokens remain strictly in silent types/engine.
 */

export const FORBIDDEN_DOOR_SCHEMA_VERSION = 4 as const;
export const FORBIDDEN_DOOR_PROTOCOL_ID = 'forbidden-door-apex-v4' as const;

export type StageId =
  | 'welcome'
  | 'stage1'
  | 'stage1-map'
  | 'stage2'
  | 'stage2-map'
  | 'stage3'
  | 'dual-exit-gate'
  | 'sanctuary-exit'
  | 'liberation-covenant'
  | 'stage4'
  | 'recheck';

// ── Preserved 14 Axes (7 in Stage 1 + 7 in Stage 2) ──────────────────────────

export type Stage1AxisId =
  | 's1-social'
  | 's1-family'
  | 's1-beliefs'
  | 's1-religious'
  | 's1-knowledge'
  | 's1-psychological'
  | 's1-relational';

export type Stage2AxisId =
  | 's2-curiosity'
  | 's2-fantasy'
  | 's2-arousal'
  | 's2-desire'
  | 's2-preferences'
  | 's2-sensory'
  | 's2-boundaries';

export type AxisId = Stage1AxisId | Stage2AxisId;

export interface AxisDefinition {
  id: AxisId;
  stage: 1 | 2;
  order: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: string;
  shortTitle: string;
  /** Shows a calm 3-5s micro-breather card after emotionally heavy axes */
  heavyAxisBreatherAfter?: boolean;
}

// ── 8 Independent States (Never Conflated) ───────────────────────────────────

export type DistinctStateKey =
  | 'curiosity'
  | 'attraction'
  | 'fantasy'
  | 'arousal'
  | 'desire'
  | 'preference'
  | 'readiness'
  | 'consent';

export type DistinctStateLevel =
  | 'present'
  | 'conditional'
  | 'absent'
  | 'unsure'
  | 'unexamined';

// ── 4 Scoped Boundary Tiers + Open ───────────────────────────────────────────

export type BoundaryTier =
  | 'full-stop'
  | 'outer-only'
  | 'conditional'
  | 'untested'
  | 'open';

// ── Polyvagal 3-State Hierarchy ──────────────────────────────────────────────

export type AutonomicState =
  | 'ventral-safe'
  | 'sympathetic-guard'
  | 'dorsal-freeze'
  | 'mixed'
  | 'unassessed';

// ── Desire Driver (Separates Autonomous/Responsive from Fawning) ─────────────

export type DesireDriver =
  | 'autonomous'
  | 'responsive'
  | 'fawning_compliance'
  | 'absent'
  | 'unsure';

// ── Silent Signal Keys (Spec Section 11.أ.1) ─────────────────────────────────

export type BrakeKey =
  | 'epistemic_myth'
  | 'somatic_guard'
  | 'disgust_hygiene'
  | 'body_shame_spectatoring'
  | 'social_gaze'
  | 'family_imprint'
  | 'relational_rush'
  | 'stop_button_fear'
  | 'attachment_fawn'
  | 'attachment_avoid'
  | 'past_rushed_memory'
  | 'morning_after_fear';

export type AcceleratorKey =
  | 'knowledge_curiosity'
  | 'outer_sensory'
  | 'fantasy_autonomous'
  | 'verbal_boldness'
  | 'anterior_coactivation'
  | 'deep_curiosity';

export type SplitKey =
  | 'cold_hot_gap'
  | 'mind_yes_body_no'
  | 'body_yes_mind_no'
  | 'public_private_split'
  | 'label_vs_sensation'
  | 'high_confidence_myth';

export type FunnelTrigger =
  | 'SIS_TRIGGER'
  | 'EPISTEMIC_GAP'
  | 'CONFLICT_TRIGGER'
  | 'SES_TRIGGER';

// ── 7-Station Sensory Continuum ──────────────────────────────────────────────

export type SensoryStationId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type SensoryStationRating =
  | 'comfortable'
  | 'curious'
  | 'conditional'
  | 'not-for-me'
  | 'untested';

// ── Stage 3 Knowledge Units ──────────────────────────────────────────────────

export type Stage3UnitId =
  | 'u1-anatomy'
  | 'u2-neuro-lube'
  | 'u3-sensation-rair'
  | 'u4-hygiene-safety-pcd'
  | 'u5-continuum-ses-sis';

// ── Stage 4 Liberation Arena (4 Wings, 9 Tracks, 27 Drills, 10 Templates) ───

export type ArenaWingId = 'W1' | 'W2' | 'W3' | 'W4';

export type ArenaTrackId =
  | 'track-1'
  | 'track-2'
  | 'track-3'
  | 'track-4'
  | 'track-5'
  | 'track-6'
  | 'track-7'
  | 'track-8'
  | 'track-9';

export type DrillId =
  | 'D1.1' | 'D1.2' | 'D1.3'
  | 'D2.1' | 'D2.2' | 'D2.3'
  | 'D3.1' | 'D3.2' | 'D3.3'
  | 'D4.1' | 'D4.2' | 'D4.3'
  | 'D5.1' | 'D5.2' | 'D5.3'
  | 'D6.1' | 'D6.2' | 'D6.3'
  | 'D7.1' | 'D7.2' | 'D7.3'
  | 'D8.1' | 'D8.2' | 'D8.3'
  | 'D9.1' | 'D9.2' | 'D9.3';

export type ArenaTemplateId =
  | 'T1' | 'T2' | 'T3' | 'T4' | 'T5'
  | 'T6' | 'T7' | 'T8' | 'T9' | 'T10';

export type EscalationLevel = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6';

export type DrillStatus =
  | 'not-started'
  | 'in-progress'
  | 'completed'
  | 'skipped-by-choice';

export type FingerprintSlotId =
  | 'pattern_evolution'
  | 'brakes_autonomic'
  | 'prep_vagal_routine'
  | 'sensory_safety_aftercare'
  | 'comfort_lexicon'
  | 'fantasy_reality_split'
  | 'voice_boundaries_vault';

// ── Differential Diagnosis (6 Patterns) ──────────────────────────────────────

export type DifferentialPatternId =
  | 'P1_LOW_BRAKE_EXPLORATORY'
  | 'P2_EPISTEMIC_GAP'
  | 'P3_NEURO_SOMATIC_GUARD'
  | 'P4_RELATIONAL_ATTACHMENT'
  | 'P5_OUTER_ONLY_SOVEREIGN'
  | 'P6_CLEAR_SOVEREIGN_BOUNDARY';

// ── Adaptive Funnel Question & Signal Emission Contracts ─────────────────────

export type QuestionKind =
  | 'single-choice'
  | 'multi-choice'
  | 'heritage-matrix'
  | 'knowledge-matrix'
  | 'sensory-continuum'
  | 'state-separator';

export type HeritageChoice = 'agree' | 'unsure' | 'reject' | 'never-heard';
export type KnowledgeChoice = 'fact' | 'myth' | 'dont-know';

export interface OptionSignalPayload {
  triggers?: FunnelTrigger[];
  brakes?: BrakeKey[];
  accelerators?: AcceleratorKey[];
  splits?: SplitKey[];
  autonomicState?: AutonomicState;
  boundaryTier?: BoundaryTier;
  desireDriver?: DesireDriver;
  safetyOverrides?: Partial<SafetyOverrides>;
  distinctStates?: Partial<Record<DistinctStateKey, DistinctStateLevel>>;
  preferenceChips?: string[];
  boundaryNote?: string;
}

export interface FunnelOption {
  id: string;
  label: string;
  signals?: OptionSignalPayload;
}

export interface HeritageMatrixItem {
  id: string;
  statement: string;
  agreeBrakes?: BrakeKey[];
  unsureSplits?: SplitKey[];
}

export interface KnowledgeMatrixItem {
  id: string;
  statement: string;
  scientificTruth: 'fact' | 'myth';
  relatedUnit: Stage3UnitId;
}

export interface FunnelOpenCondition {
  /** Opens this deeper layer if any of these triggers fired on the same axis */
  anyTriggerOnAxis?: FunnelTrigger[];
  /** Opens if a specific option ID was chosen on a prior question */
  requiresOptionIds?: { questionId: string; anyOf: string[] };
  /** Opens if any of these brakes are active */
  anyBrakeActive?: BrakeKey[];
  /** Opens if epistemic gap reached threshold (myth believed >= 1 or unsure >= 2) */
  requiresEpistemicGap?: boolean;
}

export interface FunnelQuestion {
  id: string;
  stage: 1 | 2;
  axisId: AxisId;
  layer: 1 | 2 | 3 | 4;
  kind: QuestionKind;
  prompt: string;
  options?: FunnelOption[];
  heritageItems?: HeritageMatrixItem[];
  knowledgeItems?: KnowledgeMatrixItem[];
  /** Required for layer >= 2 questions to enforce deterministic OPEN_DEEP */
  openCondition?: FunnelOpenCondition;
  /** Cross-Axis Boundary Short-Circuit: hide when boundary tier matches */
  skipOnBoundaryTiers?: BoundaryTier[];
  /** When true and boundary_tier === 'outer-only', restrict sensory stations to 1-5 */
  scopeOuterOnlyStations?: boolean;
  /** Optional key tagging Stage 2 preference channel for Stage 4 hydration */
  preferenceChannel?:
    | 'touch-medium'
    | 'pace-pause'
    | 'lighting-visual'
    | 'verbal-sound'
    | 'control-dynamic'
    | 'ritual-context';
}

export interface QuestionAnswer {
  questionId: string;
  skipped: boolean;
  selectedId?: string;
  selectedIds?: string[];
  heritageValues?: Record<string, HeritageChoice>;
  knowledgeValues?: Record<string, KnowledgeChoice>;
  sensoryValues?: Partial<Record<SensoryStationId, SensoryStationRating>>;
  stateValues?: Partial<Record<DistinctStateKey, DistinctStateLevel>>;
  answeredAt: number;
}

// ── Silent Multi-Axis Diagnostic Vector (Zero Numeric Grading) ───────────────

export interface SafetyOverrides {
  flag_trauma_coercion: boolean;
  flag_medical_redflag: boolean;
  flag_settled_religious_fullstop: boolean;
}

export interface KnowledgeMatrixSummary {
  accurateCount: number;
  mythBelievedIds: string[];
  unsureIds: string[];
  relatedSpotlightUnits: Stage3UnitId[];
}

export interface SilentSignalVector {
  safetyOverrides: SafetyOverrides;
  boundary_tier: BoundaryTier;
  autonomic_state: AutonomicState;
  active_brakes: BrakeKey[];
  active_accelerators: AcceleratorKey[];
  desire_driver: DesireDriver;
  knowledge_matrix: KnowledgeMatrixSummary;
  detected_splits: SplitKey[];
  distinct_states: Record<DistinctStateKey, DistinctStateLevel>;
  axisTriggers: Partial<Record<AxisId, FunnelTrigger[]>>;
  axisSkippedAnchor: Partial<Record<AxisId, boolean>>;
  answeredCountStage1: number;
  skippedCountStage1: number;
  answeredCountStage2: number;
  skippedCountStage2: number;
}

export interface DifferentialDiagnosisResult {
  safetyOverrides: SafetyOverrides;
  primaryPattern: DifferentialPatternId;
  secondaryModifier: DifferentialPatternId | null;
  tieBreakerApplied: boolean;
  stage3SpotlightUnits: Stage3UnitId[];
  recommendedArenaTracks: ArenaTrackId[];
  recommendedFirstDrill: DrillId;
  blockedDrillIds: DrillId[];
  scopedToOuterOnly: boolean;
  religiousFullStopLock: boolean;
  mirrorHeadline: string;
  mirrorSummary: string;
  safetyGuidanceNote: string | null;
}

// ── Cross-Stage Hydration (Stage 2 → Stage 4) ────────────────────────────────

export interface HydratedArenaContext {
  preferredAtmosphereChips: string[];
  preferredVerbalToneChips: string[];
  preferredPaceChips: string[];
  sensoryRatings: Partial<Record<SensoryStationId, SensoryStationRating>>;
  allowedMaxStation: 5 | 7;
  boundaryTier: BoundaryTier;
  boundaryStatements: string[];
}

// ── Stage 4 Template Payloads (Spec Section 8) ───────────────────────────────

export type TemplateStatePayload =
  | { template: 'T1'; buckets: Record<string, string[]> }
  | { template: 'T2'; selectedLevel: 1 | 2 | 3; savedPhrase: string }
  | { template: 'T3'; protectorNeed: string; bridgeStatement: string }
  | { template: 'T4'; cyclesDone: number; postState: 'melted' | 'eased' | 'tense' | 'numb' }
  | { template: 'T5'; itemId: string; comfortAfterBreath: 'calm' | 'mixed' | 'stop' }
  | {
      template: 'T6';
      tensionZones?: string[];
      stationRatings?: Partial<Record<SensoryStationId, SensoryStationRating>>;
    }
  | { template: 'T7'; presetHydrated: boolean; selectedChips: string[] }
  | { template: 'T8'; prepChecked: string[]; aftercareRitual: string[] }
  | { template: 'T9'; scenarioId: string; phrase: string; silentSignal?: string }
  | { template: 'T10'; noteText: string };

export interface DrillCompletionRecord {
  drillId: DrillId;
  status: DrillStatus;
  payload?: TemplateStatePayload;
  secondaryPayload?: TemplateStatePayload;
  optionalPrivateNote?: string;
  updatedAt: number;
}

// ── Live Incremental Personal Fingerprint (7 Structured Cards) ───────────────

export interface PersonalFingerprintDossier {
  generatedAt: number;
  completedDrillsCount: number;
  isIntegratedCrown: boolean;
  cards: {
    pattern_evolution: {
      primaryPattern: DifferentialPatternId;
      secondaryModifier: DifferentialPatternId | null;
      mirrorHeadline: string;
      recheckCount: number;
    };
    brakes_autonomic: {
      autonomicState: AutonomicState;
      activeBrakes: BrakeKey[];
      tensionZones: string[];
      protectorNeed?: string;
    };
    prep_vagal_routine: {
      atmosphereChips: string[];
      vagalPostState?: 'melted' | 'eased' | 'tense' | 'numb';
      pauseWindowConfirmed: boolean;
    };
    sensory_safety_aftercare: {
      allowedMaxStation: 5 | 7;
      stationRatings: Partial<Record<SensoryStationId, SensoryStationRating>>;
      safetyChecklist: string[];
      aftercareRitual: string[];
    };
    comfort_lexicon: {
      comfortableTerms: string[];
      gradualTerms: string[];
      preferredPhrase?: string;
      secretL6Notes: string[];
    };
    fantasy_reality_split: {
      sceneChips: string[];
      fantasyOnlyItems: string[];
      readinessBridgeItems: string[];
    };
    voice_boundaries_vault: {
      boundaryTier: BoundaryTier;
      savedPhrases: string[];
      silentFreezeSignal?: string;
    };
  };
}

// ── 5-Minute Evolution Re-Check Timeline (6 Anchors, Max 12 Snapshots) ───────

export interface EvolutionRecheckSnapshot {
  id: string;
  recordedAt: number;
  autonomicState: AutonomicState;
  topActiveBrake: BrakeKey | 'none';
  spectatoringLevel: 'none' | 'occasional' | 'frequent';
  desireDriver: DesireDriver;
  maxComfortableStation: SensoryStationId | 0;
  boundaryTier: BoundaryTier;
  personalReflection?: string;
}

export interface EvolutionDeltaSummary {
  olderSnapshotId: string;
  newerSnapshotId: string;
  daysElapsed: number;
  boundaryShiftNote: string;
  autonomicShiftNote: string;
  brakeShiftNote: string;
  sensoryShiftNote: string;
}

// ── Root Persisted State (Local Encrypted Vault or RAM-Only Incognito) ───────

export type PrivacyMode = 'incognito-ram' | 'encrypted-vault';

export interface ForbiddenDoorV4State {
  schemaVersion: typeof FORBIDDEN_DOOR_SCHEMA_VERSION;
  protocolId: typeof FORBIDDEN_DOOR_PROTOCOL_ID;
  activeStage: StageId;
  candlelightMode: boolean;
  reducedMotionOverride: boolean;
  silentVoiceMode: boolean;
  answers: Record<string, QuestionAnswer>;
  stage1Completed: boolean;
  stage2Completed: boolean;
  stage3ViewedUnits: Stage3UnitId[];
  stage3Completed: boolean;
  dualExitDecision: 'pending' | 'enter-arena' | 'sanctuary-exit';
  covenantAcceptedAt?: number;
  arenaDrills: Partial<Record<DrillId, DrillCompletionRecord>>;
  recheckTimeline: EvolutionRecheckSnapshot[];
  createdAt: number;
  updatedAt: number;
}
