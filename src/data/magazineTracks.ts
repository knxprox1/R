import type { MagazineIssue } from './magazineIssues';

export type MagazineTrackId =
  | 'foundation'
  | 'oral'
  | 'anal'
  | 'roles'
  | 'fantasies';
export type MagazineTrackFilter = 'all' | MagazineTrackId;

export type MagazineTrackDivision = 'general' | 'practice' | 'fantasy';

export interface MagazineTrackDefinition {
  id: MagazineTrackId;
  orderArabic: string;
  division: MagazineTrackDivision;
  divisionLabel: string;
  label: string;
  fullTitle: string;
  summary: string;
  accentHex: string;
  topicIds: readonly string[];
  /** Optional fantasy scenes that visually embody this track/practice world */
  featuredFantasyIds: readonly string[];
}

export interface IssueDiscoveryLink {
  issueId: string;
  division: 'general' | 'practice';
  /** Where this issue sits in the world journey (myths, science, emotion, skill, safety) */
  journeyStageLabel: string;
  /** Non-coercive framing emphasizing full optionality at the wife's pace */
  optionalityCue: string;
  /** Companion issues across general pillars & specialized worlds */
  relatedIssueIds: readonly string[];
  /** Dedicated visual fantasy scenes paired with this exact topic */
  relatedFantasyIds: readonly string[];
}

export interface FantasySceneBridge {
  sceneId: string;
  worldTrackId: Exclude<MagazineTrackId, 'fantasies'>;
  /** Primary scientific/safety foundation issue anchoring this fantasy scene */
  foundationIssueId: string;
  /** Optional companion issue for deeper context */
  companionIssueId?: string;
  /** Reassurance that fantasy exploration remains optional and boundary-safe */
  optionalNote: string;
}

/**
 * Organizes the 12 issues + 20 fantasy scenes into a two-tier interconnected architecture:
 * 1) القسم الأول: المسار العام المشترك (shared psychological, desire, body-confidence & boundary pillars)
 * 2) القسم الثاني: عوالم الممارسات المتخصصة (Oral, Anal, Sensory Play & Leadership)
 * 3) الخيال المصوّر كامتداد بصري متصل بكل مسار وعالم ممارسة دون عزل أو إلزام
 */
export const MAGAZINE_TRACKS: readonly MagazineTrackDefinition[] = [
  {
    id: 'foundation',
    orderArabic: '١',
    division: 'general',
    divisionLabel: 'القسم الأول · المسار العام المشترك',
    label: 'الأساسيات',
    fullTitle: 'المسار التأسيسي للجميع: الثقة، الرغبة، والحدود',
    summary: 'مواضيع مشتركة للجميع: استحقاق اللذة، كيمياء الرغبة، الحدود، والمصارحة',
    accentHex: '#C2185B',
    topicIds: ['mag-01', 'mag-07', 'mag-06', 'mag-05', 'mag-11'],
    featuredFantasyIds: ['fant-01', 'fant-02', 'fant-03', 'fant-04', 'fant-16'],
  },
  {
    id: 'oral',
    orderArabic: '٢',
    division: 'practice',
    divisionLabel: 'القسم الثاني · عالم ممارسة متخصص',
    label: 'الفموي (Oral)',
    fullTitle: 'المسار الفموي (Oral): اللسان الدافئ، الأنفاس، والصوت',
    summary: 'مخصّص للممارسة الفموية وإزالة الحرج منها عبر الدفء والصوت واللسان',
    accentHex: '#8E184B',
    topicIds: ['mag-04'],
    featuredFantasyIds: ['fant-06', 'fant-14'],
  },
  {
    id: 'anal',
    orderArabic: '٣',
    division: 'practice',
    divisionLabel: 'القسم الثاني · عالم ممارسة متخصص',
    label: 'الخلفي (Anal)',
    fullTitle: 'المسار الخلفي (Anal): العلم، الأعصاب المشتركة، وسلّم التدرّج',
    summary: 'مخصّص للبوابة الخلفية: تفكيك المخاوف بالعلم، الشبكة العصبية، والتدرّج الآمن',
    accentHex: '#B4226A',
    topicIds: ['mag-02', 'mag-03', 'mag-09'],
    featuredFantasyIds: ['fant-05', 'fant-07', 'fant-09', 'fant-10', 'fant-11'],
  },
  {
    id: 'roles',
    orderArabic: '٤',
    division: 'practice',
    divisionLabel: 'القسم الثاني · عالم ممارسة متخصص',
    label: 'الحواس والسيادة',
    fullTitle: 'مسار الألعاب الحسية والسيادة: التهيئة، الأدوار، والذروة',
    summary: 'اللعب الحسي بالثلج والزيت، تبادل الأدوار والقيادة، وتكامل الذروة',
    accentHex: '#9A154A',
    topicIds: ['mag-10', 'mag-08', 'mag-12'],
    featuredFantasyIds: ['fant-13', 'fant-17', 'fant-18', 'fant-20'],
  },
  {
    id: 'fantasies',
    orderArabic: '٥',
    division: 'fantasy',
    divisionLabel: 'البعد التخيّلي المتصل بالعوالم',
    label: 'الخيال المصوّر',
    fullTitle: 'بوابة الخيالات المصوّرة: ٥ فصول متدرّجة لكل الممارسات',
    summary: 'مشاهد بصرية مصوّرة من ٤ محطات تمتد من الاستعراض والدفء إلى العمق والقمة',
    accentHex: '#C41D5F',
    topicIds: ['fantasies'],
    featuredFantasyIds: ['fant-01', 'fant-06', 'fant-10', 'fant-13', 'fant-17'],
  },
];

export const ISSUE_DISCOVERY_LINKS: Readonly<Record<string, IssueDiscoveryLink>> = {
  'mag-01': {
    issueId: 'mag-01',
    division: 'general',
    journeyStageLabel: 'اكتشاف الذات وتفكيك الموروثات',
    optionalityCue: 'نقطة انطلاق لطيفة لاسترداد حقكِ في اللذة — خذي منها ما يطمئن قلبكِ فقط.',
    relatedIssueIds: ['mag-07', 'mag-11'],
    relatedFantasyIds: ['fant-01', 'fant-04'],
  },
  'mag-07': {
    issueId: 'mag-07',
    division: 'general',
    journeyStageLabel: 'الرغبة، الأمان، وكيمياء الإثارة',
    optionalityCue: 'رغبتكِ لا تُستعجل؛ عشر دقائق من الدفء بلا مطالب قد تكفي وحدها ليلةً كاملة.',
    relatedIssueIds: ['mag-01', 'mag-10'],
    relatedFantasyIds: ['fant-02', 'fant-19'],
  },
  'mag-06': {
    issueId: 'mag-06',
    division: 'general',
    journeyStageLabel: 'الحدود، الأمان الجسدي، والقيادة',
    optionalityCue: 'البقاء عند المتعة الخارجية خيارٌ مكتمل بذاته، ولا يُعدّ التدرّج إلزاماً أبداً.',
    relatedIssueIds: ['mag-05', 'mag-08'],
    relatedFantasyIds: ['fant-08', 'fant-15'],
  },
  'mag-05': {
    issueId: 'mag-05',
    division: 'general',
    journeyStageLabel: 'الجرأة والتواصل الزوجي الصريح',
    optionalityCue: 'اختاري من طرق المكاشفة ما يناسب طبيعتكِ؛ الإشارة الصامتة بقوة الكلمة الصريحة.',
    relatedIssueIds: ['mag-06', 'mag-04'],
    relatedFantasyIds: ['fant-16', 'fant-04'],
  },
  'mag-11': {
    issueId: 'mag-11',
    division: 'general',
    journeyStageLabel: 'الثقة بالجسد وإزالة الحياء المقيّد',
    optionalityCue: 'تدرّج الإضاءة والمكاشفة يخضع لراحتكِ الكاملة دون استعجال.',
    relatedIssueIds: ['mag-01', 'mag-06'],
    relatedFantasyIds: ['fant-03', 'fant-01'],
  },
  'mag-04': {
    issueId: 'mag-04',
    division: 'practice',
    journeyStageLabel: 'العالم الفموي: الدفء والصوت والتحرّر',
    optionalityCue: 'الاستقبال الفموي والصوت مساحة دلال خالصة لكِ؛ توقّفي عند الإيقاع الذي يذيبكِ.',
    relatedIssueIds: ['mag-05', 'mag-07'],
    relatedFantasyIds: ['fant-06', 'fant-14'],
  },
  'mag-02': {
    issueId: 'mag-02',
    division: 'practice',
    journeyStageLabel: 'العالم الخلفي: تفكيك الخرافات والأمان',
    optionalityCue: 'فهم العلم لا يفرض التجربة؛ اللعب الخارجي المزلّق وفصل اليدين يبقيان أساس الأمان.',
    relatedIssueIds: ['mag-03', 'mag-06'],
    relatedFantasyIds: ['fant-05', 'fant-11'],
  },
  'mag-03': {
    issueId: 'mag-03',
    division: 'practice',
    journeyStageLabel: 'العالم الخلفي: المعرفة التشريحية والعصبية',
    optionalityCue: 'الشبكة العصبية تخدم استجابتكِ حتى من السطح الخارجي فقط دون أي إلزام بالعمق.',
    relatedIssueIds: ['mag-02', 'mag-09'],
    relatedFantasyIds: ['fant-10', 'fant-11'],
  },
  'mag-09': {
    issueId: 'mag-09',
    division: 'practice',
    journeyStageLabel: 'العالم الخلفي: سلّم التدرّج الخماسي',
    optionalityCue: 'يمكنكِ التوقف عند أي درجة من السلّم الخماسي وبقاؤكِ فيها نجاحٌ كامل متى ارتحتِ.',
    relatedIssueIds: ['mag-03', 'mag-06'],
    relatedFantasyIds: ['fant-07', 'fant-09', 'fant-12'],
  },
  'mag-10': {
    issueId: 'mag-10',
    division: 'practice',
    journeyStageLabel: 'عالم الحواس: التجديد، الثلج، والزيت الدافئ',
    optionalityCue: 'انتقي لعبةً حسيةً واحدة تشعلكِ هذا الأسبوع وابتعدي عن الزيوت في المناطق المخاطية.',
    relatedIssueIds: ['mag-07', 'mag-12'],
    relatedFantasyIds: ['fant-05', 'fant-20'],
  },
  'mag-08': {
    issueId: 'mag-08',
    division: 'practice',
    journeyStageLabel: 'عالم الأدوار: السيادة والاستسلام الآمن',
    optionalityCue: 'تبادل الأدوار لعبٌ تراضٍ مبهج تحكمه كلمة الأمان «حرير» في كل لحظة.',
    relatedIssueIds: ['mag-06', 'mag-12'],
    relatedFantasyIds: ['fant-13', 'fant-15'],
  },
  'mag-12': {
    issueId: 'mag-12',
    division: 'practice',
    journeyStageLabel: 'تتويج الحواس: التكامل، الذروة، والاحتواء',
    optionalityCue: 'الذروة الحقيقية تتبعها دائماً رعاية ما بعد اللقاء واحتواء يحفظ جسدكِ ومشاعركِ.',
    relatedIssueIds: ['mag-08', 'mag-10'],
    relatedFantasyIds: ['fant-17', 'fant-18', 'fant-20'],
  },
};

export const FANTASY_SCENE_BRIDGE: Readonly<Record<string, FantasySceneBridge>> = {
  'fant-01': {
    sceneId: 'fant-01',
    worldTrackId: 'foundation',
    foundationIssueId: 'mag-01',
    companionIssueId: 'mag-11',
    optionalNote: 'خيال للتحرّر الواثق — اختاري درجة النور والانكشاف التي تريح قلبكِ في الواقع.',
  },
  'fant-02': {
    sceneId: 'fant-02',
    worldTrackId: 'foundation',
    foundationIssueId: 'mag-07',
    companionIssueId: 'mag-01',
    optionalNote: 'تطبيق بصري لترقّب الإثارة دون استعجال اللمس المباشر.',
  },
  'fant-03': {
    sceneId: 'fant-03',
    worldTrackId: 'foundation',
    foundationIssueId: 'mag-11',
    companionIssueId: 'mag-01',
    optionalNote: 'المرآة أداةٌ لاختبار الثقة بالجسد، وتبقين أنتِ من يقرر متى يلتفت إليها.',
  },
  'fant-04': {
    sceneId: 'fant-04',
    worldTrackId: 'foundation',
    foundationIssueId: 'mag-01',
    companionIssueId: 'mag-05',
    optionalNote: 'المبادرة اختيارٌ أنثوي مبهج ولا تفرض عليكِ جهداً حين تفضّلين الاستقبال الهادئ.',
  },
  'fant-05': {
    sceneId: 'fant-05',
    worldTrackId: 'anal',
    foundationIssueId: 'mag-02',
    companionIssueId: 'mag-10',
    optionalNote: 'خيال للتدرّج بالدفء؛ تذكّري فصل زيت المساج الخارجي عن المزلق المائي/السيليكوني.',
  },
  'fant-06': {
    sceneId: 'fant-06',
    worldTrackId: 'oral',
    foundationIssueId: 'mag-04',
    companionIssueId: 'mag-03',
    optionalNote: 'متعة اللسان واللعب الخارجي تجربةٌ مكتملة ولا يلزم اتباعها بأي عمق.',
  },
  'fant-07': {
    sceneId: 'fant-07',
    worldTrackId: 'anal',
    foundationIssueId: 'mag-09',
    companionIssueId: 'mag-02',
    optionalNote: 'مشهد خيالي لشرح فيزيولوجيا الاسترخاء البطيء عند اختيار التدرّج.',
  },
  'fant-08': {
    sceneId: 'fant-08',
    worldTrackId: 'foundation',
    foundationIssueId: 'mag-06',
    companionIssueId: 'mag-09',
    optionalNote: 'التحكّم بالسرعة والعمق حقٌّ أصيل لكِ يثبت الأمان قبل الإثارة.',
  },
  'fant-09': {
    sceneId: 'fant-09',
    worldTrackId: 'anal',
    foundationIssueId: 'mag-09',
    companionIssueId: 'mag-03',
    optionalNote: 'تصوّر ذهني اختياري لهندسة الوسادة، مع الالتزام الكامل بحدودكِ الواقعية.',
  },
  'fant-10': {
    sceneId: 'fant-10',
    worldTrackId: 'anal',
    foundationIssueId: 'mag-03',
    companionIssueId: 'mag-09',
    optionalNote: 'خيال لشرح ترابط الأعصاب مع الالتزام الصارم بعدم نقل اللمس بين المسارين دون تنظيف.',
  },
  'fant-11': {
    sceneId: 'fant-11',
    worldTrackId: 'anal',
    foundationIssueId: 'mag-03',
    companionIssueId: 'mag-02',
    optionalNote: 'يوضّح استجابة الفرج للمداعبة الخارجية المحيطة بالمؤخرة مع فصل اليدين دائماً.',
  },
  'fant-12': {
    sceneId: 'fant-12',
    worldTrackId: 'anal',
    foundationIssueId: 'mag-09',
    companionIssueId: 'mag-06',
    optionalNote: 'مشهد يركّز على التنفّس الهادئ والسكون التام متى توافر الاستعداد والارتياح.',
  },
  'fant-13': {
    sceneId: 'fant-13',
    worldTrackId: 'roles',
    foundationIssueId: 'mag-08',
    companionIssueId: 'mag-06',
    optionalNote: 'لعب الأدوار المحمي بكلمة الأمان «حرير» خيارٌ ترفيهي لا ينجح إلا بأمانكِ الكامل.',
  },
  'fant-14': {
    sceneId: 'fant-14',
    worldTrackId: 'oral',
    foundationIssueId: 'mag-04',
    companionIssueId: 'mag-05',
    optionalNote: 'تحرير الصوت يتّبع طبيعتكِ الصادقة دون تصنّع.',
  },
  'fant-15': {
    sceneId: 'fant-15',
    worldTrackId: 'foundation',
    foundationIssueId: 'mag-06',
    companionIssueId: 'mag-08',
    optionalNote: 'الاحتواء الفوري عند فيضان المشاعر يحفظ أمانكِ ويجعل كلمة التوقف خطاً قاطعاً.',
  },
  'fant-16': {
    sceneId: 'fant-16',
    worldTrackId: 'foundation',
    foundationIssueId: 'mag-05',
    companionIssueId: 'mag-04',
    optionalNote: 'الكلام الصريح يقتصر على المفردات التي تُسعدكِ وتحفظ كرامتكِ ومزاجكِ.',
  },
  'fant-17': {
    sceneId: 'fant-17',
    worldTrackId: 'roles',
    foundationIssueId: 'mag-12',
    companionIssueId: 'mag-06',
    optionalNote: 'قمة التناغم المشترك تُتوّج بالنظافة الدافئة والاحتواء الهادئ.',
  },
  'fant-18': {
    sceneId: 'fant-18',
    worldTrackId: 'roles',
    foundationIssueId: 'mag-12',
    companionIssueId: 'mag-07',
    optionalNote: 'العناية ما بعد القمة جزءٌ لا يتجزأ من صحة العلاقة وأمان الأعصاب.',
  },
  'fant-19': {
    sceneId: 'fant-19',
    worldTrackId: 'foundation',
    foundationIssueId: 'mag-07',
    companionIssueId: 'mag-12',
    optionalNote: 'عناق التهدئة وكوب الماء يعيدان توازن الجسم بعد أي ذروة قوية.',
  },
  'fant-20': {
    sceneId: 'fant-20',
    worldTrackId: 'roles',
    foundationIssueId: 'mag-10',
    companionIssueId: 'mag-12',
    optionalNote: 'الجولة الثانية متعة اختيارية وقت الرغبة والطاقة مع تجديد المزلق النقي.',
  },
};

export const LOGICAL_TOPIC_ORDER: readonly string[] = MAGAZINE_TRACKS.flatMap(
  (t) => t.topicIds
);

export function sortIssuesLogically(issues: readonly MagazineIssue[]): MagazineIssue[] {
  const rankMap = new Map<string, number>(
    LOGICAL_TOPIC_ORDER.map((id, idx) => [id, idx])
  );
  return [...issues].sort((a, b) => {
    const rankA = rankMap.get(a.id) ?? 999;
    const rankB = rankMap.get(b.id) ?? 999;
    return rankA - rankB;
  });
}

export function getTrackForTopicId(topicId: string): MagazineTrackDefinition {
  return (
    MAGAZINE_TRACKS.find((track) => track.topicIds.includes(topicId)) ??
    MAGAZINE_TRACKS[0]
  );
}

export function getDiscoveryForIssue(issueId: string): IssueDiscoveryLink | null {
  return ISSUE_DISCOVERY_LINKS[issueId] ?? null;
}

export function getBridgeForFantasyScene(sceneId: string): FantasySceneBridge | null {
  return FANTASY_SCENE_BRIDGE[sceneId] ?? null;
}

const HUSBAND_DISCOVERY_CUES: Readonly<Record<string, string>> = {
  'mag-01': 'نقطة انطلاق هادئة لفهم حق زوجتك في اللذة — امنحها المساحة لتأخذ ما يطمئن قلبها فقط.',
  'mag-07': 'رغبتها لا تُستعجل؛ عشر دقائق من الدفء بلا مطالب قد تكفي وحدها لليلةٍ كاملة.',
  'mag-06': 'البقاء عند المتعة الخارجية خيارٌ مكتمل بذاته، ولا يُعدّ التدرّج إلزاماً أبداً.',
  'mag-05': 'افتحا باب المكاشفة بالطريقة التي تناسب طبيعتها؛ الإشارة الصامتة بقوة الكلمة الصريحة.',
  'mag-11': 'تدرّج الإضاءة والمكاشفة يخضع لراحتها الكاملة دون استعجال.',
  'mag-04': 'الاستقبال الفموي والصوت مساحة دلال خالصة لها؛ راقب الإيقاع الذي يريحها ويذيبها.',
  'mag-02': 'فهم العلم لا يفرض التجربة؛ اللعب الخارجي المزلّق وفصل اليدين يبقيان أساس الأمان.',
  'mag-03': 'الشبكة العصبية تخدم استجابتها حتى من السطح الخارجي فقط دون أي إلزام بالعمق.',
  'mag-09': 'يمكنكما التوقف عند أي درجة من السلّم الخماسي وبقاؤها فيها نجاحٌ كامل متى ارتاحت.',
  'mag-10': 'اختر معها لعبةً حسيةً واحدة هذا الأسبوع وابتعدا عن الزيوت في المناطق المخاطية.',
  'mag-08': 'تبادل الأدوار لعبٌ تراضٍ مبهج تحكمه كلمة الأمان «حرير» في كل لحظة.',
  'mag-12': 'الذروة الحقيقية تتبعها دائماً رعاية ما بعد اللقاء واحتواء يحفظ جسدها ومشاعرها.',
};

export function getDiscoveryOptionalityCue(
  issueId: string,
  role: 'wife' | 'husband' | null | undefined
): string {
  if (role === 'husband' && HUSBAND_DISCOVERY_CUES[issueId]) {
    return HUSBAND_DISCOVERY_CUES[issueId];
  }
  return ISSUE_DISCOVERY_LINKS[issueId]?.optionalityCue ?? '';
}
