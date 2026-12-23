import type { JourneyImageKey } from '../types';

export interface JourneyArtwork {
  src: string;
  alt: string;
}

export const JOURNEY_ARTWORK: Readonly<Record<JourneyImageKey, JourneyArtwork>> = {
  pearlMask: {
    src: new URL('../../assets/images/light_pearl_mask_1796389147239.jpg', import.meta.url).href,
    alt: 'لوحة حريرية ناعمة بلون الورد واللؤلؤ تعبّر عن الهدوء والسكينة',
  },
  floralJournal: {
    src: new URL('../../assets/images/light_floral_journal_1796389149903.jpg', import.meta.url).href,
    alt: 'دفتر أنيق محاط بالورود الوردية لكتابة الخواطر والتأملات',
  },
  loveWhispers: {
    src: new URL('../../assets/images/light_love_whispers_1796389147299.jpg', import.meta.url).href,
    alt: 'تكوين رومانسي وردي يرمز للحوار الدافئ والهمس الصادق',
  },
  silkCovenant: {
    src: new URL('../../assets/images/light_silk_covenant_1796389148948.jpg', import.meta.url).href,
    alt: 'أقمشة حريرية وردية ترمز للاحتواء والاطمئنان المتبادل',
  },
  linenDawn: {
    src: new URL('../../assets/images/editorial_pearl_linen_dawn_1796213730192.jpg', import.meta.url).href,
    alt: 'ضوء فجر هادئ فوق كتان لؤلؤي ناعم',
  },
  roseGoldLace: {
    src: new URL('../../assets/images/editorial_rose_gold_lace_1796213730067.jpg', import.meta.url).href,
    alt: 'تفاصيل دانتيل بلون الذهب الوردي الدافئ',
  },
  champagneVeil: {
    src: new URL('../../assets/images/editorial_veil_champagne_glow_1796306389886.jpg', import.meta.url).href,
    alt: 'إضاءة ناعمة متدرجة عبر حرير وردي شفاف',
  },
  velvetCandle: {
    src: new URL('../../assets/images/editorial_velvet_boudoir_candle_1796213729902.jpg', import.meta.url).href,
    alt: 'ضوء شمعة دافئة وسط مخمل وردي داكن لأجواء المساء',
  },
  jasmineTea: {
    src: new URL('../../assets/images/fantasy_jasmine_tea_silk_dawn_1796306405627.jpg', import.meta.url).href,
    alt: 'فنجان شاي الياسمين في صباح هادئ يعبّر عن العناية والتجدّد',
  },
  goldenWindow: {
    src: new URL('../../assets/images/fantasy_golden_hour_window_1796306391887.jpg', import.meta.url).href,
    alt: 'نافذة يغمرها ضوء الغروب الذهبي الهادئ',
  },
};
