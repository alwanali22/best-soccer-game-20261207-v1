// players.js — dua tim 5v5, kontrol pemain, operan, tembakan, dan AI.
import { PITCH } from "./pitch.js";
import { distance, clamp, separateCircles, moveToward } from "./physics.js";
import { strikeBall, glueBallToCarrier } from "./ball.js";

const HOME_COLOR = "#e23b3b";
const HOME_DARK = "#8f1d1d";
const AWAY_COLOR = "#2f7fd0";
const AWAY_DARK = "#174a80";

function slotPositions(team) {
  // Formasi 5v5: kiper, 2 bek, 1 gelandang, 1 penyerang. Garuda menyerang ke kanan.
  const cx = PITCH.x + PITCH.w / 2;
  const cy = PITCH.y + PITCH.h / 2;
  if (team === "home") {
    return [
      { x: PITCH.x + 46, y: cy, role: "Kiper", num: 1 },
      { x: PITCH.x + 250, y: PITCH.y + 150, role: "Bek", num: 2 },
      { x: PITCH.x + 250, y: PITCH.y + 390, role: "Bek", num: 3 },
      { x: PITCH.x + 480, y: cy, role: "Gelandang", num: 8 },
      { x: PITCH.x + 690, y: cy - 40, role: "Penyerang", num: 9 },
    ];
  }
  return [
    { x: PITCH.x + PITCH.w - 46, y: cy, role: "Kiper", num: 1 },
    { x: PITCH.x + PITCH.w - 250, y: PITCH.y + 150, role: "Bek", num: 2 },
    { x: PITCH.x + PITCH.w - 250, y: PITCH.y + 390, role: "Bek", num: 3 },
    { x: PITCH.x + PITCH.w - 480, y: cy, role: "Gelandang", num: 8 },
    { x: PITCH.x + PITCH.w - 690, y: cy + 40, role: "Penyerang", num: 9 },
  ];
}

export function createTeams() {
  const players = [];
  for (const team of ["home", "away"]) {
    const slots = slotPositions(team);
    for (const slot of slots) {
      players.push({
        team, role: slot.role, num: slot.num,
        x: slot.x, y: slot.y, homeX: slot.x, homeY: slot.y,
        vx: 0, vy: 0, r: 15,
        faceX: team === "home" ? 1 : -1, faceY: 0,
        stamina: 100, speed: team === "home" ? 218 : 205,
        controlled: false, stealCooldown: 0, shootCooldown: 0, passCooldown: 0,
      });
    }
  }
  players[4].controlled = true; // Penyerang Garuda dipegang pemain.
  return players;
}

export function resetTeams(players) {
  for (const p of players) {
    p.x = p.homeX;
    p.y = p.homeY;
    p.vx = 0;
    p.vy = 0;
    p.stamina = 100;
    p.stealCooldown = 0;
    p.faceX = p.team === "home" ? 1 : -1;
    p.faceY = 0;
  }
  for (const p of players) p.controlled = false;
  players[4].controlled = true;
}

export function controlledPlayer(players) {
  return players.find((p) => p.controlled) || players[4];
}

export function ballCarrier(players, ball) {
  if (!ball.owner) return null;
  return players.find((p) => p.team === ball.owner && distance(p.x, p.y, ball.x, ball.y) < 34) || null;
}

export function nearestPlayer(players, team, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    if (p.team !== team) continue;
    const d = distance(p.x, p.y, x, y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best;
}

// Pindah kontrol ke pemain Garuda terdekat dari bola.
export function switchControl(players, ball) {
  const current = controlledPlayer(players);
  const next = nearestPlayer(players, "home", ball.x, ball.y);
  if (next && next !== current) {
    current.controlled = false;
    next.controlled = true;
  }
}

// Operan: ke rekan setim paling searah dengan titik tujuan.
export function passBall(state, tx, ty) {
  const carrier = ballCarrier(state.players, state.ball);
  if (!carrier || carrier.passCooldown > 0) return false;
  let best = null;
  let bestScore = -Infinity;
  for (const mate of state.players) {
    if (mate.team !== carrier.team || mate === carrier) continue;
    const dx = mate.x - carrier.x;
    const dy = mate.y - carrier.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const aimX = tx - carrier.x;
    const aimY = ty - carrier.y;
    const aimLen = Math.sqrt(aimX * aimX + aimY * aimY) || 1;
    const alignment = (dx * aimX + dy * aimY) / (d * aimLen);
    const score = alignment * 2 - d / 500;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  if (!best) return false;
  carrier.passCooldown = 0.5;
  strikeBall(state.ball, best.x, best.y, 430, 0);
  state.audio.pass();
  state.lastPasser = carrier;
  return true;
}

// Tembakan: keras ke gawang lawan, bola melambung.
export function shootBall(state) {
  const carrier = ballCarrier(state.players, state.ball);
  if (!carrier || carrier.shootCooldown > 0) return false;
  const goalX = carrier.team === "home" ? PITCH.x + PITCH.w + 10 : PITCH.x - 10;
  const goalY = PITCH.y + PITCH.h / 2 + (carrier.y > PITCH.y + PITCH.h / 2 ? -38 : 38);
  carrier.shootCooldown = 0.8;
  strikeBall(state.ball, goalX, goalY, 640, 260);
  state.audio.kick();
  return true;
}

function aiCarrierThink(state, carrier, dt) {
  const goalX = carrier.team === "home" ? PITCH.x + PITCH.w : PITCH.x;
  const goalY = PITCH.y + PITCH.h / 2;
  const distGoal = distance(carrier.x, carrier.y, goalX, goalY);
  carrier.shootCooldown -= dt;
  carrier.passCooldown -= dt;
  if (distGoal < 300 && carrier.shootCooldown <= 0 && Math.random() < dt * 1.4) {
    shootBall(state);
    return { x: 0, y: 0 };
  }
  // Dribel ke gawang, menjauh dari penjaga terdekat.
  const presser = nearestPlayer(state.players, carrier.team === "home" ? "away" : "home", carrier.x, carrier.y);
  let dx = goalX - carrier.x;
  let dy = goalY - carrier.y;
  const d = Math.sqrt(dx * dx + dy * dy) || 1;
  dx /= d; dy /= d;
  if (presser && distance(presser.x, presser.y, carrier.x, carrier.y) < 70) {
    dx += (carrier.y - presser.y) / 70 * 0.7;
    dy += (carrier.x - presser.x) / 70 * 0.7;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    dx /= len; dy /= len;
  }
  return { x: dx, y: dy };
}

function aiMove(state, p, dt) {
  const ball = state.ball;
  const myGoalX = p.team === "home" ? PITCH.x : PITCH.x + PITCH.w;
  const foeGoalX = p.team === "home" ? PITCH.x + PITCH.w : PITCH.x;
  const ballOwner = ball.owner;
  let targetX = p.homeX;
  let targetY = p.homeY;
  let speed = p.speed * 0.82;
  // Formasi bergeser mengikuti bola.
  targetX += (ball.x - (PITCH.x + PITCH.w / 2)) * 0.22;
  targetY += (ball.y - (PITCH.y + PITCH.h / 2)) * 0.22;
  if (p.role === "Kiper") {
    targetX = myGoalX + (p.team === "home" ? 40 : -40);
    targetY = PITCH.y + PITCH.h / 2 + (ball.y - (PITCH.y + PITCH.h / 2)) * 0.35;
    targetY = clamp(targetY, PITCH.goalTop + 10, PITCH.goalBottom - 10);
    speed = p.speed;
  }
  const carrier = ballCarrier(state.players, ball);
  const iAmCarrier = carrier === p;
  if (iAmCarrier) {
    const dir = aiCarrierThink(state, p, dt);
    p.faceX = dir.x || p.faceX;
    p.faceY = dir.y || p.faceY;
    return { x: dir.x * speed, y: dir.y * speed };
  }
  // Pressing: 1-2 pemain terdekat mengejar bola bila lawan menguasai / bola lepas.
  const chasing = ballOwner !== p.team;
  if (chasing) {
    const mates = state.players.filter((q) => q.team === p.team && !q.controlled);
    const sorted = mates.slice().sort((a, b) => distance(a.x, a.y, ball.x, ball.y) - distance(b.x, b.y, ball.x, ball.y));
    const pressers = sorted.slice(0, p.role === "Kiper" ? 0 : 2);
    if (pressers.includes(p)) {
      targetX = ball.x;
      targetY = ball.y;
      speed = p.speed * 1.02;
    }
  } else if (ballOwner === p.team && !iAmCarrier) {
    // Rekan menyerang: buka ruang ke depan.
    targetX = p.homeX + (foeGoalX - p.homeX) * 0.18;
  }
  const step = moveToward(p.x, p.y, targetX, targetY, speed * dt);
  const vx = (step.x - p.x) / Math.max(dt, 0.001);
  const vy = (step.y - p.y) / Math.max(dt, 0.001);
  if (Math.abs(vx) > 4 || Math.abs(vy) > 4) {
    const len = Math.sqrt(vx * vx + vy * vy) || 1;
    p.faceX = vx / len;
    p.faceY = vy / len;
  }
  return { x: vx, y: vy };
}

export function updatePlayers(state, dt) {
  for (const p of state.players) {
    p.stealCooldown = Math.max(0, p.stealCooldown - dt);
    p.shootCooldown = Math.max(0, p.shootCooldown - dt);
    p.passCooldown = Math.max(0, p.passCooldown - dt);
    if (p.controlled) continue; // digerakkan main.js
    const vel = aiMove(state, p, dt);
    p.x += vel.x * dt;
    p.y += vel.y * dt;
    p.x = clamp(p.x, PITCH.x + 8, PITCH.x + PITCH.w - 8);
    p.y = clamp(p.y, PITCH.y + 8, PITCH.y + PITCH.h - 8);
  }
  // Pisahkan pemain yang bertumpuk.
  for (let i = 0; i < state.players.length; i++) {
    for (let j = i + 1; j < state.players.length; j++) {
      separateCircles(state.players[i], state.players[j], 2);
    }
  }
  // Rebut bola: lawan menyentuh pembawa bola bisa merebutnya.
  const carrier = ballCarrier(state.players, state.ball);
  if (carrier && state.ball.owner) {
    for (const foe of state.players) {
      if (foe.team === carrier.team || foe.stealCooldown > 0) continue;
      if (distance(foe.x, foe.y, carrier.x, carrier.y) < 26) {
        foe.stealCooldown = 0.9;
        state.ball.owner = null;
        state.ball.looseTimer = 0.3;
        strikeBall(state.ball, foe.x + (foe.x - carrier.x), foe.y + (foe.y - carrier.y), 120, 40);
        state.audio.kick();
        break;
      }
    }
  }
  // Ambil bola lepas: pemain terdekat yang menyentuh menguasainya.
  if (!state.ball.owner && state.ball.looseTimer <= 0 && state.ball.z < 30) {
    const taker = nearestPlayer(state.players, "home", state.ball.x, state.ball.y);
    const takerAway = nearestPlayer(state.players, "away", state.ball.x, state.ball.y);
    let takerBest = taker;
    if (takerAway && distance(takerAway.x, takerAway.y, state.ball.x, state.ball.y) < distance(taker.x, taker.y, state.ball.x, state.ball.y)) takerBest = takerAway;
    if (takerBest && distance(takerBest.x, takerBest.y, state.ball.x, state.ball.y) < 22) {
      state.ball.owner = takerBest.team;
      glueBallToCarrier(state.ball, takerBest);
    }
  }
  // Bola menempel pada pembawa.
  const carrierNow = ballCarrier(state.players, state.ball);
  if (carrierNow) glueBallToCarrier(state.ball, carrierNow);
}

export function drawPlayers(ctx, state, timeSec) {
  for (const p of state.players) {
    const color = p.team === "home" ? HOME_COLOR : AWAY_COLOR;
    const dark = p.team === "home" ? HOME_DARK : AWAY_DARK;
    // Bayangan.
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 12, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cincin pemain yang dikontrol.
    if (p.controlled) {
      ctx.strokeStyle = "#ffe14d";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 21 + Math.sin(timeSec * 5) * 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Badan.
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Arah hadap.
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + p.faceX * 11, p.y + p.faceY * 11);
    ctx.stroke();
    // Nomor.
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 13px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(p.num), p.x, p.y + 0.5);
    // Bar stamina di bawah pemain yang dikontrol.
    if (p.controlled) {
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(p.x - 20, p.y + 22, 40, 6);
      ctx.fillStyle = p.stamina > 30 ? "#7bc96f" : "#ff8c42";
      ctx.fillRect(p.x - 19, p.y + 23, 38 * Math.max(0, p.stamina) / 100, 4);
    }
  }
}
