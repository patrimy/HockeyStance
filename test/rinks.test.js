import test from 'node:test';
import assert from 'node:assert/strict';
import { RINKS, halfWidth, warp } from '../js/rinks.js';
import { GOAL_X, BLUE_X, HALF, keepOnIce, dist } from '../js/formations.js';

const { iihf, nhl } = RINKS;

test('the IIHF rink is the one the model uses', () => {
  assert.deepEqual([iihf.goal, iihf.blue, iihf.x, iihf.y, iihf.r], [GOAL_X, BLUE_X, HALF.x, HALF.y, HALF.r]);
});

test('lines and boards land on the lines and boards of the NHL rink', () => {
  for (const s of [-1, 1]) {
    assert.ok(Math.abs(warp({ x: s * GOAL_X, y: 0 }, iihf, nhl).x - s * nhl.goal) < 1e-9);
    assert.ok(Math.abs(warp({ x: s * BLUE_X, y: 0 }, iihf, nhl).x - s * nhl.blue) < 1e-9);
    assert.ok(Math.abs(warp({ x: 0, y: s * 15 }, iihf, nhl).y - s * nhl.y) < 1e-9);
  }
});

test('every spot stays on the ice and comes back to where it was', () => {
  for (let x = -30; x <= 30; x += 0.5) for (let y = -15; y <= 15; y += 0.5) {
    const p = keepOnIce({ x, y }), q = warp(p, iihf, nhl);
    assert.ok(Math.abs(q.x) < nhl.x && Math.abs(q.y) < halfWidth(nhl, q.x), `${x},${y}`);
    assert.ok(dist(warp(q, nhl, iihf), p) < 1e-9);
  }
});
