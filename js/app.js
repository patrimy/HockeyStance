import { ROLES, GOAL_X, BLUE_X, HALF, solve, skaters, keepOnIce, zoneOf, dist } from './formations.js';
import { suggest, after } from './plays.js';
import { advise } from './advice.js';

const $ = id => document.getElementById(id);
const svg = $('board');
const NAMES = { C: 'centre', WL: 'left wing', WR: 'right wing', DL: 'left defence', DR: 'right defence' };
const COLOR = { us: '#1b57d0', them: '#cf1f33', you: '#ffd21f', ink: '#0c1a36' };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 760px) and (orientation: landscape), (min-width: 1000px)');

// carrier: chosen role, or null when auto lets the closest player have the puck.
let state = { puck: { x: -26, y: -10.5 }, team: 'them', carrier: null, auto: true, role: 'C', strength: 'even', level: 'beer' };
try {
  const s = JSON.parse(localStorage.getItem('hockeystance'));
  if (s && Number.isFinite(s.puck?.x) && Number.isFinite(s.puck?.y) && ROLES.includes(s.role) && ['us', 'them'].includes(s.team)) state = { ...state, ...s, puck: keepOnIce(s.puck) };
} catch { /* first visit, or storage is off */ }
if (state.level !== 'advanced') state.level = 'beer';

let scene, plays = [], whole = false, dragging = null, busy = false, route = [];
const past = [];

/** Everything the model needs. The user is never the one in the penalty box. */
const situation = () => ({
  puck: state.puck, team: state.team, carrier: state.carrier, level: state.level,
  out: state.strength === 'kill' ? { us: state.role === 'WR' ? 'WL' : 'WR' } : state.strength === 'power' ? { them: 'WR' } : {},
});

/* ---------- drawing ---------- */

const flat = () => wide.matches;
const at = p => flat() ? [p.x, p.y] : [p.y, -p.x];          // portrait: attack goes up
const ice = (sx, sy) => flat() ? { x: sx, y: sy } : { x: -sy, y: sx };

const side = s => {
  const dots = [-7, 7].map(y => `<circle cx="${s * 20}" cy="${y}" r="4.5" class="r"/><circle cx="${s * 20}" cy="${y}" r=".4" fill="#d5283c"/><circle cx="${s * 6}" cy="${y}" r=".4" fill="#d5283c"/>`).join('');
  return `<path d="M${s * GOAL_X} -13.6V13.6" class="r"/><path d="M${s * BLUE_X} -15V15" stroke="#2a62d6" stroke-width=".34"/>
    <path d="M${s * GOAL_X} -1.8A1.8 1.8 0 0 ${s > 0 ? 0 : 1} ${s * GOAL_X} 1.8Z" fill="#a9d4f5" stroke="#d5283c" stroke-width=".1"/>
    <rect x="${s > 0 ? GOAL_X : -GOAL_X - 1.1}" y="-.92" width="1.1" height="1.84" rx=".35" fill="#dfe5ee" stroke="#d5283c" stroke-width=".18"/>${dots}`;
};
const RINK = `<rect x="-30" y="-15" width="60" height="30" rx="8.5" fill="#fbfdff"/>
  <path d="M0 -15V15" stroke="#d5283c" stroke-width=".34"/><circle r="4.5" fill="none" stroke="#2a62d6" stroke-width=".13"/><circle r=".3" fill="#2a62d6"/>
  ${side(-1)}${side(1)}<rect x="-30" y="-15" width="60" height="30" rx="8.5" fill="none" stroke="#0c1a36" stroke-width=".5"/>`;

const keys = ['them', 'us'].flatMap(t => ['G', ...ROLES].map(r => [t, r]));
svg.innerHTML = `<defs>${['us', 'them', 'ink'].map(c => `<marker id="h-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="1.5" markerHeight="1.5" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${COLOR[c]}"/></marker>`).join('')}</defs>
  <style>.r{fill:none;stroke:#d5283c;stroke-width:.13}</style>
  <g id="rink">${RINK}</g><g id="arrows"></g>
  ${keys.map(([t, r]) => `<g id="${t}-${r}"><${t === 'us' ? 'circle r="1.28"' : 'rect x="-1.18" y="-1.18" width="2.36" height="2.36" rx=".45"'} fill="${COLOR[t]}" stroke="#fff" stroke-width=".14"/><text font-size="1.55" y=".08" fill="#fff">${r}</text></g>`).join('')}
  <g id="puck"><circle r=".62" fill="#0b0f18" stroke="#fff" stroke-width=".16"/></g>
  <g id="numbers"></g>`;

const tokens = Object.fromEntries(keys.map(([t, r]) => [`${t}-${r}`, { el: $(`${t}-${r}`), now: null }]));
tokens.puck = { el: $('puck'), now: null };
let view = null;

function wantedView() {
  if (flat()) return [-30.7, -15.7, 61.4, 31.4];
  const w = 30.8, box = svg.getBoundingClientRect();
  if (whole) return [-w / 2, -30.7, w, 61.4];
  const h = Math.min(61.4, Math.max(30, w * box.height / (box.width || 1)));
  const z = zoneOf(state.puck.x);
  const mid = z === 'neutral' ? 0 : (z === 'defence' ? 1 : -1) * (30.7 - h / 2);
  return [-w / 2, mid - h / 2, w, h];
}

/** Points on a smooth curve through pts (Catmull-Rom). */
function curve(pts) {
  const out = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p, q, r, s] = [pts[Math.max(i - 1, 0)], pts[i], pts[i + 1], pts[Math.min(i + 2, pts.length - 1)]];
    for (let k = 1; k <= 8; k++) {
      const t = k / 8;
      out.push([0, 1].map(j => 0.5 * (2 * q[j] + (r[j] - p[j]) * t + (2 * p[j] - 5 * q[j] + 4 * r[j] - s[j]) * t * t + (3 * q[j] - p[j] - 3 * r[j] + s[j]) * t ** 3)));
    }
  }
  return out;
}
/** The point d metres along a line of points, or its end. */
function along(pts, d) {
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= l) return pts[i - 1].map((v, j) => v + (pts[i][j] - v) * d / l);
    d -= l;
  }
  return pts.at(-1);
}

function drawArrows() {
  const lines = [], nums = [];
  const start = at(state.puck);
  plays.forEach((p, i) => {
    const e = at(p.end), len = Math.hypot(e[0] - start[0], e[1] - start[1]) || 1;
    const u = [(e[0] - start[0]) / len, (e[1] - start[1]) / len], n = [-u[1], u[0]];
    const a = [start[0] + u[0] * 0.9, start[1] + u[1] * 0.9];
    let lane = null;
    const cut = p.kind === 'pass' ? 1.5 : p.kind === 'shot' ? 0.8 : 0;
    const b = [e[0] - u[0] * cut, e[1] - u[1] * cut];
    const c = COLOR[state.team], head = `marker-end="url(#h-${state.team})"`;
    if (p.kind === 'skate') {
      // Skating: wavy line, as on a coach's board.
      let d = `M${a}`;
      const steps = Math.max(2, Math.round((len - 2) / 1.1)), run = len - 2.2;
      for (let k = 0; k < steps; k++) {
        const m = 0.9 + run * (k + 0.5) / steps, q = 0.9 + run * (k + 1) / steps, w = k % 2 ? -0.75 : 0.75;
        d += `Q${start[0] + u[0] * m + n[0] * w} ${start[1] + u[1] * m + n[1] * w} ${start[0] + u[0] * q} ${start[1] + u[1] * q}`;
      }
      lines.push(`<path d="${d}L${b}" fill="none" stroke="${c}" stroke-width=".28" ${head}/>`);
    } else if (p.kind === 'shot') {
      const s = k => `M${a[0] + n[0] * k} ${a[1] + n[1] * k}L${b[0] + n[0] * k - u[0]} ${b[1] + n[1] * k - u[1]}`;
      lines.push(`<path d="${s(0.22)}${s(-0.22)}" stroke="${c}" stroke-width=".2"/><path d="M${b[0] - u[0]} ${b[1] - u[1]}L${b}" stroke="${c}" stroke-width=".1" ${head}/>`);
    } else if (p.path.length) {
      // Around the net or the boards: a smooth line through the corners.
      const pts = [start, ...p.path.map(at), e], last = pts.at(-2), l = Math.hypot(e[0] - last[0], e[1] - last[1]) || 1;
      pts[pts.length - 1] = [e[0] - (e[0] - last[0]) / l * cut, e[1] - (e[1] - last[1]) / l * cut];
      lane = curve(pts);
      lines.push(`<path d="M${lane.slice(1).join('L')}" fill="none" stroke="${c}" stroke-width=".28" stroke-dasharray="1 .55" ${head}/>`);
    } else lines.push(`<path d="M${a}L${b}" stroke="${c}" stroke-width=".28" stroke-dasharray="${p.kind === 'dump' ? '.3 .6' : '1 .55'}" ${head}/>`);
    // Slide the number along its line until it is clear of players and other numbers.
    const team = [...skaters(scene.us).map(r => at(scene.us[r])), ...skaters(scene.them).map(r => at(scene.them[r]))];
    let best = null;
    for (let d = 2.6; d <= (lane ? 18 : Math.min(len, 13)); d += 0.4) {
      const q = lane ? along(lane, d) : [start[0] + u[0] * d, start[1] + u[1] * d];
      const room = Math.min(...team.map(t => Math.hypot(t[0] - q[0], t[1] - q[1]) - 0.5), ...nums.map(t => Math.hypot(t[0] - q[0], t[1] - q[1])));
      const score = Math.min(room, 2.2) - d * 0.02;
      if (!best || score > best.score) best = { q, score };
    }
    nums.push(best ? best.q : e);
  });
  const you = nextSpot();
  if (you) {
    const a = at(scene.us[state.role]), b = at(you);
    lines.unshift(`<path d="M${a}L${b}" stroke="#0c1a36" stroke-width=".95" opacity=".9"/><path d="M${a}L${b}" stroke="#ffd21f" stroke-width=".6"/><circle cx="${b[0]}" cy="${b[1]}" r="1.3" fill="#ffd21f" fill-opacity=".45" stroke="#0c1a36" stroke-width=".18" stroke-dasharray=".5 .35"/>`);
  }
  $('arrows').innerHTML = lines.join('');
  $('numbers').innerHTML = nums.map((q, i) => `<circle cx="${q[0]}" cy="${q[1]}" r=".82" fill="#fff" stroke="${COLOR[state.team]}" stroke-width=".2"/><text x="${q[0]}" y="${q[1] + 0.05}" font-size="1.25" fill="#0c1a36">${i + 1}</text>`).join('');
}

/** Where you go if play 1 happens; null when that is (almost) where you are. */
function nextSpot() {
  if (!plays[0] || (state.team === 'us' && scene.carrier === state.role)) return null;
  const n = after(situation(), plays[0]);
  const spot = n && solve(n).us[state.role];
  return spot && dist(spot, scene.us[state.role]) > 2.8 ? spot : null;
}

let raf = 0, last = 0;
function tick(t) {
  const k = calm.matches ? 1 : 1 - Math.exp(-Math.min(t - last, 50) / 110);
  last = t;
  let moving = false;
  const go = (now, to, f) => {
    if (!now) return to.slice();
    return now.map((v, i) => { const d = to[i] - v; if (Math.abs(d) > 0.02) { moving = true; return v + d * f; } return to[i]; });
  };
  for (const [key, tok] of Object.entries(tokens)) {
    const [team, r] = key.split('-');
    const p = key === 'puck' ? (busy || route[0] || state.puck) : scene[team][r];
    tok.el.style.display = p ? '' : 'none';
    if (!p) { tok.now = null; continue; }
    tok.now = go(tok.now, at(p), key === 'puck' && dragging ? 1 : k);
    if (key === 'puck' && route.length) {
      moving = true;
      const q = at(route[0]);
      if (Math.hypot(tok.now[0] - q[0], tok.now[1] - q[1]) < 2) route.shift();
    }
    tok.el.setAttribute('transform', `translate(${tok.now[0].toFixed(3)} ${tok.now[1].toFixed(3)})`);
  }
  if (!dragging) view = go(view, wantedView(), k);
  svg.setAttribute('viewBox', view.map(v => v.toFixed(3)).join(' '));
  const o = moving || dragging || busy ? 0 : 1;
  $('arrows').style.opacity = o;
  $('numbers').style.opacity = o;
  raf = moving ? requestAnimationFrame(tick) : 0;
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

/* ---------- panel ---------- */

const press = (id, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));

function render() {
  if (state.auto) state.carrier = state.carrier && !dragging ? state.carrier : null;
  const sit = situation();
  if (sit.out[state.team] === state.carrier) sit.carrier = state.carrier = null;
  if (!state.carrier && !dragging) state.auto = true;
  scene = solve(sit);
  plays = suggest(sit, scene);
  press('team', state.team);
  press('zone', zoneOf(state.puck.x));
  press('strength', state.strength);
  press('role', state.role);
  press('level', state.level);
  $('setup').firstChild.textContent = `${{ even: '5 v 5', power: '5 v 4', kill: '4 v 5' }[state.strength]}, ${state.team === 'us' ? 'our' : 'their'} puck, ${zoneOf(state.puck.x)}`;
  $('note').textContent = `${state.level === 'beer' ? 'Beer league shows a safe 1-2-2 forecheck and a simple 2-1-2 power play.' : 'Advanced shows a 2-1-2 forecheck and a 1-3-1 power play.'} Both levels use zone defence with a low centre and a box on the penalty kill. Your coach may want it differently.`;
  press('carrier', state.auto ? 'auto' : scene.carrier);
  $('carrier').querySelectorAll('button').forEach(b => { b.disabled = b.dataset.v === sit.out[state.team]; b.style.opacity = b.disabled ? 0.35 : 1; });
  $('carrier-h').textContent = state.team === 'us' ? 'Who has the puck on my team' : 'Which opponent has the puck';

  const a = advise(sit, scene, state.role), [h, p, s] = $('advice').children;
  h.textContent = a.title;
  p.textContent = a.text;
  s.textContent = a.cover ? `You are in the ${NAMES[a.cover]} spot, because ${a.cover} left it.` : nextSpot() ? 'If play 1 happens, skate to the dashed yellow ring.' : '';

  $('side').classList.toggle('threat', state.team === 'them');
  $('plays-h').textContent = state.team === 'us' ? 'Possible plays (tap to run one)' : 'What they can do (tap to see it)';
  $('plays').innerHTML = plays.map((q, i) => `<li><button data-i="${i}"><b>${i + 1}</b><strong>${q.title}</strong><em>${q.tag}</em><span>${q.why}</span></button></li>`).join('');

  ROLES.forEach(r => {
    const you = r === state.role, el = tokens[`us-${r}`].el;
    el.firstChild.setAttribute('fill', you ? COLOR.you : COLOR.us);
    el.firstChild.setAttribute('stroke', you ? COLOR.ink : '#fff');
    el.firstChild.setAttribute('stroke-width', you ? 0.26 : 0.14);
    el.lastChild.setAttribute('fill', you ? COLOR.ink : '#fff');
  });
  svg.querySelector('#rink').setAttribute('transform', flat() ? '' : 'rotate(-90)');
  if (!dragging) drawArrows();
  $('back').disabled = !past.length;
  try { localStorage.setItem('hockeystance', JSON.stringify(state)); } catch { /* storage is off */ }
  wake();
}

function remember() { past.push(structuredClone(state)); if (past.length > 60) past.shift(); }
function change(patch) { if (busy) return; route = []; remember(); Object.assign(state, patch); render(); }

function run(play) {
  if (busy) return;
  const next = after(situation(), play);
  if (next) {
    change({ puck: next.puck, team: next.team, carrier: next.carrier });
    route = calm.matches ? [] : play.path.slice();
    return;
  }
  busy = { x: play.end.x + Math.sign(play.end.x) * 0.4, y: 0 };
  render();
  setTimeout(() => { busy = false; render(); }, 1100);
}

/* ---------- input ---------- */

$('role').innerHTML = ROLES.map(r => `<button data-v="${r}" aria-label="${NAMES[r]}">${r}</button>`).join('');
$('carrier').innerHTML = '<button data-v="auto">Closest</button>' + $('role').innerHTML;
const pick = (id, f) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset.v); });
pick('role', role => change({ role }));
pick('strength', strength => change({ strength }));
pick('level', level => change({ level }));
pick('team', team => { if (team !== state.team) change({ team, carrier: null, auto: true }); });
pick('zone', z => {
  if (z === zoneOf(state.puck.x)) return;
  const s = state.puck.y > 0 ? 1 : -1;
  change({ puck: { defence: { x: -26, y: s * 10.5 }, neutral: { x: 0, y: s * 9 }, attack: { x: 20, y: s * 11 } }[z], carrier: state.auto ? null : state.carrier });
});
pick('carrier', v => change(v === 'auto' ? { auto: true, carrier: null } : { auto: false, carrier: v }));
$('plays').addEventListener('click', e => { const b = e.target.closest('button'); if (b) run(plays[b.dataset.i]); });
$('back').addEventListener('click', () => { if (past.length && !busy) { route = []; state = past.pop(); render(); } });
$('whole').addEventListener('click', () => { whole = !whole; $('whole').setAttribute('aria-pressed', whole); $('whole').textContent = whole ? 'Zoom in' : 'Whole rink'; wake(); });

// On phones the selectors above the rink fold away. The button keeps a summary of them.
let open = false;
try { open = localStorage.getItem('hockeystance-setup') === 'open'; } catch { /* storage is off */ }
const fold = () => { document.body.classList.toggle('folded', !open); $('setup').setAttribute('aria-expanded', open); };
$('setup').addEventListener('click', () => {
  open = !open;
  fold();
  try { localStorage.setItem('hockeystance-setup', open ? 'open' : 'folded'); } catch { /* storage is off */ }
});
fold();

const pointer = e => {
  const m = svg.getScreenCTM().inverse();
  return ice(e.clientX * m.a + m.e, e.clientY * m.d + m.f);
};
let down = null;
svg.addEventListener('pointerdown', e => {
  if (busy || !e.isPrimary || e.button > 0) return;
  const p = pointer(e), grab = dist(p, state.puck) < 1.7;
  let hit = null;
  if (!grab) for (const t of ['us', 'them']) for (const r of skaters(scene[t])) {
    const d = dist(p, scene[t][r]);
    if (d < 1.9 && (!hit || d < hit.d)) hit = { t, r, d };
  }
  down = { id: e.pointerId, p, hit, x: e.clientX, y: e.clientY, off: grab ? { x: state.puck.x - p.x, y: state.puck.y - p.y } : { x: 0, y: 0 } };
  svg.setPointerCapture(e.pointerId);
  if (!hit) { startDrag(); if (!grab) movePuck(p); }
});
function startDrag() { route = []; remember(); dragging = true; svg.classList.add('drag'); }
function movePuck(p) {
  state.puck = keepOnIce({ x: p.x + down.off.x, y: p.y + down.off.y });
  render();
}
svg.addEventListener('pointermove', e => {
  if (!down || e.pointerId !== down.id) return;
  if (!dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) startDrag();
  if (dragging) movePuck(pointer(e));
});
const up = e => {
  if (!down || e.pointerId !== down.id) return;
  const { hit } = down;
  down = null;
  svg.classList.remove('drag');
  if (dragging) { dragging = null; render(); }
  else if (hit && e.type === 'pointerup' && !(hit.t === state.team && hit.r === scene.carrier)) change({ team: hit.t, carrier: hit.r, puck: keepOnIce(scene[hit.t][hit.r]) });
};
svg.addEventListener('pointerup', up);
svg.addEventListener('pointercancel', up);
svg.addEventListener('keydown', e => {
  const d = { ArrowUp: [0, -1.5], ArrowDown: [0, 1.5], ArrowLeft: [-1.5, 0], ArrowRight: [1.5, 0] }[e.key];
  if (!d) return;
  e.preventDefault();
  const q = at(state.puck);
  change({ puck: keepOnIce(ice(q[0] + d[0], q[1] + d[1])), carrier: state.auto ? null : state.carrier });
});
const relayout = () => { for (const t of Object.values(tokens)) t.now = null; view = null; render(); };
wide.addEventListener('change', relayout);
new ResizeObserver(wake).observe(svg);
render();
