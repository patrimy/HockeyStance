// The two rink sizes, in metres from the centre spot.
//
// The model (formations.js, plays.js) always thinks on the 60 x 30 m rink. The
// app moves every point to the rink on screen with warp(), so a player keeps the
// same place relative to the lines, the goals and the boards on both sizes.
//
// x, y: half length and width. r: corner radius. goal, blue: the lines.
// spot: end-zone face-off spots. near: neutral-zone spots. circle: radius.
// trapezoid: half width behind the net at the goal line and at the boards.
// token: size of the players, a little smaller where there is less ice.

export const RINKS = {
  // IIHF allows a width of 26 to 30 m. 30 m is the classic European rink.
  iihf: { x: 30, y: 15, r: 8.5, goal: 26, blue: 7.5, spot: [20, 7], near: 6, circle: 4.5, token: 1 },
  // 200 x 85 ft.
  nhl: { x: 30.48, y: 12.95, r: 8.53, goal: 27.13, blue: 7.62, spot: [21.03, 6.71], near: 6.1, circle: 4.57, trapezoid: [3.35, 4.27], token: 0.9 },
};

/** Half the width of the ice at this x, smaller in the rounded corners. */
export function halfWidth(rink, x) {
  const dx = Math.abs(x) - (rink.x - rink.r);
  return dx <= 0 ? rink.y : rink.y - rink.r + Math.sqrt(Math.max(0, rink.r ** 2 - dx ** 2));
}

/** The same spot on another rink: lines stay on lines, boards on boards. */
export function warp(p, from, to) {
  if (from === to) return p;
  const a = [0, from.blue, from.goal, from.x], b = [0, to.blue, to.goal, to.x], ax = Math.abs(p.x);
  const i = ax <= a[1] ? 0 : ax <= a[2] ? 1 : 2;
  const x = Math.sign(p.x) * (b[i] + (ax - a[i]) * (b[i + 1] - b[i]) / (a[i + 1] - a[i]));
  return { x, y: p.y * halfWidth(to, x) / halfWidth(from, p.x) };
}
