import type { TransformationStoredState } from './magazineTransformation';

export type SomaticZoneId =
  | 'neck_ear'
  | 'wrists_hands'
  | 'breasts_chest'
  | 'sacral_spine'
  | 'inner_thighs'
  | 'clitoral_root'
  | 'perineum_surface'
  | 'rear_ladder';

export type SomaticSignalState = 'ignite' | 'slow' | 'pause';
export type SomaticTouchStyle = 'warm_oil' | 'ice_fire' | 'firm_hold';

export interface SomaticBodyZone {
  id: SomaticZoneId;
  label: string;
  subtitle: string;
  xPct: number;
  yPct: number;
  nervousSecretWife: string;
  nervousSecretHusband: string;
  styleInstructions: Readonly<Record<SomaticTouchStyle, string>>;
  hygieneSafetyNote?: string;
  whisperWife: string;
  whisperHusband: string;
  pairedIssueId: string;
  pairedFantasyId: string;
}

export const SOMATIC_SIGNAL_META: Readonly<
  Record<SomaticSignalState, { label: string; shortNote: string }>
> = {
  ignite: {
    label: 'يُشعلني فوراً',
    shortNote: 'مفتوحٌ بشغفٍ كامل الليلة',
  },
  slow: {
    label: 'ببطء وحنان',
    shortNote: 'مطلوبٌ بتدرّجٍ صبور بلا عجلة',
  },
  pause: {
    label: 'خارج الحدود الآن',
    shortNote: 'مؤجّلٌ باحترامٍ كامل الليلة',
  },
};

export const SOMATIC_TOUCH_STYLE_LABELS: Readonly<Record<SomaticTouchStyle, string>> = {
  warm_oil: 'دفءٌ انسيابي',
  ice_fire: 'تباين ثلج ونَفَس',
  firm_hold: 'ثباتٌ وحزم',
};

export const SOMATIC_BODY_ZONES: readonly SomaticBodyZone[] = [
  {
    id: 'neck_ear',
    label: 'العنق وشحمة الأذن',
    subtitle: 'مدخل التنفّس والصوت',
    xPct: 50,
    yPct: 16,
    nervousSecretWife:
      'المنطقة الأسرع في إطفاء «عدسة المراقبة» داخل الدماغ؛ النَفَس الحار القريب جداً من الأذن يضخّ إشارة أمان وإثارة عبر العصب المبهم ويُرسل قشعريرةً فورية حتى أسفل البطن.',
    nervousSecretHusband:
      'ابدأ هنا قبل الهبوط لأسفل الجسد؛ صوتُ أنفاسك الهادئة الملامسة لجلد رقبتها يخبر دماغها أن الليلة بطيئة ومملوكة لها وحدها.',
    styleInstructions: {
      warm_oil:
        'لا يحتاج زيتاً؛ يكفي دفء اللسان الخفيف في خط الرقبة ثم تمريرة شفاهٍ دافئة خلف الأذن ٣٠ ثانيةً دون استعجال.',
      ice_fire:
        'لمسةُ طرف ثلجةٍ ملفوفة لحظةً خلف الأذن، يتبعها مباشرةً نَفَسٌ ساخن وفمٌ يغلف المكان ليمتصّ البرودة في ثوانٍ.',
      firm_hold:
        'كفٌّ دافئة تستقر بثباتٍ لطيف خلف العنق دون شدّ، تسند رأسها نحوك أثناء قبلةٍ طويلة وعميقة.',
    },
    whisperWife:
      'لا تستعجل للأسفل الليلة… ابقَ عند أذني ورقبتي بنَفَسٍ ساخن وعضّةٍ ناعمة حتى أطلب منك أكثر.',
    whisperHusband:
      'أعطني رقبتكِ الآن لعشر أنفاسٍ بطيئة… سأقرأ ارتعاشة أذنكِ قبل أن ألمس أي موضعٍ آخر.',
    pairedIssueId: 'mag-04',
    pairedFantasyId: 'fant-14',
  },
  {
    id: 'wrists_hands',
    label: 'المعصمان واليدان',
    subtitle: 'مفتاح التفويض أو القيادة',
    xPct: 24,
    yPct: 38,
    nervousSecretWife:
      'باطن المعصم غنيّ بالنهايات الجلدية الدقيقة؛ وحين يثبّتهما وشاحُ حريرٍ رخو أو كفٌّ دافئة (أو حين تضعين كفّكِ أنتِ على رأسه لتقوديه)، يتبدّل مركز القرار داخل عقلكِ فوراً من التشتّت إلى التركيز الجسدي الخالص.',
    nervousSecretHusband:
      'مسك معصميها برفقٍ وحزم يرفع عنها عبء التفكير والقرارات؛ أو ضع كفّيها على وركك وكتفيك لتقودك هي بثقة.',
    styleInstructions: {
      warm_oil:
        'نقطة زيت مساج دافئة تُدلّك من باطن الكفّ حتى الساعد لتطرد تشنّج أصابع النهار قبل أن تبدأ المداعبة.',
      ice_fire:
        'تقبيلٌ حارٌّ على باطن المعصم يتبعه تمرير قطعة حريرٍ باردة أو ثلجةٍ خفيفة صعوداً نحو المرفق.',
      firm_hold:
        'ضمُّ المعصمين بلطفٍ فوق الوسادة بكفٍّ واحدة، أو ربطة وشاح حريرٍ رخواً تسمح بدخول إصبعين وتحت كلمة الأمان «حرير».',
    },
    hygieneSafetyNote:
      'إذا لمست اليد المنطقة الخلفية أو محيطها، اغسلها بالماء والصابون أو خصّص يداً منفصلةً تماماً قبل لمس الفرج.',
    whisperWife:
      'ثبّت معصميّ برفقٍ فوق الوسادة الليلة وخذ عنّي كل تفكير… وكلمة «حرير» في يدي تجعلني أستسلم لك بأمان.',
    whisperHusband:
      'أرحي معصميكِ بين يديّ الآن؛ لن تتحركي إلا بإشارتي أو بإشارة أصابعكِ وأنتِ تقودينني.',
    pairedIssueId: 'mag-08',
    pairedFantasyId: 'fant-13',
  },
  {
    id: 'breasts_chest',
    label: 'الصدر والحلمتان',
    subtitle: 'جسر الأوكسيتوسين والحوض',
    xPct: 50,
    yPct: 31,
    nervousSecretWife:
      'الإشارات العصبية من الحلمتين تذهب مباشرةً إلى المنطقة ذاتها في القشرة الدماغية التي تستقبل إشارات البظر والمهبل — لذلك فإن تسخين الصدر أولاً بالدفء والثقل يشعل انقباضات الحوض وتدفّق الدم قبل أي لمسة سفلية.',
    nervousSecretHusband:
      'لا تقفز للحلمتين في الثانية الأولى؛ ادعك الصدر بأكمله براحة اليد من الأطراف للداخل حتى يتورّد الجلد، ثم اقترب بالشفتين.',
    styleInstructions: {
      warm_oil:
        'تغليف كامل الصدر بزيت المساج الدافئ بحركاتٍ دائرية بطيئة تشمل الجوانب وعظمة القص قبل لمس الحلمة.',
      ice_fire:
        'قطرة ماء بارد أو حافة ثلجةٍ تدور حول الهالة ثم التقامٌ ساخن باللسان يطلق شهقةً عميقة.',
      firm_hold:
        'احتواء الثدي بكامل راحة اليد بضغطةٍ دافئة ثابتة، مع شدّةٍ ناعمة متدرّجة تقيسها أنتِ بصوتكِ.',
    },
    whisperWife:
      'ابدأ بصدري ببطءٍ وثقل… دفء كفّيك على جوانبه يفتح حوضي أسرع مما تتخيّل.',
    whisperHusband:
      'أترك كفّيّ على صدركِ دقيقتين بلا عجلة؛ سأقرأ نبض قلبكِ وتصلّب حلمتيكِ قبل أن أنزل سنتيمتراً واحداً.',
    pairedIssueId: 'mag-07',
    pairedFantasyId: 'fant-02',
  },
  {
    id: 'sacral_spine',
    label: 'غمازتا أسفل الظهر',
    subtitle: 'مثلث الجذور العجزية',
    xPct: 74,
    yPct: 45,
    nervousSecretWife:
      'عند تقوّس الظهر أو الاستلقاء على البطن فوق وسادةٍ ناعمة، تتلقّى الأعصاب العجزية S2–S4 ضغطاً دافئاً يغذّي الفرج والمؤخرة معاً؛ فيذوب شدّ عضلات الفخذين وتنكشف الاستدارة الخلفية بوقارٍ وفخرٍ وشهوة.',
    nervousSecretHusband:
      'أسفل ظهرها وأعلى الفلقتين هما مفتاح إرخاء قاع الحوض كله؛ حين يثقل كفّك هناك بالزيت الدافئ يلين الجسد تلقائياً.',
    styleInstructions: {
      warm_oil:
        'سكب زيت مساج دافئ على خط العمود الفقري نزولاً إلى الغمازتين وأعلى الفلقتين بضغطِ إبهامين عميقٍ وبطيء.',
      ice_fire:
        'رسم خطٍّ باردٍ سريع على العمود الفقري نزولاً، يلحقه لسانٌ دافئ يمتدّ على امتداد الخصر والغمازتين.',
      firm_hold:
        'كفٌّ ثقيلة ثابتة تضغط أعلى الفلقتين والخصر بلطف، فتمنح إحساس التثبيت والاحتواء وقت التلاحم.',
    },
    hygieneSafetyNote:
      'زيت المساج العطري مخصّص لظهركِ والجلد الخارجي فقط ويُمنع وصوله للأغشية المخاطية أو الواقي اللاتكس.',
    whisperWife:
      'أشتهي الاستلقاء على بطني فوق وسادةٍ دافئة… اغمر أسفل ظهري بالزيت الدافئ واضغط بثبات.',
    whisperHusband:
      'استلقي على بطنكِ وأرخي كتفيكِ؛ خمس دقائق من الدفء على أسفل ظهركِ كفيلة بإذابة كل توتّر.',
    pairedIssueId: 'mag-11',
    pairedFantasyId: 'fant-05',
  },
  {
    id: 'inner_thighs',
    label: 'باطن الفخذين',
    subtitle: 'ممرّ الترقّب والمحاصرة',
    xPct: 37,
    yPct: 62,
    nervousSecretWife:
      'كلما تأخر اللمس عن المركز واستقرّ على الجلد الرقيق لباطن الفخذين، انفجر هرمون الترقّب والدوبامين في الدماغ؛ يرتفع الاحتقان الدموي في الشفرين ويلين قاع الحوض طلباً للمسةٍ كانت غائبة قبل دقائق.',
    nervousSecretHusband:
      'اقترب من المركز صعوداً عبر باطن الفخذين ثم تراجع قليلاً إلى الركبة؛ هذا التردّد المحسوب هو أشرس محرّك للرغبة الاستجابية.',
    styleInstructions: {
      warm_oil:
        'مسح الجلد بزيتٍ دافئ من الركبة صعوداً حتى ثنية الورك دون تجاوز خط الشفرين إلا بعد طلبها.',
      ice_fire:
        'تمرير حريرٍ باردٍ أو نفسٍ رطبٍ متناوب بين باطن الفخذ الأيمن والأيسر لرفع حرارة المركز بالترقّب.',
      firm_hold:
        'فتح الفخذين برفقٍ وثبات باليدين مع تقبيلٍ طويلٍ وثقيل على الثنية العليا لكل فخذ.',
    },
    whisperWife:
      'حاصِر باطن فخذيّ بالقبلات والدفء ولا تلمس المركز حتى أطلب منك ذلك بصوتي الصريح.',
    whisperHusband:
      'لن أقترب من قلب النار بعد… سأعبر باطن فخذيكِ ذهاباً وإياباً حتى يفرّق جسدكِ نفسه لي.',
    pairedIssueId: 'mag-10',
    pairedFantasyId: 'fant-06',
  },
  {
    id: 'clitoral_root',
    label: 'شبكة البظر والمدخل',
    subtitle: 'البؤرة العصبية الكبرى',
    xPct: 50,
    yPct: 54,
    nervousSecretWife:
      'الرأس الظاهر لا يمثّل إلا قمة جبل الجليد؛ تمتد الأذرع الإسفنجية وجذور البظر ٩ سنتيمترات حول جدار المهبل. التدفئة بالمزلق النقي، وتعديل الزاوية بوسادةٍ تحت الورك، والتأرجح الثابت تملأ كامل هذه الشبكة لهزّة جسمٍ شاملة.',
    nervousSecretHusband:
      'لا تندفع بلمسٍ جاف أو سريع؛ ابدأ بالسطح والشفرتين بالمزلق المائي أو اللعاب الدافئ، وثبّت الإيقاع دون تغييره لحظة تصاعد أنفاسها.',
    styleInstructions: {
      warm_oil:
        'يُستخدم هنا مزلقٌ مائي أو سيليكوني نقي خالٍ من العطور (وليس زيت المساج!) لتغليف الشفرين والمدخل بانسيابيةٍ مخملية.',
      ice_fire:
        'نفَسٌ دافئ قريب ثم رطوبة اللسان الدافئ على غطاء البظر؛ ابتعدي عن الثلج المباشر على المخاطية.',
      firm_hold:
        'تثبيت باطن كفٍّ ناعمة مع حركةٍ تأرجحيةٍ متّصلة (Rocking) أو دوائر ثابتة الإيقاع حول الرأس.',
    },
    hygieneSafetyNote:
      'لا يُستخدم إلا المزلق المائي أو السيليكوني النقي الخالي من العطور هنا، بيدٍ نظيفة مفصولة تماماً عن المسار الخلفي.',
    whisperWife:
      'ارفع وركي بوسادةٍ صغيرة واستخدم المزلق النقي ببطء… وعندما أشتعل، ثبّت إيقاعك ولا تغيّره حتى أرتجف.',
    whisperHusband:
      'سأغرق المركز بالدفء والمزلق النقي وأتبع حركة ورككِ وإشارة يدكِ دون تغيير الإيقاع لحظة القمة.',
    pairedIssueId: 'mag-01',
    pairedFantasyId: 'fant-17',
  },
  {
    id: 'perineum_surface',
    label: 'العجان والمحيط السطحي',
    subtitle: 'جسر العصب الفرجي المشترك',
    xPct: 50,
    yPct: 63,
    nervousSecretWife:
      'منطقة العجان هي المحطة الكهربائية التي يتفرع عندها العصب الفرجي ليغذي البظر والمهبل والمحيط الخلفي في آنٍ واحد! ضغطةُ أصابعٍ ناعمةٌ مزلّقةٌ هناك توقظ نبضاً خفياً يصل العمق بالسطح دون حاجةٍ لأي اختراق.',
    nervousSecretHusband:
      'لمسة لطيفة مزلّقة عند الجسر الفاصل بين الفرج والخلف تصنع صعقاً حسياً يضاعف حرارة بظرها وتريح أعصاب الحوض.',
    styleInstructions: {
      warm_oil:
        'غمر العجان بطبقةٍ وفيرة من المزلق المائي أو السيليكوني النقي وتمرير ضغطٍ خفيف دافئ مع تزامن اليد الأخرى على البظر.',
      ice_fire:
        'دفءُ لسانٍ أو نفسٍ ساخن متزامن مع لمسةٍ باردةٍ خفيفة بعيداً على باطن الفخذ لإرباك الحواس باللذة.',
      firm_hold:
        'ضغطةٌ إصبعيةٌ ثابتةٌ ومستقرة عند العجان أثناء الذروة تزيد احتكاك جذور البظر الداخلية وتطيل الرعشة.',
    },
    hygieneSafetyNote:
      'تُحفظ اليد الملامسة لهذه المنطقة مفصولةً عن المدخل الأمامي، أو تُغسل جيداً بالماء والصابون قبل أي انتقال للأمام.',
    whisperWife:
      'أريد مزلقاً نقياً دافئاً على العجان ويداً ثابتة على بظري في اللحظة نفسها — هذا التلاقي يسرق أنفاسي.',
    whisperHusband:
      'بيدين منفصلتين تماماً ومزلقٍ نقي، سأوقظ هذا الجسر الحسي ببطءٍ وأصغي لقشعريرة جسدكِ.',
    pairedIssueId: 'mag-03',
    pairedFantasyId: 'fant-11',
  },
  {
    id: 'rear_ladder',
    label: 'المحيط الخلفي وسلّم الثقة',
    subtitle: 'سطح مزلّق أو تدرّجٌ اختياري',
    xPct: 68,
    yPct: 56,
    nervousSecretWife:
      'المحيط الخارجي لفتحة الطيز يضم آلاف النهايات الحساسة المشتركة مع أعصاب البظر؛ البقاء على السطح الخارجي المزلّق تجربةٌ مكتملة الذروة بذاتها، وإن اخترتِ التدرّج يوماً فحركةُ ورككِ والزفير الطويل والمزلق الوفير هي القانون الأوحد.',
    nervousSecretHusband:
      'السطح المزلّق وحده عالمٌ كامل؛ لا تخطُ خطوةً واحدة نحو أي عمق إلا بعد دقائق من الدفء التمهيدي وإذنها الصريح وإمساكها لوركك.',
    styleInstructions: {
      warm_oil:
        'كمية سخية من المزلق المائي أو السيليكوني النقي على المحيط الخارجي فقط، بحركاتٍ دائرية سطحية بطيئة جداً متزامنة مع زفيرٍ عميق.',
      ice_fire:
        'زيت دافئ على أعلى الفلقتين بعيداً عن الفتحة، ومزلقٌ نقيٌّ دافئ عند المركز السطحي لتباين حراري مريح وآمن.',
      firm_hold:
        'مباعدة الفلقتين برفقٍ وثبات باليدين مع ضغطةٍ ساكنة دافئة على المحيط المزلّق بانتظار ارتخاء العضلة تلقائياً.',
    },
    hygieneSafetyNote:
      'قاعدة صارمة: مزلق مائي/سيليكوني نقي فقط، وفصل تام بين اليد الخلفية وأي لمسٍ للفرج إلا بعد غسل اليد جيداً. الألم الحاد إشارة توقّف فورية.',
    whisperWife:
      'نكتفي الليلة بالسطح الخلفي المزلّق بوفرة وبيدين منفصلتين مع مداعبة بظري — أنا وحدي من يحدّد الدرجة والإيقاع.',
    whisperHusband:
      'أحترم إيقاع جسدكِ الكامل؛ المزلق النقي ويداي المفصولتان لخدمة راحتكِ على السطح أو حيث تأذنين فقط.',
    pairedIssueId: 'mag-09',
    pairedFantasyId: 'fant-07',
  },
];

export type LiveNightSessionId =
  | 'amber_silence'
  | 'sovereign_voice'
  | 'thermal_contrast'
  | 'nerve_ladder';

export interface LiveNightStage {
  id: string;
  phaseTag: string;
  title: string;
  durationSec: number;
  inhaleSec: number;
  exhaleSec: number;
  cueWife: string;
  cueHusband: string;
  whisperLine: string;
  safetyAnchor: string;
}

export interface LiveNightSession {
  id: LiveNightSessionId;
  title: string;
  tagline: string;
  intensityLabel: string;
  recommendedIssueId: string;
  recommendedFantasyId: string;
  stages: readonly LiveNightStage[];
  morningAfterWhisperWife: string;
  morningAfterWhisperHusband: string;
}

export const LIVE_NIGHT_SESSIONS: readonly LiveNightSession[] = [
  {
    id: 'amber_silence',
    title: 'طقس الذوبان الصامت بالزيت والعتمة',
    tagline: 'إسكات ضوضاء الرأس ونقل الجسد من التفكير إلى النبض البطني',
    intensityLabel: 'دفءٌ ناعم وتدرّج عميق',
    recommendedIssueId: 'mag-07',
    recommendedFantasyId: 'fant-05',
    morningAfterWhisperWife:
      'صباح الخير يا أماني… ما زلتُ أشعر بسخونة كفّيكِ على ظهري من ليلة الأمس.',
    morningAfterWhisperHusband:
      'صباح الدفء يا ملكتي… هدوؤكِ وذوبانكِ ليلة أمس سرقا قلبي من جديد.',
    stages: [
      {
        id: 'as-1',
        phaseTag: 'المرحلة ١ · إسقاط الدروع',
        title: 'نور عنبري و٣ دقائق من العناق الصامت',
        durationSec: 180,
        inhaleSec: 4,
        exhaleSec: 6,
        cueWife:
          'أطفئا الهواتف والنور الأبيض. استندي على صدره وتنفّسي ٤ ثوانٍ ثم أطلقي زفيراً طويلاً ٦ ثوانٍ حتى يهبط كتفاكِ.',
        cueHusband:
          'ضمّها دون أي طلبٍ أو استعجال؛ ثبّت يدك الدافئة على منتصف ظهرها واترك نَفَسها يبطؤ مع نَفَسك.',
        whisperLine: 'نغلق باب النهار كله الآن… لا مطلوبَ منكِ سوى التنفس بين ذراعيّ.',
        safetyAnchor: 'دون أية مطالب في الدقائق الأولى؛ الأمان يطلق الرغبة الاستجابية تلقائياً.',
      },
      {
        id: 'as-2',
        phaseTag: 'المرحلة ٢ · خريطة الجلد',
        title: 'مساج الظهر والفلقتين بالزيت الدافئ',
        durationSec: 300,
        inhaleSec: 4,
        exhaleSec: 7,
        cueWife:
          'استلقي على بطنكِ مع وسادةٍ تحت ورككِ. راقبي دفء الزيت على غمازتي ظهركِ وباطن فخذيكِ دون القفز للمركز.',
        cueHusband:
          'سخّن زيت المساج بين راحتيكِ وامسح به الكتفين وأسفل الظهر والفلقتين ببطءٍ وثقلٍ حنون.',
        whisperLine: 'اتركي كل عضلةٍ في ظهركِ وفخذيكِ تذوب تحت دفء كفّيّ.',
        safetyAnchor: 'زيت المساج للجلد الخارجي فقط، بعيداً عن المخاطية والواقي اللاتكس.',
      },
      {
        id: 'as-3',
        phaseTag: 'المرحلة ٣ · إشعال المركز',
        title: 'العبور إلى المزلق النقي والتأرجح البطيء',
        durationSec: 300,
        inhaleSec: 3,
        exhaleSec: 6,
        cueWife:
          'انتقلي لوضعيتكِ المريحة، وضعي يده حيث تضرب نبضات بظركِ، ووجّهي الإيقاع بكلمةٍ أو بضغطة كفّ.',
        cueHusband:
          'امسح اليد بمنشفةٍ أو اغسلها، واستخدم مزلقاً مائياً/سيليكونياً نقياً عند المركز بثباتٍ على نفس الإيقاع دون تسريع.',
        whisperLine: 'هنا تماماً… لا تغيّر السرعة حتى أذوب بين يديك.',
        safetyAnchor: 'المزلق المائي أو السيليكوني النقي الخالي من العطور عند الاقتراب من المركز.',
      },
      {
        id: 'as-4',
        phaseTag: 'المرحلة ٤ · نافذة الأوكسيتوسين',
        title: 'رعاية ما بعد القمة والارتواء',
        durationSec: 180,
        inhaleSec: 5,
        exhaleSec: 7,
        cueWife:
          'ابقي ملتصقةً به بعد انحسار الموجة واشربي رشفة ماءٍ دافئة أو معتدلة ودعي همسته تغسل قلبكِ.',
        cueHusband:
          'لا تبتعد ولا تفتح الهاتف؛ قدّم كوب ماء ومنشفةً دافئة واهمس لها بأجمل ما شعرتَ به.',
        whisperLine: 'أنتِ أماني ومملكتي… وأجمل لحظة هي سكونكِ الآن على صدري.',
        safetyAnchor: '٥ دقائق احتواء ثابتة تحفظ توازن الأعصاب وتبني الشوق للّيلة القادمة.',
      },
    ],
  },
  {
    id: 'sovereign_voice',
    title: 'ليلة الصراحة الصوتية وتاج السيادة',
    tagline: 'تحطيم الخجل اللفظي وإطلاق التوجيه الواضح أو الاستسلام الموثوق',
    intensityLabel: 'جرأةٌ صريحة وصوتٌ مكشوف',
    recommendedIssueId: 'mag-08',
    recommendedFantasyId: 'fant-16',
    morningAfterWhisperWife:
      'ما زالت نبرتك الصريحة في أذني تشعلني منذ الصباح… سأعيد تاج السيادة قريباً.',
    morningAfterWhisperHusband:
      'صوتكِ الجريء وأنتِ تقودينني ليلة أمس هما أفتنُ لحنٍ سمعته في حياتي.',
    stages: [
      {
        id: 'sv-1',
        phaseTag: 'المرحلة ١ · عقد الأمان',
        title: 'اختيار القطب وتثبيت كلمة «حرير»',
        durationSec: 120,
        inhaleSec: 4,
        exhaleSec: 6,
        cueWife:
          'اقطعا عهداً واضحاً: هل تأخذين الليلة تاج الملكة الآمرة أم تفوّضين القيادة له تحت كلمة «حرير»؟',
        cueHusband:
          'ردّد أمامها كلمة «حرير» لتسكن أعصابها تماماً بأن كل شيء يتوقّف بلحظةٍ عند إشارتها.',
        whisperLine: 'كلمة «حرير» تحرسنا الليلة… من هذه الثانية أخرج من خجلي بالكامل.',
        safetyAnchor: 'الاتفاق التراضي المسبق يجعل التجرّؤ على الأدوار والكلمات الصريحة آمناً ١٠٠٪.',
      },
      {
        id: 'sv-2',
        phaseTag: 'المرحلة ٢ · قاعدة ٥ ثوانٍ',
        title: 'السرد الصوتي القريب قبل كل لمسة',
        durationSec: 240,
        inhaleSec: 4,
        exhaleSec: 6,
        cueWife:
          'اطلبي منه بصوتٍ مسموعٍ أين يضع شفتيه، أو استمعي لوصفه الصريح لما يفتنه في جسدكِ قبل اللمس بـ ٥ ثوانٍ.',
        cueHusband:
          'انطق بنبرةٍ خافتةٍ قريبةٍ من أذنها بما ستفعله بها بعد خمس ثوانٍ بالضبط… ثم نفّذ ببطء.',
        whisperLine: 'لا تخفِ صوتكِ الليلة… أخبرني بكل تفصيلةٍ تفتنك في جسدي الآن.',
        safetyAnchor: 'نبرة المديح المحدّد تطفئ المراقب الداخلي وتحتفي بالجسد.',
      },
      {
        id: 'sv-3',
        phaseTag: 'المرحلة ٣ · موجة التوجيه',
        title: 'موجة صعودٍ وحافةُ توقّفٍ مثيرة',
        durationSec: 300,
        inhaleSec: 3,
        exhaleSec: 5,
        cueWife:
          'حين يقترب النبض من ٨/١٠، اطلبي التثبيت ١٥ ثانية مع قبلةٍ عميقة ثم العودة بزاويةٍ أعمق أو بقيادة ورككِ.',
        cueHusband:
          'أطِع أمرها بالثبات التام أو التوجيه الدقيق دون تغيير الإيقاع عند الحافة حتى تطلب الإطلاق.',
        whisperLine: 'اثبت الآن عشر ثوانٍ… ثم لا تتوقّف حتى أنهار بين ذراعيك.',
        safetyAnchor: 'التحكّم بالعمق والسرعة عبر حركة الورك يمنع أي تشنّج أو إجهاد.',
      },
      {
        id: 'sv-4',
        phaseTag: 'المرحلة ٤ · خلع القناع',
        title: 'تفكيك الدور بالاسم الحقيقي والحضن',
        durationSec: 180,
        inhaleSec: 5,
        exhaleSec: 7,
        cueWife:
          'انزعا أي وشاحٍ بقبلة، وعودي إلى اسميكما الحقيقيين مع شكرٍ صادقٍ على هذه الثقة الجريئة.',
        cueHusband:
          'ضمّها باسمها الحقيقي واشكرها على شجاعتها وصوتها المشتعل في ليلةٍ لا تُنسى.',
        whisperLine: 'انتهى المسرح وبقي أماننا… كنتِ مذهلة وجريئة بلا حدود.',
        safetyAnchor: 'تفكيك الأدوار بالدفء والاسم الحقيقي يحفظ السلام العاطفي.',
      },
    ],
  },
  {
    id: 'thermal_contrast',
    title: 'التباين الحراري: ثلجٌ ونَفَسٌ ومفاجأة',
    tagline: 'تفجير الدوبامين عبر صدمة البرودة النقية متبوعةً بحرارة الفم والزيت',
    intensityLabel: 'حسّية عالية ومفاجأة متجدّدة',
    recommendedIssueId: 'mag-10',
    recommendedFantasyId: 'fant-13',
    morningAfterWhisperWife:
      'لم أتوقّع أن تشعلني لعبة البرودة والدفء بهذا الجنون… جسدي ما زال ينبض.',
    morningAfterWhisperHusband:
      'شهقتكِ لحظة ملامسة الدفء للبرودة هي أجمل مفاجأة صنعتها لي هذا العام.',
    stages: [
      {
        id: 'tc-1',
        phaseTag: 'المرحلة ١ · عزل البصر',
        title: 'عصابة حرير على العينين وإيقاظ السمع',
        durationSec: 150,
        inhaleSec: 4,
        exhaleSec: 6,
        cueWife:
          'اسدلي وشاحاً ناعماً على عينيكِ ليرتفع تركيز السمع والجلد أربعة أضعاف في الظلام الدافئ.',
        cueHusband:
          'أمسك بكتفيها بلطف بعد تغطية عينيها، ودع صوت نَفَسك يسبق كل حركة لتشعر بالأمان والترقّب.',
        whisperLine: 'أغمضتُ عينيّ وسلمتُ جلدي لمفاجآتك الليلة.',
        safetyAnchor: 'تأكّدا من راحة الربطة وإمكانية نزعها بلمسةٍ واحدة عند كلمة «حرير».',
      },
      {
        id: 'tc-2',
        phaseTag: 'المرحلة ٢ · شرارة الثلج',
        title: 'مطاردة الثلجة الملفوفة بالشفاه الساخنة',
        durationSec: 240,
        inhaleSec: 4,
        exhaleSec: 6,
        cueWife:
          'تتبّعي خط البرودة على عظمة الترقوة، البطن، وباطن الفخذين بينما تلتهم الشفتان أثره فوراً.',
        cueHusband:
          'لفّ مكعب الثلج بشاشٍ أو حرّكه لحظةً فوق الجلد الخارجي فقط، ثم أدفئ نفس البقعة بشفتيك مباشرة.',
        whisperLine: 'هذه الرعشة بين البرد والنار تفقدني كل مقاومة!',
        safetyAnchor: 'لا يُلامس الثلج الأغشية المخاطية أو الحلمتين لفترة طويلة؛ للجلد الخارجي بلطف فقط.',
      },
      {
        id: 'tc-3',
        phaseTag: 'المرحلة ٣ · التناقض بالزيت والمزلق',
        title: 'صدمة الزيت الدافئ ثم التلاقي في المركز',
        durationSec: 300,
        inhaleSec: 3,
        exhaleSec: 6,
        cueWife:
          'انزعي العصابة أو أبقيها بينما تغمر يداه المفصولتان ورككِ بالزيت وبظركِ بالمزلق النقي الدافئ.',
        cueHusband:
          'افرك الزيت ليدفأ على الظهر والورك فقط، وانتقل بيدٍ نظيفةٍ مع المزلق النقي لبؤرة البظر بتناغمٍ متصاعد.',
        whisperLine: 'انزعي العصابة الآن وانظري في عينيّ وأنتِ تبلغين قمتكِ.',
        safetyAnchor: 'فصل تام بين زيت المساج الخارجي والمزلق المائي/السيليكوني عند المناطق الحساسة.',
      },
      {
        id: 'tc-4',
        phaseTag: 'المرحلة ٤ · الدفء الختامي',
        title: 'منشفة دافئة وتهدئة التباين',
        durationSec: 150,
        inhaleSec: 5,
        exhaleSec: 7,
        cueWife:
          'تدثّري بالغطاء الدافئ بين ذراعيه ودعي تنفّسكِ يستقر بعد هذه الموجة المكثّفة.',
        cueHusband:
          'جفّف جلدها بمنشفةٍ قطنيةٍ دافئة وقدّم لها الماء وحضناً هادئاً حتى يبرد وهج الجسد.',
        whisperLine: 'مفاجآتنا لا تنتهي… وجسدكِ يستحق هذا الاحتفاء دائماً.',
        safetyAnchor: 'منشفة نظيفة دافئة وارتواء جيد بعد التجارب الحسية المكثفة.',
      },
    ],
  },
  {
    id: 'nerve_ladder',
    title: 'سلّم الثقة العصبية والأعصاب المشتركة',
    tagline: 'رحلة علمية وحسية تدمج العجان والمحيط الخلفي المزلّق مع البظر بأمانٍ كامل',
    intensityLabel: 'تدرّجٌ طبيّ دقيق ووعيٌ حرّ',
    recommendedIssueId: 'mag-09',
    recommendedFantasyId: 'fant-11',
    morningAfterWhisperWife:
      'ثقتك واحترامك لإيقاعي ليلة أمس حرّراني من مخاوف سنوات… شكراً على هذا الأمان.',
    morningAfterWhisperHusband:
      'كل خطوةِ ثقةٍ تمنحينني إياها هي تاجٌ على رأسي… راحتكِ قبل كل متعة.',
    stages: [
      {
        id: 'nl-1',
        phaseTag: 'المرحلة ١ · تهيئة الوضوء واليقين',
        title: 'الاستعداد الدافئ وتخصيص اليدين',
        durationSec: 180,
        inhaleSec: 4,
        exhaleSec: 7,
        cueWife:
          'دشّ دافئ يزيل أي هواجس، ومزلقٌ مائي أو سيليكوني نقيٌّ جاهز بيدكِ مع إعلان الدرجة التي تريحكِ الليلة.',
        cueHusband:
          'جهّز المزلق المائي أو السيليكوني النقي فقط، والتزم بقاعدة اليد المفصولة التامة وعدم استعجال أي درجة.',
        whisperLine: 'كل درجةٍ في هذا السلّم ملكي وحدي؛ قد نكتفي بالسطح الليلة وبها نشعل قمتي.',
        safetyAnchor: 'المزلق المائي أو السيليكوني فقط + تخصيص يد منفصلة تماماً لكل مسار.',
      },
      {
        id: 'nl-2',
        phaseTag: 'المرحلة ٢ · إشعال العصب المشترك',
        title: 'الدوائر السطحية على العجان والمحيط الخارجي',
        durationSec: 270,
        inhaleSec: 4,
        exhaleSec: 7,
        cueWife:
          'أطلقي زفيراً طويلاً مع كل لمسةٍ دافئةٍ مزلّقةٍ على العجان والمحيط الخلفي الخارجي بينما تشتعل أنفاسكِ.',
        cueHusband:
          'مداعبةٌ سطحيةٌ مزلّقةٌ ناعمة دون أي ضغطٍ عميق، مع مراقبة ارتخاء الحوض وسؤالها بصوتٍ هادئ عن راحتها.',
        whisperLine: 'هذه اللطافة المزلّقة على السطح تُرسِل شرارةً مباشرةً إلى قلبي وبظري.',
        safetyAnchor: 'اللعب السطحي المزلّق تجربةٌ مكتملة بذاتها ولا يُشترط أي عبورٍ بعدها.',
      },
      {
        id: 'nl-3',
        phaseTag: 'المرحلة ٣ · المزاوجة (Pairing)',
        title: 'توحيد المسارين بيدين منفصلتين عند الذروة',
        durationSec: 300,
        inhaleSec: 3,
        exhaleSec: 6,
        cueWife:
          'اجمعي بين استقرار السطح المزلّق أو الخطوة التي تريحكِ وبين مداعبة بظركِ بيدٍ منفصلة تماماً حتى القمة.',
        cueHusband:
          'احفظ الفصل الصحي التام بين اليدين؛ يدٌ تصون إيقاع السطح/الدرجة التي أذنت بها ويدٌ منفصلةٌ تلاطف البظر.',
        whisperLine: 'حافظ على هذا التناغم ببطء… جسدي كله يستسلم للموجة الآن.',
        safetyAnchor: 'أقصى احترام لفصل اليدين والألم الحاد إشارة توقفٍ فورية وبلا نقاش.',
      },
      {
        id: 'nl-4',
        phaseTag: 'المرحلة ٤ · تنظيف دافئ واحتواء',
        title: 'الغسل اللطيف وكلمات الاعتزاز',
        durationSec: 180,
        inhaleSec: 5,
        exhaleSec: 7,
        cueWife:
          'غسلٌ سريع لطيف بالماء الدافئ ثم عناقٌ طويل يُثبّت فخركِ بوعيكِ وحدودكِ وجرأتها.',
        cueHusband:
          'أحطها بالماء الدافئ والمنشفة النظيفة ثم قبلة امتنان على جبينها لثقتها الغالية بك.',
        whisperLine: 'الأمان والنظافة والدفء هم ما جعل هذه الليلة رحلة ثقةٍ لا تُنسى.',
        safetyAnchor: 'الغسل بالماء الدافئ وشرب الماء والبقاء متعانقين يختمان التجربة بصحةٍ مثالية.',
      },
    ],
  },
];

export interface MagazineInteractiveLabState {
  zoneSignals: Partial<Record<SomaticZoneId, SomaticSignalState>>;
  zoneTouchStyle: SomaticTouchStyle;
  completedSessionIds: string[];
}

const INTERACTIVE_LAB_STORAGE_KEY = 'layali_mag_interactive_lab_v1';

export function createInitialInteractiveLabState(): MagazineInteractiveLabState {
  return {
    zoneSignals: {},
    zoneTouchStyle: 'warm_oil',
    completedSessionIds: [],
  };
}

export function readInteractiveLabState(): MagazineInteractiveLabState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialInteractiveLabState();
  }
  try {
    const raw = window.localStorage.getItem(INTERACTIVE_LAB_STORAGE_KEY);
    if (!raw) return createInitialInteractiveLabState();
    const parsed = JSON.parse(raw) as Partial<MagazineInteractiveLabState>;
    return {
      zoneSignals:
        parsed.zoneSignals && typeof parsed.zoneSignals === 'object' ? parsed.zoneSignals : {},
      zoneTouchStyle:
        parsed.zoneTouchStyle === 'warm_oil' ||
        parsed.zoneTouchStyle === 'ice_fire' ||
        parsed.zoneTouchStyle === 'firm_hold'
          ? parsed.zoneTouchStyle
          : 'warm_oil',
      completedSessionIds: Array.isArray(parsed.completedSessionIds)
        ? parsed.completedSessionIds.filter((id): id is string => typeof id === 'string')
        : [],
    };
  } catch {
    return createInitialInteractiveLabState();
  }
}

export function saveInteractiveLabState(state: MagazineInteractiveLabState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(INTERACTIVE_LAB_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private mode failures silently
  }
}

export interface DesireMirrorProfile {
  archetypeTitleWife: string;
  archetypeTitleHusband: string;
  signalBasisLabel: string;
  insightWife: string;
  insightHusband: string;
  recommendedIssueId: string;
  recommendedIssueTitle: string;
  recommendedFantasyId: string;
  recommendedFantasyTitle: string;
  prescriptionWhisperWife: string;
  prescriptionWhisperHusband: string;
}

export function synthesizeDesireMirror(
  transState: TransformationStoredState,
  labState: MagazineInteractiveLabState
): DesireMirrorProfile {
  const votes = Object.entries(transState.desireVotes);
  const ignitedIds = votes.filter(([, v]) => v === 'ignite').map(([id]) => id);
  const zoneSignals = Object.entries(labState.zoneSignals);
  const hotZones = zoneSignals.filter(([, s]) => s === 'ignite').map(([id]) => id);

  const hasBoldVerbal =
    ignitedIds.some((id) => id.startsWith('des-voice-') || id.startsWith('des-init-')) ||
    hotZones.includes('neck_ear');
  const hasPower =
    ignitedIds.some((id) => id.startsWith('des-pow-')) || hotZones.includes('wrists_hands');
  const hasRear =
    ignitedIds.some((id) => id.startsWith('des-rear-')) ||
    hotZones.includes('rear_ladder') ||
    hotZones.includes('perineum_surface');
  const hasSensory =
    ignitedIds.some((id) => id.startsWith('des-sens-')) ||
    labState.zoneTouchStyle === 'ice_fire' ||
    hotZones.includes('sacral_spine');

  if (hasPower && (hasBoldVerbal || transState.liberatedShackleIds.length >= 2)) {
    return {
      archetypeTitleWife: 'ملكة التباين والسيادة الصريحة',
      archetypeTitleHusband: 'قبطان الثقة والتباين الجريء',
      signalBasisLabel: 'بناءً على تحرّركِ وميول القوة والصوت',
      insightWife:
        'تشتعلين حين تخرجين من الحياد الهادئ إلى وضوحٍ قاطع: إما أن تمسكي زمام الصوت والنظرة فتأمرين الإيقاع، وإما أن تسقطي كل أعبائكِ بين يديه الموثوقتين مع كلمة «حرير».',
      insightHusband:
        'زوجتكِ تستجيب بأقصى قوتها للوضوح التام: قُدها بحزمٍ حنونٍ دافئ عندما تسلّمك معصميها، وأطِع إشارتها الصريحة بكل شغف حين تعتلي عرش القيادة.',
      recommendedIssueId: 'mag-08',
      recommendedIssueTitle: 'العدد ٨ · مسرح الأدوار والسيادة',
      recommendedFantasyId: 'fant-13',
      recommendedFantasyTitle: 'مشهد · وشاح الحرير وكلمة الأمان',
      prescriptionWhisperWife:
        'اكتشفتُ بصمتي الليلة: لا أريد نصف دفء… إما أن تأخذ معصميّ بحزمٍ تحت كلمة «حرير»، أو تجلس وتسمع أوامري بلا جدال.',
      prescriptionWhisperHusband:
        'عرفتُ مفتاح شغفكِ الليلة: لن تتحمّلي عبء التفكير بعد الآن؛ سأقود كل حركة بنبرةٍ واثقة وحضنٍ يحفظ حدودكِ.',
    };
  }

  if (hasRear) {
    return {
      archetypeTitleWife: 'مستكشفة الجسر العصبي والمزلق النقي',
      archetypeTitleHusband: 'حارس الثقة والبطء التمهيدي',
      signalBasisLabel: 'بناءً على خريطتكِ للعصب الفرجي والمسار الخلفي',
      insightWife:
        'جسدكِ يملك فضولاً عصبياً عميقاً نحو تلاقي السطح الخلفي والعجان مع بؤرة البظر؛ لكنه يزدهر حصراً تحت شروط الأمان التام، المزلق الوفير، وفصل اليدين وإيقاع ورككِ وحدكِ.',
      insightHusband:
        'مفتاحها الحصري في الصبر والمزلق النقي وفصل اليدين؛ السطح الخلفي المزلّق متعةٌ مكتملة لها، وأي تدرّج لا يبدأ إلا بعد دفء طويل وبإشارة وركها هي.',
      recommendedIssueId: 'mag-09',
      recommendedIssueTitle: 'العدد ٩ · سلّم التدرّج والعمق',
      recommendedFantasyId: 'fant-11',
      recommendedFantasyTitle: 'مشهد · المزاوجة وفصل اليدين',
      prescriptionWhisperWife:
        'بالمزلق النقي ويديك المنفصلتين وإيقاع نفسي أنا… أشتهي أن تستيقظ أعصاب حوضي كلها هذا المساء.',
      prescriptionWhisperHusband:
        'بالمزلق النقي والبطء التام والبقاء حيث تأذنين فقط… سأوقظ استجابة جسدكِ بلا ذرة عجلة.',
    };
  }

  if (hasSensory) {
    return {
      archetypeTitleWife: 'أنثى الحواس والتباين الحراري',
      archetypeTitleHusband: 'عازف التدرّج والزيت الدافئ',
      signalBasisLabel: 'بناءً على تفاعلكِ مع الدفء والزيت والتباين الحسي',
      insightWife:
        'لا تشتعلين بالقفز المباشر للمركز؛ بل تنفجر شهوتكِ حين يتجوّل الدفء والبرودة والزيت الساخن عبر ظهركِ وفخذيكِ وعنقكِ لدقائق طويلة في انتظار اللمسة الأخيرة.',
      insightHusband:
        'لا تقفز للهدف منذ الدقيقة الأولى؛ استثمر عشر دقائق في ظهرها وباطن فخذيها بالزيت والتباين الحراري لتنهار بين يديكِ مشتعلةً قبل أول لمسة مباشرة.',
      recommendedIssueId: 'mag-10',
      recommendedIssueTitle: 'العدد ١٠ · كيمياء الحواس والتجديد',
      recommendedFantasyId: 'fant-05',
      recommendedFantasyTitle: 'مشهد · التدرّج الحريري بالزيت الدافئ',
      prescriptionWhisperWife:
        'تجاهل المركز عشر دقائق الليلة… أغرق ظهري وفخذيّ بالزيت الدافئ والتباين الحسي حتى أطلبكِ بنفسي.',
      prescriptionWhisperHusband:
        'سأشعل كل جلدكِ من رقبتكِ حتى باطن ركبتيكِ بالدفء والزفير قبل أن ألمس مركز ناركِ.',
    };
  }

  return {
    archetypeTitleWife: 'عاشقة الشغف الصريح والمديح الحميم',
    archetypeTitleHusband: 'مهندس القرب والصوت المطمئن',
    signalBasisLabel:
      ignitedIds.length > 0 || hotZones.length > 0
        ? 'بناءً على اختياراتكِ الأولية في البوصلة وخريطة الجسد'
        : 'بصمتكِ الابتدائية — صوّتي في البوصلة أو حدّدي بؤرةً في الخريطة لتتحدّث بدقّة أعلى',
    insightWife:
      'رغبتكِ تنهض بأقوى صورة عندما يسود الوضوح، وتذوب عدسة المراقبة بالمديح الصريح لصوتكِ وجسدكِ والبقاء على الإيقاع الذي يوصل بظركِ بلا استعجال.',
    insightHusband:
      'المديح الجسدي المحدّد بصوتك الخافت والالتزام بالبطء عند الإيقاع الذي تطلبه هما أسرع جسر لتفجير استجابتها وثقتها.',
    recommendedIssueId: 'mag-05',
    recommendedIssueTitle: 'العدد ٥ · ليلة بلا قناع',
    recommendedFantasyId: 'fant-01',
    recommendedFantasyTitle: 'مشهد · الاعتراف الصريح وفتح الجسد',
    prescriptionWhisperWife:
      'الليلة أخلع المجاملة الصامتة: أخبرني بصوتٍ خافتٍ ما يفتنك في جسدي، واتبع إيقاعي أنا دون استعجال.',
    prescriptionWhisperHusband:
      'لن أخفّض صوتي الليلة عن وصفي لفتنتكِ… وسأثبت على الإيقاع الذي يذيبكِ دون عجلة.',
  };
}
