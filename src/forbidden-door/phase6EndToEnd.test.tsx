import '../test/setupDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ForbiddenDoorV4Shell } from '../components/forbidden-door/ForbiddenDoorV4Shell.tsx';
import { loadForbiddenDoorState } from './vault.ts';

test('End-to-End v6: Welcome (Ignition Gate + Mood Pulse) -> Deconstruct -> Body -> Fantasy (Branches) -> Voice -> Arena (Wheel + Charter)', () => {
  cleanup();
  window.localStorage.clear();

  const view = render(
    React.createElement(ForbiddenDoorV4Shell, {
      onClose: () => {},
    })
  );

  // Ignition Gate & Sensory Mood Pulse on Welcome
  fireEvent.click(screen.getByText('تعميق وتنويع'));
  fireEvent.click(screen.getByText('اشتعال'));
  assert.equal(
    screen.getByRole('dialog', { name: 'الباب المغلق' }).getAttribute('data-fd-mood'),
    'ignition'
  );

  // Welcome -> Full Classic Library (Deconstruct)
  fireEvent.click(screen.getByText('المكتبة الكاملة'));
  assert.ok(screen.getByText(/اسحبي القناع/));
  fireEvent.click(screen.getByText('ثبّتي هذه الرؤية'));

  // -> Body Pleasure
  fireEvent.click(screen.getByText('التالي: الجسد واللذة'));
  assert.ok(screen.getByText(/لماذا جسدكِ مهيّأٌ للمتعة الخلفية/));
  fireEvent.click(screen.getByText('استوعبتُ هذا السرّ الآن'));
  fireEvent.click(screen.getByText('خريطة النقاط (٥)'));
  fireEvent.click(screen.getByText('اكتشفتُ هذه النقطة الآن'));

  // -> Fantasy Theater + Branch Choice
  fireEvent.click(screen.getByText('التالي: مسرح الخيال'));
  assert.ok(screen.getByText(/أيقظي خيالكِ الخلفي/));
  fireEvent.click(screen.getByText('أشعلني المشهد'));
  fireEvent.click(screen.getByText('أمسك معصمه وأوجّه إصبعه للحافة المزلّقة'));

  // -> Voice Lab (6 Situations)
  fireEvent.click(screen.getByText('التالي: اللغة والصوت'));
  assert.ok(screen.getByText(/جرأةٌ واحدةٌ واضحة/));
  fireEvent.click(screen.getByText(/لو عينك على مؤخرتي طول اليوم، فالليلة هي تحت يدك/));

  // -> Arena + Wheel + Charter
  fireEvent.click(screen.getByText('التالي: الدليل والميثاق'));
  assert.ok(screen.getByText(/من الخيال واللسان إلى ليلةٍ حقيقيةٍ/));
  fireEvent.click(screen.getByText('عجلة التحدّي'));
  assert.ok(screen.getByLabelText('عجلة دوّارة تضم أربعة عشر تحدياً زوجياً'));
  fireEvent.click(screen.getByText('الميثاق والبوصلة'));
  fireEvent.click(screen.getByText('أختم ميثاق تحرّري الآن'));

  const saved = loadForbiddenDoorState();
  assert.equal(saved.schemaVersion, 6);
  assert.equal(saved.ignitionMode, 'deepen');
  assert.equal(saved.moodPulse, 'ignition');
  assert.equal(saved.activeStage, 'arena');
  assert.equal(saved.deconstructIndex, 1);
  assert.equal(saved.pleasureSubTab, 'zones');
  assert.equal(saved.pleasurePillarIndex, 1);
  assert.equal(saved.pleasureZoneIndex, 1);
  assert.equal(saved.fantasyBranchChoices['scene-candle-tease'], 'b1-lead');
  assert.equal(saved.arenaSubTab, 'charter');
  assert.ok(saved.flippedKnotIds.includes('knot-shame'));
  assert.ok(saved.readPillarIds.includes('pillar-nerves-map'));
  assert.ok(saved.exploredHotspotIds.includes('zone-sacral'));
  assert.ok(saved.favoriteFantasyIds.includes('scene-candle-tease'));
  assert.equal(saved.voiceRoleplayChoices['rp-1'], 'rp1-a');
  assert.equal(saved.charterSealed, true);

  // Two-tap reset confirmation from welcome screen
  fireEvent.click(screen.getByText('الباب المغلق'));
  fireEvent.click(screen.getByText('تصفير التقدم والبدء من جديد'));
  assert.ok(screen.getByText('تأكيد تصفير كل التقدم'));
  fireEvent.click(screen.getByText('تأكيد تصفير كل التقدم'));
  assert.equal(loadForbiddenDoorState().flippedKnotIds.length, 0);

  view.unmount();
});

test('ForbiddenDoorV4Shell closes on Escape key when onClose is provided', () => {
  cleanup();
  window.localStorage.clear();
  let closed = false;

  const view = render(
    React.createElement(ForbiddenDoorV4Shell, {
      onClose: () => {
        closed = true;
      },
    })
  );

  fireEvent.keyDown(window, { key: 'Escape' });
  assert.equal(closed, true);
  view.unmount();
});
