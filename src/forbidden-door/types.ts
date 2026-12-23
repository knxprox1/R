/**
 * الباب المغلق — v6 Marital Rear-Intimacy Transformation Architecture
 * Focused on psychological liberation, sensory-neural rewiring, branching imagination,
 * unified unapologetic marital boldness (organized by situation, not timid levels),
 * and a multi-signal transformation compass.
 */

export type LiberationStageId =
  | 'welcome'
  | 'deconstruct'
  | 'pleasure-science'
  | 'fantasy'
  | 'voice'
  | 'arena';

export type ArenaSubTabId = 'drills' | 'nights' | 'arsenal' | 'builder' | 'wheel' | 'charter';

export type IgnitionMode = 'solo' | 'tonight-couple' | 'deepen';

export type ArousalMoodPulse = 'curiosity' | 'ignition' | 'peak' | 'melt';

export type KnotId =
  | 'knot-shame'
  | 'knot-disgust'
  | 'knot-one-sided'
  | 'knot-throat-lock'
  | 'knot-fear-start'
  | 'knot-control-surrender'
  | 'knot-morning-after'
  | 'knot-past-pain'
  | 'knot-wife-image'
  | 'knot-body-reflex'
  | 'knot-inherited-value'
  | 'knot-spectatoring';

export interface KnotShiftChoice {
  id: string;
  label: string;
  unlockInsight: string;
  /** Personalization tags read directly by the multi-signal engine */
  targetDrills: readonly string[];
  signalTag: string;
}

export interface DeconstructKnotCard {
  id: KnotId;
  order: number;
  title: string;
  kicker: string;
  oldScript: string;
  hiddenFeeling: string;
  psychologicalTrap: string;
  liberationTruth: string;
  restrainedVsLiberated: {
    restrained: string;
    liberated: string;
  };
  boldShift: string;
  microActionNow: string;
  shiftChoices: readonly KnotShiftChoice[];
  ownershipLine: string;
}

export type FantasySceneId =
  | 'scene-candle-tease'
  | 'scene-secret-prep'
  | 'scene-guiding-hand'
  | 'scene-raw-confession'
  | 'scene-dual-fire'
  | 'scene-on-top-command'
  | 'scene-dual-switch'
  | 'scene-unmasked-night'
  | 'scene-delayed-date'
  | 'scene-break-spectator';

export interface FantasyBranchOption {
  id: string;
  label: string;
  intentTag: 'tease' | 'lead' | 'surrender';
  continuation: string;
  whisper: string;
  recommendedDrills: readonly string[];
}

export interface AnalFantasyScene {
  id: FantasySceneId;
  order: number;
  focusKind: 'solo' | 'lead' | 'surrender';
  title: string;
  moodLabel: string;
  hook: string;
  layers: {
    gaze: string;
    scene: string;
    command: string;
  };
  rawLayers: {
    gaze: string;
    scene: string;
    command: string;
  };
  branchPrompt: string;
  branches: readonly [FantasyBranchOption, FantasyBranchOption, FantasyBranchOption];
  hotWhisper: string;
}

export interface CustomFantasySelection {
  setting: string;
  mood: string;
  role: string;
  spark: string;
}

export type VoiceSituationId =
  | 'self-mirror'
  | 'daytime-spark'
  | 'pre-bedroom'
  | 'surface-play'
  | 'crossing-peak'
  | 'morning-lock';

export interface VoiceSituationMeta {
  id: VoiceSituationId;
  order: number;
  title: string;
  subtitle: string;
}

export interface VoicePhraseItem {
  id: string;
  situationId: VoiceSituationId;
  situationLabel: string;
  moment: string;
  phrase: string;
  whyItWorks: string;
}

export interface VoiceRoleplayScenario {
  id: string;
  husbandPrompt: string;
  momentLabel: string;
  timidTrap: string;
  boldResponses: readonly {
    id: string;
    tone: string;
    line: string;
    impact: string;
  }[];
}

export interface VoiceMessageSelection {
  timing: 'workday' | 'evening' | 'bedside';
  heat: 'tease' | 'direct' | 'wild';
  focus: 'curves' | 'confession' | 'command';
}

export type AnalWingId = 'W1' | 'W2' | 'W3' | 'W4';

export interface AnalWingMeta {
  id: AnalWingId;
  order: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
}

export interface AnalDrill {
  id: string;
  wingId: AnalWingId;
  order: number;
  title: string;
  heatTag: string;
  transformationShift: string;
  whyItTransforms: string;
  antiRetreatTip: string;
  rehearsalPrompt: string;
  rehearsalOptions: readonly {
    id: string;
    label: string;
    coachingLine: string;
  }[];
  tonightAction: string;
  coupleMove: string;
  accompanyingWhisper: string;
}

export interface LiberationNight {
  nightNumber: number;
  weekNumber: 1 | 2;
  phaseTitle: string;
  title: string;
  heatLevel: 'شرارة أولى' | 'جرأة متصاعدة' | 'اشتعال صريح' | 'ذروة التحرر';
  brokenChain: string;
  daytimeSpark: string;
  bedroomMoves: readonly [string, string, string];
  burningWhisper: string;
}

export type AnalArsenalCategoryId =
  | 'daytime-sparks'
  | 'dirty-whispers'
  | 'rear-allure'
  | 'bold-initiations'
  | 'erotic-dares'
  | 'morning-lock';

export interface AnalArsenalCategory {
  id: AnalArsenalCategoryId;
  title: string;
  subtitle: string;
}

export interface AnalArsenalItem {
  id: string;
  category: AnalArsenalCategoryId;
  title: string;
  intensity: 'إغواء ماكر' | 'جرأة مشتعلة' | 'صراحة حسّية جامحة';
  content: string;
  executionTip: string;
}

export type NightHeatChoice = 'seductive-tease' | 'unapologetic-bold' | 'wild-unleashed';
export type NightRoleChoice = 'bold-initiator' | 'teasing-queen' | 'fierce-surrender';
export type NightFocusChoice = 'curves-worship' | 'verbal-confession' | 'full-anal-exploration';

export interface NightBuilderSelection {
  heat: NightHeatChoice;
  role: NightRoleChoice;
  focus: NightFocusChoice;
}

export interface AnalNightBlueprint {
  headline: string;
  subtitle: string;
  ignitionContext: string;
  daytimeHook: string;
  stagePrep: string;
  openingRitual: string;
  escalationSteps: readonly [string, string, string];
  powerWhisper: string;
  morningAnchor: string;
}

export interface AnalDareItem {
  id: string;
  title: string;
  challenge: string;
  whisper: string;
}

export interface BodyPleasurePillar {
  id: string;
  order: number;
  kicker: string;
  title: string;
  hookQuote: string;
  extendedEssay: readonly [string, string, string];
  whyTensionLocks: string;
  howRelaxationOpens: string;
  pleasureBridge: string;
  tonightApplication: string;
}

export interface BodyMythRealityPair {
  id: string;
  order: number;
  mythTitle: string;
  oldMyth: string;
  motivatingReality: string;
  deepTakeaway: string;
}

export type TensionLockId =
  | 'lock-nerves-fear'
  | 'lock-ring-tight'
  | 'lock-dry-rush';

export interface TensionLockMapItem {
  id: TensionLockId;
  label: string;
  whereItShows: string;
  bodyMechanism: string;
  openingKey: string;
  instantShiftLine: string;
}

export interface RelaxationPrepStep {
  id: string;
  order: number;
  phaseLabel: string;
  title: string;
  detailedGuide: string;
  sensationShift: string;
}

export interface LiberationCharterVow {
  id: string;
  title: string;
  statement: string;
}

export interface RearHotspotZone {
  id: string;
  order: number;
  label: string;
  subtitle: string;
  nerveSecret: string;
  howToTouch: string;
  prepTip: string;
  copyWhisper: string;
}

export interface PulseCheckInEntry {
  id: string;
  feeling: 'warm-curious' | 'ignited-bold' | 'tense-slow' | 'melted-deep';
  nextDesire: 'more-voice' | 'surface-linger' | 'lead-pace' | 'surrender-slow';
  createdAt: number;
}

export type ScienceSubTab = 'pillars' | 'zones' | 'locks' | 'myths' | 'prep';
export type FantasyHeatMode = 'warm' | 'raw';
export type SceneLayerTab = 'gaze' | 'scene' | 'command';
export type ArsenalFilterId = 'all' | 'favorites' | AnalArsenalCategoryId;
export type VoiceSituationFilter = 'all' | VoiceSituationId;

export interface ForbiddenDoorState {
  schemaVersion: 6;
  activeStage: LiberationStageId;
  candlelightMode: boolean;
  ignitionMode: IgnitionMode;
  moodPulse: ArousalMoodPulse;
  deconstructIndex?: number;
  pleasureSubTab?: ScienceSubTab;
  pleasurePillarIndex?: number;
  pleasureZoneIndex?: number;
  fantasySceneId?: FantasySceneId;
  fantasyHeatMode?: FantasyHeatMode;
  fantasyLayerTab?: SceneLayerTab;
  fantasyBranchChoices: Record<string, string>;
  savedCustomFantasies: string[];
  voiceSituationFilter?: VoiceSituationFilter;
  arenaSubTab?: ArenaSubTabId;
  arenaWingId?: AnalWingId;
  arsenalCategoryFilter?: ArsenalFilterId;
  activeDareIndex?: number;
  favoriteDareIds: string[];
  acceptedDareIds: string[];
  knotSelections: Partial<Record<KnotId, string>>;
  flippedKnotIds: KnotId[];
  readPillarIds: string[];
  exploredHotspotIds: string[];
  selectedTensionLocks: TensionLockId[];
  completedPrepStepIds: string[];
  favoriteFantasyIds: FantasySceneId[];
  customFantasy: CustomFantasySelection;
  practicedPhraseIds: string[];
  voiceRoleplayChoices: Record<string, string>;
  voiceMessageSelection: VoiceMessageSelection;
  drillRehearsalChoices: Record<string, string>;
  completedDrillIds: string[];
  drillNotes: Record<string, string>;
  completedNightNumbers: number[];
  favoriteArsenalIds: string[];
  nightBuilder: NightBuilderSelection;
  charterVowIds: string[];
  charterCustomLine: string;
  charterSealed: boolean;
  pulseCheckIns: PulseCheckInEntry[];
  updatedAt: number;
}

export interface TransformationCompassAxis {
  id: 'body' | 'voice' | 'imagination' | 'initiation' | 'integration';
  label: string;
  levelLabel: 'بداية الفضول' | 'استجابة حيّة' | 'ثقة متصاعدة' | 'ملكية كاملة';
  score: number;
}

export interface LiberationProgressSummary {
  deconstructDone: number;
  deconstructTotal: number;
  scienceExplored: number;
  fantasyExplored: number;
  fantasyBranchesChosen: number;
  voicePracticed: number;
  drillsDone: number;
  drillsTotal: number;
  nightsDone: number;
  nightsTotal: number;
  charterSealed: boolean;
  overallPercent: number;
  currentPhaseLabel: string;
  compass: readonly TransformationCompassAxis[];
}

export interface PersonalizedLiberationPlan {
  hasCustomSignals: boolean;
  matchedSignalsCount: number;
  diagnosisHeadline: string;
  primaryMentalShift: string;
  primaryBodyKey: string;
  fantasyIgnitionLine: string;
  voiceChallengeLine: string;
  recommendedDrillIds: readonly string[];
  recommendedWingId: AnalWingId;
  tonightCommand: string;
  fiveStageBridge: {
    daytimeSpark: string;
    roomMood: string;
    openingMove: string;
    peakProtection: string;
    morningAnchor: string;
  };
}
