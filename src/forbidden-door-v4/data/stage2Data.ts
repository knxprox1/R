/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Phase 2: Stage 2 Complete Data (7 Axes, 8 Independent States, 7-Station Sensory Continuum,
 *          Preference Hydration Chips, Cross-Axis Boundary Short-Circuit, & Medical Red Flags)
 *
 * Incorporates peer-reviewed female sensory pleasure research (Surfacing / Pairing / Shallowing),
 * Dual Control Model (SES/SIS), Sexual Non-Concordance, Arousal-Induced Disgust Suppression,
 * and Post-Coital Dysphoria — all translated 100% into Living Room-Voice Arabic.
 */

import { STAGE1_QUESTIONS } from './stage1Data.ts';
import type {
  AxisDefinition,
  DistinctStateKey,
  FunnelQuestion,
  SensoryStationId,
  Stage2AxisId,
} from './types.ts';

export const STAGE2_AXES: readonly (AxisDefinition & { id: Stage2AxisId; stage: 2 })[] = [
  {
    id: 's2-curiosity',
    stage: 2,
    order: 1,
    title: 'الفضول وقنوات الاهتمام',
    shortTitle: 'الفضول',
  },
  {
    id: 's2-fantasy',
    stage: 2,
    order: 2,
    title: 'الانجذاب والخيال الحر',
    shortTitle: 'الخيال',
  },
  {
    id: 's2-arousal',
    stage: 2,
    order: 3,
    title: 'الإثارة، الفجوة، والتزامن الأمامي',
    shortTitle: 'الإثارة',
  },
  {
    id: 's2-desire',
    stage: 2,
    order: 4,
    title: 'الرغبة، أصالة الدافع، والحالات الثماني',
    shortTitle: 'الرغبة والدافع',
  },
  {
    id: 's2-boundaries',
    stage: 2,
    order: 5,
    title: 'الحدود الأربعة، السلامة الصحية، وما بعد اللقاء',
    shortTitle: 'الحدود والسلامة',
    heavyAxisBreatherAfter: true,
  },
  {
    id: 's2-preferences',
    stage: 2,
    order: 6,
    title: 'التفضيلات الدقيقة والأجواء',
    shortTitle: 'التفضيلات',
  },
  {
    id: 's2-sensory',
    stage: 2,
    order: 7,
    title: 'الطيف الحسي السباعي وبصمة الجسد',
    shortTitle: 'الطيف الحسي',
  },
] as const;

export interface DistinctStateMeta {
  key: DistinctStateKey;
  label: string;
  clarifier: string;
}

export const DISTINCT_STATES_META: readonly DistinctStateMeta[] = [
  { key: 'curiosity', label: 'الفضول', clarifier: 'رغبة في الفهم دون نية فعل' },
  { key: 'attraction', label: 'الانجذاب', clarifier: 'شدّ انتباه لتفصيل حسي أو لفظي' },
  { key: 'fantasy', label: 'الخيال', clarifier: 'مشهد ذهني حر غير مُلزم' },
  { key: 'arousal', label: 'الإثارة', clarifier: 'استجابة جسدية تلقائية ليست موافقة' },
  { key: 'desire', label: 'الرغبة', clarifier: 'دافع شخصي واعٍ لكِ أنتِ' },
  { key: 'preference', label: 'التفضيل', clarifier: 'الإيقاع والأسلوب الذي ترتاحين له' },
  { key: 'readiness', label: 'الاستعداد', clarifier: 'جاهزية النفس والأمان والوقت الآن' },
  { key: 'consent', label: 'الموافقة', clarifier: 'قرار حر محدّد وقابل للسحب فوراً' },
] as const;

export interface SensoryStationMeta {
  id: SensoryStationId;
  title: string;
  description: string;
  isOuterOnlySafe: boolean;
}

export const SENSORY_STATIONS_META: readonly SensoryStationMeta[] = [
  {
    id: 1,
    title: 'البصري واللفظي',
    description: 'النظرة والإعجاب والكلام الحميمي الواضح',
    isOuterOnlySafe: true,
  },
  {
    id: 2,
    title: 'اللمس السطحي الواسع',
    description: 'مسح دافئ لأسفل الظهر والأرداف وباطن الفخذين',
    isOuterOnlySafe: true,
  },
  {
    id: 3,
    title: 'جسر العجان',
    description: 'المنطقة الحساسة الفاصلة بين الفرج والخلف',
    isOuterOnlySafe: true,
  },
  {
    id: 4,
    title: 'المداعبة الحافية الخارجية',
    description: 'لمس مزلّق لطيف أو فموي على الحافة دون أي عبور',
    isOuterOnlySafe: true,
  },
  {
    id: 5,
    title: 'التزامن المزدوج',
    description: 'تحفيز البظر أو الصدر بالتوازي مع اللمس الخلفي الخارجي',
    isOuterOnlySafe: true,
  },
  {
    id: 6,
    title: 'العبور السطحي البطيء',
    description: 'عتبة المدخل الخارجية فقط ببطء وتحكمكِ الكامل',
    isOuterOnlySafe: false,
  },
  {
    id: 7,
    title: 'العمق والإيقاع المتكامل',
    description: 'الامتلاء العميق بعد التكيّف الكامل وارتخاء الحوض',
    isOuterOnlySafe: false,
  },
] as const;

export const STAGE2_QUESTIONS: readonly FunnelQuestion[] = [
  // ── Axis 1: Curiosity & Attention Channels ────────────────────────────────
  {
    id: 's2-cur-1',
    stage: 2,
    axisId: 's2-curiosity',
    layer: 1,
    kind: 'multi-choice',
    prompt: 'أي نوع من الفضول تجدينه حاضراً داخلكِ تجاه هذه المساحة؟',
    options: [
      {
        id: 'cur-know',
        label: 'فضول معرفي لفهم الجسد والحقائق الطبية فقط',
        signals: {
          accelerators: ['knowledge_curiosity'],
          distinctStates: { curiosity: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'cur-verbal',
        label: 'فضول نحو الكلام الصريح والتعبير الحميمي',
        signals: {
          accelerators: ['verbal_boldness'],
          distinctStates: { curiosity: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'cur-outer',
        label: 'فضول نحو اللمس والمداعبة الخارجية المريحة',
        signals: {
          accelerators: ['outer_sensory'],
          distinctStates: { curiosity: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'cur-deep',
        label: 'فضول نحو استكشاف التدرّج والعبور مستقبلاً',
        signals: {
          accelerators: ['deep_curiosity'],
          distinctStates: { curiosity: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'cur-none',
        label: 'لا يوجد فضول حاضر لديّ في هذه المرحلة',
        signals: { distinctStates: { curiosity: 'absent' } },
      },
    ],
  },
  {
    id: 's2-cur-2',
    stage: 2,
    axisId: 's2-curiosity',
    layer: 2,
    kind: 'single-choice',
    prompt: 'متى يزوركِ هذا الفضول غالباً وبأكثر وضوح؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER'] },
    options: [
      {
        id: 'cur-when-solo',
        label: 'في خلوتي الهادئة وأنا أفكّر مع نفسي',
        signals: { accelerators: ['fantasy_autonomous'] },
      },
      {
        id: 'cur-when-hot',
        label: 'أثناء العلاقة حين ترتفع الإثارة والدفء',
        signals: { splits: ['cold_hot_gap'] },
      },
      {
        id: 'cur-when-cue',
        label: 'عند سماع كلمة جريئة أو لمسة قريبة عابرة',
        signals: { accelerators: ['verbal_boldness'] },
      },
    ],
  },

  // ── Axis 2: Attraction & Free Fantasy ─────────────────────────────────────
  {
    id: 's2-fan-1',
    stage: 2,
    axisId: 's2-fantasy',
    layer: 1,
    kind: 'single-choice',
    prompt: 'هل يزوركِ مشهدٌ تخيّلي مرتبط بهذه المنطقة في ذهنكِ؟',
    options: [
      {
        id: 'fan-auto',
        label: 'نعم، يشتعل تلقائياً في خلوتي الخاصة',
        signals: {
          accelerators: ['fantasy_autonomous'],
          distinctStates: { fantasy: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'fan-resp',
        label: 'يظهر فقط إذا حرّكه همس زوجي أو تمهيد دافئ',
        signals: {
          distinctStates: { fantasy: 'conditional' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'fan-mixed',
        label: 'يزورني أحياناً ويصاحبه حرج أو تردّد',
        signals: {
          distinctStates: { fantasy: 'conditional' },
          triggers: ['CONFLICT_TRIGGER'],
        },
      },
      {
        id: 'fan-none',
        label: 'لا يزورني أي خيال في هذا الاتجاه',
        signals: { distinctStates: { fantasy: 'absent' } },
      },
    ],
  },
  {
    id: 's2-fan-2',
    stage: 2,
    axisId: 's2-fantasy',
    layer: 2,
    kind: 'multi-choice',
    prompt: 'تخيّلي مشهداً مريحاً لكِ: أي تفصيلٍ يجذب انتباهكِ فيه أكثر؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'fan-el-visual',
        label: 'النظرة والإعجاب والانكشاف البصري الآمن',
        signals: { distinctStates: { attraction: 'present' } },
      },
      {
        id: 'fan-el-audio',
        label: 'الهمس والكلام الصريح ونبرة الصوت القريبة',
        signals: {
          accelerators: ['verbal_boldness'],
          distinctStates: { attraction: 'present' },
        },
      },
      {
        id: 'fan-el-tactile',
        label: 'الدفء والزيت ولمسة اليد الهادئة على الأرداف',
        signals: {
          accelerators: ['outer_sensory'],
          distinctStates: { attraction: 'present' },
        },
      },
      {
        id: 'fan-el-surrender',
        label: 'الاستسلام الواثق وأنا مطمئنة تماماً لسيادتي',
        signals: { distinctStates: { attraction: 'present' } },
      },
    ],
  },
  {
    id: 's2-fan-3',
    stage: 2,
    axisId: 's2-fantasy',
    layer: 3,
    kind: 'single-choice',
    prompt: 'كيف تنظرين إلى نقل هذا المشهد من ذهنكِ إلى الواقع؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'fan-stay-mind',
        label: 'أفضّل بقاءه خيالاً حراً في ذهني فقط دون تنفيذ',
        signals: { distinctStates: { readiness: 'absent' } },
      },
      {
        id: 'fan-bridge-outer',
        label: 'يميل جزء مني لاستكشاف جانبه الخارجي فقط',
        signals: { accelerators: ['outer_sensory'] },
      },
      {
        id: 'fan-bridge-gradual',
        label: 'أرغب في استكشافه واقعياً بتدرّج هادئ وبشروطي',
        signals: { accelerators: ['deep_curiosity'] },
      },
    ],
  },

  // ── Axis 3: Arousal, Cold-to-Hot Shift & Anterior Pairing ─────────────────
  {
    id: 's2-aro-1',
    stage: 2,
    axisId: 's2-arousal',
    layer: 1,
    kind: 'single-choice',
    prompt: 'كيف تتغيّر نظرتكِ للّمس الخلفي بين برود النهار وذروة الإثارة؟',
    options: [
      {
        id: 'aro-big-shift',
        label: 'ينفّرني في البرود النهاري لكنه يلين أو يثيرني عند الذروة',
        signals: {
          splits: ['cold_hot_gap'],
          distinctStates: { arousal: 'conditional' },
          triggers: ['SES_TRIGGER', 'CONFLICT_TRIGGER'],
        },
      },
      {
        id: 'aro-steady-open',
        label: 'أشعر بانفتاح هادئ تجاهه في الحالتين',
        signals: {
          distinctStates: { arousal: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'aro-steady-closed',
        label: 'يظل غير مرغوب لديّ حتى عند أعلى إثارة',
        signals: { distinctStates: { arousal: 'absent' } },
      },
      {
        id: 'aro-unsure',
        label: 'لم ألاحظ الفارق بين الحالتين بعد',
        signals: { distinctStates: { arousal: 'unsure' } },
      },
    ],
  },
  {
    id: 's2-aro-2',
    stage: 2,
    axisId: 's2-arousal',
    layer: 2,
    kind: 'single-choice',
    prompt: 'كيف يؤثر تحفيز البظر والصدر أو النشوة الأولى على تقبّلكِ للّمس الخلفي؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'aro-pair-huge',
        label: 'يغيّر استجابتي جذرياً ويجعل اللمس أدفأ وأسهل بكثير',
        signals: { accelerators: ['anterior_coactivation'] },
      },
      {
        id: 'aro-pair-mild',
        label: 'يساعدني على الارتخاء وتخفيف التركيز على التوتر',
        signals: { accelerators: ['anterior_coactivation'] },
      },
      {
        id: 'aro-pair-untested',
        label: 'لم أجرّب الجمع بينهما من قبل',
      },
    ],
  },
  {
    id: 's2-aro-3',
    stage: 2,
    axisId: 's2-arousal',
    layer: 3,
    kind: 'single-choice',
    prompt: 'هل لاحظتِ يوماً اختلافاً بين استجابة جسدكِ التلقائية وبين قرار عقلكِ؟',
    openCondition: { anyTriggerOnAxis: ['CONFLICT_TRIGGER', 'SES_TRIGGER'] },
    options: [
      {
        id: 'aro-nc-aligned',
        label: 'غالباً ما يتوافق إحساس جسدي مع قرار عقلي',
      },
      {
        id: 'aro-nc-mind-yes',
        label: 'أحياناً يرغب ذهني لكن جسدي يظل منقبضاً أو بارداً',
        signals: {
          splits: ['mind_yes_body_no'],
          brakes: ['somatic_guard'],
        },
      },
      {
        id: 'aro-nc-body-yes',
        label: 'أحياناً يتحرّك جسدي بإثارة عابرة وعقلي غير مستعد',
        signals: { splits: ['body_yes_mind_no'] },
      },
    ],
  },

  // ── Axis 4: Desire Driver & 8 Independent States Separator ────────────────
  {
    id: 's2-des-1',
    stage: 2,
    axisId: 's2-desire',
    layer: 1,
    kind: 'single-choice',
    prompt: 'عندما تراودكِ فكرة استكشاف المنطقة الخلفية، ما الصوت الأقرب للحقيقة داخلكِ؟',
    options: [
      {
        id: 'des-autonomous',
        label: 'فضول أو رغبة تخصّني أنا أولاً',
        signals: {
          desireDriver: 'autonomous',
          distinctStates: { desire: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'des-responsive',
        label: 'لا أطلبها وحدي، لكنها قد تنشأ معي بالدفء والتمهيد الآمن',
        signals: {
          desireDriver: 'responsive',
          distinctStates: { desire: 'conditional' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'des-fawning',
        label: 'أفكّر فيها أساساً لإرضاء زوجي أو خوفاً من فتوره',
        signals: {
          desireDriver: 'fawning_compliance',
          brakes: ['attachment_fawn'],
          distinctStates: { desire: 'absent' },
          triggers: ['CONFLICT_TRIGGER'],
        },
      },
      {
        id: 'des-absent',
        label: 'لا أجد داخلي رغبة فيها حالياً',
        signals: {
          desireDriver: 'absent',
          distinctStates: { desire: 'absent' },
        },
      },
    ],
  },
  {
    id: 's2-des-2',
    stage: 2,
    axisId: 's2-desire',
    layer: 1,
    kind: 'state-separator',
    prompt: 'افصلي بوضوح بين كل حالة من الحالات الثماني داخلكِ الآن:',
  },
  {
    id: 's2-des-3',
    stage: 2,
    axisId: 's2-desire',
    layer: 2,
    kind: 'single-choice',
    prompt: 'ما الشرط الأكثر حسماً لكي تشعري باستعداد حقيقي ومطمئن؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'des-ready-relation',
        label: 'يقيني التام ببطء زوجي واستجابته لزر التوقف فوراً',
        signals: { brakes: ['stop_button_fear'] },
      },
      {
        id: 'des-ready-body',
        label: 'تهيئة الجسد والنظافة والوقت الكافي والاحتقان الأمامي',
        signals: { preferenceChips: ['تمهيد أمامي طويل', 'وقت بلا استعجال'] },
      },
      {
        id: 'des-ready-mind',
        label: 'صفاء ذهني وزوال الحرج الداخلي قبل البدء',
      },
      {
        id: 'des-ready-none',
        label: 'لا أبحث عن استعداد عملي في الوقت الراهن',
        signals: { distinctStates: { readiness: 'absent' } },
      },
    ],
  },

  // ── Axis 5: Granular Preferences (Hydrates Stage 4 Builders) ──────────────
  {
    id: 's2-prf-1',
    stage: 2,
    axisId: 's2-preferences',
    layer: 1,
    kind: 'multi-choice',
    preferenceChannel: 'lighting-visual',
    prompt: 'أي أجواء وتهيئة تجعل جسدكِ أهدأ وأكثر حضوراً في الخلوة؟',
    options: [
      {
        id: 'prf-dim-light',
        label: 'إضاءة دافئة خافتة مريحة للعين',
        signals: {
          preferenceChips: ['إضاءة دافئة خافتة'],
          distinctStates: { preference: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'prf-unhurried',
        label: 'وقت واسع بلا أي استعجال أو مقاطعة',
        signals: {
          preferenceChips: ['وقت واسع بلا استعجال'],
          distinctStates: { preference: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'prf-warm-shower',
        label: 'استحمام دافئ وتهيئة شخصية هادئة قبلها',
        signals: {
          preferenceChips: ['استحمام دافئ قبل اللقاء'],
          distinctStates: { preference: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
      {
        id: 'prf-warm-oil',
        label: 'زيت دافئ ومساج بطيء لأسفل الظهر والأرداف',
        signals: {
          preferenceChips: ['مساج دافئ لأسفل الظهر والأرداف'],
          accelerators: ['outer_sensory'],
          distinctStates: { preference: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
    ],
  },
  {
    id: 's2-prf-2',
    stage: 2,
    axisId: 's2-preferences',
    layer: 1,
    kind: 'single-choice',
    preferenceChannel: 'verbal-sound',
    prompt: 'ما أسلوب الكلام والصوت الأقرب لراحتكِ في اللحظات الحميمية؟',
    options: [
      {
        id: 'prf-v-soft',
        label: 'همس رقيق ومطمئن بكلمات دافئة',
        signals: { preferenceChips: ['همس رقيق ومطمئن'] },
      },
      {
        id: 'prf-v-clear',
        label: 'صراحة واضحة وواثقة دون ابتذال',
        signals: {
          preferenceChips: ['صراحة واضحة بلا ابتذال'],
          accelerators: ['verbal_boldness'],
        },
      },
      {
        id: 'prf-v-bold',
        label: 'جرأة لفظية مباشرة تُشعل اللحظة',
        signals: {
          preferenceChips: ['جرأة لفظية مباشرة'],
          accelerators: ['verbal_boldness'],
        },
      },
      {
        id: 'prf-v-quiet',
        label: 'هدوء وصمت مع الاعتماد على لغة اللمس والتنفس',
        signals: { preferenceChips: ['هدوء ولغة اللمس والتنفس'] },
      },
    ],
  },
  {
    id: 's2-prf-3',
    stage: 2,
    axisId: 's2-preferences',
    layer: 2,
    kind: 'single-choice',
    preferenceChannel: 'pace-pause',
    prompt: 'تخيّلي لمساً قريباً من المدخل: أي إيقاع يمنح جسدكِ أعلى أمان؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER'] },
    skipOnBoundaryTiers: ['full-stop', 'outer-only'],
    options: [
      {
        id: 'prf-p-surface',
        label: 'البقاء على الحافة الخارجية بلمس مزلّق لطيف أولاً',
        signals: { preferenceChips: ['مداعبة خارجية مزلّقة أولاً'] },
      },
      {
        id: 'prf-p-pause60',
        label: 'ثبات هادئ لستين ثانية عند المدخل حتى تذوب المقاومة',
        signals: { preferenceChips: ['ثبات هادئ ٦٠ ثانية عند المدخل'] },
      },
      {
        id: 'prf-p-selfpace',
        label: 'أن أتحكم أنا بيدي ووضعي في سرعة الاقتراب بالكامل',
        signals: { preferenceChips: ['تحكمي الكامل بالسرعة والوضعية'] },
      },
    ],
  },
  {
    id: 's2-prf-4',
    stage: 2,
    axisId: 's2-preferences',
    layer: 3,
    kind: 'single-choice',
    preferenceChannel: 'control-dynamic',
    prompt: 'في ديناميكية القيادة والتحكم، أي دور يُشعركِ بأكبر راحة؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER', 'CONFLICT_TRIGGER'] },
    options: [
      {
        id: 'prf-c-lead',
        label: 'أن أقود أنا الإيقاع والخطوات بالكامل',
        signals: { preferenceChips: ['قيادتي الكاملة للإيقاع'] },
      },
      {
        id: 'prf-c-guided',
        label: 'أن يقود هو بهدوء مع التزامه التام بإشارتي',
        signals: { preferenceChips: ['قيادة هادئة مرتبطة بإشارتي'] },
      },
      {
        id: 'prf-c-fluid',
        label: 'مرونة متبادلة تتبدّل حسب إحساس اللحظة',
        signals: { preferenceChips: ['مرونة متبادلة حسب اللحظة'] },
      },
    ],
  },

  // ── Axis 6: 7-Station Sensory Continuum & Body Tension Signature ──────────
  {
    id: 's2-sns-1',
    stage: 2,
    axisId: 's2-sensory',
    layer: 1,
    kind: 'sensory-continuum',
    prompt: 'حدّدي درجة راحتكِ الحالية عند كل محطة في الطيف الحسي:',
    scopeOuterOnlyStations: true,
    skipOnBoundaryTiers: ['full-stop'],
  },
  {
    id: 's2-sns-2',
    stage: 2,
    axisId: 's2-sensory',
    layer: 2,
    kind: 'multi-choice',
    prompt: 'حين يتسلّل التوتر إلى جسدكِ، أين تظهر أول علامة له غالباً؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER', 'SIS_TRIGGER'] },
    options: [
      {
        id: 'sns-t-jaw',
        label: 'شدّ الفك وضمّ الأسنان أو عضّ الشفة',
        signals: {
          autonomicState: 'sympathetic-guard',
          brakes: ['somatic_guard'],
        },
      },
      {
        id: 'sns-t-breath',
        label: 'حبس النفس أو تسارعه في أعلى الصدر',
        signals: {
          autonomicState: 'sympathetic-guard',
          brakes: ['somatic_guard'],
        },
      },
      {
        id: 'sns-t-pelvis',
        label: 'قفل الفخذين وانقباض أسفل الحوض تلقائياً',
        signals: {
          autonomicState: 'sympathetic-guard',
          brakes: ['somatic_guard'],
        },
      },
      {
        id: 'sns-t-numb',
        label: 'برود مفاجئ أو خدر وانفصال عن النصف السفلي',
        signals: {
          autonomicState: 'dorsal-freeze',
          brakes: ['somatic_guard'],
        },
      },
    ],
  },
  {
    id: 's2-sns-3',
    stage: 2,
    axisId: 's2-sensory',
    layer: 3,
    kind: 'single-choice',
    prompt: 'كيف تميّزين في تصوركِ بين ضغط الامتلاء وبين الألم الحقيقي؟',
    openCondition: { anyTriggerOnAxis: ['SES_TRIGGER'] },
    skipOnBoundaryTiers: ['full-stop', 'outer-only'],
    options: [
      {
        id: 'sns-p-clear',
        label: 'أفرّق جيداً وأعلم أن الألم الحاد يعني التوقف فوراً',
      },
      {
        id: 'sns-p-unsure',
        label: 'أخشى ألا أميّز بين الضغط الطبيعي وبداية الألم',
        signals: { brakes: ['somatic_guard'] },
      },
      {
        id: 'sns-p-endure',
        label: 'كنتُ أظن أن تحمّل بعض الألم في البداية أمر طبيعي',
        signals: { brakes: ['epistemic_myth', 'somatic_guard'] },
      },
    ],
  },

  // ── Axis 7: 4 Scoped Boundaries, Medical Red Flags & Post-Experience ──────
  {
    id: 's2-bnd-1',
    stage: 2,
    axisId: 's2-boundaries',
    layer: 1,
    kind: 'single-choice',
    prompt: 'أين تقف حدودكِ الحالية الواضحة تجاه المنطقة الخلفية اليوم؟',
    options: [
      {
        id: 'bnd-full-stop',
        label: 'حدّ قاطع صلب: لا أرغب بأي قرب خلفي حالياً',
        signals: {
          boundaryTier: 'full-stop',
          distinctStates: { consent: 'absent', readiness: 'absent' },
          boundaryNote: 'حدّي الحالي إغلاق تام أمام أي قرب خلفي.',
        },
      },
      {
        id: 'bnd-outer-only',
        label: 'المساحة الخارجية فقط: لمس وتدليك دون أي عبور داخلي',
        signals: {
          boundaryTier: 'outer-only',
          accelerators: ['outer_sensory'],
          triggers: ['SES_TRIGGER'],
          boundaryNote: 'مساحتي المريحة خارجية فقط دون أي إيلاج أو عبور.',
        },
      },
      {
        id: 'bnd-conditional',
        label: 'حدّ شرطي مرن: مرتبط بتحقق أمان وتهيئة وشروط محددة',
        signals: {
          boundaryTier: 'conditional',
          distinctStates: { readiness: 'conditional' },
          triggers: ['CONFLICT_TRIGGER'],
          boundaryNote: 'انفتاحي مشروط بالبطء الكامل والتزليق وزر التوقف الفوري.',
        },
      },
      {
        id: 'bnd-untested',
        label: 'مساحة غير مختبرة لم أحسم موقفي النهائي منها بعد',
        signals: {
          boundaryTier: 'untested',
          distinctStates: { readiness: 'unsure' },
          triggers: ['CONFLICT_TRIGGER'],
        },
      },
      {
        id: 'bnd-open',
        label: 'منفتحة للاستكشاف التدرجي الواعي وفق إيقاعي وحدي',
        signals: {
          boundaryTier: 'open',
          distinctStates: { readiness: 'present' },
          triggers: ['SES_TRIGGER'],
        },
      },
    ],
  },
  {
    id: 's2-bnd-2',
    stage: 2,
    axisId: 's2-boundaries',
    layer: 1,
    kind: 'multi-choice',
    prompt: 'هل يوجد حالياً أي مؤشر صحي يستدعي التوقف أو استشارة طبيبة؟',
    options: [
      {
        id: 'med-fissure-hem',
        label: 'شرخ شرجي نشط أو بواسير نازفة أو ملتهبة حالياً',
        signals: {
          safetyOverrides: { flag_medical_redflag: true },
          triggers: ['SIS_TRIGGER'],
        },
      },
      {
        id: 'med-pelvic-pain',
        label: 'ألم أو شدّ حوضي مزمن حتى في العلاقة الأمامية أو الفحص',
        signals: {
          safetyOverrides: { flag_medical_redflag: true },
          brakes: ['somatic_guard'],
          triggers: ['SIS_TRIGGER'],
        },
      },
      {
        id: 'med-postpartum',
        label: 'ولادة أو شقّ عجان أو جراحة قريبة لم تكتمل راحتها بعد',
        signals: {
          safetyOverrides: { flag_medical_redflag: true },
          triggers: ['SIS_TRIGGER'],
        },
      },
      {
        id: 'med-clear',
        label: 'لا توجد أي أعراض أو موانع صحية حالياً',
      },
    ],
  },
  {
    id: 's2-bnd-3',
    stage: 2,
    axisId: 's2-boundaries',
    layer: 2,
    kind: 'multi-choice',
    prompt: 'ما أكثر ما يقلقكِ صحياً أو عملياً حول هذه المنطقة؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER', 'CONFLICT_TRIGGER', 'SES_TRIGGER'] },
    options: [
      {
        id: 'bnd-fear-tear',
        label: 'خوف التمزّق أو النزيف أو الألم المفاجئ',
        signals: { brakes: ['somatic_guard'] },
      },
      {
        id: 'bnd-fear-clean',
        label: 'هاجس النظافة والرائحة ومنعكس الحمام',
        signals: { brakes: ['disgust_hygiene'] },
      },
      {
        id: 'bnd-fear-uti',
        label: 'خوف انتقال العدوى والالتهابات البولية أو المهبلية',
        signals: { brakes: ['disgust_hygiene'] },
      },
      {
        id: 'bnd-fear-laxity',
        label: 'القلق من حدوث ارتخاء دائم للعضلة مستقبلاً',
        signals: { brakes: ['epistemic_myth'] },
      },
      {
        id: 'bnd-fear-none',
        label: 'لا توجد مخاوف صحية ضاغطة لديّ حالياً',
      },
    ],
  },
  {
    id: 's2-bnd-4',
    stage: 2,
    axisId: 's2-boundaries',
    layer: 3,
    kind: 'single-choice',
    prompt: 'ما أكثر ما يشغل بالكِ حول الدقائق التالية للانتهاء أو صباح اليوم التالي؟',
    openCondition: { anyTriggerOnAxis: ['SIS_TRIGGER', 'CONFLICT_TRIGGER', 'SES_TRIGGER'] },
    options: [
      {
        id: 'bnd-post-pcd',
        label: 'هبوط مزاجي مفاجئ أو رغبة في البكاء بعد الذروة',
        signals: { brakes: ['morning_after_fear'] },
      },
      {
        id: 'bnd-post-gaze',
        label: 'تغيّر نظرة زوجي أو إحساسه تجاهي في الصباح',
        signals: { brakes: ['morning_after_fear'] },
      },
      {
        id: 'bnd-post-body',
        label: 'معرفة علامات السلامة الجسدية بعد اللقاء',
      },
      {
        id: 'bnd-post-calm',
        label: 'لا يشغلني قلق خاص حول ما بعد اللقاء',
      },
    ],
  },
] as const;

export const ALL_V4_STAGE_QUESTIONS: readonly FunnelQuestion[] = [
  ...STAGE1_QUESTIONS,
  ...STAGE2_QUESTIONS,
];
