import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DE, translate } from '../js/i18n.js';
import { solve, ROLES, skaters, keepOnIce } from '../js/formations.js';
import { suggest } from '../js/plays.js';
import { advise } from '../js/advice.js';

const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('every advice and play text has a German version', () => {
  const missing = new Set(), need = s => { if (!DE[s]) missing.add(s); };
  for (const level of ['beer', 'advanced']) for (const out of [{}, { us: 'LW' }, { us: 'RW' }, { them: 'RW' }]) for (const team of ['us', 'them']) for (const carrier of [null, ...ROLES])
    for (let x = -29; x <= 29; x += 3) for (let y = -14; y <= 14; y += 3.5) {
      const s = { level, out, team, carrier, puck: keepOnIce({ x, y }) }, scene = solve(s);
      for (const r of skaters(scene.us)) { const a = advise(s, scene, r); need(a.title); need(a.text); }
      for (const p of suggest(s, scene)) { need(p.title); need(p.tag); need(p.why); }
    }
  assert.deepEqual([...missing], []);
});

test('every text in the source files has a German version', () => {
  // Sentences and labels in quotes: they start with a capital and contain a space.
  for (const f of ['js/advice.js', 'js/plays.js', 'js/app.js']) for (const [, , s] of read(f).replace(/\/\/ .*|\/\*[^]*?\*\//g, '').matchAll(/(['"])([A-Z](?:\\.|(?!\1)[^\\\n])* (?:\\.|(?!\1)[^\\\n])*)\1/g))
    assert.ok(/[<$]|^M\d/.test(s) || DE[s.replace(/\\'/g, "'")], `${f}: ${s}`);
  const html = read('index.html');
  for (const [, s] of html.matchAll(/data-t[^>]*>([^<]+)</g)) assert.ok(DE[s], s);
  for (const [, s] of html.matchAll(/aria-label="([^"]+)"/g)) assert.ok(DE[s] || ['English', 'Deutsch'].includes(s), s);
});

test('German keeps the placeholders and the English position names', () => {
  for (const [en, de] of Object.entries(DE)) assert.deepEqual((de.match(/\{\w+\}/g) || []).sort(), (en.match(/\{\w+\}/g) || []).sort(), en);
  assert.equal(translate('de', 'Pass to {r}', { r: 'LW' }), 'Pass auf LW');
  assert.equal(translate('en', 'Pass to {r}', { r: 'LW' }), 'Pass to LW');
});
