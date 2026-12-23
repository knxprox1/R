import { SANCTUARY_ASSETS } from './assets';
import type { SanctuaryPillarId } from '../types';

export interface PillarMeta {
  id: Exclude<SanctuaryPillarId, 'home'>;
  number: string;
  title: string;
  navLabel: string;
  axis: string;
  promise: string;
  accent: string;
  plateSrc: string;
}

export const SANCTUARY_PILLARS: readonly PillarMeta[] = [
  {
    id: 'liberation',
    number: '٠١',
    title: 'التحرّر والإشعال العصبي',
    navLabel: 'التحرّر',
    axis: 'تحوّل العقل والهوية',
    promise:
      'تفكيك ١٢ قيداً و٦ أقفال، برنامج ٧ مراحل NLP من قطعة ثلج إلى كرة لهب، البيان والأُذون، هويّتكِ الليلية، وخطة ١٤ يوماً.',
    accent: '#d6286c',
    plateSrc: SANCTUARY_ASSETS.liberationHero,
  },
  {
    id: 'fantasy',
    number: '٠٢',
    title: 'الصوت والخيال والرغبة',
    navLabel: 'الصوت والخيال',
    axis: 'تحفيز سمعي وذهني',
    promise:
      '٥ سلالم كلام جريء وفاضح، خزينة ٢٨٤ همسة لكِ فقط، ٢٠ مشهداً سينمائياً، آلة ١٤٤ توليفة، رؤى التلقين، وبوصلة رغبتكِ الخاصة.',
    accent: '#b92859',
    plateSrc: SANCTUARY_ASSETS.fantasyHero,
  },
  {
    id: 'body',
    number: '٠٣',
    title: 'الجسد والتمكّن والاحتواء',
    navLabel: 'الجسد',
    axis: 'متعة وتدرّج وأمان',
    promise:
      'إغواء التجربة الخلفية بفضول، سلّم PART والتنفّس العكسي، درع الاحتواء والميثاق، خريطة جسدكِ، والمرجع العلمي الهادئ.',
    accent: '#1f7a62',
    plateSrc: SANCTUARY_ASSETS.bodyHero,
  },
  {
    id: 'library',
    number: '٠٤',
    title: 'المكتبة الجريئة الكاملة',
    navLabel: 'المكتبة',
    axis: 'قراءة معمّقة بلا حذف',
    promise:
      'كامل الـ ٢٥ ملفاً موسّعاً، والأعداد الـ ١٢ بصفحاتها التفاعلية، والفروق الذهبية الأربعة مع بحث فوري ونسخ سريع لهمساتكِ.',
    accent: '#9e194d',
    plateSrc: SANCTUARY_ASSETS.libraryHero,
  },
];

export interface HerMoodDoorway {
  id: string;
  title: string;
  subtitle: string;
  pillar: Exclude<SanctuaryPillarId, 'home'>;
  subTab: string;
  accent: string;
}

export const HER_MOOD_DOORWAYS: readonly HerMoodDoorway[] = [
  {
    id: 'ignite-now',
    title: 'أريد أن أشتعل الآن',
    subtitle: 'المراحل السبع (من الثلج إلى كرة اللهب)',
    pillar: 'liberation',
    subTab: 'ignition',
    accent: '#d6286c',
  },
  {
    id: 'shy-hesitant',
    title: 'أشعر بالخجل والتردّد',
    subtitle: 'تفكيك القيود الموروثة وكسر الأقفال',
    pillar: 'liberation',
    subTab: 'shackles',
    accent: '#ab3b65',
  },
  {
    id: 'bold-voice',
    title: 'أريد كلاماً وخيالاً جريئاً',
    subtitle: 'سلالم الجرأة ومُلقّن الصوت وخزينة الهمسات',
    pillar: 'fantasy',
    subTab: 'verbal',
    accent: '#b92859',
  },
  {
    id: 'rear-curiosity',
    title: 'فضول نحو التجربة الخلفية',
    subtitle: 'مدخل الإغواء والفضول ثم سلّم التدرّج الهادئ',
    pillar: 'body',
    subTab: 'rear',
    accent: '#1f7a62',
  },
  {
    id: 'warm-care',
    title: 'أحتاج احتواءً وهدوءاً',
    subtitle: 'الميثاق، درع مضادّ الهبوط، والعودة لدفئكِ',
    pillar: 'body',
    subTab: 'aftercare',
    accent: '#c04d78',
  },
];
