// world.js — the world of The Last Light: scenes, hotspots, items and the
// story logic. One job: WHAT the player can do and what happens when they
// do it. Rendering lives in render.js, input in input.js.
//
// Story: Mara, apprentice keeper at Tanjung Bay lighthouse. A storm night,
// the great lamp is out, and the ship SS Pelangi is steering for the rocks.
// Relight the lamp: find the brass key, open the drawer for the flint,
// take the oil, wipe the lens, pour the oil, strike the spark.
//
// Puzzles are solved from the story, not by combining everything with
// everything: each hotspot tells you what it needs, and the right item
// answers at once. Tomas the old keeper remembers what you have done and
// his lines change as you progress.

import { ITEMS } from './config.js';

// --- Dialogue -------------------------------------------------------------
// Tomas remembers: his lines depend on the flags the player has earned.
export function tomasLines(g) {
  const f = g.flags;
  if (f.lampLit) return [{ speaker: 'Tomas', text: 'There she blows — the beam is back! The Pelangi is turning away. You did it, Mara. You are a keeper now.' }];
  if (f.gateOpen) return [{ speaker: 'Tomas', text: 'The gate is open. Up the stairs, Mara — wipe the lens, pour the oil, then strike the flint. The ship is counting on you.' }];
  if (f.gotFlint && f.gotOil) return [{ speaker: 'Tomas', text: 'Flint and oil — good. The brass key opens the gate too. Go, before the storm eats the light for good.' }];
  if (f.gotFlint) return [{ speaker: 'Tomas', text: 'The striker! Now the oil can on the shelf, and mind the lens — a dirty lens swallows half the light.' }];
  if (f.gotKey) return [{ speaker: 'Tomas', text: 'You found the key! It opens my drawer — the flint striker sleeps in there. And take the oil can from the shelf.' }];
  if (f.talkedTomas === 0) return [
    { speaker: 'Tomas', text: 'Mara! The great lamp is out and the Pelangi is coming in blind. We relight it tonight, or the rocks will have her.' },
    { speaker: 'Mara', text: 'What do I need, Tomas?' },
    { speaker: 'Tomas', text: 'My brass key is somewhere in this room — I hid it under the rug, like a fool. It opens the drawer, and the gate outside. The flint is in the drawer, the oil is on the shelf.' },
  ];
  return [{ speaker: 'Tomas', text: 'The brass key, Mara — under the rug. The drawer, the flint, the oil. Then the gate, then the lamp. Quick now.' }];
}

export function ravenLines(g) {
  if (!g.flags.ravenMet) return [{ speaker: 'Raven', text: 'KRAA! The bird hops aside, unimpressed. It has watched a hundred storms from this post.' }];
  return [{ speaker: 'Raven', text: 'Kraa. (It tilts its head at the lighthouse, as if to say: hurry.)' }];
}

// --- Hotspots -------------------------------------------------------------
// A hotspot: { id, x, y, rx, ry, label, look, use(g, item) -> 'handled'|'hint' }
// x,y is the ellipse centre in scene space; rx,ry its radii. `use` runs
// after Mara walks to the hotspot. `item` is the selected inventory item
// (or null). Returning 'hint' means "show the look text instead".

function hotspot(id, x, y, rx, ry, label, look, use) {
  return { id, x, y, rx, ry, label, look, use };
}

export const SCENES = {
  cottage: {
    name: 'Keeper\u2019s Cottage',
    floorY: 600,
    spawnX: 640,
    hotspots: [
      hotspot('rug', 330, 585, 130, 28, 'Worn rug', 'A rug older than I am. One corner curls up, as if something was slipped under it.',
        (g) => {
          if (g.flags.gotKey) { g.say('Mara', 'Just the rug now. The key is in my pocket.'); return 'handled'; }
          g.flags.gotKey = true;
          g.addItem('key');
          g.puzzleSolved('key');
          g.say('Mara', 'Under the rug — the brass key! Tomas really did hide it here.');
          return 'handled';
        }),
      hotspot('drawer', 905, 470, 95, 85, 'Locked drawer', 'Tomas\u2019s drawer. The brass lock is small but stubborn.',
        (g, item) => {
          if (g.flags.gotFlint) { g.say('Mara', 'The drawer is open and empty now.'); return 'handled'; }
          if (!g.flags.gotKey) { g.say('Mara', 'Locked. I need the keeper\u2019s brass key.'); return 'handled'; }
          if (item === 'key' || g.hasItem('key')) {
            g.flags.drawerOpen = true;
            g.flags.gotFlint = true;
            g.addItem('flint');
            g.puzzleSolved('drawer');
            g.say('Mara', 'The key turns! Inside: the flint striker, still warm from Tomas\u2019s pocket.');
            return 'handled';
          }
          g.say('Mara', 'Locked. The brass key would open it — select it first, then click the drawer.');
          return 'handled';
        }),
      hotspot('shelf', 1080, 330, 90, 70, 'Shelf — oil can', 'A shelf of jars, ropes and one dented oil can, half full.',
        (g) => {
          if (g.flags.gotOil) { g.say('Mara', 'Only jars and rope left on the shelf.'); return 'handled'; }
          g.flags.gotOil = true;
          g.addItem('oil');
          g.puzzleSolved('oil');
          g.say('Mara', 'The oil can — half full. Enough for one good light.');
          return 'handled';
        }),
      hotspot('table', 620, 500, 110, 60, 'Table — cloth', 'A pine table. A folded cleaning cloth lies beside a cold mug of tea.',
        (g) => {
          if (g.flags.gotCloth) { g.say('Mara', 'Just the cold tea now. Tomas never finishes it.'); return 'handled'; }
          g.flags.gotCloth = true;
          g.addItem('cloth');
          g.puzzleSolved('cloth');
          g.say('Mara', 'A clean cloth. The great lens will need this — Tomas says a dirty lens swallows half the light.');
          return 'handled';
        }),
      hotspot('tomas', 180, 470, 75, 130, 'Old Tomas', 'Old Tomas, keeper of this light for forty years. His lantern never leaves his side.',
        (g) => {
          g.flags.talkedTomas += 1;
          g.sayQueue(tomasLines(g));
          return 'handled';
        }),
      hotspot('window', 640, 300, 120, 110, 'Storm window', 'Rain hammers the glass. Far out, past the black water, a ship\u2019s lights crawl toward the bay.',
        (g) => {
          g.say('Mara', 'That\u2019s the Pelangi out there. If the lamp stays dark, the rocks will have her.');
          return 'handled';
        }),
      hotspot('door', 1215, 470, 55, 130, 'Door — cliff path', 'The door to the cliff path. The storm is shouting through the cracks.',
        (g) => {
          g.goToScene('cliff');
          return 'handled';
        }),
    ],
  },

  cliff: {
    name: 'Cliff Path',
    floorY: 600,
    spawnX: 120,
    hotspots: [
      hotspot('gate', 1060, 460, 90, 130, 'Rusty gate', 'The iron gate to the lighthouse stairs. Its padlock is crusted with salt.',
        (g, item) => {
          if (g.flags.gateOpen) { g.goToScene('lamp'); return 'handled'; }
          if (!g.flags.gotKey) { g.say('Mara', 'Padlocked. The keeper\u2019s brass key would open it.'); return 'handled'; }
          if (item === 'key' || g.hasItem('key')) {
            g.flags.gateOpen = true;
            g.puzzleSolved('gate');
            g.say('Mara', 'The key turns with a squeal — the gate is open! Up the stairs to the lamp room.');
            return 'handled';
          }
          g.say('Mara', 'Padlocked. Select the brass key first, then click the gate.');
          return 'handled';
        }),
      hotspot('raven', 420, 430, 60, 70, 'Raven', 'A big black raven on the signpost, watching the storm like it owns it.',
        (g) => {
          g.flags.ravenMet = true;
          g.sayQueue(ravenLines(g));
          return 'handled';
        }),
      hotspot('lantern', 780, 430, 55, 110, 'Storm lantern', 'A storm lantern on its post. Dark — the lighthouse is the only light that matters tonight.',
        (g) => {
          g.say('Mara', 'Dead as a stone. Everything tonight depends on the great lamp.');
          return 'handled';
        }),
      hotspot('sign', 180, 480, 60, 90, 'Signpost', 'A weathered sign: TANJUNG BAY LIGHT — 200 STEPS. Someone scratched "mind the wind" underneath.',
        (g) => {
          g.say('Mara', 'Two hundred steps. My legs already hurt, and I haven\u2019t started.');
          return 'handled';
        }),
      hotspot('back', 60, 560, 50, 60, 'Back to cottage', 'The path back down to the cottage, warm light in its windows.',
        (g) => {
          g.goToScene('cottage');
          return 'handled';
        }),
    ],
  },

  lamp: {
    name: 'Lamp Room',
    floorY: 600,
    spawnX: 200,
    hotspots: [
      hotspot('lamp', 640, 380, 150, 150, 'The great lamp', 'The great lamp — a giant lens of glass, cold and dark. The heart of the lighthouse.',
        (g, item) => {
          const f = g.flags;
          if (f.lampLit) { g.say('Mara', 'Burning bright! The beam is sweeping the bay.'); return 'handled'; }
          if (!f.lensClean) {
            if (item === 'cloth' || g.hasItem('cloth')) {
              f.lensClean = true;
              g.removeItem('cloth');
              g.puzzleSolved('lens');
              g.say('Mara', 'I wipe the lens until it shines. Now the light will carry for miles.');
              return 'handled';
            }
            g.say('Mara', 'The lens is filmed with salt and grime. It needs a good wipe with a cloth first.');
            return 'handled';
          }
          if (!f.lampOiled) {
            if (item === 'oil' || g.hasItem('oil')) {
              f.lampOiled = true;
              g.removeItem('oil');
              g.puzzleSolved('lamp-oil');
              g.say('Mara', 'Oil glugs into the reservoir. One spark, and we have a light.');
              return 'handled';
            }
            g.say('Mara', 'The reservoir is empty. It needs lamp oil — select the oil can first.');
            return 'handled';
          }
          if (item === 'flint' || g.hasItem('flint')) {
            f.lampLit = true;
            g.removeItem('flint');
            g.puzzleSolved('lamp-lit');
            g.win();
            return 'handled';
          }
          g.say('Mara', 'Oiled and clean — now it needs a spark. Select the flint striker first.');
          return 'handled';
        }),
      hotspot('window', 1080, 300, 110, 120, 'Sea window', 'Through the salt-streaked glass, the Pelangi\u2019s lights creep closer to the rocks.',
        (g) => {
          g.say('Mara', 'The ship is nearly on the rocks. Light the lamp — now!');
          return 'handled';
        }),
      hotspot('crank', 250, 480, 70, 90, 'Lens crank', 'The brass crank that turns the lens. It only matters once the lamp burns.',
        (g) => {
          g.say('Mara', 'The crank turns the lens so the beam sweeps. First, the lamp has to burn.');
          return 'handled';
        }),
      hotspot('stairs', 80, 520, 60, 100, 'Stairs down', 'The long stairs down to the cliff path.',
        (g) => {
          g.goToScene('cliff');
          return 'handled';
        }),
    ],
  },
};

export const PUZZLE_NAMES = {
  key: 'Found the brass key',
  drawer: 'Opened the drawer',
  oil: 'Took the lamp oil',
  cloth: 'Took the cleaning cloth',
  gate: 'Unlocked the gate',
  lens: 'Wiped the lens clean',
  'lamp-oil': 'Filled the lamp',
  'lamp-lit': 'Relit the great lamp',
};

export const TOTAL_PUZZLES = Object.keys(PUZZLE_NAMES).length;
