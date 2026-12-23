import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAdaptiveQuestionQueue,
  createInitialProtocolDraft,
  diagnoseProtocolSession,
  DRAFT_KEY,
  HISTORY_KEY,
  normalizeProtocolDraft,
  normalizeProtocolHistory,
  QUICK_RECHECK_STEPS,
  saveProtocolDraft,
  saveProtocolHistory,
  VAULT_KEY,
  wipeAllProtocolData,
  type SavedProtocolRecord,
} from './magazineLiveProtocols';
import {
  createEncryptedBackupJson,
  decryptVaultPayload,
  disableEncryptedVault,
  enableEncryptedVault,
  encryptVaultPayload,
  isEncryptedVaultEnabled,
  parseEncryptedEnvelope,
  ProtocolVaultError,
  restoreEncryptedBackupJson,
  unlockEncryptedVault,
  validatePasscode,
  type ProtocolVaultPayload,
} from './protocolVault';
import {
  createInitialSessionState,
  protocolSessionReducer,
} from '../components/magazine/protocol/useProtocolSessionReducer';

// Use a fast-but-valid PBKDF2 iteration count in unit tests to keep CI brisk
const TEST_ITERATIONS = 10_000;

function installMockLocalStorage(): {
  store: Map<string, string>;
  cleanup: () => void;
} {
  const store = new Map<string, string>();
  const prevWindow = (globalThis as { window?: unknown }).window;
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage: mockStorage },
    configurable: true,
    writable: true,
  });
  return {
    store,
    cleanup: () => {
      if (prevWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        Object.defineProperty(globalThis, 'window', {
          value: prevWindow,
          configurable: true,
          writable: true,
        });
      }
    },
  };
}

function makeSampleRecord(id = 'rec-1'): SavedProtocolRecord {
  return {
    id,
    completedAt: 1_760_000_000_000,
    tensionBefore: 7,
    tensionAfter: 4,
    profileTitle: 'خريطة هادئة',
    topBarrierLabel: 'الخصوصية',
    excitementScore: 55,
    brakeScore: 42,
    consentDecision: 'summary_only',
    anchorWord: 'هدوء',
    knowledgeFactPct: 75,
    curiosity: 6,
    heritageImpact: 5,
    desire: 5,
    readiness: 4,
    changeAttribution: null,
  };
}

test('diagnoseProtocolSession returns honest defaults for an empty draft', () => {
  const empty = createInitialProtocolDraft();
  const diag = diagnoseProtocolSession(empty);

  assert.equal(diag.partnerSafetyLevel, 'unknown');
  assert.equal(diag.recommendedActionTier, 0);
  assert.equal(diag.recommendedMaxTier, 1);
  assert.equal(diag.profileId, 'incomplete-map');
  assert.ok(diag.firstNightPlan.length > 0);
  assert.equal(diag.firstNightPlan[0].title, 'لا توصية بتطبيق عملي الآن');
});

test('diagnoseProtocolSession strictly separates fantasy choices from real action plans', () => {
  const emptyPlanTitle = diagnoseProtocolSession(createInitialProtocolDraft()).firstNightPlan[0].title;

  const fantasyDraft = createInitialProtocolDraft();
  fantasyDraft.interestChoices = { 'int-surface': 'fantasy' };
  const fantasyDiag = diagnoseProtocolSession(fantasyDraft);

  assert.equal(fantasyDiag.recommendedActionTier, 0);
  assert.equal(fantasyDiag.recommendedMaxTier, 2);
  assert.equal(fantasyDiag.firstNightPlan[0].title, emptyPlanTitle);

  const realDraft = createInitialProtocolDraft();
  realDraft.interestChoices = { 'int-surface': 'real' };
  const realDiag = diagnoseProtocolSession(realDraft);

  assert.equal(realDiag.recommendedActionTier, 2);
  assert.notEqual(realDiag.firstNightPlan[0].title, emptyPlanTitle);
});

test('diagnoseProtocolSession treats skipped q_partner_trust as unknown even if previously set', () => {
  const skipped = createInitialProtocolDraft();
  skipped.partnerTrust = 'instant_stop';
  skipped.undecidedSteps = { q_partner_trust: 'prefer_skip' };
  assert.equal(diagnoseProtocolSession(skipped).partnerSafetyLevel, 'unknown');

  const high = createInitialProtocolDraft();
  high.partnerTrust = 'instant_stop';
  assert.equal(diagnoseProtocolSession(high).partnerSafetyLevel, 'high');

  const pressure = createInitialProtocolDraft();
  pressure.partnerTrust = 'pressures';
  assert.equal(diagnoseProtocolSession(pressure).partnerSafetyLevel, 'needs_talk');
});

test('buildAdaptiveQuestionQueue adapts for past discomfort, skips, and pickedNoneAll fast-track', () => {
  const base = createInitialProtocolDraft();
  assert.ok(!buildAdaptiveQuestionQueue(base).includes('q_history_branch'));
  assert.ok(buildAdaptiveQuestionQueue(base).includes('q_quad_states'));

  const uncomfortable = createInitialProtocolDraft();
  uncomfortable.pastExperience = 'uncomfortable';
  assert.ok(buildAdaptiveQuestionQueue(uncomfortable).includes('q_history_branch'));

  const skippedHistory = createInitialProtocolDraft();
  skippedHistory.pastExperience = 'uncomfortable';
  skippedHistory.undecidedSteps = { q_history: 'prefer_skip' };
  assert.ok(!buildAdaptiveQuestionQueue(skippedHistory).includes('q_history_branch'));

  const noneAll = createInitialProtocolDraft();
  noneAll.pickedNoneAll = true;
  const fastQueue = buildAdaptiveQuestionQueue(noneAll);
  assert.ok(!fastQueue.includes('q_quad_states'));
  assert.ok(!fastQueue.includes('q_cold_hot'));
});

test('normalizeProtocolDraft and normalizeProtocolHistory safely reject corrupt inputs', () => {
  assert.equal(normalizeProtocolDraft(null), null);
  assert.equal(normalizeProtocolDraft('not-an-object'), null);
  assert.equal(normalizeProtocolDraft({ protocolId: 'wrong-id' }), null);

  const partial = normalizeProtocolDraft({
    protocolId: 'closed-door-v3',
    phase: 3,
    topThreeRanked: 'bad-type' as unknown as [],
  });
  assert.ok(partial !== null);
  assert.equal(partial.phase, 3);
  assert.deepEqual(partial.topThreeRanked, []);

  assert.deepEqual(normalizeProtocolHistory(null), []);
  assert.deepEqual(normalizeProtocolHistory({ not: 'array' }), []);
  const validRec = makeSampleRecord('ok-1');
  const mixed = normalizeProtocolHistory([
    validRec,
    { id: '', completedAt: 123, profileTitle: 'x' },
    { id: 'bad-ts', completedAt: Number.NaN, profileTitle: 'x' },
    null,
  ]);
  assert.equal(mixed.length, 1);
  assert.equal(mixed[0].id, 'ok-1');
});

test('validatePasscode enforces length bounds', () => {
  assert.ok(validatePasscode('') !== null);
  assert.ok(validatePasscode('123') !== null);
  assert.ok(validatePasscode('   12 ') !== null);
  assert.equal(validatePasscode('1234'), null);
  assert.ok(validatePasscode('a'.repeat(65)) !== null);
});

test('Web Crypto vault encrypts with unique IVs, decrypts accurately, and rejects wrong passcodes or tampering', async () => {
  const draft = createInitialProtocolDraft();
  draft.phase = 4;
  draft.anchorWord = 'سكينة';
  draft.partnerTrust = 'instant_stop';
  const payload: ProtocolVaultPayload = {
    schemaVersion: 1,
    protocolId: 'closed-door-v3',
    draft,
    history: [makeSampleRecord('rec-vault')],
  };

  const env1 = await encryptVaultPayload(payload, 'rose-2026', TEST_ITERATIONS);
  const env2 = await encryptVaultPayload(payload, 'rose-2026', TEST_ITERATIONS);

  assert.notEqual(env1.iv, env2.iv, 'each encryption must generate a fresh random IV');
  assert.notEqual(env1.salt, env2.salt, 'each session must generate a fresh random salt');
  assert.ok(!env1.ct.includes('سكينة'), 'ciphertext must never expose plaintext');

  const { payload: decrypted } = await decryptVaultPayload(env1, 'rose-2026');
  assert.equal(decrypted.draft?.anchorWord, 'سكينة');
  assert.equal(decrypted.draft?.phase, 4);
  assert.equal(decrypted.history.length, 1);
  assert.equal(decrypted.history[0].id, 'rec-vault');

  await assert.rejects(
    () => decryptVaultPayload(env1, 'wrong-code'),
    (err: unknown) => err instanceof ProtocolVaultError && err.code === 'INVALID_PASSCODE'
  );

  // Tamper one character of ciphertext -> AES-GCM auth tag must reject
  const flippedChar = env1.ct[0] === 'A' ? 'B' : 'A';
  const tampered = { ...env1, ct: flippedChar + env1.ct.slice(1) };
  await assert.rejects(
    () => decryptVaultPayload(tampered, 'rose-2026'),
    (err: unknown) => err instanceof ProtocolVaultError && err.code === 'INVALID_PASSCODE'
  );

  assert.equal(parseEncryptedEnvelope('not json'), null);
  assert.equal(parseEncryptedEnvelope(JSON.stringify({ v: 2 })), null);
});

test('enableEncryptedVault wipes plaintext localStorage keys and unlock/disable/wipe round-trip cleanly', async () => {
  const { store, cleanup } = installMockLocalStorage();
  try {
    const draft = createInitialProtocolDraft();
    draft.anchorWord = 'طمأنينة';
    const history = [makeSampleRecord('rec-local')];

    saveProtocolDraft(draft);
    saveProtocolHistory(history);
    assert.ok(store.has(DRAFT_KEY));
    assert.ok(store.has(HISTORY_KEY));
    assert.equal(isEncryptedVaultEnabled(), false);

    await enableEncryptedVault(
      { schemaVersion: 1, protocolId: 'closed-door-v3', draft, history },
      'secret99',
      TEST_ITERATIONS
    );

    assert.equal(isEncryptedVaultEnabled(), true);
    assert.ok(store.has(VAULT_KEY));
    assert.equal(store.has(DRAFT_KEY), false, 'plaintext draft must be removed once encrypted');
    assert.equal(store.has(HISTORY_KEY), false, 'plaintext history must be removed once encrypted');
    assert.ok(!(store.get(VAULT_KEY) ?? '').includes('طمأنينة'));

    const unlocked = await unlockEncryptedVault('secret99');
    assert.equal(unlocked.payload.draft?.anchorWord, 'طمأنينة');
    assert.equal(unlocked.payload.history[0].id, 'rec-local');

    disableEncryptedVault(draft, history);
    assert.equal(isEncryptedVaultEnabled(), false);
    assert.ok(store.has(DRAFT_KEY));
    assert.ok(store.has(HISTORY_KEY));

    await enableEncryptedVault(
      { schemaVersion: 1, protocolId: 'closed-door-v3', draft, history },
      'secret99',
      TEST_ITERATIONS
    );
    wipeAllProtocolData();
    assert.equal(store.has(VAULT_KEY), false);
    assert.equal(store.has(DRAFT_KEY), false);
    assert.equal(store.has(HISTORY_KEY), false);
  } finally {
    cleanup();
  }
});

test('encrypted backup export/import round-trips and rejects bad passcodes or files', async () => {
  const draft = createInitialProtocolDraft();
  draft.safetyCondition = 'التوقف الفوري دون تبرير';
  const json = await createEncryptedBackupJson(
    {
      schemaVersion: 1,
      protocolId: 'closed-door-v3',
      draft,
      history: [makeSampleRecord('rec-bak')],
    },
    'backup-pass-1',
    TEST_ITERATIONS
  );

  assert.ok(!json.includes('التوقف الفوري'));
  const restored = await restoreEncryptedBackupJson(json, 'backup-pass-1');
  assert.equal(restored.draft?.safetyCondition, 'التوقف الفوري دون تبرير');
  assert.equal(restored.history[0].id, 'rec-bak');

  await assert.rejects(
    () => restoreEncryptedBackupJson(json, 'wrong-pass'),
    (err: unknown) => err instanceof ProtocolVaultError && err.code === 'INVALID_PASSCODE'
  );
  await assert.rejects(
    () => restoreEncryptedBackupJson('{"kind":"other"}', 'backup-pass-1'),
    (err: unknown) => err instanceof ProtocolVaultError && err.code === 'CORRUPTED_VAULT'
  );
});

test('dimensionCompleteness excludes skipped steps and updates confidence levels accurately', () => {
  const emptyDiag = diagnoseProtocolSession(createInitialProtocolDraft());
  assert.equal(emptyDiag.overallCompletenessPct, 0);
  assert.equal(emptyDiag.dimensionCompleteness.length, 6);
  assert.ok(emptyDiag.dimensionCompleteness.every((d) => d.confidence === 'low' && d.answered === 0));

  const partial = createInitialProtocolDraft();
  partial.partnerTrust = 'instant_stop';
  partial.partnerTalkStyle = 'open';
  partial.quadStates = { curiosity: 7, fantasy: 6, desire: 4, readiness: 3 };
  partial.quadTouched = { curiosity: true, fantasy: true, desire: true, readiness: true };

  const partialDiag = diagnoseProtocolSession(partial);
  const partnerComp = partialDiag.dimensionCompleteness.find((d) => d.key === 'partner');
  const quadComp = partialDiag.dimensionCompleteness.find((d) => d.key === 'quad');
  assert.equal(partnerComp?.answered, 2);
  assert.equal(partnerComp?.confidence, 'high');
  assert.equal(quadComp?.answered, 4);
  assert.equal(quadComp?.confidence, 'high');
  assert.ok(partialDiag.overallCompletenessPct > 0);

  // Skipping q_partner_trust must exclude it from answered count
  partial.undecidedSteps = { q_partner_trust: 'prefer_skip' };
  const skippedDiag = diagnoseProtocolSession(partial);
  const partnerSkipped = skippedDiag.dimensionCompleteness.find((d) => d.key === 'partner');
  assert.equal(partnerSkipped?.answered, 1);
  assert.equal(partnerSkipped?.confidence, 'partial');
});

test('whyThisResult provides grounded explanations separating fantasy and real choices', () => {
  const draft = createInitialProtocolDraft();
  draft.interestChoices = { 'int-surface': 'fantasy' };
  const diag = diagnoseProtocolSession(draft);

  assert.equal(diag.whyThisResult.length, 4);
  const actionExp = diag.whyThisResult.find((item) => item.id === 'action_tier');
  assert.ok(actionExp);
  assert.ok(actionExp.conclusion.includes('٠'));
  assert.ok(actionExp.basis.some((b) => b.includes('خيال فقط')));
});

test('protocolSessionReducer handles draft undo stack, phase monotonicity, and vault lock wipe', () => {
  let state = createInitialSessionState({
    hasVault: false,
    initialDraft: createInitialProtocolDraft(),
    initialHistory: [makeSampleRecord('h-1')],
  });

  state = protocolSessionReducer(state, {
    type: 'UPDATE_DRAFT',
    updater: (prev) => ({ ...prev, anchorWord: 'سكينة' }),
  });
  state = protocolSessionReducer(state, {
    type: 'UPDATE_DRAFT',
    updater: (prev) => ({ ...prev, anchorWord: 'هدوء' }),
  });
  assert.equal(state.draft.anchorWord, 'هدوء');
  assert.equal(state.undoStack.length, 2);

  state = protocolSessionReducer(state, { type: 'UNDO_DRAFT' });
  assert.equal(state.draft.anchorWord, 'سكينة');
  assert.equal(state.undoStack.length, 1);

  state = protocolSessionReducer(state, { type: 'GO_TO_PHASE', phase: 4 });
  assert.equal(state.draft.phase, 4);
  assert.equal(state.draft.maxPhaseReached, 4);

  state = protocolSessionReducer(state, { type: 'GO_TO_PHASE', phase: 2 });
  assert.equal(state.draft.phase, 2);
  assert.equal(state.draft.maxPhaseReached, 4);

  // Locking vault must scrub in-memory draft, history, and undo stack
  state = protocolSessionReducer(state, { type: 'LOCK_VAULT' });
  assert.equal(state.vaultLocked, true);
  assert.equal(state.history.length, 0);
  assert.equal(state.undoStack.length, 0);
  assert.equal(state.draft.phase, 1);

  const prevEvening = state.eveningMode;
  state = protocolSessionReducer(state, { type: 'TOGGLE_EVENING_MODE' });
  assert.equal(state.eveningMode, !prevEvening);
});

test('buildAdaptiveQuestionQueue returns the 5-step quick recheck queue when quickRecheck is true', () => {
  const quick = createInitialProtocolDraft();
  quick.quickRecheck = true;
  assert.deepEqual(buildAdaptiveQuestionQueue(quick), [...QUICK_RECHECK_STEPS]);

  quick.pickedNoneAll = true;
  const trimmed = buildAdaptiveQuestionQueue(quick);
  assert.equal(trimmed.length, QUICK_RECHECK_STEPS.length - 1);
  assert.ok(!trimmed.includes('q_quad_states'));
});
