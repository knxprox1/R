export type SanctuaryPillarId = 'home' | 'liberation' | 'fantasy' | 'body' | 'library';

export type LiberationTabId = 'shackles' | 'ignition' | 'manifesto' | 'identity' | 'plan';
export type FantasyTabId = 'verbal' | 'whispers' | 'theater' | 'stories' | 'compass';
export type BodyTabId = 'rear' | 'training' | 'aftercare' | 'map' | 'reference';

export interface SanctuaryRoute {
  pillar: SanctuaryPillarId;
  subTab?: string;
}

export type FavoriteKind = 'whisper' | 'verbal' | 'phase' | 'dare' | 'dossier' | 'issue';

export interface FavoriteItem {
  id: string;
  kind: FavoriteKind;
  title: string;
  text: string;
  savedAt: number;
}

export type TrafficLightState = 'green' | 'yellow' | 'red';
export type SanctuaryIntensity = 'warm' | 'bold' | 'unmasked';
export type BlueprintId = 'sensual' | 'sexual' | 'energetic' | 'kinky' | 'shapeshifter';
export type SwipeVote = 'ignite' | 'curious' | 'slow' | 'pass';
export type WordZone = 'green' | 'yellow' | 'red';

export interface AlterEgoProfile {
  name: string;
  scentCue: string;
  textureCue: string;
  voiceRule: string;
  transitionRitual: string;
}

export interface HabitLoopPlan {
  newCue: string;
  newRoutine: string;
  rewardAnchor: string;
}

export interface SanctuaryState {
  dimMode: boolean;
  /* Favorites */
  favoriteItems: FavoriteItem[];
  /* Pillar 1: Liberation & Ignition */
  burnedShackleIds: string[];
  releasedBrakeIds: string[];
  blueprintAnswers: Record<string, BlueprintId>;
  alterEgo: AlterEgoProfile;
  mirrorWorkDoneCount: number;
  acceptedPermissions: string[];
  completedDareIds: string[];
  completedIgnitionPhases: number[];
  completedRewireDays: number[];
  /* Pillar 2: Voice & Fantasy */
  wordZones: Record<string, WordZone>;
  unlockedVoiceSteps: number[];
  copiedWhisperCount: number;
  swipeWife: Record<string, SwipeVote>;
  savedSceneTickets: string[];
  openedConfessionIds: string[];
  /* Pillar 3: Body, Training, Aftercare & Reference */
  bodyZoneVotes: Record<string, 'ignite' | 'slow' | 'pause'>;
  bodyTouchStyle: 'warm_oil' | 'ice_fire' | 'firm_hold';
  completedPartRungs: number[];
  completedSensateStages: number[];
  completedRitualIds: string[];
  covenantRole: string;
  covenantClauseIds: string[];
  safeword: string;
  silentSignal: string;
  covenantSealedAt: number | null;
  aftercareDoneIds: string[];
  lastSubDropCheck: {
    mood: 'glowing' | 'calm' | 'tired' | 'fragile';
    at: number;
  } | null;
  habitLoop: HabitLoopPlan;
  reflectionAnswers: Record<string, string>;
  /* Pillar 4: Library */
  readDossierIds: string[];
  readIssueIds: string[];
}
