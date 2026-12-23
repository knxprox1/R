export type EroticArchetypeId =
  | 'sensual'
  | 'energetic'
  | 'embodied'
  | 'dynamic'
  | 'differentiated';

export interface EroticArchetypeDefinition {
  id: EroticArchetypeId;
  title: string;
  englishLabel: string;
  tagline: string;
  accentHex: string;
  softBgHex: string;
  descriptionWife: string;
  descriptionHusband: string;
  hiddenSparkWife: string;
  quietBrakeWife: string;
  gentleExperimentWife: string;
  boldExperimentWife: string;
  mantraWife: string;
  husbandStopDoing: string;
  husbandHighLeverageShift: string;
  recommendedIssueId: string;
  recommendedDossierId: string;
  recommendedFantasyId?: string;
}

export interface EroticProfileOption {
  id: string;
  label: string;
  weights: Partial<Record<EroticArchetypeId, number>>;
}

export interface EroticProfileQuestion {
  id: string;
  prompt: string;
  subNote: string;
  options: readonly EroticProfileOption[];
}

export interface EroticProfileResult {
  primary: EroticArchetypeDefinition;
  secondary: EroticArchetypeDefinition;
  scores: readonly {
    archetype: EroticArchetypeDefinition;
    percent: number;
  }[];
  answeredCount: number;
  totalQuestions: number;
  isBlended: boolean;
}

export interface FantasyDecoderMotif {
  id: string;
  kicker: string;
  title: string;
  accentHex: string;
  literalPlot: string;
  emotionalEngines: readonly string[];
  deepPsychology: string;
  notWhatItMeans: string;
  bridges: {
    imaginationOnly: string;
    softBorrow: string;
    playfulConsensual: string;
  };
  wifeWhisperToOpen: string;
  husbandResponseCue: string;
  goldenRule: string;
}

export interface GoldenDistinctionItem {
  id: string;
  leftTerm: string;
  rightTerm: string;
  headline: string;
  accentHex: string;
  commonMixup: string;
  scientificClarity: string;
  bedroomScenarioWrong: string;
  bedroomScenarioLiberated: string;
  phraseToSayWife: string;
  phraseToSayHusband: string;
}

export interface PsycheAtlasStoredState {
  answers: Record<string, string>;
  exploredMotifIds: string[];
  acknowledgedDistinctionIds: string[];
  savedBridgeChoices: Record<string, 'imaginationOnly' | 'softBorrow' | 'playfulConsensual'>;
}

const STORAGE_KEY = 'layali_mag_psyche_atlas_v1';

export const EROTIC_ARCHETYPES: Readonly<Record<EroticArchetypeId, EroticArchetypeDefinition>> = {
  sensual: {
    id: 'sensual',
    title: 'الحسّيّة المغمورة',
    englishLabel: 'Sensual Immersion',
    tagline: 'يوقظها الملمس، الضوء، الرائحة، ورفاهية البطء.',
    accentHex: '#A61C52',
    softBgHex: '#FFF2F6',
    descriptionWife:
      'رغبتكِ لا تُستدعى بأمرٍ مفاجئ؛ إنها تتفتّح حين يشعر جهازكِ العصبي أن العالم الخارجي توقّف تماماً. دفء الغرفة، نعومة الملاءة، رائحة دافئة، أو لمسةٌ طويلة على الكتفين دون استعجال هي الشرارة الحقيقية التي تنقل ذهنكِ من التخطيط إلى الحضور الكامل.',
    descriptionHusband:
      'شريكتكِ تستجيب للبيئة والانتقال المتدرّج أكثر من الاندفاع المباشر. الدقائق العشر التي تنظّم فيها الجو وتلمسها خارج المناطق المعتادة ليست «مقدّمة مملّة» — هي صلبُ الإثارة عندها.',
    hiddenSparkWife: 'تعدّد الملامس في ليلةٍ واحدة: زيت دافئ، ثم كفّ جافة، ثم نفسٌ قريب عند الرقبة.',
    quietBrakeWife: 'الإضاءة القاسية، الفوضى البصرية، أو الإحساس بأن اللقاء له «ساعة انتهاء».',
    gentleExperimentWife: 'اطلبي ٧ دقائق من اللمس البطيء للظهر والذراعين بعينين مغمضتين وبلا أي هدفٍ سوى رصد الحرارة.',
    boldExperimentWife: 'اقترحي ليلة «صمت الحواس»: تباينٌ مدروس بين قطعة قماش ناعمة، قطرة زيت دافئ، وشفتين بلا استعجال.',
    mantraWife: 'بطئي ليس بروداً؛ إنه الطريقة التي يذوب بها جسدي بأعمق شكلٍ ممكن.',
    husbandStopDoing: 'لا تقفز إلى المناطق الحساسة قبل أن يسترخي فكّها وكتفاها وتنفّسها.',
    husbandHighLeverageShift: 'ابدأ الليلة بتهيئة تفصيلة واحدة محسوسة (إضاءة دافئة، عطر هادئ، أو منشفة دافئة) دون أن تطلب شيئاً في المقابل.',
    recommendedIssueId: 'mag-01',
    recommendedDossierId: 'dossier-erotic-massage',
  },
  energetic: {
    id: 'energetic',
    title: 'التيّار والترقّب',
    englishLabel: 'Energetic Tension',
    tagline: 'تشتعل في المسافة التي تسبق اللمسة لا في اللمسة وحدها.',
    accentHex: '#7A1F54',
    softBgHex: '#FAF0F7',
    descriptionWife:
      'أعظم وقودٍ لديكِ هو «المساحة المشحونة»: نظرةٌ تطول ثانيةً إضافية، رسالةٌ غامضة في منتصف النهار، كفٌّ تقترب من جلدكِ بمليمترٍ واحدٍ ثم تتريّث. كلما ارتفع الترقّب وتأجّل الإشباع قليلاً، تضاعفت الكهرباء في داخلكِ.',
    descriptionHusband:
      'لا تستهلك الشحنة كلها في الدقيقة الأولى! التريّث المقصود، النفس القريب دون التقاء فوري، ونبرة الصوت التي تلمّح قبل أن تفعل، تشعل عندها طاقةً تفوق أي سرعةٍ جسدية.',
    hiddenSparkWife: 'الإثارة الصامتة والتأجيل اللذيذ (Edging) حين تتراكم اللهفة قبل التلامس المباشر.',
    quietBrakeWife: 'الروتين المتوقّع مسبقاً أو الإفراط في الضغط الجسدي الثقيل منذ اللحظة الأولى.',
    gentleExperimentWife: 'جرّبي «قاعدة الدقيقة الصامتة»: جلوسٌ متقابل وتواصلٌ بصريٌّ هادئ وتنفّس مشترك قبل أول قبلة.',
    boldExperimentWife: 'اطلبي منه أن يمرّر أصابعه على بعد سنتيمتر من جلدكِ ويصف بصوتٍ خافت أين سيلامسكِ بعد خمس ثوانٍ.',
    mantraWife: 'الفراغ بيننا ليس بُعداً؛ إنه المكان الذي تتولّد فيه الكهرباء.',
    husbandStopDoing: 'توقّف عن إغراق اللحظة بالاستعجال أو كشف كل أوراقك دفعة واحدة.',
    husbandHighLeverageShift: 'ازرع تلميحاً واحداً صادقاً ظهر اليوم، ثم اترك للخيال مساحةً يشتغل فيها حتى المساء.',
    recommendedIssueId: 'mag-07',
    recommendedDossierId: 'dossier-edging-pleasure',
  },
  embodied: {
    id: 'embodied',
    title: 'الوضوح الجسدي المباشر',
    englishLabel: 'Direct Embodiment',
    tagline: 'تعشق الصدق الحسي، الإيقاع الواضح، والجلد بلا تكلّف.',
    accentHex: '#B81D56',
    softBgHex: '#FFF0F4',
    descriptionWife:
      'لا تحتاجين دائماً إلى مسرحٍ معقّد أو ألغازٍ طويلة؛ أكثر ما يحرّركِ هو الوضوح الدافئ، الرغبة الصريحة التي لا تخجل من نفسها، والاتصال الجسدي المتقن الذي يعرف أين يثبت وكيف يتجاوب مع أنفاسكِ بلا تصنّع.',
    descriptionHusband:
      'شريكتكِ تقدّر الحضور الجسدي الحقيقي والبساطة الواثقة. أخبرها بوضوح أنك تشتهيها، واصغِ لتوجيه يدها وصوتها دون لفّ ودوران أو تردّد.',
    hiddenSparkWife: 'الجمع بين الصراحة الهادئة في التوجيه («أثقل هنا… ابقَ هكذا») والثبات على الإيقاع.',
    quietBrakeWife: 'التصنّع المسرحي الثقيل أو التردّد الزائد الذي يحوّل اللحظة إلى اختبار أداء.',
    gentleExperimentWife: 'ضعي يدكِ فوق يده مرةً واحدةً الليلة لتضبطي له السرعة والضغط الأدق دون أي شرحٍ طويل.',
    boldExperimentWife: 'بادري بطلبٍ مباشر وصريح في وقتٍ غير معتاد من اليوم مع عناقٍ جلديٍّ كامل بلا مقدمات معقّدة.',
    mantraWife: 'وضوحي لا ينقص من أنوثتي؛ بل يفتح الباب لأصدق متعةٍ أعرفها.',
    husbandStopDoing: 'لا تخمّن الزاوية أو تفترض أن التغيير المستمرّ في السرعة أفضل من الثبات.',
    husbandHighLeverageShift: 'اسألها بهدوءٍ وثقة: «هنا تماماً، أم أبطأ بدرجة؟» ثم استمتع بتطبيق إجابتها بحماس.',
    recommendedIssueId: 'mag-03',
    recommendedDossierId: 'dossier-omgyes-techniques',
  },
  dynamic: {
    id: 'dynamic',
    title: 'ديناميكية التباين واللعب',
    englishLabel: 'Dynamic Polarity',
    tagline: 'يحرّكها كسر المألوف، تبادل الأدوار، والجرأة المحمية بالأمان.',
    accentHex: '#8C1449',
    softBgHex: '#FCEEF5',
    descriptionWife:
      'عقلكِ يعشق التباين واللعبة الذكية: أن تخلعي دور النهار بالكامل، فتتذوّقي ليلةً حلاوةَ التفويض التام في أيدٍ موثوقة، أو تتولّي ليلةً أخرى زمام القيادة بلا اعتذار. المثير لديكِ ليس القسوة أبداً — بل الحرية النفسية داخل إطارٍ آمنٍ ومُتّفق عليه.',
    descriptionHusband:
      'الثبات المألوف على نفس الدور يُنيم الفضول عندها. الاتفاق الواعي على لعبةٍ خفيفة — تبديل القيادة، لغةٍ أجرأ، أو سيناريو متخيّل مع كلمة أمان واضحة — يطلق فيها حيويةً لافتة.',
    hiddenSparkWife: 'الانتقال الواعي بين قطبَي القيادة والتفويض، أو لغة المديح الجريء الممزوج بالمشاغبة.',
    quietBrakeWife: 'شعوركِ بأن خيالكِ يُؤخذ كحكمٍ على أخلاقكِ أو يُفسَّر حرفياً بلا حوار.',
    gentleExperimentWife: 'جرّبا ١٠ دقائق من «قيادة واحدة»: أحدهما يختار الإيقاع والآخر يستقبل بفضول وتركيز.',
    boldExperimentWife: 'افتحا اتفاقاً مرحاً على ٣ كلمات جديدة أو مشهد «لقاءٍ أول» مع كلمة إيقاف آمنة ومتفق عليها.',
    mantraWife: 'جرأتي في اللعب الآمن دليلُ ثقتي بنفسي وبمن معي، لا تناقضٌ مع كرامتي.',
    husbandStopDoing: 'لا تقابل خيالها بدهشةٍ ناقدة أو ضحكةٍ مُربكة تُعيدها إلى الصمت.',
    husbandHighLeverageShift: 'أشعرها أن خيالاتها مساحةٌ مرحّبٌ بها: اسمعها بفضولٍ هادئ واسأل إن كانت للخيال فقط أم للتجربة.',
    recommendedIssueId: 'mag-08',
    recommendedDossierId: 'dossier-erotic-equation',
  },
  differentiated: {
    id: 'differentiated',
    title: 'العمق والتمايز',
    englishLabel: 'Differentiated Intimacy',
    tagline: 'تتوهّج حين تُرى كإنسانةٍ متكاملة، غامضة، ومستقلّة.',
    accentHex: '#632047',
    softBgHex: '#F7EFF5',
    descriptionWife:
      'الشغف عندكِ يمرّ عبر العقل والمعنى والصدق العاري. أنتِ لا تشتعلين حين تذوبين في واجبات البيت وتنسين ملامحكِ؛ بل حين تشعرين أنكِ امرأةٌ لها صوتها وعالمها وفضولها الخاص، وأن شريككِ ينظر إليكِ بدهشةِ من يكتشفكِ من جديد.',
    descriptionHusband:
      'أعمق مدخلٍ إلى قلبها وجسدها هو أن تراها خارج أدوار اليوم المعتادة. حوارٌ صادق يكشف شيئاً لم تعرفه عنها من قبل، أو إعجابٌ صريح باستقلاليتها وشغفها الخاص، يشعل فيها رغبةً أعمق من أي تقنيةٍ آلية.',
    hiddenSparkWife: 'اعترافٌ صادق بما لم يُقَل من قبل، أو خوض تجربة جديدة توسّع صورتكما عن أنفسكما.',
    quietBrakeWife: 'الذوبان اليومي في دور «المُديرة/الأم/الزوجة» حتى تتلاشى مساحتكِ الفردية.',
    gentleExperimentWife: 'شاركي زوجكِ الليلة حقيقةً أو سؤالاً فضولياً جديداً عن نفسكِ لم تتحدثا فيه من قبل.',
    boldExperimentWife: 'اخرجا معاً في موعدٍ تتركان فيه أحاديث البيت والمسؤوليات عند الباب، وتتعاملان كشخصين يتعارفان بعمقٍ جديد.',
    mantraWife: 'كلما اتّسعتُ في ذاتي، ازداد ما أستطيع منحه للشغف.',
    husbandStopDoing: 'لا تختزلها في وظائفها اليومية ولا تفترض أنك «عرفت كل شيء عنها».',
    husbandHighLeverageShift: 'اسألها هذا الأسبوع: «ما الجانب الجديد فيكِ الذي تتمنّين أن أراه أكثر؟» وأنصت بصدق.',
    recommendedIssueId: 'mag-05',
    recommendedDossierId: 'dossier-self-expansion',
  },
};

export const EROTIC_PROFILE_QUESTIONS: readonly EroticProfileQuestion[] = [
  {
    id: 'ep-1',
    prompt: 'ما أكثر ما يوقظ فيكِ فضول الاقتراب قبل أن تبدأ أي لمسة؟',
    subNote: 'اختاري الأقرب لشعوركِ المعتاد، لا ما تظنّين أنه «المفترض».',
    options: [
      { id: 'a', label: 'جوٌّ دافئ، إضاءة خافتة، وإحساس أن الوقت مفتوح بلا عجلة', weights: { sensual: 3, differentiated: 1 } },
      { id: 'b', label: 'تلميحٌ غامض أو نظرةٌ طويلة تشحن المسافة بيننا', weights: { energetic: 3, dynamic: 1 } },
      { id: 'c', label: 'عناقٌ قريب وصريح أشعر فيه بحرارة جسده ولهفته الواضحة', weights: { embodied: 3, sensual: 1 } },
      { id: 'd', label: 'حوارٌ عميق أو لحظة أشعر فيها أنه يراني بدهشةٍ جديدة', weights: { differentiated: 3, energetic: 1 } },
    ],
  },
  {
    id: 'ep-2',
    prompt: 'حين ينطفئ حماسكِ فجأةً رغم محبتكِ لزوجكِ، ما السبب الأقرب غالباً؟',
    subNote: 'رصد الفرامل يعلّمنا أكثر من ملاحقة الوقود وحده.',
    options: [
      { id: 'a', label: 'ضجيج الذهن، فوضى الغرفة، أو الاستعجال قبل أن أرتاح', weights: { sensual: 3 } },
      { id: 'b', label: 'الرتابة والتكرار… كأنني أحفظ المشهد كله قبل أن يبدأ', weights: { dynamic: 2, energetic: 2 } },
      { id: 'c', label: 'التردّد أو غياب الوضوح في الإيقاع واللمس', weights: { embodied: 3 } },
      { id: 'd', label: 'الإحساس بأنني ذبتُ في واجبات اليوم ولم أعد أشعر بنفسي', weights: { differentiated: 3 } },
    ],
  },
  {
    id: 'ep-3',
    prompt: 'لو أُهديتِ ليلةً كاملةً بلا أي حرجٍ أو توقّعات، أي عبارة تصفها أكثر؟',
    subNote: 'التحوّل ليس قالباً واحداً؛ الهدوء العميق بجرأة الصخب نفسه.',
    options: [
      { id: 'a', label: 'ليلةٌ غنية بالملامس والزيت الدافئ والأنفاس البطيئة', weights: { sensual: 3 } },
      { id: 'b', label: 'ليلةُ ترقّبٍ وتأجيلٍ لذيذ تجعل كل لمسةٍ كأنها الأولى', weights: { energetic: 3 } },
      { id: 'c', label: 'ليلةُ لعبةٍ جريئة نتبادل فيها القيادة داخل أمانٍ كامل', weights: { dynamic: 3 } },
      { id: 'd', label: 'ليلةُ صدقٍ عارٍ نقول فيها ما نشتهيه بلا أقنعة ولا تكلّف', weights: { embodied: 2, differentiated: 2 } },
    ],
  },
  {
    id: 'ep-4',
    prompt: 'أي نوعٍ من الكلمات يلمس داخلكِ بأسرع شكل؟',
    subNote: 'الصمت أيضاً لغةٌ صالحة إن كان يشعركِ بحضور أكبر.',
    options: [
      { id: 'a', label: 'وصفٌ هادئ ودافئ لما يحبّه في ملمسي وصوتي ورائحتي', weights: { sensual: 2, differentiated: 1 } },
      { id: 'b', label: 'همسٌ يتوقّع اللمسة القادمة ويتركني أترقّبها لثوانٍ', weights: { energetic: 3 } },
      { id: 'c', label: 'صراحةٌ مباشرة وواضحة تخبرني بما يشعر به الآن', weights: { embodied: 3 } },
      { id: 'd', label: 'مشاغبةٌ جريئة أو نبرةٌ واثقة تكسر أدب النهار المعتاد', weights: { dynamic: 3 } },
    ],
  },
  {
    id: 'ep-5',
    prompt: 'في لحظات خيالكِ الخاصة، ما الشعور الذي يتكرّر خلف الصورة أكثر من غيره؟',
    subNote: 'ركّزي على الشعور لا على التفاصيل الحرفية.',
    options: [
      { id: 'a', label: 'التحرّر من كل مسؤوليةٍ وقرار… والانغماس في الإحساس فقط', weights: { sensual: 2, dynamic: 2 } },
      { id: 'b', label: 'المرغوبية الكاسحة والترقّب قبل أن يحدث شيء', weights: { energetic: 3 } },
      { id: 'c', label: 'القوة والجرأة وامتلاك زمام اللحظة بثقة', weights: { dynamic: 2, embodied: 2 } },
      { id: 'd', label: 'الاكتشاف: أن أكون نسخةً جديدةً ومختلفةً من نفسي', weights: { differentiated: 3 } },
    ],
  },
  {
    id: 'ep-6',
    prompt: 'كيف تفضّلين الإيقاع في الدقائق الأولى من القرب؟',
    subNote: 'قد يتبدّل اختياركِ من أسبوعٍ لآخر — اختاري الغالب حالياً.',
    options: [
      { id: 'a', label: 'بطيء جداً يبدأ بالكتفين والظهر والتنفّس المشترك', weights: { sensual: 3 } },
      { id: 'b', label: 'متقطّع ومشوّق: اقترابٌ ثم ابتعادٌ خفيف يرفع اللهفة', weights: { energetic: 3 } },
      { id: 'c', label: 'ثابت وواضح ودافئ يدخل في الجو بلا لفّ طويل', weights: { embodied: 3 } },
      { id: 'd', label: 'مفاجئ ومختلف عن المرة السابقة', weights: { dynamic: 2, differentiated: 1 } },
    ],
  },
  {
    id: 'ep-7',
    prompt: 'ما أكثر ما يعزّز ثقتكِ بنفسكِ داخل الغرفة؟',
    subNote: 'الثقة تُبنى من الداخل وتتنعّم بالأمان في الخارج.',
    options: [
      { id: 'a', label: 'حين أسمح لنفسي بالاستقبال الكامل دون مراقبة شكلي', weights: { sensual: 2, embodied: 2 } },
      { id: 'b', label: 'حين أختبر حدود فضولي الآمن وأجرّب فكرةً جديدة', weights: { dynamic: 3 } },
      { id: 'c', label: 'حين أعبّر عن رأيي أو أتوقف متى شئت بلا خوفٍ من إزعاجه', weights: { differentiated: 3 } },
      { id: 'd', label: 'حين أرى أثر نظرتي أو همستي عليه قبل أن ألمسه', weights: { energetic: 3 } },
    ],
  },
  {
    id: 'ep-8',
    prompt: 'ما «التحوّل» الذي يشبهكِ فعلاً في هذه المرحلة من حياتكِ؟',
    subNote: 'كل مسارٍ هنا كاملٌ ومحترم بذاته.',
    options: [
      { id: 'a', label: 'أن أخرج من رأسي وأعيش حواسي بهدوءٍ وامتلاء أكبر', weights: { sensual: 3 } },
      { id: 'b', label: 'أن أعيد للشوق والترقّب والدهشة مكانها في يومنا', weights: { energetic: 2, differentiated: 2 } },
      { id: 'c', label: 'أن أكون أصرح وأكثر دقةً في طلب ما يمتع جسدي فعلاً', weights: { embodied: 3 } },
      { id: 'd', label: 'أن أتحرّر من التردّد وألعب بأدوار وأفكار أوسع جرأةً', weights: { dynamic: 3 } },
    ],
  },
];

export function computeEroticProfile(answers: Record<string, string>): EroticProfileResult {
  const raw: Record<EroticArchetypeId, number> = {
    sensual: 0,
    energetic: 0,
    embodied: 0,
    dynamic: 0,
    differentiated: 0,
  };

  let answeredCount = 0;
  for (const q of EROTIC_PROFILE_QUESTIONS) {
    const pickedId = answers[q.id];
    if (!pickedId) continue;
    const option = q.options.find((o) => o.id === pickedId);
    if (!option) continue;
    answeredCount += 1;
    (Object.keys(option.weights) as EroticArchetypeId[]).forEach((k) => {
      raw[k] += option.weights[k] ?? 0;
    });
  }

  const totalPoints = Object.values(raw).reduce((sum, v) => sum + v, 0);
  const maxPoints = Math.max(...Object.values(raw), 1);

  const ordered = (Object.keys(EROTIC_ARCHETYPES) as EroticArchetypeId[])
    .map((id) => ({
      archetype: EROTIC_ARCHETYPES[id],
      raw: raw[id],
      percent: totalPoints > 0 ? Math.max(12, Math.round((raw[id] / maxPoints) * 100)) : 20,
    }))
    .sort((a, b) => b.raw - a.raw);

  const primary = ordered[0].archetype;
  const secondary = ordered[1].archetype;
  const isBlended = ordered[0].raw > 0 && ordered[0].raw - ordered[1].raw <= 1;

  return {
    primary,
    secondary,
    scores: ordered.map(({ archetype, percent }) => ({ archetype, percent })),
    answeredCount,
    totalQuestions: EROTIC_PROFILE_QUESTIONS.length,
    isBlended,
  };
}

export const FANTASY_DECODER_MOTIFS: readonly FantasyDecoderMotif[] = [
  {
    id: 'fm-overwhelming-desire',
    kicker: 'الخيال الأكثر شيوعاً في الأبحاث',
    title: 'أن تُشتهَي بقوّةٍ لا تتردّد',
    accentHex: '#B81D56',
    literalPlot: 'مشهدٌ يقترب فيه الشريك بلهفةٍ طاغية وحسمٍ واضح، كأنه لا يستطيع مقاومة حضوركِ لثانيةٍ إضافية.',
    emotionalEngines: ['الشعور بالمرغوبية المطلقة', 'الراحة من عبء الإقناع أو المبادرة', 'إسكات الشك في الجاذبية الجسدية'],
    deepPsychology:
      'كثيرٌ من النساء يُربكهنّ هذا الخيال إذا حمل طابع الاندفاع، فيتساءلن بقلق: «هل يعني ذلك أنني أريد فقدان إرادتي؟». في علم النفس الجنسي، الجواب لا: العقل هنا يبحث عن شعورٍ خالصٍ بأنكِ **لا تُقاوَمين**، مع التحرّر المؤقّت من مسؤولية «التخطيط والتأدّب» التي تحملينها طوال اليوم.',
    notWhatItMeans: 'لا يعني أبداً الرغبة في تجاوز حدودكِ أو غياب موافقتكِ في الواقع.',
    bridges: {
      imaginationOnly: 'استمتعي بالصورة داخل خيالكِ كمساحةٍ آمنةٍ تشحن ثقتكِ بنفسكِ دون أي إلزامٍ بتحويلها إلى واقع.',
      softBorrow: 'اطلبي من زوجكِ أن يبدأ اللقاء بعناقٍ دافئ وثابت يخبركِ فيه بصوتٍ صادق كم اشتاق إليكِ اليوم.',
      playfulConsensual: 'اتّفقا مسبقاً على «دخولٍ حاسم ومُعدّ سلفاً» يمسك فيه يدكِ بثقة ويقود الإيقاع لعشر دقائق مع كلمة إيقاف واضحة.',
    },
    wifeWhisperToOpen: 'أحياناً أحب الإحساس بأنك مأخوذٌ بي تماماً وتقود البداية بثقة… من غير أن أفكّر في شيء.',
    husbandResponseCue: 'أظهر لها لهفتك بحضورٍ هادئٍ وثابت وتواصلٍ بصريٍّ واضح، مع بقائك متيقّظاً تماماً لإشاراتها.',
    goldenRule: 'الخيال هنا يطلب «يقين المرغوبية» لا «إلغاء الاختيار».',
  },
  {
    id: 'fm-surrender-control',
    kicker: 'إجازة للعقل المُرهَق',
    title: 'التفويض الآمن وإسقاط السيطرة',
    accentHex: '#8C1449',
    literalPlot: 'تغطية العينين، تثبيت اليدين برفق، أو تلقّي تعليماتٍ هادئة من شريكٍ يمسك بكل تفاصيل اللحظة.',
    emotionalEngines: ['إراحة الدماغ التنفيذي من مئات القرارات', 'تعميق الإحساس بالثقة', 'الانتقال من «المراقِبة» إلى «المُحِسّة»'],
    deepPsychology:
      'تشير الدراسات الاستقصائية حول الخيالات (مثل أبحاث جاستن ليهميلر) إلى أن أصحاب المسؤوليات العالية نهاراً يميلون أحياناً لخيالات التفويض ليلاً. السبب عصبيٌّ ونفسيٌّ منطقي: حين تتوقّفين عن اتخاذ القرار التالي، يخفت «مراقب الأداء» وتتسع مساحة الإحساس الجسدي.',
    notWhatItMeans: 'لا يعني ضعفاً في الشخصية ولا رغبةً في التبعيّة خارج الغرفة.',
    bridges: {
      imaginationOnly: 'احتفظي بالخيال كتمرين ذهني على الارتخاء حين يزدحم يومكِ بالضغوط.',
      softBorrow: 'أغمضي عينيكِ لخمس دقائق فقط واتركي له اختيار موضع اللمسة البطيئة التالية.',
      playfulConsensual: 'جرّبا وشاحاً ناعماً على العينين مع الاتفاق المسبق على المناطق الخضراء وكلمة التوقّف الفورية.',
    },
    wifeWhisperToOpen: 'عقلي اتخذ ألف قرار اليوم… هل تستلم أنت الإيقاع لعشر دقائق وأنا أرتاح فقط؟',
    husbandResponseCue: 'قد الإيقاع بنبرةٍ مطمئنة ولمسةٍ ثابتة، وتحقق بنعومة من راحتها دون كسر الجو.',
    goldenRule: 'الموافقة الواعية هي ما يجعل التفويض حريةً لا خضوعاً.',
  },
  {
    id: 'fm-unapologetic-command',
    kicker: 'استعادة القوة والحضور',
    title: 'القيادة الصريحة والجرأة بلا اعتذار',
    accentHex: '#9E174E',
    literalPlot: 'أن تجلسي في موقع التوجيه الكامل، تطلبين ما تريدينه بالضبط، أو ترين شريككِ ينفّذ إيقاعكِ بتركيزٍ تام.',
    emotionalEngines: ['استعادة السيادة على الجسد', 'اختبار الجاذبية الواثقة', 'كسر التنشئة التي تربط الأنوثة بالصمت'],
    deepPsychology:
      'كثيراتٌ نشأن على فكرة أن المرأة «المهذّبة» تنتظر ولا تطلب. لذلك يأتي خيال القيادة كحركةِ توازنٍ صحيةٍ تعيد لكِ إحساسكِ بالفاعلية: أن متعتكِ ليست تفضّلاً من أحد، بل مركزُ اهتمامٍ مشروعٍ ومُحتفى به.',
    notWhatItMeans: 'لا يعني قسوةً ولا تقليلاً من شأن زوجكِ أو رجولته.',
    bridges: {
      imaginationOnly: 'استثمري هذا الخيال في مراقبة ما تتمنّينه فعلاً لو زال عنكِ صوت «عيب» أو «كثير».',
      softBorrow: 'وجّهي حركةً واحدةً بثقةٍ وابتسامة دافئة: «أحبّك حين تبطئ هنا تحديداً».',
      playfulConsensual: 'اقترحي «ربع ساعة بقواعدكِ»: يلتزم فيها بكل توجيهٍ لطيف أو جريء تختارينه أنتِ.',
    },
    wifeWhisperToOpen: 'عندي مزاجٌ مرح الليلة… تحب أجرب أقود الإيقاع بنفسي لمدة عشر دقائق؟',
    husbandResponseCue: 'تفاعل بحماسٍ واستمتاعٍ واضحين — ثقتك بنفسك هي التي تجعلها تأمن لقيادتها.',
    goldenRule: 'طلب المتعة بوضوحٍ حقٌّ ناضج، لا أنانية ولا تسلّط.',
  },
  {
    id: 'fm-stranger-novelty',
    kicker: 'معادلة الغموض والتجدّد',
    title: 'الغريب أو «اللقاء الأول» من جديد',
    accentHex: '#6E1E4F',
    literalPlot: 'تخيّل لقاءٍ عابر مع غريبٍ جذّاب، أو سيناريو تعارفٍ جديد في فندقٍ أو مدينةٍ بعيدة عن تفاصيل البيت.',
    emotionalEngines: ['الجوع للدهشة والتجدّد', 'التحرّر من الأدوار اليومية المكرّرة', 'رؤية الذات بعيونٍ لا تحفظ أخطاء الأمس'],
    deepPsychology:
      'يُشعر هذا الخيال بعض الزوجات بذنبٍ قاسٍ بلا مبرّر! في الحقيقة، «الغريب» في أغلب الأحيان ليس شخصاً آخر بقدر ما هو **رمزٌ للحظة التي لم تتراكم فيها فواتير البيت ولا ذكريات التعب**. عقلكِ يشتاق إلى «نسخةٍ جديدة منكِ» بقدر ما يشتاق للغموض.',
    notWhatItMeans: 'لا يعني خيانةً ولا تراجعاً في حبكِ لزوجكِ أو التزامكِ به.',
    bridges: {
      imaginationOnly: 'افهميه كإشارةٍ لطيفة تقول لكِ: «نحتاج هواءً جديداً وكسراً للروتين».',
      softBorrow: 'غيّرا مكان اللقاء أو وقته أو حتى طريقة الاستعداد له دون التطرّق لأي أحاديث منزلية.',
      playfulConsensual: 'العبا سيناريو «أول لقاء في المقهى أو الفندق»: تتعارفان وتطرحان أسئلةً لم تُسأل منذ سنوات.',
    },
    wifeWhisperToOpen: 'نفسي نخرج من روتين البيت لليلة واحدة… كأننا نتعارف لأول مرة من غير أي سيرة للشغل أو الطلبات.',
    husbandResponseCue: 'لا تغضب من رغبتها في التجدّد؛ احتفِ بها كدعوةٍ لاكتشاف وجهٍ جديدٍ منكما معاً.',
    goldenRule: 'الخيال بالشخص الغامض غالباً حنينٌ إلى «الدهشة»، لا رفضٌ للشريك.',
  },
  {
    id: 'fm-seen-admired',
    kicker: 'المرآة والضوء الآمن',
    title: 'أن تُشاهَدي وتُفتَني بنظرته',
    accentHex: '#A81B55',
    literalPlot: 'مشهدٌ في ضوءٍ واضح أو أمام مرآة، تشعرين فيه أن كل تفصيلةٍ في جسدكِ وحركتكِ محلّ إعجابٍ صريح.',
    emotionalEngines: ['شفاء العلاقة مع صورة الجسد', 'استبدال الخجل بالفخر', 'الاستمتاع بكونكِ جميلةً ومرئية'],
    deepPsychology:
      'حين يطول اختباء الجسد في العتمة، تتضخّم العيوب الوهمية في الذهن. خيال «المرئية والمُحتفى بها» يعكس رغبةً عميقة في التصالح مع الجسد الحيّ — لا جسد المجلات المعدّل — وسماع إعجابٍ حقيقي يطفئ صوت النقد الذاتي.',
    notWhatItMeans: 'لا يعني غروراً ولا يستلزم أن تحبّي كل زاوية في جسدكِ فوراً.',
    bridges: {
      imaginationOnly: 'درّبي عينكِ على ملاحظة جزءٍ واحدٍ تحبّين إحساسه فيكِ، لا شكله فقط.',
      softBorrow: 'ارفعي إضاءة الغرفة درجةً واحدةً دافئة واطلبي منه أن يصف تفصيلةً واحدةً يحبّها فيكِ.',
      playfulConsensual: 'جرّبا لحظةً بطيئةً أمام مرآة الغرفة بضوءٍ عنبريٍّ هادئ مع التركيز على دفء النظرة.',
    },
    wifeWhisperToOpen: 'أحياناً أتردّد في الضوء… لكن نظرتك الصادقة وكلامك المحدّد يعطيني ثقة كبيرة.',
    husbandResponseCue: 'امدح تفصيلةً حقيقيةً ومحدّدة (نبرة صوتها، انحناءة كتفها، دفء جلدها) بدل عبارات عامة مكرّرة.',
    goldenRule: 'الجمال الإيروتيكي يصنعه الحضور والحيوية، لا الكمال الشكلي.',
  },
  {
    id: 'fm-quiet-worship',
    kicker: 'الجمر الهادئ',
    title: 'الاحتفاء البطيء والسكون العميق',
    accentHex: '#7D224D',
    literalPlot: 'مشهدٌ خالٍ من الصخب والسرعة: عنايةٌ مطوّلة بكل سنتيمتر، أنفاسٌ متزامنة، ودموع ارتياحٍ دافئة.',
    emotionalEngines: ['الأمان الجذري', 'الحاجة إلى أن تُرعَي لا أن تَرعي فقط', 'تعميق الاتصال الجسدي الهادئ'],
    deepPsychology:
      'تظنّ بعض النساء أن خيالها «بسيط أكثر من اللازم» إذا لم يكن صاخباً أو جريئاً بالشكل الشائع. الحقيقة أن الهدوء العميق والانكشاف العاطفي الصامت من أشدّ أشكال الإيروتيكية كثافةً وقوّة — خصوصاً لمن تستنزفها سرعة الحياة.',
    notWhatItMeans: 'لا يعني ضعفاً في الشغف ولا نقصاً في الجرأة.',
    bridges: {
      imaginationOnly: 'احترمي إيقاعكِ الهادئ كعلامة ذكاءٍ حسيٍّ لا كتأخّرٍ عن أحد.',
      softBorrow: 'خصّصا ١٠ دقائق للتلامس البطيء والصامت تماماً بعد إغلاق الهواتف.',
      playfulConsensual: 'اتّفقا على «جلسة عنايةٍ كاملة» يكون التركيز فيها عليكِ وحدكِ بالزيت الدافئ دون مقابلٍ في اللحظة نفسها.',
    },
    wifeWhisperToOpen: 'أعمق اشتعالٍ عندي أحياناً يكون في الهدوء والبطء… حين أستقبل قربكِ بلا أي استعجال.',
    husbandResponseCue: 'لا تفسّر هدوءها بفتور؛ استمع لأنفاسها وارتخاء جسدها، فالجمر الهادئ يدوم أطول.',
    goldenRule: 'الجرأة ليست علوّ الصوت؛ إنها صدقكِ مع ما يحرّككِ فعلاً.',
  },
  {
    id: 'fm-forbidden-spark',
    kicker: 'التباين المكاني والتوقيت',
    title: 'شرارةٌ في وقتٍ أو مكانٍ غير متوقّع',
    accentHex: '#B11C53',
    literalPlot: 'تخيّل اقترابٍ خاطفٍ وسط النهار، أو في غرفةٍ أخرى من البيت، مع إحساسٍ طفيف بالمغامرة وكسر الجدول.',
    emotionalEngines: ['كسر رتابة «نهاية اليوم عند الحادية عشرة»', 'شحن الخيال بطاقة اللعب والمغامرة', 'إثبات أن الرغبة حيّة خارج القالب'],
    deepPsychology:
      'يعرف علم النفس الإيروتيكي هذا بـ «تأثير السياق الجديد»: عندما يتحوّل السرير إلى المكان الوحيد والليل المتأخر إلى التوقيت الوحيد، يربط الدماغ العلاقة بالإرهاق والنوم. مجرّد التفكير في توقيتٍ مختلف يُوقظ الانتباه فوراً.',
    notWhatItMeans: 'لا يعني تهوّراً ولا التضحية بالخصوصية أو الأمان.',
    bridges: {
      imaginationOnly: 'استخدمي الفكرة كمداعبةٍ ذهنيةٍ أو رسالةٍ خاطفةٍ ترفع حرارة النهار.',
      softBorrow: 'قبلةٌ أطول من المعتاد خلف بابٍ مغلق في منتصف النهار، ثم عودةٌ مبتسمة لليوم.',
      playfulConsensual: 'خطّطا لموعدٍ نهاريٍّ قصيرٍ تماماً بخصوصيةٍ مؤمّنة بعيداً عن روتين ما قبل النوم.',
    },
    wifeWhisperToOpen: 'مشتاقة نكسر عادة آخر الليل… لو خطفنا ربع ساعة لنفسنا في وقتٍ ما تتوقعه!',
    husbandResponseCue: 'استقبل المفاجأة بروحٍ مرحة وساعد في تأمين الخصوصية لتشعر بالراحة التامة.',
    goldenRule: 'تغيير السياق أحياناً أبلغ أثراً من تغيير أي تقنية.',
  },
  {
    id: 'fm-taboo-words',
    kicker: 'تحرير اللغة',
    title: 'الكلمات العارية وكسر تهذيب النهار',
    accentHex: '#92184C',
    literalPlot: 'سماع أو قول كلماتٍ صريحةٍ ومباشرة لا تُقال أبداً خارج باب الغرفة.',
    emotionalEngines: ['التحرّر من قناع اللباقة المستمرّة', 'إحساس بالخصوصية السرّية بينكما فقط', 'تقوية الوضوح الذهني للإثارة'],
    deepPsychology:
      'اللغة ليست مجرّد أصوات؛ إنها بوابةٌ للذكريات والقواعد الاجتماعية. حين تتفقين بوعيكِ مع زوجكِ على «قاموسٍ سرّيٍّ» خاص بكما فقط، يختبر الدماغ متعة الخصوصية والجرأة الآمنة دون المساس بالاحترام.',
    notWhatItMeans: 'الفضول نحو لغةٍ جريئة لا يعني قبول أي لفظٍ يجرحكِ أو يقلّل من قدركِ.',
    bridges: {
      imaginationOnly: 'جرّبي ملاحظة أي الكلمات ترفع نبضكِ وأيها تنفّركِ في سركِ أولاً.',
      softBorrow: 'ابدئي بكلمةٍ واحدةٍ أدفأ وأوضح من المعتاد تصف ما تشعرين به.',
      playfulConsensual: 'حدّدا في وقتٍ هادئ ٣ كلمات «خضراء» تحبانها، و٣ كلمات «حمراء» ممنوعة تماماً.',
    },
    wifeWhisperToOpen: 'عندي فضول نختار كلمات خاصة فينا وحدنا… بس نبدأ باللي يريحنا الاثنين.',
    husbandResponseCue: 'التزم بدقة بقائمتها الخضراء؛ كلمة واحدة غير مناسبة قد تُطفئ الجو، وكلمة صادقة تُشعله.',
    goldenRule: 'الفضول نحو كلمةٍ جديدة ≠ الالتزام بها إن لم تُشعركِ بالارتياح لحظتها.',
  },
];

export const FOUR_GOLDEN_DISTINCTIONS: readonly GoldenDistinctionItem[] = [
  {
    id: 'gd-fantasy-desire',
    leftTerm: 'الخيال',
    rightTerm: 'الرغبة الحرفية',
    headline: 'ما يُثيركِ في رأسكِ ليس عقداً للتنفيذ في الواقع',
    accentHex: '#A61C52',
    commonMixup: 'الاعتقاد بأن كل صورة تمرّ في الخيال تكشف رغبةً حرفيةً لا بدّ من تطبيقها أو الشعور بالذنب منها.',
    scientificClarity:
      'تُظهر أبحاث الخيال الجنسي أن نسبةً كبيرةً من الخيالات تعمل كمسرحٍ رمزيٍّ آمن لمعالجة مشاعر (مثل الترقّب، الحرية، أو المرغوبية)، ويفقد كثيرٌ منها جاذبيته أصلاً لو نُقل حرفياً إلى الواقع.',
    bedroomScenarioWrong: '«خطر لي هذا المشهد اليوم… إذن أنا غريبة الأطوار أو أريد شيئاً لا يليق بي!»',
    bedroomScenarioLiberated: '«هذا خيالٌ ممتع في ذهني فقط؛ أستطيع أن أسأل نفسي ما الشعور الذي شدّني فيه دون أن أطبّقه.»',
    phraseToSayWife: 'بشاركك فكرة مثيرة في خيالي… للونَس والكلام فقط حالياً، مو طلب تنفيذ!',
    phraseToSayHusband: 'يسعدني تسمّعيني خيالكِ بحرية تامة، ومستحيل أعتبره التزاماً إلا لو طلبتِ أنتِ.',
  },
  {
    id: 'gd-arousal-consent',
    leftTerm: 'الإثارة',
    rightTerm: 'الموافقة',
    headline: 'تفاعل الجسد أو ارتفاع النبض لا يحلّ محلّ «نعم» الواعية',
    accentHex: '#8C1449',
    commonMixup: 'افتراض أن وجود إثارةٍ أوليةٍ أو تفاعلٍ جسديٍّ يعني موافقةً تلقائيةً على الانتقال للخطوة التالية أو الاستمرار.',
    scientificClarity:
      'الموافقة قرارٌ واعٍ ومتجدّد ومرتاح، وليست ردّ فعلٍ جسدياً. يحقّ لكِ أن تتوقّفي أو تغيّري الإيقاع أو تكتفي بمرحلةٍ معيّنة حتى وأنتِ في منتصف لحظةٍ دافئة.',
    bedroomScenarioWrong: '«بدأتُ أتفاعل فعلاً، فمحرجٌ أن أقول الآن: نبطئ أو نتوقّف هنا.»',
    bedroomScenarioLiberated: '«أحب ما نعيشه الآن، وأفضّل أن نبقى في هذه الخطوة تحديداً الليلة.»',
    phraseToSayWife: 'مستمتعة بقربك جداً… خلّينا نبقى عند هذه النقطة بس الليلة.',
    phraseToSayHusband: 'راحتكِ واختياركِ أهم من أي خطوة؛ أوقفيني أو غيّري الإيقاع في أي ثانية.',
  },
  {
    id: 'gd-curiosity-readiness',
    leftTerm: 'الفضول',
    rightTerm: 'الاستعداد',
    headline: 'من حقّكِ أن تسألي وتقرئي وتتأمّلي دون استعجال التجربة',
    accentHex: '#6E1E4F',
    commonMixup: 'التردّد في القراءة أو فتح نقاشٍ جديد خوفاً من أن يفهم الشريك السؤال كضوءٍ أخضر للتجربة الفورية الليلة.',
    scientificClarity:
      'النضج الحميمي يمرّ بمراحل: سماع الفكرة ← التأمّل والفضول ← الحوار الهادئ ← الاستعداد (أو اختيار تركها بالكامل). القفز فوق مرحلة الفضول يخنق الانفتاح.',
    bedroomScenarioWrong: '«لو سألتُه عن هذه الفكرة سيفترض أنني جاهزةٌ لتجربتها الليلة… الأفضل أن أصمت.»',
    bedroomScenarioLiberated: '«أنا في مرحلة فضولٍ وحوارٍ فقط؛ أحب أن أفهم وأفكّر براحتي قبل أي قرار.»',
    phraseToSayWife: 'قرأتُ فكرة لفتت فضولي… حابة نحكي فيها بس من غير ما نقرّر نجربها الحين.',
    phraseToSayHusband: 'خلّينا نتكلم عنها بفضولٍ وراحة، وما في أي استعجال نخطو خطوة إلا لما تكونين جاهزة.',
  },
  {
    id: 'gd-response-pleasure',
    leftTerm: 'الاستجابة الجسدية',
    rightTerm: 'المتعة النفسية',
    headline: 'الجسد قد يسبق العقل… والعقل قد يسبق الجسد',
    accentHex: '#B11C53',
    commonMixup: 'قياس صدق الرغبة بوجود الترطيب الفوري وحده، أو لوم النفس إن استغرق الجسد وقتاً أطول رغم اللهفة.',
    scientificClarity:
      'توضح أبحاث «عدم تطابق الإثارة» (Arousal Non-Concordance — ميريديث تشيفرز وإميلي ناغوسكي) أن درجة التطابق بين الاستجابة التناسلية التلقائية والشعور الذاتي بالإثارة لدى النساء تتفاوت بشدة وتكون منخفضةً أحياناً — وهذا طبيعي تماماً وليس خللاً.',
    bedroomScenarioWrong: '«لماذا لم يترطّب جسدي بسرعة مع أنني أحبه وأريده؟ هل أنا باردة؟»',
    bedroomScenarioLiberated: '«لهفتي حقيقية وجسدي فقط يحتاج وقتاً أدفأ ومزلقاً لطيفاً ليلحق بذهني.»',
    phraseToSayWife: 'قلبي وعقلي مشتاقين لك… بس جسدي يحتاج شوية دفء ووقت أطول ومزلق.',
    phraseToSayHusband: 'خذِي كل وقتكِ؛ أستمتع بالبطء معكِ والمزلق صديقنا الدائم.',
  },
];

export function readPsycheAtlasState(): PsycheAtlasStoredState {
  if (typeof window === 'undefined') {
    return {
      answers: {},
      exploredMotifIds: [],
      acknowledgedDistinctionIds: [],
      savedBridgeChoices: {},
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        answers: {},
        exploredMotifIds: [],
        acknowledgedDistinctionIds: [],
        savedBridgeChoices: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<PsycheAtlasStoredState>;
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      exploredMotifIds: Array.isArray(parsed.exploredMotifIds) ? parsed.exploredMotifIds : [],
      acknowledgedDistinctionIds: Array.isArray(parsed.acknowledgedDistinctionIds)
        ? parsed.acknowledgedDistinctionIds
        : [],
      savedBridgeChoices:
        parsed.savedBridgeChoices && typeof parsed.savedBridgeChoices === 'object'
          ? parsed.savedBridgeChoices
          : {},
    };
  } catch {
    return {
      answers: {},
      exploredMotifIds: [],
      acknowledgedDistinctionIds: [],
      savedBridgeChoices: {},
    };
  }
}

export function savePsycheAtlasState(state: PsycheAtlasStoredState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / privacy errors
  }
}
