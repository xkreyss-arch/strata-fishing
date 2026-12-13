// The fight is read, not mashed. Each fish telegraphs its next pull —
// GIVE LINE (←) when it runs, HOLD (→) when it shakes — and the player
// answers the telegraph. Right reads drain stamina; wrong reads load the
// line toward snapping. This module owns that state machine.
export const READ_WINDOW = 1.15; // seconds to answer a telegraph

export function newFight(species, rng) {
  return {
    species,
    stamina: 1,
    tension: 0.42,
    pattern: species.pull.slice(),
    step: 0,
    stage: 1, // 2 = second wind: pattern grows, window shrinks
    window: READ_WINDOW * species.window,
    phase: 'telegraph', // telegraph -> resolve -> telegraph ... -> caught|snapped|escaped
    timer: READ_WINDOW * species.window,
    lastRead: null, // 'right' | 'wrong' | 'late'
    flash: 0,
    rng,
  };
}

export function currentTell(fight) {
  return fight.pattern[fight.step % fight.pattern.length];
}

// Answer with 'give' or 'hold'. Returns 'right' or 'wrong'.
export function answer(fight, choice) {
  const tell = currentTell(fight);
  const right = choice === tell;
  fight.lastRead = right ? 'right' : 'wrong';
  fight.flash = 0.45;
  if (right) {
    fight.stamina -= 1 / (fight.pattern.length + 2);
    fight.tension = Math.max(0.18, fight.tension - 0.16);
  } else {
    fight.tension += 0.30 * fight.species.load;
    fight.stamina -= 0.02;
  }
  advance(fight);
  return fight.lastRead;
}

export function tickFight(fight, dt) {
  fight.flash = Math.max(0, fight.flash - dt);
  if (fight.phase !== 'telegraph') return null;
  fight.timer -= dt;
  // tension creeps up while you hesitate
  fight.tension = Math.min(1.05, fight.tension + dt * 0.055);
  if (fight.tension >= 1) { fight.phase = 'snapped'; return 'snapped'; }
  if (fight.timer <= 0) {
    fight.lastRead = 'late';
    fight.flash = 0.45;
    fight.tension += 0.22 * fight.species.load;
    advance(fight);
    return 'late';
  }
  return null;
}

function advance(fight) {
  fight.step += 1;
  // Second wind: below half stamina the fish adds a pull to its pattern
  // and answers come faster — the fight changes shape mid-way.
  if (fight.stage === 1 && fight.stamina <= 0.45 && fight.stamina > 0) {
    fight.stage = 2;
    fight.pattern = [...fight.pattern, fight.pattern[0]];
    fight.window *= 0.8;
    fight.tension = Math.min(0.92, fight.tension + 0.12);
  }
  fight.timer = fight.window;
  if (fight.tension >= 1) fight.phase = 'snapped';
  else if (fight.stamina <= 0) fight.phase = 'caught';
}

// Snap risk as a readable percentage for the HUD.
export function snapRisk(fight) {
  return Math.round(Math.max(0, Math.min(99, (fight.tension - 0.35) * 150)));
}
