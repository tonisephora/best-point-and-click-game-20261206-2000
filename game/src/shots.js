// shots.js — deterministic screenshot states for The Last Light.
// `?shot=<name>&seed=1` puts the game in an exact, repeatable pose so the
// submission screenshots are real renders of the game's own code, taken the
// same way every time. Shot mode freezes the frame counter so rain and
// lightning never differ between runs.
//
// Shots:
//   cover  — cottage, Mara mid-room, Tomas talking, inventory holds key + oil
//   cliff  — cliff path at the locked gate, inventory holds key + flint + oil
//   lamp   — lamp room, lens wiped and oiled, hinting for the spark
//   win    — the lamp lit, beam sweeping, win panel up

export function applyShot(g, name) {
  g.shotMode = true;
  g.frame = 120; // fixed frame: rain and pulse frozen mid-motion
  const set = (scene, inv, flags, dialogue) => {
    g.screen = 'playing';
    g.scene = scene;
    g.inventory = [...inv];
    g.selected = null;
    Object.assign(g.flags, flags);
    g.mara.x = 640;
    g.mara.tx = 640;
    g.mara.walking = false;
    if (dialogue) g.dialogue = { speaker: dialogue.speaker, text: dialogue.text, shown: dialogue.text.length, queue: [] };
    else g.dialogue = null;
  };
  if (name === 'cover') {
    set('cottage', ['key', 'oil'], { gotKey: true, gotOil: true, talkedTomas: 1 }, {
      speaker: 'Tomas',
      text: 'My brass key is somewhere in this room — I hid it under the rug, like a fool. It opens the drawer, and the gate outside.',
    });
    g.mara.x = 560;
    g.mara.tx = 560;
    g.hover = null;
  } else if (name === 'cliff') {
    set('cliff', ['key', 'flint', 'oil'], { gotKey: true, gotFlint: true, gotOil: true, talkedTomas: 1, drawerOpen: true }, {
      speaker: 'Mara',
      text: 'Padlocked. The keeper\u2019s brass key would open it.',
    });
    g.mara.x = 900;
    g.mara.tx = 900;
    g.selected = 'key';
  } else if (name === 'lamp') {
    set('lamp', ['flint'], { gotKey: true, gotFlint: true, gotOil: true, gotCloth: true, talkedTomas: 1, drawerOpen: true, gateOpen: true, lensClean: true, lampOiled: true }, {
      speaker: 'Mara',
      text: 'Oiled and clean — now it needs a spark. Select the flint striker first.',
    });
    g.mara.x = 480;
    g.mara.tx = 480;
    g.selected = 'flint';
  } else if (name === 'win') {
    set('lamp', [], { gotKey: true, gotFlint: true, gotOil: true, gotCloth: true, talkedTomas: 1, drawerOpen: true, gateOpen: true, lensClean: true, lampOiled: true, lampLit: true }, null);
    g.screen = 'won';
    g.winTime = 214;
    g.moves = 19;
    g.puzzlesSolved = new Set(['key', 'drawer', 'oil', 'cloth', 'gate', 'lens', 'lamp-oil', 'lamp-lit']);
  }
}

export const SHOTS = ['cover', 'cliff', 'lamp', 'win'];
