// Where every player stands for a given puck position.
//
// All data is in "team frame", in metres: the team attacks towards +x, its own
// goal line is x = -26, the other one x = +26, and y < 0 is the left side when
// facing the attack. The rink is 60 x 30 m, so x is -30..30 and y is -15..15.
//
// A formation lists [C, WL, WR, DL, DR]. Each table has one entry per puck
// column (COLS) and holds two formations: puck on the left boards, puck in the
// middle. The right side is the left side mirrored, and anything in between is
// interpolated, so to change how the team plays you only edit these numbers.
//
// Two levels share most tables. 'beer' (beer league) plays a 1-2-2 forecheck and
// a 2-1-2 power play, 'advanced' a 2-1-2 forecheck and a 1-3-1 power play.

export const ROLES = ['C', 'WL', 'WR', 'DL', 'DR'];
export const GOAL_X = 26;
export const BLUE_X = 7.5;
export const HALF = { x: 30, y: 15, r: 8.5 };
const WALL = 12.5;
const COLS = [-28, -20, -11, -7, 0, 7, 11, 20, 28];

// Our team has the puck
const WITH = [
  /* own corner   */ [[[-20, -4], [-17, -13.3], [-12, 4], [-28, -12.5], [-27, 4]], [[-20, 0], [-17, -13], [-17, 13], [-28.3, 0], [-26.5, 8]]],
  /* own half wall*/ [[[-14.5, -5.5], [-20, -12.5], [-9, 5], [-26, -6.5], [-24, 4]], [[-20, 0], [-13, -12], [-13, 12], [-25, -5], [-25, 5]]],
  /* own blue line*/ [[[-9.5, -4], [-11, -12.5], [-4, 7], [-17, -8], [-17.5, 3]], [[-11, 0], [-5, -11], [-5, 11], [-18, -5], [-18, 5]]],
  /* breaking out */ [[[-6, -4], [-7, -12.5], [-1, 8], [-14, -8], [-14.5, 3]], [[-7, 0], [-2, -11], [-2, 11], [-14, -5], [-14, 5]]],
  /* centre ice   */ [[[-1, -4], [0, -12.5], [4, 9], [-8, -7], [-9, 4]], [[0, 0], [4.5, -11], [4.5, 11], [-8, -5], [-8, 5]]],
  /* zone entry   */ [[[6, -4], [7, -12.5], [7, 8], [-1, -8], [-2, 3]], [[7, 0], [7, -11], [7, 11], [-1, -5], [-1, 5]]],
  /* at the point */ [[[18.5, 0], [20.5, -11], [23, 3], [11, -12.5], [9.5, 2]], [[18.5, 0], [21.5, -7.5], [21.5, 7.5], [11, 0], [9.5, 8]]],
  /* half wall    */ [[[15.5, -1.5], [20, -12.5], [23, 1.5], [9.5, -9], [9.5, 3]], [[16.5, 0], [23.5, -5.5], [23.5, 5.5], [9.5, -6], [9.5, 6]]],
  /* attack corner*/ [[[15.5, -2], [28, -12.5], [23, 1.5], [9.5, -9.5], [10, 2]], [[16, 0], [24.5, -5], [24.5, 5], [10, -6], [10, 6]]],
];

// The other team has the puck
const WITHOUT = [
  /* own corner   */ [[[-24, -6], [-12.5, -9], [-14.5, 0], [-26.4, -10.8], [-24, 1]], [[-21, 0], [-15, -6], [-15, 6], [-24.6, -3.8], [-24.6, 3.8]]],
  /* own half wall*/ [[[-22, -5], [-13, -9.5], [-14.5, 0.5], [-21.8, -10.6], [-24, 1]], [[-22, 0], [-17, -4.5], [-17, 4.5], [-24, -4], [-24, 4]]],
  /* own point    */ [[[-21.5, -1.5], [-13.2, -11.3], [-14, 1], [-22.3, -8.3], [-24, 2]], [[-20.5, 0], [-13.2, -1.5], [-13.5, 5], [-23.5, -5], [-23.5, 5]]],
  /* line rush    */ [[[-9.5, -4.5], [-5, -9.5], [-6.5, 5], [-9.6, -7.4], [-11.6, 0.6]], [[-5, 1.5], [-6, -8.5], [-6, 8.5], [-11.5, -3], [-11.5, 3]]],
  /* centre ice   */ [[[-2.6, -8.8], [-4.5, -12], [-4.5, 4], [-7.6, -7], [-9, 2]], [[-3, 0], [-4, -8], [-4, 8], [-8, -4], [-8, 4]]],
  /* they set up  */ [[[4.6, -8.8], [3.5, -12], [1, 3], [-3, -7.2], [-4.5, 3]], [[4, 0], [2, -8.5], [2, 8.5], [-3.8, -4.5], [-3.8, 4.5]]],
  /* they exit    */ [[[8.6, -8.6], [7.5, -12], [6, 2], [0, -8], [-1, 3]], [[8, 0], [8, -9], [8, 9], [-1, -5], [-1, 5]]],
  /* forecheck    */ [[[20.5, -9.3], [17, -12], [15, 0], [8.3, -9], [7, 3]], [[17.5, 0], [20.5, -7], [19.5, 7], [8, -5], [8, 5]]],
  /* 2-1-2 deep   */ [[[25, -6], [26.3, -10.8], [17.5, -1], [9, -9.5], [8.5, 3]], [[18, 0], [27, -4], [24.5, 6], [9, -6], [9, 6]]],
];

// The 1-2-2 differs from the 2-1-2 deep in their zone: one forward goes in, two wait higher up.
const ONE_TWO_TWO = [
  /* forecheck    */ [[[20.5, -9.3], [15.8, -12], [14.5, 0.5], [8.3, -8.8], [7, 3]], [[17.2, 0], [14.5, -7.5], [14.5, 7.5], [8, -5], [8, 5]]],
  /* deep         */ [[[26.3, -10], [16.5, -11.8], [16, 0.5], [8.8, -8.8], [8.3, 3]], [[23.4, 0], [17, -8], [17, 8], [8.6, -5.5], [8.6, 5.5]]],
];

// Puck just inside the blue line on a forward's stick is a rush, not a point set-up.
const RUSH_WITH = [[[8, -3.5], [11, -12.5], [15.5, 6.5], [3, -9], [1.5, 3]], [[11, 0], [13.5, -10], [13.5, 10], [3, -5], [3, 5]]];
const RUSH_WITHOUT = [[[-12.5, -3.5], [-9.5, -9], [-13, 5], [-12.9, -7.6], [-15.4, 0.4]], [[-9, 2], [-11.5, -8], [-11.5, 8], [-14, -3], [-14, 3]]];

// Power plays in the attack zone (point, half wall, corner). Everyone keeps the
// same job when the puck changes sides.
// 2-1-2: defenders at the points, wingers on the boards, centre in the slot.
const POWER_212 = [
  [[[20.5, 0], [19.5, -12], [20.5, 8.5], [11, -11], [10.3, 4.5]], [[20, 0], [19.5, -10.5], [19.5, 10.5], [10.3, -4.5], [10.3, 4.5]]],
  [[[20.5, -2.5], [20, -12.5], [22.8, 5], [10.3, -8.5], [10.3, 3]], [[20, 0], [21, -9], [21, 9], [10.3, -5], [10.3, 5]]],
  [[[20.5, -3.5], [28, -12.5], [23, 3], [10.8, -8.5], [10.5, 2.5]], [[19.5, 0], [24.5, -5.5], [24.5, 5.5], [10.5, -5], [10.5, 5]]],
];
// 1-3-1: DL on top, WL and DR on the flanks, the centre in the slot, WR at the net.
const POWER_131 = [
  [[[19.5, 0], [19, -12], [23.3, 2], [11, -10], [18, 10.5]], [[19, 0], [18.5, -10.5], [23.3, 0], [11, 0], [18.5, 10.5]]],
  [[[19, -1], [20, -12.5], [23.3, 1.5], [10.5, -3], [18.5, 10]], [[19, 0], [19.5, -10.5], [23.3, 0], [10.5, 0], [19.5, 10.5]]],
  [[[20.5, -4], [28, -12.5], [23.3, 2], [11, -5], [17, 8]], [[19.5, 0], [20, -10], [28.3, 0], [11, 0], [20, 10]]],
];

// Penalty kill without the puck, as [left forward, right forward, DL, DR]: a box
// at home, one checker and three back everywhere else.
const KILL = [
  /* own corner   */ [[[-16.5, -6.5], [-19.5, 1], [-26, -9.5], [-24, 1]], [[-18.5, -4], [-18.5, 4], [-24.6, -3.2], [-24.6, 3.2]]],
  /* own half wall*/ [[[-18.2, -10], [-17, -1], [-23.3, -6], [-23.8, 1.5]], [[-18.5, -3.5], [-18.5, 3.5], [-23.3, -2.5], [-23.3, 2.5]]],
  /* own point    */ [[[-13.6, -10], [-16, -1], [-22.5, -5], [-23, 3]], [[-13.8, -1.5], [-15.5, 4.5], [-22, -4.5], [-22, 4.5]]],
  /* line rush    */ [[[-8.8, -9], [-8.5, 0], [-13, -7.5], [-14, 1.5]], [[-9.5, -1.5], [-9, 5], [-14, -3.5], [-14, 3.5]]],
  /* centre ice   */ [[[-3, -9.5], [-5, 1], [-10.5, -7], [-11, 2]], [[-3.2, -1], [-5, 5], [-10.5, -4], [-10.5, 4]]],
  /* they set up  */ [[[3.5, -9.5], [0, 0], [-7.5, -6.5], [-8.5, 2.5]], [[3.8, -1], [0, 5], [-7.5, -4.5], [-7.5, 4.5]]],
  /* they exit    */ [[[7.5, -9], [3, 0], [-5, -6.5], [-6, 2.5]], [[7.5, -1], [3, 4], [-5, -4.5], [-5, 4.5]]],
  /* one checker  */ [[[16, -8.5], [9, -1], [1, -6.5], [0, 3]], [[16.5, -1], [9, 3], [0, -5], [0, 5]]],
  /* one checker  */ [[[20, -8], [11, -1], [3, -7], [2, 3]], [[19, -1], [11, 3], [2, -5], [2, 5]]],
];
const RUSH_KILL = [[[-12, -7], [-12.5, 1], [-15, -8.5], [-17, 0.5]], [[-10, -3], [-10, 4], [-15.5, -3.2], [-15.5, 3.2]]];

const flipY = ([x, y]) => [x, -y];
const mirror = f => (f.length === 5 ? [f[0], f[2], f[1], f[4], f[3]] : [f[1], f[0], f[3], f[2]]).map(flipY);
const mix = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

// Puck on the left boards, in the middle and on the right boards.
const threeWays = (rows, other = mirror) => rows.map(([left, middle]) => [left, middle, other(left)]);
// In the 1-3-1 only the two flanks, WL and DR, trade places.
const swapFlanks = ([c, wl, wr, dl, dr]) => [c, dr, wr, dl, wl].map(flipY);
const TABLES = {
  with: threeWays(WITH), kill: threeWays(KILL),
  without: { advanced: threeWays(WITHOUT), beer: threeWays([...WITHOUT.slice(0, 7), ...ONE_TWO_TWO]) },
  power: { advanced: threeWays(POWER_131, swapFlanks), beer: threeWays(POWER_212) },
  rushWith: threeWays([RUSH_WITH])[0], rushWithout: threeWays([RUSH_WITHOUT])[0], rushKill: threeWays([RUSH_KILL])[0],
};

/** Interpolated base formation in team frame. special: null, 'power' or 'kill'. */
function formation(hasPuck, p, rush, special, level) {
  const table = (hasPuck ? TABLES.with : special === 'kill' ? TABLES.kill : TABLES.without[level]).slice();
  if (hasPuck && special === 'power') table.splice(6, 3, ...TABLES.power[level]);
  if (rush) table[hasPuck ? 6 : 2] = hasPuck ? TABLES.rushWith : special === 'kill' ? TABLES.rushKill : TABLES.rushWithout;
  const side = Math.min(Math.abs(p.y) / WALL, 1);
  const at = i => mix(table[i][1], table[i][p.y > 0 ? 2 : 0], side);
  const x = clamp(p.x, COLS[0], COLS[COLS.length - 1]);
  let i = 0;
  while (i < COLS.length - 2 && x > COLS[i + 1]) i++;
  return mix(at(i), at(i + 1), (x - COLS[i]) / (COLS[i + 1] - COLS[i])).map(([a, b]) => ({ x: a, y: b }));
}

/** Keep a point inside the boards (rounded corners) and out of the nets. */
export function keepOnIce(p, margin = 0.6) {
  let { x, y } = p;
  x = clamp(x, -HALF.x + margin, HALF.x - margin);
  y = clamp(y, -HALF.y + margin, HALF.y - margin);
  const cx = HALF.x - HALF.r, cy = HALF.y - HALF.r, r = HALF.r - margin;
  const dx = Math.abs(x) - cx, dy = Math.abs(y) - cy, d = Math.hypot(dx, dy);
  if (dx > 0 && dy > 0 && d > r) {
    x = Math.sign(x) * (cx + dx / d * r);
    y = Math.sign(y) * (cy + dy / d * r);
  }
  const m = Math.min(margin, 1);
  if (Math.abs(x) > GOAL_X - m && Math.abs(x) < GOAL_X + 1.1 + m && Math.abs(y) < 0.95 + m) {
    const front = Math.abs(x) - (GOAL_X - m), back = GOAL_X + 1.1 + m - Math.abs(x), s = 0.95 + m - Math.abs(y);
    if (s <= front && s <= back) y = (y < 0 ? -1 : 1) * (0.95 + m);
    else x = Math.sign(x) * (front < back ? GOAL_X - m : GOAL_X + 1.1 + m);
  }
  return { x, y };
}

export const flip = p => ({ x: -p.x, y: -p.y });

function goalie(p) {
  // Square to the puck; hugging the post when it is behind the goal line.
  if (p.x < -GOAL_X) return { x: -25.4, y: clamp(p.y, -1, 1) };
  const a = Math.atan2(p.y, p.x + GOAL_X + 0.8);
  return { x: -GOAL_X - 0.8 + Math.cos(a) * 2, y: Math.sin(a) * 1.15 };
}

function carrierSpot(p) {
  const back = { x: p.x - 1.9, y: p.y };
  if (back.x > -28.6 && dist(back, keepOnIce(back, 1.2)) < 0.4) return back;
  return keepOnIce({ x: p.x, y: p.y - (p.y < 0 ? -1.9 : 1.9) }, 1.2);
}

/**
 * Full picture of the ice.
 * puck: rink position with the "us" team attacking +x. team: 'us' | 'them'.
 * carrier: role, or null for whoever is naturally closest.
 * out: { us, them } names the winger missing from a short-handed team, or null.
 * level: 'beer' or 'advanced', the same for both teams.
 * Returns { us, them, carrier, slots } with positions by role (plus G). slots
 * says whose job each puck-team player is doing after covering for the carrier.
 */
export function solve({ puck, team, carrier, out = {}, level = 'beer' }) {
  if (level !== 'advanced') level = 'beer';
  const other = team === 'us' ? 'them' : 'us';
  const offRoles = ROLES.filter(r => r !== out[team]);
  if (!offRoles.includes(carrier)) carrier = null;
  const p = team === 'us' ? puck : flip(puck);
  const rush = !!carrier && carrier[0] !== 'D';
  const off = formation(true, p, rush, out[other] && 'power', level);
  const def = formation(false, flip(p), rush, out[other] && 'kill', level);

  // The carrier goes to the puck, whoever would be there takes the open spot.
  const closest = list => list.reduce((a, b) => dist(off[b], p) < dist(off[a], p) ? b : a);
  const near = closest([0, 1, 2, 3, 4]);
  const who = carrier ? ROLES.indexOf(carrier) : closest(offRoles.map(r => ROLES.indexOf(r)));
  const slots = ROLES.slice();
  // Only a clear difference counts, so two players around the net do not trade jobs.
  if (who !== near && (dist(off[who], p) > dist(off[near], p) + 3 || ROLES[near] === out[team])) {
    off[near] = off[who];
    slots[near] = ROLES[who];
    slots[who] = ROLES[near];
  }
  off[who] = carrierSpot(p);

  // Somebody always challenges the puck, from the goal side.
  const dp = flip(p);
  const press = def.reduce((a, b) => dist(b, dp) < dist(a, dp) ? b : a);
  // In the 1-2-2 the first forward waits in front of the net instead of chasing behind it.
  const wait = level === 'beer' && dp.x > GOAL_X && Math.abs(dp.y) < 4;
  const gap = out[other] && dp.x > BLUE_X ? 8 : Math.abs(dp.x) < BLUE_X ? 4 : wait ? 5 : 2.9;
  if (dist(press, dp) > gap) {
    const d = dist(press, dp);
    press.x = dp.x + (press.x - dp.x) / d * gap;
    press.y = dp.y + (press.y - dp.y) / d * gap;
  }

  // Short-handed, the centre plays the forward spot of the missing winger.
  const defRoles = !out[other] ? ROLES : out[other] === 'WL' ? ['C', 'WR', 'DL', 'DR'] : ['WL', 'C', 'DL', 'DR'];

  const attackers = offRoles.map(r => ROLES.indexOf(r)).map(i => ({ ...off[i], off: true, fixed: i === who }));
  const defenders = def.map(q => ({ ...flip(q), off: false }));
  const all = [...attackers, ...defenders];
  const goalies = [{ ...goalie(p), fixed: true }, { ...flip(goalie(dp)), fixed: true }];
  // Once the puck is settled in the zone, both defenders hold the blue line.
  if (!rush && p.x > 9) attackers.forEach(a => { if (!a.fixed && a.x < 9.2) a.x = 9.2; });
  all.forEach((a, i) => { if (!a.fixed) a.y += (i % 2 ? 1 : -1) * (0.05 + i * 0.01); }); // breaks ties when players line up
  const onside = () => { if (p.x < BLUE_X) attackers.forEach(a => { if (!a.fixed && a.x > 6.4) a.x = 6.4; }); };
  onside();
  for (let n = 0; n < 30; n++) {
    for (let i = 0; i < all.length; i++) {
      const a = all[i];
      if (a.off && !a.fixed) {
        const d = dist(a, p) || 0.01;
        if (d < 4.5) { a.x += (a.x - p.x) / d * (4.5 - d) * 0.5; a.y += (a.y - p.y) / d * (4.5 - d) * 0.5; }
      }
      for (const b of [...all.slice(i + 1), ...goalies]) {
        let dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
        if (d >= 2.9) continue;
        if (d < 0.01) { dx = 0; dy = 1; d = 1; }
        const push = (2.9 - Math.hypot(a.x - b.x, a.y - b.y)) / (a.fixed || b.fixed ? 1 : 2);
        if (!a.fixed) { a.x += dx / d * push; a.y += dy / d * push; }
        if (!b.fixed) { b.x -= dx / d * push; b.y -= dy / d * push; }
      }
    }
    all.forEach(a => { if (!a.fixed) Object.assign(a, keepOnIce(a, 1.3)); });
    onside();
  }

  const named = (list, roles, g) => Object.fromEntries([...roles.map((r, i) => [r, { x: list[i].x, y: list[i].y }]), ['G', { x: g.x, y: g.y }]]);
  let O = named(attackers, offRoles, goalies[0]), D = named(defenders, defRoles, goalies[1]);
  if (team === 'them') [O, D] = [O, D].map(t => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, flip(v)])));
  return {
    us: team === 'us' ? O : D,
    them: team === 'us' ? D : O,
    carrier: ROLES[who],
    slots: Object.fromEntries(ROLES.map((r, i) => [r, slots[i]])),
  };
}

/** Roles on the ice for a team in a solved scene, without the goalie. */
export const skaters = side => ROLES.filter(r => side[r]);

/** Zone seen from the "us" team. */
export const zoneOf = x => x < -BLUE_X ? 'defence' : x > BLUE_X ? 'attack' : 'neutral';
