// main.js — game loop, walking, mouse and keyboard input, dialogue pacing.
// Click a hotspot and Wren walks to it and acts; click the floor to stroll.
// Verbs (Look / Talk / Take / Use), inventory objects, Tab + Enter, arrow
// keys, Q/E cycle inventory objects, H hints, M mutes, R restarts.

import { HOTSPOTS, ITEMS, freshState, objectiveFor, hintFor, interact, combineItems, examineItem } from './story.js';
import { drawScene, drawHotspotMarkers } from './scene-art.js';
import { drawWren, drawPell } from './characters.js';
import { VERBS, BUTTONS, DIALOGUE_RECT, slotRect, drawTopBar, drawDialogue, drawBottomBar, drawHoverLabel, drawEnding } from './interface.js';
import { ConservatoryAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = new ConservatoryAudio();
const W = 1280, H = 720, FLOOR_Y = 548;

let state, wren, verb, selected, dialogueQueue, currentLine, pendingAction;
let hoverHotspot = null, hoverUi = null, mouse = { x: 640, y: 300 };
let keys = new Set(), tabIndex = -1, lastStepSound = 0, lineDoneAt = null;

function resetGame(intro = true) {
  state = freshState();
  wren = { x: 430, facing: 1, targetX: null, walkPhase: 0, moving: false };
  verb = 'use';
  selected = null;
  dialogueQueue = [];
  currentLine = null;
  pendingAction = null;
  if (intro) {
    queueLines([
      { speaker: 'Pell', text: 'Keeper Wren. The dawn bloom has overslept, and the glass moon is setting.' },
      { speaker: 'Wren', text: 'Then we wake it. Click a brass ring to walk there; Q/E choose an object. Talk to Pell — he remembers everything.' },
    ]);
  }
  announce();
}

function announce() {
  statusEl.textContent = `${objectiveFor(state)} ${currentLine ? `${currentLine.speaker}: ${currentLine.text}` : ''}`
    + (selected ? ` Selected: ${ITEMS[selected].name}.` : '');
}

function queueLines(lines, sound = null, replace = false) {
  if (sound && audio[sound]) audio[sound]();
  if (replace) { dialogueQueue = []; currentLine = null; lineDoneAt = null; }
  dialogueQueue.push(...lines);
  if (!currentLine) advanceDialogue();
  announce();
}

function advanceDialogue() {
  lineDoneAt = null;
  currentLine = dialogueQueue.shift() || null;
  if (currentLine) currentLine.shown = 0;
  announce();
}

function applyResult(res) {
  state.moves++;
  queueLines(res.lines, res.sound, true);
  if (res.won) selected = null;
}

function doInteract(hotspot) {
  const res = interact(state, hotspot.id, verb, selected);
  selected = null; // one use per selection; the next click starts clean
  if (verb !== 'look' && verb !== 'talk') verb = 'use';
  applyResult(res);
}

function walkTo(x, action = null) {
  wren.targetX = Math.max(70, Math.min(1210, x));
  pendingAction = action;
  if (Math.abs(wren.targetX - wren.x) < 6) arrive();
}

function arrive() {
  wren.targetX = null;
  wren.moving = false;
  if (pendingAction) { const a = pendingAction; pendingAction = null; a(); }
}

function hotspotAt(x, y) {
  // Smallest matching hotspot wins, so the sundial beats the dome behind it.
  const hits = HOTSPOTS.filter((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] || null;
}
const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function hoverText() {
  if (!hoverHotspot) return null;
  const label = hoverHotspot.label(state);
  if (selected) return `Use ${ITEMS[selected].name} on ${label}`;
  const verbLabel = { look: 'Look at', talk: 'Talk to', take: 'Take', use: 'Use' }[verb];
  return `${verbLabel} ${label}`;
}

function onClick(x, y, rightButton = false) {
  audio.ensureStarted();
  // Dialogue bar: finish the line, then move to the next.
  if (inRect(x, y, DIALOGUE_RECT)) {
    if (currentLine && currentLine.shown < currentLine.text.length) {
      currentLine.shown = currentLine.text.length;
    } else if (dialogueQueue.length) advanceDialogue();
    audio.click();
    return;
  }
  for (const v of VERBS) if (inRect(x, y, v)) { verb = v.id; selected = null; audio.click(); return; }
  for (const b of BUTTONS) if (inRect(x, y, b)) { pressButton(b.id); return; }
  for (let i = 0; i < state.inventory.length; i++) {
    if (!inRect(x, y, slotRect(i))) continue;
    const item = state.inventory[i];
    if (rightButton) { applyResult(examineItem(item)); return; }
    if (selected && selected !== item) {
      const res = combineItems(state, selected, item);
      selected = null;
      applyResult(res);
    } else {
      selected = selected === item ? null : item;
      audio.click();
      // No line on select: the hover label already says what will happen.
    }
    return;
  }
  if (y > 640) return;
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    audio.click();
    const act = () => {
      wren.facing = hotspot.standX <= hotspot.x + hotspot.w / 2 ? 1 : -1;
      if (rightButton) applyResult(interact(state, hotspot.id, 'look', null));
      else doInteract(hotspot);
    };
    if (Math.abs(wren.x - hotspot.standX) < 26) act();
    else walkTo(hotspot.standX, act);
    return;
  }
  if (y > 430 && y <= 556) { walkTo(x); audio.click(); }
}

function pressButton(id) {
  audio.ensureStarted();
  if (id === 'hint') queueLines([{ speaker: 'Wren', text: hintFor(state) }], 'blip', true);
  if (id === 'sound') { audio.toggleMute(); audio.click(); }
  if (id === 'restart') { resetGame(); audio.click(); }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('mousemove', (e) => {
  mouse = canvasPos(e);
  const before = hoverHotspot?.id;
  hoverHotspot = mouse.y <= 556 ? hotspotAt(mouse.x, mouse.y) : null;
  hoverUi = [...VERBS, ...BUTTONS].some((r) => inRect(mouse.x, mouse.y, r))
    || state.inventory.some((_, i) => inRect(mouse.x, mouse.y, slotRect(i)));
  canvas.style.cursor = hoverHotspot || hoverUi ? 'pointer' : 'default';
  if (hoverHotspot && hoverHotspot.id !== before) audio.hoverTick();
});
canvas.addEventListener('mousedown', (e) => {
  canvas.focus();
  const p = canvasPos(e);
  onClick(p.x, p.y, e.button === 2);
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  audio.ensureStarted();
  const key = e.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'a', 'd'].includes(key)) { keys.add(key); e.preventDefault(); }
  if (key === 'tab') {
    e.preventDefault();
    tabIndex = (tabIndex + (e.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
    hoverHotspot = HOTSPOTS[tabIndex];
    mouse = { x: hoverHotspot.x + hoverHotspot.w / 2, y: hoverHotspot.y + 30 };
  }
  if ((key === 'enter' || key === ' ') && hoverHotspot) {
    e.preventDefault();
    onClick(hoverHotspot.x + hoverHotspot.w / 2, hoverHotspot.y + hoverHotspot.h / 2);
  }
  const verbKeys = { 1: 'look', 2: 'talk', 3: 'take', 4: 'use' };
  if (verbKeys[key]) { verb = verbKeys[key]; selected = null; }
  if (key === 'q' || key === 'e') {
    // Cycle selection through the inventory (and back to nothing), so the
    // whole game is playable keyboard-only: Tab to a hotspot, Q/E to pick
    // an object, Enter to use it there.
    const ring = [null, ...state.inventory];
    const at = ring.indexOf(selected);
    const step = key === 'e' ? 1 : ring.length - 1;
    selected = ring[(at + step) % ring.length];
    audio.click();
    announce();
  }
  if (key === 'h') pressButton('hint');
  if (key === 'm') pressButton('sound');
  if (key === 'r') pressButton('restart');
  if (key === 'escape') { selected = null; verb = 'use'; }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function update(dt, t) {
  // Keyboard stroll cancels any queued walk.
  const dir = (keys.has('arrowright') || keys.has('d') ? 1 : 0)
            - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
  if (dir !== 0) {
    wren.targetX = null; pendingAction = null;
    wren.x = Math.max(70, Math.min(1210, wren.x + dir * 300 * dt));
    wren.facing = dir; wren.moving = true;
    wren.walkPhase += dt * 11;
  } else if (wren.targetX !== null) {
    const dx = wren.targetX - wren.x;
    const step = 360 * dt;
    wren.facing = dx >= 0 ? 1 : -1;
    wren.moving = true;
    wren.walkPhase += dt * 11;
    if (Math.abs(dx) <= step) { wren.x = wren.targetX; arrive(); }
    else wren.x += Math.sign(dx) * step;
  } else wren.moving = false;

  if (wren.moving && t - lastStepSound > 0.34) { lastStepSound = t; audio.footstep(); }

  if (currentLine && currentLine.shown < currentLine.text.length) {
    const before = Math.floor(currentLine.shown);
    currentLine.shown = Math.min(currentLine.text.length, currentLine.shown + dt * 85);
    if (Math.floor(currentLine.shown) % 4 === 0 && Math.floor(currentLine.shown) !== before) {
      audio.blip(currentLine.speaker);
    }
  }
  // Lines advance on their own after a reading pause scaled to their
  // length (about 3-6 seconds), so a long line is never snatched away
  // unread; clicking the dialogue bar still skips ahead at once.
  if (currentLine && currentLine.shown >= currentLine.text.length && dialogueQueue.length) {
    const pause = Math.min(6, Math.max(3, 1.8 + currentLine.text.length * 0.04));
    if (lineDoneAt === null) lineDoneAt = t;
    else if (t - lineDoneAt > pause) advanceDialogue();
  } else if (!currentLine || currentLine.shown < currentLine.text.length) lineDoneAt = null;
}

function pleasedLevel() {
  const steps = [state.gotCrank, state.pumpPrimed, state.canFull || state.fernOpen,
    state.gotPod, state.planted, state.bloomed];
  return steps.filter(Boolean).length / steps.length;
}

function draw(t) {
  drawScene(ctx, state, t);
  drawHotspotMarkers(ctx, HOTSPOTS, hoverHotspot?.id, t, state);
  const pellFacing = wren.x >= 355 ? 1 : -1;
  drawPell(ctx, 355, FLOOR_Y, pellFacing, t, pleasedLevel());
  drawWren(ctx, wren.x, FLOOR_Y, wren.facing, wren.walkPhase, wren.moving, t, Boolean(selected));
  drawEnding(ctx, state, t);
  drawTopBar(ctx, objectiveFor(state));
  drawDialogue(ctx, currentLine
    ? { ...currentLine, more: dialogueQueue.length > 0 }
    : { speaker: 'Wren', text: 'Click a brass ring to explore. H is a hint, if the moon is impatient.', shown: 999 },
    t);
  drawBottomBar(ctx, { state, verb, selected, muted: audio.muted });
  const label = hoverText();
  if (label) drawHoverLabel(ctx, mouse.x, mouse.y, label);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt, now / 1000);
  draw(now / 1000);
  requestAnimationFrame(frame);
}

// Screenshot stagings (?shot=cover|pump|fern|end): each is a real, reachable
// moment of the game, posed so the cover proves scene, character, hotspots,
// dialogue and inventory at a glance.
function applyShotMode(name) {
  resetGame(false);
  const pose = (patch, x, facing, line, hoverId, sel = null) => {
    Object.assign(state, patch);
    wren.x = x; wren.facing = facing; selected = sel;
    dialogueQueue = [];
    currentLine = { ...line, shown: line.text.length };
    hoverHotspot = HOTSPOTS.find((h) => h.id === hoverId);
    mouse = { x: hoverHotspot.x + hoverHotspot.w / 2, y: hoverHotspot.y + 26 };
    announce();
  };
  if (name === 'cover') {
    state.inventory = ['lens', 'can', 'crank'];
    pose({ gotCrank: true, metPell: true }, 448, 1,
      { speaker: 'Pell', text: 'That crank belongs to the rain pump. Mind the third turn; it bites.' },
      'pump', 'crank');
  } else if (name === 'pump') {
    state.inventory = ['lens', 'can', 'crank'];
    pose({ gotCrank: true, pumpPrimed: true, metPell: true }, 486, 1,
      { speaker: 'Wren', text: 'Rain! Indoors! The pump is singing — now fill the can.' },
      'pump', 'can');
  } else if (name === 'fern') {
    state.inventory = ['lens', 'can', 'crank'];
    pose({ gotCrank: true, pumpPrimed: true, fernOpen: true, metPell: true }, 700, 1,
      { speaker: 'Pell', text: 'A moonseed pod. The fern has guarded it longer than I have guarded the fern.' },
      'fern');
    verb = 'take';
  } else if (name === 'end') {
    state.inventory = ['lens', 'can', 'crank'];
    pose({ gotCrank: true, pumpPrimed: true, fernOpen: true, gotPod: true,
           planted: true, bloomed: true, metPell: true, moves: 9 }, 892, 1,
      { speaker: 'Wren', text: 'Morning, kept. We did that, Pell.' },
      'bloom');
    verb = 'look';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotMode(shot); else resetGame();
requestAnimationFrame(frame);
