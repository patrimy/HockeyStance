// What each position should do, by situation. Keys: C, then W/D plus
// s (puck on your side), w (puck on the far side) or m (puck in the middle).

const TEXT = {
  ownWith: {
    C: ['Support low in the middle', 'Stay below the puck and close enough for a short pass. Skate up only once your team has control.'],
    Ws: ['On the boards at the half wall', 'Give your defender an easy pass. Face the ice, so you see who is coming.'],
    Ww: ['High in the middle, ready to go', 'Slide in towards the centre. You are the pass that beats their forecheck.'],
    Wm: ['Wide on your boards', 'Stay on your own half wall, so the puck can leave on either side.'],
    Ds: ['Get to the puck first', 'Look over your shoulder before you get there, then move the puck quickly.'],
    Dw: ['Far side of the net', 'Be the escape pass. If the puck is lost, you protect the front of the net.'],
    Dm: ['Give an option beside the net', 'Stay level with or behind the puck, so there is always a safe pass.'],
  },
  ownNoLow: {
    C: ['Help low, between puck and net', 'Support your defender in the corner and take the attacker nearest the slot.'],
    Ws: ['Cover the point on your side', 'Stand between their defender and your net, and block the pass back to the blue line.'],
    Ww: ['Drop into the high slot', 'Sag towards the middle. From there you still reach your point if the puck goes across.'],
    Wm: ['Protect the slot', 'Come in close and keep your stick on the ice in the passing lane.'],
    Ds: ['Pressure the puck', 'Go to the puck carrier from the net side. Steer them to the boards, do not dive in.'],
    Dw: ['Front of the net', 'Do not chase into the corner. Stay with the attacker in front and tie up their stick.'],
    Dm: ['Guard your post', 'Do not follow behind the net. Let them come out to you.'],
  },
  ownNoHigh: {
    C: ['Cover the middle of the slot', 'Stay between the puck and the net, and take their centre.'],
    Ws: ['Close down the point', 'Go out in the shooting lane, stick on the ice, so the shot cannot get through.'],
    Ww: ['Middle of the zone, high', 'Close the pass across. If the puck goes to your point, you go out.'],
    Wm: ['High in the lane', 'One winger pressures the puck, the other stays inside. Block the shooting lane.'],
    Ds: ['Take the forward on your side', 'Stay net side of the winger low in the circle.'],
    Dw: ['Front of the net', 'Clear the view for your goalie and take the stick of anyone looking for a rebound.'],
    Dm: ['Net front on your side', 'Box out: keep your body between the attacker and the net.'],
  },
  rushNo: {
    C: ['Backcheck through the middle', 'Come back hard, inside the dots, and pick up their next open player.'],
    Ws: ['Chase back on the inside', 'Skate for the net, not for the puck. That takes away the pass to the middle.'],
    Ww: ['Backcheck with your winger', 'Find their far-side winger and stay between them and the net.'],
    Wm: ['Backcheck your lane', 'Skate back with the winger on your side until you reach the slot.'],
    Ds: ['Keep a tight gap', 'Skate backwards just inside the dots, close enough that they cannot cut in, and steer them to the boards.'],
    Dw: ['Hold the middle', 'Watch the pass across and protect the front of your net first.'],
    Dm: ['Stay between the dots', 'Keep the rush wide. The two defenders stay together and close the middle.'],
  },
  neuWith: {
    C: ['Close support in the middle', 'Offer a short pass and carry speed through the centre.'],
    Ws: ['Wide on your boards', 'Stretch their defence with speed, but stay behind the puck at the blue line.'],
    Ww: ['Wide on the far side', 'Keep your width and time it: the puck must cross the blue line before you do.'],
    Wm: ['Wide and moving', 'Stay near the boards so their defenders have to spread out.'],
    Ds: ['Follow behind the puck', 'You are the safe pass back when the way ahead is closed.'],
    Dw: ['Cover the middle behind the play', 'Stay a bit deeper than your partner, ready if the puck is lost.'],
    Dm: ['Follow a few metres behind', 'Close the gap to the forwards, so the team moves up together.'],
  },
  neuNo: {
    C: ['First on the puck', 'Come at an angle and take the middle away, so they must go to the boards.'],
    Ws: ['Close the boards', 'Be ahead of the puck on the wall, so the easy way up is blocked.'],
    Ww: ['Pinch into the middle', 'Leave the far boards open and take away the pass through the centre.'],
    Wm: ['Hold your lane', 'Stay level with your other winger and block the pass to the outside.'],
    Ds: ['Close the gap', 'Step up towards your blue line. Do not back in and give them free ice.'],
    Dw: ['Middle, a little deeper', 'Cover the long pass behind your partner.'],
    Dm: ['Side by side at the blue line', 'Stay between the dots and make them play the puck wide.'],
  },
  attWithLow: {
    C: ['Stay high in the slot', 'Wait near the top of the circles. You are open for a shot, and the first forward back if they win the puck.'],
    Ws: ['Work the puck low', 'Protect it with your body and look for the slot first, the point second.'],
    Ww: ['Front of the net', 'Block the goalie\'s view, stick on the ice, ready for rebounds.'],
    Wm: ['Beside the net, in the circle', 'Be ready to shoot as soon as the pass comes out.'],
    Ds: ['At the blue line on your side', 'Keep the puck in and be ready to shoot. Go deeper only if you are sure to get there first.'],
    Dw: ['Middle of the blue line', 'Be open for the pass across. You are also the first one back.'],
    Dm: ['On the blue line', 'Spread out from your partner and stay ready to go back.'],
  },
  attWithHigh: {
    C: ['In the slot', 'Find open ice between their defenders, stick ready for a tip or a quick shot.'],
    Ws: ['Low in the circle on your side', 'Give the point an option down the boards and be ready for the rebound.'],
    Ww: ['Front of the net', 'Stand where the goalie wants to look. Tip the shot, find the rebound.'],
    Wm: ['Beside the net', 'Attack the net from your side as soon as the shot is taken.'],
    Ds: ['With the puck at the point', 'Move sideways to open the lane, then get the shot through.'],
    Dw: ['Across the blue line', 'Offer the pass across, but stay ready to go back.'],
    Dm: ['On the blue line', 'Stay far enough from your partner that one opponent cannot cover both.'],
  },
  attRush: {
    C: ['Come in as the third forward', 'Stay a few metres behind the puck, in the middle. You are open for the drop pass and first back if it goes wrong.'],
    Ws: ['Attack wide', 'Use your speed on the outside, then cut in or stop and look for the next wave.'],
    Ww: ['Drive to the far post', 'Go hard to the net. That pushes their defenders back and opens the ice behind you.'],
    Wm: ['Fill your lane wide', 'Stay level with the puck and give a target on the outside.'],
    Ds: ['Join as the next wave', 'Follow the rush up to the blue line for a drop pass.'],
    Dw: ['Stay back in the middle', 'You are the safety if the puck turns over.'],
    Dm: ['Follow up to the blue line', 'Stay behind the play and hold the line.'],
  },
  // 2-1-2 forecheck. ONE_TWO_TWO below replaces it at beer league level.
  attNo: {
    C: ['Second forward: take the next pass', 'Read your winger. Close the way to the net and to their other defender.'],
    Ws: ['First forward: pressure the puck', 'Come at an angle and finish on the puck carrier. Make them hurry.'],
    Ww: ['Third forward: stay high in the slot', 'You stop the pass through the middle, come back first, and cover the blue line when a defender steps up.'],
    Wm: ['Pressure from your side', 'Take away one side of the net, so they can only go one way.'],
    Ds: ['Hold the blue line on your side', 'Step down the boards only if you are sure to get the puck.'],
    Dw: ['Middle of the blue line', 'Stay behind your partner and be ready to skate back.'],
    Dm: ['Hold the blue line together', 'Stay between the dots and watch for the long pass.'],
  },
};
// 1-2-2 forecheck: one goes in, two wait higher up, the defenders hold the line.
const ONE_TWO_TWO = {
  C: ['First forward: steer the puck', 'Come at an angle and take the middle away, so they must use the boards. Do not chase behind the net.'],
  Ws: ['Close the boards', 'Wait on the wall near the top of the circle. The pass up to their winger is yours.'],
  Ww: ['Stay high in the middle', 'Take away the pass through the centre. Cover the blue line when a defender steps up.'],
  Wm: ['Wait high on your side', 'Stay near the top of the circle and read which way they come out.'],
  Ds: ['Hold the blue line on your side', 'Step down the boards only if the puck is clearly yours and a forward covers for you.'],
  Dw: TEXT.attNo.Dw,
  Dm: TEXT.attNo.Dm,
};
// Penalty kill without the puck (F = forward, D = defender).
const KILL = {
  own: {
    Fs: ['Top of the box, on the puck side', 'Go at the puck only when they bobble it. Otherwise stay in the lane, stick on the ice.'],
    Fw: ['Top of the box, in the middle', 'Block the pass through the slot. Move out when the puck goes to your side.'],
    Fm: ['Top of the box', 'Stay between the point and the net. One goes out, the other covers the middle.'],
    Ds: ['Bottom of the box, on the puck side', 'Keep them outside. Pressure in the corner only if you are sure to win it.'],
    Dw: ['Front of the net', 'Take the stick of the player in front and watch the pass to the back post.'],
    Dm: ['Net front on your side', 'Stay tight, block the pass across and let your goalie see the puck.'],
  },
  out: {
    Fs: ['Steer the puck carrier', 'Come at an angle and slow them down. Do not get caught too deep.'],
    Fw: ['Second forward, in the middle', 'Stay behind your partner and take away the centre of the ice.'],
    Fm: ['Slow them down through the middle', 'One pressures, one stays back. Make them go wide.'],
    Ds: ['Stay back on your side', 'With one player less you never gamble. Meet them at your blue line.'],
    Dw: ['Stay back in the middle', 'Watch for the long pass and protect the centre.'],
    Dm: ['Stand up at your blue line', 'Stay together and force them to dump the puck in.'],
  },
};
// Power play set up in the attack zone. Everyone keeps one job on both sides of the ice.
const POWER_212 = {
  C: ['In the slot, inside their box', 'Find the hole between their four players. Shoot at once, or tip the shot from the point.'],
  Ws: ['Run it from the boards', 'You have time. Look at the slot first, then the point, then the pass behind the net.'],
  Ww: ['Far side of the net', 'Wait near the back post. The pass across and the rebound are yours.'],
  Wm: ['Beside the net on your side', 'Stay open for the pass and be ready to shoot at once.'],
  Ds: ['At the point on your side', 'You are the easy pass back. Shoot low when the lane is open, or move the puck across.'],
  Dw: ['At the other point', 'Be open for the pass across the blue line. You are also the first one back.'],
  Dm: ['At the point on your side', 'Stay far from your partner, so one player cannot cover both of you.'],
};
// 1-3-1, by job: DL on top, WL and DR on the flanks, WR at the net.
const FLANK = {
  s: ['Run it from the half wall', 'You have time. Draw a player towards you, then use the pass that opens.'],
  w: ['Far-side flank', 'Wait at the circle, ready to shoot. The pass across to you is the best chance to score.'],
  m: ['On your flank, ready to shoot', 'Stay level with the circle and give a target for the one-timer.'],
};
const POWER_131 = {
  C: ['In the middle of the box', 'Find the hole between their four players. Shoot at once, or pass it straight on.'],
  WL: FLANK,
  WR: ['Front of the net', 'Take the goalie\'s eyes away, tip shots and grab rebounds.'],
  DL: ['Top of the 1-3-1', 'Keep the puck moving from side to side and shoot when the lane is open. You are the first one back.'],
  DR: FLANK,
};
// F3 is the centre when the puck is behind their net or in the middle.
const HIGH_CENTRE = ['Stay high in the slot', 'Both wingers are deep, so you cover the middle and come back first.'];

function situation(x, has, carrier) {
  const rush = carrier[0] !== 'D';
  if (x < -7.5) return has ? 'ownWith' : x < -16 ? 'ownNoLow' : rush ? 'rushNo' : 'ownNoHigh';
  if (x <= 7.5) return has ? 'neuWith' : 'neuNo';
  return !has ? 'attNo' : x > 16 ? 'attWithLow' : rush ? 'attRush' : 'attWithHigh';
}

/** What the "us" player in this role should do now: { title, text, cover }. */
export function advise({ puck, team, out = {}, level = 'beer' }, scene, role) {
  const has = team === 'us';
  if (has && scene.carrier === role) return { title: 'You have the puck', text: 'Head up before you move it. The numbered plays are your best options here.' };
  const killing = !has && out.us;
  // A short-handed centre fills in for the missing winger.
  const slot = has ? scene.slots[role] : killing && role === 'C' ? out.us : role;
  const where = Math.abs(puck.y) < 4 ? 'm' : (puck.y < 0) === (slot[1] === 'L') ? 's' : 'w';
  const key = slot === 'C' ? 'C' : slot[0] + where, advanced = level === 'advanced';
  const sit = situation(puck.x, has, scene.carrier);
  const entry = killing ? KILL[puck.x < -7.5 ? 'own' : 'out'][key.replace('W', 'F')]
    : has && out.them && (sit === 'attWithLow' || sit === 'attWithHigh') ? (advanced ? POWER_131[slot][where] || POWER_131[slot] : POWER_212[key])
    : sit === 'attNo' && !advanced ? ONE_TWO_TWO[key]
    : key === 'C' && sit === 'attNo' && Math.abs(puck.y) < 4 ? HIGH_CENTRE : TEXT[sit][key];
  const [title, text] = entry;
  return { title, text, cover: slot === role || killing ? null : slot };
}
