import '../test/setupDom';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BackNavigationProvider } from '../utils/backNavigation';
import {
  computeNextStreak,
  matchesNormalizedQuery,
  normalizeArabic,
  toArabicDigits,
} from './arabicUtils';
import { JOURNEY_ARTWORK } from './data/assets';
import {
  BRANCHING_SCENARIOS,
  DUAL_CONTROL_ACCELERATORS,
  DUAL_CONTROL_BRAKES,
  EXPRESSIVE_PROMPTS,
  GUIDED_RITUALS,
  TRANSFORMATION_STAGES,
} from './data/frameworks';
import {
  CURATED_DISTINCTIONS,
  CURATED_DOSSIERS,
  CURATED_STATS,
} from './data/magazineCurated';
import {
  ROSE_JOURNEY_STORAGE_KEY,
  createInitialRoseJourneyState,
  loadRoseJourneyStateSafe,
  saveRoseJourneyState,
} from './storage';
import { RoseJourneyApp } from './RoseJourneyApp';

function hasUniqueIds(items: ReadonlyArray<{ id: string }>): boolean {
  return new Set(items.map((x) => x.id)).size === items.length;
}

test('arabic normalization matches hamza, diacritics, taa marbuta, and alif maqsura', () => {
  assert.equal(normalizeArabic('أمانٌ وإحْسَانٌ للمرأةِ في الْمَسَاءِ'), 'امان واحسان للمراه في المساء');
  assert.equal(matchesNormalizedQuery('طمأنينة وحياة هادئة', 'طمانينه'), true);
  assert.equal(matchesNormalizedQuery('استراحة مسائية هادئة', 'استراحه'), true);
  assert.equal(matchesNormalizedQuery('قربى إلى الهدوء', 'قربي'), true);
  assert.equal(toArabicDigits('2026'), '٢٠٢٦');
});

test('streak computation advances only on consecutive days', () => {
  assert.equal(computeNextStreak(null, 0, '2026-12-20'), 1);
  assert.equal(computeNextStreak('2026-12-20', 3, '2026-12-20'), 3);
  assert.equal(computeNextStreak('2026-12-19', 3, '2026-12-20'), 4);
  assert.equal(computeNextStreak('2026-12-17', 3, '2026-12-20'), 1);
});

test('curated frameworks and magazine picks maintain exact unique counts and zero dead artwork keys', () => {
  assert.equal(TRANSFORMATION_STAGES.length, 5);
  assert.equal(GUIDED_RITUALS.length, 15);
  assert.equal(EXPRESSIVE_PROMPTS.length, 24);
  assert.equal(BRANCHING_SCENARIOS.length, 4);
  assert.equal(CURATED_DOSSIERS.length, 8);
  assert.equal(CURATED_DISTINCTIONS.length, 4);
  assert.equal(CURATED_STATS.dossiersCount, CURATED_DOSSIERS.length);
  assert.equal(CURATED_STATS.distinctionsCount, CURATED_DISTINCTIONS.length);

  assert.equal(hasUniqueIds(TRANSFORMATION_STAGES), true);
  assert.equal(hasUniqueIds(GUIDED_RITUALS), true);
  assert.equal(hasUniqueIds(EXPRESSIVE_PROMPTS), true);
  assert.equal(hasUniqueIds(BRANCHING_SCENARIOS), true);
  assert.equal(hasUniqueIds(DUAL_CONTROL_BRAKES), true);
  assert.equal(hasUniqueIds(DUAL_CONTROL_ACCELERATORS), true);
  assert.equal(hasUniqueIds(CURATED_DOSSIERS), true);
  assert.equal(hasUniqueIds(CURATED_DISTINCTIONS), true);

  // Verify every registered artwork key is actually used in components/frameworks
  const allCode = [
    path.join('src/rose-journey/data/frameworks.ts'),
    ...fs
      .readdirSync('src/rose-journey/components')
      .map((f) => path.join('src/rose-journey/components', f)),
  ]
    .map((p) => fs.readFileSync(p, 'utf8'))
    .join('\n');

  for (const key of Object.keys(JOURNEY_ARTWORK)) {
    assert.ok(allCode.includes(key), `Unused artwork key detected: ${key}`);
  }
});

test('encrypted storage roundtrips state, reports corrupt status, and prevents mount overwrite', () => {
  window.localStorage.clear();
  const sample = createInitialRoseJourneyState();
  sample.candlelightMode = true;
  sample.safeword = 'بهدوء';
  sample.completedRitualIds = ['rj-rit-safety-1'];
  sample.chosenScenarioChoices = { 'scn-tired-evening': 'ch-honest-cuddle' };

  assert.equal(saveRoseJourneyState(sample, 'test-seed-key'), true);
  const rawStored = window.localStorage.getItem(ROSE_JOURNEY_STORAGE_KEY);
  assert.ok(rawStored && rawStored.startsWith('LWV1:v3:'));
  assert.equal(rawStored.includes('بهدوء'), false);

  const restored = loadRoseJourneyStateSafe('test-seed-key');
  assert.equal(restored.status, 'ok');
  assert.equal(restored.state.candlelightMode, true);
  assert.equal(restored.state.safeword, 'بهدوء');
  assert.deepEqual(restored.state.chosenScenarioChoices, {
    'scn-tired-evening': 'ch-honest-cuddle',
  });

  // Corrupt payload must NOT be silently overwritten when RoseJourneyApp mounts!
  const corruptCipher = 'LWV1:v3:badnonce:badtag:badcipher';
  window.localStorage.setItem(ROSE_JOURNEY_STORAGE_KEY, corruptCipher);
  assert.equal(loadRoseJourneyStateSafe('test-seed-key').status, 'corrupt');

  render(
    <BackNavigationProvider value={{ registerOverlay: () => () => {} }}>
      <RoseJourneyApp onClose={() => {}} />
    </BackNavigationProvider>
  );

  try {
    assert.ok(screen.getByRole('alert'));
    assert.equal(window.localStorage.getItem(ROSE_JOURNEY_STORAGE_KEY), corruptCipher);
  } finally {
    cleanup();
  }
});

test('RoseJourneyApp flows: uncompleted priority, reflection edit, persisted scenario, 1-min safety breath, husband role & Magazine link', () => {
  window.localStorage.clear();
  let closedCount = 0;
  let openedMagazine = 0;

  const { container } = render(
    <BackNavigationProvider value={{ registerOverlay: () => () => {} }}>
      <RoseJourneyApp
        role="husband"
        onOpenFullMagazine={() => { openedMagazine += 1; }}
        onClose={() => { closedCount += 1; }}
      />
    </BackNavigationProvider>
  );

  try {
    const root = container.querySelector('[data-rose-journey="true"]');
    assert.ok(root);

    // Husband role copy visible
    assert.ok(screen.getByText(/كيف تشعران الآن/));

    // Toggle candlelight mode
    fireEvent.click(screen.getByRole('button', { name: 'تفعيل وضع ضوء الشمعة المسائي' }));
    assert.equal(root.getAttribute('data-candle'), 'true');

    // Save a personal reflection on the first uncompleted ritual
    const firstRitualTitle = screen.getByRole('heading', { level: 2 }).textContent;
    const reflectionInput = screen.getByLabelText(/ملاحظتك الخاصة/);
    fireEvent.change(reflectionInput, { target: { value: 'ملاحظة أولى هادئة' } });
    fireEvent.click(screen.getByRole('button', { name: 'حفظ الملاحظة' }));

    // Completing the ritual immediately advances TodayView to the next uncompleted ritual!
    fireEvent.click(screen.getByRole('button', { name: 'أتممتُ هذه الخطوة' }));
    const secondRitualTitle = screen.getByRole('heading', { level: 2 }).textContent;
    assert.notEqual(secondRitualTitle, firstRitualTitle);

    // StationsView -> persist branching scenario choice across tab switch
    fireEvent.click(screen.getAllByRole('button', { name: 'المحطّات' })[0]);
    fireEvent.click(screen.getByRole('tab', { name: 'مسارات المساء' }));
    fireEvent.click(screen.getByRole('button', { name: 'أصارحه بدفء وأطلب حضناً هادئاً فقط' }));
    fireEvent.click(screen.getByRole('button', { name: 'حفظ كتذكرة ليلة في محفوظاتي' }));

    // Switch away to Vault and back to Stations -> choice stays persisted!
    fireEvent.click(screen.getAllByRole('button', { name: 'المختارات' })[0]);
    fireEvent.click(screen.getByRole('tab', { name: /محفوظاتي/ }));
    assert.ok(screen.getByText(/ملاحظة أولى هادئة/));

    // Inline edit the reflection inside VaultView
    fireEvent.click(screen.getByRole('button', { name: 'تعديل الملاحظة' }));
    const editArea = screen.getByLabelText('نص الملاحظة المعدّل');
    fireEvent.change(editArea, { target: { value: 'ملاحظة معدّلة بنجاح' } });
    fireEvent.click(screen.getByRole('button', { name: 'حفظ التعديل' }));
    assert.ok(screen.getByText('ملاحظة معدّلة بنجاح'));

    // Open Dossier reader modal and verify full Magazine cross-link
    fireEvent.click(screen.getByRole('tab', { name: /مختارات المجلة/ }));
    fireEvent.click(screen.getAllByRole('button', { name: 'قراءة الخلاصة المنتقاة' })[0]);
    assert.ok(screen.getByRole('dialog'));
    assert.ok(screen.getByText('رسالة مقترحة يمكنك قولها بلطف'));
    fireEvent.click(screen.getByRole('button', { name: 'فتح المجلة الكاملة' }));
    assert.equal(openedMagazine, 1);

    // Verify Safety sheet jumps to 1-minute breath pacer (٠١:٠٠)
    fireEvent.click(screen.getByRole('button', { name: 'إشارة الأمان والتوقّف الهادئ' }));
    assert.ok(screen.getByRole('dialog', { name: 'إشارة الراحة والتوقّف الآمن' }));
    fireEvent.click(screen.getByRole('button', { name: /تمرين تنفّس قصير/ }));
    assert.ok(screen.getByText('٠١:٠٠'));

    // Escape closes root cleanly when no modal is open
    fireEvent.keyDown(window, { key: 'Escape' });
    assert.equal(closedCount, 1);
  } finally {
    cleanup();
  }
});

test('ClosedDoorsHubOverlay presents all four doors separately under one hub screen', async () => {
  const { ClosedDoorsHubOverlay } = await import(
    '../components/magazine/protocol/ClosedDoorsHubOverlay'
  );
  let closed = 0;
  let openedOrig = 0;
  let openedSanc = 0;
  let openedRose = 0;
  let openedV4 = 0;

  render(
    <BackNavigationProvider value={{ registerOverlay: () => () => {} }}>
      <ClosedDoorsHubOverlay
        isOpen={true}
        onClose={() => { closed += 1; }}
        onOpenOriginalDoor={() => { openedOrig += 1; }}
        onOpenSanctuaryDoor={() => { openedSanc += 1; }}
        onOpenRoseJourneyDoor={() => { openedRose += 1; }}
        onOpenForbiddenDoorV4={() => { openedV4 += 1; }}
      />
    </BackNavigationProvider>
  );

  try {
    assert.ok(screen.getByRole('dialog', { name: 'الأبواب المغلقة' }));
    assert.ok(screen.getByText('٤ أبواب'));
    assert.ok(screen.getByText('الباب المغلق (السابق)'));
    assert.ok(screen.getByText('الباب المغلق الجديد'));
    assert.ok(screen.getByText('رحلة الحرير · الباب الوردي'));
    assert.ok(screen.getByText('الباب المغلق (الإصدار ٤.٠)'));

    fireEvent.click(screen.getByRole('button', { name: 'فتح الباب السابق' }));
    assert.equal(openedOrig, 1);
    assert.equal(closed, 1);

    fireEvent.click(screen.getByRole('button', { name: 'فتح الباب الجديد' }));
    assert.equal(openedSanc, 1);
    assert.equal(closed, 2);

    fireEvent.click(screen.getByRole('button', { name: 'فتح رحلة الحرير' }));
    assert.equal(openedRose, 1);
    assert.equal(closed, 3);

    fireEvent.click(screen.getByRole('button', { name: 'فتح الإصدار ٤.٠' }));
    assert.equal(openedV4, 1);
    assert.equal(closed, 4);
  } finally {
    cleanup();
  }
});
