/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 2: Stage 1 Complete Data (7 Axes, Adaptive Depth Funnels, Heritage & Knowledge Matrices)
 *
 * Strictly governed by Section 10:
 * - Living Room-Voice Arabic (zero clinical jargon, zero English, zero preachy clutter)
 * - Unidimensional, zero-presupposition prompts (<= 22 words), crisp options (<= 11 words)
 * - Zero "تخيّلي" in Stage 1
 * - 10 Layer-1 base anchors -> up to 24 adaptive funnel stations (<= 28 hard cap, <= 4 per axis)
 */

import type { AxisDefinition, FunnelQuestion, Stage1AxisId } from './types.ts';

export const STAGE1_AXES: readonly (AxisDefinition & { id: Stage1AxisId; stage: 1 })[] = [
  {
    id: 's1-social',
    stage: 1,
    order: 1,
    title: 'الموروثات الاجتماعية ونظرة المجتمع',
    shortTitle: 'المجتمع',
  },
  {
    id: 's1-family',
    stage: 1,
    order: 2,
    title: 'بيت النشأة وبصمات الجسد المبكرة',
    shortTitle: 'النشأة',
    heavyAxisBreatherAfter: true,
  },
  {
    id: 's1-beliefs',
    stage: 1,
    order: 3,
    title: 'القناعات الشخصية وصورة الذات',
    shortTitle: 'القناعات',
  },
  {
    id: 's1-religious',
    stage: 1,
    order: 4,
    title: 'التصور الديني والأخلاقي وسيادة الضمير',
    shortTitle: 'الضمير والدين',
    heavyAxisBreatherAfter: true,
  },
  {
    id: 's1-knowledge',
    stage: 1,
    order: 5,
    title: 'المعرفة التشريحية والطبية والوقائية',
    shortTitle: 'المعرفة الطبية',
  },
  {
    id: 's1-psychological',
    stage: 1,
    order: 6,
    title: 'المشاعر الخفية، استجابة الجسد، والذاكرة',
    shortTitle: 'الجسد والنفس',
    heavyAxisBreatherAfter: true,
  },
  {
    id: 's1-relational',
    stage: 1,
    order: 7,
    title: 'الأمان العلائقي، التعلّق، وما بعد اللحظة',
    shortTitle: 'العلاقة والأمان',
  },
] as const;

export const STAGE1_QUESTIONS: readonly FunnelQuestion[] = [
  // ── Axis 1: Social & Cultural Heritage ────────────────────────────────────
  {
    id: 's1-soc-1',
    stage: 1,
    axisId: 's1-social',
    layer: 1,
    kind: 'heritage-matrix',
    prompt: 'ما موقفكِ الحقيقي اليوم من هذه العبارات المتداولة في المجتمع؟',
    heritageItems: [
      {
        id: 'hm-respectable',
        statement: 'المرأة المحترمة والرزينة لا تفكّر في المنطقة الخلفية ولا تسأل عنها.',
        agreeBrakes: ['social_gaze'],
        unsureSplits: ['public_private_split'],
      },
      {
        id: 'hm-double-std',
        statement: 'فضول الرجل تجاه الخلف مفهوم، لكن فضول المرأة تجاهه يقلّل من قيمتها.',
        agreeBrakes: ['social_gaze'],
        unsureSplits: ['public_private_split'],
      },
      {
        id: 'hm-women-talks',
        statement: 'أحاديث المجالس النسائية عن الألم والخطر تعكس دائماً الحقيقة الكاملة.',
        agreeBrakes: ['social_gaze', 'epistemic_myth'],
        unsureSplits: ['public_private_split'],
      },
      {
        id: 'hm-media-image',
        statement: 'المشاهد السريعة المنتشرة على المنصات تمثّل الواقع الطبيعي للعلاقة الخلفية.',
        agreeBrakes: ['epistemic_myth'],
        unsureSplits: ['high_confidence_myth'],
      },
    ],
  },
  {
    id: 's1-soc-2',
    stage: 1,
    axisId: 's1-social',
    layer: 1,
    kind: 'single-choice',
    prompt: 'حين تكونين وحدكِ خلف باب مغلق، هل يحضر حكم الناس داخل رأسكِ؟',
    options: [
      {
        id: 'soc-gaze-none',
        label: 'لا، ما يحدث في خلوتي يخصّني وحدي تماماً',
      },
      {
        id: 'soc-gaze-sometimes',
        label: 'أحياناً يمرّ صوتهم في ذهني ثم يهدأ',
        signals: {
          brakes: ['social_gaze'],
          triggers: ['CONFLICT_TRIGGER'],
        },
      },
      {
        id: 'soc-gaze-strong',
        label: 'نعم، أشعر كأن عين المجتمع تراقبني حتى وحدي',
        signals: {
          brakes: ['social_gaze'],
          triggers: ['SIS_TRIGGER'],
        },
      },
    ],
  },
  {
    id: 's1-soc-3',
    stage: 1,
    axisId: 's1-social',
    layer: 2,
    kind: 'single-choice',
    prompt: 'هل يختلف ما تُظهرينه أمام الناس عما يدور بصراحة في داخلكِ؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'soc-split-aligned',
        label: 'ما أُعلنه يطابق ما أشعر به في سري',
      },
      {
        id: 'soc-split-partial',
        label: 'أتحفّظ علناً لكن داخلي أكثر تساؤلاً ومرونة',
        signals: { splits: ['public_private_split'] },
      },
      {
        id: 'soc-split-sharp',
        label: 'الفارق كبير بين صورتي الوقورة وصوتي الخاص',
        signals: {
          splits: ['public_private_split'],
          brakes: ['social_gaze'],
        },
      },
    ],
  },
  {
    id: 's1-soc-4',
    stage: 1,
    axisId: 's1-social',
    layer: 3,
    kind: 'single-choice',
    prompt: 'فكرة الممنوع في المجتمع: ماذا تفعل في إحساسكِ الشخصي؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'soc-taboo-freeze',
        label: 'تطفئ جسدي وتترك ضيقاً وثقلاً في صدري',
        signals: { brakes: ['social_gaze'] },
      },
      {
        id: 'soc-taboo-spark',
        label: 'تُشعل فضولاً سرياً وحرارة رغم التحفّظ',
        signals: {
          accelerators: ['fantasy_autonomous'],
          splits: ['public_private_split'],
        },
      },
      {
        id: 'soc-taboo-neutral',
        label: 'لا تؤثر في إحساسي لا سلباً ولا إيجاباً',
      },
    ],
  },

  // ── Axis 2: Family Imprint & Pre-Verbal Body Shame ────────────────────────
  {
    id: 's1-fam-1',
    stage: 1,
    axisId: 's1-family',
    layer: 1,
    kind: 'single-choice',
    prompt: 'كيف تعامل بيت نشأتكِ مع الجسد والخصوصية منذ الطفولة؟',
    options: [
      {
        id: 'fam-balanced',
        label: 'بهدوء واحترام دون تخويف أو وصم للجسد',
      },
      {
        id: 'fam-silence',
        label: 'بصمت تام وتعتيم كأن الموضوع غير موجود',
        signals: {
          brakes: ['family_imprint'],
          triggers: ['CONFLICT_TRIGGER'],
        },
      },
      {
        id: 'fam-warning',
        label: 'بتحذير مباشر ومراقبة وربط الجسد بالعيب والخطر',
        signals: {
          brakes: ['family_imprint'],
          triggers: ['SIS_TRIGGER'],
        },
      },
    ],
  },
  {
    id: 's1-fam-2',
    stage: 1,
    axisId: 's1-family',
    layer: 2,
    kind: 'single-choice',
    prompt: 'هل ينفر جسدكِ تلقائياً من المنطقة الخلفية قبل أن تفكّري فيها بوعيكِ؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'fam-somatic-no',
        label: 'لا، لا يوجد نفور تلقائي قديم في جسدي',
      },
      {
        id: 'fam-somatic-hygiene',
        label: 'نعم، ارتبطت منذ الصغر بالنجاسة وعدم اللمس',
        signals: { brakes: ['family_imprint', 'disgust_hygiene'] },
      },
      {
        id: 'fam-somatic-guard',
        label: 'نعم، أشعر بانقباض خفي كأنه تنبيه مبكر بالخطر',
        signals: { brakes: ['family_imprint', 'somatic_guard'] },
      },
    ],
  },
  {
    id: 's1-fam-3',
    stage: 1,
    axisId: 's1-family',
    layer: 3,
    kind: 'single-choice',
    prompt: 'هل يزوركِ إحساس خفي بأن جرأتكِ الحميمية تخون تربية أهلكِ؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'fam-loyalty-free',
        label: 'لا، جسدي وحياتي الزوجية مساحة مستقلة تماماً',
      },
      {
        id: 'fam-loyalty-mild',
        label: 'أحياناً يخطر صوت أهلي ثم أذكّر نفسي بخصوصيتي',
        signals: { brakes: ['family_imprint'] },
      },
      {
        id: 'fam-loyalty-strong',
        label: 'نعم، أشعر أن التحرر يكسر صورة البنت المحترمة',
        signals: {
          brakes: ['family_imprint'],
          splits: ['public_private_split'],
        },
      },
    ],
  },

  // ── Axis 3: Personal Beliefs, Semantic Taboo & Rawness ────────────────────
  {
    id: 's1-bel-1',
    stage: 1,
    axisId: 's1-beliefs',
    layer: 1,
    kind: 'single-choice',
    prompt: 'أين تقف قناعتكِ الشخصية بين الكلام واللمس الخارجي والعبور الداخلي؟',
    options: [
      {
        id: 'bel-unified-closed',
        label: 'أرفضها جميعاً بنفس الدرجة من القناعة',
        signals: { triggers: ['CONFLICT_TRIGGER'] },
      },
      {
        id: 'bel-graded',
        label: 'أفرّق بوضوح بين الكلام واللمس الخارجي وبين العبور',
        signals: { accelerators: ['outer_sensory'] },
      },
      {
        id: 'bel-evolving',
        label: 'قناعتي غير ثابتة وتتغيّر بين لحظة وأخرى',
        signals: {
          triggers: ['CONFLICT_TRIGGER'],
          splits: ['cold_hot_gap'],
        },
      },
      {
        id: 'bel-open',
        label: 'لا أضع حكماً مسبقاً وأقيّم كل تفصيل براحتي',
        signals: { accelerators: ['knowledge_curiosity'] },
      },
    ],
  },
  {
    id: 's1-bel-2',
    stage: 1,
    axisId: 's1-beliefs',
    layer: 2,
    kind: 'single-choice',
    prompt: 'هل يزعجكِ اسم الممارسة وتصنيفها أكثر من الإحساس الجسدي نفسه؟',
    openCondition: { anyTriggerOnAxis: ['CONFLICT_TRIGGER', 'SIS_TRIGGER'] },
    options: [
      {
        id: 'bel-label-yes',
        label: 'نعم، الكلمة والتسمية ثقيلتان عليّ أكثر من اللمس',
        signals: { splits: ['label_vs_sensation'] },
      },
      {
        id: 'bel-label-sensation',
        label: 'لا، ما يشغلني هو الإحساس الجسدي الفعلي نفسه',
      },
      {
        id: 'bel-label-both',
        label: 'كلاهما يثير داخلي تحفّظاً متقارباً',
        signals: { splits: ['label_vs_sensation'] },
      },
    ],
  },
  {
    id: 's1-bel-3',
    stage: 1,
    axisId: 's1-beliefs',
    layer: 3,
    kind: 'single-choice',
    prompt: 'هل يربككِ أن هذا القرب يكشف تنفسكِ وردّ فعلكِ الخام بلا تجميل؟',
    openCondition: { anyTriggerOnAxis: ['CONFLICT_TRIGGER', 'SIS_TRIGGER'] },
    options: [
      {
        id: 'bel-raw-no',
        label: 'لا، أرتاح لظهور إحساسي الطبيعي كما هو',
      },
      {
        id: 'bel-raw-yes',
        label: 'نعم، أعتدتُ ضبط صورتي وأخشى فقدان هذا الضبط',
        signals: { brakes: ['body_shame_spectatoring'] },
      },
      {
        id: 'bel-raw-madonna',
        label: 'أخشى أن يتعارض الشغف الجريء مع صورتي الهادئة والأمومية',
        signals: {
          brakes: ['body_shame_spectatoring', 'social_gaze'],
          splits: ['public_private_split'],
        },
      },
    ],
  },

  // ── Axis 4: Religious & Moral Sovereignty ─────────────────────────────────
  {
    id: 's1-rel-1',
    stage: 1,
    axisId: 's1-religious',
    layer: 1,
    kind: 'single-choice',
    prompt: 'ما موقفكِ الديني والأخلاقي الأوضح تجاه درجات هذا الموضوع؟',
    options: [
      {
        id: 'rel-full-settled',
        label: 'قناعة دينية مستقرة لديّ تمنع أي قرب خلفي بالكامل',
        signals: {
          safetyOverrides: { flag_settled_religious_fullstop: true },
          boundaryTier: 'full-stop',
        },
      },
      {
        id: 'rel-outer-settled',
        label: 'أرى اللمس الخارجي مباحاً وألتزم بقناعتي بمنع الإيلاج',
        signals: {
          safetyOverrides: { flag_settled_religious_fullstop: true },
          boundaryTier: 'outer-only',
          accelerators: ['outer_sensory'],
        },
      },
      {
        id: 'rel-unsure-mix',
        label: 'لديّ التباس بين الحكم الديني الدقيق وبين الحرج الشخصي',
        signals: { triggers: ['CONFLICT_TRIGGER'] },
      },
      {
        id: 'rel-no-barrier',
        label: 'لا يوجد عائق ديني أو ضميري يشغلني في هذه المساحة',
      },
    ],
  },
  {
    id: 's1-rel-2',
    stage: 1,
    axisId: 's1-religious',
    layer: 2,
    kind: 'single-choice',
    prompt: 'من أين تشكّلت صورتكِ الدينية والأخلاقية حول هذه المساحة؟',
    openCondition: { anyTriggerOnAxis: ['CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'rel-src-study',
        label: 'من قراءة وسؤال فقهي واضح ومطمئن',
      },
      {
        id: 'rel-src-general',
        label: 'من كلام عام ومجالس دون تفريق بين الخارج والداخل',
        signals: { triggers: ['EPISTEMIC_GAP'] },
      },
      {
        id: 'rel-src-shame',
        label: 'أكتشف أن جزءاً منه خجل اجتماعي اعتدتُ تسميته حراماً',
        signals: {
          brakes: ['social_gaze'],
          splits: ['public_private_split'],
        },
      },
    ],
  },
  {
    id: 's1-rel-3',
    stage: 1,
    axisId: 's1-religious',
    layer: 3,
    kind: 'single-choice',
    prompt: 'هل يلاحقكِ لومٌ قاسٍ لمجرد خيال عابر أو لمس خارجي بلا إيلاج؟',
    openCondition: { anyTriggerOnAxis: ['CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'rel-guilt-none',
        label: 'لا، أفرّق بوضوح بين الخيال واللمس وبين الفعل المحظور',
      },
      {
        id: 'rel-guilt-heavy',
        label: 'نعم، أشعر بالذنب حتى من مجرد الفكرة في رأسي',
        signals: { brakes: ['social_gaze'] },
      },
    ],
  },

  // ── Axis 5: Anatomical, Physiological & Medical Knowledge (2 Matrices) ───
  {
    id: 's1-knw-1',
    stage: 1,
    axisId: 's1-knowledge',
    layer: 1,
    kind: 'knowledge-matrix',
    prompt: 'صنّفي هذه العبارات التشريحية حسب معرفتكِ الحالية بلا تخمين:',
    knowledgeItems: [
      {
        id: 'km-inner-wall',
        statement: 'جدار القناة الخلفية من الداخل أرقّ بكثير من جدار المهبل ولا يحتمل الجفاف.',
        scientificTruth: 'fact',
        relatedUnit: 'u1-anatomy',
      },
      {
        id: 'km-inner-ring',
        statement: 'العضلة الخلفية الداخلية لا تفتح بالأمر الإرادي، بل تحتاج ثباتاً هادئاً لتلين وحدها.',
        scientificTruth: 'fact',
        relatedUnit: 'u1-anatomy',
      },
      {
        id: 'km-hip-angle',
        statement: 'ثني الوركين أو وضع وسادة تحت الحوض يخفف انحناءة الممر ويقلّل المقاومة.',
        scientificTruth: 'fact',
        relatedUnit: 'u1-anatomy',
      },
      {
        id: 'km-saliva-enough',
        statement: 'اللعاب وحده يكفي للترطيب الخلفي متى وُجدت إثارة عالية.',
        scientificTruth: 'myth',
        relatedUnit: 'u2-neuro-lube',
      },
      {
        id: 'km-false-urge',
        statement: 'الشعور المفاجئ عند أول ضغط بالحاجة لدخول الحمام يعني أن النظافة لم تكن كافية.',
        scientificTruth: 'myth',
        relatedUnit: 'u3-sensation-rair',
      },
    ],
  },
  {
    id: 's1-knw-2',
    stage: 1,
    axisId: 's1-knowledge',
    layer: 1,
    kind: 'knowledge-matrix',
    prompt: 'وصنّفي هذه العبارات حول التزليق والوقاية وسلامة الجسد:',
    knowledgeItems: [
      {
        id: 'km-numbing-cream',
        statement: 'استخدام كريم أو بخاخ مخدّر موضعي قبل الاقتراب الخلفي وسيلة طبية آمنة لتقليل الألم.',
        scientificTruth: 'myth',
        relatedUnit: 'u2-neuro-lube',
      },
      {
        id: 'km-oil-latex',
        statement: 'المزلقات الزيتية تُضعف الواقي المطاطي وقد تُمزّقه خلال دقائق.',
        scientificTruth: 'fact',
        relatedUnit: 'u2-neuro-lube',
      },
      {
        id: 'km-harsh-enema',
        statement: 'الغسل الداخلي المتكرر بالحقن القاسية أو الصابون ضروري قبل أي اقتراب خلفي.',
        scientificTruth: 'myth',
        relatedUnit: 'u4-hygiene-safety-pcd',
      },
      {
        id: 'km-bacteria-transfer',
        statement: 'الانتقال المباشر من الخلف إلى المهبل أو مجرى البول دون غسل يسبّب التهابات بكتيرية.',
        scientificTruth: 'fact',
        relatedUnit: 'u4-hygiene-safety-pcd',
      },
      {
        id: 'km-permanent-laxity',
        statement: 'أي تجربة خلفية مهما كانت هادئة وبلا ألم تسبّب بالضرورة ارتخاءً دائماً للعضلة.',
        scientificTruth: 'myth',
        relatedUnit: 'u3-sensation-rair',
      },
    ],
  },
  {
    id: 's1-knw-3',
    stage: 1,
    axisId: 's1-knowledge',
    layer: 2,
    kind: 'single-choice',
    prompt: 'من أين تكوّنت أغلب معلوماتكِ السابقة عن هذه المنطقة؟',
    openCondition: { requiresEpistemicGap: true },
    options: [
      {
        id: 'knw-src-scare',
        label: 'قصص تحذير وتخويف سمعتُها من آخرين',
        signals: { brakes: ['epistemic_myth'] },
      },
      {
        id: 'knw-src-clips',
        label: 'مقاطع سريعة أو انطباعات متفرقة عبر الإنترنت',
        signals: { brakes: ['epistemic_myth'] },
      },
      {
        id: 'knw-src-none',
        label: 'لم أقرأ عنها من مصدر طبي واضح من قبل',
        signals: { accelerators: ['knowledge_curiosity'] },
      },
    ],
  },

  // ── Axis 6: Psychological, Autonomic Polyvagal & Body Memory ──────────────
  {
    id: 's1-psy-1',
    stage: 1,
    axisId: 's1-psychological',
    layer: 1,
    kind: 'single-choice',
    prompt: 'حين يخطر ببالكِ اقترابٌ خلفي أو تبدأ لحظته، ما أول ما يفعله جسدكِ؟',
    options: [
      {
        id: 'psy-ventral',
        label: 'يظل تنفسي هادئاً وجسدي مسترخياً ومتقبلاً',
        signals: { autonomicState: 'ventral-safe' },
      },
      {
        id: 'psy-symp',
        label: 'ينشدّ فكّي أو بطني أو فخذاي بحذر وتأهّب',
        signals: {
          autonomicState: 'sympathetic-guard',
          brakes: ['somatic_guard'],
          triggers: ['SIS_TRIGGER'],
        },
      },
      {
        id: 'psy-freeze',
        label: 'يبرد إحساسي فجأة وأصمت كأنني ابتعدتُ عن جسدي',
        signals: {
          autonomicState: 'dorsal-freeze',
          brakes: ['somatic_guard'],
          triggers: ['SIS_TRIGGER'],
        },
      },
      {
        id: 'psy-cold-hot',
        label: 'يتغيّر ردّ فعلي كلياً بين وقت البرود وذروة الإثارة',
        signals: {
          splits: ['cold_hot_gap'],
          triggers: ['CONFLICT_TRIGGER'],
        },
      },
      {
        id: 'psy-untested',
        label: 'لم أختبر هذا الشعور ولا أعرف بعد',
      },
    ],
  },
  {
    id: 's1-psy-2',
    stage: 1,
    axisId: 's1-psychological',
    layer: 1,
    kind: 'single-choice',
    prompt: 'إن حضر شعورٌ ثقيل عند التفكير في هذه المنطقة، فأيها الأقرب لكِ؟',
    options: [
      {
        id: 'psy-emo-pain',
        label: 'خوف الألم أو فقدان السيطرة على اللحظة',
        signals: { brakes: ['somatic_guard'], triggers: ['SIS_TRIGGER'] },
      },
      {
        id: 'psy-emo-disgust',
        label: 'الاشمئزاز وهاجس النظافة والرائحة',
        signals: { brakes: ['disgust_hygiene'], triggers: ['SIS_TRIGGER'] },
      },
      {
        id: 'psy-emo-shame',
        label: 'الحرج من شكل جسدي أو لونه أو الأصوات العفوية',
        signals: { brakes: ['body_shame_spectatoring'], triggers: ['SIS_TRIGGER'] },
      },
      {
        id: 'psy-emo-pcd',
        label: 'خوف هبوط مزاجي أو ضيق مفاجئ بعد انتهاء الذروة',
        signals: { brakes: ['morning_after_fear'], triggers: ['CONFLICT_TRIGGER'] },
      },
      {
        id: 'psy-emo-none',
        label: 'لا يحضر شعور ثقيل يغلب عليّ حالياً',
      },
    ],
  },
  {
    id: 's1-psy-3',
    stage: 1,
    axisId: 's1-psychological',
    layer: 2,
    kind: 'single-choice',
    prompt: 'في اللحظة التي ينقبض أو يبرد فيها جسدكِ، أين يذهب انتباه ذهنكِ؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'psy-attn-pain',
        label: 'أترقّب ألماً أو حركة سريعة مفاجئة',
        signals: { brakes: ['somatic_guard'] },
      },
      {
        id: 'psy-attn-watch',
        label: 'أراقب شكلي ونظافتي من الخارج: كيف أبدو الآن؟',
        signals: { brakes: ['body_shame_spectatoring'] },
      },
      {
        id: 'psy-attn-after',
        label: 'ينشغل بالي بما سأشعر به بعد انتهاء اللحظة',
        signals: { brakes: ['morning_after_fear'] },
      },
      {
        id: 'psy-attn-blank',
        label: 'يفرغ ذهني تماماً وأنتظر مرور اللحظة بصمت',
        signals: { autonomicState: 'dorsal-freeze' },
      },
    ],
  },
  {
    id: 's1-psy-4',
    stage: 1,
    axisId: 's1-psychological',
    layer: 3,
    kind: 'single-choice',
    prompt: 'هل يرتبط هذا الانقباض بتجربة سابقة مؤلمة أو ضغط غير مريح؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER'] },
    options: [
      {
        id: 'psy-mem-none',
        label: 'لا، هو مجرد توقّع ذهني دون تجربة سابقة',
      },
      {
        id: 'psy-mem-rushed',
        label: 'نعم، محاولة سابقة بالتراضي لكنها كانت سريعة وبلا تمهيد',
        signals: { brakes: ['past_rushed_memory'] },
      },
      {
        id: 'psy-mem-trauma',
        label: 'نعم، تجربة كان فيها ضغط أو إكراه أو تجاوز لحدّي',
        signals: { safetyOverrides: { flag_trauma_coercion: true } },
      },
    ],
  },

  // ── Axis 7: Relational Safety, Attachment & Morning-After ─────────────────
  {
    id: 's1-rlt-1',
    stage: 1,
    axisId: 's1-relational',
    layer: 1,
    kind: 'single-choice',
    prompt: 'لو طلبتِ التوقف أو الإبطاء في أي ثانية مع زوجكِ، هل تثقين باستجابته؟',
    options: [
      {
        id: 'rlt-stop-high',
        label: 'نعم، أثق أنه يتوقف فوراً بلا انزعاج ولا جدال',
      },
      {
        id: 'rlt-stop-hesitate',
        label: 'قد يتوقف، لكنني أخشى تذمّره أو فتور الجو بيننا',
        signals: {
          brakes: ['stop_button_fear', 'attachment_fawn'],
          triggers: ['SIS_TRIGGER'],
        },
      },
      {
        id: 'rlt-stop-rush',
        label: 'أخشى استعجاله أو اندفاعه قبل أن أستوعب اللحظة',
        signals: {
          brakes: ['relational_rush', 'stop_button_fear'],
          triggers: ['SIS_TRIGGER'],
        },
      },
    ],
  },
  {
    id: 's1-rlt-2',
    stage: 1,
    axisId: 's1-relational',
    layer: 2,
    kind: 'single-choice',
    prompt: 'هل تتحفّظين من الفكرة نفسها أم من أسلوب طلبها أو استعجالها؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER'] },
    options: [
      {
        id: 'rlt-style-rush',
        label: 'ما يغلقني غالباً هو الاستعجال والمفاجأة وغياب التمهيد',
        signals: { brakes: ['relational_rush'] },
      },
      {
        id: 'rlt-style-act',
        label: 'تحفّظي مرتبط بالفكرة نفسها حتى مع كامل الهدوء',
      },
      {
        id: 'rlt-style-both',
        label: 'كلاهما حاضر لكن أسلوب الاقتراب يضاعف الانغلاق',
        signals: { brakes: ['relational_rush'] },
      },
    ],
  },
  {
    id: 's1-rlt-3',
    stage: 1,
    axisId: 's1-relational',
    layer: 3,
    kind: 'single-choice',
    prompt: 'هل يقلقكِ أن تصبح التجربة حقاً مفروضاً للأبد أو تغيّر نظرته في الصباح؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER'] },
    options: [
      {
        id: 'rlt-after-safe',
        label: 'لا، احترامه لي وقراري المتجدد واضحان بيننا',
      },
      {
        id: 'rlt-after-obligation',
        label: 'أخشى أن يتحوّل الاستكشاف مرة واحدة إلى التزام دائم',
        signals: { brakes: ['stop_button_fear'] },
      },
      {
        id: 'rlt-after-respect',
        label: 'يقلقني تغيّر نظرته واحترامه لي في الصباح التالي',
        signals: { brakes: ['morning_after_fear'] },
      },
    ],
  },
  {
    id: 's1-rlt-4',
    stage: 1,
    axisId: 's1-relational',
    layer: 4,
    kind: 'single-choice',
    prompt: 'عند التوتر الحميمي بينكما، أي ميلٍ أقرب لردّ فعلكِ المعتاد؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER'] },
    options: [
      {
        id: 'rlt-att-secure',
        label: 'أعبّر بهدوء عما أريده وما أوقفه دون خوف',
      },
      {
        id: 'rlt-att-fawn',
        label: 'أميل للمجاملة والموافقة خوفاً من زعله أو فتوره',
        signals: {
          brakes: ['attachment_fawn'],
          desireDriver: 'fawning_compliance',
        },
      },
      {
        id: 'rlt-att-avoid',
        label: 'أغلق هذه المساحة تماماً كدرع لحماية استقلالي وحدودي',
        signals: { brakes: ['attachment_avoid'] },
      },
    ],
  },
] as const;
