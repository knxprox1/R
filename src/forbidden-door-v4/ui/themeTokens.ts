/**
 * الباب المغلق — THE FORBIDDEN DOOR (v4.0 — FINAL 10/10 MASTER SPECIFICATION)
 * Shared Design Tokens, Reduced-Motion Hook & Living Room-Voice Arabic Humanizers.
 *
 * Strictly enforces:
 * - Zero English tokens & zero cold clinical jargon in all user-facing strings
 * - WCAG AA contrast (>= 4.5:1) in both Candlelight (nocturnal) & Silk (day) modes
 * - Zero-Pill metadata discipline & zero thick left accent stripes
 */

import { useEffect, useState } from 'react';
import type {
  AutonomicState,
  BoundaryTier,
  BrakeKey,
  DesireDriver,
  DistinctStateLevel,
  SensoryStationRating,
  SplitKey,
  Stage3UnitId,
} from '../data/types.ts';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicDigits(value: number): string {
  return String(value)
    .split('')
    .map((ch) => {
      const idx = Number(ch);
      return Number.isNaN(idx) ? ch : ARABIC_DIGITS[idx];
    })
    .join('');
}

export function usePrefersReducedMotion(override?: boolean): boolean {
  const [mediaReduced, setMediaReduced] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMediaReduced(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  return Boolean(override || mediaReduced);
}

export interface ForbiddenDoorThemeTokens {
  canvas: string;
  surface: string;
  surfaceSoft: string;
  surfaceElevated: string;
  border: string;
  borderStrong: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  accentText: string;
  primaryBtn: string;
  secondaryBtn: string;
  ghostBtn: string;
  activeCard: string;
  inactiveCard: string;
  stickyBar: string;
  inputField: string;
  warningSurface: string;
  warningBorder: string;
  warningText: string;
  calmNoteSurface: string;
  progressTrack: string;
  progressFill: string;
}

export function getForbiddenDoorTheme(candlelightMode: boolean): ForbiddenDoorThemeTokens {
  if (candlelightMode) {
    return {
      canvas: 'bg-[#1E0713] text-[#FFEAF2]',
      surface: 'bg-[#2A0B1B]',
      surfaceSoft: 'bg-[#340F22]',
      surfaceElevated: 'bg-[#3B1227]',
      border: 'border-[#F2C6B2]/18',
      borderStrong: 'border-[#F2C6B2]/40',
      inkPrimary: 'text-[#FFEAF2]',
      inkSecondary: 'text-[#E7C8D6]',
      inkMuted: 'text-[#C6A0B1]',
      accentText: 'text-[#F2C6B2]',
      primaryBtn:
        'bg-[#C21F5E] text-[#FFF6F9] hover:bg-[#D4286A] active:bg-[#A81850] border border-[#F2C6B2]/20',
      secondaryBtn:
        'bg-[#340F22] text-[#FFEAF2] hover:bg-[#42142B] border border-[#F2C6B2]/26',
      ghostBtn:
        'bg-transparent text-[#E7C8D6] hover:bg-[#340F22] border border-transparent',
      activeCard: 'bg-[#3C1227] text-[#FFEAF2] border-[#F2C6B2]/55',
      inactiveCard:
        'bg-[#2A0B1B] text-[#E7C8D6] hover:bg-[#340F22] border-[#F2C6B2]/16',
      stickyBar: 'bg-[#1E0713]/95 border-t border-[#F2C6B2]/18 backdrop-blur-md',
      inputField:
        'bg-[#1B0611] text-[#FFEAF2] placeholder-[#B28C9E] border border-[#F2C6B2]/28 focus:border-[#F2C6B2] focus:outline-none',
      warningSurface: 'bg-[#36111B]',
      warningBorder: 'border-[#F2A7A7]/34',
      warningText: 'text-[#FFD8D8]',
      calmNoteSurface: 'bg-[#261124]',
      progressTrack: 'bg-[#42152C]',
      progressFill: 'bg-[#D6286C]',
    };
  }

  return {
    canvas: 'bg-[#FFF7FA] text-[#360D21]',
    surface: 'bg-[#FFFFFF]',
    surfaceSoft: 'bg-[#FDF0F5]',
    surfaceElevated: 'bg-[#FCE8F0]',
    border: 'border-[#9E194D]/15',
    borderStrong: 'border-[#9E194D]/38',
    inkPrimary: 'text-[#360D21]',
    inkSecondary: 'text-[#5C3146]',
    inkMuted: 'text-[#7A4F64]',
    accentText: 'text-[#9E194D]',
    primaryBtn:
      'bg-[#9E194D] text-[#FFFFFF] hover:bg-[#B41F59] active:bg-[#82133E] border border-transparent',
    secondaryBtn:
      'bg-[#FFFFFF] text-[#360D21] hover:bg-[#FDF0F5] border border-[#9E194D]/24',
    ghostBtn:
      'bg-transparent text-[#5C3146] hover:bg-[#FDF0F5] border border-transparent',
    activeCard: 'bg-[#FDF0F5] text-[#360D21] border-[#9E194D]/55',
    inactiveCard:
      'bg-[#FFFFFF] text-[#5C3146] hover:bg-[#FFF0F6] border-[#9E194D]/15',
    stickyBar: 'bg-[#FFF7FA]/95 border-t border-[#9E194D]/14 backdrop-blur-md',
    inputField:
      'bg-[#FFFFFF] text-[#360D21] placeholder-[#8E657A] border border-[#9E194D]/25 focus:border-[#9E194D] focus:outline-none',
    warningSurface: 'bg-[#FFF1F3]',
    warningBorder: 'border-[#B91C4A]/28',
    warningText: 'text-[#6B102B]',
    calmNoteSurface: 'bg-[#FAF0F6]',
    progressTrack: 'bg-[#F3D7E3]',
    progressFill: 'bg-[#9E194D]',
  };
}

// ── Living Room-Voice Arabic Translators (Zero Clinical Jargon) ──────────────

export const BRAKE_ROOM_VOICE_LABELS: Record<BrakeKey, { title: string; meaning: string }> = {
  epistemic_myth: {
    title: 'ضبابية أو خرافات في المعلومات الجسدية',
    meaning: 'بعض الصور غير الدقيقة عن التشريح أو التزليق أو الألم تجعل الجسد يتحفّظ تلقائياً.',
  },
  somatic_guard: {
    title: 'تأهب جسدي وشدّ سريع في الحوض',
    meaning: 'الجسد يشدّ عضلاته وقائياً قبل أن يطمئن—ويحتاج وقتاً دافئاً لا استعجالاً.',
  },
  disgust_hygiene: {
    title: 'حساسية تجاه النظافة أو الاشمئزاز البارد',
    meaning: 'التفكير في النظافة على البارد يرفع النفور قبل حدوث الدفء والإثارة الأمامية.',
  },
  body_shame_spectatoring: {
    title: 'مراقبة الشكل الخارجي بدل الإحساس',
    meaning: 'انشغال الذهن بصورة الجسد أو التقييم يقطع الاتصال بالمتعة والدفء.',
  },
  social_gaze: {
    title: 'ثقل نظرة المجتمع والأحكام الجاهزة',
    meaning: 'الأصوات الاجتماعية الموروثة تخلق حرجاً حتى داخل غرفتكِ الخاصة.',
  },
  family_imprint: {
    title: 'بصمات النشأة والرسائل المبكرة عن الجسد',
    meaning: 'تحذيرات الطفولة والصمت حول الجسد قد تترك توتراً صامتاً رغم وعيكِ الحالي.',
  },
  relational_rush: {
    title: 'الاستعجال أو عدم التدرّج في العلاقة',
    meaning: 'الشعور بأن الطرف الآخر يتعجّل يطفئ الأمان والانفتاح فوراً.',
  },
  stop_button_fear: {
    title: 'القلق من فقدان زر التوقف الفوري',
    meaning: 'إن لم تطمئني أن كلمة «توقف» ستُحترم في نفس الثانية، يظل الحارس الداخلي مشدوداً.',
  },
  attachment_fawn: {
    title: 'المجاملة على حساب راحتكِ لإرضاء الشريك',
    meaning: 'الخوف من إزعاج الزوج أو إشعاره بالرفض يغطي على صوتكِ الحقيقي.',
  },
  attachment_avoid: {
    title: 'الانغلاق السريع عند الاقتراب الزائد',
    meaning: 'حين يضيق الهامش الشخصي يميل الجهاز العصبي للانسحاب طلباً للمساحة.',
  },
  past_rushed_memory: {
    title: 'أثر تجربة سابقة مستعجلة أو مؤلمة',
    meaning: 'الذاكرة الجسدية تحتفظ بالإنذار القديم وتحاول حمايتكِ من تكراره.',
  },
  morning_after_fear: {
    title: 'خشية الندم أو الضيق في صباح اليوم التالي',
    meaning: 'القلق مما ستشعرين به بعد انتهاء اللحظة يقيّد الحضور والارتياح.',
  },
};

export const AUTONOMIC_ROOM_VOICE: Record<
  AutonomicState,
  { label: string; description: string }
> = {
  'ventral-safe': {
    label: 'هدوء وأمان داخلي مستقر',
    description: 'يستطيع جسدكِ الإصغاء والتنفس بحضور دون تأهّب دفاعي حاد.',
  },
  'sympathetic-guard': {
    label: 'تأهّب سريع وشدّ وقائي',
    description: 'يرتفع التوتر الجسدي أو النفور بسرعة عند الاقتراب، ويحتاج لإبطاء الإيقاع وتثبيت الأمان أولاً.',
  },
  'dorsal-freeze': {
    label: 'صمت بارد وانفصال مؤقت عن الجسد',
    description: 'عند الضغط يميل جسدكِ للسكون البارد أو الابتعاد الذهني لا إلى الاسترخاء الحقيقي—ويحتاج إشارة توقف صامتة واحتواءً دافئاً.',
  },
  mixed: {
    label: 'تذبذب بين الشدّ السريع والصمت البارد',
    description: 'ينتقل جسدكِ أحياناً بين الحذر الشديد والانطفاء، ما يجعل تثبيت الأمان وتهدئة الأعصاب أولوية قبل أي خطوة.',
  },
  unassessed: {
    label: 'هادئ ولم يتبيّن شدّ ظاهر',
    description: 'لم تسجّل إجاباتكِ إشارة شدّ عصبي حاد؛ ويمكنكِ مراقبة جسدكِ بهدوء في الخطوات التالية.',
  },
};

export const BOUNDARY_ROOM_VOICE: Record<
  BoundaryTier,
  { label: string; description: string }
> = {
  'full-stop': {
    label: 'حدّ قاطع بإغلاق هذا المسار حالياً',
    description: 'حدّكِ واضح ومحترم بالكامل؛ لا تُعرض عليكِ أي خطوات عملية تتجاوزه.',
  },
  'outer-only': {
    label: 'مساحة خارجية مريحة فقط دون أي عبور',
    description: 'حدّكِ مكتمل وناضج بذاته، وتتكيّف جميع المحطات والأدوات القادمة ضمن المحطات الخمس الخارجية فقط.',
  },
  conditional: {
    label: 'انفتاح مشروط بالأمان والبطء والتهيئة',
    description: 'قراركِ مرهون بوضوح الحقائق، زوال الاستعجال، وثبات زر التوقف والراحة الجسدية.',
  },
  untested: {
    label: 'مساحة لم تُختبر بعد وتحتاج هدوءاً ومعرفة',
    description: 'لا يوجد قرار مستعجل هنا؛ المعرفة الصافية تمنحكِ الوضوح قبل أي اختيار.',
  },
  open: {
    label: 'انفتاح واعٍ بمبادرة وإيقاع شخصي',
    description: 'تتحركين بدافعكِ الخاص مع حفظ كامل سيادتكِ على الإيقاع والحدود في كل لحظة.',
  },
};

export const SPLIT_ROOM_VOICE: Record<SplitKey, string> = {
  cold_hot_gap: 'تباين واضح بين تقييم الفكرة على البارد وبين الإحساس بها في لحظة الدفء والتهيئة.',
  mind_yes_body_no: 'فضول أو انفتاح في الذهن يقابله تحفّظ أو شدّ تلقائي في الجسد.',
  body_yes_mind_no: 'استجابة جسدية أو خيال عابر لا يعني بالضرورة رغبة فعلية أو استعداداً للواقع.',
  public_private_split: 'فارق بين ما يُقال أمام الناس أو في الموروث وبين ما يدور بصراحة في داخلكِ.',
  label_vs_sensation: 'نفور من الاسم الشائع أو الصورة النمطية بينما اللمس الدافئ والهادئ يبدو مختلفاً.',
  high_confidence_myth: 'وجود معلومة شائعة تبدو مؤكدة لكنها بحاجة لتصحيح طبي صافٍ في المرحلة الثالثة.',
};

export const DESIRE_DRIVER_ROOM_VOICE: Record<DesireDriver, string> = {
  autonomous: 'دافع شخصي واضح ينبع من رغبتكِ وفضولكِ أنتِ.',
  responsive: 'رغبة تستجيب تدريجياً حين يتوفر الدفء والتهيئة والأمان أولاً.',
  fawning_compliance: 'ميل لتقديم راحة الطرف الآخر أو تجنّب خيبته قبل الإصغاء لراحتكِ أنتِ.',
  absent: 'عدم وجود دافع شخصي لهذا المسار حالياً، وهو موقف صادق ومكتمل.',
  unsure: 'مشاعر ما زالت تتضح بهدوء دون حاجة لحسم متعجّل.',
};

export const DISTINCT_STATE_LEVEL_LABELS: Record<DistinctStateLevel, string> = {
  present: 'حاضر بوضوح',
  conditional: 'بشروط محددة',
  absent: 'غير موجود',
  unsure: 'غير متأكدة',
  unexamined: 'لم يُحدّد بعد',
};

export const SENSORY_RATING_LABELS: Record<SensoryStationRating, string> = {
  comfortable: 'مريح لي',
  curious: 'يثير فضولي',
  conditional: 'بشروط',
  'not-for-me': 'ليس لي',
  untested: 'لم أجرّبه',
};

export const STAGE3_UNIT_SHORT_NAMES: Record<Stage3UnitId, string> = {
  'u1-anatomy': 'الوحدة ١: التشريح الدقيق والحلقتان وانحناءة الحوض',
  'u2-neuro-lube': 'الوحدة ٢: الأعصاب، التزليق الآمن، ونافذة الـ ٦٠ ثانية',
  'u3-sensation-rair': 'الوحدة ٣: لغة الإحساس، منعكس الحمام الكاذب، وسلامة العضلة',
  'u4-hygiene-safety-pcd': 'الوحدة ٤: النظافة الآمنة، الوقاية، الموانع الطبية، وما بعد اللقاء',
  'u5-continuum-ses-sis': 'الوحدة ٥: الطيف الحسي السباعي، تحرير المكبح، وسيادة القرار',
};
