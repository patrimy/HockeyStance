// Suggests what the puck carrier can do: pass, skate, shoot or play it safe.
import { skaters, GOAL_X, BLUE_X, dist, flip, keepOnIce } from './formations.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const NET = { x: GOAL_X, y: 0 };

function toSegment(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return { d: Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t), t };
}

/** Smallest distance from an opponent to the lane, ignoring the checker at the start. */
function laneGap(a, b, foes) {
  return Math.min(...foes.map(f => { const s = toSegment(f, a, b); return s.t < 0.08 ? 9 : s.d; }));
}

function throughNet(a, b) {
  for (let i = 0; i <= 40; i++) {
    const x = Math.abs(a.x + (b.x - a.x) * i / 40), y = Math.abs(a.y + (b.y - a.y) * i / 40);
    if (x > GOAL_X && x < GOAL_X + 1.2 && y < 1.1) return true;
  }
  return false;
}

/** Lane quality from 0 to 1 along a line with corners. The checker right next to the passer does not count. */
function openness(points, foes) {
  let gap = 9;
  points.slice(1).forEach((b, i) => {
    const a = points[i];
    for (const f of foes) if (dist(f, points[0]) > 3.4 && dist(f, a) > 0.01) gap = Math.min(gap, toSegment(f, a, b).d);
  });
  return clamp((gap - 0.7) / 2.8, 0, 1);
}

const danger = p => p.x > BLUE_X && p.x < GOAL_X ? Math.max(0, 1 - dist(p, { x: 21, y: 0 }) / 12) : 0;
const quality = q => q > 0.6 ? 'Open' : q > 0.3 ? 'Tight' : 'Risky';

function describePass(from, to, a, b) {
  if (from[1] === 'D' && to[1] === 'D') return 'Moves the puck away from pressure and makes them shift.';
  if (b.x > BLUE_X && dist(b, NET) < 9) return 'Puts the puck in the most dangerous area. Shoot right away.';
  if (a.x > 13 && b.x < 13) return 'Back to the point opens the ice up and sets up a shot with traffic in front.';
  if (a.x < -BLUE_X && Math.abs(b.y) > 9) return 'The safe way out: up the boards, away from your own net.';
  if (a.x < -BLUE_X && b.x > a.x) return 'Short support through the middle, so you leave the zone with control.';
  if (Math.sign(a.y) !== Math.sign(b.y) && Math.abs(a.y - b.y) > 9) return 'Changes the side of attack before they can shift over.';
  if (b.x > a.x + 3) return 'Moves the puck up the ice faster than anyone can skate.';
  return 'Keeps the puck and gives the next player more time.';
}

function describeSkate(a, b, free) {
  if (!free) return ['Protect the puck', 'Little room here. Use your body and the boards until help arrives.'];
  if (a.x < -20 && b.x < -GOAL_X && Math.abs(b.y) < Math.abs(a.y)) return ['Wheel behind the net', 'With a step on your checker, skate around the net and use it as a shield.'];
  if (a.x > BLUE_X && dist(b, NET) < dist(a, NET) - 2.5) return ['Drive to the net', 'Attack the net with speed and make the defender turn.'];
  if (b.x < a.x - 2) return ['Turn back', 'Nothing ahead. Turn away from pressure and wait for support.'];
  if (Math.abs(b.y) > 10 && b.x > a.x) return ['Skate up the boards', 'The outside lane is open. Take the ice they give you.'];
  if (Math.abs(b.y) < Math.abs(a.y) - 2.5) return ['Cut to the middle', 'The middle gives you passing options on both sides.'];
  return ['Carry the puck', 'Space ahead. Skate until somebody has to come to you.'];
}

/**
 * The five standard breakouts from low in your own zone, plus the pass to the centre.
 * Order for beginners: up the boards, middle, behind the net, around the boards.
 * a: puck, mates: { role: position }, all in team frame.
 */
function breakouts(a, from, mates, foes) {
  const s = a.y > 0 ? 1 : -1, list = [], others = Object.keys(mates).filter(r => r !== from);
  const add = (to, title, why, bonus, path, end = mates[to]) => {
    const q = openness([a, ...(path || []), end], foes);
    if (q >= 0.12) list.push({ kind: 'pass', to, end, path, score: bonus + q * 0.5 - (q < 0.3 ? 0.6 : 0), tag: quality(q), title, why });
  };
  const near = others.find(r => mates[r].y * s > 8 && mates[r].x > a.x + 2 && mates[r].x < -8);
  const middle = others.find(r => r !== near && Math.abs(mates[r].y) < 7 && mates[r].x > a.x + 2 && mates[r].x < -12 && r[1] !== 'D');
  const partner = others.find(r => mates[r].x < -20 && dist(mates[r], a) > 5 && (r[1] === 'D' || mates[r].x < -24));
  const far = others.filter(r => r !== near && r !== middle && r !== partner && mates[r].x < -5).sort((p, q) => mates[p].y * s - mates[q].y * s)[0];
  const close = foes.filter(f => dist(f, a) < 7).length, chased = foes.some(f => dist(f, a) < 4);
  if (near) add(near, 'Up: pass to {r}', 'The first look on every breakout: up the boards to the winger on your side.', 1.3);
  if (middle) add(middle, 'Middle: pass to {r}', 'The second look, when the boards are closed. Short and on the stick, never across your own net.', 0.75);
  if (partner && a.x < -23) {
    const behind = Math.abs(a.y) < 4 && a.x < -GOAL_X, t = Math.sign(mates[partner].y) || -s;
    if (behind && chased) add(partner, 'Reverse to {r}', 'Your checker follows you around the net. Leave the puck off the boards for your partner, behind the checker\'s back.', 0.7);
    else if (!behind && mates[partner].y * s < 2) add(partner, 'Over: pass to {r}', 'They crowd your side, so go behind the net to your partner on the open side.', close > 1 ? 1 : 0.55, [{ x: -28.4, y: -t * 2.4 }, { x: -28.4, y: t * 2.4 }]);
  }
  if (far && a.x < -23 && Math.abs(a.y) > 4) {
    const end = { x: -17, y: -s * 13.6 };
    add(far, 'Rim it around to {r}', 'Under heavy pressure: hard along the boards, behind the net, to the winger on the far side.', chased ? 0.45 : 0.1,
      [{ x: -28.6, y: s * 6 }, { x: -29.1, y: 0 }, { x: -28.6, y: -s * 7.5 }, { x: -26.2, y: -s * 11.6 }, { x: -22, y: -s * 13.7 }], end);
  }
  return list;
}

/** scene comes from solve(). Points in the result are in rink coordinates. {r} in a title stands for the player in `to`. */
export function suggest({ puck, team, out = {}, level = 'beer' }, scene) {
  const turn = team === 'us' ? p => p : flip;
  const a = turn(puck), from = scene.carrier;
  const mates = scene[team], other = scene[team === 'us' ? 'them' : 'us'];
  const foes = skaters(other).map(r => turn(other[r]));
  const own = Object.fromEntries(skaters(mates).map(r => [r, turn(mates[r])]));
  const plays = a.x < -21 && !out[team] ? breakouts(a, from, own, foes) : [];
  const named = new Set(plays.map(p => p.to));

  for (const r of skaters(mates)) {
    if (r === from || named.has(r)) continue;
    const b = turn(mates[r]);
    if (throughNet(a, b)) continue;
    const q = clamp((laneGap(a, b, foes) - 0.7) / 2.8, 0, 1), len = dist(a, b);
    if (q < 0.12) continue;
    let s = q + (b.x - a.x) / 45 + (danger(b) - danger(a)) * 0.7;
    // Passing out of the attack zone leaves the forwards offside.
    if (a.x > BLUE_X && b.x < BLUE_X + 0.8) s -= 0.9;
    // A teammate standing in the lane means the nearer pass is the real option.
    if (skaters(mates).some(m => m !== r && m !== from && toSegment(turn(mates[m]), a, b).d < 1.5)) s -= 0.6;
    // Going backwards is the second choice while there is a way forward.
    if (a.x < BLUE_X && b.x < a.x - 2) s -= a.x < -BLUE_X ? 0.55 : 0.4;
    if (len > 22) s -= (len - 22) / 15;
    // Never teach a pass across the front of your own net.
    if (a.x < -12 && toSegment({ x: -22.5, y: 0 }, a, b).d < 4 && Math.abs(a.y - b.y) > 7) s -= 0.8;
    plays.push({ kind: 'pass', to: r, end: b, score: s, tag: quality(q), title: 'Pass to {r}', why: describePass(from, r, a, b) });
  }

  let skate = null;
  for (let i = 0; i < 16; i++) {
    const t = i * Math.PI / 8;
    const b = keepOnIce({ x: a.x + Math.cos(t) * 6.5, y: a.y + Math.sin(t) * 6.5 }, 1.2);
    if (dist(a, b) < 4 || throughNet(a, b)) continue;
    const q = clamp((Math.min(...foes.map(f => toSegment(f, a, b).d)) - 0.9) / 2.5, 0, 1);
    let s = q * 0.75 + (b.x - a.x) / 22 + (danger(b) - danger(a)) * 0.8;
    if (a.x < -15 && dist(b, { x: -23, y: 0 }) < 6) s -= 0.6;
    if (b.x > GOAL_X - 1 && a.x < GOAL_X - 1) s -= 0.3;
    // Deep in your own zone, neither force it nor drift back towards your net.
    if (a.x < -BLUE_X && from[1] !== 'D' && (q < 0.3 || b.x < a.x - 2)) s -= 0.4;
    // Do not skate into a teammate's space.
    if (skaters(mates).some(r => r !== from && dist(turn(mates[r]), b) < 4)) s -= 0.6;
    if (!skate || s > skate.score) skate = { kind: 'skate', end: b, score: s, q };
  }
  if (skate) {
    const [title, why] = describeSkate(a, skate.end, skate.q > 0.1);
    plays.push({ ...skate, title, why, tag: quality(skate.q) });
  }

  const range = dist(a, NET);
  if (a.x > BLUE_X && a.x < GOAL_X - 0.5 && range < 19) {
    const angle = Math.abs(Math.atan2(a.y, GOAL_X - a.x));
    const blocks = foes.filter(f => toSegment(f, a, NET).d < 1).length;
    if (angle < 1.25) {
      const s = 1.35 - range / 17 - blocks * 0.25 - Math.max(0, angle - 0.7) * 0.6 + danger(a) * 0.5;
      plays.push({
        kind: 'shot', end: NET, score: s, title: 'Shoot', tag: blocks ? 'Traffic' : range < 9 ? 'Great chance' : 'Clear lane',
        why: range > 12 ? 'Keep it low through traffic so teammates can tip it or jump on the rebound.' : 'Close enough to score. Shoot quickly, before the goalie is set.',
      });
    }
  }
  const s = a.y > 0 ? 1 : -1;
  if (out[team] && a.x < 0) plays.push({ kind: 'dump', end: { x: 26, y: s * 11.5 }, score: 0.95, tag: 'Safe', title: 'Clear it down the ice', why: 'Short-handed teams may ice the puck. It costs them time, and you can change players.' });
  else if (a.x < -BLUE_X) plays.push({ kind: 'dump', end: { x: 1, y: s * 13.8 }, score: 0.35, tag: 'Safe', title: 'Chip it out off the boards', why: 'You give the puck away, but the danger is gone. Fine when nothing is open.' });
  else if (a.x > -2 && a.x < BLUE_X) plays.push({ kind: 'dump', end: { x: 27, y: s * 10.5 }, score: 0.42, tag: 'Safe', title: 'Dump it in and chase', why: level === 'advanced' ? 'Better than losing the puck at the blue line. Two forwards go in hard, the third stays high.' : 'Better than losing the puck at the blue line. One forward goes in hard, two close the boards and the middle.' });

  plays.sort((x, y) => y.score - x.score);
  const top = plays.slice(0, 3);
  const carry = plays.find(p => p.kind === 'skate');
  if (carry && !top.includes(carry)) top.push(carry);
  return top.map(({ q, path, ...p }) => ({ ...p, start: puck, end: turn(p.end), path: (path || []).map(turn) }));
}

/** The situation after a play. A shot returns null: the play is over. */
export function after(state, play) {
  const other = state.team === 'us' ? 'them' : 'us';
  if (play.kind === 'shot') return null;
  if (play.kind === 'dump') return { ...state, puck: keepOnIce(play.end), team: other, carrier: null };
  return { ...state, puck: keepOnIce(play.end), carrier: play.kind === 'pass' ? play.to : state.carrier };
}
