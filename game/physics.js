// physics.js — hitung jarak, tabrakan lingkaran, dan gesekan bola.
export function distance(ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  return Math.sqrt(dx * dx + dy * dy);
}

export function clamp(value, min, max) {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function moveToward(x, y, tx, ty, maxStep) {
  const dx = tx - x;
  const dy = ty - y;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d <= maxStep || d === 0) return { x: tx, y: ty, arrived: true };
  return { x: x + (dx / d) * maxStep, y: y + (dy / d) * maxStep, arrived: false };
}

// Dorong dua lingkaran supaya tidak saling tumpuk; kembalikan true bila bersentuhan.
export function separateCircles(a, b, minGap) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const need = a.r + b.r + minGap;
  if (d === 0 || d >= need) return false;
  const push = (need - d) / 2;
  const nx = dx / d;
  const ny = dy / d;
  a.x -= nx * push;
  a.y -= ny * push;
  b.x += nx * push;
  b.y += ny * push;
  return true;
}

// Gesekan bola per detik (kecepatan dikali faktor ini tiap detik).
export function applyFriction(vx, vy, dt, rate) {
  const f = Math.pow(rate, dt);
  return { vx: vx * f, vy: vy * f };
}
