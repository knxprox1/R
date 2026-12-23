export type JourneyViewId = 'today' | 'stations' | 'studio' | 'vault';

export type MoodId = 'calm' | 'tired' | 'hesitant' | 'curious' | 'connected';

export type StageId =
  | 'safety'
  | 'shame-release'
  | 'presence-touch'
  | 'voice-imagination'
  | 'renewal-care';

export type PromptCategoryId = 'daytime' | 'opening' | 'closeness' | 'afterglow';

export type PauseSignal = 'green' | 'amber' | 'red';

export type BreathPatternId = 'gentle-4-6' | 'ma-pause' | 'six-second';

export interface MoodCheckinOption {
  id: MoodId;
  label: string;
  subtitle: string;
  recommendedStage: StageId;
  guidanceLine: string;
  suggestedBreath: BreathPatternId;
}

export interface CrossCulturalConcept {
  origin: string;
  term: string;
  meaning: string;
}

export interface TransformationStage {
  id: StageId;
  order: number;
  title: string;
  shortTitle: string;
  tagline: string;
  frameworkRef: string;
  culturalNote: CrossCulturalConcept;
  imageKey: JourneyImageKey;
  reflectionPrompt: string;
}

export interface GuidedRitual {
  id: string;
  stageId: StageId;
  moods: readonly MoodId[];
  title: string;
  durationMinutes: number;
  frameworkSource: string;
  whyItMatters: string;
  steps: readonly string[];
  closingPhrase: string;
  softCue: string;
}

export interface DualControlItem {
  id: string;
  kind: 'brake' | 'accelerator';
  label: string;
  insight: string;
  gentleShift: string;
}

export interface ScenarioChoice {
  id: string;
  label: string;
  outcomeTitle: string;
  outcomeBody: string;
  whisperToSay: string;
  ticketPace: string;
  ticketMood: string;
}

export interface BranchingScenario {
  id: string;
  stageId: StageId;
  title: string;
  setting: string;
  prompt: string;
  choices: readonly ScenarioChoice[];
}

export interface ExpressivePrompt {
  id: string;
  category: PromptCategoryId;
  text: string;
  toneNote: string;
}

export interface NightTicket {
  id: string;
  createdAt: number;
  mood: string;
  pace: string;
  setting: string;
  opener: string;
  note: string;
}

export interface RitualReflection {
  ritualId: string;
  text: string;
  updatedAt: number;
}

export interface BreathPattern {
  id: BreathPatternId;
  label: string;
  description: string;
  inhaleSec: number;
  holdSec: number;
  exhaleSec: number;
  pauseSec: number;
}

export type JourneyImageKey =
  | 'pearlMask'
  | 'floralJournal'
  | 'loveWhispers'
  | 'silkCovenant'
  | 'linenDawn'
  | 'roseGoldLace'
  | 'champagneVeil'
  | 'velvetCandle'
  | 'jasmineTea'
  | 'goldenWindow';

export interface CuratedDossierSection {
  id: string;
  lensLabel: string;
  title: string;
  body: string;
  cue: string;
}

export interface CuratedDossier {
  id: string;
  sourceLabel: string;
  title: string;
  summary: string;
  readingMinutes: number;
  stageId: StageId;
  sections: readonly CuratedDossierSection[];
  whisperGentle: string;
  whisperWarm: string;
  partnerGentle: string;
}

export interface CuratedDistinction {
  id: string;
  leftTerm: string;
  rightTerm: string;
  headline: string;
  commonMixup: string;
  clarity: string;
  liberatedThought: string;
  phraseToSay: string;
  partnerReassurance: string;
}

export type JourneyRole = 'wife' | 'husband';

export type StorageLoadStatus = 'empty' | 'ok' | 'corrupt' | 'locked';

export interface StorageLoadResult {
  state: RoseJourneyState;
  status: StorageLoadStatus;
}

export interface RoseJourneyState {
  version: 1;
  selectedMood: MoodId;
  activeStageId: StageId;
  candlelightMode: boolean;
  soundCueEnabled: boolean;
  pauseSignal: PauseSignal;
  safeword: string;
  completedRitualIds: string[];
  bookmarkedRitualIds: string[];
  savedPromptIds: string[];
  activeBrakeIds: string[];
  activeAcceleratorIds: string[];
  chosenScenarioChoices: Record<string, string>;
  completedBreathSessions: number;
  completedAfterglowSessions: number;
  nightTickets: NightTicket[];
  reflections: RitualReflection[];
  streakCount: number;
  lastActiveDay: string | null;
  activeDays: string[];
}
