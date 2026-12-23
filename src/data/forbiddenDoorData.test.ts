import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_STAGE_QUESTIONS,
  buildStage1MindMap,
  buildStage2ExplorationProfile,
  createInitialForbiddenDoorState,
  normalizeForbiddenDoorState,
  STAGE1_AXES,
  STAGE1_QUESTIONS,
  STAGE2_AXES,
  STAGE2_QUESTIONS,
} from './forbiddenDoorData.ts';

test('Stage 1 and Stage 2 each have exactly 7 axes and 21 unique questions (42 total)', () => {
  assert.equal(STAGE1_AXES.length, 7);
  assert.equal(STAGE2_AXES.length, 7);
  assert.equal(STAGE1_QUESTIONS.length, 21);
  assert.equal(STAGE2_QUESTIONS.length, 21);
  assert.equal(ALL_STAGE_QUESTIONS.length, 42);

  const ids = ALL_STAGE_QUESTIONS.map((q) => q.id);
  assert.equal(new Set(ids).size, 42, 'All question IDs must be unique');

  const validAxes = new Set([...STAGE1_AXES, ...STAGE2_AXES].map((a) => a.id));
  for (const q of ALL_STAGE_QUESTIONS) {
    assert.ok(validAxes.has(q.axisId), `Question ${q.id} references unknown axis ${q.axisId}`);
    assert.ok(q.question.trim().length > 25, `Question ${q.id} should be direct and deep`);
  }
});

test('Skipped answers are counted separately and never interpreted as rejection or desire', () => {
  const state = createInitialForbiddenDoorState();
  state.answers['s1-q01'] = { questionId: 's1-q01', skipped: true, answeredAt: Date.now() };
  state.answers['s1-q08'] = { questionId: 's1-q08', skipped: true, answeredAt: Date.now() };
  state.answers['s2-q10'] = { questionId: 's2-q10', skipped: true, answeredAt: Date.now() };

  const map = buildStage1MindMap(state);
  assert.equal(map.answeredTotal, 0);
  assert.equal(map.skippedTotal, 2);
  assert.equal(map.detectedContradictions.length, 0);

  const profile = buildStage2ExplorationProfile(state);
  assert.equal(profile.answeredTotal, 0);
  assert.equal(profile.skippedTotal, 1);
  for (const st of profile.distinctStates) {
    assert.equal(st.level, 'unanswered');
  }
});

test('Stage 2 profile strictly separates curiosity, fantasy, arousal, desire, and readiness', () => {
  const state = createInitialForbiddenDoorState();
  state.answers['s2-q10'] = {
    questionId: 's2-q10',
    stateMatrixValues: {
      curiosity: 'present',
      fantasy: 'present',
      arousal: 'conditional',
      desire: 'absent',
      readiness: 'absent',
    },
    answeredAt: Date.now(),
  };

  const profile = buildStage2ExplorationProfile(state);
  const byKey = new Map(profile.distinctStates.map((s) => [s.key, s.level]));
  assert.equal(byKey.get('curiosity'), 'present');
  assert.equal(byKey.get('fantasy'), 'present');
  assert.equal(byKey.get('arousal'), 'conditional');
  assert.equal(byKey.get('desire'), 'absent');
  assert.equal(byKey.get('readiness'), 'absent');
  assert.equal(byKey.get('attraction'), 'unanswered');
  assert.equal(byKey.get('preference'), 'unanswered');
});

test('Stage 1 mind map categorizes accurate knowledge vs items needing review without numeric score', () => {
  const state = createInitialForbiddenDoorState();
  state.answers['s1-q13'] = {
    questionId: 's1-q13',
    selectedIds: ['kn-no-lube', 'kn-pain-normal', 'kn-tension-only'],
    answeredAt: Date.now(),
  };
  state.answers['s1-q21'] = {
    questionId: 's1-q21',
    selectedId: 'dom-social',
    answeredAt: Date.now(),
  };

  const map = buildStage1MindMap(state);
  assert.equal(map.knowledgeCheckReview.accuratePicked.length, 1);
  assert.equal(map.knowledgeCheckReview.needsReviewPicked.length, 2);
  assert.ok(map.dominantDriverLabel?.includes('الموروث الاجتماعي'));
});

test('normalizeForbiddenDoorState rejects invalid protocolId and clamps out-of-range indices', () => {
  assert.equal(normalizeForbiddenDoorState(null), null);
  assert.equal(normalizeForbiddenDoorState({ protocolId: 'wrong-id' }), null);

  const normalized = normalizeForbiddenDoorState({
    protocolId: 'forbidden-door-v4',
    activeStage: 'stage2',
    stage1Index: 999,
    stage2Index: -5,
    stage1Completed: true,
    answers: {},
  });
  assert.ok(normalized);
  assert.equal(normalized.activeStage, 'stage2');
  assert.equal(normalized.stage1Index, STAGE1_QUESTIONS.length - 1);
  assert.equal(normalized.stage2Index, 0);
  assert.equal(normalized.stage1Completed, true);
});
