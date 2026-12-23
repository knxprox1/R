/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 5: Stage 4 «حلبة الجنون» Complete Catalog
 *          4 Wings · 9 Tracks · 27 Drills (D1.1–D9.3) · 10 Non-Text Templates (T1–T10)
 *
 * Strictly enforces:
 * - 100% Solo-Only for the wife (zero partner screens or shared tasks)
 * - 100% Living Room-Voice Arabic (zero English tokens, zero cold clinical jargon)
 * - Zero gamification (no XP, no streaks, no numeric grades)
 * - Hard clinical safety metadata (Trauma Guard, Full-Stop, Outer-Only scoping)
 */

import type {
  ArenaTemplateId,
  ArenaTrackId,
  ArenaWingId,
  DrillId,
  EscalationLevel,
  FingerprintSlotId,
} from './types.ts';

export interface ArenaWingDefinition {
  id: ArenaWingId;
  order: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  trackIds: readonly ArenaTrackId[];
}

export interface ArenaTrackDefinition {
  id: ArenaTrackId;
  wingId: ArenaWingId;
  order: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  title: string;
  goal: string;
  drillIds: readonly [DrillId, DrillId, DrillId];
}

export interface T1SorterConfig {
  kind: 'T1';
  buckets: readonly [
    { id: string; label: string },
    { id: string; label: string },
    { id: string; label: string },
  ];
  cards: readonly { id: string; text: string; outerOnlySafe?: boolean }[];
}

export interface T2ToneConfig {
  kind: 'T2';
  prompt: string;
  levels: readonly [
    { level: 1; label: string; phrase: string },
    { level: 2; label: string; phrase: string },
    { level: 3; label: string; phrase: string },
  ];
}

export interface T3PartsConfig {
  kind: 'T3';
  protectorPrompt: string;
  protectorNeeds: readonly string[];
  bridgeChoices: readonly string[];
}

export interface T4PacerConfig {
  kind: 'T4';
  inhaleSeconds: 4;
  exhaleSeconds: 6;
  targetCycles: number;
  jawPelvisCue: string;
  silentModeCue: string;
  pauseWindowNote?: string;
}

export interface T5ExposureConfig {
  kind: 'T5';
  exhaleSeconds: 6;
  items: readonly { id: string; label: string; revealText: string; outerOnlySafe?: boolean }[];
}

export interface T6MapConfig {
  kind: 'T6';
  mode: 'tension-zones' | 'sensory-continuum';
  instruction: string;
  zones?: readonly { id: string; label: string; hint: string }[];
}

export interface T7BuilderConfig {
  kind: 'T7';
  hydrateFromStage2: boolean;
  instruction: string;
  defaultChips: readonly string[];
}

export interface T8SafetyConfig {
  kind: 'T8';
  prepTitle: string;
  prepItems: readonly string[];
  aftercareTitle: string;
  aftercareItems: readonly string[];
  showMedicalWarning?: boolean;
}

export interface T9BoundaryConfig {
  kind: 'T9';
  scenarios: readonly {
    id: string;
    title: string;
    suggestedPhrases: readonly string[];
  }[];
  includeSilentSignal: boolean;
  silentSignalOptions?: readonly string[];
}

export interface T10NoteConfig {
  kind: 'T10';
  heading: string;
  placeholder: string;
  skipLabel: string;
}

export type DrillTemplateConfig =
  | T1SorterConfig
  | T2ToneConfig
  | T3PartsConfig
  | T4PacerConfig
  | T5ExposureConfig
  | T6MapConfig
  | T7BuilderConfig
  | T8SafetyConfig
  | T9BoundaryConfig
  | T10NoteConfig;

export interface ArenaDrillDefinition {
  id: DrillId;
  trackId: ArenaTrackId;
  wingId: ArenaWingId;
  orderInTrack: 1 | 2 | 3;
  title: string;
  goalLine: string;
  prepHint: string;
  durationMinutes: number;
  level: EscalationLevel;
  primaryTemplate: ArenaTemplateId;
  secondaryTemplate?: ArenaTemplateId;
  fingerprintSlot: FingerprintSlotId | 'ALL';
  blockedByTrauma?: boolean;
  blockedByFullStop?: boolean;
  outerOnlyAdapted?: boolean;
  excludesReligiousFullStop?: boolean;
  config: DrillTemplateConfig;
  secondaryConfig?: DrillTemplateConfig;
  optionalNotePrompt?: string;
}

// ── 4 Collapsible Wings ──────────────────────────────────────────────────────

export const ARENA_WINGS: readonly ArenaWingDefinition[] = [
  {
    id: 'W1',
    order: 1,
    title: 'الجناح الأول: مصالحة الداخل وتهدئة الخجل',
    subtitle: 'فصل الأصوات الموروثة، إيقاف المراقبة من الخارج، وفكّ قفل الفكّ والصوت.',
    trackIds: ['track-1', 'track-2'],
  },
  {
    id: 'W2',
    order: 2,
    title: 'الجناح الثاني: امتلاك اللغة والخيال الحر',
    subtitle: 'سلّم لغوي مريح وفق إيقاعكِ، ومسرح خيال حر بلا أي إلزام بالواقع.',
    trackIds: ['track-3', 'track-4'],
  },
  {
    id: 'W3',
    order: 3,
    title: 'الجناح الثالث: هندسة الجسد والأعصاب والسلامة',
    subtitle: 'تحرير المكابح البيئية، تهدئة الحوض والتنفس، الطيف الحسي، والرعاية اللاحقة.',
    trackIds: ['track-5', 'track-6', 'track-7'],
  },
  {
    id: 'W4',
    order: 4,
    title: 'الجناح الرابع: امتلاك الصوت والدمج التطبيقي',
    subtitle: 'صياغة حدودكِ وإشارات أمانكِ بمفردكِ، وتحديات مركّبة تتوّج بصمتكِ الشخصية.',
    trackIds: ['track-8', 'track-9'],
  },
] as const;

// ── 9 Specialized Tracks ─────────────────────────────────────────────────────

export const ARENA_TRACKS: readonly ArenaTrackDefinition[] = [
  {
    id: 'track-1',
    wingId: 'W1',
    order: 1,
    title: 'المسار ١: حوار الأجزاء الداخلية ومختبر الموروثات',
    goal: 'مصالحة الجزء الحارس والجزء الحر وفرز الأفكار بوضوح هادئ.',
    drillIds: ['D1.1', 'D1.2', 'D1.3'],
  },
  {
    id: 'track-2',
    wingId: 'W1',
    order: 2,
    title: 'المسار ٢: التحرر من الخجل، كسر المراقبة، وإطلاق الصوت',
    goal: 'تمييز الخجل المجمّد، العودة لإحساس الجلد، وإرخاء الفك والصوت.',
    drillIds: ['D2.1', 'D2.2', 'D2.3'],
  },
  {
    id: 'track-3',
    wingId: 'W2',
    order: 3,
    title: 'المسار ٣: السلّم اللغوي والمزاوجة التنفسية',
    goal: 'توسيع مفرداتكِ الحميمية باختياركِ مع الحفاظ على هدوء النفس والفك.',
    drillIds: ['D3.1', 'D3.2', 'D3.3'],
  },
  {
    id: 'track-4',
    wingId: 'W2',
    order: 4,
    title: 'المسار ٤: استوديو الخيال والتصور الحميمي',
    goal: 'بناء مشاهدكِ الحرة وحماية الفصل الواضح بين الخيال والاستعداد الواقعي.',
    drillIds: ['D4.1', 'D4.2', 'D4.3'],
  },
  {
    id: 'track-5',
    wingId: 'W3',
    order: 5,
    title: 'المسار ٥: تحرير المكابح البيئية والتهيئة الشخصية',
    goal: 'تصميم أجواء دافئة تطفئ التوتر النهاري وتفتح باب السخونة بهدوء.',
    drillIds: ['D5.1', 'D5.2', 'D5.3'],
  },
  {
    id: 'track-6',
    wingId: 'W3',
    order: 6,
    title: 'المسار ٦: مختبر التنفس ومحور الفك-الحوض والذاكرة الجسدية',
    goal: 'رصد بؤر الشدّ والتجمّد وتدريب الجسد على إذابة القفل بأمان.',
    drillIds: ['D6.1', 'D6.2', 'D6.3'],
  },
  {
    id: 'track-7',
    wingId: 'W3',
    order: 7,
    title: 'المسار ٧: الطيف الحسي، التزامن الأمامي، السلامة، وما بعد اللقاء',
    goal: 'رسم خريطتكِ الحسية، تثبيت قواعد الوقاية الطبية، وحفظ الدقائق الـ ١٥ التالية.',
    drillIds: ['D7.1', 'D7.2', 'D7.3'],
  },
  {
    id: 'track-8',
    wingId: 'W4',
    order: 8,
    title: 'المسار ٨: مختبر امتلاك الصوت وصياغة الحدود والطلبات',
    goal: 'التدرّب الفردي الكامل على صياغة الرفض والإبطاء والإشارة الصامتة بلا اعتذار.',
    drillIds: ['D8.1', 'D8.2', 'D8.3'],
  },
  {
    id: 'track-9',
    wingId: 'W4',
    order: 9,
    title: 'المسار ٩: مختبر الدمج التطبيقي والبصمة الشخصية',
    goal: 'تحديات مركّبة تجمع التنفس والحدود والتهيئة لتتويج بصمتكِ المتكاملة.',
    drillIds: ['D9.1', 'D9.2', 'D9.3'],
  },
] as const;

// ── Complete 27-Drill Production Matrix (D1.1 – D9.3) ────────────────────────

export const ARENA_DRILLS: readonly ArenaDrillDefinition[] = [
  // ── Track 1 ────────────────────────────────────────────────────────────────
  {
    id: 'D1.1',
    trackId: 'track-1',
    wingId: 'W1',
    orderInTrack: 1,
    title: 'تسمية «الجزء الحارس» وتقدير وظيفته',
    goalLine: 'الإصغاء للجزء الذي يحميكِ من الألم أو الحرج وبناء جسر هادئ معه دون صراع.',
    prepHint: 'أرخي كتفيكِ للحظة، وتعاملي مع الحذر الداخلي كحارسٍ يريد سلامتكِ لا كعدو.',
    durationMinutes: 2,
    level: 'L1',
    primaryTemplate: 'T3',
    fingerprintSlot: 'brakes_autonomic',
    config: {
      kind: 'T3',
      protectorPrompt: 'حين تقترب الفكرة، ما الذي يحاول «الجزء الحارس» في داخلكِ حمايتكِ منه تحديداً؟',
      protectorNeeds: [
        'يحاول حمايتي من ألم جسدي مفاجئ أو استعجال لا أتحكم فيه.',
        'يحاول حمايتي من شعور بالذنب أو الندم في صباح اليوم التالي.',
        'يحاول حمايتي من الحرج أو أن أبدو بصورة لا تشبهني.',
        'يحاول حمايتي من أن أوافق مجاملةً على حساب راحتي الحقيقية.',
      ],
      bridgeChoices: [
        'أقدّر حرصكِ عليّ؛ لن أتخذ أي خطوة إلا بإرادتي الكاملة وبصفر ألم.',
        'شكراً لتحذيركِ؛ من حقي أن أفهم وأتساءل دون أن أُلزم نفسي بأي فعل.',
        'أعدكِ أن زر التوقف الفوري سيظل في يدي وحدي في كل لحظة.',
      ],
    },
  },
  {
    id: 'D1.2',
    trackId: 'track-1',
    wingId: 'W1',
    orderInTrack: 2,
    title: 'فرز الفكرة: حقيقة أم عُرف أم انطباع خائف؟',
    goalLine: 'فصل الأفكار الموروثة إلى أصلها الحقيقي دون المساس بقناعاتكِ الدينية المستقرة.',
    prepHint: 'اختاري مكان كل عبارة وفق ما ترينه الآن بصدق وهدوء.',
    durationMinutes: 2,
    level: 'L3',
    primaryTemplate: 'T1',
    fingerprintSlot: 'pattern_evolution',
    excludesReligiousFullStop: true,
    config: {
      kind: 'T1',
      buckets: [
        { id: 'fact-conviction', label: 'قناعة واعية أتمسّك بها' },
        { id: 'social-habit', label: 'عُرف اجتماعي موروث' },
        { id: 'fear-imprint', label: 'انطباع خائف قابل للمراجعة' },
      ],
      cards: [
        { id: 'c1', text: 'مجرد الفضول لفهم جسدي لا يعني قلة حياء.' },
        { id: 'c2', text: 'الصمت الدائم عن الراحة والحدود يحفظ العلاقة.' },
        { id: 'c3', text: 'كل اقتراب من المنطقة الخلفية يؤدي بالضرورة إلى ألم.' },
        { id: 'c4', text: 'الاستمتاع باللمس الخارجي فقط تجربة مكتملة ومشروعة.' },
        { id: 'c5', text: 'مراجعة فكرة قديمة تعني تلقائياً الموافقة على تطبيقها.' },
      ],
    },
  },
  {
    id: 'D1.3',
    trackId: 'track-1',
    wingId: 'W1',
    orderInTrack: 3,
    title: 'مختبر الشرط المضاد وكسر المعيار المزدوج',
    goalLine: 'اختبار الفكرة بسؤال عادل يُعيد لكِ سيادتكِ وحقكِ المتكافئ في الفهم والاختيار.',
    prepHint: 'اختاري الصوت القديم الذي يضغط عليكِ، ثم الصياغة الحرة التي تردّ عليه بتوازن.',
    durationMinutes: 2,
    level: 'L4',
    primaryTemplate: 'T3',
    fingerprintSlot: 'pattern_evolution',
    config: {
      kind: 'T3',
      protectorPrompt: 'أي معيار مزدوج يضغط عليكِ أكثر حين تفكرين في حدودكِ ورغباتكِ؟',
      protectorNeeds: [
        'فكرة أن الزوجة يجب أن توافق كي لا يُحبط شريكها حتى لو لم تكن مرتاحة.',
        'فكرة أن المرأة المحترمة لا ينبغي أن تعرف تفاصيل جسدها أو تسأل عنها.',
        'فكرة أن التراجع عن تجربة أو تغيير الرأي لاحقاً يُعدّ تقصيراً.',
      ],
      bridgeChoices: [
        'راحتي الجسدية والنفسية معيار أساسي متكافئ، وليست تفصيلاً ثانوياً.',
        'معرفتي الدقيقة بجسدي تحميني وتمنحني قراراً أنضج وأكثر طمأنينة.',
        'من حقي الكامل أن أغيّر رأيي أو أتوقف في أي ثانية دون أي تبرير.',
      ],
    },
  },

  // ── Track 2 ────────────────────────────────────────────────────────────────
  {
    id: 'D2.1',
    trackId: 'track-2',
    wingId: 'W1',
    orderInTrack: 1,
    title: 'فصل الخجل المُشعِل عن الخجل المُجمِّد',
    goalLine: 'التمييز بين خجل دافئ يرافق الحميمية وبين حرج ثقيل يطفئ الجسد ويشلّ الصوت.',
    prepHint: 'فرّقي بين الإحساسين بنقرات سريعة حسب خبرتكِ الشخصية.',
    durationMinutes: 2,
    level: 'L1',
    primaryTemplate: 'T1',
    fingerprintSlot: 'brakes_autonomic',
    outerOnlyAdapted: true,
    config: {
      kind: 'T1',
      buckets: [
        { id: 'warm-shy', label: 'خجل دافئ يرافق الرغبة' },
        { id: 'freeze-shy', label: 'حرج يشدّ الجسد أو يجمّده' },
        { id: 'neutral-cue', label: 'لا يخصّني حالياً' },
      ],
      cards: [
        { id: 's1', text: 'احمرار دافئ وابتسامة خفيفة عند سماع كلمة غزل جريئة.' },
        { id: 's2', text: 'شدّ مفاجئ في الفك والكتفين ورغبة في إطفاء الإضاءة فوراً.' },
        { id: 's3', text: 'انشغال ذهني متواصل بشكل جسدي بدل الإحساس باللمس.' },
        { id: 's4', text: 'نبض سريع لطيف مع بقاء النفس عميقاً واليدين دافئتين.' },
        { id: 's5', text: 'صمت بارد مفاجئ وعجز عن نطق كلمة «تمهّل».' },
      ],
    },
  },
  {
    id: 'D2.2',
    trackId: 'track-2',
    wingId: 'W1',
    orderInTrack: 2,
    title: 'إطفاء «المراقبة من الخارج» والعودة للجلد',
    goalLine: 'تحويل الانتباه من «كيف أبدو في عينه؟» إلى «ما الذي يشعر به جلدي وتنفّسي الآن؟».',
    prepHint: 'حدّدي المناطق التي يسحبها ذهنكِ للتقييم والمراقبة كي تعيدي لها الدفء.',
    durationMinutes: 2,
    level: 'L2',
    primaryTemplate: 'T6',
    fingerprintSlot: 'prep_vagal_routine',
    config: {
      kind: 'T6',
      mode: 'tension-zones',
      instruction: 'اضغطي على النقاط التي ينشغل ذهنكِ بمراقبتها أو شدّها بدل الاستسلام للدفء:',
      zones: [
        { id: 'gaze-mirror', label: 'مراقبة شكل الجسد والإضاءة', hint: 'الانتباه ينتقل لعين المراقب بدل الجلد.' },
        { id: 'jaw-breath', label: 'كتم النفس وشدّ الفكّ', hint: 'يقطع السخونة ويرفع التأهّب.' },
        { id: 'belly-hold', label: 'شدّ البطن لإخفاء مظهره', hint: 'يمنع التنفس الحجابي العميق.' },
        { id: 'hip-guard', label: 'شدّ الأرداف والفخذين', hint: 'يقفل مدخل الحوض تلقائياً.' },
        { id: 'mind-race', label: 'التفكير في الأداء أو التوقيت', hint: 'يُخرجكِ من اللحظة الحاضرة.' },
      ],
    },
  },
  {
    id: 'D2.3',
    trackId: 'track-2',
    wingId: 'W1',
    orderInTrack: 3,
    title: 'فكّ قفل الفكّ والصوت (مع بديل همسي صامت)',
    goalLine: 'تنشيط محور الفك والحنجرة والحوض عبر زفير مفتوح يُذيب الشدّ الصوتي والحوضي.',
    prepHint: 'إن كنتِ في مكان لا يسمح بالصوت المسموع، فعّلي «الوضع الصامت» أسفل المؤقّت.',
    durationMinutes: 2,
    level: 'L5',
    primaryTemplate: 'T4',
    fingerprintSlot: 'prep_vagal_routine',
    config: {
      kind: 'T4',
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      targetCycles: 4,
      jawPelvisCue: 'أرخي الفك السفلي، اتركي شفتيكِ منفرجتين قليلاً، واسمحي للزفير أن يخرج بتنهيدة دافئة خافتة.',
      silentModeCue: 'في الوضع الصامت: أخرجي هواءً دافئاً بطيئاً بلا صوت مع إرخاء اللسان وأسفل الحوض في اللحظة نفسها.',
    },
  },

  // ── Track 3 ────────────────────────────────────────────────────────────────
  {
    id: 'D3.1',
    trackId: 'track-3',
    wingId: 'W2',
    orderInTrack: 1,
    title: 'فرز السلّم اللغوي وفق راحتكِ',
    goalLine: 'بناء قاموسكِ الخاص بفرز العبارات الحميمية دون فرض أي مفردة لا تشبهكِ.',
    prepHint: 'صنّفي كل عبارة إلى ما ترتاحين له الآن أو بالتدرّج أو ما تستبعدينه تماماً.',
    durationMinutes: 2,
    level: 'L2',
    primaryTemplate: 'T1',
    fingerprintSlot: 'comfort_lexicon',
    outerOnlyAdapted: true,
    config: {
      kind: 'T1',
      buckets: [
        { id: 'comfortable', label: 'مريح الآن' },
        { id: 'gradual', label: 'قيد التدرّج' },
        { id: 'excluded', label: 'مستبعد لا يناسبني' },
      ],
      cards: [
        { id: 'w1', text: '«تمهّل قليلاً… أحب الدفء والبطء هنا»', outerOnlySafe: true },
        { id: 'w2', text: '«المس أسفل ظهري وخلف خصري ببطء ودِفء»', outerOnlySafe: true },
        { id: 'w3', text: '«أحب لمسك الخارجي مع البظر في الوقت نفسه»', outerOnlySafe: true },
        { id: 'w4', text: '«توقّف عند الحافة قليلاً حتى يلين جسدي»', outerOnlySafe: true },
        { id: 'w5', text: '«نحتاج مزلقاً أكثر وهدوءاً أطول قبل أي خطوة»', outerOnlySafe: false },
      ],
    },
  },
  {
    id: 'D3.2',
    trackId: 'track-3',
    wingId: 'W2',
    orderInTrack: 2,
    title: 'محوّل النبرة من التلميح المتردد إلى الصراحة الواثقة',
    goalLine: 'تحويل جملة واحدة عبر ثلاث درجات لتختاري النبرة التي تشبهكِ وتثبّتيها في قاموسكِ.',
    prepHint: 'تنقّلي بين الدرجات الثلاث ولاحظي وقع كل صياغة على نفسكِ.',
    durationMinutes: 1,
    level: 'L3',
    primaryTemplate: 'T2',
    fingerprintSlot: 'comfort_lexicon',
    outerOnlyAdapted: true,
    config: {
      kind: 'T2',
      prompt: 'حرّكي النبرة من التلميح المتردد إلى الصراحة الهادئة الواثقة:',
      levels: [
        { level: 1, label: 'تلميح رقيق', phrase: '«أحب حين نأخذ وقتنا بهدوء ودفء أطول الليلة.»' },
        { level: 2, label: 'وضوح حميمي', phrase: '«أرتاح كثيراً للمس الخارجي البطيء مع التدفئة الأمامية أولاً.»' },
        { level: 3, label: 'صراحة واثقة', phrase: '«أريدك أن تبطئ تماماً وتبقى عند الحافة الخارجية بدفء وتزليق وفير على إيقاعي.»' },
      ],
    },
  },
  {
    id: 'D3.3',
    trackId: 'track-3',
    wingId: 'W2',
    orderInTrack: 3,
    title: 'مزاوجة اللفظ الجريء بزفير ٦ ثوانٍ + المعجم السري الحر',
    goalLine: 'كسر ارتباط الكلمات الصريحة بالانقباض عبر التنفس الهادئ، مع مساحة تأليف خاصة مشفّرة.',
    prepHint: 'اقرئي العبارة مع زفير بطيء وفكّ مسترخٍ، وتجاوزي الكتابة متى شئتِ.',
    durationMinutes: 2,
    level: 'L6',
    primaryTemplate: 'T5',
    secondaryTemplate: 'T10',
    fingerprintSlot: 'comfort_lexicon',
    blockedByTrauma: true,
    outerOnlyAdapted: true,
    optionalNotePrompt: 'مساحة المعجم السري الحر (اختياري كلياً ومشفّر محلياً): اكتبي أي عبارة أو وصف حميمي يشبهكِ وحدكِ.',
    config: {
      kind: 'T5',
      exhaleSeconds: 6,
      items: [
        {
          id: 'ex-1',
          label: 'عبارة جرأة حسية خارجية',
          revealText: '«يعجبني حين تداعب خلفي ببطء ودِفء بينما يدكِ الأخرى تزيد سخونتي من الأمام.»',
          outerOnlySafe: true,
        },
        {
          id: 'ex-2',
          label: 'عبارة قيادة وإيقاع صريح',
          revealText: '«ابقَ ثابتاً هنا ستين ثانية… أريد أن أشعر بجلدي يذوب ويلين على إيقاعي.»',
          outerOnlySafe: true,
        },
        {
          id: 'ex-3',
          label: 'عبارة تصريح بالرغبة المباشرة',
          revealText: '«اليوم أريد جرأة أعمق لكن بشروطي أنا: دفء طويل، تزليق وفير، وبطء تام.»',
          outerOnlySafe: false,
        },
      ],
    },
  },

  // ── Track 4 ────────────────────────────────────────────────────────────────
  {
    id: 'D4.1',
    trackId: 'track-4',
    wingId: 'W2',
    orderInTrack: 1,
    title: 'باني المشهد الحسي (مورّث التفضيلات)',
    goalLine: 'تجميع عناصر مشهد خيالي دافئ يناسب ذوقكِ—كمساحة ذهن حرة غير ملزمة بالواقع.',
    prepHint: 'تم استدعاء تفضيلاتكِ من المرحلة الثانية تلقائياً ويمكنكِ تعديلها بحرية.',
    durationMinutes: 2,
    level: 'L2',
    primaryTemplate: 'T7',
    fingerprintSlot: 'fantasy_reality_split',
    outerOnlyAdapted: true,
    config: {
      kind: 'T7',
      hydrateFromStage2: true,
      instruction: 'اختاري العناصر التي تصنع مشهداً خيالياً مريحاً ودافئاً في ذهنكِ:',
      defaultChips: [
        'إضاءة دافئة خافتة',
        'مساج زيتي دافئ لأسفل الظهر',
        'كلام هامس قريب من الأذن',
        'تدفئة أمامية كاملة قبل أي اقتراب',
        'إيقاع بطيء بلا أي استعجال',
        'قيادة الإيقاع بيدي وحدي',
      ],
    },
  },
  {
    id: 'D4.2',
    trackId: 'track-4',
    wingId: 'W2',
    orderInTrack: 2,
    title: 'مسرح التفرّع المتدرج بمزاوجة التنفس الهادئ',
    goalLine: 'اختبار مشهد متدرج في الخيال مع زفير بطيء لملاحظة استجابة جسدكِ دون توتر.',
    prepHint: 'استخدمي زر «دقيقة هدوء» أو «أتوقف هنا الآن» في أي لحظة بلا تردد.',
    durationMinutes: 2,
    level: 'L4',
    primaryTemplate: 'T5',
    fingerprintSlot: 'fantasy_reality_split',
    blockedByTrauma: true,
    blockedByFullStop: true,
    outerOnlyAdapted: true,
    config: {
      kind: 'T5',
      exhaleSeconds: 6,
      items: [
        {
          id: 'sc-1',
          label: 'مشهد ١: الدفء السطحي والهمس',
          revealText: 'إضاءة دافئة، يد دافئة تمسح أسفل الظهر والأرداف ببطء بينما تنفّسكِ عميق وفكّكِ مسترخٍ.',
          outerOnlySafe: true,
        },
        {
          id: 'sc-2',
          label: 'مشهد ٢: الحافة الخارجية والتزامن الأمامي',
          revealText: 'تزليق دافئ عند الحافة الخارجية فقط بالتزامن مع تحفيز البظر، مع ثبات كامل على إيقاعكِ.',
          outerOnlySafe: true,
        },
        {
          id: 'sc-3',
          label: 'مشهد ٣: التمهّل والثبات عند البداية',
          revealText: 'ثبات هادئ لستين ثانية كاملة مع إمالة الحوض وزفير طويل حتى يزول أي شدّ قبل أي حركة.',
          outerOnlySafe: false,
        },
      ],
    },
  },
  {
    id: 'D4.3',
    trackId: 'track-4',
    wingId: 'W2',
    orderInTrack: 3,
    title: 'مفرّز «للخيال فقط» مقابل «مساحة الاستعداد»',
    goalLine: 'حماية حقكِ الكامل في الخيال الحر دون أن يُترجم أي خيال إلى التزام عملي.',
    prepHint: 'صنّفي كل فكرة بوضوح؛ إبقاء الفكرة في الخيال المحض خيار ناضج ومكتمل.',
    durationMinutes: 2,
    level: 'L5',
    primaryTemplate: 'T1',
    fingerprintSlot: 'fantasy_reality_split',
    config: {
      kind: 'T1',
      buckets: [
        { id: 'fantasy-only', label: 'للخيال المحض فقط' },
        { id: 'readiness-bridge', label: 'في مساحة الاستعداد المشروط' },
        { id: 'not-interested', label: 'خارج اهتمامي حالياً' },
      ],
      cards: [
        { id: 'f1', text: 'كلام جريء وصريح أثناء الحميمية.' },
        { id: 'f2', text: 'اللمس الخارجي المزلّق بالتزامن مع البظر.' },
        { id: 'f3', text: 'فكرة الاستسلام الآمن مع بقاء زر التوقف بيدي.' },
        { id: 'f4', text: 'تجربة خيالية مكثّفة أستمتع بها في ذهني دون تطبيق.' },
      ],
    },
  },

  // ── Track 5 ────────────────────────────────────────────────────────────────
  {
    id: 'D5.1',
    trackId: 'track-5',
    wingId: 'W3',
    orderInTrack: 1,
    title: 'مصفوفة إطفاء المكابح البيئية والأجواء',
    goalLine: 'اختيار شروط المكان والوقت التي تُغلق المشتّتات وتُطمئن جهازكِ العصبي أولاً.',
    prepHint: 'حرّري المكبح البيئي قبل التفكير في أي إثارة.',
    durationMinutes: 2,
    level: 'L2',
    primaryTemplate: 'T7',
    fingerprintSlot: 'prep_vagal_routine',
    config: {
      kind: 'T7',
      hydrateFromStage2: true,
      instruction: 'فعّلي شروط الأمان والجو التي تطفئ التوتر حولكِ:',
      defaultChips: [
        'قفل الباب والتأكد من الخصوصية التامة',
        'وقت مفتوح بلا التزامات أو استعجال',
        'إضاءة دافئة خافتة غير ساطعة',
        'حرارة غرفة مريحة ودافئة',
        'إبعاد الهاتف والإشعارات تماماً',
        'تجهيز المزلق الآمن والمنديل بمتناول اليد مسبقاً',
      ],
    },
  },
  {
    id: 'D5.2',
    trackId: 'track-5',
    wingId: 'W3',
    orderInTrack: 2,
    title: 'طقس الانتقال من «البرود النهاري» إلى الدفء',
    goalLine: 'تصميم جسر هادئ ينقلكِ من أعباء اليوم والنفور البارد إلى سخونة الجسد والارتياح.',
    prepHint: 'حدّدي خطوات التهيئة قبل البدء وخطوات الطمأنة بعدها.',
    durationMinutes: 2,
    level: 'L3',
    primaryTemplate: 'T8',
    fingerprintSlot: 'prep_vagal_routine',
    config: {
      kind: 'T8',
      prepTitle: 'جسر الدفء قبل أي اقتراب:',
      prepItems: [
        'دش دافئ هادئ ونظافة خارجية لطيفة بالماء الدافئ فقط.',
        'إعطاء نفسي ١٠ دقائق لفصل الذهن عن مهام اليوم.',
        'بدء الحميمية بتحفيز أمامي كامل (قبلات، صدر، بظر) حتى يرتفع الدفء أولاً.',
        'تركيز الانتباه على ملمس الجلد والدفء بدل التفكير التحليلي.',
      ],
      aftercareTitle: 'تثبيت الهدوء بعد الانتهاء:',
      aftercareItems: [
        'الانتقال الهادئ دون نهوض مفاجئ ومستعجل.',
        'دفء واحتواء قريب وتنفس بطيء.',
      ],
    },
  },
  {
    id: 'D5.3',
    trackId: 'track-5',
    wingId: 'W3',
    orderInTrack: 3,
    title: 'تثبيت قائمة التهيئة الشخصية المحفوظة',
    goalLine: 'اعتماد روتينكِ الذهبي القابل للتعديل في بصمتكِ الشخصية.',
    prepHint: 'اختاري العناصر التي تريدين حفظها كقائمة تهيئة أساسية في بصمتكِ.',
    durationMinutes: 1,
    level: 'L4',
    primaryTemplate: 'T7',
    fingerprintSlot: 'prep_vagal_routine',
    config: {
      kind: 'T7',
      hydrateFromStage2: true,
      instruction: 'ثبّتي العناصر الأساسية لروتين تهيئتكِ الشخصي:',
      defaultChips: [
        'دش دافئ ونظافة خارجية مريحة',
        'وسادة جاهزة لإمالة الحوض بزاوية مريحة',
        'تدفئة أمامية كاملة قبل أي لمس خلفي',
        'مزلق مائي خالٍ من الجلسرين أو سيليكوني جاهز',
        'اتفاق صريح على البطء وإشارة التوقف الفوري',
        '١٥ دقيقة هدوء واحتواء بعد اللقاء',
      ],
    },
  },

  // ── Track 6 ────────────────────────────────────────────────────────────────
  {
    id: 'D6.1',
    trackId: 'track-6',
    wingId: 'W3',
    orderInTrack: 1,
    title: 'خريطة مسح التوتر والتجمّد: أين ينقفل جسدي؟',
    goalLine: 'رصد العلامات المبكرة للشدّ أو التجمّد الصامت في جسدكِ لتهدئتها قبل تصاعدها.',
    prepHint: 'تذكّري لحظة توتر سابقة واضغطي على المناطق التي تتأثّر أولاً.',
    durationMinutes: 2,
    level: 'L1',
    primaryTemplate: 'T6',
    fingerprintSlot: 'brakes_autonomic',
    config: {
      kind: 'T6',
      mode: 'tension-zones',
      instruction: 'حدّدي البؤر التي تلاحظين فيها الشدّ أو البرود أولاً عند التوتر:',
      zones: [
        { id: 'z-jaw', label: 'الفكّ والأسنان', hint: 'ضمّ الأسنان يقفل أسفل الحوض فوراً.' },
        { id: 'z-shoulders', label: 'الكتفان وأعلى الظهر', hint: 'ارتفاع الكتفين إشارة تأهّب دفاعي.' },
        { id: 'z-breath', label: 'ضيق الصدر وحبس النفس', hint: 'النفس السطحي يبقي الإنذار مشتعلاً.' },
        { id: 'z-thighs', label: 'باطن الفخذين والأرداف', hint: 'ضمّ الفخذين يمنع انفراج زاوية الحوض.' },
        { id: 'z-pelvis', label: 'الحلقة العضلية في أسفل الحوض', hint: 'تنغلق لا إرادياً عند الخوف أو العجلة.' },
        { id: 'z-numb', label: 'برود مفاجئ أو انفصال ذهني', hint: 'إشارة تجمّد تستوجب التوقف والدفء فوراً.' },
      ],
    },
  },
  {
    id: 'D6.2',
    trackId: 'track-6',
    wingId: 'W3',
    orderInTrack: 2,
    title: 'إذابة القفل: تنفّس ٤–٦ + الفك + الدفع الحوضي اللطيف + نافذة ٦٠ ثانية',
    goalLine: 'تدريب عملي هادئ على اللغة العصبية الصحيحة التي تفتح العضلة الداخلية بلا جهد.',
    prepHint: 'أرخي فكّكِ، ثم مع كل زفير بطيء اسمحِي لأسفل الحوض أن يهبط ويلين للخارج بلطف.',
    durationMinutes: 2,
    level: 'L4',
    primaryTemplate: 'T4',
    fingerprintSlot: 'prep_vagal_routine',
    config: {
      kind: 'T4',
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      targetCycles: 6,
      jawPelvisCue: 'مع الزفير (٦ ثوانٍ): أرخي الفك واللسان وادفعي أسفل الحوض بلطف شديد للخارج كأنكِ تتركينه يذوب.',
      silentModeCue: 'الوضع الصامت: تنفّس أنفي-فموي خافت بلا أي صوت مسموع مع الحفاظ على إرخاء الفك.',
      pauseWindowNote: '٦ دورات × ١٠ ثوانٍ = ٦٠ ثانية كاملة: هذه هي نافذة الثبات الدافئ التي تذوب فيها الحلقة الداخلية تلقائياً.',
    },
  },
  {
    id: 'D6.3',
    trackId: 'track-6',
    wingId: 'W3',
    orderInTrack: 3,
    title: 'فصل ذاكرة التجربة المتعجّلة السابقة عن الحاضر',
    goalLine: 'تطمين الذاكرة الجسدية بأن الحاضر تحكمه شروطكِ أنتِ لا عجلة الماضي.',
    prepHint: 'مخصّص للتجارب المتعجلة السابقة بالتراضي؛ ويُحجب تلقائياً عند وجود أي تاريخ إكراه.',
    durationMinutes: 2,
    level: 'L5',
    primaryTemplate: 'T3',
    secondaryTemplate: 'T4',
    fingerprintSlot: 'brakes_autonomic',
    blockedByTrauma: true,
    config: {
      kind: 'T3',
      protectorPrompt: 'حين تتذكرين تجربة سابقة سريعة أو غير مريحة، ما الإنذار الذي يرفعه جسدكِ فوراً؟',
      protectorNeeds: [
        'يتوقّع أن الألم سيتكرر بمجرد أي لمس قريب.',
        'يخشى ألا يُمنح وقتاً كافياً للترطيب والتنفس والثبات.',
        'يشدّ عضلاته مسبقاً قبل أن يبدأ أي شيء.',
      ],
      bridgeChoices: [
        'الماضي كان بلا معرفة كافية ولا تزليق متوازن؛ اليوم أملك المعرفة الكاملة وقاعدة «صفر ألم».',
        'اليوم لا توجد أي خطوة قبل السخونة الأمامية الكاملة ونافذة الثبات الستينية.',
        'جسدي ليس مجبراً على إثبات شيء؛ يمكنه البقاء عند المساحة الخارجية أو التوقف متى شاء.',
      ],
    },
    secondaryConfig: {
      kind: 'T4',
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      targetCycles: 3,
      jawPelvisCue: 'ثبّتي الجسر الجديد في جسدكِ الآن: شهيق هادئ ٤ ثوانٍ، وزفير ٦ ثوانٍ مع إرخاء الفكّ وأسفل الحوض.',
      silentModeCue: 'في الوضع الصامت: زفير دافئ بطيء بلا صوت مع إرخاء اللسان وترك الكتفين يهبطان للأسفل.',
    },
  },

  // ── Track 7 ────────────────────────────────────────────────────────────────
  {
    id: 'D7.1',
    trackId: 'track-7',
    wingId: 'W3',
    orderInTrack: 1,
    title: 'رسم خريطة الطيف الحسي السباعي والتزامن الأمامي',
    goalLine: 'تحديد موقفكِ الحر من كل محطة حسية، وتثبيت التزامن الأمامي كبوابة للدفء والارتياح.',
    prepHint: 'كل محطة قائمة بذاتها ولا تقود تلقائياً لما بعدها.',
    durationMinutes: 2,
    level: 'L3',
    primaryTemplate: 'T6',
    fingerprintSlot: 'sensory_safety_aftercare',
    outerOnlyAdapted: true,
    config: {
      kind: 'T6',
      mode: 'sensory-continuum',
      instruction: 'حدّدي إحساسكِ الحالي تجاه كل محطة حسية (تُحجب محطات العبور تلقائياً في نطاق المساحة الخارجية):',
    },
  },
  {
    id: 'D7.2',
    trackId: 'track-7',
    wingId: 'W3',
    orderInTrack: 2,
    title: 'مصفوفة الفرز الوقائي الطبي (التزليق · الزاوية · الوقاية · الموانع)',
    goalLine: 'تثبيت قواعد السلامة الطبية الذهبية في بصمتكِ قبل أي تجربة واقعية.',
    prepHint: 'راجعي كل قاعدة طبية وثبّتيها في مرجعكِ الشخصي.',
    durationMinutes: 2,
    level: 'L4',
    primaryTemplate: 'T8',
    fingerprintSlot: 'sensory_safety_aftercare',
    config: {
      kind: 'T8',
      prepTitle: 'قواعد الوقاية الطبية القطعية:',
      prepItems: [
        'مزلق مائي متوازن خالٍ من الجلسرين والعطور أو مزلق سيليكوني (والزيتي يُذيب الواقي المطاطي).',
        'حظر طبي قاطع لكريمات وبخاخات التخدير الموضعي (الألم إنذار وقائي لا يُسكَت).',
        'ثني الوركين أو وسادة تحت الحوض لتليين انحناءة الممر الطبيعية.',
        'نظافة خارجية هادئة بالماء الدافئ فقط، وحظر الحقن الشرجية القاسية والصابون الداخلي.',
        'منع تام لأي انتقال من الخلف إلى المهبل أو مجرى البول دون غسل شامل أو واقٍ جديد.',
        'فهم أن الإحساس الأولي بالحاجة للحمام هو منعكس ضغط كاذب يهدأ بالثبات والتنفس.',
      ],
      aftercareTitle: 'تأكيد قاعدة صفر ألم:',
      aftercareItems: [
        'أي وخز أو حرقة أو ألم حاد يعني توقفاً فورياً غير قابل للتفاوض.',
        'في حال وجود شرخ شرجي أو بواسير نازفة أو جراحة قريبة، تُؤجَّل التجربة حتى الشفاء الطبي التام.',
      ],
      showMedicalWarning: true,
    },
  },
  {
    id: 'D7.3',
    trackId: 'track-7',
    wingId: 'W3',
    orderInTrack: 3,
    title: 'مصمّم طقس الدقائق الـ ١٥ التالية وحماية الصباح التالي',
    goalLine: 'تحديد احتياجاتكِ العاطفية والجسدية بعد اللقاء لتحصين توازنكِ من هبوط ما بعد الذروة.',
    prepHint: 'اختاري ما يُشعركِ بالدفء والاحتواء والطمأنينة في الربع ساعة التالية.',
    durationMinutes: 2,
    level: 'L5',
    primaryTemplate: 'T8',
    fingerprintSlot: 'sensory_safety_aftercare',
    config: {
      kind: 'T8',
      prepTitle: 'رعاية الجسد المباشرة بعد اللقاء:',
      prepItems: [
        'تنظيف خارجي لطيف بماء فاتر دون فرك قاسٍ أو صابون عطري.',
        'شرب كوب ماء دافئ والالتفاف بغطاء مريح.',
      ],
      aftercareTitle: 'طقس الـ ١٥ دقيقة لتحصين المشاعر والصباح التالي:',
      aftercareItems: [
        'عناق دافئ وصمت مطمئن بلا أسئلة تقييمية فورية.',
        'سماع كلمات حنونة تؤكد الأمان والاهتمام لا مجرد انتهاء اللحظة.',
        'تذكير نفسي بأن أي ضيق عابر بعد الذروة هو ارتداد هرموني مؤقت وليس ندمـاً أو خطأ.',
        'ترك مساحة لطمأنة هادئة في صباح اليوم التالي.',
      ],
    },
  },

  // ── Track 8 ────────────────────────────────────────────────────────────────
  {
    id: 'D8.1',
    trackId: 'track-8',
    wingId: 'W4',
    orderInTrack: 1,
    title: 'محاكي صياغة الرفض القاطع وحدّ المساحة الخارجية',
    goalLine: 'التدرّب الفردي على صياغة حدودكِ بثبات ووضوح دون اعتذار مبالغ فيه ولا مجاملة.',
    prepHint: 'هذا التمرين فردي ١٠٠٪ لتملكي كلماتكِ في حافظتكِ الخاصة أولاً.',
    durationMinutes: 2,
    level: 'L2',
    primaryTemplate: 'T9',
    fingerprintSlot: 'voice_boundaries_vault',
    config: {
      kind: 'T9',
      includeSilentSignal: false,
      scenarios: [
        {
          id: 'full-stop-phrase',
          title: 'تثبيت حدّ قاطع باحترام وهدوء',
          suggestedPhrases: [
            '«هذا الباب مغلق تماماً بالنسبة لي، وأحب أن نحترم هذا الحد بوضوح تام دون إعادة فتحه.»',
            '«أنا مرتاحة معك في مساحاتنا الأخرى، لكن هذا الأمر خارج حدودي بشكل نهائي.»',
          ],
        },
        {
          id: 'outer-only-phrase',
          title: 'تثبيت حدّ المساحة الخارجية فقط',
          suggestedPhrases: [
            '«أستمتع باللمس الخارجي الدافئ جداً، وحدّي الواضح هو البقاء في الخارج فقط دون أي عبور.»',
            '«أحب أن نبقى في المساحة الخارجية اليوم وبلا أي محاولة للتجاوز، وهذا يكفيني ويمتعني.»',
          ],
        },
      ],
    },
  },
  {
    id: 'D8.2',
    trackId: 'track-8',
    wingId: 'W4',
    orderInTrack: 2,
    title: 'صياغة طلب الإبطاء والثبات (٦٠ ثانية) + الإشارة الجسدية الصامتة',
    goalLine: 'تجهيز جملة التمهّل الفوري وإشارة جسدية صامتة تحميكِ إذا تعذّر الكلام لحظة التجمّد.',
    prepHint: 'اختاري صياغة الإبطاء ثم حدّدي إشارة جسدية صامتة واحدة تحفظينها في بصمتكِ.',
    durationMinutes: 2,
    level: 'L4',
    primaryTemplate: 'T9',
    fingerprintSlot: 'voice_boundaries_vault',
    config: {
      kind: 'T9',
      includeSilentSignal: true,
      scenarios: [
        {
          id: 'pause-60',
          title: 'طلب الثبات ٦٠ ثانية عند البداية',
          suggestedPhrases: [
            '«اثبت هنا تماماً لدقيقة كاملة دون حركة حتى أتنفس ويلين جسدي على مهل.»',
            '«نحتاج بطئاً أكثر وتزليقاً إضافياً الآن قبل أي خطوة.»',
          ],
        },
        {
          id: 'instant-stop',
          title: 'زر التوقف الفوري في نفس الثانية',
          suggestedPhrases: [
            '«توقّف الآن فوراً، أحتاج أن نرتاح ونكتفي بالحضن.»',
            '«إحساسي تغيّر للشدّ، لنتوقف تماماً الآن ونعود للدفء الهادئ.»',
          ],
        },
      ],
      silentSignalOptions: [
        'ضغطتان متتاليتان واضحتان بيدي على ذراعه أو كتفه (تعني توقّفاً فورياً).',
        'وضع كفّي مفتوحة بثبات على صدره (تعني الثبات الكامل والهدوء).',
        'سحب يدي ببطء وإغماض عينيّ مع زفير مسموع (تعني أحتاج احتواءً وتوقفاً).',
      ],
    },
  },
  {
    id: 'D8.3',
    trackId: 'track-8',
    wingId: 'W4',
    orderInTrack: 3,
    title: 'بروفة الطلب الواضح بلا اعتذار + حافظة عباراتكِ المشفّرة',
    goalLine: 'صياغة طلب واضح يعبّر عن تفضيلكِ أو خيالكِ بحرية، وحفظ عبارتكِ الخاصة مشفّرةً محلياً.',
    prepHint: 'يمكنكِ اختيار صياغة جاهزة أو كتابة صياغتكِ الخاصة وتجاوز الكتابة متى شئتِ.',
    durationMinutes: 2,
    level: 'L6',
    primaryTemplate: 'T9',
    secondaryTemplate: 'T10',
    fingerprintSlot: 'voice_boundaries_vault',
    optionalNotePrompt: 'أضيفي عبارة شخصية تريدين حفظها في حافظة صوتكِ المشفّرة (اختياري):',
    config: {
      kind: 'T9',
      includeSilentSignal: false,
      scenarios: [
        {
          id: 'preference-request',
          title: 'طلب تفضيل حسي واضح بلا اعتذار',
          suggestedPhrases: [
            '«أريد أن نبدأ بتدفئة أمامية طويلة وبإضاءة دافئة خافتة، هذا ما يفتح جسدي حقاً.»',
            '«أحتاج ١٥ دقيقة دفء واحتواء هادئ بعدها كي أنام وأنا مطمئنة ومرتاحة.»',
          ],
        },
        {
          id: 'fantasy-boundary',
          title: 'مشاركة خيال مع تثبيت أنه غير ملزم',
          suggestedPhrases: [
            '«سأشاركك فكرة خطرت في خيالي لأنني أثق بك، لكنها للخيال والكلام فقط وليست طلباً للتطبيق.»',
          ],
        },
      ],
    },
  },

  // ── Track 9 ────────────────────────────────────────────────────────────────
  {
    id: 'D9.1',
    trackId: 'track-9',
    wingId: 'W4',
    orderInTrack: 1,
    title: 'التحدي المركّب ١: كسر التأهّب أو التجمّد في لحظة حقيقية',
    goalLine: 'دمج رصد الشدّ، وإرخاء الفك، وجملة التمهّل أو الإشارة الصامتة في استجابة واحدة متماسكة.',
    prepHint: 'تخيّلي لحظة ارتفع فيها الشدّ فجأة، واختاري خطتكِ المتكاملة للتعامل معها.',
    durationMinutes: 3,
    level: 'L6',
    primaryTemplate: 'T9',
    secondaryTemplate: 'T4',
    fingerprintSlot: 'pattern_evolution',
    config: {
      kind: 'T9',
      includeSilentSignal: true,
      scenarios: [
        {
          id: 'combo-freeze-reset',
          title: 'خطة التعامل مع شدّ الفك أو التجمّد المفاجئ',
          suggestedPhrases: [
            '«جسدي انشدّ الآن؛ سأرخي فكّي وأخذ نفسين عميقين، وتوقّف أنت تماماً حتى أعطيك إشارة.»',
            '«لنتوقف عن أي حركة الآن ونعود للحضن الهادئ حتى أستعيد دفئي وحضوري.»',
          ],
        },
      ],
      silentSignalOptions: [
        'ضغطتان متتاليتان بيدي على ذراعه + زفير طويل مفتوح.',
        'وضع يدي بثبات على صدره لتجميد الحركة فوراً.',
      ],
    },
    secondaryConfig: {
      kind: 'T4',
      inhaleSeconds: 4,
      exhaleSeconds: 6,
      targetCycles: 3,
      jawPelvisCue: 'تدرّبي الآن على كسر الشدّ الفوري: ٣ دورات من تنفّس ٤–٦ مع إرخاء الفك السفلي لتهدئة الجهاز العصبي.',
      silentModeCue: 'في الوضع الصامت: أخرجي الزفير ببطء من الأنف أو شفتين منفرجتين قليلاً بلا صوت مع إرخاء الفك والحوض.',
    },
  },
  {
    id: 'D9.2',
    trackId: 'track-9',
    wingId: 'W4',
    orderInTrack: 2,
    title: 'التحدي المركّب ٢: التكامل الحسي الآمن والتهيئة وما بعد اللقاء',
    goalLine: 'تجميع سلسلة كاملة من التهيئة والوقاية الطبية وطقس الدقائق الـ ١٥ التالية في خطة واحدة.',
    prepHint: 'يُكيَّف تلقائياً مع المساحة الخارجية فقط ويُحجب عند اختيار الحدّ القاطع.',
    durationMinutes: 3,
    level: 'L6',
    primaryTemplate: 'T8',
    secondaryTemplate: 'T7',
    fingerprintSlot: 'sensory_safety_aftercare',
    blockedByFullStop: true,
    outerOnlyAdapted: true,
    config: {
      kind: 'T8',
      prepTitle: 'سلسلة التكامل قبل وأثناء اللحظة:',
      prepItems: [
        'تهيئة الإضاءة الدافئة والخصوصية وإزالة الاستعجال تماماً.',
        'تدفئة أمامية كاملة قبل أي لمس خلفي لتنشيط الدفء وإخماد النفور البارد.',
        'تزليق متوازن خالٍ من الجلسرين بلا أي مخدّر موضعي، وثبات ٦٠ ثانية مع إرخاء الفك.',
        'التزام صارم بنطاق حدودي (خارجي فقط أو متدرّج بصفر ألم) وبمنع الانتقال للأمام دون غسل.',
      ],
      aftercareTitle: 'إغلاق آمن يحصّن الصباح التالي:',
      aftercareItems: [
        'تنظيف دافئ لطيف ثم ١٥ دقيقة عناق وطمأنينة هادئة.',
        'كلمة دافئة في صباح اليوم التالي تثبّت الأمان والمودة.',
      ],
    },
    secondaryConfig: {
      kind: 'T7',
      hydrateFromStage2: true,
      instruction: 'أكملي خطة التكامل بتثبيت عناصر الجو والتهيئة المفضّلة لديكِ:',
      defaultChips: [
        'إضاءة دافئة خافتة وخصوصية تامة',
        'وسادة جاهزة لإمالة الحوض براحة',
        'تدفئة أمامية كاملة قبل أي اقتراب',
        'مزلق مائي متوازن أو سيليكوني جاهز مسبقاً',
        'إيقاع بطيء بلا أي استعجال',
      ],
    },
  },
  {
    id: 'D9.3',
    trackId: 'track-9',
    wingId: 'W4',
    orderInTrack: 3,
    title: 'التحدي المركّب ٣: حسم التناقض وتثبيت بصمتكِ الشخصية المتكاملة',
    goalLine: 'مصالحة الجزء الحارس والجزء الحر وتثبيت وثيقة بصمتكِ الشخصية الكاملة بسيادة تامة.',
    prepHint: 'هذه الخطوة تتوّج رحلتكِ وتظل قابلة للتحديث في أي وقت مستقبلاً.',
    durationMinutes: 3,
    level: 'L6',
    primaryTemplate: 'T3',
    secondaryTemplate: 'T9',
    fingerprintSlot: 'ALL',
    config: {
      kind: 'T3',
      protectorPrompt: 'بعد هذه الرحلة كاملة، ما الحقيقة الأهم التي تريدين أن يتفق عليها قلبكِ وعقلكِ وجسدكِ؟',
      protectorNeeds: [
        'أن حدودي الواضحة لا تحتاج لأي تبرير ولا تُنقص من أنوثتي أو محبتي.',
        'أن الخيال أو الفضول أو الإثارة العابرة لا تُلزم جسدي بأي قرار واقعي.',
        'أن راحتي وأماني وقاعدة «صفر ألم» تسبق أي استعجال أو توقع خارجي.',
      ],
      bridgeChoices: [
        'أملك اليوم معرفة صافية، وصوتاً واضحاً، وجسداً أُصغي لإشاراته باحترام وسيادة كاملة.',
        'كل خطوة أختارها أو أؤجّلها أو أغلقها هي قراري الحر، ويمكنني مراجعة بصمتي متى شئتُ.',
      ],
    },
    secondaryConfig: {
      kind: 'T9',
      includeSilentSignal: false,
      scenarios: [
        {
          id: 'sovereign-seal',
          title: 'تثبيت عبارة السيادة الختامية في حافظة صوتكِ',
          suggestedPhrases: [
            '«حدودي وإيقاعي وراحتي بيدي وحدي؛ ما أختاره يكون بدفء كامل وبصفر ألم، وما أغلقه يُحترم بهدوء تام.»',
            '«أستمع لجسدي بصدق؛ لي حق البطء والتوقّف أو الاكتفاء بالمساحة الخارجية في أي لحظة دون تبرير.»',
          ],
        },
      ],
    },
  },
] as const;

export const ARENA_DRILLS_BY_ID: Record<DrillId, ArenaDrillDefinition> =
  ARENA_DRILLS.reduce(
    (acc, drill) => {
      acc[drill.id] = drill;
      return acc;
    },
    {} as Record<DrillId, ArenaDrillDefinition>
  );

export const ARENA_TRACKS_BY_ID: Record<ArenaTrackId, ArenaTrackDefinition> =
  ARENA_TRACKS.reduce(
    (acc, track) => {
      acc[track.id] = track;
      return acc;
    },
    {} as Record<ArenaTrackId, ArenaTrackDefinition>
  );

export const DRILL_STATUS_LABELS = {
  'not-started': 'لم يبدأ',
  'in-progress': 'قيد التدريب',
  completed: 'مكتمل',
  'skipped-by-choice': 'متجاوز باختياركِ',
} as const;
