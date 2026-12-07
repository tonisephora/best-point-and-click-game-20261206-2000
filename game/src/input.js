// input.js — mouse and keyboard for The Last Light.
// One job: turn pointer events into game intentions.
//
// Hover a hotspot and the cursor says what will answer back (its label).
// Click a hotspot and Mara walks there, then uses it at once — never a
// separate "walk, then click again" step. Click an inventory item to
// select it, then click a hotspot to use it there. Click dialogue to
// finish the line, then to move on.

import { INVENTORY_Y, ITEM_ORDER } from './config.js';
import { SCENES } from './world.js';

export function attachInput(canvas, g) {
  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  }

  function hotspotAt(p) {
    if (g.screen !== 'playing') return null;
    for (const h of SCENES[g.scene].hotspots) {
      const dx = (p.x - h.x) / h.rx;
      const dy = (p.y - h.y) / h.ry;
      if (dx * dx + dy * dy <= 1) return h;
    }
    return null;
  }

  function inventoryAt(p) {
    if (p.y < INVENTORY_Y) return null;
    const slots = ITEM_ORDER.filter((id) => g.inventory.includes(id));
    for (let i = 0; i < slots.length; i++) {
      const x = 300 + i * 92;
      if (Math.abs(p.x - x) <= 38 && Math.abs(p.y - (INVENTORY_Y + 36)) <= 30) return slots[i];
    }
    return null;
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = pos(e);
    const h = hotspotAt(p);
    g.hover = h;
    canvas.style.cursor = h ? 'pointer' : inventoryAt(p) ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (e) => {
    const p = pos(e);
    g.clickSound();
    if (g.screen === 'title') { g.start(); return; }
    if (g.screen === 'won') { g.restart(); return; }
    if (g.dialogue) { g.advanceDialogue(); return; }
    const item = inventoryAt(p);
    if (item) { g.toggleSelect(item); return; }
    const h = hotspotAt(p);
    if (h) { g.clickHotspot(h); return; }
    // Clicked empty floor: just walk there.
    if (p.y < INVENTORY_Y) g.walkTo(Math.max(60, Math.min(1220, p.x)));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && g.screen === 'title') g.start();
    if (e.key === 'Escape' && g.selected) g.selected = null;
    if ((e.key === ' ' || e.key === 'Enter') && g.dialogue) g.advanceDialogue();
  });
}
