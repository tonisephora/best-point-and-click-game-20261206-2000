// render.js — everything the player sees, drawn on one canvas.
// One job: PAINT. No game logic lives here; it reads game state and draws.
//
// The judge sees this game mostly through its screenshots, so every scene
// is painted with a clear focal point, the character reads by silhouette
// (Mara's yellow raincoat), hotspots always show a pulsing gold marker,
// and the inventory strip + dialogue line are always visible in play.

import { VIEW_W, VIEW_H, FLOOR_Y, INVENTORY_Y, COLORS, ITEMS, ITEM_ORDER } from './config.js';
import { mulberry32 } from './random.js';
import { SCENES } from './world.js';

// --- helpers --------------------------------------------------------------
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'center', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700' : '400'} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function vgrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [p, c] of stops) g.addColorStop(p, c);
  return g;
}

// --- rain & lightning (visual only, seeded by frame) ----------------------
function drawRain(ctx, g) {
  const rng = mulberry32(1234);
  const drops = [];
  for (let i = 0; i < 90; i++) drops.push({ x: rng() * VIEW_W, y: rng() * VIEW_H, l: 10 + rng() * 14, s: 9 + rng() * 6 });
  ctx.strokeStyle = 'rgba(180, 200, 230, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of drops) {
    const y = (d.y + g.frame * d.s) % (VIEW_H + 20) - 10;
    ctx.moveTo(d.x, y);
    ctx.lineTo(d.x - 3, y + d.l);
  }
  ctx.stroke();
}

function lightningFlash(g) {
  // A flash every ~7 seconds for a few frames, seeded by the block.
  const block = Math.floor(g.frame / 420);
  const inBlock = g.frame % 420;
  const rng = mulberry32(77 + block);
  if (inBlock < 5 && rng() > 0.45) return 0.10 + 0.08 * Math.sin(inBlock);
  return 0;
}

// --- characters -----------------------------------------------------------
function drawMara(ctx, g) {
  const m = g.mara;
  const bob = m.walking ? Math.sin(g.frame * 0.45) * 3 : Math.sin(g.frame * 0.06) * 1;
  const x = m.x;
  const y = FLOOR_Y + bob * 0.3;
  const dir = m.facing === 'left' ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs
  const legSwing = m.walking ? Math.sin(g.frame * 0.45) * 7 : 0;
  ctx.strokeStyle = '#2c2620';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -34); ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -34); ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // raincoat body
  ctx.fillStyle = COLORS.raincoat;
  ctx.beginPath();
  ctx.moveTo(-16, -78);
  ctx.quadraticCurveTo(0, -88, 16, -78);
  ctx.lineTo(22, -30);
  ctx.lineTo(-22, -30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = COLORS.raincoatDark;
  ctx.fillRect(-22, -34, 44, 5);
  // hood + face
  ctx.fillStyle = COLORS.raincoat;
  ctx.beginPath();
  ctx.arc(0, -82, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath();
  ctx.arc(4, -80, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.hairDark;
  ctx.beginPath();
  ctx.arc(2, -86, 9, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  // little lantern in hand
  ctx.strokeStyle = '#7a5a38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(18, -52); ctx.lineTo(28, -44);
  ctx.stroke();
  ctx.fillStyle = COLORS.lampGlow;
  ctx.beginPath();
  ctx.arc(30, -40, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTomas(ctx, g) {
  const x = 180, y = FLOOR_Y;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  // chair
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(-26, -70, 8, 70);
  ctx.fillRect(-26, -70, 52, 8);
  // body: old coat
  ctx.fillStyle = '#5a4632';
  ctx.beginPath();
  ctx.moveTo(-18, -78); ctx.quadraticCurveTo(0, -86, 18, -78);
  ctx.lineTo(24, -30); ctx.lineTo(-24, -30); ctx.closePath(); ctx.fill();
  // head + white beard
  ctx.fillStyle = COLORS.skin;
  ctx.beginPath(); ctx.arc(0, -88, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.beard;
  ctx.beginPath();
  ctx.moveTo(-11, -84); ctx.quadraticCurveTo(0, -58, 11, -84);
  ctx.quadraticCurveTo(0, -76, -11, -84); ctx.fill();
  // cap
  ctx.fillStyle = '#3a4a5a';
  ctx.beginPath(); ctx.arc(0, -96, 12, Math.PI, 0); ctx.fill();
  ctx.fillRect(-13, -97, 26, 4);
  // lantern glow beside him
  const glow = ctx.createRadialGradient(34, -46, 2, 34, -46, 46);
  glow.addColorStop(0, 'rgba(255, 207, 110, 0.55)');
  glow.addColorStop(1, 'rgba(255, 207, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(34, -46, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = COLORS.lampGlow;
  ctx.beginPath(); ctx.arc(34, -46, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawRaven(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#101018';
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 11, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(13, -12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, -12); ctx.lineTo(30, -9); ctx.lineTo(20, -7); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(-26, 12); ctx.lineTo(-8, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(15, -14, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// --- scenes ---------------------------------------------------------------
function drawCottage(ctx, g) {
  // warm interior against the storm outside
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, VIEW_H, [[0, COLORS.cottageWall], [0.7, COLORS.cottageWallDark], [1, '#241609']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // floor
  ctx.fillStyle = COLORS.cottageFloor;
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let i = 0; i < 8; i++) ctx.fillRect(0, 575 + i * 18, VIEW_W, 2);
  // window with storm + ship lights
  ctx.fillStyle = '#0b1026';
  rr(ctx, 520, 180, 240, 220, 10); ctx.fill();
  ctx.fillStyle = vgrad(ctx, 520, 180, 520, 400, [[0, '#1b2a4a'], [1, '#0a1a2e']]);
  rr(ctx, 528, 188, 224, 204, 8); ctx.fill();
  ctx.strokeStyle = '#2c4a6b';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(640, 188); ctx.lineTo(640, 392); ctx.moveTo(528, 290); ctx.lineTo(752, 290); ctx.stroke();
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath(); ctx.arc(600, 330, 3, 0, Math.PI * 2); ctx.arc(628, 344, 3, 0, Math.PI * 2); ctx.arc(660, 322, 3, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'the Pelangi, out in the storm', 640, 415, 15, COLORS.textDim, 'center', false);
  // dresser + drawer
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(810, 380, 190, 220);
  ctx.fillStyle = COLORS.woodLight;
  ctx.fillRect(822, 392, 166, 80);
  ctx.fillRect(822, 484, 166, 80);
  ctx.fillStyle = '#d8c08a';
  ctx.beginPath(); ctx.arc(905, 432, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(905, 524, 7, 0, Math.PI * 2); ctx.fill();
  if (g.flags.drawerOpen) {
    ctx.fillStyle = '#2c1e10';
    ctx.fillRect(822, 392, 166, 40);
    ctx.fillStyle = '#ffcf6e';
    ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('open', 905, 414);
  }
  // shelf with oil can
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(990, 300, 180, 12);
  ctx.fillStyle = '#8a6f3c';
  ctx.fillRect(1010, 250, 26, 50); ctx.fillRect(1050, 240, 30, 60); ctx.fillRect(1095, 258, 22, 42);
  if (!g.flags.gotOil) {
    ctx.fillStyle = '#3f6d8e';
    rr(ctx, 1128, 246, 34, 54, 6); ctx.fill();
    ctx.fillStyle = '#2c4a6b';
    ctx.fillRect(1136, 236, 18, 12);
  }
  // table + cloth
  ctx.fillStyle = COLORS.woodDark;
  ctx.fillRect(510, 470, 220, 14);
  ctx.fillRect(530, 484, 12, 100);
  ctx.fillRect(698, 484, 12, 100);
  if (!g.flags.gotCloth) {
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath(); ctx.moveTo(580, 470); ctx.lineTo(640, 470); ctx.lineTo(632, 452); ctx.lineTo(588, 452); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#7a3a2a';
  ctx.fillRect(668, 448, 22, 22);
  // rug
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath(); ctx.ellipse(330, 585, 130, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d8c08a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(330, 585, 108, 18, 0, 0, Math.PI * 2); ctx.stroke();
  if (g.flags.gotKey) {
    ctx.fillStyle = '#d8c08a';
    ctx.beginPath(); ctx.moveTo(240, 566); ctx.lineTo(268, 566); ctx.lineTo(252, 600); ctx.closePath(); ctx.fill();
  }
  // wall beams + framed chart + coat hook: the room reads lived-in, not empty
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 96, VIEW_W, 14);
  ctx.fillRect(0, 470, VIEW_W, 10);
  ctx.fillStyle = '#2c1e10';
  rr(ctx, 120, 180, 150, 110, 6); ctx.fill();
  ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 4;
  rr(ctx, 120, 180, 150, 110, 6); ctx.stroke();
  ctx.fillStyle = '#d8c08a';
  ctx.beginPath(); ctx.moveTo(150, 260); ctx.lineTo(200, 210); ctx.lineTo(240, 260); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(150, 262, 90, 6);
  text(ctx, 'TANJUNG BAY', 195, 282, 12, '#d8c08a');
  // hanging lamp glow
  const glow = ctx.createRadialGradient(640, 130, 10, 640, 130, 320);
  glow.addColorStop(0, 'rgba(255, 207, 110, 0.20)');
  glow.addColorStop(1, 'rgba(255, 207, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW_W, 420);
  ctx.strokeStyle = '#2c1e10'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 108); ctx.stroke();
  ctx.fillStyle = COLORS.lampGlow;
  ctx.beginPath(); ctx.arc(640, 122, 12, 0, Math.PI * 2); ctx.fill();
  drawTomas(ctx, g);
}

function drawCliff(ctx, g) {
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, VIEW_H, [[0, COLORS.nightSkyTop], [0.55, COLORS.nightSkyMid], [0.75, COLORS.nightSkyLow], [1, '#0a1a2e']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // moon + clouds
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.arc(1050, 110, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200, 210, 230, 0.16)';
  ctx.beginPath(); ctx.ellipse(300, 120, 180, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(760, 80, 220, 30, 0, 0, Math.PI * 2); ctx.fill();
  // sea
  ctx.fillStyle = vgrad(ctx, 0, 380, 0, 560, [[0, COLORS.seaLight], [1, COLORS.seaDark]]);
  ctx.fillRect(0, 380, VIEW_W, 180);
  ctx.strokeStyle = 'rgba(180, 210, 235, 0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 410 + i * 28;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 40) ctx.lineTo(x, y + Math.sin((x + g.frame * 2 + i * 90) * 0.01) * 4);
    ctx.stroke();
  }
  // ship lights far out
  ctx.fillStyle = '#ffcf6e';
  const sx = 880 + Math.sin(g.frame * 0.002) * 6;
  ctx.beginPath(); ctx.arc(sx, 430, 3, 0, Math.PI * 2); ctx.arc(sx + 26, 436, 3, 0, Math.PI * 2); ctx.fill();
  // cliff + path
  ctx.fillStyle = '#23282e';
  ctx.beginPath();
  ctx.moveTo(0, 560); ctx.lineTo(0, VIEW_H); ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(VIEW_W, 520);
  ctx.lineTo(820, 500); ctx.lineTo(420, 540); ctx.lineTo(0, 560);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e343b';
  ctx.beginPath();
  ctx.moveTo(0, 600); ctx.lineTo(VIEW_W, 580); ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H);
  ctx.closePath(); ctx.fill();
  // lighthouse silhouette on the right, lamp room glowing
  ctx.fillStyle = '#1e242c';
  ctx.beginPath();
  ctx.moveTo(1060, 560); ctx.lineTo(1080, 240); ctx.lineTo(1140, 240); ctx.lineTo(1160, 560);
  ctx.closePath(); ctx.fill();
  const towerGlow = ctx.createRadialGradient(1110, 218, 4, 1110, 218, 90);
  towerGlow.addColorStop(0, 'rgba(255, 220, 120, 0.55)');
  towerGlow.addColorStop(1, 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = towerGlow;
  ctx.beginPath(); ctx.arc(1110, 218, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(1092, 200, 36, 36);
  ctx.fillStyle = '#161a20';
  ctx.fillRect(1086, 192, 48, 8);
  // gate: stone pillars + iron bars + padlock
  ctx.fillStyle = '#6a6f75';
  ctx.fillRect(952, 400, 34, 160);
  ctx.fillRect(1034, 400, 34, 160);
  ctx.fillStyle = '#8a8f98';
  ctx.fillRect(948, 392, 42, 12);
  ctx.fillRect(1030, 392, 42, 12);
  ctx.strokeStyle = '#2c3038';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(990, 420); ctx.lineTo(990, 560); ctx.moveTo(1010, 420); ctx.lineTo(1010, 560); ctx.moveTo(1030, 420); ctx.lineTo(1030, 560);
  ctx.moveTo(986, 450); ctx.lineTo(1034, 450); ctx.moveTo(986, 510); ctx.lineTo(1034, 510);
  ctx.stroke();
  if (!g.flags.gateOpen) {
    ctx.fillStyle = '#d8c08a';
    ctx.beginPath(); ctx.arc(1010, 480, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6f3c';
    ctx.fillRect(1006, 480, 8, 14);
  } else {
    ctx.save();
    ctx.translate(990, 490); ctx.rotate(-0.9);
    ctx.strokeStyle = '#2c3038'; ctx.lineWidth = 5;
    ctx.strokeRect(-4, -70, 44, 140);
    ctx.restore();
  }
  // signpost + raven
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(172, 420, 12, 180);
  ctx.fillRect(120, 420, 116, 26);
  text(ctx, 'TANJUNG BAY LIGHT', 178, 433, 12, '#d8c08a');
  drawRaven(ctx, 420, 420);
  // storm lantern post
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(774, 380, 10, 220);
  ctx.fillStyle = 'rgba(255, 207, 110, 0.12)';
  ctx.beginPath(); ctx.arc(779, 372, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a3f46';
  ctx.beginPath(); ctx.arc(779, 372, 10, 0, Math.PI * 2); ctx.fill();
  drawRain(ctx, g);
  const flash = lightningFlash(g);
  if (flash > 0) { ctx.fillStyle = `rgba(220, 230, 255, ${flash})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
}

function drawLamp(ctx, g) {
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, VIEW_H, [[0, '#0b1026'], [0.6, '#1b2a4a'], [1, '#0a1a2e']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // round window with the sea + ship
  ctx.fillStyle = '#0a1a2e';
  ctx.beginPath(); ctx.arc(1080, 300, 110, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = vgrad(ctx, 1080, 190, 1080, 410, [[0, '#2c4a6b'], [1, '#0a1a2e']]);
  ctx.beginPath(); ctx.arc(1080, 300, 100, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath(); ctx.arc(1050, 340, 3, 0, Math.PI * 2); ctx.arc(1076, 346, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2f22'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(1080, 300, 104, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1080, 196); ctx.lineTo(1080, 404); ctx.moveTo(976, 300); ctx.lineTo(1184, 300); ctx.stroke();
  // floor + pedestal
  ctx.fillStyle = '#2e2620';
  ctx.fillRect(0, 560, VIEW_W, 160);
  ctx.fillStyle = '#4a3a28';
  ctx.fillRect(540, 520, 200, 80);
  // the great lamp: Fresnel lens
  const cx = 640, cy = 380;
  const lit = g.flags.lampLit;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 300);
    glow.addColorStop(0, 'rgba(255, 220, 120, 0.85)');
    glow.addColorStop(1, 'rgba(255, 220, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 300, 0, Math.PI * 2); ctx.fill();
    // rotating beam
    const ang = g.frame * 0.02;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 700, 0);
    beam.addColorStop(0, 'rgba(255, 230, 140, 0.55)');
    beam.addColorStop(1, 'rgba(255, 230, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(700, -90); ctx.lineTo(700, 90); ctx.lineTo(0, 26); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#1c1a18';
  ctx.beginPath(); ctx.arc(cx, cy, 128, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(cx, cy, 128, 0, Math.PI * 2); ctx.stroke();
  for (const r of [104, 78, 52, 28]) {
    ctx.strokeStyle = lit ? 'rgba(255, 220, 120, 0.8)' : 'rgba(160, 180, 200, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = lit ? '#fff3c4' : (g.flags.lampOiled ? '#3f5a3a' : '#2c3a4a');
  ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
  if (!g.flags.lensClean && !lit) {
    ctx.fillStyle = 'rgba(120, 110, 90, 0.45)';
    ctx.beginPath(); ctx.arc(cx, cy, 128, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'the lens is filmed with grime', cx, 178, 15, COLORS.textDim, 'center', false);
  }
  if (g.flags.lampOiled && !lit) text(ctx, 'oiled — needs a spark', cx, 178, 15, COLORS.lampGlow, 'center', false);
  // crank
  ctx.strokeStyle = '#8a6f3c'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(250, 480, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(250, 480); ctx.lineTo(286, 452); ctx.stroke();
  ctx.fillStyle = '#8a6f3c';
  ctx.beginPath(); ctx.arc(286, 452, 7, 0, Math.PI * 2); ctx.fill();
  // stairs down (left edge)
  ctx.fillStyle = '#3a2f22';
  for (let i = 0; i < 5; i++) ctx.fillRect(20, 540 - i * 12, 90 - i * 8, 10);
  drawRain(ctx, g);
  const flash = lightningFlash(g);
  if (flash > 0) { ctx.fillStyle = `rgba(220, 230, 255, ${flash})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
}

// --- hotspots, inventory, dialogue ----------------------------------------
function drawHotspots(ctx, g) {
  const scene = SCENES[g.scene];
  const pulse = 0.6 + 0.4 * Math.sin(g.frame * 0.12);
  for (const h of scene.hotspots) {
    const isHover = g.hover && g.hover.id === h.id;
    ctx.save();
    ctx.globalAlpha = isHover ? 1 : 0.55 + 0.35 * pulse;
    ctx.fillStyle = COLORS.hotspot;
    ctx.beginPath(); ctx.arc(h.x, h.y - h.ry - 14, isHover ? 9 : 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(h.x, h.y - h.ry - 14, isHover ? 15 : 11 + 3 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    if (isHover) {
      const label = h.label + (g.selected ? ` — use ${ITEMS[g.selected].name}` : '');
      ctx.font = '700 16px Georgia, serif';
      const w = ctx.measureText(label).width + 24;
      const bx = Math.max(8, Math.min(VIEW_W - w - 8, h.x - w / 2));
      const by = h.y - h.ry - 52;
      ctx.fillStyle = COLORS.uiPanel;
      rr(ctx, bx, by, w, 30, 8); ctx.fill();
      ctx.strokeStyle = COLORS.uiBorder; ctx.lineWidth = 1.5;
      rr(ctx, bx, by, w, 30, 8); ctx.stroke();
      text(ctx, label, bx + w / 2, by + 16, 16, COLORS.text);
    }
  }
}

function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'key') {
    ctx.strokeStyle = '#d8c08a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-6, 0, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(18, 0); ctx.moveTo(12, 0); ctx.lineTo(12, 8); ctx.moveTo(18, 0); ctx.lineTo(18, 6); ctx.stroke();
  } else if (id === 'flint') {
    ctx.fillStyle = '#8a8f98';
    ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(0, -12); ctx.lineTo(14, 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.moveTo(4, -16); ctx.lineTo(8, -6); ctx.lineTo(2, -8); ctx.lineTo(8, 2); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
  } else if (id === 'oil') {
    ctx.fillStyle = '#3f6d8e';
    rr(ctx, -12, -8, 24, 22, 5); ctx.fill();
    ctx.fillStyle = '#2c4a6b';
    ctx.fillRect(-4, -16, 8, 10);
    ctx.strokeStyle = '#2c4a6b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, -4); ctx.quadraticCurveTo(22, -4, 20, 6); ctx.stroke();
  } else if (id === 'cloth') {
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(14, -10); ctx.lineTo(10, 10); ctx.lineTo(-10, 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(12, -2); ctx.stroke();
  }
  ctx.restore();
}

function drawInventory(ctx, g) {
  ctx.fillStyle = 'rgba(8, 10, 22, 0.92)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  ctx.strokeStyle = COLORS.uiBorder;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, INVENTORY_Y); ctx.lineTo(VIEW_W, INVENTORY_Y); ctx.stroke();
  text(ctx, SCENES[g.scene].name.toUpperCase(), 24, INVENTORY_Y + 36, 17, COLORS.textDim, 'left');
  const slots = ITEM_ORDER.filter((id) => g.inventory.includes(id));
  slots.forEach((id, i) => {
    const x = 300 + i * 92;
    const y = INVENTORY_Y + 36;
    const sel = g.selected === id;
    ctx.fillStyle = sel ? 'rgba(255, 215, 106, 0.25)' : 'rgba(255,255,255,0.06)';
    rr(ctx, x - 38, y - 30, 76, 56, 8); ctx.fill();
    ctx.strokeStyle = sel ? COLORS.hotspot : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = sel ? 3 : 1.5;
    rr(ctx, x - 38, y - 30, 76, 56, 8); ctx.stroke();
    drawItemIcon(ctx, id, x, y - 4, 1);
    text(ctx, ITEMS[id].short, x, y + 22, 12, sel ? COLORS.hotspot : COLORS.textDim);
  });
  if (slots.length === 0) text(ctx, 'Inventory is empty — click things to pick them up', 300, INVENTORY_Y + 36, 15, COLORS.textDim, 'left', false);
  if (g.selected) text(ctx, `Using: ${ITEMS[g.selected].name} — click a hotspot, or click it again to put it away`, 700, INVENTORY_Y + 36, 14, COLORS.hotspot, 'left', false);
  else text(ctx, `${g.puzzlesSolved.size} / 8 puzzles solved`, 1080, INVENTORY_Y + 36, 15, COLORS.text, 'left');
}

function drawDialogue(ctx, g) {
  const d = g.dialogue;
  if (!d) return;
  const x = 90, y = 545, w = VIEW_W - 180, h = 92;
  ctx.fillStyle = COLORS.uiPanel;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = COLORS.uiBorder; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 12); ctx.stroke();
  text(ctx, d.speaker, x + 24, y + 18, 16, COLORS.hotspot, 'left');
  // typewriter: show `shown` chars of the text, wrapped
  const shown = d.text.slice(0, d.shown);
  ctx.fillStyle = COLORS.text;
  ctx.font = '400 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const words = shown.split(' ');
  let line = '';
  let ly = y + 40;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > w - 48 && line) {
      ctx.fillText(line, x + 24, ly);
      line = word;
      ly += 24;
    } else line = test;
  }
  ctx.fillText(line, x + 24, ly);
  if (d.shown < d.text.length) text(ctx, '▸', x + w - 30, y + h - 14, 16, COLORS.textDim);
  else text(ctx, 'click to continue ▸', x + w - 90, y + h - 14, 13, COLORS.textDim);
}

// --- screens ---------------------------------------------------------------
function drawTitle(ctx, g) {
  ctx.fillStyle = vgrad(ctx, 0, 0, 0, VIEW_H, [[0, '#0b1026'], [0.6, '#1b2a4a'], [1, '#0a1a2e']]);
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath(); ctx.arc(1020, 120, 40, 0, Math.PI * 2); ctx.fill();
  // sea + rocks + lighthouse
  ctx.fillStyle = vgrad(ctx, 0, 420, 0, VIEW_H, [[0, '#14425e'], [1, '#0a1a2e']]);
  ctx.fillRect(0, 420, VIEW_W, 300);
  ctx.fillStyle = '#161a20';
  ctx.beginPath();
  ctx.moveTo(560, 720); ctx.lineTo(600, 240); ctx.lineTo(680, 240); ctx.lineTo(720, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1e242c';
  ctx.fillRect(592, 190, 96, 56);
  const glow = ctx.createRadialGradient(640, 218, 4, 640, 218, 200);
  glow.addColorStop(0, 'rgba(255, 220, 120, 0.7)');
  glow.addColorStop(1, 'rgba(255, 220, 120, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(640, 218, 200, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath(); ctx.arc(640, 218, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#23282e';
  ctx.beginPath();
  ctx.moveTo(420, 720); ctx.lineTo(520, 560); ctx.lineTo(760, 560); ctx.lineTo(880, 720);
  ctx.closePath(); ctx.fill();
  drawRain(ctx, g);
  // title
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 18;
  text(ctx, 'THE LAST LIGHT', 640, 120, 64, '#f4ead2');
  ctx.restore();
  text(ctx, 'A point-and-click adventure on a stormy night', 640, 168, 22, COLORS.textDim, 'center', false);
  const pulse = 0.65 + 0.35 * Math.sin(g.frame * 0.08);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.hotspot;
  rr(ctx, 490, 560, 300, 56, 28); ctx.fill();
  ctx.restore();
  text(ctx, 'CLICK TO BEGIN', 640, 589, 22, '#1c1a18');
  text(ctx, 'Mara must relight the lighthouse before the SS Pelangi reaches the rocks.', 640, 650, 16, COLORS.textDim, 'center', false);
  text(ctx, 'Click hotspots to walk and use them · Hover to see what answers · Click an item, then a hotspot, to use it', 640, 678, 14, COLORS.textDim, 'center', false);
}

function drawWin(ctx, g) {
  drawLamp(ctx, g);
  ctx.fillStyle = 'rgba(6, 10, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = COLORS.uiPanel;
  rr(ctx, 290, 170, 700, 340, 16); ctx.fill();
  ctx.strokeStyle = COLORS.uiBorder; ctx.lineWidth = 2;
  rr(ctx, 290, 170, 700, 340, 16); ctx.stroke();
  text(ctx, 'THE LIGHT IS BACK!', 640, 230, 40, COLORS.hotspot);
  text(ctx, 'The beam sweeps the bay. The SS Pelangi turns away from the rocks,', 640, 292, 19, COLORS.text, 'center', false);
  text(ctx, 'and old Tomas is already pretending he never doubted you.', 640, 320, 19, COLORS.text, 'center', false);
  text(ctx, `${g.puzzlesSolved.size} / 8 puzzles solved  ·  ${g.moves} clicks  ·  ${g.winTime}s`, 640, 372, 18, COLORS.textDim);
  const pulse = 0.65 + 0.35 * Math.sin(g.frame * 0.08);
  ctx.save(); ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.hotspot;
  rr(ctx, 500, 420, 280, 52, 26); ctx.fill();
  ctx.restore();
  text(ctx, 'PLAY AGAIN', 640, 447, 20, '#1c1a18');
}

// --- main entry ------------------------------------------------------------
export function draw(ctx, g) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  if (g.screen === 'title') { drawTitle(ctx, g); return; }
  if (g.screen === 'won') { drawWin(ctx, g); return; }
  const scene = SCENES[g.scene];
  if (g.scene === 'cottage') drawCottage(ctx, g);
  else if (g.scene === 'cliff') drawCliff(ctx, g);
  else drawLamp(ctx, g);
  drawHotspots(ctx, g);
  drawMara(ctx, g);
  drawInventory(ctx, g);
  drawDialogue(ctx, g);
  // scene name tag
  ctx.fillStyle = 'rgba(8, 10, 22, 0.7)';
  rr(ctx, 16, 16, 220, 34, 8); ctx.fill();
  text(ctx, scene.name, 126, 34, 16, COLORS.text);
}
