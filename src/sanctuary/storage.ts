import type { SanctuaryState } from './types';

const STORAGE_KEY = 'sanctuary_next_state_v1';

export function createInitialSanctuaryState(): SanctuaryState {
  return {
    dimMode: false,
    favoriteItems: [],
    burnedShackleIds: [],
    releasedBrakeIds: [],
    blueprintAnswers: {},
    alterEgo: {
      name: '',
      scentCue: 'عنبر ومسك دافئ',
      textureCue: 'حرير داكن على بشرتكِ',
      voiceRule: 'زفير مسموع بلا كبح وجملة صريحة واحدة',
      transitionRitual: 'دش دافئ ثم إطفاء الضوء الأبيض وإشعال شمعة',
    },
    mirrorWorkDoneCount: 0,
    acceptedPermissions: [],
    completedDareIds: [],
    completedIgnitionPhases: [],
    completedRewireDays: [],
    wordZones: {},
    unlockedVoiceSteps: [],
    copiedWhisperCount: 0,
    swipeWife: {},
    savedSceneTickets: [],
    openedConfessionIds: [],
    bodyZoneVotes: {},
    bodyTouchStyle: 'warm_oil',
    completedPartRungs: [],
    completedSensateStages: [],
    completedRitualIds: [],
    covenantRole: 'أمان كامل، بطء لذيذ، وجرأة باختياركِ',
    covenantClauseIds: [],
    safeword: 'حرير',
    silentSignal: 'ثلاث نقرات متتالية على الفخذ أو إسقاط الوشاح',
    covenantSealedAt: null,
    aftercareDoneIds: [],
    lastSubDropCheck: null,
    habitLoop: {
      newCue: 'رسالة نهارية مشفّرة الساعة ٢ ظهراً',
      newRoutine: 'عشر دقائق بالزيت الدافئ والضوء العنبري بلا توقّع',
      rewardAnchor: 'عناق ١٠ دقائق وكوب ماء دافئ ومديح دافئ لكِ',
    },
    reflectionAnswers: {},
    readDossierIds: [],
    readIssueIds: [],
  };
}

export function loadSanctuaryState(): SanctuaryState {
  const base = createInitialSanctuaryState();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<SanctuaryState>;
    return {
      ...base,
      ...parsed,
      alterEgo: { ...base.alterEgo, ...(parsed.alterEgo ?? {}) },
      habitLoop: { ...base.habitLoop, ...(parsed.habitLoop ?? {}) },
      favoriteItems: Array.isArray(parsed.favoriteItems) ? parsed.favoriteItems : [],
      burnedShackleIds: Array.isArray(parsed.burnedShackleIds) ? parsed.burnedShackleIds : [],
      releasedBrakeIds: Array.isArray(parsed.releasedBrakeIds) ? parsed.releasedBrakeIds : [],
      acceptedPermissions: Array.isArray(parsed.acceptedPermissions) ? parsed.acceptedPermissions : [],
      completedDareIds: Array.isArray(parsed.completedDareIds) ? parsed.completedDareIds : [],
      completedIgnitionPhases: Array.isArray(parsed.completedIgnitionPhases)
        ? parsed.completedIgnitionPhases
        : [],
      completedRewireDays: Array.isArray(parsed.completedRewireDays)
        ? parsed.completedRewireDays
        : [],
      unlockedVoiceSteps: Array.isArray(parsed.unlockedVoiceSteps) ? parsed.unlockedVoiceSteps : [],
      savedSceneTickets: Array.isArray(parsed.savedSceneTickets) ? parsed.savedSceneTickets : [],
      openedConfessionIds: Array.isArray(parsed.openedConfessionIds)
        ? parsed.openedConfessionIds
        : [],
      completedPartRungs: Array.isArray(parsed.completedPartRungs) ? parsed.completedPartRungs : [],
      completedSensateStages: Array.isArray(parsed.completedSensateStages)
        ? parsed.completedSensateStages
        : [],
      completedRitualIds: Array.isArray(parsed.completedRitualIds) ? parsed.completedRitualIds : [],
      covenantClauseIds: Array.isArray(parsed.covenantClauseIds) ? parsed.covenantClauseIds : [],
      aftercareDoneIds: Array.isArray(parsed.aftercareDoneIds) ? parsed.aftercareDoneIds : [],
      readDossierIds: Array.isArray(parsed.readDossierIds) ? parsed.readDossierIds : [],
      readIssueIds: Array.isArray(parsed.readIssueIds) ? parsed.readIssueIds : [],
      blueprintAnswers: parsed.blueprintAnswers ?? {},
      bodyZoneVotes: parsed.bodyZoneVotes ?? {},
      wordZones: parsed.wordZones ?? {},
      swipeWife: parsed.swipeWife ?? {},
      reflectionAnswers: parsed.reflectionAnswers ?? {},
    };
  } catch {
    return base;
  }
}

export function saveSanctuaryState(state: SanctuaryState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
