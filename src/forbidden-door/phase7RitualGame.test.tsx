import '../test/setupDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ForbiddenDoorV4Shell } from '../components/forbidden-door/ForbiddenDoorV4Shell.tsx';
import { loadForbiddenDoorState } from './vault.ts';

test('Five Doors Cinematic Ritual Game: Map -> Silk Curtain -> 5 Keys -> Sealed Night Folio', () => {
  cleanup();
  window.localStorage.clear();

  const view = render(
    React.createElement(ForbiddenDoorV4Shell, {
      onClose: () => {},
    })
  );

  // Lands directly on the Five Doors Sanctuary Map
  assert.ok(screen.getByLabelText('لعبة الأبواب الخمسة'));
  assert.ok(screen.getByText(/حرارة الليلة · ٠ \/ ٥ مفاتيح/));

  // Door 1: Masks (Silk Curtain -> Choice -> Key 1 lit)
  fireEvent.click(screen.getByText('ابدئي السهرة الآن'));
  assert.ok(screen.getByText('اكشفي الستارة الحريرية'));
  fireEvent.click(screen.getByText('اكشفي الستارة الحريرية'));
  fireEvent.click(screen.getByText(/أستحي من انكشاف مؤخرتي أمام نفسي في المرآة/));
  assert.ok(screen.getByText('مُضاء'));

  // Door 2: Body (Silk Curtain -> Mark hotspot -> Key 2 lit)
  fireEvent.click(screen.getByText('التالي: باب الجسد'));
  fireEvent.click(screen.getByText('اكشفي الستارة الحريرية'));
  fireEvent.click(screen.getByText('شعرتُ بالدفء — أشعلي المفتاح'));
  assert.ok(screen.getByText('أُضيء هذا الموضع ✓'));

  // Door 3: Fantasy (Silk Curtain -> Branch choice -> Key 3 lit)
  fireEvent.click(screen.getByText('التالي: باب الخيال'));
  fireEvent.click(screen.getByText('اكشفي الستارة الحريرية'));
  fireEvent.click(screen.getByText('أمسك معصمه وأوجّه إصبعه للحافة المزلّقة'));

  // Door 4: Whisper (Silk Curtain -> Pick whisper -> Key 4 lit)
  fireEvent.click(screen.getByText('التالي: باب الهمس'));
  fireEvent.click(screen.getByText('اكشفي الستارة الحريرية'));
  fireEvent.click(screen.getByText('أختارها همسة ليلتي'));
  assert.ok(screen.getByText('همسة ليلتكِ المحفوظة ✓'));

  // Door 5: Dare Wheel (Accept dare -> Key 5 lit)
  fireEvent.click(screen.getByText('التالي: باب الرهان'));
  assert.ok(screen.getByLabelText('عجلة الرهانات الحسية'));
  fireEvent.click(screen.getByText('أقبل هذا الرهان'));
  assert.ok(screen.getByText('قبلتُ هذا الرهان الليلة ✓'));

  // Sealed Night Folio assembled from all 5 doors + wax seal
  fireEvent.click(screen.getByText('ورقة الليلة المختومة'));
  assert.ok(screen.getByLabelText('ورقة الليلة المختومة'));
  assert.ok(screen.getByText(/٥ \/ ٥ مفاتيح مضاءة/));
  fireEvent.click(screen.getByText('اختمي'));
  assert.ok(screen.getByText('مختومة'));

  const saved = loadForbiddenDoorState();
  assert.ok(saved.flippedKnotIds.includes('knot-shame'));
  assert.ok(saved.exploredHotspotIds.includes('zone-sacral'));
  assert.equal(saved.fantasyBranchChoices['scene-candle-tease'], 'b1-lead');
  assert.ok(saved.practicedPhraseIds.includes('vp-1'));
  assert.ok(saved.acceptedDareIds.includes('dare-1'));
  assert.equal(saved.charterSealed, true);

  view.unmount();
});
