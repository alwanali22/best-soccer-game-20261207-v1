// ball.js — keadaan bola, tendangan, pantulan, dan deteksi gol.
import { PITCH, inGoalMouth } from "./pitch.js";
import { clamp, applyFriction } from "./physics.js";

export function createBall() {
  return { x: 640, y: 366, z: 0, vx: 0, vy: 0, vz: 0, r: 9, owner: null, looseTimer: 0 };
}

export function resetBallForKickoff(ball, attackingRight) {
  ball.x = 640;
  ball.y = 366;
  ball.z = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
  ball.owner = null;
  ball.looseTimer = 0;
  return attackingRight;
}

// Lepas bola dari pemilik dengan kecepatan dan ketinggian.
export function strikeBall(ball, tx, ty, power, lift) {
  const dx = tx - ball.x;
  const dy = ty - ball.y;
  const d = Math.sqrt(dx * dx + dy * dy) || 1;
  ball.vx = (dx / d) * power;
  ball.vy = (dy / d) * power;
  ball.vz = lift || 0;
  ball.owner = null;
  ball.looseTimer = 0.35;
}

// Bola mengikuti pemilik (dribel): sedikit di depan arah geraknya.
export function glueBallToCarrier(ball, carrier) {
  const fx = carrier.faceX || 1;
  const fy = carrier.faceY || 0;
  ball.x = carrier.x + fx * 16;
  ball.y = carrier.y + fy * 16;
  ball.z = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.vz = 0;
}

// Kembalikan "home" bila Garuda mencetak gol, "away" bila Biru mencetak, null bila belum.
export function updateBall(ball, dt) {
  if (ball.owner) return null;
  if (ball.looseTimer > 0) ball.looseTimer -= dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const slowed = applyFriction(ball.vx, ball.vy, dt, 0.35);
  ball.vx = slowed.vx;
  ball.vy = slowed.vy;
  // Ketinggian: naik lalu jatuh, memantul pelan di tanah.
  if (ball.z > 0 || ball.vz > 0) {
    ball.z += ball.vz * dt;
    ball.vz -= 980 * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      ball.vz = -ball.vz * 0.4;
      if (Math.abs(ball.vz) < 60) ball.vz = 0;
    }
  }
  const p = PITCH;
  // Gol: melewati garis gawang di dalam mulut gawang.
  if (ball.x < p.x - 4 && inGoalMouth(ball.y)) return "away";
  if (ball.x > p.x + p.w + 4 && inGoalMouth(ball.y)) return "home";
  // Dinding memantul di luar mulut gawang; garis atas-bawah selalu memantul.
  if (ball.x < p.x + ball.r) {
    if (!inGoalMouth(ball.y) || ball.x < p.x - p.goalDepth) {
      ball.x = p.x + ball.r;
      ball.vx = Math.abs(ball.vx) * 0.55;
    }
  }
  if (ball.x > p.x + p.w - ball.r) {
    if (!inGoalMouth(ball.y) || ball.x > p.x + p.w + p.goalDepth) {
      ball.x = p.x + p.w - ball.r;
      ball.vx = -Math.abs(ball.vx) * 0.55;
    }
  }
  ball.y = clamp(ball.y, p.y + ball.r, p.y + p.h - ball.r);
  if (ball.y <= p.y + ball.r || ball.y >= p.y + p.h - ball.r) ball.vy = -ball.vy * 0.55;
  return null;
}

export function drawBall(ctx, ball) {
  // Bayangan di tanah, lalu bola di ketinggiannya: tembakan terlihat melambung.
  const shadowScale = 1 - Math.min(ball.z / 260, 0.45);
  ctx.fillStyle = "rgba(0,0,0,0.30)";
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y + 6, ball.r * shadowScale + 2, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  const by = ball.y - ball.z;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(ball.x, by, ball.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#222222";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Pola pentagonal sederhana.
  ctx.fillStyle = "#222222";
  ctx.beginPath();
  ctx.arc(ball.x, by, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x - 6, by - 4, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x + 6, by - 3, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x, by + 6, 2, 0, Math.PI * 2);
  ctx.fill();
}
