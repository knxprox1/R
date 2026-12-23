/**
 * الباب المغلق — v6 Multi-Signal Transformation, Migration & Compass Engine
 * Reads 100% of user signals:
 *  - Ignition Mode (solo / tonight-couple / deepen)
 *  - ALL 12 knots + ALL 36 granular shiftChoices
 *  - Tension locks, read pillars, explored zones, prep steps
 *  - ALL favorite fantasies + ALL 30 branching choices + custom fantasy role fix
 *  - Practiced voice phrases + ALL 8 marital roleplays + ignition message studio
 *  - Saved arsenal items + completed drills + 14 nights + Quick Pulse Check-Ins
 */

import { ANAL_DECONSTRUCT_CARDS } from './stage1Data.ts';
import { ANAL_FANTASY_SCENES } from './stage2Data.ts';
import type {
  AnalArsenalCategoryId,
  AnalWingId,
  ArenaSubTabId,
  ArousalMoodPulse,
  ArsenalFilterId,
  FantasyHeatMode,
  FantasySceneId,
  ForbiddenDoorState,
  IgnitionMode,
  KnotId,
  LiberationProgressSummary,
  LiberationStageId,
  NightBuilderSelection,
  PersonalizedLiberationPlan,
  PulseCheckInEntry,
  SceneLayerTab,
  ScienceSubTab,
  TensionLockId,
  TransformationCompassAxis,
  VoiceMessageSelection,
  VoiceSituationFilter,
} from './types.ts';

const VALID_STAGES = new Set<LiberationStageId>([
  'welcome',
  'deconstruct',
  'pleasure-science',
  'fantasy',
  'voice',
  'arena',
]);

const VALID_IGNITION_MODES = new Set<IgnitionMode>(['solo', 'tonight-couple', 'deepen']);
const VALID_MOOD_PULSES = new Set<ArousalMoodPulse>(['curiosity', 'ignition', 'peak', 'melt']);
const VALID_SCIENCE_TABS = new Set<ScienceSubTab>(['pillars', 'zones', 'locks', 'myths', 'prep']);
const VALID_ARENA_TABS = new Set<ArenaSubTabId>(['drills', 'nights', 'arsenal', 'builder', 'wheel', 'charter']);
const VALID_WINGS = new Set<AnalWingId>(['W1', 'W2', 'W3', 'W4']);
const VALID_FANTASY_HEATS = new Set<FantasyHeatMode>(['warm', 'raw']);
const VALID_SCENE_LAYERS = new Set<SceneLayerTab>(['gaze', 'scene', 'command']);
const VALID_VOICE_SITUATIONS = new Set<VoiceSituationFilter>([
  'all',
  'self-mirror',
  'daytime-spark',
  'pre-bedroom',
  'surface-play',
  'crossing-peak',
  'morning-lock',
]);
const VALID_ARSENAL_FILTERS = new Set<ArsenalFilterId>([
  'all',
  'favorites',
  'daytime-sparks',
  'dirty-whispers',
  'rear-allure',
  'bold-initiations',
  'erotic-dares',
  'morning-lock',
]);
const VALID_TENSION_LOCKS = new Set<TensionLockId>([
  'lock-nerves-fear',
  'lock-ring-tight',
  'lock-dry-rush',
]);

export const DEFAULT_CUSTOM_FANTASY = {
  setting: 'نور عنبري دافئ أمام المرآة بعد إقفال الباب',
  mood: 'فضول هادئ يتصاعد إلى دفء عميق',
  role: 'أتدرّج باللمس وحدي ببطء حتى يهدأ جسمي',
  spark: 'كلام زوجي الصريح يصف إعجابه في اللحظة',
} as const;

export const DEFAULT_VOICE_MESSAGE_SELECTION: VoiceMessageSelection = {
  timing: 'workday',
  heat: 'direct',
  focus: 'curves',
};

export const DEFAULT_NIGHT_BUILDER: NightBuilderSelection = {
  heat: 'unapologetic-bold',
  role: 'bold-initiator',
  focus: 'full-anal-exploration',
};

export function createInitialForbiddenDoorState(now: number = Date.now()): ForbiddenDoorState {
  return {
    schemaVersion: 6,
    activeStage: 'welcome',
    candlelightMode: true,
    ignitionMode: 'tonight-couple',
    moodPulse: 'curiosity',
    deconstructIndex: 0,
    pleasureSubTab: 'pillars',
    pleasurePillarIndex: 0,
    pleasureZoneIndex: 0,
    fantasySceneId: 'scene-candle-tease',
    fantasyHeatMode: 'raw',
    fantasyLayerTab: 'scene',
    fantasyBranchChoices: {},
    savedCustomFantasies: [],
    voiceSituationFilter: 'self-mirror',
    arenaSubTab: 'drills',
    arenaWingId: 'W1',
    arsenalCategoryFilter: 'all',
    activeDareIndex: 0,
    favoriteDareIds: [],
    acceptedDareIds: [],
    knotSelections: {},
    flippedKnotIds: [],
    readPillarIds: [],
    exploredHotspotIds: [],
    selectedTensionLocks: [],
    completedPrepStepIds: [],
    favoriteFantasyIds: [],
    customFantasy: { ...DEFAULT_CUSTOM_FANTASY },
    practicedPhraseIds: [],
    voiceRoleplayChoices: {},
    voiceMessageSelection: { ...DEFAULT_VOICE_MESSAGE_SELECTION },
    drillRehearsalChoices: {},
    completedDrillIds: [],
    drillNotes: {},
    completedNightNumbers: [],
    favoriteArsenalIds: [],
    nightBuilder: { ...DEFAULT_NIGHT_BUILDER },
    charterVowIds: [],
    charterCustomLine: '',
    charterSealed: false,
    pulseCheckIns: [],
    updatedAt: now,
  };
}

export function normalizeForbiddenDoorState(raw: unknown): ForbiddenDoorState {
  const base = createInitialForbiddenDoorState();
  if (!raw || typeof raw !== 'object') return base;

  const obj = raw as Record<string, unknown>;
  const activeStage =
    typeof obj.activeStage === 'string' && VALID_STAGES.has(obj.activeStage as LiberationStageId)
      ? (obj.activeStage as LiberationStageId)
      : 'welcome';

  const ignitionMode =
    typeof obj.ignitionMode === 'string' && VALID_IGNITION_MODES.has(obj.ignitionMode as IgnitionMode)
      ? (obj.ignitionMode as IgnitionMode)
      : 'tonight-couple';

  const moodPulse =
    typeof obj.moodPulse === 'string' && VALID_MOOD_PULSES.has(obj.moodPulse as ArousalMoodPulse)
      ? (obj.moodPulse as ArousalMoodPulse)
      : 'curiosity';

  const deconstructIndex =
    typeof obj.deconstructIndex === 'number' && obj.deconstructIndex >= 0 && obj.deconstructIndex <= 11
      ? Math.floor(obj.deconstructIndex)
      : 0;

  const pleasureSubTab =
    typeof obj.pleasureSubTab === 'string' && VALID_SCIENCE_TABS.has(obj.pleasureSubTab as ScienceSubTab)
      ? (obj.pleasureSubTab as ScienceSubTab)
      : 'pillars';

  const pleasurePillarIndex =
    typeof obj.pleasurePillarIndex === 'number' &&
    obj.pleasurePillarIndex >= 0 &&
    obj.pleasurePillarIndex <= 5
      ? Math.floor(obj.pleasurePillarIndex)
      : 0;

  const pleasureZoneIndex =
    typeof obj.pleasureZoneIndex === 'number' &&
    obj.pleasureZoneIndex >= 0 &&
    obj.pleasureZoneIndex <= 4
      ? Math.floor(obj.pleasureZoneIndex)
      : 0;

  const fantasySceneId =
    typeof obj.fantasySceneId === 'string' ? (obj.fantasySceneId as FantasySceneId) : 'scene-candle-tease';

  const fantasyHeatMode =
    typeof obj.fantasyHeatMode === 'string' && VALID_FANTASY_HEATS.has(obj.fantasyHeatMode as FantasyHeatMode)
      ? (obj.fantasyHeatMode as FantasyHeatMode)
      : 'raw';

  const fantasyLayerTab =
    typeof obj.fantasyLayerTab === 'string' && VALID_SCENE_LAYERS.has(obj.fantasyLayerTab as SceneLayerTab)
      ? (obj.fantasyLayerTab as SceneLayerTab)
      : 'scene';

  const voiceSituationFilter =
    typeof obj.voiceSituationFilter === 'string' &&
    VALID_VOICE_SITUATIONS.has(obj.voiceSituationFilter as VoiceSituationFilter)
      ? (obj.voiceSituationFilter as VoiceSituationFilter)
      : 'self-mirror';

  const arenaSubTab =
    typeof obj.arenaSubTab === 'string' && VALID_ARENA_TABS.has(obj.arenaSubTab as ArenaSubTabId)
      ? (obj.arenaSubTab as ArenaSubTabId)
      : 'drills';

  const arenaWingId =
    typeof obj.arenaWingId === 'string' && VALID_WINGS.has(obj.arenaWingId as AnalWingId)
      ? (obj.arenaWingId as AnalWingId)
      : 'W1';

  const arsenalCategoryFilter =
    typeof obj.arsenalCategoryFilter === 'string' &&
    VALID_ARSENAL_FILTERS.has(obj.arsenalCategoryFilter as AnalArsenalCategoryId | 'all' | 'favorites')
      ? (obj.arsenalCategoryFilter as ArsenalFilterId)
      : 'all';

  const activeDareIndex =
    typeof obj.activeDareIndex === 'number' && obj.activeDareIndex >= 0 && obj.activeDareIndex <= 13
      ? Math.floor(obj.activeDareIndex)
      : 0;

  // Map legacy v5 lock IDs smoothly to v6 consolidated locks
  const rawLocks = Array.isArray(obj.selectedTensionLocks) ? obj.selectedTensionLocks : [];
  const migratedLocks = new Set<TensionLockId>();
  for (const item of rawLocks) {
    if (typeof item !== 'string') continue;
    if (VALID_TENSION_LOCKS.has(item as TensionLockId)) {
      migratedLocks.add(item as TensionLockId);
    } else if (item === 'lock-angle-speed' || item === 'lock-mind-disconnect') {
      migratedLocks.add('lock-dry-rush');
    }
  }

  return {
    schemaVersion: 6,
    activeStage,
    candlelightMode: typeof obj.candlelightMode === 'boolean' ? obj.candlelightMode : true,
    ignitionMode,
    moodPulse,
    deconstructIndex,
    pleasureSubTab,
    pleasurePillarIndex,
    pleasureZoneIndex,
    fantasySceneId,
    fantasyHeatMode,
    fantasyLayerTab,
    fantasyBranchChoices:
      obj.fantasyBranchChoices && typeof obj.fantasyBranchChoices === 'object'
        ? (obj.fantasyBranchChoices as Record<string, string>)
        : {},
    savedCustomFantasies: Array.isArray(obj.savedCustomFantasies)
      ? obj.savedCustomFantasies.filter((x): x is string => typeof x === 'string')
      : [],
    voiceSituationFilter,
    arenaSubTab,
    arenaWingId,
    arsenalCategoryFilter,
    activeDareIndex,
    favoriteDareIds: Array.isArray(obj.favoriteDareIds)
      ? obj.favoriteDareIds.filter((x): x is string => typeof x === 'string')
      : [],
    acceptedDareIds: Array.isArray(obj.acceptedDareIds)
      ? obj.acceptedDareIds.filter((x): x is string => typeof x === 'string')
      : [],
    knotSelections:
      obj.knotSelections && typeof obj.knotSelections === 'object'
        ? (obj.knotSelections as ForbiddenDoorState['knotSelections'])
        : {},
    flippedKnotIds: Array.isArray(obj.flippedKnotIds)
      ? (obj.flippedKnotIds as ForbiddenDoorState['flippedKnotIds'])
      : [],
    readPillarIds: Array.isArray(obj.readPillarIds)
      ? obj.readPillarIds.filter((x): x is string => typeof x === 'string')
      : [],
    exploredHotspotIds: Array.isArray(obj.exploredHotspotIds)
      ? obj.exploredHotspotIds.filter((x): x is string => typeof x === 'string')
      : [],
    selectedTensionLocks: Array.from(migratedLocks),
    completedPrepStepIds: Array.isArray(obj.completedPrepStepIds)
      ? obj.completedPrepStepIds.filter((x): x is string => typeof x === 'string')
      : [],
    favoriteFantasyIds: Array.isArray(obj.favoriteFantasyIds)
      ? (obj.favoriteFantasyIds as ForbiddenDoorState['favoriteFantasyIds'])
      : [],
    customFantasy:
      obj.customFantasy && typeof obj.customFantasy === 'object'
        ? {
            ...DEFAULT_CUSTOM_FANTASY,
            ...(obj.customFantasy as Partial<ForbiddenDoorState['customFantasy']>),
          }
        : { ...DEFAULT_CUSTOM_FANTASY },
    practicedPhraseIds: Array.isArray(obj.practicedPhraseIds)
      ? obj.practicedPhraseIds.filter((x): x is string => typeof x === 'string')
      : [],
    voiceRoleplayChoices:
      obj.voiceRoleplayChoices && typeof obj.voiceRoleplayChoices === 'object'
        ? (obj.voiceRoleplayChoices as Record<string, string>)
        : {},
    voiceMessageSelection:
      obj.voiceMessageSelection && typeof obj.voiceMessageSelection === 'object'
        ? {
            ...DEFAULT_VOICE_MESSAGE_SELECTION,
            ...(obj.voiceMessageSelection as Partial<VoiceMessageSelection>),
          }
        : { ...DEFAULT_VOICE_MESSAGE_SELECTION },
    drillRehearsalChoices:
      obj.drillRehearsalChoices && typeof obj.drillRehearsalChoices === 'object'
        ? (obj.drillRehearsalChoices as Record<string, string>)
        : {},
    completedDrillIds: Array.isArray(obj.completedDrillIds)
      ? obj.completedDrillIds.filter((x): x is string => typeof x === 'string')
      : [],
    drillNotes:
      obj.drillNotes && typeof obj.drillNotes === 'object'
        ? (obj.drillNotes as Record<string, string>)
        : {},
    completedNightNumbers: Array.isArray(obj.completedNightNumbers)
      ? obj.completedNightNumbers.filter((n): n is number => typeof n === 'number')
      : [],
    favoriteArsenalIds: Array.isArray(obj.favoriteArsenalIds)
      ? obj.favoriteArsenalIds.filter((x): x is string => typeof x === 'string')
      : [],
    nightBuilder:
      obj.nightBuilder && typeof obj.nightBuilder === 'object'
        ? {
            ...DEFAULT_NIGHT_BUILDER,
            ...(obj.nightBuilder as Partial<NightBuilderSelection>),
          }
        : { ...DEFAULT_NIGHT_BUILDER },
    charterVowIds: Array.isArray(obj.charterVowIds)
      ? obj.charterVowIds.filter((x): x is string => typeof x === 'string')
      : [],
    charterCustomLine: typeof obj.charterCustomLine === 'string' ? obj.charterCustomLine : '',
    charterSealed: typeof obj.charterSealed === 'boolean' ? obj.charterSealed : false,
    pulseCheckIns: Array.isArray(obj.pulseCheckIns)
      ? (obj.pulseCheckIns as PulseCheckInEntry[]).filter(
          (entry) => entry && typeof entry.id === 'string' && typeof entry.feeling === 'string'
        )
      : [],
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : base.updatedAt,
  };
}

export function hasAnyLiberationActivity(state: ForbiddenDoorState): boolean {
  return (
    state.activeStage !== 'welcome' ||
    Object.keys(state.knotSelections).length > 0 ||
    state.flippedKnotIds.length > 0 ||
    state.readPillarIds.length > 0 ||
    state.exploredHotspotIds.length > 0 ||
    state.selectedTensionLocks.length > 0 ||
    state.completedPrepStepIds.length > 0 ||
    state.favoriteFantasyIds.length > 0 ||
    Object.keys(state.fantasyBranchChoices).length > 0 ||
    state.savedCustomFantasies.length > 0 ||
    state.practicedPhraseIds.length > 0 ||
    Object.keys(state.voiceRoleplayChoices).length > 0 ||
    Object.keys(state.drillRehearsalChoices).length > 0 ||
    state.completedDrillIds.length > 0 ||
    Object.values(state.drillNotes).some((note) => note.trim().length > 0) ||
    state.completedNightNumbers.length > 0 ||
    state.favoriteArsenalIds.length > 0 ||
    state.favoriteDareIds.length > 0 ||
    state.acceptedDareIds.length > 0 ||
    state.charterVowIds.length > 0 ||
    state.charterCustomLine.trim().length > 0 ||
    state.charterSealed ||
    state.pulseCheckIns.length > 0 ||
    state.customFantasy.setting !== DEFAULT_CUSTOM_FANTASY.setting ||
    state.customFantasy.mood !== DEFAULT_CUSTOM_FANTASY.mood ||
    state.customFantasy.role !== DEFAULT_CUSTOM_FANTASY.role ||
    state.customFantasy.spark !== DEFAULT_CUSTOM_FANTASY.spark ||
    state.voiceMessageSelection.timing !== DEFAULT_VOICE_MESSAGE_SELECTION.timing ||
    state.voiceMessageSelection.heat !== DEFAULT_VOICE_MESSAGE_SELECTION.heat ||
    state.voiceMessageSelection.focus !== DEFAULT_VOICE_MESSAGE_SELECTION.focus
  );
}

function scoreToLevelLabel(score: number): TransformationCompassAxis['levelLabel'] {
  if (score >= 78) return 'ملكية كاملة';
  if (score >= 48) return 'ثقة متصاعدة';
  if (score >= 20) return 'استجابة حيّة';
  return 'بداية الفضول';
}

export function computeLiberationProgress(
  state: ForbiddenDoorState,
  totals: {
    knotsTotal: number;
    drillsTotal: number;
    nightsTotal: number;
  } = { knotsTotal: 12, drillsTotal: 16, nightsTotal: 14 }
): LiberationProgressSummary {
  const deconstructDone = state.flippedKnotIds.length;
  const scienceExplored =
    state.readPillarIds.length +
    state.exploredHotspotIds.length +
    state.completedPrepStepIds.length +
    state.selectedTensionLocks.length;
  const fantasyExplored = state.favoriteFantasyIds.length;
  const fantasyBranchesChosen = Object.keys(state.fantasyBranchChoices).length;
  const roleplaysDone = Object.keys(state.voiceRoleplayChoices).length;
  const voicePracticed = state.practicedPhraseIds.length;
  const drillsDone = state.completedDrillIds.length;
  const nightsDone = state.completedNightNumbers.length;

  const voiceUnits =
    Math.min(1, voicePracticed / 8) * 10 + Math.min(1, roleplaysDone / 4) * 6;
  const fantasyUnits =
    Math.min(1, fantasyExplored / 4) * 7 + Math.min(1, fantasyBranchesChosen / 5) * 7;

  const weightedUnits =
    Math.min(1, deconstructDone / Math.max(1, totals.knotsTotal)) * 18 +
    Math.min(1, scienceExplored / 14) * 14 +
    fantasyUnits +
    voiceUnits +
    Math.min(1, drillsDone / Math.max(1, totals.drillsTotal)) * 22 +
    Math.min(1, nightsDone / Math.max(1, totals.nightsTotal)) * 10 +
    (state.charterSealed ? 6 : Math.min(4, state.charterVowIds.length));

  const overallPercent = Math.min(100, Math.round(weightedUnits));

  // 5-axis Transformation Compass (human-readable progress dimensions)
  const bodyScore = Math.min(
    100,
    Math.round(
      (Math.min(1, state.readPillarIds.length / 4) * 0.25 +
        Math.min(1, state.exploredHotspotIds.length / 4) * 0.2 +
        Math.min(1, state.completedPrepStepIds.length / 5) * 0.25 +
        Math.min(1, state.selectedTensionLocks.length / 2) * 0.15 +
        Math.min(1, deconstructDone / 6) * 0.15) *
        100
    )
  );
  const voiceScore = Math.min(
    100,
    Math.round((Math.min(1, voicePracticed / 10) * 0.6 + Math.min(1, roleplaysDone / 4) * 0.4) * 100)
  );
  const imaginationScore = Math.min(
    100,
    Math.round(
      (Math.min(1, fantasyExplored / 4) * 0.35 +
        Math.min(1, fantasyBranchesChosen / 5) * 0.45 +
        Math.min(1, state.savedCustomFantasies.length / 2) * 0.2) *
        100
    )
  );
  const initiationScore = Math.min(
    100,
    Math.round(
      (Math.min(1, drillsDone / Math.max(1, totals.drillsTotal)) * 0.55 +
        Math.min(1, state.favoriteArsenalIds.length / 5) * 0.25 +
        Math.min(1, nightsDone / 7) * 0.2) *
        100
    )
  );
  const integrationScore = Math.min(
    100,
    Math.round(
      (Math.min(1, state.pulseCheckIns.length / 3) * 0.35 +
        Math.min(1, nightsDone / Math.max(1, totals.nightsTotal)) * 0.3 +
        (state.charterSealed ? 0.35 : Math.min(0.25, state.charterVowIds.length * 0.04))) *
        100
    )
  );

  const compass: TransformationCompassAxis[] = [
    { id: 'body', label: 'الألفة مع جسدي', levelLabel: scoreToLevelLabel(bodyScore), score: bodyScore },
    { id: 'voice', label: 'حرية صوتي', levelLabel: scoreToLevelLabel(voiceScore), score: voiceScore },
    { id: 'imagination', label: 'اتّقاد خيالي', levelLabel: scoreToLevelLabel(imaginationScore), score: imaginationScore },
    { id: 'initiation', label: 'جرأة المبادرة', levelLabel: scoreToLevelLabel(initiationScore), score: initiationScore },
    { id: 'integration', label: 'مرونة العودة والاحتواء', levelLabel: scoreToLevelLabel(integrationScore), score: integrationScore },
  ];

  let currentPhaseLabel = 'بداية الفضول وإسقاط الأقنعة';
  if (overallPercent >= 80) {
    currentPhaseLabel = 'ملكة الشغف المتحرّرة مع زوجها';
  } else if (overallPercent >= 50) {
    currentPhaseLabel = 'في قلب الجرأة والمبادرة الزوجية';
  } else if (overallPercent >= 25) {
    currentPhaseLabel = 'اشتعال الخيال وكسر صمت الحنجرة';
  }

  return {
    deconstructDone,
    deconstructTotal: totals.knotsTotal,
    scienceExplored,
    fantasyExplored,
    fantasyBranchesChosen,
    voicePracticed,
    drillsDone,
    drillsTotal: totals.drillsTotal,
    nightsDone,
    nightsTotal: totals.nightsTotal,
    charterSealed: state.charterSealed,
    overallPercent,
    currentPhaseLabel,
    compass,
  };
}

const KNOT_TO_MENTAL_SHIFT: Record<KnotId, { shift: string; drills: readonly string[] }> = {
  'knot-shame': {
    shift: 'نقل مؤخّرتكِ من الاختباء تحت الغطاء إلى الحضور الواثق في النور العنبري.',
    drills: ['AD1', 'AD3'],
  },
  'knot-disgust': {
    shift: 'إلغاء حكم العقل البارد ونقل الاختبار إلى لحظة الاستثارة الحقيقية مع بظركِ.',
    drills: ['AD2', 'AD5'],
  },
  'knot-one-sided': {
    shift: 'وضع بظركِ ولذّتكِ في قلب كل تجربة خلفية مع زوجكِ لا في خانة المجاملة.',
    drills: ['AD5', 'AD12'],
  },
  'knot-throat-lock': {
    shift: 'تحرير حنجرتكِ من التلميح الغامض إلى صراحة زوجية دافئة تشبهكِ.',
    drills: ['AD8', 'AD10'],
  },
  'knot-fear-start': {
    shift: 'انتزاع لحظة البداية بيدكِ أو برسالة نهارية تُشعل زوجكِ وتُسقط المفاجأة.',
    drills: ['AD7', 'AD10'],
  },
  'knot-control-surrender': {
    shift: 'التنقّل الحرّ بين القيادة من الأعلى وبين الاستسلام الواعي لإيقاع زوجكِ.',
    drills: ['AD11', 'AD13'],
  },
  'knot-morning-after': {
    shift: 'ردم الفجوة بين هدوء النهار وجرأة الليل برسالة صباحية دافئة بلا ندم.',
    drills: ['AD15', 'AD16'],
  },
  'knot-past-pain': {
    shift: 'محو ذاكرة المحاولة السابقة المستعجلة بجلسة سطح دافئ فقط بلا عبور مفاجئ.',
    drills: ['AD4', 'AD2'],
  },
  'knot-wife-image': {
    shift: 'تحطيم تناقض «الزوجة الوقورة»؛ شغفكِ الحرّ يضاعف انجذاب زوجكِ واحترامه.',
    drills: ['AD8', 'AD16'],
  },
  'knot-body-reflex': {
    shift: 'فهم إحساس الامتلاء العابر والزفير المريح لإسقاط رعب الكمال الجسدي.',
    drills: ['AD6', 'AD5'],
  },
  'knot-inherited-value': {
    shift: 'الفصل الواعي بين الخوف الموروث وبين رغبتكِ المختارة مع زوجكِ.',
    drills: ['AD1', 'AD11'],
  },
  'knot-spectatoring': {
    shift: 'إطفاء كاميرا المراقبة الذاتية والعودة باللمس والوصف الصوتي إلى جلدكِ.',
    drills: ['AD3', 'AD8'],
  },
};

const LOCK_TO_BODY_KEY: Record<TensionLockId, { key: string; drills: readonly string[] }> = {
  'lock-nerves-fear': {
    key: 'تفريغ الأدرينالين بمساج غمازتي الظهر وباطن الفخذين ثم البدء بمملكة السطح فقط.',
    drills: ['AD4', 'AD5'],
  },
  'lock-ring-tight': {
    key: 'تشغيل مؤقّت التنفّس (٤-٢-٦) لإرخاء الفكّين مع وقفة ثبات ساكنة عند أوّل ملامسة.',
    drills: ['AD6', 'AD11'],
  },
  'lock-dry-rush': {
    key: 'تدفئة المزلق النقي السخيّ (المائي مع الأدوات السيليكونية) وضبط الوسادة والزوايا.',
    drills: ['AD2', 'AD9'],
  },
};

const KNOT_PRIORITY: readonly KnotId[] = [
  'knot-past-pain',
  'knot-shame',
  'knot-disgust',
  'knot-wife-image',
  'knot-throat-lock',
  'knot-fear-start',
  'knot-one-sided',
  'knot-control-surrender',
  'knot-body-reflex',
  'knot-inherited-value',
  'knot-spectatoring',
  'knot-morning-after',
];

function wingForDrill(drillId: string): AnalWingId {
  const num = Number.parseInt(drillId.replace('AD', ''), 10);
  if (num <= 4) return 'W1';
  if (num <= 8) return 'W2';
  if (num <= 12) return 'W3';
  return 'W4';
}

export function buildPersonalizedLiberationPlan(state: ForbiddenDoorState): PersonalizedLiberationPlan {
  const allKnots = new Set<KnotId>([
    ...(Object.keys(state.knotSelections).filter((k) => Boolean(state.knotSelections[k as KnotId])) as KnotId[]),
    ...state.flippedKnotIds,
  ]);
  const orderedKnots = KNOT_PRIORITY.filter((k) => allKnots.has(k));

  // Read ALL 36 granular shiftChoices from knotSelections
  const matchedChoiceInsights: string[] = [];
  const scoreMap = new Map<string, number>();
  const addScore = (drillIds: readonly string[], weight: number) => {
    for (const id of drillIds) {
      scoreMap.set(id, (scoreMap.get(id) ?? 0) + weight);
    }
  };

  for (const card of ANAL_DECONSTRUCT_CARDS) {
    const selectedChoiceId = state.knotSelections[card.id];
    if (!selectedChoiceId) continue;
    const choice = card.shiftChoices.find((c) => c.id === selectedChoiceId);
    if (choice) {
      addScore(choice.targetDrills, 4);
      matchedChoiceInsights.push(choice.signalTag);
    }
  }

  for (const knotId of orderedKnots) {
    addScore(KNOT_TO_MENTAL_SHIFT[knotId].drills, 2);
  }

  const locks = state.selectedTensionLocks;
  const bodyEntries = locks.map((l) => LOCK_TO_BODY_KEY[l]).filter(Boolean);
  for (const b of bodyEntries) addScore(b.drills, 3);

  // Aggregate ALL favoriteFantasyIds AND ALL branching choices (not just [0]!)
  const favFantasies = state.favoriteFantasyIds;
  const branchEntries = Object.entries(state.fantasyBranchChoices);
  const fantasySignals: string[] = [];
  for (const scene of ANAL_FANTASY_SCENES) {
    const isFav = favFantasies.includes(scene.id);
    const chosenBranchId = state.fantasyBranchChoices[scene.id];
    const chosenBranch = chosenBranchId
      ? scene.branches.find((b) => b.id === chosenBranchId)
      : undefined;

    if (chosenBranch) {
      addScore(chosenBranch.recommendedDrills, isFav ? 4 : 3);
      fantasySignals.push(
        chosenBranch.intentTag === 'lead'
          ? 'ميلكِ للقيادة الواثقة'
          : chosenBranch.intentTag === 'surrender'
            ? 'ميلكِ للاستسلام الواعي'
            : 'ميلكِ للإغواء والترقّب'
      );
    } else if (isFav) {
      addScore(scene.branches[1].recommendedDrills, 2);
    }
  }

  // Fix initiator role matching bug in customFantasy!
  const customFantasyChanged =
    state.customFantasy.setting !== DEFAULT_CUSTOM_FANTASY.setting ||
    state.customFantasy.mood !== DEFAULT_CUSTOM_FANTASY.mood ||
    state.customFantasy.role !== DEFAULT_CUSTOM_FANTASY.role ||
    state.customFantasy.spark !== DEFAULT_CUSTOM_FANTASY.spark;

  if (customFantasyChanged) {
    const r = state.customFantasy.role;
    if (r.includes('أمسك يد') || r.includes('أوجّهها') || r.includes('الأعلى') || r.includes('أتحكم')) {
      addScore(['AD7', 'AD11'], 3);
    } else if (r.includes('أستسلم')) {
      addScore(['AD14', 'AD10'], 3);
    } else {
      addScore(['AD1', 'AD2'], 2);
    }
  }

  // Ignition mode bias
  if (state.ignitionMode === 'solo') {
    addScore(['AD1', 'AD2', 'AD4'], 2);
  } else if (state.ignitionMode === 'tonight-couple') {
    addScore(['AD7', 'AD8', 'AD10'], 2);
  } else {
    addScore(['AD11', 'AD12', 'AD13'], 2);
  }

  // Latest Quick Pulse Check-In adapts the next recommendation dynamically!
  const latestPulse = state.pulseCheckIns[state.pulseCheckIns.length - 1];
  if (latestPulse) {
    if (latestPulse.feeling === 'tense-slow') addScore(['AD6', 'AD4', 'AD9'], 5);
    if (latestPulse.feeling === 'ignited-bold') addScore(['AD11', 'AD12', 'AD13'], 4);
    if (latestPulse.nextDesire === 'more-voice') addScore(['AD8', 'AD16'], 4);
    if (latestPulse.nextDesire === 'surface-linger') addScore(['AD5', 'AD4'], 4);
    if (latestPulse.nextDesire === 'lead-pace') addScore(['AD7', 'AD11'], 4);
    if (latestPulse.nextDesire === 'surrender-slow') addScore(['AD14', 'AD10'], 4);
  }

  const practicedCount = state.practicedPhraseIds.length;
  const roleplayCount = Object.keys(state.voiceRoleplayChoices).length;
  const voiceMessageChanged =
    state.voiceMessageSelection.timing !== DEFAULT_VOICE_MESSAGE_SELECTION.timing ||
    state.voiceMessageSelection.heat !== DEFAULT_VOICE_MESSAGE_SELECTION.heat ||
    state.voiceMessageSelection.focus !== DEFAULT_VOICE_MESSAGE_SELECTION.focus;

  if (voiceMessageChanged || roleplayCount > 0 || practicedCount > 0) {
    if (state.voiceMessageSelection.focus === 'command' || state.voiceMessageSelection.heat === 'wild') {
      addScore(['AD8', 'AD11'], 2);
    } else {
      addScore(['AD8', 'AD16'], 2);
    }
  }
  if (state.favoriteArsenalIds.length > 0) {
    addScore(['AD7', 'AD16'], 2);
  }

  for (const fallbackId of ['AD1', 'AD5', 'AD7', 'AD8', 'AD11', 'AD16']) {
    if (scoreMap.size >= 3) break;
    if (!scoreMap.has(fallbackId)) scoreMap.set(fallbackId, 1);
  }

  const completed = new Set(state.completedDrillIds);
  const rankedDrills = Array.from(scoreMap.entries())
    .sort((a, b) => {
      const aDone = completed.has(a[0]) ? 1 : 0;
      const bDone = completed.has(b[0]) ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return b[1] - a[1];
    })
    .map(([id]) => id);

  const recommendedDrillIds = rankedDrills.slice(0, 3);
  const recommendedWingId = wingForDrill(recommendedDrillIds[0] ?? 'AD1');

  const matchedSignalsCount =
    orderedKnots.length +
    matchedChoiceInsights.length +
    locks.length +
    favFantasies.length +
    branchEntries.length +
    practicedCount +
    roleplayCount +
    state.pulseCheckIns.length +
    (customFantasyChanged ? 1 : 0) +
    (voiceMessageChanged ? 1 : 0) +
    (state.favoriteArsenalIds.length > 0 ? 1 : 0);

  const hasCustomSignals = matchedSignalsCount > 0;

  const mentalEntries = orderedKnots.map((k) => KNOT_TO_MENTAL_SHIFT[k]);
  const primaryMentalShift =
    matchedChoiceInsights.length > 0
      ? `بناءً على اختياراتكِ الدقيقة (${matchedChoiceInsights.slice(0, 3).join(' · ')}): ${mentalEntries[0]?.shift ?? 'ابدئي بألفة دافئة وبلا مجاملة.'}`
      : mentalEntries.length >= 2
        ? `${mentalEntries[0].shift} وبالتوازي: ${mentalEntries[1].shift}`
        : mentalEntries[0]?.shift ??
          'ابدئي بألفة هادئة أمام المرآة، ثم حرّري خيالكِ ولغتكِ الزوجية الصريحة على وتيرتكِ.';

  const primaryBodyKey =
    bodyEntries.length >= 2
      ? `${bodyEntries[0].key} وكذلك: ${bodyEntries[1].key}`
      : bodyEntries[0]?.key ??
        'أيقظي البظر بيد نظيفة، دفّئي المزلق النقي السخيّ، واستعملي مؤقّت التنفّس (٤-٢-٦) لإرخاء الحوض.';

  const uniqueFantasyTags = Array.from(new Set(fantasySignals));
  const fantasyIgnitionLine =
    uniqueFantasyTags.length > 0
      ? `تظهر قراراتكِ المتشعّبة (${uniqueFantasyTags.slice(0, 2).join(' · ')}) عبر ${favFantasies.length || branchEntries.length} مشاهد — اجعلي ليلتكِ تعكس هذا المزيج بالضبط.`
      : `مشهدكِ المركّب ينطلق من «${state.customFantasy.setting}» مع «${state.customFantasy.spark}».`;

  const voiceChallengeLine =
    practicedCount >= 8 || roleplayCount >= 4
      ? `صوتكِ تحرّر في ${practicedCount + roleplayCount} تدريبٍ وموقف — استعملي عباراتكِ الصريحة الطبيعية الليلة مع زوجكِ بلا تخفيف.`
      : practicedCount >= 1 || roleplayCount >= 1
        ? `كسرتِ حاجز الصمت جزئياً؛ ثبّتي الليلة همسة صريحة واحدة من ترسانة الصوت قبل الدخول للسرير.`
        : `حنجرتكِ تنتظر أوّل شرارة؛ افتحي بطاقة واحدة في ترسانة الصوت وانطقيها بصوتكِ الواضح.`;

  const diagnosisHeadline = hasCustomSignals
    ? `خريطتكِ الحيّة الآن: قرأنا ${matchedSignalsCount} إشارة دقيقة من اختياراتكِ`
    : 'خطة الانطلاق الموحّدة: من الألفة الفردية إلى الشغف الزوجي الكامل';

  const tonightCommand =
    state.ignitionMode === 'solo'
      ? 'الليلة مساحتكِ وحدكِ: أكملي الخطوة المرشّحة الأولى بالدفء والمزلق النقي دون أي استعجال.'
      : latestPulse?.feeling === 'tense-slow'
        ? 'نبضتكِ الأخيرة تقول «تمهّلي»؛ ابدئي بمؤقّت التنفّس والسطح المزلّق فقط لتحفظي دفء الشغف.'
        : 'ابدئي الآن بأوّل ٣ خطوات مرشّحة أدناه واربطيها برسالة نهارية وختام صباحي دافئ.';

  return {
    hasCustomSignals,
    matchedSignalsCount,
    diagnosisHeadline,
    primaryMentalShift,
    primaryBodyKey,
    fantasyIgnitionLine,
    voiceChallengeLine,
    recommendedDrillIds,
    recommendedWingId,
    tonightCommand,
    fiveStageBridge: {
      daytimeSpark:
        state.ignitionMode === 'solo'
          ? 'احجزي لنفسكِ نصف ساعة هدوء خاصة اليوم بعيداً عن الإشعارات.'
          : 'أرسلي رسالة قصيرة من قسم «شرارة وسط النهار» تحجز مزاج زوجكِ لساعات.',
      roomMood: 'إضاءة جانبية عنبرية، عطر مختلف عن النهار، ومقطوعة بطيئة تُبطئ النبض.',
      openingMove:
        bodyEntries[0]?.key ??
        'خمس دقائق زيت دافئ على غمازتي الظهر وباطن الفخذين ثم إشعال البظر بيد نظيفة.',
      peakProtection: 'ثبات تام على نفس السرعة والمكان عند اقتراب الذروة، مع إشارة المعصم الصامتة.',
      morningAnchor: 'رسالة أو ابتسامة صباحية دافئة توصل ليلكِ بنهاركِ وتمحو أي خجل عابر.',
    },
  };
}
