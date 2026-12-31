# HockeyStance

An interactive ice hockey coaching board for new players and coaches. Move the puck and both teams move to where they should stand.

- **Pick your position** (LW, C, RW, LD, RD): you are the yellow player, with a short explanation of your job.
- **Pick the situation**: defence, neutral or attack zone, which team and which player has the puck, 5 v 5, power play or short-handed.
- **Pick a level**: beer league (1-2-2 forecheck, 2-1-2 power play) or advanced (2-1-2 forecheck, 1-3-1 power play).
- **Pick the rink**: NHL (200 x 85 ft) or IIHF (60 x 30 m). Everyone keeps the same place relative to the lines and the boards.
- **English or German**: follows the browser at the first visit. The short position names stay English.
- **Drag the puck** anywhere, or tap a player to give them the puck.
- **Possible plays**: numbered passes (dashed), skating lanes (wavy), shots (double line) and dump-outs (dotted). Tap one to run it and see how everyone moves. Undo steps back. From your own corner they are the standard breakouts: up, over, wheel, reverse and rim.
- On a phone, the selectors above the rink fold away behind a button that shows the current choices.

Works on phones, tablets and desktop. No build step, no dependencies, no tracking.

## Run it

```
npm start     # serves the folder, open the printed address
npm test      # checks positions, offside, spacing and plays (Node 22+)
```

## How it is built

| File | What it does |
| --- | --- |
| `js/formations.js` | Where everyone stands. Tables of positions in metres, interpolated for any puck position |
| `js/plays.js` | Rates passes, skating lanes, shots and safe plays |
| `js/advice.js` | The text for each position in each situation |
| `js/rinks.js` | The two rink sizes, and how a point moves from one to the other |
| `js/i18n.js` | The German text for every English text |
| `js/app.js` | Drawing, dragging and buttons |

To teach a different system, change the numbers in `js/formations.js` the matching text in `js/advice.js` and its German version in `js/i18n.js`. The tests fail if a German text is missing. Positions are always written for the 60 x 30 m rink.

Both levels use zone defence with a low centre, one forward who stays high in the attack zone, and a box penalty kill. They differ in the forecheck (`ONE_TWO_TWO`) and the power play (`POWER_212`, `POWER_131`).
