// main.js — The Last Light: game state, loop and wiring.
// One job: OWN the state machine and drive the frame. Scenes and puzzles
// live in world.js, painting in render.js, input in input.js, sound in
// audio.js, screenshot poses in shots.js.

import { VIEW_W, VIEW_H, FLOOR_Y, WALK_SPEED } from './config.js';
import { SCENES, TOTAL_PUZZLES } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.screen = 'title'; // title | playing | won
    this.scene = 'cottage';
    this.frame = 0;
    this.shotMode = false;
    this.mara = { x: 640, tx: 640, walking: false, facing: 'right' };
    this.inventory = [];
    this.selected = null;
    this.hover = null;
    this.dialogue = null; // { speaker, text, shown, queue }
    this.flags = {
      talkedTomas: 0, gotKey: false, gotFlint: false, gotOil: false, gotCloth: false,
      drawerOpen: false, gateOpen: false, lensClean: false, lampOiled: false,
      lampLit: false, ravenMet: false,
    };
    this.puzzlesSolved = new Set();
    this.moves = 0;
    this.startedAt = 0;
    this.winTime = 0;
    this.last = 0;
    this.pendingUse = null; // hotspot to use once Mara arrives
  }

  // --- state API used by world.js -----------------------------------------
  hasItem(id) { return this.inventory.includes(id); }
  addItem(id) {
    if (!this.hasItem(id)) this.inventory.push(id);
    sfx.pickup();
  }
  removeItem(id) {
    this.inventory = this.inventory.filter((x) => x !== id);
    if (this.selected === id) this.selected = null;
  }
  puzzleSolved(id) {
    if (!this.puzzlesSolved.has(id)) {
      this.puzzlesSolved.add(id);
      sfx.unlock();
    }
  }
  say(speaker, text) {
    this.dialogue = { speaker, text, shown: 0, queue: [] };
    sfx.talk();
  }
  sayQueue(lines) {
    if (!lines.length) return;
    const [first, ...rest] = lines;
    this.dialogue = { speaker: first.speaker, text: first.text, shown: 0, queue: rest };
    sfx.talk();
  }
  advanceDialogue() {
    const d = this.dialogue;
    if (!d) return;
    if (d.shown < d.text.length) { d.shown = d.text.length; return; }
    const next = d.queue.shift();
    if (next) {
      this.dialogue = { speaker: next.speaker, text: next.text, shown: 0, queue: d.queue };
      sfx.talk();
    } else this.dialogue = null;
  }
  toggleSelect(id) {
    this.selected = this.selected === id ? null : id;
    sfx.click();
  }
  clickSound() { sfx.click(); }

  goToScene(name) {
    this.scene = name;
    const spawn = SCENES[name].spawnX;
    this.mara.x = spawn;
    this.mara.tx = spawn;
    this.mara.walking = false;
    this.pendingUse = null;
    this.dialogue = null;
  }

  walkTo(x) {
    this.mara.tx = x;
    this.mara.walking = true;
    this.mara.facing = x < this.mara.x ? 'left' : 'right';
  }

  clickHotspot(h) {
    this.moves += 1;
    this.pendingUse = h;
    // Walk to the hotspot first (brisk), then use it at once.
    const target = Math.max(70, Math.min(VIEW_W - 70, h.x + (h.x < this.mara.x ? 90 : -90)));
    this.walkTo(target);
  }

  usePending() {
    const h = this.pendingUse;
    this.pendingUse = null;
    if (!h) return;
    const item = this.selected;
    h.use(this, item);
    if (this.selected && !this.hasItem(this.selected)) this.selected = null;
  }

  start() {
    this.screen = 'playing';
    this.startedAt = performance.now();
    sfx.click();
  }

  win() {
    this.screen = 'won';
    this.winTime = Math.max(1, Math.round((performance.now() - this.startedAt) / 1000));
    this.dialogue = null;
    sfx.win();
  }

  restart() {
    // Fresh state on the same canvas. The input listeners from boot()
    // already close over this game object, so they are NOT re-attached.
    const fresh = new Game(this.canvas);
    Object.assign(this, fresh);
    this.screen = 'playing';
    this.startedAt = performance.now();
  }

  // --- loop ----------------------------------------------------------------
  update(dt) {
    if (!this.shotMode) this.frame += 1;
    // typewriter
    if (this.dialogue && this.dialogue.shown < this.dialogue.text.length) {
      this.dialogue.shown = Math.min(this.dialogue.text.length, this.dialogue.shown + 2);
    }
    // walking
    const m = this.mara;
    if (m.walking) {
      const dx = m.tx - m.x;
      const step = WALK_SPEED * dt;
      if (Math.abs(dx) <= step) {
        m.x = m.tx;
        m.walking = false;
        this.usePending();
      } else {
        m.x += Math.sign(dx) * step;
      }
    }
  }

  render() {
    draw(this.ctx, this);
  }

  loop = (t) => {
    const dt = Math.min(0.05, (t - this.last) / 1000 || 0.016);
    this.last = t;
    this.update(dt);
    this.render();
    requestAnimationFrame(this.loop);
  };

  boot() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) applyShot(this, shot);
    attachInput(this.canvas, this);
    requestAnimationFrame(this.loop);
  }
}

// --- boot -------------------------------------------------------------------
const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const game = new Game(canvas);
window.__game = game;
game.boot();

export { TOTAL_PUZZLES };
