import type { FantasySceneId } from '../../forbidden-door/types.ts';

export interface ArtworkPlate {
  src: string;
  alt: string;
}

export const SCENE_ARTWORK_MAP: Record<FantasySceneId, ArtworkPlate> = {
  'scene-candle-tease': {
    src: '/src/assets/images/fantasy_chandelier_shadow_silk_1796306391452.jpg',
    alt: 'ظلال ثريا دافئة تنعكس فوق حرير داكن ناعم',
  },
  'scene-secret-prep': {
    src: '/src/assets/images/fantasy_warm_oil_1796201160131.jpg',
    alt: 'زيت عطري دافئ ومناشف ناعمة بإضاءة عنبرية',
  },
  'scene-guiding-hand': {
    src: '/src/assets/images/fantasy_silk_glove_velvet_chair_1796306405139.jpg',
    alt: 'قفاز حريري أنيق مستقر فوق مقعد مخملي قرمزي',
  },
  'scene-raw-confession': {
    src: '/src/assets/images/fantasy_mirror_glow_1796201160080.jpg',
    alt: 'توهج مرآة دافئ يعكس ضوء الشموع في جناح خاص',
  },
  'scene-dual-fire': {
    src: '/src/assets/images/fantasy_rain_glass_fireplace_1796306406732.jpg',
    alt: 'زجاج نافذة ممطر بجوار دفء موقد مضاء ليلاً',
  },
  'scene-on-top-command': {
    src: '/src/assets/images/fantasy_velvet_canopy_1796201161629.jpg',
    alt: 'سرير مخملي مظلل بستائر فاخرة وإضاءة خافتة',
  },
  'scene-dual-switch': {
    src: '/src/assets/images/scene_fire_ice_suite_1796153887642.jpg',
    alt: 'جناح يجمع تباين الإضاءة الدافئة والظلال المخملية',
  },
  'scene-unmasked-night': {
    src: '/src/assets/images/fantasy_crystal_perfume_tray_1796306404741.jpg',
    alt: 'صينية كريستال بعطور فاخرة ولمسات ورد مجفف',
  },
  'scene-delayed-date': {
    src: '/src/assets/images/fantasy_golden_hour_window_1796306391887.jpg',
    alt: 'نافذة تسلّل منها نور الساعة الذهبية فوق ستائر شفافة',
  },
  'scene-break-spectator': {
    src: '/src/assets/images/fantasy_jasmine_tea_silk_dawn_1796306405627.jpg',
    alt: 'فنجان ياسمين دافئ فوق حرير ناعم مع إشراقة الصباح',
  },
};

export type RitualDoorId = 'masks' | 'body' | 'fantasy' | 'whisper' | 'dare';

export const DOOR_ARTWORK_MAP: Record<RitualDoorId, ArtworkPlate> = {
  masks: {
    src: '/src/assets/images/chapter_deconstruct_mirror_1797630649646.jpg',
    alt: 'مرآة عتيقة محاطة بالشموع ووشاح حريري في ظلال دافئة',
  },
  body: {
    src: '/src/assets/images/chapter_body_silk_oil_1797630649980.jpg',
    alt: 'زيت دافئ وحرير عنابي ناعم تحت ضوء الشموع الهادئ',
  },
  fantasy: {
    src: '/src/assets/images/chapter_fantasy_canopy_1797630651153.jpg',
    alt: 'ستائر مخملية دافئة وشرفات نور مسائية هادئة',
  },
  whisper: {
    src: '/src/assets/images/chapter_voice_rose_letter_1797630651618.jpg',
    alt: 'رسالة حب مختومة بالشمع الأحمر بجانب ورد جوري ندي',
  },
  dare: {
    src: '/src/assets/images/chapter_arena_charter_1797630650493.jpg',
    alt: 'مجلد جلدي فاخر مربوط بشريط حريري بجانب شموع مضاءة',
  },
};
