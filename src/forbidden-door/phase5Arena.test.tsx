import '../test/setupDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Stage4Arena } from '../components/forbidden-door/Stage4Arena.tsx';
import { ForbiddenDoorOverlay } from '../components/magazine/protocol/ForbiddenDoorOverlay.tsx';
import type { ForbiddenDoorState } from './types.ts';
import {
  buildPersonalizedLiberationPlan,
  computeLiberationProgress,
  createInitialForbiddenDoorState,
  DEFAULT_NIGHT_BUILDER,
} from './funnelEngine.ts';

test('Stage 5 Arena renders 6 tabs: Drills (16), 14 Nights, Arsenal (36), 5-Stage Builder, Spinning Wheel, and Charter + Compass', () => {
  cleanup();
  window.localStorage.clear();

  const state: ForbiddenDoorState = {
    ...createInitialForbiddenDoorState(),
    knotSelections: { 'knot-shame': 'shame-c1' },
    selectedTensionLocks: ['lock-nerves-fear'],
  };
  const progress = computeLiberationProgress(state);
  const personalizedPlan = buildPersonalizedLiberationPlan(state);
  let completedDrill = '';
  let favDare = '';
  let pulseCount = 0;

  const view = render(
    React.createElement(Stage4Arena, {
      candlelightMode: true,
      progress,
      personalizedPlan,
      drillRehearsalChoices: {},
      completedDrillIds: [],
      drillNotes: {},
      completedNightNumbers: [],
      favoriteArsenalIds: [],
      favoriteDareIds: [],
      onToggleFavoriteDare: (id) => {
        favDare = id;
      },
      onAddPulseCheckIn: () => {
        pulseCount += 1;
      },
      nightBuilder: { ...DEFAULT_NIGHT_BUILDER },
      charterVowIds: [],
      charterCustomLine: '',
      charterSealed: false,
      onSelectDrillRehearsal: () => {},
      onToggleDrillCompleted: (id) => {
        completedDrill = id;
      },
      onUpdateDrillNote: () => {},
      onToggleNightCompleted: () => {},
      onToggleFavoriteArsenal: () => {},
      onUpdateNightBuilder: () => {},
      onToggleCharterVow: () => {},
      onUpdateCharterCustomLine: () => {},
      onToggleSealCharter: () => {},
      onBackToVoice: () => {},
    })
  );

  assert.ok(screen.getByText(/من الخيال واللسان إلى ليلةٍ حقيقيةٍ/));
  assert.ok(screen.getByText(/خريطتكِ الحيّة الآن/));
  assert.ok(screen.getByText('الخطوات (١٦)'));

  // Quick Pulse Check-In
  fireEvent.click(screen.getByText('حدّثي توصيتي الآن'));
  assert.equal(pulseCount, 1);

  fireEvent.click(screen.getAllByText('تثبيت الإنجاز')[0]);
  assert.equal(completedDrill, 'AD1');

  fireEvent.click(screen.getByText('برنامج ١٤ ليلة'));
  assert.ok(screen.getByText(/أربع عشرة ليلة من الألفة الفردية/));
  fireEvent.click(screen.getByText('الأسبوع الثاني (٨–١٤)'));
  assert.ok(screen.getByText(/الأسبوع ٢ · الليلة ٨/));

  fireEvent.click(screen.getByText('الترسانة (٣٦)'));
  assert.ok(screen.getByText(/أدوات الإغواء، الهمس الصريح، وقفل الصباح/));

  fireEvent.click(screen.getByText('مهندس الليلة'));
  assert.ok(screen.getByText(/فصّلي خطة ليلتكِ كاملةً/));
  fireEvent.click(screen.getByText('نسخ خطة الليلة كاملة'));
  assert.ok(screen.getByText('نُسخت الخطة ✓'));

  fireEvent.click(screen.getByText('عجلة التحدّي'));
  assert.ok(screen.getByLabelText('عجلة دوّارة تضم أربعة عشر تحدياً زوجياً'));
  fireEvent.click(screen.getByText('حفظ'));
  assert.equal(favDare, 'dare-1');
  fireEvent.click(screen.getByText('أقبل هذا التحدّي'));
  assert.ok(screen.getByText('قبلتُ التحدّي الليلة ✓'));

  fireEvent.click(screen.getByText('الميثاق والبوصلة'));
  assert.ok(screen.getByText(/بوصلة التحوّل الحقيقية/));
  assert.ok(screen.getByText(/ميثاق التحرر الزوجي: توقيعكِ/));
  fireEvent.click(screen.getByText('نسخ الميثاق كاملاً'));
  assert.ok(screen.getByText('نُسخ الميثاق ✓'));

  view.unmount();
});

test('ForbiddenDoorOverlay mounts directly without passcode or panic decoy walls', () => {
  cleanup();
  window.localStorage.clear();

  const view = render(
    React.createElement(ForbiddenDoorOverlay, {
      isOpen: true,
      onClose: () => {},
    })
  );

  assert.ok(screen.getByRole('heading', { name: 'الباب المغلق' }));
  assert.ok(screen.getByText('ابدئي السهرة الآن'));
  assert.equal(screen.queryByText(/مفكرة شاي المساء/), null);
  assert.equal(screen.queryByText(/كلمة مرور/), null);
  view.unmount();
});
