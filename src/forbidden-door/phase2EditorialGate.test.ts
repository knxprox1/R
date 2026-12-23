import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ANAL_DECONSTRUCT_CARDS } from './stage1Data.ts';
import { ANAL_FANTASY_SCENES, composeCustomAnalFantasy, CUSTOM_FANTASY_OPTIONS } from './stage2Data.ts';
import {
  ANAL_VOICE_PHRASES,
  ANAL_VOICE_ROLEPLAYS,
  generateAnalIgnitionMessage,
  VOICE_SITUATIONS,
} from './stage3Data.ts';
import { ANAL_DRILLS, ANAL_WINGS } from './stage4Data.ts';
import {
  ANAL_ARSENAL,
  ANAL_ARSENAL_CATEGORIES,
  ANAL_NIGHT_DARES,
  FOURTEEN_NIGHTS_ANAL_PROGRAM,
  generateAnalNightBlueprint,
} from './liberationEngineData.ts';
import {
  BODY_MYTH_VS_REALITY,
  BODY_PLEASURE_PILLARS,
  LIBERATION_CHARTER_VOWS,
  REAR_PLEASURE_ZONES,
  RELAXATION_PREP_STEPS,
  TENSION_LOCK_MAP,
} from './bodyPleasureData.ts';

const BANNED_SAFETY_AND_MEDICAL_BLOAT = [
  'بواسير',
  'شرخ',
  'حقنة شرجية',
  'حقن شرجية',
  'الواقي المطاطي',
  'كريم تخدير',
  'كريمات التخدير',
  'طبقة واحدة رقيقة',
  'التجمد الظهري',
  'تجمّد ظهري',
  'مفكرة شاي المساء',
  'دقيقة هدوء',
  'لا يعني موافقةً على أي ممارسة فعلية',
  'حواجز الأمان مفعّلة',
  'قواعد السلامة الصارمة',
];

const ENGLISH_TOKEN_RE = /[A-Za-z]{2,}/;

function collectAllArabicContent(): string[] {
  const out: string[] = [];
  for (const c of ANAL_DECONSTRUCT_CARDS) {
    out.push(
      c.title,
      c.kicker,
      c.oldScript,
      c.hiddenFeeling,
      c.psychologicalTrap,
      c.liberationTruth,
      c.restrainedVsLiberated.restrained,
      c.restrainedVsLiberated.liberated,
      c.boldShift,
      c.microActionNow,
      c.ownershipLine
    );
    for (const o of c.shiftChoices) out.push(o.label, o.unlockInsight, o.signalTag);
  }
  for (const s of ANAL_FANTASY_SCENES) {
    out.push(
      s.title,
      s.moodLabel,
      s.hook,
      s.layers.gaze,
      s.layers.scene,
      s.layers.command,
      s.rawLayers.gaze,
      s.rawLayers.scene,
      s.rawLayers.command,
      s.branchPrompt,
      s.hotWhisper
    );
    for (const b of s.branches) out.push(b.label, b.continuation, b.whisper);
  }
  out.push(
    composeCustomAnalFantasy({
      setting: CUSTOM_FANTASY_OPTIONS.settings[0],
      mood: CUSTOM_FANTASY_OPTIONS.moods[0],
      role: CUSTOM_FANTASY_OPTIONS.roles[0],
      spark: CUSTOM_FANTASY_OPTIONS.sparks[0],
    })
  );
  for (const sit of VOICE_SITUATIONS) out.push(sit.title, sit.subtitle);
  for (const p of ANAL_VOICE_PHRASES) {
    out.push(p.situationLabel, p.moment, p.phrase, p.whyItWorks);
  }
  for (const rp of ANAL_VOICE_ROLEPLAYS) {
    out.push(rp.momentLabel, rp.husbandPrompt, rp.timidTrap);
    for (const br of rp.boldResponses) out.push(br.tone, br.line, br.impact);
  }
  out.push(
    generateAnalIgnitionMessage({ timing: 'workday', heat: 'wild', focus: 'confession' })
  );
  for (const w of ANAL_WINGS) out.push(w.title, w.subtitle);
  for (const d of ANAL_DRILLS) {
    out.push(
      d.title,
      d.heatTag,
      d.transformationShift,
      d.whyItTransforms,
      d.antiRetreatTip,
      d.rehearsalPrompt,
      d.tonightAction,
      d.coupleMove,
      d.accompanyingWhisper
    );
    for (const o of d.rehearsalOptions) out.push(o.label, o.coachingLine);
  }
  for (const n of FOURTEEN_NIGHTS_ANAL_PROGRAM) {
    out.push(n.phaseTitle, n.title, n.brokenChain, n.daytimeSpark, n.burningWhisper, ...n.bedroomMoves);
  }
  for (const cat of ANAL_ARSENAL_CATEGORIES) out.push(cat.title, cat.subtitle);
  for (const item of ANAL_ARSENAL) out.push(item.title, item.content, item.executionTip);
  for (const dare of ANAL_NIGHT_DARES) out.push(dare.title, dare.challenge, dare.whisper);
  for (const p of BODY_PLEASURE_PILLARS) {
    out.push(
      p.kicker,
      p.title,
      p.hookQuote,
      ...p.extendedEssay,
      p.whyTensionLocks,
      p.howRelaxationOpens,
      p.pleasureBridge,
      p.tonightApplication
    );
  }
  for (const z of REAR_PLEASURE_ZONES) {
    out.push(z.label, z.subtitle, z.nerveSecret, z.howToTouch, z.prepTip, z.copyWhisper);
  }
  for (const m of BODY_MYTH_VS_REALITY) {
    out.push(m.mythTitle, m.oldMyth, m.motivatingReality, m.deepTakeaway);
  }
  for (const lk of TENSION_LOCK_MAP) {
    out.push(lk.label, lk.whereItShows, lk.bodyMechanism, lk.openingKey, lk.instantShiftLine);
  }
  for (const ps of RELAXATION_PREP_STEPS) {
    out.push(ps.phaseLabel, ps.title, ps.detailedGuide, ps.sensationShift);
  }
  for (const v of LIBERATION_CHARTER_VOWS) out.push(v.title, v.statement);
  const bp = generateAnalNightBlueprint(
    {
      heat: 'wild-unleashed',
      role: 'bold-initiator',
      focus: 'full-anal-exploration',
    },
    'tonight-couple'
  );
  out.push(
    bp.headline,
    bp.subtitle,
    bp.ignitionContext,
    bp.daytimeHook,
    bp.stagePrep,
    bp.openingRitual,
    bp.powerWhisper,
    bp.morningAnchor,
    ...bp.escalationSteps
  );
  return out;
}

test('Editorial Gate: zero medical/safety/panic bloat and zero English tokens across all v6 data', () => {
  const texts = collectAllArabicContent();
  assert.ok(texts.length > 750);

  for (const text of texts) {
    assert.equal(
      ENGLISH_TOKEN_RE.test(text),
      false,
      `Found English token in Arabic copy: ${text}`
    );
    for (const banned of BANNED_SAFETY_AND_MEDICAL_BLOAT) {
      assert.equal(
        text.includes(banned),
        false,
        `Found banned medical/safety bloat "${banned}" in: ${text}`
      );
    }
  }
});

test('UI & Funnel Editorial Gate: zero medical/safety bloat and zero English tokens inside Arabic UI strings', () => {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const filesToScan = [
    path.join(here, 'funnelEngine.ts'),
    ...fs
      .readdirSync(path.join(here, '../components/forbidden-door'))
      .filter((f) => f.endsWith('.tsx'))
      .map((f) => path.join(here, '../components/forbidden-door', f)),
  ];

  const stringLiteralRe = /'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"|`([^`\\]*(?:\\.[^`\\]*)*)`/g;
  const arabicRe = /[\u0600-\u06FF]/;

  for (const filePath of filesToScan) {
    const src = fs.readFileSync(filePath, 'utf8');
    const bodyOnly = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    let match: RegExpExecArray | null;
    while ((match = stringLiteralRe.exec(bodyOnly)) !== null) {
      const raw = (match[1] ?? match[2] ?? match[3] ?? '').replace(/\$\{[^}]+\}/g, ' ');
      if (!arabicRe.test(raw)) continue;
      if (raw.includes('sm:') || raw.includes('px-') || raw.includes('rounded-')) continue;
      assert.equal(
        ENGLISH_TOKEN_RE.test(raw),
        false,
        `Found English token in Arabic UI string (${path.basename(filePath)}): ${raw}`
      );
      for (const banned of BANNED_SAFETY_AND_MEDICAL_BLOAT) {
        assert.equal(
          raw.includes(banned),
          false,
          `Found banned bloat "${banned}" in ${path.basename(filePath)}: ${raw}`
        );
      }
    }
  }
});

test('Governing Compass Content Focus: complete v6 counts and marital rear-intimacy focus', () => {
  assert.equal(ANAL_DECONSTRUCT_CARDS.length, 12);
  assert.equal(BODY_PLEASURE_PILLARS.length, 6);
  assert.equal(REAR_PLEASURE_ZONES.length, 5);
  assert.equal(BODY_MYTH_VS_REALITY.length, 4);
  assert.equal(TENSION_LOCK_MAP.length, 3);
  assert.equal(RELAXATION_PREP_STEPS.length, 8);
  assert.equal(LIBERATION_CHARTER_VOWS.length, 10);
  assert.equal(ANAL_FANTASY_SCENES.length, 10);
  assert.equal(VOICE_SITUATIONS.length, 6);
  assert.equal(ANAL_VOICE_PHRASES.length, 36);
  assert.equal(ANAL_VOICE_ROLEPLAYS.length, 8);
  assert.equal(ANAL_DRILLS.length, 16);
  assert.equal(FOURTEEN_NIGHTS_ANAL_PROGRAM.length, 14);
  assert.equal(ANAL_ARSENAL_CATEGORIES.length, 6);
  assert.equal(ANAL_ARSENAL.length, 36);
  assert.equal(ANAL_NIGHT_DARES.length, 14);

  for (const wing of ANAL_WINGS) {
    assert.equal(ANAL_DRILLS.filter((d) => d.wingId === wing.id).length, 4);
  }
  for (const cat of ANAL_ARSENAL_CATEGORIES) {
    assert.equal(ANAL_ARSENAL.filter((i) => i.category === cat.id).length, 6);
  }
  for (const sit of VOICE_SITUATIONS) {
    assert.equal(ANAL_VOICE_PHRASES.filter((p) => p.situationId === sit.id).length, 6);
  }

  const analKeywordRe = /خلفي|مؤخّر|مؤخر|طيز|ردف|حافة|الحافة|عجان|وراء|من ورا/;
  const analMatches = collectAllArabicContent().filter((t) => analKeywordRe.test(t));
  assert.ok(analMatches.length >= 160, `Expected high rear-intimacy focus, got ${analMatches.length}`);
});

test('Editorial Gate: zero high-overlap duplicate whispers across all v6 decks', () => {
  const normalizeWords = (s: string) =>
    new Set(
      s
        .replace(/[^\u0600-\u06FF\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3)
    );

  const entries: { id: string; text: string }[] = [
    ...ANAL_VOICE_PHRASES.map((p) => ({ id: `voice:${p.id}`, text: p.phrase })),
    ...ANAL_ARSENAL.map((a) => ({ id: `arsenal:${a.id}`, text: a.content })),
    ...ANAL_DRILLS.map((d) => ({ id: `drill:${d.id}`, text: d.accompanyingWhisper })),
    ...FOURTEEN_NIGHTS_ANAL_PROGRAM.map((n) => ({ id: `night:${n.nightNumber}`, text: n.burningWhisper })),
    ...ANAL_FANTASY_SCENES.map((s) => ({ id: `fantasy:${s.id}`, text: s.hotWhisper })),
    ...ANAL_FANTASY_SCENES.flatMap((s) =>
      s.branches.map((b) => ({ id: `branch:${s.id}:${b.id}`, text: b.whisper }))
    ),
    ...ANAL_NIGHT_DARES.map((d) => ({ id: `dare:${d.id}`, text: d.whisper })),
  ];

  for (let i = 0; i < entries.length; i += 1) {
    for (let j = i + 1; j < entries.length; j += 1) {
      const a = normalizeWords(entries[i].text);
      const b = normalizeWords(entries[j].text);
      if (a.size === 0 || b.size === 0) continue;
      const intersection = [...a].filter((w) => b.has(w)).length;
      const union = new Set([...a, ...b]).size;
      const jaccard = intersection / union;
      assert.ok(
        jaccard < 0.45,
        `High verbal overlap (${jaccard.toFixed(2)}) between ${entries[i].id} and ${entries[j].id}`
      );
    }
  }
});

test('Editorial Gate: solo blueprint stays 100% self-contained and custom fantasy preserves first-person voice', () => {
  const soloBp = generateAnalNightBlueprint(
    { heat: 'unapologetic-bold', role: 'bold-initiator', focus: 'verbal-confession' },
    'solo'
  );
  const soloAll = [
    soloBp.headline,
    soloBp.subtitle,
    soloBp.ignitionContext,
    soloBp.daytimeHook,
    soloBp.stagePrep,
    soloBp.openingRitual,
    soloBp.powerWhisper,
    soloBp.morningAnchor,
    ...soloBp.escalationSteps,
  ].join(' ');
  assert.equal(/زوجك|معصم زوجك|جهّز مزاجك/.test(soloAll), false, `Found husband phrasing in solo plan: ${soloAll}`);

  const custom = composeCustomAnalFantasy({
    setting: CUSTOM_FANTASY_OPTIONS.settings[0],
    mood: CUSTOM_FANTASY_OPTIONS.moods[0],
    role: CUSTOM_FANTASY_OPTIONS.roles[0],
    spark: CUSTOM_FANTASY_OPTIONS.sparks[0],
  });
  assert.match(custom, /يخصّني أنا/);
  assert.equal(custom.includes('يخصّكِ أنتِ'), false);
});
