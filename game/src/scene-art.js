// scene-art.js — the painted conservatory, drawn fresh every frame on canvas.
// Layered glass arches, a setting glass moon, brass gears, tiled floor in
// perspective, and the five story props whose look changes with the puzzle:
// satchel, rain pump, humming fern, glass sundial and the dawn bloom dome.

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fillStyle = fill; ctx.fill();
}
function gear(ctx, x, y, r, teeth, angle, fill, hole) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.fillStyle = fill; ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * TAU, step = TAU / teeth;
    ctx.arc(0, 0, r, a, a + step * 0.45);
    ctx.arc(0, 0, r * 0.82, a + step * 0.45, a + step);
  }
  ctx.closePath(); ctx.fill();
  ellipse(ctx, 0, 0, r * 0.34, r * 0.34, hole);
  ctx.restore();
}
function leaf(ctx, x, y, len, angle, width, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -width, len, 0);
  ctx.quadraticCurveTo(len * 0.5, width, 0, 0);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = 'rgba(10,40,30,.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(len * 0.5, width * 0.12, len - 4, 0); ctx.stroke();
  ctx.restore();
}
function frond(ctx, x, y, len, angle, sway, fill) {
  const bend = Math.sin(sway) * 10;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  ctx.strokeStyle = fill; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -len * 0.28 + bend, len, -len * 0.1 + bend * 1.6);
  ctx.stroke();
  for (let i = 1; i <= 7; i++) {
    const t = i / 8, px = len * t, py = -len * 0.28 * Math.sin(t * Math.PI * 0.7) + bend * t;
    leaf(ctx, px, py, 34 - i * 2.4, -0.85 + t * 0.5, 7, fill);
    leaf(ctx, px, py, 30 - i * 2.2, 0.75 - t * 0.4, 6, fill);
  }
  ctx.restore();
}

function drawSkyAndGlass(ctx, s, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  if (s.bloomed) { sky.addColorStop(0, '#2b5a72'); sky.addColorStop(0.55, '#7fae9d'); sky.addColorStop(1, '#e8c98a'); }
  else { sky.addColorStop(0, '#0a2438'); sky.addColorStop(0.55, '#14404e'); sky.addColorStop(1, '#1d5a52'); }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 560);

  // Stars, thinning as dawn arrives.
  ctx.fillStyle = s.bloomed ? 'rgba(255,255,240,.25)' : 'rgba(255,255,240,.85)';
  for (let i = 0; i < 90; i++) {
    const x = (i * 173) % 1280, y = (i * 97) % 330;
    const tw = 0.6 + 0.4 * Math.sin(t * 1.7 + i);
    ctx.globalAlpha = tw * (s.bloomed ? 0.35 : 0.9);
    ctx.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
  }
  ctx.globalAlpha = 1;

  // The glass moon, setting behind the gate; the sun takes its place at the end.
  const mx = 656, my = s.bloomed ? 300 : 168 + Math.sin(t * 0.2) * 3;
  const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 190);
  glow.addColorStop(0, s.bloomed ? 'rgba(255,214,130,.85)' : 'rgba(190,230,235,.55)');
  glow.addColorStop(1, 'rgba(190,230,235,0)');
  ctx.fillStyle = glow; ctx.fillRect(mx - 200, my - 200, 400, 400);
  ellipse(ctx, mx, my, s.bloomed ? 62 : 52, s.bloomed ? 62 : 52, s.bloomed ? '#ffd98c' : '#dcefe9');
  if (!s.bloomed) {
    ellipse(ctx, mx - 16, my - 10, 9, 9, 'rgba(150,190,190,.5)');
    ellipse(ctx, mx + 14, my + 16, 7, 7, 'rgba(150,190,190,.45)');
    ellipse(ctx, mx + 22, my - 18, 5, 5, 'rgba(150,190,190,.4)');
  }

  // Distant rooftops and hills through the glass.
  ctx.fillStyle = s.bloomed ? 'rgba(38,80,80,.55)' : 'rgba(8,34,44,.75)';
  ctx.beginPath(); ctx.moveTo(0, 430);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 400 + Math.sin(x * 0.011) * 34);
  ctx.lineTo(1280, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();

  // Glass arches: five bays, brass ribs, a whisper of reflection.
  for (let i = 0; i < 5; i++) {
    const x = 40 + i * 248;
    ctx.strokeStyle = 'rgba(212,175,105,.75)'; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, 470); ctx.lineTo(x, 190);
    ctx.quadraticCurveTo(x + 104, 38, x + 208, 190);
    ctx.lineTo(x + 208, 470); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,230,225,.16)'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(x + 26, 440); ctx.lineTo(x + 92, 130); ctx.stroke();
    ctx.strokeStyle = 'rgba(212,175,105,.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 300); ctx.lineTo(x + 208, 300); ctx.stroke();
  }
  // Hanging gears turn slowly in the roof.
  gear(ctx, 238, 118, 44, 9, t * 0.08, 'rgba(176,132,64,.8)', '#123a44');
  gear(ctx, 1052, 104, 56, 11, -t * 0.06, 'rgba(176,132,64,.75)', '#123a44');
  gear(ctx, 1128, 168, 30, 8, t * 0.11, 'rgba(198,156,84,.8)', '#14404a');
}

function drawFloor(ctx, s) {
  const floor = ctx.createLinearGradient(0, 452, 0, 560);
  floor.addColorStop(0, s.bloomed ? '#5d7268' : '#274b4c');
  floor.addColorStop(1, s.bloomed ? '#8a7a5c' : '#17363a');
  ctx.fillStyle = floor; ctx.fillRect(0, 452, 1280, 108);
  ctx.strokeStyle = 'rgba(220,190,130,.28)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    ctx.beginPath(); ctx.moveTo(i * 116 - 60, 560); ctx.lineTo(640 + (i - 6) * 86, 452); ctx.stroke();
  }
  [470, 492, 518, 548].forEach((y) => { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); });
  // A round mosaic medallion under the pump.
  ellipse(ctx, 640, 528, 210, 30, 'rgba(212,175,105,.14)');
  ctx.strokeStyle = 'rgba(212,175,105,.45)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 528, 210, 30, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 528, 130, 18, 0, 0, TAU); ctx.stroke();
}

function drawPlantBeds(ctx, t) {
  for (let i = 0; i < 14; i++) {
    const bx = 20 + i * 96;
    ellipse(ctx, bx, 466, 62, 26, i % 2 ? '#17493c' : '#1b5546');
  }
  // Back beds of broad leaves behind the walk line.
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 50 + Math.sin(i * 7) * 12;
    if (x > 470 && x < 700) continue; // keep the pump clearing readable
    const sway = Math.sin(t * 0.9 + i) * 0.05;
    leaf(ctx, x, 470, 74 + (i % 4) * 14, -Math.PI / 2 + sway + (i % 3 - 1) * 0.35, 15,
      i % 3 ? '#1e6b52' : '#2a8560');
  }
  // Hanging vines from the ribs.
  ctx.strokeStyle = 'rgba(42,133,96,.8)'; ctx.lineWidth = 3;
  [150, 420, 900, 1180].forEach((x, i) => {
    ctx.beginPath(); ctx.moveTo(x, 60);
    ctx.quadraticCurveTo(x + Math.sin(t + i) * 8, 150, x + 6, 210 + i * 14); ctx.stroke();
    for (let j = 0; j < 5; j++) leaf(ctx, x + Math.sin(t + i + j) * 5, 92 + j * 30, 26, j % 2 ? 0.5 : 2.6, 7, '#2a8560');
  });
}

function drawSatchelBench(ctx, s) {
  // Bench
  ctx.fillStyle = '#5a4030'; rr(ctx, 66, 486, 190, 16, 6); ctx.fill();
  ctx.fillStyle = '#43301f';
  ctx.fillRect(84, 502, 14, 42); ctx.fillRect(224, 502, 14, 42);
  ctx.fillStyle = '#6d4f38'; rr(ctx, 66, 470, 190, 14, 6); ctx.fill();
  // Satchel, open once the crank is taken.
  ctx.fillStyle = '#8a5a34'; rr(ctx, 108, 424, 104, 58, 14); ctx.fill();
  ctx.fillStyle = '#a06a3e'; rr(ctx, 108, 424, 104, s.gotCrank ? 20 : 34, 14); ctx.fill();
  ctx.strokeStyle = '#5f3c20'; ctx.lineWidth = 4; rr(ctx, 108, 424, 104, 58, 14); ctx.stroke();
  ctx.fillStyle = '#d4af69'; rr(ctx, 148, 448, 24, 16, 4); ctx.fill();
  ctx.strokeStyle = '#5f3c20'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(160, 424, 30, Math.PI, TAU); ctx.stroke();
  if (!s.gotCrank) { // the crank peeks out, glinting
    ctx.strokeStyle = '#e8c476'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(186, 430); ctx.lineTo(210, 404); ctx.lineTo(228, 412); ctx.stroke();
    ellipse(ctx, 228, 412, 7, 7, '#8a5a34');
  }
  // A potted sprout beside the bench.
  ctx.fillStyle = '#9c5638'; ctx.beginPath();
  ctx.moveTo(262, 500); ctx.lineTo(298, 500); ctx.lineTo(290, 540); ctx.lineTo(270, 540); ctx.closePath(); ctx.fill();
  leaf(ctx, 280, 502, 44, -1.9, 10, '#2a8560');
  leaf(ctx, 280, 502, 50, -1.2, 11, '#35a06e');
}

function drawPump(ctx, s, t) {
  const x = 576;
  ellipse(ctx, x, 532, 86, 14, 'rgba(0,0,0,.3)');
  // Stone basin
  ctx.fillStyle = '#4c6a68'; rr(ctx, x - 72, 486, 144, 44, 12); ctx.fill();
  ctx.fillStyle = '#63837f'; rr(ctx, x - 72, 486, 144, 14, 7); ctx.fill();
  ellipse(ctx, x, 492, 60, 9, s.pumpPrimed ? '#7fd4d8' : '#33514f');
  if (s.pumpPrimed) {
    ctx.strokeStyle = 'rgba(200,245,250,.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x, 492, 18 + ((t * 26 + i * 16) % 42), 3 + ((t * 26 + i * 16) % 42) * 0.16, 0, 0, TAU);
      ctx.stroke();
    }
  }
  // Brass column, wheel and spout.
  const brass = ctx.createLinearGradient(x - 26, 0, x + 26, 0);
  brass.addColorStop(0, '#8a6428'); brass.addColorStop(0.5, '#e0b96a'); brass.addColorStop(1, '#8a6428');
  ctx.fillStyle = brass; rr(ctx, x - 20, 372, 40, 122, 12); ctx.fill();
  gear(ctx, x, 352, 34, 10, s.pumpPrimed ? t * 0.9 : 0.4, '#c69c54', '#274b4c');
  ellipse(ctx, x, 352, 11, 11, '#e8c476');
  ctx.strokeStyle = brass; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 12, 398); ctx.quadraticCurveTo(x + 58, 392, x + 62, 428); ctx.stroke();
  ellipse(ctx, x + 62, 432, 11, 8, '#8a6428');
  // Crank socket: empty square, or the fitted crank turning.
  if (s.pumpPrimed) {
    const a = t * 2.4;
    ctx.strokeStyle = '#e8c476'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(x - 20, 430);
    ctx.lineTo(x - 20 + Math.cos(a) * 30, 430 + Math.sin(a) * 30); ctx.stroke();
    ellipse(ctx, x - 20 + Math.cos(a) * 30, 430 + Math.sin(a) * 30, 8, 8, '#8a5a34');
  } else {
    ctx.fillStyle = '#20393c'; rr(ctx, x - 34, 418, 22, 22, 4); ctx.fill();
    ctx.strokeStyle = '#e8c476'; ctx.lineWidth = 3; rr(ctx, x - 34, 418, 22, 22, 4); ctx.stroke();
  }
  // Falling water arc into the basin.
  if (s.pumpPrimed) {
    ctx.strokeStyle = 'rgba(165,230,240,.9)'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 62, 438);
    ctx.quadraticCurveTo(x + 66, 472, x + 44, 490); ctx.stroke();
    ctx.fillStyle = 'rgba(210,250,255,.95)';
    for (let i = 0; i < 14; i++) {
      const p = (t * 1.6 + i / 14) % 1;
      ctx.fillRect(x + 62 + Math.sin(p * 3) * 4 - p * 18, 438 + p * 52, 3, 5);
    }
  }
  // Pressure gauge.
  ellipse(ctx, x, 404, 15, 15, '#f2e6c8');
  ctx.strokeStyle = '#8a6428'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, 404, 15, 0, TAU); ctx.stroke();
  const needle = s.pumpPrimed ? -0.7 + Math.sin(t * 7) * 0.12 : 2.2;
  ctx.strokeStyle = '#a03c30'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, 404);
  ctx.lineTo(x + Math.cos(needle) * 11, 404 + Math.sin(needle) * 11); ctx.stroke();
}

function drawFern(ctx, s, t) {
  const x = 785, y = 522;
  ellipse(ctx, x, y + 8, 96, 14, 'rgba(0,0,0,.3)');
  ctx.fillStyle = '#7a4a30'; ctx.beginPath();
  ctx.moveTo(x - 58, y - 34); ctx.lineTo(x + 58, y - 34);
  ctx.lineTo(x + 42, y + 12); ctx.lineTo(x - 42, y + 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#96603c'; rr(ctx, x - 64, y - 48, 128, 18, 7); ctx.fill();
  const open = s.fernOpen;
  const angles = open
    ? [-2.75, -2.35, -0.55, -0.15, -1.45]
    : [-2.2, -1.85, -1.45, -1.05, -0.7];
  angles.forEach((a, i) => {
    frond(ctx, x, y - 42, open ? 128 : 112, a, t * 1.3 + i * 1.7,
      i % 2 ? '#2f9e6e' : '#23855c');
  });
  // Humming motes: faster and brighter while thirsty.
  ctx.fillStyle = open ? 'rgba(190,255,215,.5)' : 'rgba(190,255,215,.95)';
  for (let i = 0; i < 8; i++) {
    const a = t * (open ? 0.7 : 2.2) + i * 0.8;
    ctx.fillRect(x + Math.cos(a) * (52 + i * 4), y - 96 + Math.sin(a * 1.3) * 26, 3, 3);
  }
  if (open && !s.gotPod) {
    // The moonseed pod, held out and glowing.
    const py = y - 104 + Math.sin(t * 2) * 4;
    const glow = ctx.createRadialGradient(x, py, 4, x, py, 58);
    glow.addColorStop(0, 'rgba(255,224,150,.9)'); glow.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 60, py - 60, 120, 120);
    ellipse(ctx, x, py, 20, 27, '#e8b85c');
    ellipse(ctx, x - 6, py - 8, 7, 11, '#ffe2a0');
    ctx.strokeStyle = '#9a6c28'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, py, 20, 27, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, py - 27); ctx.quadraticCurveTo(x + 8, py - 40, x + 16, py - 42); ctx.stroke();
  }
}

function drawSundial(ctx, s, t) {
  const x = 918, y = 532;
  ellipse(ctx, x, y + 4, 52, 10, 'rgba(0,0,0,.3)');
  ctx.fillStyle = '#5d7a76'; rr(ctx, x - 12, y - 52, 24, 52, 6); ctx.fill();
  ctx.fillStyle = '#7fa39c';
  ctx.beginPath(); ctx.ellipse(x, y - 56, 46, 15, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#d4af69'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(x, y - 56, 46, 15, 0, 0, TAU); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + i * (Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * 34, y - 56 + Math.sin(a) * 10);
    ctx.lineTo(x + Math.cos(a) * 42, y - 56 + Math.sin(a) * 13);
    ctx.stroke();
  }
  // Glass gnomon catching the moonlight.
  ctx.fillStyle = s.readSundial ? 'rgba(190,240,240,.85)' : 'rgba(150,210,215,.55)';
  ctx.beginPath(); ctx.moveTo(x - 4, y - 56); ctx.lineTo(x + 4, y - 56); ctx.lineTo(x + 2, y - 96);
  ctx.closePath(); ctx.fill();
  if (s.readSundial) ellipse(ctx, x + 2, y - 96, 4 + Math.sin(t * 3), 4 + Math.sin(t * 3), '#eaffff');
}

function drawBloomDome(ctx, s, t) {
  const x = 1090, base = 530;
  ellipse(ctx, x, base + 4, 128, 16, 'rgba(0,0,0,.32)');
  // Bed and soil.
  ctx.fillStyle = '#6d4f38'; rr(ctx, x - 104, base - 42, 208, 44, 12); ctx.fill();
  ctx.fillStyle = '#3d2c1e'; rr(ctx, x - 94, base - 50, 188, 20, 9); ctx.fill();
  ctx.fillStyle = '#d4af69'; rr(ctx, x - 52, base - 30, 104, 20, 5); ctx.fill();
  ctx.fillStyle = '#4a3418'; ctx.font = '700 12.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('DAWN BLOOM', x, base - 16);
  // The plant: bare bed, planted sprout, or the open dawn bloom.
  if (s.bloomed) {
    ctx.strokeStyle = '#2f9e6e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, base - 44);
    ctx.quadraticCurveTo(x - 8, base - 120, x, base - 178); ctx.stroke();
    leaf(ctx, x - 4, base - 96, 62, 2.7, 15, '#35a06e');
    leaf(ctx, x + 2, base - 126, 58, 0.35, 14, '#2f9e6e');
    const fy = base - 196, pulse = 1 + Math.sin(t * 1.6) * 0.03;
    const glow = ctx.createRadialGradient(x, fy, 8, x, fy, 150);
    glow.addColorStop(0, 'rgba(255,205,110,.8)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow; ctx.fillRect(x - 155, fy - 155, 310, 310);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + Math.sin(t * 0.5) * 0.04;
      leaf(ctx, x, fy, 74 * pulse, a, 20, i % 2 ? '#f2a65a' : '#f7c873');
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.4;
      leaf(ctx, x, fy, 46 * pulse, a, 15, '#ffe0a0');
    }
    ellipse(ctx, x, fy, 24, 24, '#fff3cf');
    ellipse(ctx, x, fy, 13, 13, '#f7c873');
  } else if (s.planted) {
    ctx.strokeStyle = '#35a06e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, base - 44); ctx.quadraticCurveTo(x + 4, base - 78, x, base - 104); ctx.stroke();
    leaf(ctx, x, base - 88, 40, 2.8, 11, '#35a06e');
    leaf(ctx, x, base - 100, 38, 0.3, 10, '#2f9e6e');
    ellipse(ctx, x, base - 112, 13, 18, '#e8b85c'); // closed bud
    ctx.strokeStyle = '#9a6c28'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(x, base - 112, 13, 18, 0, 0, TAU); ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.font = '600 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('· empty bed ·', x, base - 62);
  }
  // Glass dome over it all, brass ribs, winding socket at the side.
  ctx.fillStyle = 'rgba(170,225,230,.13)';
  ctx.beginPath(); ctx.arc(x, base - 40, 118, Math.PI, TAU);
  ctx.lineTo(x + 118, base - 40); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(212,175,105,.9)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(x, base - 40, 118, Math.PI, TAU); ctx.stroke();
  [-0.62, 0, 0.62].forEach((k) => {
    ctx.beginPath();
    ctx.ellipse(x, base - 40, Math.abs(k) * 150 + 4, 118, 0, Math.PI, TAU);
    ctx.strokeStyle = 'rgba(212,175,105,.4)'; ctx.lineWidth = 3; ctx.stroke();
  });
  ctx.strokeStyle = 'rgba(230,250,250,.5)'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, base - 40, 102, Math.PI * 1.18, Math.PI * 1.42); ctx.stroke();
  ellipse(ctx, x, base - 162, 10, 10, '#d4af69');
  // Winding socket.
  ctx.fillStyle = '#20393c'; rr(ctx, x - 128, base - 74, 24, 24, 5); ctx.fill();
  ctx.strokeStyle = '#e8c476'; ctx.lineWidth = 3; rr(ctx, x - 128, base - 74, 24, 24, 5); ctx.stroke();
  gear(ctx, x - 116, base - 96, 17, 8, s.bloomed ? t * 0.8 : 0.3, '#c69c54', '#274b4c');
}

export function drawScene(ctx, s, t) {
  drawSkyAndGlass(ctx, s, t);
  drawFloor(ctx, s);
  drawPlantBeds(ctx, t);
  drawSatchelBench(ctx, s);
  drawPump(ctx, s, t);
  drawFern(ctx, s, t);
  drawSundial(ctx, s, t);
  drawBloomDome(ctx, s, t);
  // Fireflies drifting through the warm air.
  for (let i = 0; i < 22; i++) {
    const x = (i * 211 + Math.sin(t * 0.4 + i * 2) * 36 + 1280) % 1280;
    const y = 240 + ((i * 67) % 240) + Math.cos(t * 0.7 + i) * 14;
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.3 + i * 1.7));
    ellipse(ctx, x, y, 2.6, 2.6, '#ffe9a8');
  }
  ctx.globalAlpha = 1;
  // Soft vignette to seat the scene.
  const v = ctx.createRadialGradient(640, 300, 420, 640, 320, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,10,14,.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 560);
}

// Brass ring markers so usable things read at a glance; the hovered one
// brightens and grows. Drawn over the scene, under the interface.
export function drawHotspotMarkers(ctx, hotspots, hoverId, t, s) {
  for (const h of hotspots) {
    const [cx, cy] = h.mark || [h.x + h.w / 2, h.y + 16];
    const hovered = h.id === hoverId;
    const r = (hovered ? 11 : 7.5) + Math.sin(t * 3 + cx) * 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
    ctx.fillStyle = hovered ? 'rgba(255,214,130,.95)' : 'rgba(20,44,48,.55)';
    ctx.fill();
    ctx.strokeStyle = hovered ? '#fff3cf' : 'rgba(232,196,118,.95)';
    ctx.lineWidth = hovered ? 3.5 : 2.5; ctx.stroke();
    ellipse(ctx, cx, cy, hovered ? 3.4 : 2.4, hovered ? 3.4 : 2.4,
      hovered ? '#7a4a16' : '#ffe2a0');
    if (hovered) {
      ctx.strokeStyle = 'rgba(255,226,160,.85)'; ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 6]); rr(ctx, h.x, h.y, h.w, h.h, 14); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  void s;
}
