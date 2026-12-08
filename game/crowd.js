// crowd.js — penonton di tribun yang bereaksi saat gol.
function mulberry32(seed) {
  let a = seed;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SHIRT_COLORS = ["#e23b3b", "#2f7fd0", "#f5c542", "#f2f7f2", "#ff8c42", "#7bc96f"];

export function createCrowd() {
  const rand = mulberry32(20261207);
  const fans = [];
  // Dua tribun: atas (di kiri-kanan papan skor) dan bawah.
  for (let i = 0; i < 260; i++) {
    const top = i < 130;
    const x = top ? 20 + rand() * 1240 : 20 + rand() * 1240;
    const y = top ? 14 + rand() * 56 : 676 + rand() * 32;
    fans.push({ x, y, color: SHIRT_COLORS[Math.floor(rand() * SHIRT_COLORS.length)], phase: rand() * Math.PI * 2, big: rand() > 0.85 });
  }
  return { fans, excitement: 0.15 };
}

export function cheerCrowd(crowd) {
  crowd.excitement = 1;
}

export function updateCrowd(crowd, dt) {
  crowd.excitement = Math.max(0.12, crowd.excitement - dt * 0.25);
}

export function drawCrowd(ctx, crowd, timeSec) {
  // Tribun.
  ctx.fillStyle = "#123524";
  ctx.fillRect(0, 0, 1280, 88);
  ctx.fillRect(0, 668, 1280, 52);
  ctx.fillStyle = "#0d2a1b";
  ctx.fillRect(0, 84, 1280, 4);
  ctx.fillRect(0, 664, 1280, 4);
  const jump = crowd.excitement;
  for (const fan of crowd.fans) {
    const bob = Math.sin(timeSec * 6 + fan.phase) * 3 * jump + Math.sin(timeSec * 2 + fan.phase) * 1;
    const r = fan.big ? 5 : 3.6;
    ctx.fillStyle = fan.color;
    ctx.beginPath();
    ctx.arc(fan.x, fan.y - Math.max(0, bob), r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Spanduk tribun bawah.
  ctx.fillStyle = "#f5c542";
  ctx.font = "bold 15px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("★ SUPORTER KAMPUNG ★  GARUDA MERAH  •  BIRU SAMUDRA  ★", 640, 700);
}
