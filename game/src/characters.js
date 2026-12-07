// characters.js — Wren the apprentice keeper and Pell the brass gardener.
// Both are drawn from simple painted shapes with a readable silhouette:
// Wren in a teal keeper's coat and amber scarf, Pell a round-bellied
// automaton with a watering-can hat and a key in his back that turns
// faster when he is pleased.

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

// Wren: x = centre, feetY = ground line, facing = 1 right / -1 left,
// walkPhase advances while moving; idle breathing when still.
export function drawWren(ctx, x, feetY, facing, walkPhase, moving, t, holding) {
  const h = 168;
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(t * 1.8) * 1.6;
  const top = feetY - h - bob;
  ellipse(ctx, x, feetY + 4, 40, 9, 'rgba(0,0,0,.35)');
  ctx.save(); ctx.translate(x, 0); ctx.scale(facing, 1);

  // Legs and boots, swinging against each other while walking.
  const swing = moving ? Math.sin(walkPhase) * 22 : 7;
  limb(ctx, -6, feetY - 58 - bob, -6 + swing, feetY - 6, 15, '#33414f');
  limb(ctx, 8, feetY - 58 - bob, 8 - swing, feetY - 6, 15, '#2a3644');
  ellipse(ctx, -6 + swing + 5, feetY - 4, 13, 6, '#4a3220');
  ellipse(ctx, 8 - swing + 5, feetY - 4, 13, 6, '#3d2a1a');

  // Keeper's coat: teal, flared, brass buttons, belt with a key ring.
  const coat = ctx.createLinearGradient(-30, top, 34, top);
  coat.addColorStop(0, '#175263'); coat.addColorStop(0.55, '#1f7183'); coat.addColorStop(1, '#14424f');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, top + 52);
  ctx.quadraticCurveTo(-34, top + 104, -30, feetY - 44 - bob);
  ctx.quadraticCurveTo(0, feetY - 34 - bob, 32, feetY - 44 - bob);
  ctx.quadraticCurveTo(30, top + 100, 18, top + 52);
  ctx.quadraticCurveTo(0, top + 42, -17, top + 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a4030'; ctx.fillRect(-24, top + 96, 50, 10); // belt
  ellipse(ctx, 2, top + 101, 7, 6, '#d4af69');
  ctx.strokeStyle = '#d4af69'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(22, top + 112, 7, 0, Math.PI * 2); ctx.stroke();
  [64, 78].forEach((dy) => ellipse(ctx, 8, top + dy, 3.4, 3.4, '#e8c476'));

  // Arms: back arm swings, front arm reaches when holding an object up.
  const armSwing = moving ? Math.sin(walkPhase) * 14 : Math.sin(t * 1.8) * 2;
  limb(ctx, -14, top + 58, -26 - armSwing * 0.5, top + 108, 13, '#175263');
  ellipse(ctx, -26 - armSwing * 0.5, top + 112, 7, 7, '#e8b48c');
  if (holding) {
    limb(ctx, 16, top + 58, 38, top + 88, 13, '#1f7183');
    ellipse(ctx, 40, top + 90, 7, 7, '#e8b48c');
  } else {
    limb(ctx, 16, top + 58, 28 + armSwing * 0.5, top + 108, 13, '#1f7183');
    ellipse(ctx, 28 + armSwing * 0.5, top + 112, 7, 7, '#e8b48c');
  }

  // Amber scarf, fluttering a little.
  ctx.fillStyle = '#e09a3c';
  ctx.beginPath();
  ctx.moveTo(-14, top + 44); ctx.quadraticCurveTo(2, top + 56, 18, top + 44);
  ctx.quadraticCurveTo(16, top + 62, 2, top + 64);
  ctx.quadraticCurveTo(-14, top + 62, -14, top + 44);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-12, top + 56);
  ctx.quadraticCurveTo(-26 - Math.sin(t * 3) * 4, top + 78, -20, top + 96);
  ctx.quadraticCurveTo(-8, top + 88, -4, top + 60);
  ctx.closePath(); ctx.fillStyle = '#c9822e'; ctx.fill();

  // Head: warm skin, dark bob hair, one visible eye looking where she faces.
  ellipse(ctx, 2, top + 26, 21, 24, '#f0bd93');
  ctx.fillStyle = '#3a2a22';
  ctx.beginPath(); ctx.arc(0, top + 20, 23, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-22, top + 18); ctx.quadraticCurveTo(-26, top + 52, -14, top + 56);
  ctx.quadraticCurveTo(-16, top + 34, -12, top + 20); ctx.closePath(); ctx.fill();
  ellipse(ctx, 12, top + 28, 3, 4.2, '#2a1e16');       // eye
  ctx.strokeStyle = '#2a1e16'; ctx.lineWidth = 2.2;    // brow
  ctx.beginPath(); ctx.moveTo(7, top + 20); ctx.lineTo(16, top + 19); ctx.stroke();
  ctx.strokeStyle = '#a05a3c'; ctx.lineWidth = 2.4;    // mouth
  ctx.beginPath(); ctx.arc(11, top + 38, 5, 0.15 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  ellipse(ctx, 16, top + 35, 5, 3.4, 'rgba(232,140,110,.55)'); // cheek
  // Brass hairpin shaped like a leaf.
  ellipse(ctx, -13, top + 8, 7, 3.6, '#d4af69');
  ctx.restore();
}

// Pell: a brass gardener automaton. pleased 0..1 spins his back key and
// lifts his watering-can hat; he always faces Wren when she is near.
export function drawPell(ctx, x, feetY, facing, t, pleased) {
  ellipse(ctx, x, feetY + 4, 46, 10, 'rgba(0,0,0,.35)');
  ctx.save(); ctx.translate(x, 0); ctx.scale(facing, 1);
  const bob = Math.sin(t * 1.4) * 2;
  const base = feetY + bob;

  // Stumpy legs and wide feet.
  limb(ctx, -14, base - 34, -16, base - 8, 15, '#8a6428');
  limb(ctx, 16, base - 34, 18, base - 8, 15, '#7a5622');
  ellipse(ctx, -14, base - 5, 17, 7, '#5f441c');
  ellipse(ctx, 20, base - 5, 17, 7, '#5f441c');

  // Round boiler belly with a pressure gauge and rivets.
  const brass = ctx.createLinearGradient(-46, 0, 48, 0);
  brass.addColorStop(0, '#966f2c'); brass.addColorStop(0.45, '#e3bc6e'); brass.addColorStop(1, '#8a6428');
  ellipse(ctx, 0, base - 92, 47, 58, brass);
  ctx.strokeStyle = 'rgba(95,68,28,.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, base - 92, 47, 58, 0, 0, Math.PI * 2); ctx.stroke();
  ellipse(ctx, 4, base - 96, 17, 17, '#f2e6c8');
  ctx.strokeStyle = '#8a6428'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(4, base - 96, 17, 0, Math.PI * 2); ctx.stroke();
  const needle = -2.2 + pleased * 1.5 + Math.sin(t * 2.2) * 0.08;
  ctx.strokeStyle = '#a03c30'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(4, base - 96);
  ctx.lineTo(4 + Math.cos(needle) * 12, base - 96 + Math.sin(needle) * 12); ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(ctx, Math.cos(a) * 40, base - 92 + Math.sin(a) * 50, 3, 3, '#7a5622');
  }
  // A little sprout growing from a crack in his shoulder. He waters it.
  ctx.strokeStyle = '#35a06e'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-34, base - 138);
  ctx.quadraticCurveTo(-40, base - 154, -36, base - 164); ctx.stroke();
  ellipse(ctx, -42, base - 162, 8, 4.4, '#35a06e');
  ellipse(ctx, -30, base - 168, 8, 4.4, '#2f9e6e');

  // Arms: one waves slowly, the other holds pruning shears.
  const wave = Math.sin(t * 1.7) * (6 + pleased * 10);
  limb(ctx, -42, base - 118, -64, base - 88 + wave, 13, '#a87c34');
  ellipse(ctx, -66, base - 84 + wave, 8, 8, '#c69c54');
  limb(ctx, 42, base - 118, 62, base - 82, 13, '#a87c34');
  ellipse(ctx, 64, base - 78, 8, 8, '#c69c54');
  ctx.strokeStyle = '#cfd8d4'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(64, base - 78); ctx.lineTo(84, base - 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(64, base - 78); ctx.lineTo(88, base - 72); ctx.stroke();

  // Head: dome, glowing eyes, grille mouth, watering-can hat.
  ellipse(ctx, 0, base - 172, 30, 28, brass);
  ctx.strokeStyle = 'rgba(95,68,28,.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, base - 172, 30, 28, 0, 0, Math.PI * 2); ctx.stroke();
  const blink = Math.sin(t * 0.9) > 0.985 ? 0.4 : 3.6;
  ellipse(ctx, 11, base - 178, 4.6, blink, '#bff3e2');
  ellipse(ctx, -9, base - 178, 4.6, blink, '#bff3e2');
  ctx.strokeStyle = '#5f441c'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-8, base - 160 + i * 5); ctx.lineTo(12, base - 160 + i * 5); ctx.stroke();
  }
  const hatLift = pleased * 5 + Math.sin(t * 1.4) * 1.2;
  ctx.fillStyle = '#3f7d6b';
  ctx.beginPath();
  ctx.moveTo(-24, base - 196 - hatLift); ctx.lineTo(24, base - 196 - hatLift);
  ctx.lineTo(17, base - 220 - hatLift); ctx.lineTo(-17, base - 220 - hatLift);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f7d6b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(20, base - 206 - hatLift);
  ctx.quadraticCurveTo(40, base - 214 - hatLift, 46, base - 198 - hatLift); ctx.stroke();
  ellipse(ctx, 47, base - 196 - hatLift, 6, 5, '#2f5f51');

  // Back key, turning with his mood.
  const a = t * (0.5 + pleased * 2.4);
  ctx.save(); ctx.translate(-48, base - 112); ctx.rotate(a);
  ctx.strokeStyle = '#e8c476'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-16, 0); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-24, -8, 8, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-24, 8, 8, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.restore();
}
