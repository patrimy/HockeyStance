import test from 'node:test';
import assert from 'node:assert/strict';
import { solve, ROLES, skaters, dist, keepOnIce, BLUE_X, GOAL_X } from '../js/formations.js';
import { suggest, after } from '../js/plays.js';
import { advise } from '../js/advice.js';

function* situations() {
  for (const level of ['beer', 'advanced']) for (const out of [{}, { us: 'LW' }, { us: 'RW' }, { them: 'RW' }]) for (const team of ['us', 'them']) for (const carrier of [null, ...ROLES])
    for (let x = -29; x <= 29; x += 2) for (let y = -14; y <= 14; y += 2)
      yield { level, team, out, carrier, puck: keepOnIce({ x, y }) };
}
const label = s => `${s.level} ${JSON.stringify(s.out)} ${s.team} ${s.carrier} ${s.puck.x.toFixed(1)},${s.puck.y.toFixed(1)}`;

test('everyone is on the ice, apart from each other and onside', () => {
  for (const s of situations()) {
    const scene = solve(s), dir = s.team === 'us' ? 1 : -1;
    const all = ['us', 'them'].flatMap(t => skaters(scene[t]).map(r => scene[t][r]));
    all.forEach((p, i) => {
      assert.ok(Number.isFinite(p.x) && dist(p, keepOnIce(p, 0.9)) < 0.05, `off ice ${label(s)}`);
      all.slice(i + 1).forEach(q => assert.ok(dist(p, q) > 1.7, `overlap ${dist(p, q)} ${label(s)}`));
    });
    if (s.puck.x * dir < BLUE_X) for (const r of skaters(scene[s.team]))
      assert.ok(scene[s.team][r].x * dir <= BLUE_X, `offside ${r} ${label(s)}`);
  }
});

test('the chosen carrier is at the puck and a defender is close in their own end', () => {
  for (const s of situations()) {
    const scene = solve(s), foe = scene[s.team === 'us' ? 'them' : 'us'];
    if (s.carrier && s.carrier !== s.out[s.team]) assert.equal(scene.carrier, s.carrier);
    assert.ok(dist(scene[s.team][scene.carrier], s.puck) < 3, label(s));
    // The 1-2-2 waits in front of the net while the puck is behind it.
    const behind = s.level === 'beer' && Math.abs(s.puck.x) > GOAL_X && Math.abs(s.puck.y) < 4;
    assert.ok(Math.min(...skaters(foe).map(r => dist(foe[r], s.puck))) < (Object.keys(s.out).length ? 10.5 : behind ? 6.7 : 5.5), `no pressure ${label(s)}`);
  }
});

test('left and right mirror each other', () => {
  const a = solve({ team: 'them', carrier: null, puck: { x: -27, y: -11 } });
  const b = solve({ team: 'them', carrier: null, puck: { x: -27, y: 11 } });
  assert.ok(dist(a.us.LD, { x: b.us.RD.x, y: -b.us.RD.y }) < 0.01);
});

test('both teams play the same system', () => {
  const a = solve({ team: 'us', carrier: null, puck: { x: 20, y: -11 } });
  const b = solve({ team: 'them', carrier: null, puck: { x: -20, y: 11 } });
  for (const r of ROLES) assert.ok(dist(a.us[r], { x: -b.them[r].x, y: -b.them[r].y }) < 0.01);
});

test('basic coverage: near defender on the puck, far defender at the net, winger at the point', () => {
  const { us } = solve({ team: 'them', carrier: null, puck: { x: -27.5, y: -10 } });
  assert.ok(dist(us.LD, { x: -27.5, y: -10 }) < 4);
  assert.ok(dist(us.RD, { x: -24, y: 0 }) < 3.5);
  assert.ok(us.LW.x > -15 && us.LW.y < -4);
  assert.ok(Math.abs(us.RW.y) < 5);
});

test('there is always advice, and plays including somewhere to skate', () => {
  for (const s of situations()) {
    const scene = solve(s), plays = suggest(s, scene);
    assert.ok(plays.length >= 1 && plays.length <= 4, label(s));
    assert.ok(plays.some(p => p.kind === 'skate'), label(s));
    for (const r of skaters(scene.us)) assert.ok(advise(s, scene, r).text, label(s));
    for (const p of plays) { const n = after(s, p); if (n) solve(n); }
  }
});

test('short-handed teams have four skaters, and the advanced power play sets up a 1-3-1', () => {
  const s = { level: 'advanced', team: 'us', out: { them: 'RW' }, carrier: null, puck: { x: 20, y: -11 } }, { us, them } = solve(s);
  assert.equal(skaters(us).length, 5);
  assert.deepEqual(skaters(them), ['C', 'LW', 'LD', 'RD']);
  assert.ok(us.RD.x > 15 && us.RD.y > 6);
  const kill = { team: 'us', out: { us: 'RW' }, carrier: null, puck: { x: -24, y: -11 } };
  assert.ok(suggest(kill, solve(kill)).some(p => p.title.startsWith('Clear')));
});

test('no first choice is a pass across your own net front', () => {
  for (const s of situations()) {
    if (s.team !== 'us' || s.puck.x > -20 || s.puck.x < -25 || Math.abs(s.puck.y) < 6) continue;
    const p = suggest(s, solve(s))[0];
    // Behind the net is fine, that is the 'over' breakout.
    if (p.path.length && p.path.every(q => q.x < -GOAL_X)) continue;
    assert.ok(!(p.kind === 'pass' && p.end.x < -18 && p.end.y * s.puck.y < 0), label(s));
  }
});

test('one forward stays high when the puck is in the corner or on the half wall', () => {
  for (const s of situations()) {
    if (s.team !== 'us' || s.puck.x < 19 || Math.abs(s.puck.y) < 7 || Object.keys(s.out).length) continue;
    const { us, slots, carrier } = solve(s);
    assert.ok(ROLES.some(r => r !== carrier && slots[r][1] !== 'D' && us[r].x < 18), label(s));
  }
});

test('power play jobs stay the same when the puck changes sides', () => {
  const at = (level, y) => solve({ level, team: 'us', out: { them: 'RW' }, carrier: null, puck: { x: 20, y } }).us;
  for (const y of [-11, 11]) {
    const simple = at('beer', y), top = at('advanced', y);
    for (const r of ['LD', 'RD']) assert.ok(simple[r].x < 12, `${r} left the point`);
    assert.ok(simple.LW.y < -3 && simple.RW.y > 3 && Math.abs(simple.C.y) < 4);
    assert.ok(top.LD.x < 12 && dist(top.RW, { x: 23, y: 0 }) < 2.5);
    assert.ok(top.LW.y < -7 && top.RD.y > 7);
  }
});

test('beer league sends one forechecker, advanced sends two', () => {
  const deep = level => { const { us } = solve({ level, team: 'them', carrier: null, puck: { x: 27, y: -11 } }); return ['C', 'LW', 'RW'].filter(r => us[r].x > 20).length; };
  assert.equal(deep('beer'), 1);
  assert.equal(deep('advanced'), 2);
});

test('the near defender stays inside against a wide rush', () => {
  for (const level of ['beer', 'advanced']) for (const y of [-12, 12]) {
    const { us } = solve({ level, team: 'them', carrier: 'C', puck: { x: -9, y } }), near = us[y < 0 ? 'LD' : 'RD'];
    assert.ok(Math.abs(near.y) < 7.8 && near.x > -12 && dist(near, { x: -9, y }) < 5.5, `${level} ${near.x} ${near.y}`);
  }
});

test('from the corner, the first breakout is up the boards to the near winger', () => {
  for (const level of ['beer', 'advanced']) for (const [carrier, y, to] of [['LD', -10, 'LW'], ['RD', 10, 'RW']]) {
    const s = { level, team: 'us', out: {}, carrier, puck: { x: -26, y } }, plays = suggest(s, solve(s));
    assert.equal(plays[0].title, 'Up: pass to {r}');
    assert.equal(plays[0].to, to);
    assert.ok(plays.some(p => p.title.startsWith('Over')));
  }
});
