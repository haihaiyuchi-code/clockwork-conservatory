// interface.js — dialogue bar, verb buttons, inventory strip and overlays.
// Everything a screenshot must prove lives here: a spoken line with a named
// speaker, an inventory strip holding real objects, and labelled controls.

import { ITEMS } from './story.js';

export const VERBS = [
  { id: 'look', label: 'Look', x: 18, y: 652, w: 82, h: 52 },
  { id: 'talk', label: 'Talk', x: 108, y: 652, w: 82, h: 52 },
  { id: 'take', label: 'Take', x: 198, y: 652, w: 82, h: 52 },
  { id: 'use', label: 'Use', x: 288, y: 652, w: 82, h: 52 },
];
export const SLOT = { x: 404, y: 650, w: 92, h: 64, gap: 10, count: 5 };
export const BUTTONS = [
  { id: 'hint', label: 'Hint', x: 1052, y: 652, w: 64, h: 52 },
  { id: 'sound', label: 'Sound', x: 1124, y: 652, w: 64, h: 52 },
  { id: 'restart', label: 'Restart', x: 1196, y: 652, w: 68, h: 52 },
];
export const DIALOGUE_RECT = { x: 0, y: 556, w: 1280, h: 84 };

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

export function slotRect(i) {
  return { x: SLOT.x + i * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h };
}

// Painted inventory icons, one per object, recognisable at strip size.
export function drawItemIcon(ctx, item, cx, cy) {
  ctx.save(); ctx.translate(cx, cy); ctx.lineCap = 'round';
  if (item === 'lens') {
    ctx.strokeStyle = '#d4af69'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-4, -6, 15, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(190,235,240,.5)';
    ctx.beginPath(); ctx.arc(-4, -6, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(-3, -5); ctx.stroke();
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(7, 5); ctx.lineTo(18, 18); ctx.stroke();
  } else if (item === 'can' || item === 'fullCan') {
    ctx.fillStyle = '#3f7d6b';
    ctx.beginPath(); ctx.moveTo(-16, -8); ctx.lineTo(14, -8); ctx.lineTo(10, 18); ctx.lineTo(-12, 18);
    ctx.closePath(); ctx.fill();
    if (item === 'fullCan') { ctx.fillStyle = '#7fd4d8'; ctx.fillRect(-14, -12, 26, 6); }
    ctx.strokeStyle = '#2f5f51'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(12, -4); ctx.quadraticCurveTo(28, -12, 30, 2); ctx.stroke();
    ellipse(ctx, 31, 4, 5, 4, '#2f5f51');
    ctx.beginPath(); ctx.arc(-2, -10, 13, Math.PI, Math.PI * 2); ctx.stroke();
  } else if (item === 'crank') {
    ctx.strokeStyle = '#e8c476'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-18, 14); ctx.lineTo(2, -6); ctx.lineTo(18, -6); ctx.stroke();
    ellipse(ctx, -18, 14, 7, 7, '#8a6428');
    ctx.fillStyle = '#8a5a34'; rr(ctx, 14, -14, 11, 17, 5); ctx.fill();
  } else if (item === 'pod') {
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 30);
    glow.addColorStop(0, 'rgba(255,224,150,.85)'); glow.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = glow; ctx.fillRect(-30, -30, 60, 60);
    ellipse(ctx, 0, 2, 13, 18, '#e8b85c');
    ellipse(ctx, -4, -4, 5, 8, '#ffe2a0');
    ctx.strokeStyle = '#9a6c28'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 2, 13, 18, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(6, -24, 12, -25); ctx.stroke();
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

export function drawTopBar(ctx, objective) {
  ctx.fillStyle = 'rgba(6,24,32,.72)'; ctx.fillRect(0, 0, 1280, 46);
  ctx.fillStyle = '#f2d492';
  ctx.font = '700 20px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('THE CLOCKWORK CONSERVATORY', 20, 24);
  // Objective pill, centred-right.
  ctx.font = '600 16.5px Georgia, serif';
  const w = Math.min(640, ctx.measureText(objective).width + 64);
  const x = 1280 - w - 16;
  ctx.fillStyle = 'rgba(18,54,62,.92)'; rr(ctx, x, 7, w, 32, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(232,196,118,.8)'; ctx.lineWidth = 1.6; rr(ctx, x, 7, w, 32, 16); ctx.stroke();
  ellipse(ctx, x + 20, 23, 6, 6, '#ffd98c');
  ctx.fillStyle = '#eaf6ef'; ctx.fillText(objective, x + 36, 24);
}

export function drawDialogue(ctx, dialogue, t) {
  const { y } = DIALOGUE_RECT;
  const grad = ctx.createLinearGradient(0, y, 0, y + 84);
  grad.addColorStop(0, 'rgba(10,34,42,.94)'); grad.addColorStop(1, 'rgba(7,24,32,.97)');
  ctx.fillStyle = grad; ctx.fillRect(0, y, 1280, 84);
  ctx.fillStyle = '#d4af69'; ctx.fillRect(0, y, 1280, 2.5);
  if (!dialogue) return;
  // Speaker portrait chip.
  const isPell = dialogue.speaker === 'Pell';
  ctx.fillStyle = isPell ? '#8a6428' : '#1f7183';
  rr(ctx, 18, y + 14, 56, 56, 12); ctx.fill();
  ctx.strokeStyle = '#e8c476'; ctx.lineWidth = 2; rr(ctx, 18, y + 14, 56, 56, 12); ctx.stroke();
  if (isPell) {
    ellipse(ctx, 46, y + 40, 17, 16, '#e3bc6e');
    ellipse(ctx, 40, y + 37, 3, 3.4, '#bff3e2'); ellipse(ctx, 52, y + 37, 3, 3.4, '#bff3e2');
    ctx.fillStyle = '#3f7d6b'; ctx.fillRect(32, y + 20, 28, 8);
  } else {
    ellipse(ctx, 46, y + 42, 15, 17, '#f0bd93');
    ctx.fillStyle = '#3a2a22';
    ctx.beginPath(); ctx.arc(46, y + 36, 16, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e09a3c'; ctx.fillRect(34, y + 56, 24, 7);
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = isPell ? '#ffd98c' : '#9fe0d8';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText(dialogue.speaker.toUpperCase(), 92, y + 30);
  ctx.fillStyle = '#f4efe2';
  ctx.font = '20px Georgia, serif';
  const shown = dialogue.text.slice(0, dialogue.shown ?? dialogue.text.length);
  wrapText(ctx, shown, 1040).forEach((line, i) => ctx.fillText(line, 92, y + 56 + i * 24));
  if (dialogue.more) {
    ctx.fillStyle = `rgba(255,217,140,${0.55 + 0.45 * Math.sin(t * 5)})`;
    ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText('click ▸', 1252, y + 70);
  }
}

export function drawBottomBar(ctx, view) {
  ctx.fillStyle = '#081c26'; ctx.fillRect(0, 640, 1280, 80);
  ctx.fillStyle = 'rgba(212,175,105,.5)'; ctx.fillRect(0, 640, 1280, 1.6);
  ctx.textBaseline = 'middle';

  for (const v of VERBS) {
    const active = view.verb === v.id && !view.selected;
    ctx.fillStyle = active ? '#c9822e' : '#123a44';
    rr(ctx, v.x, v.y, v.w, v.h, 10); ctx.fill();
    ctx.strokeStyle = active ? '#ffe2a0' : 'rgba(232,196,118,.55)';
    ctx.lineWidth = active ? 2.6 : 1.6; rr(ctx, v.x, v.y, v.w, v.h, 10); ctx.stroke();
    ctx.fillStyle = active ? '#fff6e0' : '#cfe6dd';
    ctx.font = '700 18px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(v.label, v.x + v.w / 2, v.y + v.h / 2 + 1);
  }

  // Inventory strip: five slots, objects painted in, names beneath icons.
  ctx.fillStyle = '#9fc4ba'; ctx.font = '700 11px Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', SLOT.x + 2, 649);
  for (let i = 0; i < SLOT.count; i++) {
    const r = slotRect(i);
    const item = view.state.inventory[i];
    const selected = item && view.selected === item;
    ctx.fillStyle = selected ? '#6d4a16' : '#0e2c36';
    rr(ctx, r.x, r.y + 6, r.w, r.h - 6, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98c' : 'rgba(159,196,186,.4)';
    ctx.lineWidth = selected ? 3 : 1.6; rr(ctx, r.x, r.y + 6, r.w, r.h - 6, 10); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 28);
      ctx.fillStyle = selected ? '#ffe2a0' : '#dcefe6';
      ctx.font = '600 12.5px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name.replace(' watering', ''), r.x + r.w / 2, r.y + 58);
    }
  }

  for (const b of BUTTONS) {
    const off = b.id === 'sound' && view.muted;
    ctx.fillStyle = '#123a44'; rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(232,196,118,.55)'; ctx.lineWidth = 1.6;
    rr(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    ctx.fillStyle = off ? '#7d948c' : '#cfe6dd';
    ctx.font = '700 14.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(off ? 'Muted' : b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
  }
}

export function drawHoverLabel(ctx, x, y, text) {
  ctx.font = '700 17px Georgia, serif';
  const w = ctx.measureText(text).width + 28;
  const lx = Math.max(8, Math.min(1280 - w - 8, x - w / 2));
  const ly = Math.max(54, y - 52);
  ctx.fillStyle = 'rgba(8,28,38,.94)'; rr(ctx, lx, ly, w, 34, 9); ctx.fill();
  ctx.strokeStyle = '#ffd98c'; ctx.lineWidth = 2; rr(ctx, lx, ly, w, 34, 9); ctx.stroke();
  ctx.fillStyle = '#fff3cf'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, lx + w / 2, ly + 18);
}

export function drawEnding(ctx, s, t) {
  if (!s.bloomed) return;
  const w = 520, h = 152, x = (1280 - w) / 2, y = 104;
  ctx.fillStyle = 'rgba(10,34,42,.88)'; rr(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#ffd98c'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98c'; ctx.font = '700 34px Georgia, serif';
  ctx.fillText('☀  Morning, kept.  ☀', 640, y + 52);
  ctx.fillStyle = '#eaf6ef'; ctx.font = '18px Georgia, serif';
  ctx.fillText(`The dawn bloom is awake — in ${s.moves} keeper's actions.`, 640, y + 88);
  ctx.fillText('Pell remembers everything. Especially this.', 640, y + 116);
  ctx.fillStyle = `rgba(255,217,140,${0.88 + 0.12 * Math.sin(t * 4)})`;
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText('Press R or Restart to play again', 640, y + 138);
}
