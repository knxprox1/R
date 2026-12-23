import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANAL_VOICE_PHRASES,
  ANAL_VOICE_ROLEPLAYS,
  generateAnalIgnitionMessage,
  VOICE_SITUATIONS,
} from './stage3Data.ts';

test('Stage 3 Voice Lab covers 6 unified-boldness situations (36 phrases), 8 marital roleplays, and ignition messages', () => {
  assert.equal(VOICE_SITUATIONS.length, 6);
  for (const sit of VOICE_SITUATIONS) {
    const items = ANAL_VOICE_PHRASES.filter((p) => p.situationId === sit.id);
    assert.equal(items.length, 6, `Expected 6 phrases in situation ${sit.id}`);
  }
  assert.equal(ANAL_VOICE_ROLEPLAYS.length, 8);
  for (const rp of ANAL_VOICE_ROLEPLAYS) {
    assert.equal(rp.boldResponses.length, 3);
  }

  const msg = generateAnalIgnitionMessage({
    timing: 'evening',
    heat: 'wild',
    focus: 'command',
  });
  assert.match(msg, /القائدة/);
  assert.match(msg, /إيقاعي/);
});
