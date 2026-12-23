import type { BlueprintId, SanctuaryIntensity } from '../types';

/* ─────────────────── 1. Empirical Proof Stats (Phase 2) ─────────────────── */
export interface EmpiricalStatItem {
  id: string;
  percent: number;
  label: string;
  detail: string;
  source: string;
}

export const HENSEL_2022_STATS: readonly EmpiricalStatItem[] = [
  {
    id: 'overall',
    percent: 43.5,
    label: 'متعة من شكلٍ ما للمس الخلفي',
    detail: 'أبلغن عن متعة حقيقية من لمس سطحي أو ضحل أو مزاوجة (٢٥.٨٪ لم يجرّبن مطلقاً).',
    source: 'Hensel et al. 2022 · PLOS ONE · N=3,017',
  },
  {
    id: 'surfacing',
    percent: 40.3,
    label: 'المداعبة السطحية (Anal Surfacing)',
    detail: 'إصبع الشريك 34.0% · العضو 31.4% · الإصبع الذاتي 20.3% · أداة خارجية 19.4%.',
    source: 'Second OMGYES Pleasure Report',
  },
  {
    id: 'shallowing',
    percent: 34.6,
    label: 'المداعبة الضحلة (Anal Shallowing)',
    detail: 'عند المدخل فقط بأقل عمق: إصبع الشريك 28.3% · العضو 25.7% · ذاتياً 15.4%.',
    source: 'Second OMGYES Pleasure Report',
  },
  {
    id: 'pairing',
    percent: 40,
    label: 'المزاوجة (Anal Pairing)',
    detail: 'تضاعف الإشارة العصبية عند الجمع مع البظر أو المهبل في الوقت نفسه.',
    source: 'Hensel et al. 2022 · PLOS ONE',
  },
];

export const LEHMILLER_2018_STATS: readonly EmpiricalStatItem[] = [
  {
    id: 'any-fantasy',
    percent: 97,
    label: 'وجود خيالات جنسية نشطة',
    detail: '٧٩٪ يتمنّون تجسيد خيالهم المفضّل داخل مساحة آمنة ومتراضية.',
    source: 'Lehmiller 2018 · Kinsey · N=4,175',
  },
  {
    id: 'bdsm-women',
    percent: 96,
    label: 'خيالات تبادل القوى لدى النساء',
    detail: 'مقابل ٩٣٪ لدى الرجال — الرغبة في الأدوار والجرأة ظاهرة إنسانية غالبة.',
    source: 'Tell Me What You Want · 2018',
  },
  {
    id: 'submission-women',
    percent: 93,
    label: 'خيال الاستسلام للقيادة الآمنة',
    detail: 'استراحة الدماغ التنفيذي المرهق داخل ثقة مطلقة وكلمة توقّف.',
    source: 'Lehmiller 2018 · النساء',
  },
  {
    id: 'bondage-women',
    percent: 85,
    label: 'خيال التقييد الحريري الرمزي',
    detail: 'تركيز الحواس على اللمس والهمس عبر وشاح رخو يسمح بدخول إصبعين.',
    source: 'Lehmiller 2018 · النساء',
  },
  {
    id: 'dom-women',
    percent: 76,
    label: 'خيال القيادة والسيادة الصريحة',
    detail: 'ارتداء تاج الملكة الآمرة وممارسة الاختيار بلا اعتذار أو خجل.',
    source: 'Lehmiller 2018 · النساء',
  },
];

/* ─────────────────── 2. Dual Control Model (SES/SIS) ─────────────────── */
export interface BrakeItem {
  id: string;
  title: string;
  whyItBlocks: string;
  releaseAction: string;
}

export const HIDDEN_BRAKES: readonly BrakeItem[] = [
  {
    id: 'brk-light',
    title: 'الضوء الأبيض أو فوضى الرؤية',
    whyItBlocks: 'يوقظ مراكز مراقبة الجسد (Spectatoring) ويرفع الكورتيزول فوراً.',
    releaseAction: 'حوّل الإضاءة إلى عنبري دافئ أو شغّل وضع التعتيم الليلي أعلى الشاشة.',
  },
  {
    id: 'brk-rush',
    title: 'الشعور بالعجلة أو الامتحان',
    whyItBlocks: 'يُطلق استجابة الكرّ والفرّ فيشدّ العضلة العاصرة الخارجية (EAS).',
    releaseAction: 'اتفقا على قاعدة «١٠ دقائق بالزيت الدافئ بلا أي طلب أو التزام».',
  },
  {
    id: 'brk-fear-pain',
    title: 'ذكرى ألم سابق أو جفاف',
    whyItBlocks: 'يرسّخ حلقة الألم الألمانية (خجل ← توتر ← تشنّج ← ألم).',
    releaseAction: 'مزلق مائي متوازن وفير + تثبيت ٤٠ ثانية لتفعيل منعكس RAIR بلا حركة.',
  },
  {
    id: 'brk-mental-load',
    title: 'ضجيج مسؤوليات النهار والأمومة',
    whyItBlocks: 'يبقي الدماغ التنفيذي قيد التشغيل ويغلق الرغبة الاستجابية (Basson).',
    releaseAction: 'إبعاد الهواتف تماماً + طقس استحمام دافئ وتبديل العطر.',
  },
  {
    id: 'brk-shame',
    title: 'صوت «الشرطية المهذبة» الداخلي',
    whyItBlocks: 'يشطر الهوية بين الزوجة المحترمة والأنثى المشتهاة.',
    releaseAction: 'سمّي الصوت الناقد بسخرية وتذكّري أرقام Lehmiller وHensel.',
  },
  {
    id: 'brk-silence',
    title: 'كتم الأنفاس والصوت',
    whyItBlocks: 'يشدّ قاع الحوض والحجاب الحاجز تلقائياً ويمنع الارتخاء.',
    releaseAction: 'أطلقي زفيراً طويلاً مسموعاً مع إسقاط الفك الأسفل الآن.',
  },
];

/* ─────────────────── 3. Jaiya's 5 Erotic Blueprints ─────────────────── */
export interface BlueprintDef {
  id: BlueprintId;
  title: string;
  english: string;
  coreDrive: string;
  superpower: string;
  shadowBrake: string;
  recommendedChamber: 'deconstruct' | 'anatomy' | 'training' | 'voice' | 'theater' | 'aftercare';
}

export const JAIYA_BLUEPRINTS: Readonly<Record<BlueprintId, BlueprintDef>> = {
  sensual: {
    id: 'sensual',
    title: 'الحسّيّة المغمورة',
    english: 'Sensual',
    coreDrive: 'تشتعل بالأجواء والحواس الخمس والزيت الدافئ والرائحة والبطء.',
    superpower: 'قدرة استثنائية على الذوبان في اللمس حين يهدأ المحيط.',
    shadowBrake: 'الفوضى، العجلة، الروائح المزعجة، أو البرودة.',
    recommendedChamber: 'training',
  },
  sexual: {
    id: 'sexual',
    title: 'الجنسية الصريحة',
    english: 'Sexual',
    coreDrive: 'تعشق الوضوح المباشر، النظرة العارية، الإيلاج، والكلمات الواضحة.',
    superpower: 'صدق نادر يزيل الحيرة ويرفع التوافق بسرعة.',
    shadowBrake: 'التمهيد المفرط البطء أو المواربة المصطنعة.',
    recommendedChamber: 'voice',
  },
  energetic: {
    id: 'energetic',
    title: 'الطاقيّة والترقّب',
    english: 'Energetic',
    coreDrive: 'تشتعل بالمسافة قبل اللمسة، النظرة، وقفات Ma، والتشويق النهاري.',
    superpower: 'مضاعفة الدوبامين بالخيال والتأجيل اللذيذ.',
    shadowBrake: 'المباشرة الفجائية أو غياب الفضاء والتشويق.',
    recommendedChamber: 'voice',
  },
  kinky: {
    id: 'kinky',
    title: 'الجريئة والمحظور',
    english: 'Kinky',
    coreDrive: 'يوقظها التابو الآمن، الأدوار، الوشاح، التقييد الرمزي، واللغة الجريئة.',
    superpower: 'عبور سقف الروتين وكسر الممنوع داخل ثقة تامة.',
    shadowBrake: 'الخجل من الحكم الأخلاقي أو الملل التقليدي.',
    recommendedChamber: 'theater',
  },
  shapeshifter: {
    id: 'shapeshifter',
    title: 'المتبدّلة الحرّة',
    english: 'Shapeshifter',
    coreDrive: 'تجمع كل البصمات وتتقلّب بينها حسب المزاج والليلة.',
    superpower: 'أعلى مرونة للتجديد وعدم الانحصار في قالب واحد.',
    shadowBrake: 'تثبيتها في أسلوب واحد كل ليلة بلا تغيير.',
    recommendedChamber: 'theater',
  },
};

export const BLUEPRINT_QUESTIONS: readonly {
  id: string;
  prompt: string;
  options: { id: BlueprintId; label: string }[];
}[] = [
  {
    id: 'bp1',
    prompt: 'ما أول شرارة تفتح جسدكِ فعلياً قبل اللمس المباشر؟',
    options: [
      { id: 'sensual', label: 'عطر دافئ وضوء عنبري وملمس حريري هادئ' },
      { id: 'energetic', label: 'رسالة نهارية غامضة ونظرة بعيدة بلا استعجال' },
      { id: 'sexual', label: 'تصريح مباشر وصريح عمّا يريده مني الليلة' },
      { id: 'kinky', label: 'فكرة سرّية جريئة أو دور جديد يكسر الروتين' },
    ],
  },
  {
    id: 'bp2',
    prompt: 'أي مشهد يجعل أنفاسكِ تتسارع فوراً؟',
    options: [
      { id: 'kinky', label: 'وشاح حريري وكلمة أمان وقيادة واثقة أو خضوع' },
      { id: 'sensual', label: 'مساج زيتي بطيء يمتدّ ٢٠ دقيقة على كامل الجسد' },
      { id: 'sexual', label: 'ضوء خافت ومشاهدة كاملة بلا غطاء أو إخفاء' },
      { id: 'shapeshifter', label: 'كل ما سبق، بشرط أن يتبدّل بين ليلة وأخرى' },
    ],
  },
  {
    id: 'bp3',
    prompt: 'ما أسرع طريقة لإغلاق «فرامل» ذهنكِ أثناء اللقاء؟',
    options: [
      { id: 'energetic', label: 'التوقّف عند الحافة ٢٥ ثانية بلا كلام عملي' },
      { id: 'sexual', label: 'إسقاط المواربة وتسمية المتعة والطلب بوضوح' },
      { id: 'kinky', label: 'الحديث بصوت خافض آمر أو خاضع داخل الميثاق' },
      { id: 'sensual', label: 'دفء الماء واللمس المتّصل البطيء فوق الجلد' },
    ],
  },
  {
    id: 'bp4',
    prompt: 'لو وصفتِ أروع ليلة لكِ بعد ٣ أشهر من التحرّر، ما عنصرها الأبرز؟',
    options: [
      { id: 'shapeshifter', label: 'توليفة مفاجئة تجمع الرقّة والجرأة والتجديد معاً' },
      { id: 'kinky', label: 'إحساس أننا عبرنا حاجزاً جديداً بلا أي ذنب أو خوف' },
      { id: 'energetic', label: 'يوم كامل من الترقّب قبل أن تلتقي الأيدي مساءً' },
      { id: 'sensual', label: 'امتداد حسي عميق وهادئ ينتهي برعاية وماء وعناق' },
    ],
  },
];

/* ─────────────────── 4. Mirror Work + Arabic Heritage ─────────────────── */
export const MIRROR_WORK_STEPS: readonly { sec: number; title: string; cue: string }[] = [
  {
    sec: 30,
    title: 'الهبوط وإسقاط الرقيب',
    cue: 'تنفّسي من البطن ٤ ثوانٍ ثم زفير طويل ٦ ثوانٍ. انظري لعينيكِ في المرآة وابتسمي بهدوء.',
  },
  {
    sec: 35,
    title: 'فصل الجسد عن الحكم',
    cue: 'اسمحي لنفسكِ بمراقبة ملمس بشرتكِ كشاهدٍ متعاطف لا كناقدة: «هذا جسدي الحيّ الذي يحقّ له أن يستمتع».',
  },
  {
    sec: 30,
    title: 'المصالحة مع المناطق المحظورة',
    cue: 'وجّهي نظركِ لمنطقة طالما لفّها الخجل وقولي بصوت مسموع: «أمنحكِ حق الدفء، الفضول، واللذة الآمنة».',
  },
  {
    sec: 25,
    title: 'استدعاء الشخصية البديلة',
    cue: 'ارفعي كتفيكِ ثم أرخيهما: «الليلة لستُ المراقِبة المهذبة… الليلة أنا امرأة حاضرة تختار شغفها بحرّية».',
  },
];

export const ARABIC_HERITAGE_CARDS: readonly {
  era: string;
  source: string;
  insight: string;
  boundaryNote: string;
}[] = [
  {
    era: 'معاصر · ٢٠٢٤',
    source: 'منصّة «الحب ثقافة» (Love Matters Arabic)',
    insight:
      'تؤكّد المنصّة العلمية العربية أن كسر الخجل الزوجي وحق المرأة الكامل في الرغبة والمتعة والنشوة ركيزتان أصيلتان لاستقرار الزواج ودفئه.',
    boundaryNote: 'مقاربة توعوية علمية حديثة للتواصل والتراضي المستمر.',
  },
  {
    era: 'التراث العربي الكلاسيكي',
    source: 'الإمام النفزاوي — «الروض العاطر في نزهة الخاطر»',
    insight:
      'وثّقت المكتبة العربية الكلاسيكية فنون المداعبة والتشويق والتقبيل والحديث العذب، وحذّرت من العجلة، مما يثبت أن الحديث الصريح عن اللذة بين الزوجين ليس غريباً على ثقافتنا.',
    boundaryNote: 'نستحضر القيمة التاريخية والنفسية للمداعبة والتشويق، مع تمييز واضح عن الضوابط الفقهية والصحية التقليدية.',
  },
  {
    era: 'الطب العربي النفسي–الجسدي',
    source: 'ابن سينا — «القانون في الطب»',
    insight:
      'ربط الشيخ الرئيس صراحةً بين الحالة النفسية والسرور والحب وبين التروية والاستجابة الجسدية، وبيّن أن الكبت والخجل المرضي يضران بالجسد والروح معاً.',
    boundaryNote: 'يتطابق مبدؤه مع نموذج الإثارة المزدوج (SES/SIS) الحديث.',
  },
  {
    era: 'جماليات الشرق واليابان',
    source: 'مفهوم Ma الياباني · التنفّس التاوي',
    insight:
      'المسافة الساكنة بين اللمسات (Ma) وإطالة «الهضبة» تحوّلان اللقاء من سباق ميكانيكي نحو النهاية إلى طقس حسّي يذيب التوتّر العصبي.',
    boundaryNote: 'أداة حسية لتهدئة الجهاز العصبي ومضاعفة المتعة.',
  },
];

/* ─────────────────── 5. Chamber 2: 4-Layer Anatomy Atlas ─────────────────── */
export type AnatomyLayerId = 'surface' | 'sphincters' | 'clitoral' | 'nerves';

export interface AnatomyLayerDef {
  id: AnatomyLayerId;
  label: string;
  headline: string;
  correctionBadge?: string;
  summary: string;
  sensationTip: string;
  safetyNote: string;
  highlights: { id: string; title: string; role: string }[];
}

export const ANATOMY_LAYERS: readonly AnatomyLayerDef[] = [
  {
    id: 'surface',
    label: 'الجلد والمستقبلات',
    headline: 'طبقة الجلد السطحية ومحيط العجان',
    summary:
      'جلد الفلقتين وثنية الفخذين وجسر العجان ومحيط الفتحة مزدحم بنهايات حسّية فائقة الدقة؛ الاستمتاع بها مستقلٌّ ومكتملٌ بذاته (40.3% في Hensel 2022).',
    sensationTip: 'ابدأ بدوائر بطيئة دافئة بالزيت الخارجي بعيداً عن الفتحة أولاً، ثم المزلق المتوازن عند المحيط.',
    safetyNote: 'فتحة الشرج خالية من الغدد المرطّبة الذاتية — المزلق إلزامي تماماً لمنع أي خدش.',
    highlights: [
      { id: 'h-peri', title: 'جسر العجان', role: 'تقاطع حسّي يربط الفرج بالمحيط الخلفي.' },
      { id: 'h-ring', title: 'المحيط الخارجي', role: 'يمتلك مستقبلات ضغط ولمس تشبه الشفتين.' },
    ],
  },
  {
    id: 'sphincters',
    label: 'العضلتان + RAIR',
    headline: 'العضلة الخارجية (EAS) والداخلية (IAS)',
    summary:
      'الخارجية (EAS) مخطّطة إرادية تنقبض بالخوف وترتخي بالتنفّس والإرخاء العكسي. الداخلية (IAS) ملساء لا إرادية ترتخي عبر منعكس RAIR عند الضغط الدافئ الثابت دون اندفاع.',
    sensationTip: 'قاعدة الـ ٤٠ ثانية: ضغط خفيف مستقرّ ومزلّق على المدخل حتى تشعر بذوبان الانقباض تلقائياً.',
    safetyNote: 'تمارين كيجل العادية (الشدّ) قد تزيد الألم لدى صاحبات فرط التوتّر (Hypertonus) — المطلوب هو الإرخاء العكسي.',
    highlights: [
      { id: 'h-eas', title: 'EAS · الإرادية', role: 'يتحكّم بها العصب الفرجي S2–S4؛ ترتخي بالزفير.' },
      { id: 'h-ias', title: 'IAS · اللاإرادية', role: 'يفتحها منعكس RAIR خلال ٢٠–٤٠ ثانية من الثبات.' },
    ],
  },
  {
    id: 'clitoral',
    label: 'البظر + الحاجز',
    headline: 'الحاجز المستقيمي المهبلي وشبكة البظر',
    summary:
      'حسب أبحاث Helen O\'Connell، الرأس الظاهر ١٠–٢٠٪ فقط من البظر. أذرعه الداخلية (Crura) تطوّق المهبل وتجاور الحاجز المستقيمي المهبلي، الذي يعمل كجسر ميكانيكي واهتزازي ينقل الضغط نحو A-Spot والبظر.',
    sensationTip: 'الجمع المتزامن بين لمس البظر الخارجي وضغط لطيف داخلي/سطحي خلفي يطلق نشوة مزدوجة (Blended Orgasm).',
    safetyNote: 'استخدم يداً نظيفة منفصلة دائماً للبظر (فصل المسارين التام).',
    highlights: [
      { id: 'h-septum', title: 'الحاجز المستقيمي المهبلي', role: 'صفيحة ليفية مرنة تنقل الضغط والذبذبة.' },
      { id: 'h-aspot', title: 'منطقة A-Spot', role: 'أعلى الجدار الأمامي للمهبل قرب انحناء المستقيم العلوي.' },
    ],
  },
  {
    id: 'nerves',
    label: 'الأعصاب S2–S4',
    headline: 'التعصيب الدقيق (تصحيح علمي جوهري)',
    correctionBadge: 'تصحيح طبي دقيق',
    summary:
      'العصب المبهم (CN X) يصل فقط حتى الثنية الطحالية للقولون ولا يعصّب المستقيم مباشرةً! التعصيب الفعلي هو: الأعصاب الحشوية الحوضية اللاودية (S2–S4)، الضفيرة الخثلية الودية (T12–L2)، والعصب الفرجي الحسي/الحركي (S2–S4).',
    sensationTip: 'التنفّس البطيء يهدّئ النغمة الذاتية العامة، بينما هبوط قاع الحوض يثبّط العصب الفرجي مباشرةً ويطلق تقاطع S2–S4.',
    safetyNote: 'التوقّف الفوري عند أي وخز حاد لأن الأعصاب الحسية لا تستجيب للضغط القسري.',
    highlights: [
      { id: 'h-s24', title: 'Pelvic Splanchnic (S2–S4)', role: 'المسؤول الفعلي عن الإشارة اللاودية الحشوية.' },
      { id: 'h-pud', title: 'Pudendal Nerve (S2–S4)', role: 'إحساس الجلد والتحكّم الحركي بـ EAS.' },
      { id: 'h-hypo', title: 'Hypogastric (T12–L2)', role: 'انقباض التوتر والدفاع الودي عند الخوف.' },
    ],
  },
];

/* ─────────────────── 6. Lube Chemistry Matrix + Medical Red Flags ─────────────────── */
export type LubeUseCase = 'skin' | 'silicone_toy' | 'glass_metal' | 'condom';
export type LubeKind = 'isotonic_water' | 'hypertonic_water' | 'silicone' | 'massage_oil';

export interface LubeVerdict {
  status: 'safe' | 'caution' | 'danger';
  headline: string;
  explanation: string;
}

export const LUBE_USE_CASES: readonly { id: LubeUseCase; label: string }[] = [
  { id: 'skin', label: 'لمس بشرة لبشرة' },
  { id: 'silicone_toy', label: 'مدرّب أو أداة سيليكون' },
  { id: 'glass_metal', label: 'أداة زجاج أو معدن' },
  { id: 'condom', label: 'مع الواقي (لاتكس)' },
];

export const LUBE_KINDS: readonly { id: LubeKind; label: string }[] = [
  { id: 'isotonic_water', label: 'مائي متوازن (Isotonic)' },
  { id: 'hypertonic_water', label: 'مائي بالسكر أو الجلسرين' },
  { id: 'silicone', label: 'سيليكوني نقي' },
  { id: 'massage_oil', label: 'زيت مساج عطري' },
];

export function evaluateLubeCombo(useCase: LubeUseCase, lube: LubeKind): LubeVerdict {
  if (lube === 'massage_oil') {
    if (useCase === 'condom') {
      return {
        status: 'danger',
        headline: 'غير آمن · يُضعف الواقي',
        explanation: 'الزيوت تسبّب تلف وتمزّق اللاتكس. خصّصي زيوت المساج للجلد الخارجي (الظهر والفخذين) فقط.',
      };
    }
    return {
      status: 'caution',
      headline: 'للجلد الخارجي فقط',
      explanation: 'زيت المساج رائع للظهر والفلقتين لكنه لا يناسب الأغشية المخاطية الداخلية أو العطور المركّزة.',
    };
  }
  if (lube === 'silicone' && useCase === 'silicone_toy') {
    return {
      status: 'danger',
      headline: 'خطر كيميائي · يتلف أداة السيليكون',
      explanation: 'المزلق السيليكوني يتفاعل كيميائياً مع ألعاب السيليكون فيذيب سطحها ويفسدها. استخدمي مزلقاً مائياً متوازناً معها!',
    };
  }
  if (lube === 'hypertonic_water') {
    return {
      status: 'caution',
      headline: 'تنبيه الأسمولية (Hypertonic)',
      explanation: 'التركيز العالي للسكر أو الجلسرين يسحب الماء من خلايا المستقيم الدقيقة ويزيد احتمال الخدوش أو الحرقان. الأفضل مزلق متوازن منخفض الأسمولية.',
    };
  }
  if (lube === 'silicone') {
    return {
      status: 'safe',
      headline: 'مثالي وأطول انزلاقاً',
      explanation: 'مقاوم للماء ويدوم طويلاً جداً ومناسب تماماً للبشرة والزجاج والمعدن والواقي.',
    };
  }
  return {
    status: 'safe',
    headline: 'آمن تماماً ومتوافق',
    explanation: 'المزلق المائي المتوازن يماثل رطوبة الخلايا الطبيعية ومتوافق مع جميع الأدوات بما فيها السيليكون الطبي. أعِيدي وضعه عند الجفاف.',
  };
}

export const MEDICAL_RED_FLAGS: readonly string[] = [
  'ألم بطني حاد أو مستمر أو يزداد حدّةً.',
  'نزيف مستقيمي غزير أو لا يتوقّف.',
  'حمّى أو قشعريرة أو مؤشرات التهاب عام.',
  'فقدان السيطرة على الإخراج أو سلس.',
];

/* ─────────────────── 7. Chamber 3: PART Ladder + Breathing + Positions ─────────────────── */
export interface PartRung {
  rung: number;
  label: string;
  timeframe: string;
  neuralGoal: string;
  steps: readonly string[];
  checkLabel: string;
}

export const PART_LADDER: readonly PartRung[] = [
  {
    rung: 0,
    label: '٠ · تهيئة الحوض وفكّ فرط التوتّر',
    timeframe: '٥–١٠ دقائق قبل أي جلسة',
    neuralGoal: 'كسر تشنّج Hypertonus وإطالة عضلات القاع الحوضي.',
    steps: [
      'دش دافئ لتليين العضلات ورفع التروية.',
      'تنفّس حجابي عميق مع Reverse Kegel (إرخاء وهبوط خفيف لا شدّ).',
      'وضعيتا الطفل السعيد (Happy Baby) ووضعية الطفل (Child\'s Pose) لدقيقة لكل منهما.',
    ],
    checkLabel: 'أشعر بارتخاء دافئ في الفك والحوض',
  },
  {
    rung: 1,
    label: '١ · إزالة التحسّس الخارجي (Surfacing)',
    timeframe: 'الجلسات ١–٢',
    neuralGoal: 'تطبيع الإشارة السطحية وإطفاء إنذار الحذر تماماً.',
    steps: [
      'تدليك خارجي دافئ بالزيت للفلقتين والعجان مع تجنّب الفتحة أول ٥ دقائق.',
      'مداعبة بظرية مستمرّة لرفع الاستثارة قبل أي اقتراب.',
      'ثبات دافئ بمزلق متوازن على المحيط الخارجي فقط لـ ٤٠ ثانية (لا دخول).',
    ],
    checkLabel: 'السطح ممتع ومثير ١٠٠٪ بلا أي توتر',
  },
  {
    rung: 2,
    label: '٢ · المدخل الضحل بإصبع واحد',
    timeframe: 'الجلسات ٢–٣',
    neuralGoal: 'تفعيل منعكس RAIR وتمرين العضلة الداخلية على الانفتاح.',
    steps: [
      'قصّ الأظافر أو ارتداء قفاز ملساء مع وفرة مزلق متوازن.',
      'الاستقرار عند أوّل عقلة إصبع أثناء زفير طويل + هبوط حوضي خفيف.',
      'ثبات تام ٢٠–٤٠ ثانية حتى يزول إحساس الشدّ كلياً دون أي تحريك سريع.',
    ],
    checkLabel: 'الانقباض يذوب بسلاسة وممتع تماماً',
  },
  {
    rung: 3,
    label: '٣ · المدرّبات المتدرّجة (Graduated Trainers)',
    timeframe: 'الأسابيع ٢–٦+',
    neuralGoal: 'توسيع التكيّف العصبي ودمج الامتلاء مع اللذة الأمامية.',
    steps: [
      'طقم سيليكون طبي متدرّج (~0.5″ ← 1.5″) بقاعدة عريضة إلزامية (Flared Base).',
      'استخدمي مزلقاً مائياً متوازناً فقط (لا سيليكوني مع أداة سيليكون!).',
      'يُرتدى ٥–١٥ دقيقة بالتزامن مع مداعبة أمامية غير خلفية — لا ترقية حجم قبل راحة تامة.',
    ],
    checkLabel: 'الحجم الحالي مريح وممتع طوال ١٠ دقائق',
  },
  {
    rung: 4,
    label: '٤ · التناغم المزدوج والأدوات المتقدّمة',
    timeframe: 'بعد التمكّن الكامل',
    neuralGoal: 'إطلاق النشوة المركّبة (S2–S4 Cross-Firing).',
    steps: [
      'تجربة الزجاج/المعدن للدفء/البرودة أو الاهتزاز الخفيف لتعطيل أي توتر.',
      'تطبيق المزاوجة (Pairing): تحفيز بظري مباشر بالتزامن مع ضغط خلفي لطيف.',
      'اعتماد الوضعية الجانبية أو التبشيرية المرتفعة بالوسائد لتصفير الألم.',
    ],
    checkLabel: 'وصلتُ لمستوى تحكّم ومتعة مزدوجة',
  },
];

export const SENSATE_FOCUS_STAGES: readonly {
  stage: number;
  title: string;
  rule: string;
  goal: string;
}[] = [
  {
    stage: 1,
    title: 'المرحلة ١ · اللمس غير الجنسي',
    rule: 'ممنوع لمس الصدر أو الأعضاء الحساسة تماماً.',
    goal: 'تدريب الحواس على الحرارة والملمس والثقل دون أي ضغط للوصول أو «الامتحان».',
  },
  {
    stage: 2,
    title: 'المرحلة ٢ · توسعة الصدر والأعضاء',
    rule: 'يُسمح بلمس كامل الجسد لكن يُمنع الإيلاج تماماً.',
    goal: 'تعليم الجهاز العصبي أن الإثارة قد تصعد وتهبط بأمان بلا التزام بنتيجة محدّدة.',
  },
  {
    stage: 3,
    title: 'المرحلة ٣ · الولوج بلا ضغط أداء',
    rule: 'تقدّم حرّ مع صلاحية إيقاف أو تعديل في أي لحظة.',
    goal: 'نقل الوعي الجسدي والاتصال الهادئ مباشرةً إلى اللقاء الكامل.',
  },
];

export interface BreathProgram {
  id: string;
  label: string;
  subtitle: string;
  phases: { label: string; seconds: number; scale: number }[];
}

export const BREATH_PROGRAMS: readonly BreathProgram[] = [
  {
    id: 'pelvic-drop',
    label: 'إرخاء ٤–٦',
    subtitle: 'إسقاط الفك والحوض وتهدئة الجهاز العصبي',
    phases: [
      { label: 'شهيق بطني يوسّع الحوض', seconds: 4, scale: 1.12 },
      { label: 'زفير طويل مسموع يُسقط الفك', seconds: 6, scale: 0.78 },
    ],
  },
  {
    id: 'reverse-kegel',
    label: 'Reverse Kegel',
    subtitle: 'إرخاء مباشر للعضلة الخارجية (EAS)',
    phases: [
      { label: 'شهيق + فتح وإطالة لطيفة', seconds: 5, scale: 1.14 },
      { label: 'ثبات دافئ بلا شدّ', seconds: 2, scale: 1.06 },
      { label: 'زفير يحرّر كل انقباض', seconds: 6, scale: 0.78 },
    ],
  },
  {
    id: 'rair-40',
    label: 'ثبات RAIR ٤٠ث',
    subtitle: 'انتظار ذوبان العضلة الداخلية اللاإرادية',
    phases: [
      { label: 'ثبات دافئ · أرخي البطن', seconds: 20, scale: 1.08 },
      { label: 'العضلة تذوب · تنفّسي بهدوء', seconds: 20, scale: 0.84 },
    ],
  },
  {
    id: 'taoist-reverse',
    label: 'تنفّس عكسي تاوي',
    subtitle: 'توزيع الحرارة من الحوض إلى كامل الجسد',
    phases: [
      { label: 'شهيق · اسحبي البطن بلطف', seconds: 4, scale: 0.88 },
      { label: 'زفير · وجّهي الدفء للظهر', seconds: 6, scale: 1.14 },
    ],
  },
  {
    id: 'ma-pause',
    label: 'وقفة Ma اليابانية',
    subtitle: 'صمت مقصود يرفع الدوبامين والتشويق',
    phases: [
      { label: 'تجمّد وتنفّس في السكون', seconds: 8, scale: 1.0 },
      { label: 'زفير عميق قبل اللمسة', seconds: 4, scale: 0.82 },
    ],
  },
];

export const POSITION_GUIDES: readonly {
  id: string;
  title: string;
  level: string;
  pillow: string;
  depthControl: string;
  clitAccess: string;
  angleDeg: number;
  note: string;
}[] = [
  {
    id: 'spoon',
    title: 'الوضعية الجانبية (الملعقة)',
    level: 'الأفضل للمبتدئات',
    pillow: 'وسادة رفيعة بين الركبتين',
    depthControl: 'ممتاز (تحدّ العمق طبيعياً)',
    clitAccess: 'حرّ تماماً بيد الزوج أو الزوجة',
    angleDeg: 10,
    note: 'أقل ضغط نفسي وجسدي؛ مثالية لأول تجارب التدرّج أو المزاوجة.',
  },
  {
    id: 'elevated-miss',
    title: 'التبشيرية المرتفعة بالوسادة',
    level: 'مبتدئة ← متوسطة',
    pillow: 'وسادة أو اثنتان صلبتان تحت الورك',
    depthControl: 'عالي مع تواصل بصري كامل',
    clitAccess: 'مباشر وسهل باليد أو بالاهتزاز',
    angleDeg: 18,
    note: 'تعديل الزاوية ١٥–٢٠° يستقيم بالقناة المنحنية ويدفع الضغط نحو الجدار الأمامي.',
  },
  {
    id: 'prone-pillow',
    title: 'الاستلقاء على البطن بوسادة',
    level: 'متوسطة',
    pillow: 'وسادة ٣–٦ سم تحت أسفل البطن والورك',
    depthControl: 'هادئ ومحتضن',
    clitAccess: 'بيدها أسفل الحوض أو بمساعدة جانبية',
    angleDeg: 15,
    note: 'تمنح إحساس الاحتواء الكامل وتُخفي مراقبة الجسد البصرية لمن يرهقها القلق.',
  },
  {
    id: 'childs-allfours',
    title: 'وضعية الطفل / الركوع',
    level: 'متقدّمة',
    pillow: 'وسادة تحت الصدر أو الركبتين',
    depthControl: 'يتطلّب إتقاناً تاماً من الطرفين',
    clitAccess: 'ممتاز من الأسفل أثناء الانحناء',
    angleDeg: 24,
    note: 'تفتح زاوية الحوض لأقصى مدى لكنها تناسب المراحل المتقدّمة بعد تمكّن كامل.',
  },
];

/* ─────────────────── 8. Chamber 4: Voice, Praise, Dirty Talk ─────────────────── */
export const VOICE_UNLOCK_LADDER: readonly {
  step: number;
  title: string;
  exercise: string;
  science: string;
}[] = [
  {
    step: 1,
    title: 'الزفير المسموع',
    exercise: 'خمس دقائق من إطلاق «آه» هادئة وطويلة مع كل زفير دون أي كلمة.',
    science: 'يربط الحنجرة بالحجاب الحاجز وقاع الحوض فيرخي العضلة الخارجية.',
  },
  {
    step: 2,
    title: 'كلمة المرساة',
    exercise: 'استخدام كلمة واحدة واضحة فقط أثناء اللمس: «أبطئ»، «هنا»، «ثبّت»، «استمر».',
    science: 'يكسر عادة الانتظار الصامت ويسقط عبء التخمين عن الشريك.',
  },
  {
    step: 3,
    title: 'الوصف والمديح الصريح',
    exercise: 'وصف ما تشعرين به أو ما تريدينه بجملة كاملة قبل الفعل بـ ٥ ثوانٍ.',
    science: 'يضاعف تطابق الإثارة (Arousal Concordance) ويحفّز الدوبامين.',
  },
  {
    step: 4,
    title: 'الصوت العاري الحرّ',
    exercise: 'التخلّي عن كتم الأنين وتسمية الرغبة والألقاب المتفق عليها بحرّية كاملة.',
    science: 'يشطب المراقب الداخلي ويثبّت أعلى مستويات الثقة والتمايز.',
  },
];

export const TELEPROMPTER_SCRIPTS: Readonly<
  Record<SanctuaryIntensity, { title: string; cues: { text: string; pauseSec: number }[] }>
> = {
  warm: {
    title: 'همس الإذابة والبطء',
    cues: [
      { text: 'تنفّسي معي الآن… لا يوجد أي استعجال الليلة.', pauseSec: 3 },
      { text: 'انظري إليّ فقط… كل ما هو خارج هذا الباب انتهى.', pauseSec: 3 },
      { text: 'كم أحب دفء بشرتكِ وهي ترتخي بين يدي…', pauseSec: 4 },
      { text: 'قولي لي بصوتكِ الهادئ: أين تريدين لمستي أولاً؟', pauseSec: 4 },
    ],
  },
  bold: {
    title: 'إيقاع الثواني الخمس والمديح',
    cues: [
      { text: 'سأضع الزيت الدافئ على ظهركِ الآن… لا تتحرّكي، اشعري بالدفء فقط.', pauseSec: 4 },
      { text: 'يا سلام عليكِ وأنتِ تستجيبين بهذا الانفتاح والهدوء…', pauseSec: 3 },
      { text: 'بعد خمس ثوانٍ سأنزل بيدي إلى هنا… هل أنتِ جاهزة؟', pauseSec: 5 },
      { text: 'لا تكتمي صوتكِ… أحب أن أسمعكِ وأنتِ تتنفسين بحرّية.', pauseSec: 4 },
    ],
  },
  unmasked: {
    title: 'ليس بعد · ذروة بلا قناع',
    cues: [
      { text: 'أغلقي عينيكِ… الليلة أنا من يقرّر الإيقاع وكلمة الأمان معكِ.', pauseSec: 3 },
      { text: 'أريدكِ أن تطلبيها بصوتكِ العاري الواضح بلا أي خجل…', pauseSec: 4 },
      { text: 'ليس بعد… اصمدي على هذه الحافة لخمس ثوانٍ وأنتِ تتنفّسين.', pauseSec: 5 },
      { text: 'رائعة… متميّزة… أحب جرأتكِ الكاملة حين تملكين ليلتكِ هكذا.', pauseSec: 4 },
    ],
  },
};

export const DAYTIME_SPARKS: readonly { time: string; label: string; text: string }[] = [
  {
    time: '٠٢:٠٠ ظهراً',
    label: 'كسر الرسمية',
    text: 'فكّرتُ بتفصيل صغير فيكِ اليوم فأفسد تركيزي تماماً… سأخبركِ به حين نغلق الباب.',
  },
  {
    time: '٠٦:٠٠ مساءً',
    label: 'وعد غامض',
    text: 'الليلة لا شاشات ولا حديث عملي… فقط ضوء دافئ وعشر دقائق كاملة بلا استعجال.',
  },
  {
    time: '٠٩:٣٠ ليلاً',
    label: 'الإشارة الأخيرة',
    text: 'جهّزي العطر والوشاح… أنا قادم لأكمّل ما بدأته رسالة الثانية ظهراً.',
  },
];

export const DIRTY_TALK_WORDS: readonly { id: string; text: string; group: string }[] = [
  { id: 'w1', text: 'يا ملكتي / أميري', group: 'ملكي ودافئ' },
  { id: 'w2', text: 'خذ وقتك وثبّت يدك هنا', group: 'توجيه مباشر' },
  { id: 'w3', text: 'أحب صوتك حين يتغيّر هكذا', group: 'مديح عصبي' },
  { id: 'w4', text: 'مجنون بكِ وبانفتاحكِ الليلة', group: 'مديح جريء' },
  { id: 'w5', text: 'لا أريد تمثيل الخجل الليلة', group: 'كسر القناع' },
  { id: 'w6', text: 'أمرني بما تريد الآن', group: 'تبادل قوى' },
  { id: 'w7', text: 'ببطء أكثر… ليس بعد', group: 'رفع الدوبامين' },
  { id: 'w8', text: 'أشعر بكل تفصيلة وأريد المزيد', group: 'صراحة عارية' },
  { id: 'w9', text: 'عاقبيني بالانتظار', group: 'مشاغبة متراضية' },
  { id: 'w10', text: 'جسدكِ يجنّنني تحت هذا الضوء', group: 'إعجاب بصري' },
];

/* ─────────────────── 9. Chamber 5 & 6: Consent, Aftercare & Energy ─────────────────── */
export const CONSENT_FRAMEWORKS: readonly { code: string; title: string; summary: string }[] = [
  {
    code: 'SSC',
    title: 'آمن، واعٍ، متراضٍ',
    summary: 'الإطار الأساسي لأمان الممارسة ووعي الطرفين وموافقتهما المتجددة.',
  },
  {
    code: 'RACK',
    title: 'تراضٍ واعٍ بالمخاطر',
    summary: 'الاعتراف بأن لكل تجربة جريئة هامش مخاطرة جسدية أو عاطفية يستلزم علماً واستعداداً مسبقاً.',
  },
  {
    code: 'PRICK',
    title: 'المسؤولية الشخصية الكاملة',
    summary: 'كل شريك مسؤول عن إعلان حدوده وإشارات توقفه ولا ينقل المسؤولية للآخر.',
  },
];

export const AFTERCARE_CHECKLIST: readonly { id: string; text: string }[] = [
  { id: 'ac-water', text: 'كوب ماء دافئ أو فاتر لإعادة التوازن الجسدي.' },
  { id: 'ac-towel', text: 'منشفة قطنية دافئة ولمسة هادئة مطمئنة.' },
  { id: 'ac-hug', text: 'عناق متصل لمدة ١٠ دقائق بلا هواتف (نافذة الأوكسيتوسين).' },
  { id: 'ac-name', text: 'العودة الهادئة ومديح دافئ باسمكِ الحقيقي.' },
  { id: 'ac-morning', text: 'همسة صباحية قصيرة في اليوم التالي لتثبيت الأمان ومنع Sub-Drop.' },
];

export const ENERGY_MIDDLE_GROUND: readonly {
  range: string;
  title: string;
  suggestion: string;
}[] = [
  {
    range: 'طاقة منخفضة (٠–٤٠٪)',
    title: 'قرب دافئ بلا مجهود',
    suggestion: 'استلقاء متلامس، تدليك كتفين وظهر بالزيت الدافئ ١٠ دقائق، أو همسات وأحضان مع تأجيل الجرأة بوعد زمني محدّد.',
  },
  {
    range: 'طاقة متوسطة (٤١–٧٠٪)',
    title: 'موجة مركّزة وخفيفة',
    suggestion: 'اختيار لمسة واحدة محبّبة فقط (اللسان، أو السطح المزلّق ٤٠ ثانية، أو مداعبة بظرية بطيئة) بلا اشتراط إيلاج.',
  },
  {
    range: 'طاقة عالية (٧١–١٠٠٪)',
    title: 'ليلة كاملة بلا كبح',
    suggestion: 'انتقلا إلى مسرح الخيال أو ميثاق الليلة وجرّبا خطوة جديدة من السُلّم أو السحب المتطابق.',
  },
];

export const EXTRA_SWIPE_CARDS: readonly {
  id: string;
  title: string;
  kicker: string;
  wife: string;
  husband: string;
}[] = [
  {
    id: 'sx-mirror-work',
    title: 'طقس المرآة والنور العنبري',
    kicker: 'جرأة بصرية',
    wife: 'الوقوف دقيقة واحدة في ضوء الشموع أمام المرآة ورؤية جسدي بعينيه بلا غطاء.',
    husband: 'المديح المحدّد بالصوت الهادئ دون استعجال.',
  },
  {
    id: 'sx-alter-ego',
    title: 'ليلة الشخصية البديلة (Alter Ego)',
    kicker: 'تبادل قوى',
    wife: 'اختيار اسم مسائي سري وعطر مختلف لإسقاط حياء النهار تماماً.',
    husband: 'معاملتها كغريبة ساحرة يكتشفها لأول مرة.',
  },
  {
    id: 'sx-part-level1',
    title: 'السطح الخلفي المزلّق ٤٠ ثانية',
    kicker: 'تدريب خلفي',
    wife: 'استكشاف خارجي دافئ بالزيت والمزلق مع البظر بلا أي توقع لدخول.',
    husband: 'فصل اليدين تماماً والثبات الهادئ أثناء زفيرها.',
  },
  {
    id: 'sx-praise-5sec',
    title: 'سرد الثواني الخمس والمديح',
    kicker: 'لغة وصوت',
    wife: 'سماع وصف ما سيفعله قبل كل لمسة بـ ٥ ثوانٍ مع مديح صريح.',
    husband: 'الإبطاء واستخدام وقفات الصمت (Ma) لمضاعفة الترقّب.',
  },
  {
    id: 'sx-trainer-solo',
    title: 'تجربة مدرّب سيليكون متدرّج',
    kicker: 'تدريب خلفي',
    wife: 'خطوة هادئة بمقاس صغير وقاعدة عريضة مع مزلق مائي متوازن فقط.',
    husband: 'دعم الاسترخاء والاحتواء بلا أي استعجال أو مقارنة.',
  },
  {
    id: 'sx-dual-pairing',
    title: 'المزاوجة (بظر + لمس خلفي)',
    kicker: 'نشوة مزدوجة',
    wife: 'توحيد الإشارة بين الأمام والخلف في نفس الثانية (Pairing).',
    husband: 'الحفاظ على إيقاع ثابت عند الحافة وعدم تغييره آخر ١٥ ثانية.',
  },
];
