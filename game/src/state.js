// Puzzle state for Spin Cycle at 3AM. No DOM in here on purpose:
// the browser UI calls act(), and so does the headless playthrough test.
//
// The chain, start to finish:
//   basket -> token -> washer 3 -> brass key -> desk drawer -> screwdriver
//   screwdriver -> vent plate screws -> chain lock off the door
//   dryer dial set to the DRY price on the board -> iron door key
//   keypad code is the board again, WASH then DRY -> keypad lock off
//   iron key in the door, all three locks open -> click the door, you're out

export const DOOR_CODE = '2540';
export const DRYER_HEAT = 40;
export const DIAL_STEPS = [0, 20, 40, 60, 80];

export function createGame() {
  return {
    startedAt: Date.now(),
    moves: 0,
    hints: 0,
    wrongCodes: 0,
    message: "3:04 a.m. The night guy locked up with you still inside. Typical.",
    panel: null, // 'keypad' | 'dryer' | null
    keypadEntry: '',
    dialIndex: 0,
    inventory: [], // 'token' | 'brassKey' | 'screwdriver' | 'ironKey'
    flags: {
      basketSearched: false,
      washerDone: false,
      washerRunningUntil: 0,
      drawerOpen: false,
      ventOpen: false,
      dryerOpen: false,
      chainOff: false,
      keypadOff: false,
      keyTurned: false,
      noteRead: false,
      posterRead: false,
    },
    won: false,
    wonInSeconds: 0,
  };
}

export function has(game, item) {
  return game.inventory.includes(item);
}

function say(game, text) {
  game.message = text;
  return text;
}

function give(game, item) {
  if (!has(game, item)) game.inventory.push(item);
}

export function locksOpen(game) {
  const f = game.flags;
  return (f.chainOff ? 1 : 0) + (f.keypadOff ? 1 : 0) + (f.keyTurned ? 1 : 0);
}

const HINTS = [
  "Start with the laundry basket by washer 1. People leave stuff in pockets.",
  "That token fits washer 3. The one with the shirt still in it.",
  "Brass key, brass lock. The desk drawer, probably.",
  "Screwdriver, four screws, that vent plate up by the door. The chain is screwed to it, look closer.",
  "Dryer wants a heat setting. The price board has been staring at you the whole time.",
  "Keypad code is on the board too. Wash price, then dry price. Four numbers.",
  "Iron key in the door. Turn it, then just open the thing.",
];

export function hintFor(game) {
  const f = game.flags;
  if (game.won) return 'You are already out. Go home, it is late.';
  if (!f.basketSearched) return HINTS[0];
  if (!f.washerDone) return HINTS[1];
  if (!f.drawerOpen) return HINTS[2];
  if (!f.chainOff) return HINTS[3];
  if (!f.dryerOpen) return HINTS[4];
  if (!f.keypadOff) return HINTS[5];
  return HINTS[6];
}

// One entry point for every click / key. Returns the message shown to the player.
export function act(game, action, arg) {
  if (game.won && action !== 'restart') return say(game, 'Out. Rain, wet socks, freedom.');
  game.moves += 1;
  const f = game.flags;

  switch (action) {
    case 'restart': {
      const fresh = createGame();
      Object.assign(game, fresh);
      return say(game, fresh.message);
    }
    case 'hint':
      game.hints += 1;
      return say(game, hintFor(game));
    case 'poster':
      f.posterRead = true;
      return say(game, 'Price board, hand-painted: WASH 25, DRY 40, FOLD 15. Somebody underlined 25 and 40 twice.');
    case 'clock':
      return say(game, 'Wall clock says 2:47 and has said 2:47 for a while now. Battery is dead.');
    case 'note':
      f.noteRead = true;
      return say(game, "Sticky note on the desk: 'door code = board prices, wash then dry. stop texting me at 3am - Rudi'");
    case 'basket': {
      if (f.basketSearched) return say(game, 'Just damp towels now. One smells like soup.');
      f.basketSearched = true;
      give(game, 'token');
      return say(game, 'Under a wet hoodie: a laundry token. Still warm. Gross, but yours now.');
    }
    case 'washer': {
      if (f.washerDone) return say(game, 'Washer 3 is empty. The shirt came out smelling like fake lemons.');
      if (!has(game, 'token')) return say(game, 'Washer 3 has a shirt in it and wants a token first. 25 on the board, remember.');
      game.inventory = game.inventory.filter((i) => i !== 'token');
      f.washerDone = true;
      f.washerRunningUntil = Date.now() + 2600;
      give(game, 'brassKey');
      return say(game, 'Token in, drum turns, shirt slaps the glass... and a brass key drops out of the shirt pocket. Nice.');
    }
    case 'drawer': {
      if (f.drawerOpen) return say(game, 'Drawer is open. Receipts, dead batteries, one mint.');
      if (!has(game, 'brassKey')) return say(game, 'Desk drawer is locked. Small brass lock, the cheap kind.');
      f.drawerOpen = true;
      give(game, 'screwdriver');
      return say(game, 'Brass key fits. Inside: a screwdriver and about forty rubber bands. Took the screwdriver.');
    }
    case 'vent': {
      if (f.chainOff) return say(game, 'Vent plate is off. Dust, a dead moth, nothing else.');
      if (!has(game, 'screwdriver')) return say(game, 'Vent plate, four flat screws. And look - the door chain is bolted to this same plate.');
      f.ventOpen = true;
      f.chainOff = true;
      return say(game, 'Four screws out, plate down, and the door chain comes with it. One lock gone.');
    }
    case 'dryer':
      game.panel = 'dryer';
      return say(game, f.dryerOpen ? 'Dryer is open and empty.' : 'Dryer dial clicks through heat settings. Pick one, hit START.');
    case 'dial':
      game.dialIndex = (game.dialIndex + 1) % DIAL_STEPS.length;
      return say(game, 'Dial clicks to ' + DIAL_STEPS[game.dialIndex] + '.');
    case 'dialSet': {
      const i = DIAL_STEPS.indexOf(arg);
      if (i >= 0) game.dialIndex = i;
      return say(game, 'Dial set to ' + DIAL_STEPS[game.dialIndex] + '.');
    }
    case 'dryerStart': {
      if (f.dryerOpen) return say(game, 'Already open. Nothing left in there but lint.');
      if (DIAL_STEPS[game.dialIndex] !== DRYER_HEAT) {
        return say(game, 'BUZZ. Wrong heat, dryer refuses. The board says DRY 40, maybe that is not just a price.');
      }
      f.dryerOpen = true;
      give(game, 'ironKey');
      game.panel = null;
      return say(game, 'Clunk. Dryer pops open and there is a heavy iron key in the lint tray. That is a door key if I ever saw one.');
    }
    case 'keypad':
      game.panel = 'keypad';
      game.keypadEntry = '';
      return say(game, f.keypadOff ? 'Keypad lock is already off. Green light, no beeping.' : 'Keypad wants four numbers. Rudi and his sticky note, honestly.');
    case 'digit': {
      if (game.panel !== 'keypad') game.panel = 'keypad';
      if (f.keypadOff) return say(game, 'It is already unlocked. Stop poking it.');
      game.keypadEntry = (game.keypadEntry + String(arg)).slice(0, 4);
      if (game.keypadEntry.length < 4) return say(game, 'Keypad: ' + game.keypadEntry.padEnd(4, '-'));
      if (game.keypadEntry === DOOR_CODE) {
        f.keypadOff = true;
        game.keypadEntry = '';
        game.panel = null;
        return say(game, 'Beep beep, green light. Keypad lock is off. Two down.');
      }
      game.wrongCodes += 1;
      const tried = game.keypadEntry;
      game.keypadEntry = '';
      return say(game, 'BZZT. ' + tried + ' is wrong. Board prices, wash then dry. It is right there on the wall.');
    }
    case 'keypadClear':
      game.keypadEntry = '';
      return say(game, 'Cleared. Four numbers, wash then dry.');
    case 'closePanel':
      game.panel = null;
      return say(game, 'Back to the room. Rain is getting louder on the awning.');
    case 'door': {
      if (!f.keyTurned) {
        if (!has(game, 'ironKey')) {
          const left = 3 - locksOpen(game);
          return say(game, 'Door will not budge. ' + left + ' lock' + (left === 1 ? '' : 's') + ' still on it: chain, keypad, and a big iron keyhole.');
        }
        f.keyTurned = true;
        if (locksOpen(game) === 3) return winGame(game);
        return say(game, 'Iron key turns with a heavy clunk. Still held by ' + (3 - locksOpen(game)) + ' more lock(s).');
      }
      if (locksOpen(game) === 3) return winGame(game);
      return say(game, 'Key is turned but something else is still holding it shut.');
    }
    case 'mop':
      return say(game, 'Mop bucket. Water from Tuesday, probably. Nope.');
    case 'shelf':
      return say(game, 'Detergent, bleach, a bottle with no label that nobody should touch.');
    default:
      return say(game, 'Nothing useful there.');
  }
}

function winGame(game) {
  game.won = true;
  game.panel = null;
  game.wonInSeconds = Math.max(1, Math.round((Date.now() - game.startedAt) / 1000));
  return say(game, 'Door swings open. Wet street, one motorbike going past, and you are OUT.');
}

// Screenshot / demo states, reached with ?shot=... - same act() calls a player makes.
export function applyShotState(game, shot) {
  if (shot === 'play') {
    act(game, 'basket'); act(game, 'washer'); act(game, 'drawer'); act(game, 'vent');
    act(game, 'poster');
    game.message = 'Chain is off. Dryer and keypad still to go.';
  } else if (shot === 'keypad') {
    act(game, 'basket'); act(game, 'washer'); act(game, 'drawer'); act(game, 'vent');
    act(game, 'dryer'); act(game, 'dialSet', 40); act(game, 'dryerStart');
    act(game, 'keypad'); act(game, 'digit', '2'); act(game, 'digit', '5');
    game.message = 'Keypad wants four numbers. Wash 25, dry 40, it is on the board.';
  } else if (shot === 'dryer') {
    act(game, 'basket'); act(game, 'washer'); act(game, 'drawer');
    act(game, 'dryer'); act(game, 'dialSet', 40);
    game.message = 'Dryer dial at 40. Same number as DRY on the price board.';
  } else if (shot === 'end') {
    act(game, 'basket'); act(game, 'washer'); act(game, 'drawer'); act(game, 'vent');
    act(game, 'dryer'); act(game, 'dialSet', 40); act(game, 'dryerStart');
    act(game, 'keypad');
    for (const d of DOOR_CODE) act(game, 'digit', d);
    act(game, 'door');
  }
  return game;
}
