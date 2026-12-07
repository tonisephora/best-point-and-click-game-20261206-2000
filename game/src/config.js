// config.js — constants for The Last Light (a point-and-click adventure).
// One job: the numbers, colours and item definitions every other file shares.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// The floor line each scene's character walks on, and the strip areas.
export const FLOOR_Y = 545;
export const INVENTORY_Y = 648;
export const DIALOGUE_H = 110;

export const WALK_SPEED = 420; // px per second, brisk so the player never waits

export const COLORS = {
  nightSkyTop: '#0b1026',
  nightSkyMid: '#1b2a4a',
  nightSkyLow: '#2c4a6b',
  seaDark: '#0a1a2e',
  seaLight: '#14425e',
  cottageWall: '#4a3626',
  cottageWallDark: '#33241a',
  cottageFloor: '#5d4128',
  woodDark: '#3a2a1a',
  woodLight: '#7a5a38',
  lampGlow: '#ffcf6e',
  lampGlowSoft: 'rgba(255, 207, 110, 0.25)',
  raincoat: '#f2c230',
  raincoatDark: '#c99a1a',
  skin: '#e8b98d',
  hairDark: '#2e2018',
  beard: '#e8e4da',
  text: '#f4ead2',
  textDim: '#c9b98f',
  uiPanel: 'rgba(12, 16, 32, 0.88)',
  uiBorder: '#8a6f3c',
  hotspot: '#ffd76a',
  danger: '#ff5a4e',
};

// Items the player can carry. Drawn as small icons in the inventory strip.
export const ITEMS = {
  key: { name: 'Brass Key', short: 'Key', hint: 'The keeper\u2019s master key. It opens the drawer — and the gate.' },
  flint: { name: 'Flint Striker', short: 'Flint', hint: 'Strikes a spark. The lamp needs one.' },
  oil: { name: 'Oil Can', short: 'Oil', hint: 'Lamp oil, half full. The lamp is thirsty.' },
  cloth: { name: 'Cleaning Cloth', short: 'Cloth', hint: 'For wiping the great lens clean.' },
};

export const ITEM_ORDER = ['key', 'flint', 'oil', 'cloth'];
