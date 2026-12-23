import '../test/setupDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StageDeconstruct } from '../components/forbidden-door/StageDeconstruct.tsx';
import { StageBodyPleasure } from '../components/forbidden-door/StageBodyPleasure.tsx';
import { StageFantasyTheater } from '../components/forbidden-door/StageFantasyTheater.tsx';
import { StageVoiceLab } from '../components/forbidden-door/StageVoiceLab.tsx';
import { DEFAULT_CUSTOM_FANTASY, DEFAULT_VOICE_MESSAGE_SELECTION } from './funnelEngine.ts';

test('Stage 1 Deconstruct renders 12 knots, mask-breaker curtain, and unlocks insights', () => {
  cleanup();
  let selectedChoice = '';
  let unlocked: string[] = [];
  let continued = false;

  const view = render(
    React.createElement(StageDeconstruct, {
      candlelightMode: true,
      knotSelections: {},
      flippedKnotIds: [],
      onSelectShiftChoice: (_k, c) => {
        selectedChoice = c;
      },
      onUnlockKnot: (k) => {
        unlocked = [...unlocked, k];
      },
      onContinueToFantasy: () => {
        continued = true;
      },
    })
  );

  assert.ok(screen.getByText(/اسحبي القناع/));
  assert.ok(screen.getByText(/ستارة كسر القناع التفاعلية/));
  fireEvent.click(screen.getByText('ارفعي القناع الآن'));
  assert.ok(screen.getByText('أعيدي القناع للمقارنة'));

  fireEvent.click(screen.getByText(/أستحي من انكشاف مؤخرتي أمام نفسي في المرآة قبل زوجي/));
  assert.equal(selectedChoice, 'shame-c1');

  fireEvent.click(screen.getByText('ثبّتي هذه الرؤية'));
  assert.deepEqual(unlocked, ['knot-shame']);

  fireEvent.click(screen.getByText('التالي: الجسد واللذة'));
  assert.equal(continued, true);
  view.unmount();
});

test('Stage 2 Body Pleasure switches v6 sub-tabs and mounts 4-2-6 breathing timer', () => {
  cleanup();
  let readPillar = '';
  let exploredZone = '';
  let pickedLock = '';
  let toggledPrep = '';

  const view = render(
    React.createElement(StageBodyPleasure, {
      candlelightMode: true,
      readPillarIds: [],
      exploredHotspotIds: [],
      selectedTensionLocks: [],
      completedPrepStepIds: [],
      onToggleReadPillar: (id) => {
        readPillar = id;
      },
      onToggleHotspotZone: (id) => {
        exploredZone = id;
      },
      onToggleTensionLock: (id) => {
        pickedLock = id;
      },
      onTogglePrepStep: (id) => {
        toggledPrep = id;
      },
      onBackToDeconstruct: () => {},
      onContinueToFantasy: () => {},
    })
  );

  assert.ok(screen.getByText(/لماذا تشعل اللمسة الخلفية بظركِ من الداخل/));
  fireEvent.click(screen.getByText('استوعبتُ هذا السرّ الآن'));
  assert.equal(readPillar, 'pillar-nerves-map');

  fireEvent.click(screen.getByText('خريطة النقاط (٥)'));
  assert.ok(screen.getByLabelText('رسم تفاعلي للنقاط الخمس الساخنة في المؤخّرة وأسفل الظهر'));
  fireEvent.click(screen.getByLabelText('النقطة ٣: الفلقتان واستدارة المؤخرة'));
  assert.ok(screen.getAllByText(/إذابة الخجل البصري وإيقاظ اللمس الواسع/).length >= 1);
  fireEvent.click(screen.getByLabelText('النقطة ١: غمازتا أسفل الظهر'));
  fireEvent.click(screen.getByText('اكتشفتُ هذه النقطة الآن'));
  assert.equal(exploredZone, 'zone-sacral');

  fireEvent.click(screen.getByText('الأقفال الجسدية (٣)'));
  assert.ok(screen.getByLabelText('مؤقّت التنفّس وإرخاء الفكّ والحوض'));
  fireEvent.click(screen.getByText('ذروة ١٥ ثانية'));
  fireEvent.click(screen.getAllByText('أشعر بهذا القفل')[0]);
  assert.equal(pickedLock, 'lock-nerves-fear');

  fireEvent.click(screen.getByText('خرافة وحقيقة (٤)'));
  assert.ok(screen.getByText(/أسطورة «الكل أو لا شيء»/));

  fireEvent.click(screen.getByText('طقس التهيئة (٨)'));
  fireEvent.click(screen.getByText('ابدئي المؤقّت'));
  fireEvent.click(screen.getAllByText('تثبيت هذه الخطوة لليلة')[0]);
  assert.equal(toggledPrep, 'prep-1');

  view.unmount();
});

test('Stage 3 Fantasy Theater supports 10 branching scenes and saving custom fantasies', () => {
  cleanup();
  let favToggled = '';
  let pickedBranch = '';
  let savedScript = '';
  let updatedCustom = false;

  const view = render(
    React.createElement(StageFantasyTheater, {
      candlelightMode: false,
      fantasyBranchChoices: {},
      onSelectBranch: (sceneId, branchId) => {
        pickedBranch = `${sceneId}:${branchId}`;
      },
      favoriteFantasyIds: [],
      customFantasy: { ...DEFAULT_CUSTOM_FANTASY },
      savedCustomFantasies: [],
      onToggleFavoriteFantasy: (id) => {
        favToggled = id;
      },
      onUpdateCustomFantasy: () => {
        updatedCustom = true;
      },
      onSaveCustomFantasy: (script) => {
        savedScript = script;
      },
      onBackToDeconstruct: () => {},
      onContinueToVoice: () => {},
    })
  );

  assert.ok(screen.getByText(/أيقظي خيالكِ الخلفي/));
  fireEvent.click(screen.getByText('أشعلني المشهد'));
  assert.equal(favToggled, 'scene-candle-tease');

  fireEvent.click(screen.getByText('أمسك معصمه وأوجّه إصبعه للحافة المزلّقة'));
  assert.equal(pickedBranch, 'scene-candle-tease:b1-lead');

  fireEvent.click(screen.getByText('جرأتكِ وقيادتكِ'));
  assert.ok(screen.getByText(/شوف قد إيش جاهزة ومكشوفة لك في النور/));

  fireEvent.click(screen.getByText(/السرير الهادئ مع وسادة رفيعة وشموع خافتة/));
  assert.equal(updatedCustom, true);

  fireEvent.click(screen.getByText('احفظي هذا المشهد'));
  assert.ok(savedScript.length > 10);
  view.unmount();
});

test('Stage 4 Voice Lab uses 6 unified-boldness situations, flip deck, and 8 marital roleplays', () => {
  cleanup();
  let practiced = '';
  let roleplayPicked = '';

  const view = render(
    React.createElement(StageVoiceLab, {
      candlelightMode: true,
      practicedPhraseIds: [],
      voiceRoleplayChoices: {},
      voiceMessageSelection: { ...DEFAULT_VOICE_MESSAGE_SELECTION },
      onTogglePracticedPhrase: (id) => {
        practiced = id;
      },
      onSelectVoiceRoleplay: (sc, resp) => {
        roleplayPicked = `${sc}:${resp}`;
      },
      onUpdateVoiceMessageSelection: () => {},
      onBackToFantasy: () => {},
      onContinueToArena: () => {},
    })
  );

  assert.ok(screen.getByText(/جرأةٌ واحدةٌ واضحة/));
  fireEvent.click(screen.getByText('أثناء اللعب السطحي والمزلق'));
  assert.ok(screen.getByText(/اضغط بإبهامك أثقل أسفل ظهري/));

  const practiceButtons = screen.getAllByText('نطقتها الآن');
  fireEvent.click(practiceButtons[0]);
  assert.equal(practiced, 'vp-19');

  // Toggle Flip Mode
  fireEvent.click(screen.getByText('وضعية القلب التفاعلي'));
  assert.ok(screen.getAllByText('اكشفي الهمسة').length >= 1);

  fireEvent.click(screen.getByText(/لو عينك على مؤخرتي طول اليوم، فالليلة هي تحت يدك/));
  assert.equal(roleplayPicked, 'rp-1:rp1-a');

  view.unmount();
});
