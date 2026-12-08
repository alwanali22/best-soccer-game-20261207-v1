// pitch.js — ukuran lapangan, garis, dan gawang Kampung Kickoff.
export const PITCH = {
  x: 70,
  y: 96,
  w: 1140,
  h: 540,
  goalTop: 300,
  goalBottom: 420,
  goalDepth: 34,
};

export const MATCH_LENGTH_SEC = 120; // waktu nyata; tampil sebagai 90 menit
export const MINUTES_PER_REAL_SECOND = 0.75;

export function pitchCenterX() {
  return PITCH.x + PITCH.w / 2;
}

export function pitchCenterY() {
  return PITCH.y + PITCH.h / 2;
}

export function matchClockText(clockSec) {
  const total = Math.min(clockSec * MINUTES_PER_REAL_SECOND, 90);
  const minutes = Math.floor(total);
  const seconds = Math.floor((total - minutes) * 60);
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function stripe(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

export function drawPitch(ctx) {
  const p = PITCH;
  ctx.fillStyle = "#1d7a3a";
  ctx.fillRect(0, 0, 1280, 720);
  // Lajur rumput selang-seling.
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    if (i % 2 === 0) stripe(ctx, p.x + (i * p.w) / stripes, p.y, p.w / stripes, p.h, "#22863f");
  }
  // Garis luar.
  ctx.strokeStyle = "#f2f7f2";
  ctx.lineWidth = 3;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  // Garis tengah + lingkaran tengah.
  ctx.beginPath();
  ctx.moveTo(pitchCenterX(), p.y);
  ctx.lineTo(pitchCenterX(), p.y + p.h);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(pitchCenterX(), pitchCenterY(), 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#f2f7f2";
  ctx.beginPath();
  ctx.arc(pitchCenterX(), pitchCenterY(), 4, 0, Math.PI * 2);
  ctx.fill();
  // Kotak penalti kiri dan kanan.
  ctx.strokeRect(p.x, p.y + 130, 150, 280);
  ctx.strokeRect(p.x + p.w - 150, p.y + 130, 150, 280);
  // Kotak gawang (kecil).
  ctx.strokeRect(p.x, p.y + 195, 62, 150);
  ctx.strokeRect(p.x + p.w - 62, p.y + 195, 62, 150);
  // Titik penalti.
  ctx.beginPath();
  ctx.arc(p.x + 108, pitchCenterY(), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x + p.w - 108, pitchCenterY(), 4, 0, Math.PI * 2);
  ctx.fill();
  // Busur penalti.
  ctx.beginPath();
  ctx.arc(p.x + 108, pitchCenterY(), 62, -Math.PI / 3, Math.PI / 3);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x + p.w - 108, pitchCenterY(), 62, Math.PI * 2 / 3, Math.PI * 4 / 3);
  ctx.stroke();
  drawGoals(ctx);
}

export function drawGoals(ctx) {
  const p = PITCH;
  // Gawang kiri (Biru Samudra) dan kanan (Garuda Merah).
  drawOneGoal(ctx, p.x - p.goalDepth, p.goalTop, p.goalDepth, "left");
  drawOneGoal(ctx, p.x + p.w, p.goalTop, p.goalDepth, "right");
}

function drawOneGoal(ctx, x, y, depth, side) {
  const h = PITCH.goalBottom - PITCH.goalTop;
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.fillRect(x, y, depth, h);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, depth, h);
  // Jaring.
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 1;
  for (let gy = y + 12; gy < y + h; gy += 12) {
    ctx.beginPath();
    ctx.moveTo(x, gy);
    ctx.lineTo(x + depth, gy);
    ctx.stroke();
  }
  for (let gx = x + 8; gx < x + depth; gx += 8) {
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx, y + h);
    ctx.stroke();
  }
  // Tiang.
  ctx.fillStyle = side === "left" ? "#2f7fd0" : "#e23b3b";
  ctx.fillRect(side === "left" ? x + depth - 3 : x, y - 4, 6, 8);
  ctx.fillRect(side === "left" ? x + depth - 3 : x, y + h - 4, 6, 8);
}

export function inGoalMouth(y) {
  return y >= PITCH.goalTop + 4 && y <= PITCH.goalBottom - 4;
}
