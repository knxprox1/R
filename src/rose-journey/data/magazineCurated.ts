import { SPECIAL_DOSSIERS } from '../../data/magazineEnrichments';
import { EXTRA_SPECIAL_DOSSIERS } from '../../data/magazineLibraryPlus';
import { FOUR_GOLDEN_DISTINCTIONS } from '../../data/magazinePsycheAtlas';
import type { CuratedDistinction, CuratedDossier, StageId } from '../types';

const CURATED_DOSSIER_STAGE_MAP: ReadonlyArray<{
  id: string;
  stageId: StageId;
  sourceLabel: string;
}> = [
  { id: 'dossier-desire-gap', stageId: 'safety', sourceLabel: 'ملف مختار من المجلة' },
  { id: 'dossier-reconnect', stageId: 'safety', sourceLabel: 'ملف مختار من المجلة' },
  { id: 'dossier-shame-alchemy', stageId: 'shame-release', sourceLabel: 'ملف مختار من المجلة' },
  { id: 'dossier-four-distinctions', stageId: 'shame-release', sourceLabel: 'ملف مختار من المجلة' },
  { id: 'dossier-hormones-stages', stageId: 'presence-touch', sourceLabel: 'ملف مختار من المجلة' },
  { id: 'dossier-erotic-equation', stageId: 'voice-imagination', sourceLabel: 'ملف مختار من المجلة' },
  { id: 'dossier-self-expansion', stageId: 'renewal-care', sourceLabel: 'ملف مختار من المجلة' },
  { id: 'dossier-aftercare', stageId: 'renewal-care', sourceLabel: 'ملف مختار من المجلة' },
];

const ALL_SOURCE_DOSSIERS = [...SPECIAL_DOSSIERS, ...EXTRA_SPECIAL_DOSSIERS];

/**
 * Curated, tasteful Magazine highlights pulled directly from verified source files.
 * Projects exclusively the refined soft/empathetic fields (`subtitleSoft`, `bodySoft`,
 * `cue`, and `gentle`/`warm` whispers) so every line stays respectful and cohesive.
 */
export const CURATED_DOSSIERS: readonly CuratedDossier[] = CURATED_DOSSIER_STAGE_MAP.flatMap(
  ({ id, stageId, sourceLabel }) => {
    const found = ALL_SOURCE_DOSSIERS.find((d) => d.id === id);
    if (!found) return [];
    return [
      {
        id: found.id,
        sourceLabel,
        title: found.title,
        summary: found.subtitleSoft,
        readingMinutes: found.readingMinutes,
        stageId,
        sections: found.sections.map((section) => ({
          id: section.id,
          lensLabel: section.lensLabel,
          title: section.title,
          body: section.bodySoft,
          cue: section.cue,
        })),
        whisperGentle: found.whispersWife.gentle,
        whisperWarm: found.whispersWife.warm,
        partnerGentle: found.whispersHusband.gentle,
      },
    ];
  }
);

export const CURATED_DISTINCTIONS: readonly CuratedDistinction[] = FOUR_GOLDEN_DISTINCTIONS.map(
  (item) => ({
    id: item.id,
    leftTerm: item.leftTerm,
    rightTerm: item.rightTerm,
    headline: item.headline,
    commonMixup: item.commonMixup,
    clarity: item.scientificClarity,
    liberatedThought: item.bedroomScenarioLiberated,
    phraseToSay: item.phraseToSayWife,
    partnerReassurance: item.phraseToSayHusband,
  })
);

export const CURATED_STATS = {
  dossiersCount: CURATED_DOSSIERS.length,
  distinctionsCount: CURATED_DISTINCTIONS.length,
  sourceTotalDossiers: ALL_SOURCE_DOSSIERS.length,
} as const;
