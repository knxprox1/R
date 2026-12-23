import '../test/setupDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPersonalizedLiberationPlan,
  computeLiberationProgress,
  createInitialForbiddenDoorState,
  hasAnyLiberationActivity,
  normalizeForbiddenDoorState,
} from './funnelEngine.ts';
import {
  clearForbiddenDoorState,
  FORBIDDEN_DOOR_STORAGE_KEY,
  loadForbiddenDoorState,
  saveForbiddenDoorState,
} from './vault.ts';

test('Phase 1 Core: initial state & localStorage persistence work cleanly for v6', () => {
  window.localStorage.clear();

  const initial = createInitialForbiddenDoorState(1000);
  assert.equal(initial.schemaVersion, 6);
  assert.equal(initial.activeStage, 'welcome');
  assert.equal(initial.ignitionMode, 'tonight-couple');
  assert.equal(initial.moodPulse, 'curiosity');
  assert.equal(initial.flippedKnotIds.length, 0);
  assert.equal(hasAnyLiberationActivity(initial), false);

  saveForbiddenDoorState({
    ...initial,
    activeStage: 'pleasure-science',
    ignitionMode: 'deepen',
    moodPulse: 'ignition',
    pleasurePillarIndex: 3,
    pleasureZoneIndex: 2,
    fantasyHeatMode: 'raw',
    fantasyLayerTab: 'command',
    fantasyBranchChoices: { 'scene-candle-tease': 'b1-lead' },
    voiceSituationFilter: 'surface-play',
    arsenalCategoryFilter: 'morning-lock',
    activeDareIndex: 10,
    favoriteDareIds: ['dare-1'],
    acceptedDareIds: ['dare-2'],
    flippedKnotIds: ['knot-shame', 'knot-past-pain'],
    readPillarIds: ['pillar-nerves-map', 'pillar-tension-lock'],
    exploredHotspotIds: ['zone-sacral', 'zone-perineum'],
    selectedTensionLocks: ['lock-ring-tight'],
    completedPrepStepIds: ['prep-1'],
    practicedPhraseIds: ['vp-1', 'vp-7', 'vp-19'],
    voiceRoleplayChoices: { 'rp-1': 'rp1-a' },
    charterVowIds: ['vow-light', 'vow-exhale'],
    charterSealed: true,
    pulseCheckIns: [
      { id: 'p-1', feeling: 'ignited-bold', nextDesire: 'lead-pace', createdAt: 2000 },
    ],
  });

  assert.ok(window.localStorage.getItem(FORBIDDEN_DOOR_STORAGE_KEY));
  const reloaded = loadForbiddenDoorState();
  assert.equal(reloaded.schemaVersion, 6);
  assert.equal(reloaded.activeStage, 'pleasure-science');
  assert.equal(reloaded.ignitionMode, 'deepen');
  assert.equal(reloaded.moodPulse, 'ignition');
  assert.equal(reloaded.pleasurePillarIndex, 3);
  assert.equal(reloaded.pleasureZoneIndex, 2);
  assert.equal(reloaded.fantasyHeatMode, 'raw');
  assert.equal(reloaded.fantasyLayerTab, 'command');
  assert.equal(reloaded.fantasyBranchChoices['scene-candle-tease'], 'b1-lead');
  assert.equal(reloaded.voiceSituationFilter, 'surface-play');
  assert.equal(reloaded.arsenalCategoryFilter, 'morning-lock');
  assert.equal(reloaded.activeDareIndex, 10);
  assert.deepEqual(reloaded.favoriteDareIds, ['dare-1']);
  assert.deepEqual(reloaded.acceptedDareIds, ['dare-2']);
  assert.deepEqual(reloaded.flippedKnotIds, ['knot-shame', 'knot-past-pain']);
  assert.deepEqual(reloaded.selectedTensionLocks, ['lock-ring-tight']);
  assert.equal(reloaded.charterSealed, true);
  assert.equal(reloaded.pulseCheckIns.length, 1);
  assert.equal(hasAnyLiberationActivity(reloaded), true);

  clearForbiddenDoorState();
  const afterClear = loadForbiddenDoorState();
  assert.equal(afterClear.activeStage, 'welcome');
  assert.equal(afterClear.flippedKnotIds.length, 0);
  assert.equal(afterClear.charterSealed, false);
});

test('Phase 1 Core: normalizeForbiddenDoorState migrates legacy locks and personalization computes compass', () => {
  const fromInvalid = normalizeForbiddenDoorState({ activeStage: 'invalid-stage', flippedKnotIds: 'bad' });
  assert.equal(fromInvalid.activeStage, 'welcome');
  assert.equal(fromInvalid.schemaVersion, 6);
  assert.equal(fromInvalid.fantasyHeatMode, 'raw');
  assert.equal(fromInvalid.voiceSituationFilter, 'self-mirror');
  assert.equal(fromInvalid.arenaSubTab, 'drills');
  assert.equal(fromInvalid.arsenalCategoryFilter, 'all');
  assert.equal(fromInvalid.activeDareIndex, 0);
  assert.deepEqual(fromInvalid.acceptedDareIds, []);

  // Legacy v5 lock migration
  const migrated = normalizeForbiddenDoorState({
    selectedTensionLocks: ['lock-angle-speed', 'lock-mind-disconnect', 'lock-ring-tight'],
    deconstructIndex: 11,
    activeDareIndex: 13,
    arenaSubTab: 'wheel',
  });
  assert.deepEqual(migrated.selectedTensionLocks, ['lock-dry-rush', 'lock-ring-tight']);
  assert.equal(migrated.deconstructIndex, 11);
  assert.equal(migrated.activeDareIndex, 13);
  assert.equal(migrated.arenaSubTab, 'wheel');

  const withNoteOnly = { ...fromInvalid, drillNotes: { AD1: 'note' } };
  assert.equal(hasAnyLiberationActivity(withNoteOnly), true);

  const baselinePlan = buildPersonalizedLiberationPlan(fromInvalid);
  assert.equal(baselinePlan.hasCustomSignals, false);
  assert.equal(baselinePlan.matchedSignalsCount, 0);
  assert.equal(baselinePlan.recommendedDrillIds.length, 3);
  assert.ok(baselinePlan.fiveStageBridge.daytimeSpark.length > 0);
  assert.ok(baselinePlan.fiveStageBridge.morningAnchor.length > 0);

  const stage1OnlyPlan = buildPersonalizedLiberationPlan({
    ...fromInvalid,
    knotSelections: { 'knot-shame': 'shame-c1' },
    selectedTensionLocks: ['lock-nerves-fear'],
  });
  assert.ok(stage1OnlyPlan.recommendedDrillIds.includes('AD1'));
  assert.ok(stage1OnlyPlan.recommendedDrillIds.includes('AD4'));

  const customPlan = buildPersonalizedLiberationPlan({
    ...fromInvalid,
    knotSelections: { 'knot-throat-lock': 'talk-c1' },
    selectedTensionLocks: ['lock-dry-rush'],
    favoriteFantasyIds: ['scene-on-top-command'],
    fantasyBranchChoices: { 'scene-on-top-command': 'b6-lead' },
    practicedPhraseIds: ['vp-1', 'vp-2', 'vp-7'],
  });
  assert.equal(customPlan.hasCustomSignals, true);
  assert.equal(customPlan.matchedSignalsCount, 8);
  assert.ok(customPlan.recommendedDrillIds.includes('AD8'));
  assert.ok(customPlan.recommendedDrillIds.includes('AD10'));
  assert.match(customPlan.fantasyIgnitionLine, /ميلكِ للقيادة الواثقة/);
  assert.match(customPlan.voiceChallengeLine, /ثبّتي الليلة/);

  // Quick Pulse Check-In adapts recommendation dynamically
  const pulsePlan = buildPersonalizedLiberationPlan({
    ...fromInvalid,
    pulseCheckIns: [
      { id: 'p-1', feeling: 'tense-slow', nextDesire: 'surface-linger', createdAt: 100 },
    ],
  });
  assert.match(pulsePlan.tonightCommand, /تمهّلي/);
  assert.ok(pulsePlan.recommendedDrillIds.includes('AD4'));

  const progress = computeLiberationProgress({
    ...fromInvalid,
    flippedKnotIds: [
      'knot-shame',
      'knot-disgust',
      'knot-one-sided',
      'knot-throat-lock',
      'knot-fear-start',
      'knot-control-surrender',
      'knot-morning-after',
      'knot-past-pain',
      'knot-wife-image',
      'knot-body-reflex',
      'knot-inherited-value',
      'knot-spectatoring',
    ],
    readPillarIds: ['pillar-nerves-map', 'pillar-tension-lock', 'pillar-lube-truth', 'pillar-forty-seconds'],
    exploredHotspotIds: ['zone-sacral', 'zone-perineum', 'zone-glutes', 'zone-rim'],
    selectedTensionLocks: ['lock-nerves-fear', 'lock-ring-tight'],
    completedPrepStepIds: ['prep-1', 'prep-2', 'prep-3', 'prep-4', 'prep-5'],
    favoriteFantasyIds: ['scene-candle-tease', 'scene-guiding-hand', 'scene-raw-confession', 'scene-dual-switch'],
    fantasyBranchChoices: {
      'scene-candle-tease': 'b1-lead',
      'scene-guiding-hand': 'b3-lead',
      'scene-raw-confession': 'b4-tease',
      'scene-dual-switch': 'b7-lead',
      'scene-delayed-date': 'b9-tease',
    },
    practicedPhraseIds: ['vp-1', 'vp-2', 'vp-7', 'vp-13', 'vp-14', 'vp-19', 'vp-25', 'vp-31'],
    voiceRoleplayChoices: { 'rp-1': 'rp1-a', 'rp-2': 'rp2-b', 'rp-3': 'rp3-b', 'rp-4': 'rp4-a' },
    completedDrillIds: ['AD1', 'AD2', 'AD3', 'AD4', 'AD5', 'AD6', 'AD7', 'AD8', 'AD9', 'AD10', 'AD11', 'AD12', 'AD13'],
    completedNightNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    charterSealed: true,
  });
  assert.ok(progress.overallPercent >= 85);
  assert.equal(progress.deconstructDone, 12);
  assert.equal(progress.deconstructTotal, 12);
  assert.equal(progress.drillsTotal, 16);
  assert.equal(progress.nightsTotal, 14);
  assert.equal(progress.fantasyBranchesChosen, 5);
  assert.equal(progress.compass.length, 5);
  assert.equal(progress.charterSealed, true);
});
