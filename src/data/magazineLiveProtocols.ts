export type BrakeKey =
  | 'pain'
  | 'beliefs'
  | 'social'
  | 'shame'
  | 'hygiene'
  | 'control';

export type BodyZoneKey =
  | 'jaw'
  | 'shoulders'
  | 'chest'
  | 'stomach'
  | 'lower_back'
  | 'pelvis';

export type WordReaction = 'attracts' | 'tense_exciting' | 'neutral' | 'repels';
export type InterestChoice = 'real' | 'fantasy' | 'none';
export type PastExperience = 'none' | 'brief' | 'uncomfortable' | 'partial_ok' | 'positive' | null;
export type ValueLine = 'external_ok' | 'all_guilt' | 'no_block' | 'first_time' | null;
export type ColdHotShift = 'much_bolder' | 'slightly_warmer' | 'same' | 'more_tense' | null;
export type PartnerTrust = 'instant_stop' | 'stops_upset' | 'pressures' | 'untested' | null;
export type PartnerTalkStyle = 'open' | 'hints' | 'silent' | 'he_asks' | 'i_am_curious' | null;
export type OpenerTone = 'calm' | 'warm' | 'direct';
export type VoiceBucket = 'mine' | 'others_dismissed';

export type ConsentDecision = 'train' | 'summary_only' | 'not_now' | null;
export type ImageryPace = 'balanced' | 'slow' | 'manual';
export type TrainStep = 1 | 2 | 3 | 4 | 5;

export type UndecidedReason = 'not_thought' | 'not_tried' | 'prefer_skip';
export type QuadStateKey = 'curiosity' | 'fantasy' | 'desire' | 'readiness';
export type BarrierSourceKey = 'past_experience' | 'social_women' | 'personal_value' | 'unknown';
export type BarrierReviewChoice = 'review_now' | 'later' | 'leave_as_is';
export type ChangeAttributionKey =
  | 'new_info'
  | 'belief_shifted'
  | 'self_clarity'
  | 'context_changed'
  | 'feelings_shifted'
  | 'no_change';

export interface BarrierFollowUpRecord {
  source: BarrierSourceKey | null;
  reviewChoice: BarrierReviewChoice | null;
  triggeredAtScore: number;
  reason: string;
}

export interface MythQuizCardDef {
  id: string;
  statement: string;
  isFact: boolean;
  explanation: string;
}

/** Reusable multi-topic protocol descriptor so future «ليالي الورد» modules share one engine */
export interface ProtocolTopicMeta {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  version: string;
  layers: readonly string[];
}

export const ACTIVE_PROTOCOL_TOPIC: ProtocolTopicMeta = {
  id: 'closed-door-v3',
  slug: 'back-path-map',
  title: 'الباب المغلق',
  subtitle: 'خريطتكِ الصريحة مع المسار الخلفي',
  version: '3.2',
  layers: ['التهيئة والخريطة الأولية', 'التجربة الحسية والتدريب', 'خريطة التطور عبر الزمن'],
};

export type QuestionStepId =
  | 'q_mirror'
  | 'q_touch_scene'
  | 'q_axis_ownership'
  | 'q_canvas_2d'
  | 'q_society'
  | 'q_women'
  | 'q_knowledge_check'
  | 'q_history'
  | 'q_history_branch'
  | 'q_swipe_words'
  | 'q_interests'
  | 'q_quad_states'
  | 'q_cold_hot'
  | 'q_trigger_note'
  | 'q_top3_rank'
  | 'q_top3_scores'
  | 'q_value_vs_guilt'
  | 'q_guilt_branch'
  | 'q_body_map'
  | 'q_partner_trust'
  | 'q_partner_talk';

export interface BrakeDefinition {
  key: BrakeKey;
  label: string;
  shortLabel: string;
  question: string;
  accentHex: string;
  mythClaim: string;
  factTitle: string;
  factBody: string;
  actionRule: string;
}

export interface InterestOptionDef {
  id: string;
  label: string;
  subLabel: string;
  tier: 1 | 2 | 3 | 4;
}

export interface SwipeWordDef {
  id: string;
  word: string;
  hint: string;
}

export interface BodyZoneDef {
  key: BodyZoneKey;
  label: string;
  shortLabel: string;
  cue: string;
  cx: number;
  cy: number;
  r: number;
}

export interface ImagerySceneDef {
  id: string;
  level: number;
  maxTierRequired: 0 | 1 | 2 | 3 | 4;
  title: string;
  badge: string;
  steps: readonly string[];
  exhaleCue: string;
  closingAnchor: string;
}

export interface ReflexScenarioDef {
  id: string;
  timerSec: number;
  situation: string;
  options: readonly {
    id: string;
    label: string;
    isOptimal: boolean;
    feedback: string;
  }[];
  spokenPhrase: string;
}

export interface VoicePhraseItem {
  id: string;
  source: string;
  text: string;
}

export interface ProtocolDraftState {
  protocolId: 'closed-door-v3';
  phase: 1 | 2 | 3 | 4 | 5 | 6;
  maxPhaseReached: 1 | 2 | 3 | 4 | 5 | 6;
  questionIdx: number;
  trainStep: TrainStep;
  updatedAt: number;

  // Phase 1
  tensionBefore: number | null;
  breathingCyclesCompleted: number;

  // Phase 2 — Axis 1: Body & Confidence
  mirrorFeeling: 'love' | 'neutral' | 'change' | 'avoid' | null;
  touchReaction: 'lean_in' | 'shy_happy' | 'tense' | 'pull_away' | null;
  ownershipBalance: number; // 0 (mine & excites me) .. 100 (for him mostly)
  ownershipTouched: boolean;

  // 2D Spatial Touch Canvas: x = -100 (نفور) .. +100 (فضول), y = -100 (حذر) .. +100 (أمان)
  canvasX: number;
  canvasY: number;
  canvasTouched: boolean;

  // Phase 2 — Axis 2: Archive & History (Adaptive)
  societyTags: string[];
  societyNote: string;
  womenTags: string[];
  womenNote: string;
  pastExperience: PastExperience;
  pastPainCauses: string[]; // adaptive branch

  // Rapid 4-Direction Word Swipe
  wordReactions: Partial<Record<string, WordReaction>>;
  wordLatenciesMs: Partial<Record<string, number>>;

  // Phase 2 — Axis 3: Interest Spectrum (Tri-state)
  interestChoices: Partial<Record<string, InterestChoice>>;
  pickedNoneAll: boolean;
  desireFrequency: number;
  touchedDesire: boolean;
  coldHotShift: ColdHotShift;
  arousalTriggerNote: string;

  // Phase 2 — Axis 4: Top-3 Ranked Barriers
  topThreeRanked: BrakeKey[];
  brakes: Record<BrakeKey, number>;
  touchedBrakes: Partial<Record<BrakeKey, boolean>>;
  valueLine: ValueLine;
  guiltOrigin: 'my_conviction' | 'upbringing' | 'mixed' | null; // adaptive branch
  bodyZonesBefore: BodyZoneKey[];
  bodyCalmAll: boolean;

  // Phase 2 — Axis 5: Partner Dynamics
  partnerTrust: PartnerTrust;
  partnerTalkStyle: PartnerTalkStyle;
  safetyCondition: string;

  // Phase 4 — Consent Gate
  consentDecision: ConsentDecision;

  // Phase 5 — Training (5 steps)
  voiceSorted: Partial<Record<string, VoiceBucket>>;
  reframedRule: string;
  anchorWord: string;
  anchorSpot: 'wrist' | 'belly' | 'collarbone';
  anchorRepsDone: number;
  imageryPace: ImageryPace;
  completedImageryIds: string[];
  highestSafeImageryLevel: number;
  rescueTriggersCount: number;
  releaseRepsDone: number;
  reflexIdx: number;
  reflexScore: number;
  reflexCompletedCount: number;

  // Phase 2 — Neutral Non-Decision / Skip states (NEVER coerced to 1/10 or refusal!)
  undecidedSteps: Partial<Record<QuestionStepId, UndecidedReason>>;

  // Phase 2 — Subjective vs Objective Knowledge + Confidence
  knowledgeSelfScore: number;
  knowledgeSelfTouched: boolean;
  knowledgeConfidence: number;
  knowledgeConfidenceTouched: boolean;
  mythQuizAnswers: Partial<Record<string, boolean>>;

  // Phase 2 — Explicit 4-State Separation (Curiosity ≠ Fantasy ≠ Desire ≠ Readiness)
  quadStates: Record<QuadStateKey, number>;
  quadTouched: Partial<Record<QuadStateKey, boolean>>;

  // Phase 2 — Explainable 1-Step High-Barrier Follow-Ups (triggered at >= 7/10)
  barrierFollowUps: Partial<Record<BrakeKey, BarrierFollowUpRecord>>;

  // Phase 6 — Post-session
  tensionAfter: number | null;
  bodyZonesAfter: BodyZoneKey[];
  bodyZonesAfterTouched: boolean;
  selectedOpenerTone: OpenerTone;
  changeAttribution: ChangeAttributionKey | null;
  quickRecheck?: boolean;
  sessionContext?: string;
}

export interface SavedProtocolRecord {
  id: string;
  completedAt: number;
  tensionBefore: number;
  tensionAfter: number;
  profileTitle: string;
  topBarrierLabel: string;
  excitementScore: number;
  brakeScore: number;
  consentDecision: ConsentDecision;
  anchorWord: string;
  // Selective longitudinal indicators (backward-compatible)
  knowledgeFactPct?: number | null;
  curiosity?: number | null;
  heritageImpact?: number | null;
  desire?: number | null;
  readiness?: number | null;
  changeAttribution?: ChangeAttributionKey | null;
  sessionContext?: string;
}

export interface ImplicitGapSignal {
  word: string;
  reactionLabel: string;
  seconds: number;
  ratio: number;
  note: string;
}

export interface KnowledgeGapSummary {
  selfScore10: number | null;
  selfPct: number | null;
  factCorrect: number;
  factTotal: number;
  factAnswered: number;
  factPct: number | null;
  confidence10: number | null;
  label: string;
  note: string;
}

export interface DimensionCompletenessItem {
  key: 'quad' | 'interests' | 'brakes' | 'heritage' | 'knowledge' | 'partner';
  label: string;
  answered: number;
  total: number;
  pct: number;
  confidence: 'high' | 'partial' | 'low';
}

export interface ResultExplanationItem {
  id: 'profile' | 'action_tier' | 'partner_safety' | 'top_barrier';
  title: string;
  conclusion: string;
  basis: readonly string[];
}

export interface ProtocolDiagnosis {
  profileId: string;
  profileTitle: string;
  profileTagline: string;
  profileSummary: string;
  excitementScore: number; // 0..100 (Dual Control Accelerator)
  brakeScore: number;      // 0..100 (Dual Control Brake)
  partnerSafetyLevel: 'high' | 'moderate' | 'needs_talk' | 'unknown';
  coldHotInsight: string | null;
  sortedBrakes: readonly { def: BrakeDefinition; score: number; rank: number | null }[];
  topThreeBrakes: readonly { def: BrakeDefinition; score: number; rank: number | null }[];
  tenseExcitingWords: readonly string[];
  implicitGaps: readonly ImplicitGapSignal[];
  detectedThemes: readonly { id: string; label: string; matchedWords: string[] }[];
  contradictions: readonly string[];
  voiceItems: readonly VoicePhraseItem[];
  recommendedMaxTier: 0 | 1 | 2 | 3 | 4;       // Imagery ceiling (real + fantasy, defaults to 1)
  recommendedActionTier: 0 | 1 | 2 | 3 | 4;    // Practical plan ceiling (STRICTLY real only, defaults to 0!)
  firstNightPlan: readonly { minute: string; title: string; detail: string }[];
  partnerOpeners: Readonly<Record<OpenerTone, string>>;
  hadPastPain: boolean;
  // Merged precision insights (strictly separated from raw responses)
  quadProfile: readonly { key: QuadStateKey; label: string; sub: string; score: number | null }[];
  knowledgeGap: KnowledgeGapSummary;
  undecidedList: readonly {
    stepId: QuestionStepId;
    stepLabel: string;
    reason: UndecidedReason;
    reasonLabel: string;
  }[];
  heritageImpactScore10: number;
  whatItShows: readonly string[];
  cannotAssume: readonly string[];
  respectedBoundaries: readonly { key: BrakeKey; label: string; sourceLabel: string | null }[];
  branchAuditNotes: readonly string[];
  dimensionCompleteness: readonly DimensionCompletenessItem[];
  overallCompletenessPct: number;
  whyThisResult: readonly ResultExplanationItem[];
}

export const PROTOCOL_TITLE = ACTIVE_PROTOCOL_TOPIC.title;
export const PROTOCOL_SUBTITLE = ACTIVE_PROTOCOL_TOPIC.subtitle;

export const UNDECIDED_OPTIONS: readonly { id: UndecidedReason; label: string }[] = [
  { id: 'not_thought', label: 'لم أفكر بهذا سابقاً' },
  { id: 'not_tried', label: 'لم أختبره' },
  { id: 'prefer_skip', label: 'تخطي محايد' },
];

export const UNDECIDED_LABELS: Readonly<Record<UndecidedReason, string>> = {
  not_thought: 'لم أفكر بهذا سابقاً',
  not_tried: 'لم أختبره بعد',
  prefer_skip: 'تخطي محايد',
};

export const STEP_SHORT_LABELS: Readonly<Record<QuestionStepId, string>> = {
  q_mirror: 'إحساس المرآة',
  q_touch_scene: 'ردّة فعل اللمسة المفاجئة',
  q_axis_ownership: 'ميزان الانتماء',
  q_canvas_2d: 'لوحة الفضول والأمان',
  q_society: 'أرشيف البيئة والمجتمع',
  q_women: 'حكايات النساء والصديقات',
  q_knowledge_check: 'فحص المعرفة والحقائق',
  q_history: 'التجربة السابقة',
  q_history_branch: 'تفاصيل المحاولة السابقة',
  q_swipe_words: 'سحب الكلمات السريع',
  q_interests: 'فرز الواقع والخيال',
  q_quad_states: 'الرباعية المستقلة (فضول/خيال/رغبة/استعداد)',
  q_cold_hot: 'البارد مقابل الحار',
  q_trigger_note: 'السطر الصريح',
  q_top3_rank: 'ترتيب أهم ٣ حواجز',
  q_top3_scores: 'شدّة الحواجز ومتابعتها',
  q_value_vs_guilt: 'القناعة الشخصية والحدّ',
  q_guilt_branch: 'مصدر الشعور بالذنب',
  q_body_map: 'خريطة الشدّ الجسدي',
  q_partner_trust: 'ثقة التوقّف مع الزوج',
  q_partner_talk: 'التواصل والشرط الذهبي',
};

export const MYTH_QUIZ_CARDS: readonly MythQuizCardDef[] = [
  {
    id: 'mq-pain',
    statement: 'الألم الحاد في البداية أمر طبيعي ومحتوم ويجب تحمّله.',
    isFact: false,
    explanation: 'اعتقاد شائع غير دقيق: الألم الحاد إشارة توقّف فورية، وسببه الغالب الجفاف أو الاستعجال أو شدّ العضلة.',
  },
  {
    id: 'mq-lube',
    statement: 'هذه المنطقة لا تفرز ترطيباً طبيعياً كافياً، لذلك المزلق الدافئ ضروري لأي لمس مريح.',
    isFact: true,
    explanation: 'حقيقة علمية: غياب الإفراز الطبيعي يجعل الترطيب الخارجي الوفير أساس الأمان والراحة.',
  },
  {
    id: 'mq-hygiene',
    statement: 'لا بأس بالانتقال مباشرة من اللمس الخارجي الخلفي للأمامي ما دام على السطح.',
    isFact: false,
    explanation: 'اعتقاد شائع خاطئ: فصل المسارين أو غسل اليدين ضروري طبياً دائماً للوقاية من الالتهابات.',
  },
  {
    id: 'mq-scope',
    statement: 'حبّ الزوجة لنظرة زوجها أو المساج الخارجي لا يعني بالضرورة رغبتها في الإيلاج.',
    isFact: true,
    explanation: 'حقيقة مهمّة: المتعة الخارجية والمديح والخيال مساحات مستقلة تماماً عن أي خطوة إضافية.',
  },
];

export const QUAD_STATE_DEFS: readonly {
  key: QuadStateKey;
  label: string;
  sub: string;
  lowLabel: string;
  midLabel: string;
  highLabel: string;
}[] = [
  {
    key: 'curiosity',
    label: 'الفضول',
    sub: 'رغبتكِ في الفهم ومعرفة المزيد (ولو نظرياً فقط)',
    lowLabel: 'معدوم',
    midLabel: 'فضول متقطّع',
    highLabel: 'فضول عالٍ',
  },
  {
    key: 'fantasy',
    label: 'الخيال',
    sub: 'جاذبية الفكرة في الذهن دون التزام بالتنفيذ',
    lowLabel: 'لا أتخيّلها',
    midLabel: 'أحياناً في الذهن',
    highLabel: 'حاضر بقوة',
  },
  {
    key: 'desire',
    label: 'الرغبة',
    sub: 'ميلكِ الشخصي الفعلي تجاه جوانب معيّنة',
    lowLabel: 'غير موجودة',
    midLabel: 'ميل متوسط/مشروط',
    highLabel: 'رغبة واضحة',
  },
  {
    key: 'readiness',
    label: 'الاستعداد',
    sub: 'جاهزيتكِ الواقعية لخطوة عملية بشروطكِ الآن',
    lowLabel: 'غير مستعدّة',
    midLabel: 'تحتاج تهيئة ووقتاً',
    highLabel: 'مستعدّة بشروطي',
  },
];

export const BARRIER_SOURCE_OPTIONS: readonly { id: BarrierSourceKey; label: string }[] = [
  { id: 'past_experience', label: 'تجربة سابقة' },
  { id: 'social_women', label: 'كلام النساء/المجتمع' },
  { id: 'personal_value', label: 'قناعة شخصية' },
  { id: 'unknown', label: 'غير محدد' },
];

export const BARRIER_SOURCE_LABELS: Readonly<Record<BarrierSourceKey, string>> = {
  past_experience: 'تجربة سابقة',
  social_women: 'كلام النساء والمجتمع',
  personal_value: 'قناعة شخصية',
  unknown: 'مصدر غير محدد',
};

export const BARRIER_REVIEW_OPTIONS: readonly { id: BarrierReviewChoice; label: string }[] = [
  { id: 'review_now', label: 'أودّ مراجعته' },
  { id: 'later', label: 'ليس الآن' },
  { id: 'leave_as_is', label: 'أتركه كما هو' },
];

export const CHANGE_ATTRIBUTION_OPTIONS: readonly { id: ChangeAttributionKey; label: string }[] = [
  { id: 'new_info', label: 'تعلّمتُ معلومة جديدة' },
  { id: 'belief_shifted', label: 'تغيّرت قناعتي' },
  { id: 'self_clarity', label: 'فهمتُ نفسي بشكل أوضح' },
  { id: 'context_changed', label: 'تغيّر السياق أو الظروف' },
  { id: 'feelings_shifted', label: 'تغيّرت مشاعري' },
  { id: 'no_change', label: 'لم يتغيّر شيء يُذكر' },
];

export const CHANGE_ATTRIBUTION_LABELS: Readonly<Record<ChangeAttributionKey, string>> = {
  new_info: 'تعلّمتُ معلومة جديدة',
  belief_shifted: 'تغيّرت قناعتي',
  self_clarity: 'فهمتُ نفسي بشكل أوضح',
  context_changed: 'تغيّر السياق أو الظروف',
  feelings_shifted: 'تغيّرت مشاعري',
  no_change: 'ثبات طبيعي في الموقف',
};

export const MIRROR_OPTIONS = [
  { id: 'love' as const, label: 'أحبّها وأراها من أجمل ملامح أنوثتي', sub: 'ثقة وحضور عالٍ' },
  { id: 'neutral' as const, label: 'عادية… لا أركّز عليها كثيراً', sub: 'حياد هادئ' },
  { id: 'change' as const, label: 'أحياناً أتمنى لو أغيّر فيها شيئاً', sub: 'نقد بسيط للذات' },
  { id: 'avoid' as const, label: 'أتجنّب التركيز عليها أو إظهارها', sub: 'تحفّظ أو خجل' },
] as const;

export const TOUCH_SCENE_OPTIONS = [
  { id: 'lean_in' as const, label: 'أبتسم وأقترب أكثر بثقة ودلال', sub: 'استقبال تلقائي مريح' },
  { id: 'shy_happy' as const, label: 'أسعد في داخلي لكن أتظاهر بالخجل', sub: 'انجذاب معه حرج خفيف' },
  { id: 'tense' as const, label: 'أنشدّ قليلاً ولا أعرف كيف أتصرّف', sub: 'حذر أو مفاجأة' },
  { id: 'pull_away' as const, label: 'أبتعد أو أشعر بضيق', sub: 'عدم ارتياح حالياً' },
] as const;

export const SOCIETY_QUICK_TAGS: readonly string[] = [
  'كلام فيه تخويف',
  'ممنوع السؤال عنه',
  'ذنب أو عيب غامض',
  'مبالغات من الإنترنت',
  'لم يشرحه أحد بعلم',
  'لم يُذكر أصلاً',
];

export const WOMEN_QUICK_TAGS: readonly string[] = [
  'قصص وجع شديد',
  'قرف أو نفور',
  'سخرية واستهزاء',
  'صمت تام وإحراج',
  'فضول خفي مكتوم',
  'سمعتُ تجارب إيجابية',
];

export const PAST_EXPERIENCE_OPTIONS: readonly { id: Exclude<PastExperience, null>; label: string; sub: string }[] = [
  { id: 'none', label: 'صفر تجربة سابقة', sub: 'كل ما أعرفه مجرد كلام أو تفكير' },
  { id: 'brief', label: 'مجرد لمسة خارجية عابرة', sub: 'دون تدرّج أو حديث مسبق' },
  { id: 'uncomfortable', label: 'محاولة سابقة غير مريحة أو مستعجلة', sub: 'تركت حذراً أو ذِكرى شدّ' },
  { id: 'partial_ok', label: 'تجربة خارجية جزئية كانت مقبولة', sub: 'هادئة لكن لم نُطوّرها' },
  { id: 'positive', label: 'تجربة مريحة وممتعة', sub: 'أرغب بفهم أعمق وثقة أكبر' },
];

export const PAST_PAIN_CAUSES: readonly string[] = [
  'استعجال بدون تهيئة كافية',
  'غياب أو قلّة المزلق الدافئ',
  'توتر وشدّ عضلي مسبق',
  'خجلتُ أن أطلب التوقّف أو الإبطاء',
  'لم يتوقّف فوراً حين شعرتُ بضيق',
  'مفاجأة بدون اتفاق مسبق',
];

export const SWIPE_WORDS: readonly SwipeWordDef[] = [
  { id: 'w_gaze', word: 'النظرة', hint: 'انتباهه المباشر لجمالكِ' },
  { id: 'w_touch', word: 'القرب', hint: 'اللمسة الدافئة الهادئة' },
  { id: 'w_whisper', word: 'الهمس', hint: 'المديح والكلام القريب' },
  { id: 'w_taboo', word: 'الممنوع', hint: 'كسر الروتين بخصوصية' },
  { id: 'w_hygiene', word: 'النظافة', hint: 'الارتياح والاستعداد' },
  { id: 'w_pain', word: 'الألم', hint: 'توقّع الضيق أو الشدّ' },
  { id: 'w_control', word: 'القيادة', hint: 'أن يكون الإيقاع بيدكِ' },
];

export const WORD_REACTION_LABELS: Readonly<Record<WordReaction, string>> = {
  attracts: 'يجذبني',
  tense_exciting: 'يوترني بس يشدّني',
  neutral: 'عادي',
  repels: 'ينفّرني',
};

export const INTEREST_SPECTRUM_OPTIONS: readonly InterestOptionDef[] = [
  {
    id: 'int-gaze',
    label: 'النظرة المركّزة والمديح الصريح',
    subLabel: 'أن أرى إعجابه الواضح ولهفته الهادئة',
    tier: 1,
  },
  {
    id: 'int-massage',
    label: 'المساج بالزيت الدافئ والقبض اللطيف',
    subLabel: 'تدليك أسفل الظهر والفخذين والمؤخرة ببطء',
    tier: 1,
  },
  {
    id: 'int-whisper',
    label: 'الهمس والكلام الجريء الدافئ عنها',
    subLabel: 'تعزيز الإثارة الذهنية والثقة أثناء القرب',
    tier: 1,
  },
  {
    id: 'int-surface',
    label: 'اللمس الخارجي اللطيف بالمزلق الدافئ',
    subLabel: 'على السطح الخارجي فقط دون أي عمق',
    tier: 2,
  },
  {
    id: 'int-pairing',
    label: 'المزاوجة (لمسة خارجية مع قرب أمامي)',
    subLabel: 'مع فصل تام بين اليدين لراحة وأمان كاملين',
    tier: 3,
  },
  {
    id: 'int-gradual',
    label: 'التدرّج البطيء لاحقاً بشروطي الكاملة',
    subLabel: 'فقط مع استرخاء تام ومزلق وفرامل بيدي',
    tier: 4,
  },
];

export const COLD_HOT_OPTIONS: readonly { id: Exclude<ColdHotShift, null>; label: string; sub: string }[] = [
  { id: 'much_bolder', label: 'وقت الإثارة أكون أجرأ وأكثر انفتاحاً بكثير', sub: 'فجوة واضحة بين الهدوء والذروة' },
  { id: 'slightly_warmer', label: 'ألين قليلاً مع الدفء والتهيئة البطيئة', sub: 'تحوّل تدريجي طبيعي' },
  { id: 'same', label: 'موقفي واحد سواء على البارد أو وقت القرب', sub: 'ثبات كامل في القرار' },
  { id: 'more_tense', label: 'وقت القرب يرتفع توتّري أكثر', sub: 'حماية عضلية/ذهنية سريعة' },
];

export const BRAKE_DEFINITIONS: readonly BrakeDefinition[] = [
  {
    key: 'pain',
    label: 'الخوف من الألم',
    shortLabel: 'الألم',
    question: 'ما شدّة تأثير خوف الألم على قراركِ؟',
    accentHex: '#C2185B',
    mythClaim: 'الألم أمر محتوم ولازم يُتحمَّل في البداية.',
    factTitle: 'الجفاف والاستعجال من أبرز أسباب الألم (مع عوامل أخرى محتملة)',
    factBody:
      'تتفرّع في المنطقة نهايات العصب الفرجي (Pudendal Nerve) لكنها لا تفرز أي ترطيب طبيعي. أغلب قصص الانزعاج سببها الجفاف أو الضغط السريع والعضلة مشدودة. الزفير الطويل والدفء والمزلق الوفير يغيّران الاستجابة، والقاعدة الثابتة: أي ألم حاد يعني التوقّف فوراً بلا مجاملة.',
    actionRule: 'مزلق وافر + إيقاع بطيء + أي ألم = توقّف فوري.',
  },
  {
    key: 'beliefs',
    label: 'المعتقد والقناعة الشخصية',
    shortLabel: 'القناعة',
    question: 'ما شدّة تأثير قناعاتكِ أو موروثكِ الشخصي؟',
    accentHex: '#8E184B',
    mythClaim: 'كل ما يخصّ المنطقة خطّ واحد لا فرق فيه بين الخارج والعمق.',
    factTitle: 'فصل القناعة الواعية عن الخجل والذنب الضبابي',
    factBody:
      'هناك فرق جوهري بين حدّ ديني أو قيمي واضح تحترمينه بوعيكِ، وبين شعور بالذنب يمنعكِ حتى من الاستمتاع بنظرة زوجكِ أو المساج الخارجي الدافئ. المتعة الخارجية على الجلد عالم مستقل تماماً، وحدودكِ أنتِ من يرسمها بوضوح.',
    actionRule: 'احترمي قناعتكِ الواعية وافصليها عن الخجل المستورَد.',
  },
  {
    key: 'social',
    label: 'كلام الناس وحكايات النساء',
    shortLabel: 'كلام الناس',
    question: 'ما شدّة تأثير قصص النساء والمجتمع عليكِ؟',
    accentHex: '#7A1F54',
    mythClaim: 'تجارب الآخرين السيئة هي نفس ما سيحدث معكِ.',
    factTitle: 'حكايات التخويف تروي غياب التحضير لا القاعدة',
    factBody:
      'عادةً تُحكى التجارب السيئة التي حدثت بلا تهيئة أو مزلق أو تحت استعجال، بينما تسكت الكثيرات عمّا يريحهنّ. من حقكِ أن تبني قراركِ على المعرفة الدقيقة وراحتكِ مع زوجكِ لا على حكايات الآخرين.',
    actionRule: 'تجربة غيركِ ليست خريطة جسدكِ.',
  },
  {
    key: 'shame',
    label: 'الخجل والإحراج',
    shortLabel: 'الإحراج',
    question: 'ما شدّة تأثير الخجل أو القلق من شكلكِ؟',
    accentHex: '#A61C52',
    mythClaim: 'الثقة بهذه المنطقة أو حبّ مديح الزوج لها أمر مُحرج.',
    factTitle: 'الخجل ينخفض بالتسمية الهادئة والضوء الدافئ',
    factBody:
      'قد يظهر الإحراج حتى مع وجود اهتمام عندما يكون التركيز على المراقبة الذاتية مرتفعاً. عبارة بسيطة بابتسامة («أستحي قليلاً لكن أحب البطء») مع إضاءة دافئة تساعد غالباً في تخفيف التوتر تدريجياً.',
    actionRule: 'الضوء الدافئ + جملة صريحة هادئة تُذيب الحرج.',
  },
  {
    key: 'hygiene',
    label: 'قلق النظافة والارتياح',
    shortLabel: 'النظافة',
    question: 'ما شدّة تأثير قلق النظافة على راحتكِ؟',
    accentHex: '#6E1E4F',
    mythClaim: 'الموضوع محرج وغير مريح مهما استعددتِ.',
    factTitle: 'طقس بسيط من دقيقتين + فصل المسارين يُنهي القلق',
    factBody:
      'دُشّ خارجي دافئ بسيط، منشفة نظيفة قريبة، والالتزام الصارم بقاعدة «فصل المسارين» (عدم الانتقال من الخلف للأمام دون غسل تام حفاظاً على الصحة ومنع الالتهابات) تمنحكِ طمأنينة عالية دون أي إجراءات قاسية.',
    actionRule: 'دُشّ دافئ خارجي + فصل تام بين المسارين = راحة بال.',
  },
  {
    key: 'control',
    label: 'الاستعجال والسيطرة',
    shortLabel: 'القيادة',
    question: 'ما شدّة خوفكِ من الاستعجال أو فقدان الإيقاع؟',
    accentHex: '#B11C53',
    mythClaim: 'الموافقة على خطوة بسيطة تُلزمكِ بإكمال ما بعدها.',
    factTitle: 'الخطوة الواحدة لا تُلزمكِ بما بعدها أبداً',
    factBody:
      'يشعر أغلب الناس بارتياح أكبر حين تكون لديهم سيادة واضحة على الإيقاع. الاتفاق المسبق على كلمة إيقاف تُنفَّذ فوراً، وأن يدكِ أنتِ تضبط الإيقاع والضغط، يساعد كثيراً في خفض التوتر ودعم الإحساس بالأمان.',
    actionRule: 'يدكِ تضبط الإيقاع — وكلمة التوقّف تُنفَّذ في ثانية.',
  },
];

export const VALUE_LINE_OPTIONS: readonly { id: Exclude<ValueLine, null>; label: string; sub: string }[] = [
  { id: 'external_ok', label: 'خطّي واضح عند الخارج فقط — بلا إيلاج', sub: 'قناعة محدّدة ومريحة مع الدفء الخارجي' },
  { id: 'all_guilt', label: 'أحسّ بذنب تجاه كل ما يخص المنطقة حتى النظرة', sub: 'حاجز عام يحتاج تمييزاً هادئاً' },
  { id: 'no_block', label: 'لا يوجد عائق مبدئي — الأمر نفسي أو جسدي', sub: 'القرار مرتبط بالراحة والأمان فقط' },
  { id: 'first_time', label: 'أول مرة أفرّق بين الخارج والعمق اليوم', sub: 'وضوح جديد يستحق التأمّل' },
];

export const PARTNER_TRUST_OPTIONS: readonly { id: Exclude<PartnerTrust, null>; label: string; sub: string }[] = [
  { id: 'instant_stop', label: 'يتوقّف فوراً ويطمئنّي باحترام', sub: 'أمان عالٍ جداً' },
  { id: 'stops_upset', label: 'يتوقّف لكن أشعر أنّه يتضايق قليلاً', sub: 'يحتاج اتفاقاً هادئاً مسبقاً' },
  { id: 'pressures', label: 'يحاول إقناعي أن أكمّل', sub: 'أولوية قصوى لوضع حدود صريحة' },
  { id: 'untested', label: 'لم أجرّب من قبل وأتردّد في ردّه', sub: 'نبدأ بتجربة كلمة التوقّف بوضوح' },
];

export const PARTNER_TALK_OPTIONS: readonly { id: Exclude<PartnerTalkStyle, null>; label: string }[] = [
  { id: 'open', label: 'نتكلّم بصراحة وراحة' },
  { id: 'hints', label: 'تلميحات خفيفة فقط' },
  { id: 'silent', label: 'صمت كامل وتجنّب' },
  { id: 'he_asks', label: 'هو يفتح الموضوع وأنا أتهرب' },
  { id: 'i_am_curious', label: 'عندي فضول وأخجل أن أفتحه' },
];

export const BODY_TENSION_ZONES: readonly BodyZoneDef[] = [
  { key: 'jaw', label: 'الفكّ والأسنان', shortLabel: 'الفكّ', cue: 'افصلي أسنانكِ وأسقطي اللسان', cx: 90, cy: 40, r: 14 },
  { key: 'shoulders', label: 'الكتفان والرقبة', shortLabel: 'الكتفان', cue: 'نزّلي كتفيكِ بعيداً عن الأذنين', cx: 90, cy: 71, r: 18 },
  { key: 'chest', label: 'الصدر والنَفَس', shortLabel: 'الصدر', cue: 'أطيلي الزفير حتى يهدأ النبض', cx: 90, cy: 103, r: 16 },
  { key: 'stomach', label: 'المعدة والبطن', shortLabel: 'البطن', cue: 'اتركي البطن يرتخي ويتّسع', cx: 90, cy: 137, r: 16 },
  { key: 'lower_back', label: 'أسفل الظهر', shortLabel: 'الظهر', cue: 'أرخي تقوّس الظهر على السطح', cx: 56, cy: 155, r: 14 },
  { key: 'pelvis', label: 'الحوض والفخذان', shortLabel: 'الحوض', cue: 'أسقطي قاع الحوض للأسفل مع الزفير', cx: 90, cy: 176, r: 20 },
];

export const MOTIVATION_IMAGERY_SCENES: readonly ImagerySceneDef[] = [
  {
    id: 'img-1',
    level: 1,
    maxTierRequired: 0,
    title: 'تخيّلي… نظرة الإعجاب الواضحة بثقة',
    badge: 'المشهد ١ · حضور وثقة',
    steps: [
      'أغمضي عينيكِ بهدوء… تخيّلي غرفتكِ بإضاءة دافئة خافتة وخصوصية كاملة.',
      'تخيّلي أنكِ تقفين براحةٍ تامة مع جسدكِ دون أي رغبة في الاختباء… وتلمحين نظرته المليئة بالإعجاب والاهتمام.',
      'اسمعي في ذهنكِ همسه الهادئ وهو يمدح أنوثتكِ… لاحظي كيف يهبط الحرج ويحلّ محله دفءُ الثقة والسكينة.',
    ],
    exhaleCue: 'زفير بطيء… دعي كتفيكِ وفكّكِ يهبطان تماماً.',
    closingAnchor: 'حضوري الكامل يستحق الإعجاب دون خجل.',
  },
  {
    id: 'img-2',
    level: 2,
    maxTierRequired: 1,
    title: 'تخيّلي… دفء الزيت وبطء الكفّين',
    badge: 'المشهد ٢ · دفء خارجي',
    steps: [
      'تخيّلي نفسكِ مستلقيةً براحةٍ تامة… لا استعجال ولا طلبات ولا ساعة تنتظركِ.',
      'تخيّلي دفء زيتٍ عطريّ ينساب ببطء على أسفل ظهركِ… ثم كفّين هادئتين تمسدان الكتفين والظهر والفخذين بدوائر واسعة.',
      'مع كل زفير طويل، يثقل جسدكِ أكثر على الفراش… وتتحوّل الحساسية من حذرٍ إلى استرخاء دافئ ومريح.',
    ],
    exhaleCue: 'أرخي أسفل الظهر والفخذين مع خروج الهواء.',
    closingAnchor: 'الدفء والبطء يفتحان راحتي دون أي مجهود.',
  },
  {
    id: 'img-3',
    level: 3,
    maxTierRequired: 2,
    title: 'تخيّلي… الأمان الواضح على السطح الخارجي',
    badge: 'المشهد ٣ · لمس سطحي هادئ',
    steps: [
      'تخيّلي اتفاقاً واضحاً ومطمئناً بينكما: «على السطح الخارجي فقط… بلا أي استعجال، والإيقاع بيدي».',
      'تخيّلي دفء المزلق النقي ولمسةً ناعمة ثابتة على المحيط الخارجي فقط، هادئة ومنسجمة مع تنفّسكِ.',
      'لاحظي كيف يهدأ عقلكِ ويستجيب جسدكِ بلطف حين يشعر بالأمان والوضوح الكاملين.',
    ],
    exhaleCue: 'افصلي أسنانكِ… زفير طويل يُرخي قاع الحوض.',
    closingAnchor: 'الأمان والوضوح هما مفتاح راحتي واستجابتي.',
  },
  {
    id: 'img-4',
    level: 4,
    maxTierRequired: 3,
    title: 'تخيّلي… القيادة بيدكِ والإيقاع على مزاجكِ',
    badge: 'المشهد ٤ · سيادة ووضوح',
    steps: [
      'تخيّلي أن يدكِ فوق يده… أنتِ من يختار الموضع والبطء والثبات في كل لحظة.',
      'تخيّلي نفسكِ تقولين بهدوء وثقة: «أبطأ قليلاً… اثبت هنا… هذا مريح» — وهو يستجيب باهتمامٍ فوري.',
      'اشعري بقوة اللحظة حين يجتمع القرب الدافئ مع الاحترام الكامل وحريّة الاختيار.',
    ],
    exhaleCue: 'تنفّسي بعمق وثقة… صوتكِ هو بوصلة الراحة.',
    closingAnchor: 'قيادتي للإيقاع تجعلني أهدأ وأكثر ثقة.',
  },
  {
    id: 'img-5',
    level: 5,
    maxTierRequired: 4,
    title: 'تخيّلي… ختام لقاء متوازن ومطمئن',
    badge: 'المشهد ٥ · انسجام وهدوء',
    steps: [
      'تخيّلي نهاية لقاءٍ اخترتِ فيه كل تفصيلة بحرية كاملة… سواء اكتفيتِ بالمساج والدفء أو تقدّمتِ بخطوة هادئة.',
      'لا خوف، لا مجاملة على حساب راحتكِ، ولا لوم داخلي — فقط دفءُ العناق وهدوء النَفَس.',
      'احفظي هذا الشعور الآن: جسدكِ آمن، حدودكِ محترمة، وقراركِ بيدكِ دائماً.',
    ],
    exhaleCue: 'زفير ختامي عميق مع كلمتكِ المفتاحية.',
    closingAnchor: 'اختياري الواعي وراحتي هما الأساس دائماً.',
  },
];

export const IMAGERY_PACE_SECONDS: Readonly<Record<ImageryPace, number>> = {
  balanced: 36,
  slow: 48,
  manual: 0,
};

export const REFLEX_DRILL_SCENARIOS: readonly ReflexScenarioDef[] = [
  {
    id: 'rfx-1',
    timerSec: 6,
    situation: 'وسط لحظة قريبة، لاحظتِ شدّاً مفاجئاً في عضلة الحوض… ماذا تفعلين في أول ٣ ثوانٍ؟',
    options: [
      { id: 'a', label: 'أكتم نفسي وأنتظر حتى يزول الشدّ', isOptimal: false, feedback: 'كتم النَفَس يرفع التوتر ويزيد انقباض العضلة.' },
      { id: 'b', label: 'أطلب الثبات + زفير طويل + إرخاء الفكّ وكلمة المفتاح', isOptimal: true, feedback: 'خيار عملي ومريح! الثبات مع الزفير يساعد عادةً في تهدئة الشدّ العضلي تدريجياً.' },
      { id: 'c', label: 'أسكت مجاملةً حتى لا أقطع اللحظة', isOptimal: false, feedback: 'المجاملة على حساب راحتكِ تربط القرب بالتوتر لاحقاً.' },
    ],
    spokenPhrase: 'اثبت ثانية بدون حركة… خلّيني آخذ زفير عميق وأرتاح.',
  },
  {
    id: 'rfx-2',
    timerSec: 6,
    situation: 'الإيقاع صار أسرع مما يريحكِ وتريدين تهدئته فوراً:',
    options: [
      { id: 'a', label: 'أضع يدي على يده وأقول «أبطأ للنصف»', isOptimal: true, feedback: 'واثق وهادئ! اللمسة مع التوجيه المختصر تضبط الإيقاع بلطف.' },
      { id: 'b', label: 'أنتظر حتى ينتبه وحده', isOptimal: false, feedback: 'التخمين يطيل التوتر — الوضوح أسرع وأريح للطرفين.' },
      { id: 'c', label: 'أتوتّر وأبتعد بصمت مفاجئ', isOptimal: false, feedback: 'يحقّ لكِ التوقف دائماً، لكن جملة قصيرة تجعل التواصل أسلس.' },
    ],
    spokenPhrase: 'أبطأ للنصف… الإيقاع الهادي أريح لي بكثير.',
  },
  {
    id: 'rfx-3',
    timerSec: 6,
    situation: 'شعرتِ ببداية جفاف أو قلّة انزلاق:',
    options: [
      { id: 'a', label: 'نكمّل سريعاً حتى لا يتغيّر الجو', isOptimal: false, feedback: 'الجفاف السبب الأول للانزعاج — لا تستمرّي أبداً دونه.' },
      { id: 'b', label: 'توقّف لثوانٍ وإضافة مزلق دافئ بسخاء', isOptimal: true, feedback: 'اختيار دقيق! الترطيب الكافي أساس الأمان والراحة.' },
    ],
    spokenPhrase: 'وقف ثانية… نزيد المزلق الدافئ ونكمل براحة.',
  },
  {
    id: 'rfx-4',
    timerSec: 6,
    situation: 'أحسستِ بألم حاد أو قرّرتِ الاكتفاء عند هذه الخطوة الليلة:',
    options: [
      { id: 'a', label: 'كلمة التوقّف فوراً والانتقال لحضن أو قرب مريح', isOptimal: true, feedback: 'صحيح ١٠٠٪! الألم الحاد إشارة توقّف فورية، والاكتفاء حقّ كامل.' },
      { id: 'b', label: 'أتحمّل بحجّة «في البداية يكون هكذا»', isOptimal: false, feedback: 'معلومة خاطئة! أي ألم حاد لا يُتحمَّل أبداً.' },
    ],
    spokenPhrase: 'نكتفي هنا الليلة… مستمتعة بقربك وخلّينا نكمل بما يريحنا.',
  },
  {
    id: 'rfx-5',
    timerSec: 6,
    situation: 'قبل الانتقال لأي لمس أمامي بعد اللمس الخارجي الخلفي:',
    options: [
      { id: 'a', label: 'نلتزم بغسل اليدين أو استخدام يد منفصلة تماماً', isOptimal: true, feedback: 'قاعدة ذهبية تحفظ صحتكِ وتُنهي قلق النظافة والالتهابات.' },
      { id: 'b', label: 'لا يهمّ ما دمنا على السطح', isOptimal: false, feedback: 'فصل المسارين ضروري طبياً دائماً للوقاية من الالتهابات.' },
    ],
    spokenPhrase: 'نخلّي لكل منطقة يد منفصلة لراحتنا ونظافتنا.',
  },
];

export const ANCHOR_WORD_PRESETS: readonly string[] = ['أمان', 'ارتخاء', 'على مهلي', 'هدوء', 'ثقة'];

export const ANCHOR_SPOT_LABELS: Readonly<Record<'wrist' | 'belly' | 'collarbone', string>> = {
  belly: 'أسفل البطن',
  wrist: 'باطن المعصم',
  collarbone: 'عظمة الترقوة',
};

/** Build adaptive single-moment question sequence based on her actual answers */
export const SESSION_CONTEXT_TAGS: readonly string[] = [
  'مزاج مستقر',
  'بعد حوار هادئ',
  'ضغط عمل أو أسرة',
  'إرهاق جسدي',
  'بعد ولادة أو تغيّر هرموني',
  'مراجعة دورية',
];

export const QUICK_RECHECK_STEPS: readonly QuestionStepId[] = [
  'q_interests',
  'q_quad_states',
  'q_top3_rank',
  'q_top3_scores',
  'q_partner_trust',
];

export function buildAdaptiveQuestionQueue(state: ProtocolDraftState): QuestionStepId[] {
  if (state.quickRecheck) {
    return state.pickedNoneAll
      ? QUICK_RECHECK_STEPS.filter((s) => s !== 'q_quad_states')
      : [...QUICK_RECHECK_STEPS];
  }
  const queue: QuestionStepId[] = [
    'q_mirror',
    'q_touch_scene',
    'q_axis_ownership',
    'q_canvas_2d',
    'q_society',
    'q_women',
    'q_knowledge_check',
    'q_history',
  ];

  // Adaptive Branch 1: Past uncomfortable experience follow-up
  if (state.pastExperience === 'uncomfortable' && !state.undecidedSteps.q_history) {
    queue.push('q_history_branch');
  }

  queue.push('q_swipe_words', 'q_interests');

  // Respectful Fast-Track: skip 4-state nuance & cold-hot if user explicitly said "nothing interests me now"
  if (!state.pickedNoneAll) {
    queue.push('q_quad_states', 'q_cold_hot');
  }

  queue.push('q_trigger_note', 'q_top3_rank');

  if (state.topThreeRanked.length > 0 && !state.undecidedSteps.q_top3_rank) {
    queue.push('q_top3_scores');
  }

  queue.push('q_value_vs_guilt');

  // Adaptive Branch 2: Separate personal conviction vs upbringing voice
  if (state.valueLine === 'all_guilt' && !state.undecidedSteps.q_value_vs_guilt) {
    queue.push('q_guilt_branch');
  }

  queue.push('q_body_map', 'q_partner_trust', 'q_partner_talk');
  return queue;
}

/** Word-safe Arabic normalization & tokenization (zero false positives) */
function normalizeArabicWord(word: string): string {
  return word
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .trim();
}

function stripLeadingConnectors(token: string): string[] {
  const variants = new Set<string>([token]);
  const prefixes = ['وال', 'فال', 'بال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل'];
  for (const p of prefixes) {
    if (token.startsWith(p) && token.length - p.length >= 2) {
      variants.add(token.slice(p.length));
    }
  }
  return Array.from(variants);
}

const ARABIC_THEME_RULES: readonly {
  id: string;
  label: string;
  exactWords: readonly string[];
  wordPrefixes: readonly string[];
}[] = [
  {
    id: 'pain',
    label: 'قلق الألم والشدّ',
    exactWords: ['الم', 'الام', 'وجع', 'دم', 'دماء', 'جرح', 'جروح', 'نزيف', 'ضيق', 'مؤلم', 'مؤلمه', 'يوجع', 'توجع', 'يعور', 'تعور', 'تمزق', 'تشقق', 'شد', 'ينشد', 'مشدود', 'مشدوده'],
    wordPrefixes: ['يؤلم', 'تؤلم', 'مؤلم', 'يوجع', 'يعور', 'تمزق', 'نزيف', 'انقباض', 'تشنج'],
  },
  {
    id: 'hygiene',
    label: 'هاجس النظافة',
    exactWords: ['قرف', 'مقرف', 'مقرفه', 'وسخ', 'وساخه', 'نجس', 'نجاسه', 'ريحه', 'رائحه', 'روائح', 'تلوث', 'التهاب', 'التهابات', 'نظافه', 'نظيف', 'نظيفه'],
    wordPrefixes: ['مقرف', 'تقرف', 'اقرف', 'وساخ', 'نجاس', 'نظاف', 'رائح', 'التهاب'],
  },
  {
    id: 'guilt',
    label: 'الموروث والذنب',
    exactWords: ['حرام', 'عيب', 'ذنب', 'ذنوب', 'غلط', 'ممنوع', 'ممنوعه', 'عقاب', 'معصيه', 'حلال', 'اثم', 'منكر', 'محرم', 'محرمه'],
    wordPrefixes: ['محرم', 'معصي', 'تانيب', 'ذنب'],
  },
  {
    id: 'shame',
    label: 'الخجل وصورة الجسد',
    exactWords: ['خجل', 'خجلانه', 'استحي', 'حياء', 'احراج', 'محرج', 'محرجه', 'شكلي', 'شكلها', 'فشله', 'مظهر'],
    wordPrefixes: ['استح', 'احراج', 'محرج', 'خجلان'],
  },
  {
    id: 'control',
    label: 'الاستعجال والقيادة',
    exactWords: ['غصب', 'اجبار', 'مجبره', 'يجبرني', 'مستعجل', 'استعجال', 'عنف', 'عنيف', 'قسوه', 'ضغط', 'يضغط', 'خوف', 'خايفه', 'اخاف', 'رعب', 'سيطره', 'تحكم'],
    wordPrefixes: ['اجبار', 'يجبر', 'استعج', 'مستعج', 'عنيف', 'تخويف', 'مرعب', 'مخيف', 'خايف', 'سيطر'],
  },
  {
    id: 'curiosity',
    label: 'فضول وانفتاح',
    exactWords: ['فضول', 'مثير', 'مثيره', 'يثير', 'يثيرني', 'اثاره', 'متعه', 'ممتع', 'ممتعه', 'شغف', 'احب', 'رغبه', 'ارغب', 'اجرب', 'تجربه', 'اتخيل', 'خيال', 'يشدني'],
    wordPrefixes: ['يثيرن', 'مثير', 'متع', 'شغف', 'فضول', 'اتخيل', 'تخيل'],
  },
];

function extractArabicThemes(rawText: string) {
  const tokens = rawText
    .split(/[\s،,.;:!?؟«»"'()\-_/\\]+/)
    .map((raw) => ({ raw: raw.trim(), norm: normalizeArabicWord(raw) }))
    .filter((t) => t.norm.length >= 2);

  const out: { id: string; label: string; matchedWords: string[] }[] = [];
  for (const rule of ARABIC_THEME_RULES) {
    const matched = new Set<string>();
    for (const tok of tokens) {
      const variants = stripLeadingConnectors(tok.norm);
      const hitExact = variants.some((v) => rule.exactWords.includes(v));
      const hitPref = !hitExact && variants.some((v) => rule.wordPrefixes.some((p) => v.startsWith(p)));
      if (hitExact || hitPref) matched.add(tok.raw);
    }
    if (matched.size > 0) {
      out.push({ id: rule.id, label: rule.label, matchedWords: Array.from(matched).slice(0, 4) });
    }
  }
  return out;
}

export function createInitialProtocolDraft(): ProtocolDraftState {
  return {
    protocolId: 'closed-door-v3',
    phase: 1,
    maxPhaseReached: 1,
    questionIdx: 0,
    trainStep: 1,
    updatedAt: Date.now(),
    tensionBefore: null,
    breathingCyclesCompleted: 0,
    mirrorFeeling: null,
    touchReaction: null,
    ownershipBalance: 50,
    ownershipTouched: false,
    canvasX: 0,
    canvasY: 0,
    canvasTouched: false,
    societyTags: [],
    societyNote: '',
    womenTags: [],
    womenNote: '',
    pastExperience: null,
    pastPainCauses: [],
    wordReactions: {},
    wordLatenciesMs: {},
    interestChoices: {},
    pickedNoneAll: false,
    desireFrequency: 5,
    touchedDesire: false,
    coldHotShift: null,
    arousalTriggerNote: '',
    topThreeRanked: [],
    brakes: {
      pain: 5,
      beliefs: 5,
      social: 5,
      shame: 5,
      hygiene: 5,
      control: 5,
    },
    touchedBrakes: {},
    valueLine: null,
    guiltOrigin: null,
    bodyZonesBefore: [],
    bodyCalmAll: false,
    partnerTrust: null,
    partnerTalkStyle: null,
    safetyCondition: '',
    consentDecision: null,
    voiceSorted: {},
    reframedRule: '',
    anchorWord: 'أمان',
    anchorSpot: 'belly',
    anchorRepsDone: 0,
    imageryPace: 'balanced',
    completedImageryIds: [],
    highestSafeImageryLevel: 0,
    rescueTriggersCount: 0,
    releaseRepsDone: 0,
    reflexIdx: 0,
    reflexScore: 0,
    reflexCompletedCount: 0,
    undecidedSteps: {},
    knowledgeSelfScore: 5,
    knowledgeSelfTouched: false,
    knowledgeConfidence: 5,
    knowledgeConfidenceTouched: false,
    mythQuizAnswers: {},
    quadStates: {
      curiosity: 5,
      fantasy: 5,
      desire: 5,
      readiness: 3,
    },
    quadTouched: {},
    barrierFollowUps: {},
    tensionAfter: null,
    bodyZonesAfter: [],
    bodyZonesAfterTouched: false,
    selectedOpenerTone: 'warm',
    changeAttribution: null,
  };
}

function toAr(val: number | string): string {
  return String(val).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}

export function diagnoseProtocolSession(state: ProtocolDraftState): ProtocolDiagnosis {
  // 0. Check if user answered enough signals for a meaningful map
  const hasAnySignal =
    state.mirrorFeeling !== null ||
    state.touchReaction !== null ||
    state.ownershipTouched ||
    state.canvasTouched ||
    state.societyTags.length > 0 ||
    state.societyNote.trim().length > 0 ||
    state.womenTags.length > 0 ||
    state.womenNote.trim().length > 0 ||
    state.knowledgeSelfTouched ||
    Object.keys(state.mythQuizAnswers).length > 0 ||
    state.pastExperience !== null ||
    Object.keys(state.wordReactions).length > 0 ||
    Object.keys(state.interestChoices).length > 0 ||
    state.pickedNoneAll ||
    Object.values(state.quadTouched).some(Boolean) ||
    state.touchedDesire ||
    state.coldHotShift !== null ||
    state.arousalTriggerNote.trim().length > 0 ||
    state.topThreeRanked.length > 0 ||
    Object.values(state.touchedBrakes).some(Boolean) ||
    state.valueLine !== null ||
    state.bodyZonesBefore.length > 0 ||
    state.bodyCalmAll ||
    state.partnerTrust !== null ||
    state.partnerTalkStyle !== null ||
    state.safetyCondition.trim().length > 0;

  // 1. Compute Dual Control Accelerator (excitementScore 0..100)
  const mirrorPts = state.mirrorFeeling === 'love' ? 90 : state.mirrorFeeling === 'neutral' ? 58 : state.mirrorFeeling === 'change' ? 40 : state.mirrorFeeling === 'avoid' ? 18 : 50;
  const touchPts = state.touchReaction === 'lean_in' ? 92 : state.touchReaction === 'shy_happy' ? 74 : state.touchReaction === 'tense' ? 35 : state.touchReaction === 'pull_away' ? 14 : 50;
  const canvasCuriosityPts = state.canvasTouched ? Math.round((state.canvasX + 100) / 2) : 50;
  const realCount = Object.values(state.interestChoices).filter((c) => c === 'real').length;
  const fantasyCount = Object.values(state.interestChoices).filter((c) => c === 'fantasy').length;
  const interestPts = state.pickedNoneAll
    ? 8
    : Math.min(100, realCount * 20 + fantasyCount * 11 + (realCount === 0 && fantasyCount === 0 ? 28 : 0));
  const quadDesireEffective = state.quadTouched.desire
    ? state.quadStates.desire
    : state.quadTouched.curiosity
      ? Math.round((state.quadStates.curiosity + (state.quadTouched.fantasy ? state.quadStates.fantasy : state.quadStates.curiosity)) / 2)
      : state.touchedDesire
        ? state.desireFrequency
        : null;
  const desirePts = state.pickedNoneAll
    ? 8
    : state.undecidedSteps.q_quad_states
      ? 45
      : quadDesireEffective !== null
        ? quadDesireEffective * 10
        : 48;

  const excitementScore = Math.max(
    5,
    Math.min(
      98,
      Math.round(
        mirrorPts * 0.14 +
          touchPts * 0.18 +
          canvasCuriosityPts * 0.18 +
          interestPts * 0.25 +
          desirePts * 0.25
      )
    )
  );

  // 2. Sort Barriers strictly by her Ranked Top-3 + their explicit scores
  const sortedBrakes = [...BRAKE_DEFINITIONS]
    .map((def) => {
      const rankIdx = state.topThreeRanked.indexOf(def.key);
      const rank = rankIdx >= 0 ? rankIdx + 1 : null;
      const baseScore = state.touchedBrakes[def.key]
        ? state.brakes[def.key]
        : rank === 1
          ? 8
          : rank === 2
            ? 7
            : rank === 3
              ? 6
              : 3;
      return { def, score: baseScore, rank };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.rank !== null && b.rank !== null) return a.rank - b.rank;
      if (a.rank !== null) return -1;
      if (b.rank !== null) return 1;
      return 0;
    });

  const topBrake = sortedBrakes[0];
  const topThreeBrakes = sortedBrakes.slice(0, 3);

  const canvasCautionPts = state.canvasTouched ? Math.round((100 - state.canvasY) / 2) : 50;
  const topAvg10 =
    topThreeBrakes.reduce((s, item) => s + item.score, 0) / Math.max(1, topThreeBrakes.length);
  const partnerTrustAnswered = state.partnerTrust !== null && !state.undecidedSteps.q_partner_trust;
  const partnerRiskPts = !partnerTrustAnswered
    ? 45
    : state.partnerTrust === 'pressures'
      ? 88
      : state.partnerTrust === 'stops_upset'
        ? 62
        : state.partnerTrust === 'untested'
          ? 54
          : 22;
  const brakeScore = Math.max(
    8,
    Math.min(
      98,
      Math.round(topAvg10 * 10 * 0.56 + canvasCautionPts * 0.24 + partnerRiskPts * 0.2)
    )
  );

  // 3. Implicit vs Explicit Latency Gap Detector (median-based on SWIPE_WORDS!)
  const validLatencies = Object.entries(state.wordLatenciesMs)
    .filter(([, ms]) => typeof ms === 'number' && ms >= 250 && ms <= 45000)
    .map(([id, ms]) => ({ id, ms: ms as number }));

  const sortedMs = [...validLatencies].map((x) => x.ms).sort((a, b) => a - b);
  const medianMs =
    sortedMs.length > 0 ? sortedMs[Math.floor(sortedMs.length / 2)] : 1200;

  const implicitGaps: ImplicitGapSignal[] = [];
  for (const item of validLatencies) {
    const ratio = item.ms / Math.max(500, medianMs);
    if (ratio >= 1.55 && item.ms >= 1700) {
      const wDef = SWIPE_WORDS.find((w) => w.id === item.id);
      const rx = state.wordReactions[item.id];
      if (!wDef || !rx) continue;
      implicitGaps.push({
        word: wDef.word,
        reactionLabel: WORD_REACTION_LABELS[rx],
        seconds: Number((item.ms / 1000).toFixed(1)),
        ratio: Number(ratio.toFixed(1)),
        note:
          rx === 'repels' || rx === 'neutral'
            ? `اخترتِ «${WORD_REACTION_LABELS[rx]}»، لكنّ هذه الكلمة أخذت ${toAr(ratio.toFixed(1))}× وقتكِ المعتاد — إشارة أنها تحمل وزناً ذهنياً يستحق الهدوء.`
            : `توقّفتِ عندها ${toAr(ratio.toFixed(1))}× وقتكِ المعتاد قبل اختيار «${WORD_REACTION_LABELS[rx]}».`,
      });
    }
  }
  implicitGaps.sort((a, b) => b.seconds - a.seconds);

  const tenseExcitingWords = SWIPE_WORDS.filter(
    (w) => state.wordReactions[w.id] === 'tense_exciting'
  ).map((w) => w.word);

  // 4. Partner safety & Cold-Hot insights
  const partnerSafetyLevel: 'high' | 'moderate' | 'needs_talk' | 'unknown' = !partnerTrustAnswered
    ? 'unknown'
    : state.partnerTrust === 'pressures'
      ? 'needs_talk'
      : state.partnerTrust === 'stops_upset' || state.partnerTrust === 'untested'
        ? 'moderate'
        : 'high';

  const coldHotInsight =
    state.coldHotShift === 'much_bolder'
      ? 'لاحظتِ فرقاً واضحاً بين «البارد» و«وقت الإثارة» — علمياً هذا طبيعي لأن ارتفاع الدفء الجسدي يُخفض استجابة الحذر والنفور تلقائياً.'
      : state.coldHotShift === 'more_tense'
        ? 'توتّركِ يرتفع وقت القرب أكثر من الهدوء — وهذا دليل أن الاتفاق المسبق وبطء البداية أهم عندكِ من أي خطوة فجائية.'
        : null;

  // 5. Arabic Theme Extraction (word-safe!)
  const rawText = [
    state.societyNote,
    state.womenNote,
    state.arousalTriggerNote,
    state.safetyCondition,
  ].join(' ');
  const detectedThemes = extractArabicThemes(rawText);

  // 6. Smart Contradictions
  const contradictions: string[] = [];
  if (excitementScore >= 58 && brakeScore >= 58) {
    contradictions.push(
      `يظهر في إجاباتكِ مؤشر اهتمام/فضول مرتفع (${toAr(excitementScore)}٪) بالتوازي مع مؤشر حذر عالٍ (${toAr(brakeScore)}٪) — قد يشير هذا التباين إلى حاجة للأمان أو الوضوح أو لأسباب أخرى تحدّدينها أنتِ وحدكِ.`
    );
  }
  if (fantasyCount > 0 && realCount === 0 && !state.pickedNoneAll) {
    contradictions.push(
      'ما يشدّكِ يعيش حالياً في مساحة «الخيال فقط» دون قرار تطبيق — فصلٌ واعٍ وصحيّ جداً.'
    );
  }
  if (state.touchReaction === 'shy_happy' && topBrake.def.key === 'shame') {
    contradictions.push(
      'تسعدين بانتباه زوجكِ داخلياً لكن الخجل يسبق ردّة فعلكِ الظاهرة.'
    );
  }
  if (state.valueLine === 'all_guilt' && state.guiltOrigin === 'upbringing') {
    contradictions.push(
      'أشرتِ أن الذنب العام مصدره صوت التربية القديمة أكثر من كونه قناعة واعية ضد الدفء الخارجي.'
    );
  }

  // 7. 8 Precision Profiles
  let profileId = 'balanced-curious';
  let profileTitle = 'فضول متوازن وخطوات واعية';
  let profileTagline = 'لا تندفعين ولا تنغلقين — الوضوح والبطء هما مفتاحكِ.';
  let profileSummary =
    'خريطتكِ تظهر توازناً هادئاً بين الفضول والحذر. تتحركين بثقة عندما تكون التفاصيل واضحة والخطوة القادمة بيدكِ أنتِ.';

  const onlyFantasy = fantasyCount > 0 && realCount === 0 && !state.pickedNoneAll;

  if (!hasAnySignal) {
    profileId = 'incomplete-map';
    profileTitle = 'خريطة مفتوحة — لم تُحسم بعد';
    profileTagline = 'تخطّيتِ الأسئلة أو لم تسجّلي إجابات كافية، ولا نفترض موقفكِ من فراغ.';
    profileSummary =
      'البيانات الحالية غير كافية لوصف خريطتكِ بدقة. يمكنكِ العودة في أي وقت والإجابة عمّا يناسبكِ فقط — فالتخطي لا يُحسب رفضاً ولا قبولاً.';
  } else if (state.pickedNoneAll || (excitementScore < 34 && realCount === 0 && fantasyCount === 0)) {
    profileId = 'clear-boundary';
    profileTitle = 'صاحبة الحدّ الصريح';
    profileTagline = 'قراركِ واضح ومحترم — هذا المسار خارج رغبتكِ حالياً.';
    profileSummary =
      'لا حاجة لإقناع نفسكِ بما لا يجذبكِ. يمكنكِ حفظ حدودكِ بوضوح ومشاركتها مع زوجكِ باحترام وهدوء.';
  } else if (onlyFantasy) {
    profileId = 'safe-imagination';
    profileTitle = 'عاشقة الخيال الآمن';
    profileTagline = 'الفكرة تثير ذهنكِ — لكنّكِ تفضّلين بقاءها في مساحة الخيال الآن.';
    profileSummary =
      'ليس كل ما يثير الخيال يجب تطبيقه واقعياً. يمكنكِ الاستمتاع بالهمس والخيال والدفء البسيط دون أي التزام بخطوات إضافية.';
  } else if (excitementScore >= 60 && brakeScore < 50) {
    profileId = 'confident-explorer';
    profileTitle = 'الواثقة المستكشفة';
    profileTagline = 'محرّككِ نشط وكوابحكِ منخفضة — جاهزة لتعميق التجربة بمتعة.';
    profileSummary =
      'تتمتّعين بقبول جسدي واضح وثقة ممتازة. التركيز الآن على جودة التدرّج والتواصل الهادئ مع زوجكِ.';
  } else {
    switch (topBrake.def.key) {
      case 'pain':
        profileId = 'spark-guarded-pain';
        profileTitle =
          state.pastExperience === 'uncomfortable'
            ? 'فضول يحرسه أثر تجربة قديمة'
            : 'الشرارة الحذِرة من الألم';
        profileTagline = `الكابح الأول في خريطتكِ: الخوف من الألم (${toAr(topBrake.score)}/١٠).`;
        profileSummary =
          state.pastExperience === 'uncomfortable'
            ? 'جسمكِ يتصرّف بذكاء حين يحميكِ بعد محاولة سابقة غير مريحة. إعادة ضبط الإيقاع والمزلق وكلمة التوقّف الفورية تعيد الثقة تدريجياً.'
            : 'الفضول موجود، لكن توقّع الألم يشدّ العضلة قبل أي لمسة. المعرفة الدقيقة + الزفير الطويل هما أسرع طريق للاطمئنان.';
        break;
      case 'beliefs':
      case 'social':
        profileId = 'between-two-voices';
        profileTitle = 'الرغبة بين صوتين';
        profileTagline = `الكابح الأول ذهني: ${topBrake.def.label} (${toAr(topBrake.score)}/١٠).`;
        profileSummary =
          'تشير إجاباتكِ إلى حضور واضح لأثر الموروث أو كلام المحيط ضمن أعلى الحواجز لديكِ. التمييز الهادئ بين قناعتكِ الخاصة وما سمعتِه من الآخرين قد يمنحكِ وضوحاً أكبر.';
        break;
      case 'shame':
        profileId = 'shy-magnetism';
        profileTitle = 'الجاذبية الخجولة';
        profileTagline = `الخجل هو أعلى حاجز (${toAr(topBrake.score)}/١٠) — لا يعني بالضرورة غياب الاهتمام.`;
        profileSummary =
          'أشرتِ إلى الخجل كأعلى حاجز لديكِ، وقد يترافق ذلك أحياناً مع حرص زائد أثناء القرب. الضوء الدافئ والاعتراف البسيط بالحرج يساعدان غالباً في تهدئة التوتر تدريجياً.';
        break;
      case 'control':
        profileId = 'led-passion';
        profileTitle = 'الشغف المشروط بالقيادة';
        profileTagline = `حاجزكِ الأول هو السيادة والتحكّم (${toAr(topBrake.score)}/١٠).`;
        profileSummary =
          'جهازكِ العصبي يرتخي بسرعة حين يتأكّد أنكِ من يضبط الإيقاع والسرعة، وأن كلمة «توقّف» تُحترم في ثانية واحدة.';
        break;
      case 'hygiene':
        profileId = 'comfort-first';
        profileTitle = 'الحماس المعلّق بالراحة والنظافة';
        profileTagline = `قلق النظافة هو الأعلى (${toAr(topBrake.score)}/١٠) — وهو الأسهل عملياً.`;
        profileSummary =
          'عائقكِ عملي تماماً: دُشّ خارجي دافئ من دقيقتين + فصل تام بين المسارين كافيان لإزالة أغلب التوتر قبل أن يبدأ.';
        break;
    }
  }

  // 8. Collect voice phrases for Step 5.1 physical sorting
  const voiceItems: VoicePhraseItem[] = [];
  if (state.societyNote.trim()) {
    voiceItems.push({ id: 'v_society', source: 'من البيئة والمجتمع', text: state.societyNote.trim() });
  } else if (state.societyTags.length > 0) {
    voiceItems.push({ id: 'v_society_tag', source: 'من البيئة والمجتمع', text: state.societyTags.slice(0, 2).join(' · ') });
  }
  if (state.womenNote.trim()) {
    voiceItems.push({ id: 'v_women', source: 'من كلام النساء', text: state.womenNote.trim() });
  } else if (state.womenTags.length > 0) {
    voiceItems.push({ id: 'v_women_tag', source: 'من كلام النساء', text: state.womenTags.slice(0, 2).join(' · ') });
  }
  if (state.arousalTriggerNote.trim()) {
    voiceItems.push({ id: 'v_trigger', source: 'من كتابتكِ الصريحة', text: state.arousalTriggerNote.trim() });
  }
  if (voiceItems.length === 0) {
    voiceItems.push({ id: 'v_myth_1', source: `فكرة شائعة عن ${topBrake.def.label}`, text: topBrake.def.mythClaim });
    if (topThreeBrakes[1]) {
      voiceItems.push({ id: 'v_myth_2', source: `فكرة شائعة عن ${topThreeBrakes[1].def.label}`, text: topThreeBrakes[1].def.mythClaim });
    }
  }

  // 9. Strictly separate Imagery ceiling (real + fantasy, default 1) from Practical Action ceiling (real ONLY, default 0!)
  const realTiers = INTEREST_SPECTRUM_OPTIONS.filter(
    (o) => state.interestChoices[o.id] === 'real'
  ).map((o) => o.tier);
  const imageryTiers = INTEREST_SPECTRUM_OPTIONS.filter(
    (o) => state.interestChoices[o.id] === 'real' || state.interestChoices[o.id] === 'fantasy'
  ).map((o) => o.tier);

  const recommendedMaxTier = (
    state.pickedNoneAll ? 1 : imageryTiers.length > 0 ? Math.max(...imageryTiers) : 1
  ) as 0 | 1 | 2 | 3 | 4;

  const recommendedActionTier = (
    state.pickedNoneAll || state.undecidedSteps.q_interests
      ? 0
      : realTiers.length > 0
        ? Math.max(...realTiers)
        : 0
  ) as 0 | 1 | 2 | 3 | 4;

  // 10. Actionable 15-Minute First-Step Micro-Plan (STRICTLY respects real-only choices — never extrapolates from fantasy or silence!)
  const firstNightPlan =
    partnerSafetyLevel === 'needs_talk'
      ? [
          { minute: 'د ١–٥', title: 'اتفاق هادئ خارج غرفة النوم', detail: 'الاتفاق الصريح أن كلمة «توقّف» أو «أبطأ» تُنفَّذ فوراً دون زعل أو إقناع.' },
          { minute: 'د ٦–١٠', title: 'اختبار الثقة عملياً', detail: 'الاكتفاء بمساج دافئ للظهر والكتفين وتجربة توجيهه بالصوت («أبطأ هنا / اثبت»).' },
          { minute: 'د ١١–١٥', title: 'تقييم مريح وعناق', detail: 'مشاركة ما أراحكِ فعلاً دون الانتقال لأي خطوة إضافية في نفس الليلة.' },
        ]
      : state.pickedNoneAll
        ? [
            { minute: 'خطوة ١', title: 'حوار واضح ولطيف', detail: 'إخباره بهدوء أن هذا المسار خارج راحتكِ حالياً مع إبراز ما تحبّينه فعلاً معه.' },
            { minute: 'خطوة ٢', title: 'تعزيز البدائل الممتعة', detail: 'التركيز على اللمس والدفء والمديح الذي يمنحكِ راحة واستمتاعاً حقيقيين.' },
            { minute: 'خطوة ٣', title: 'مراجعة حرة لاحقاً', detail: 'حدودكِ ملككِ بالكامل — لكِ حرية إبقائها كما هي دائماً.' },
          ]
        : recommendedActionTier === 0
          ? [
              { minute: 'خطوة ١', title: 'لا توصية بتطبيق عملي الآن', detail: 'لم تختاري أي خطوة ضمن «أجرّبه واقعياً» (وقد تكون اختياراتكِ في مساحة الخيال أو لم تُحسم بعد).' },
              { minute: 'خطوة ٢', title: 'حوار دافئ بدون التزام', detail: 'إذا رغبتِ، يمكنكِ الاكتفاء بالحديث الهادئ أو القرب المعتاد دون أي خطوة إضافية.' },
              { minute: 'خطوة ٣', title: 'التحرّك فقط عند اختياركِ الصريح', detail: 'يمكنكِ إعادة التقييم لاحقاً متى شئتِ، وبقاء الأمر نظرياً أو في الخيال قرار مكتمل ومحترم.' },
            ]
          : recommendedActionTier === 1
            ? [
                { minute: 'د ١–٣', title: 'تهيئة هادئة ومريحة', detail: 'إضاءة دافئة وخصوصية كاملة مع تذكير واضح أن الإيقاع بيدكِ.' },
                { minute: 'د ٤–١٠', title: 'المديح والمساج الخارجي', detail: 'الاكتفاء بما اخترتِه فقط: المديح الصريح والهمس أو مساج الزيت الدافئ ببطء.' },
                { minute: 'د ١١–١٥', title: 'التوقّف في قمة الراحة', detail: 'ختام دافئ دون الانتقال لأي خطوة لم تختاريها صراحةً.' },
              ]
            : [
                { minute: 'د ١–٣', title: 'التحضير وراحة البال', detail: 'إضاءة دافئة، دُشّ خارجي سريع، منشفة قريبة، ومزلق دافئ مع تذكير بكلمة التوقّف.' },
                { minute: 'د ٤–٩', title: 'الدفء والبطء الخارجي', detail: 'البدء بالمديح الصريح ومساج الزيت الدافئ على الظهر والفخذين مع زفير طويل.' },
                { minute: 'د ١٠–١٥', title: 'خطوة واحدة فقط ممّا اخترتِه', detail: 'لمسة خارجية ناعمة فقط بناءً على اختياركِ الصريح، وإيقاع تضبطه يدكِ — والتوقّف فوراً عند أي انزعاج.' },
              ];

  const anchorLabel = state.anchorWord.trim() || 'أمان';
  const partnerOpeners: Readonly<Record<OpenerTone, string>> = {
    calm: `حبيبي، أحب أشاركك شيء يهمّني بصراحة هادئة: عملت اليوم جلسة وعي خاصة وفهمت حدودي أكثر. يسعدني جداً اهتمامك، وأكثر شيء يريحني هو البطء الكامل وأن أستخدم كلمة «${anchorLabel}» لو احتجت نهدّي أو نوقف بدون أي ضغط.`,
    warm: `أحب نظرتك وإعجابك فيني جداً… واليوم اكتشفت إني أرتاح وأستمتع أكثر بكثير لما نبدأ بدفء وبطء وإضاءة هادية وتكون قيادة الإيقاع بيدي. إذا سمعتني أقول «${anchorLabel}» معناها خذ نفسك معي وخلّينا على مهلنا.`,
    direct: `خلّينا نكون واضحين عشان نستمتع براحة تامة: عندي فضول لخطوات محدّدة على السطح وبشروط بسيطة — مزلق دافئ، فصل تام بين المسارين، إيقاع بطيء، وتوقّف فوري عند كلمة «${anchorLabel}» بدون أي نقاش.`,
  };

  // 11. Explicit 4-State Separation Profile (NEVER coerced to 1/10 when skipped!)
  const quadProfile = QUAD_STATE_DEFS.map((def) => ({
    key: def.key,
    label: def.label,
    sub: def.sub,
    score:
      state.pickedNoneAll || state.undecidedSteps.q_quad_states
        ? null
        : state.quadTouched[def.key]
          ? state.quadStates[def.key]
          : null,
  }));

  // 12. Subjective vs Objective Knowledge + Confidence Gap (fair denominator = factAnswered!)
  const factTotal = MYTH_QUIZ_CARDS.length;
  const factAnswered = MYTH_QUIZ_CARDS.filter((c) => typeof state.mythQuizAnswers[c.id] === 'boolean').length;
  const factCorrect = MYTH_QUIZ_CARDS.filter((c) => state.mythQuizAnswers[c.id] === c.isFact).length;
  const selfScore10 = state.knowledgeSelfTouched && !state.undecidedSteps.q_knowledge_check ? state.knowledgeSelfScore : null;
  const selfPct = selfScore10 !== null ? selfScore10 * 10 : null;
  const factPct = factAnswered > 0 ? Math.round((factCorrect / factAnswered) * 100) : null;
  const confidence10 = state.knowledgeConfidenceTouched && !state.undecidedSteps.q_knowledge_check ? state.knowledgeConfidence : null;

  let knowledgeLabel = 'لم يُستكمل الفحص المعرفي';
  let knowledgeNote = 'يمكنكِ العودة لبطاقات «حقيقة أم اعتقاد شائع» في أي وقت لمقارنة معلوماتكِ.';
  if (factAnswered === 1) {
    knowledgeLabel = factCorrect === 1 ? 'بداية دقيقة (بطاقة واحدة فقط)' : 'بطاقة واحدة مجابة — أكملي للمقارنة';
    knowledgeNote = `أجبتِ عن بطاقة واحدة فقط من أصل ${toAr(factTotal)} (${toAr(factCorrect)} صحيحة). أكملي بطاقتين على الأقل لمقارنة دقيقة مع تقديركِ.`;
  } else if (factPct !== null && selfPct !== null && factAnswered >= 2) {
    const gap = selfPct - factPct;
    if (gap >= 25) {
      knowledgeLabel = 'فجوة معرفية لطيفة تستحق المراجعة';
      knowledgeNote = `قدّرتِ معرفتكِ بـ ${toAr(selfScore10 as number)}/١٠، بينما أظهرت البطاقات ${toAr(factCorrect)} من ${toAr(factAnswered)} إجابات دقيقة — ليست إدانة إطلاقاً، بل فرصة سريعة لتصحيح معلومات منتشرة.`;
    } else if (gap <= -25) {
      knowledgeLabel = 'معرفتكِ الفعلية أعلى مما توقّعتِ';
      knowledgeNote = `أجبتِ بدقة على ${toAr(factCorrect)} من ${toAr(factAnswered)} رغم تقديركِ المتواضع (${toAr(selfScore10 as number)}/١٠) — لديكِ وعي عملي جيّد بالفعل.`;
    } else if (factPct >= 75) {
      knowledgeLabel = 'معرفة متماسكة ودقيقة';
      knowledgeNote = `تطابق ممتاز بين تقديركِ (${toAr(selfScore10 as number)}/١٠) وإجاباتكِ (${toAr(factCorrect)} من ${toAr(factAnswered)}).`;
    } else {
      knowledgeLabel = 'وضوح صادق بمساحة للتعلّم';
      knowledgeNote = `تقديركِ (${toAr(selfScore10 as number)}/١٠) قريب من نتيجة البطاقات (${toAr(factCorrect)} من ${toAr(factAnswered)}) — البطاقات العلمية بالأسفل تغطّي ما تحتاجينه.`;
    }
  } else if (factPct !== null && factAnswered >= 2) {
    knowledgeLabel = `أجبتِ بدقة على ${toAr(factCorrect)} من ${toAr(factAnswered)}`;
    knowledgeNote = 'فصل المعلومة الدقيقة عن الاعتقاد الشائع يخفّض كثيراً من التوتر غير الضروري.';
  }

  const knowledgeGap: KnowledgeGapSummary = {
    selfScore10,
    selfPct,
    factCorrect,
    factTotal,
    factAnswered,
    factPct,
    confidence10,
    label: knowledgeLabel,
    note: knowledgeNote,
  };

  // 13. Neutral Undecided / Skipped Sanctuary List
  const undecidedList = (Object.entries(state.undecidedSteps) as [QuestionStepId, UndecidedReason | undefined][])
    .filter(([, reason]) => Boolean(reason))
    .map(([stepId, reason]) => ({
      stepId,
      stepLabel: STEP_SHORT_LABELS[stepId],
      reason: reason as UndecidedReason,
      reasonLabel: UNDECIDED_LABELS[reason as UndecidedReason],
    }));

  // 14. Heritage Impact (combined beliefs & social, 1..10)
  const beliefsScore = sortedBrakes.find((b) => b.def.key === 'beliefs')?.score ?? 3;
  const socialScore = sortedBrakes.find((b) => b.def.key === 'social')?.score ?? 3;
  const heritageImpactScore10 = Math.round((beliefsScore + socialScore) / 2);

  // 15. Respected "Leave as is" boundaries — ONLY active when barrier score is still >= 7!
  const activeScoreMap = sortedBrakes.reduce<Partial<Record<BrakeKey, number>>>(
    (acc, item) => ({ ...acc, [item.def.key]: item.score }),
    {}
  );
  const activeHighFollowUps = (Object.entries(state.barrierFollowUps) as [BrakeKey, BarrierFollowUpRecord | undefined][])
    .filter(([key, rec]) => Boolean(rec) && (activeScoreMap[key] ?? 0) >= 7);

  const respectedBoundaries = activeHighFollowUps
    .filter(([, rec]) => rec?.reviewChoice === 'leave_as_is')
    .map(([key, rec]) => {
      const def = BRAKE_DEFINITIONS.find((b) => b.key === key);
      return {
        key,
        label: def?.label ?? key,
        sourceLabel: rec?.source ? BARRIER_SOURCE_LABELS[rec.source] : null,
      };
    });

  // 16. Explainable branching audit notes
  const branchAuditNotes: string[] = [];
  if (state.pastExperience === 'uncomfortable' && !state.undecidedSteps.q_history) {
    branchAuditNotes.push('فُتح سؤال أسباب الانزعاج لأنكِ أشرتِ لمحاولة سابقة غير مريحة.');
  }
  if (state.pickedNoneAll) {
    branchAuditNotes.push('اختُصرت أسئلة الرباعية والبارد/الحار احتراماً لاختياركِ أن شيئاً منها لا يشدّكِ حالياً.');
  }
  if (state.valueLine === 'all_guilt' && !state.undecidedSteps.q_value_vs_guilt) {
    branchAuditNotes.push('فُتح سؤال مصدر الذنب لتمييز القناعة الواعية عن صوت التربية القديمة.');
  }
  if (activeHighFollowUps.length > 0) {
    branchAuditNotes.push('ظهرت متابعة المصدر والمراجعة للحواجز التي وصلت شدّتها إلى ٧/١٠ أو أكثر.');
  }

  // 17. Descriptive "What it shows" vs Ethical "What CANNOT be assumed"
  const cScore = quadProfile.find((q) => q.key === 'curiosity')?.score;
  const fScore = quadProfile.find((q) => q.key === 'fantasy')?.score;
  const dScore = quadProfile.find((q) => q.key === 'desire')?.score;
  const rScore = quadProfile.find((q) => q.key === 'readiness')?.score;

  const whatItShows: string[] = [];
  const cannotAssume: string[] = [];

  if (!hasAnySignal) {
    whatItShows.push('لم تُسجَّل إجابات كافية بعد لرسم مؤشرات دقيقة.');
    cannotAssume.push('غياب الإجابات أو التخطي لا يُفسَّر كرفضٍ ولا كرغبة.');
  } else {
    if (cScore !== null && cScore !== undefined && rScore !== null && rScore !== undefined && cScore - rScore >= 3) {
      whatItShows.push(`فضولكِ للمعرفة (${toAr(cScore)}/١٠) أعلى بوضوح من استعدادكِ للتجربة (${toAr(rScore)}/١٠).`);
      cannotAssume.push('لا يجوز استنتاج أن ارتفاع الفضول يعني رغبة خفيّة أو موافقة على التنفيذ.');
    }
    if (fScore !== null && fScore !== undefined && (rScore ?? 0) <= 4 && fScore >= 6) {
      whatItShows.push(`المساحة التخيّلية حاضرة لديكِ (${toAr(fScore)}/١٠) بشكل مستقل عن التطبيق الواقعي.`);
      cannotAssume.push('الخيال الذهني لا يعني بالضرورة الرغبة في تحويل الفكرة إلى واقع.');
    }
    if (state.touchReaction === 'lean_in' || state.touchReaction === 'shy_happy') {
      whatItShows.push('تستقبلين إعجاب زوجكِ ونظرته بدفء أو سعادة داخلية.');
      cannotAssume.push('حبّ إعجاب الزوج بجمال جسدكِ لا يعني الموافقة على كل ممارسة.');
    }
    if (heritageImpactScore10 >= 6) {
      whatItShows.push(`أثر الموروث وكلام المحيط واضح في إجاباتكِ (${toAr(heritageImpactScore10)}/١٠).`);
      cannotAssume.push('وجود أثر للموروث لا يعني أنكِ مُلزمة بتغييره أو أن رغبتكِ يجب أن ترتفع.');
    }
    if (undecidedList.length > 0) {
      whatItShows.push(`تركتِ ${toAr(undecidedList.length)} مساحة دون حسم أو بتخطي محايد.`);
      cannotAssume.push('التخطي أو «لم أفكر بهذا» لا يُفسَّر كرفضٍ ولا كقبول.');
    }
    if (whatItShows.length === 0) {
      whatItShows.push(`محرّك الفضول ${toAr(excitementScore)}٪ مقابل كابح الحماية ${toAr(brakeScore)}٪، وأعلى حاجز هو «${topBrake.def.label}».`);
    }
    if (cannotAssume.length === 0) {
      cannotAssume.push('نجاح هذه الجلسة يُقاس بوضوحكِ وحريّة اختياركِ — لا برفع درجة الجرأة أو الرغبة.');
    }
  }

  // Extra cross-indicator contrast note if curiosity high vs desire low
  if (cScore !== null && cScore !== undefined && dScore !== null && dScore !== undefined && cScore >= 7 && dScore <= 4) {
    contradictions.push(
      `فصلٌ دقيق: الفضول المعرفي مرتفع (${toAr(cScore)}/١٠) بينما الرغبة الشخصية منخفضة (${toAr(dScore)}/١٠) — تباين طبيعي لا تناقض.`
    );
  }

  // Per-dimension completeness & confidence (skipped inputs never count as answered)
  const makeComp = (
    key: DimensionCompletenessItem['key'],
    label: string,
    answered: number,
    total: number
  ): DimensionCompletenessItem => {
    const clamped = Math.max(0, Math.min(total, answered));
    const pct = total > 0 ? Math.round((clamped / total) * 100) : 0;
    const confidence: DimensionCompletenessItem['confidence'] =
      pct >= 75 ? 'high' : pct >= 40 ? 'partial' : 'low';
    return { key, label, answered: clamped, total, pct, confidence };
  };

  const quadAnswered = state.undecidedSteps.q_quad_states
    ? 0
    : quadProfile.filter((q) => q.score !== null).length;
  const interestsAnswered = state.undecidedSteps.q_interests
    ? 0
    : state.pickedNoneAll
      ? INTEREST_SPECTRUM_OPTIONS.length
      : Object.keys(state.interestChoices).length;
  const brakesAnswered =
    (state.undecidedSteps.q_top3_rank ? 0 : Math.min(3, state.topThreeRanked.length)) +
    (state.undecidedSteps.q_top3_scores ? 0 : Math.min(3, Object.keys(state.touchedBrakes).length));
  const heritageAnswered =
    (!state.undecidedSteps.q_society &&
    (state.societyTags.length > 0 || state.societyNote.trim().length > 0)
      ? 1
      : 0) +
    (!state.undecidedSteps.q_women &&
    (state.womenTags.length > 0 || state.womenNote.trim().length > 0)
      ? 1
      : 0) +
    (!state.undecidedSteps.q_axis_ownership && state.ownershipTouched ? 1 : 0);
  const knowledgeAnswered = state.undecidedSteps.q_knowledge_check
    ? 0
    : knowledgeGap.factAnswered;
  const partnerAnswered =
    (!state.undecidedSteps.q_partner_trust && state.partnerTrust !== null ? 1 : 0) +
    (!state.undecidedSteps.q_partner_talk && state.partnerTalkStyle !== null ? 1 : 0);

  const dimensionCompleteness: DimensionCompletenessItem[] = [
    makeComp('quad', 'الحالات الأربع', quadAnswered, 4),
    makeComp('interests', 'طيف الاهتمام', interestsAnswered, INTEREST_SPECTRUM_OPTIONS.length),
    makeComp('brakes', 'الحواجز والترتيب', brakesAnswered, 6),
    makeComp('heritage', 'الموروث والمحيط', heritageAnswered, 3),
    makeComp('knowledge', 'التحقق المعرفي', knowledgeAnswered, knowledgeGap.factTotal),
    makeComp('partner', 'أمان الحوار مع الشريك', partnerAnswered, 2),
  ];

  const totalAnsweredAll = dimensionCompleteness.reduce((sum, d) => sum + d.answered, 0);
  const totalPossibleAll = dimensionCompleteness.reduce((sum, d) => sum + d.total, 0);
  const overallCompletenessPct =
    totalPossibleAll > 0 ? Math.round((totalAnsweredAll / totalPossibleAll) * 100) : 0;

  // Transparent "Why did this result appear?" explanations strictly grounded in user inputs
  const realSelectedLabels = INTEREST_SPECTRUM_OPTIONS.filter(
    (opt) => state.interestChoices[opt.id] === 'real'
  ).map((opt) => opt.label);
  const fantasySelectedLabels = INTEREST_SPECTRUM_OPTIONS.filter(
    (opt) => state.interestChoices[opt.id] === 'fantasy'
  ).map((opt) => opt.label);

  const partnerSafetyLabel =
    partnerSafetyLevel === 'high'
      ? 'مرتفع (توقف فوري ومطمئن)'
      : partnerSafetyLevel === 'moderate'
        ? 'متوسط أو لم يُختبَر بعد'
        : partnerSafetyLevel === 'needs_talk'
          ? 'يحتاج اتفاقاً واضحاً قبل أي خطوة'
          : 'غير محدّد (لم تُجيبي أو تخطّيتِ السؤال)';

  const whyThisResult: ResultExplanationItem[] = [
    {
      id: 'profile',
      title: 'لماذا ظهر هذا النمط؟',
      conclusion: profileTitle,
      basis: [
        `اكتمال المدخلات الكلي: ${toAr(overallCompletenessPct)}٪ (${toAr(totalAnsweredAll)} من ${toAr(totalPossibleAll)} مدخل).`,
        `محرّك الفضول التقديري: ${toAr(excitementScore)}٪ مقابل كابح الحماية: ${toAr(brakeScore)}٪.`,
        undecidedList.length > 0
          ? `تم احترام ${toAr(undecidedList.length)} خطوة متخطّاة أو غير محسومة دون احتسابها كرفض أو قبول.`
          : 'لم تُسجَّل خطوات متخطّاة في هذه الجلسة.',
      ],
    },
    {
      id: 'action_tier',
      title: 'لماذا ظهرت خطة الليلة بهذا المستوى؟',
      conclusion:
        recommendedActionTier === 0
          ? 'المستوى ٠ — لا توصية بتطبيق عملي الآن'
          : `المستوى ${toAr(recommendedActionTier)} — مبني على اختياركِ الواقعي فقط`,
      basis: [
        realSelectedLabels.length > 0
          ? `خيارات «أرغب بتجربتها واقعياً»: ${realSelectedLabels.join('، ')}.`
          : 'لم تحدّدي أي خيار ضمن «أرغب بتجربتها واقعياً»، لذا لم يقترح المحرك خطوات عملية.',
        fantasySelectedLabels.length > 0
          ? `خيارات «خيال فقط» (${fantasySelectedLabels.join('، ')}) استُبعدت تماماً من الخطة العملية واستُخدمت لسقف التخيّل فقط.`
          : 'لم تُختَر عناصر ضمن «خيال فقط».',
      ],
    },
    {
      id: 'partner_safety',
      title: 'كيف حُدّد مستوى أمان الشريك؟',
      conclusion: partnerSafetyLabel,
      basis: [
        state.undecidedSteps.q_partner_trust
          ? 'تم تخطي سؤال «الثقة في التوقف الفوري»، فأبقى المحرك الحالة «غير محدّد» دون افتراض أمان مرتفع.'
          : state.partnerTrust
            ? `إجابتكِ في سؤال ردّ فعل الشريك عند التوقف هي المصدر الوحيد لهذا المؤشر.`
            : 'لم تُجيبي على سؤال الثقة في التوقف بعد، فبقي المؤشر «غير محدّد».',
      ],
    },
    {
      id: 'top_barrier',
      title: 'لماذا تصدّر هذا الحاجز؟',
      conclusion:
        brakesAnswered > 0
          ? `«${topBrake.def.label}» (${toAr(topBrake.score)}/١٠)`
          : 'لم تُقيَّم الحواجز بعد',
      basis: [
        state.topThreeRanked.length > 0
          ? `رتّبتِ ${toAr(state.topThreeRanked.length)} حواجز كأولوية.`
          : 'لم ترتّبي أهم ٣ حواجز بعد.',
        Object.keys(state.touchedBrakes).length > 0
          ? `قيّمتِ شدة ${toAr(Object.keys(state.touchedBrakes).length)} حواجز بالدرجات.`
          : 'لم تضبطي درجات شدة الحواجز بعد.',
      ],
    },
  ];

  return {
    profileId,
    profileTitle,
    profileTagline,
    profileSummary,
    excitementScore,
    brakeScore,
    partnerSafetyLevel,
    coldHotInsight,
    sortedBrakes,
    topThreeBrakes,
    tenseExcitingWords,
    implicitGaps: implicitGaps.slice(0, 3),
    detectedThemes,
    contradictions,
    voiceItems,
    recommendedMaxTier,
    recommendedActionTier,
    firstNightPlan,
    partnerOpeners,
    hadPastPain: state.pastExperience === 'uncomfortable',
    quadProfile,
    knowledgeGap,
    undecidedList,
    heritageImpactScore10,
    whatItShows,
    cannotAssume,
    respectedBoundaries,
    branchAuditNotes,
    dimensionCompleteness,
    overallCompletenessPct,
    whyThisResult,
  };
}

export {
  appendProtocolHistory,
  clearProtocolDraft,
  DRAFT_KEY,
  HISTORY_KEY,
  normalizeProtocolDraft,
  normalizeProtocolHistory,
  PROTOCOL_STORAGE_SCHEMA_VERSION,
  readProtocolDraft,
  readProtocolHistory,
  saveProtocolDraft,
  saveProtocolHistory,
  VAULT_KEY,
  wipeAllProtocolData,
} from './protocolStorage';
