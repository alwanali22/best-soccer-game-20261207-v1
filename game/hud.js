// hud.js — papan skor, jam pertandingan, dan spanduk gol / akhir laga.
import { matchClockText } from "./pitch.js";

export function drawHud(ctx, state) {
  // Bilah skor atas.
  ctx.fillStyle = "rgba(8, 26, 16, 0.88)";
  ctx.fillRect(390, 10, 500, 66);
  ctx.strokeStyle = "#f5c542";
  ctx.lineWidth = 2;
  ctx.strokeRect(390, 10, 500, 66);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 21px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("GARUDA MERAH", 505, 32);
  ctx.fillText("BIRU SAMUDRA", 775, 32);
  ctx.font = "bold 30px 'Segoe UI', system-ui, sans-serif";
  ctx.fillStyle = "#ffe14d";
  ctx.fillText(state.scoreHome + "  –  " + state.scoreAway, 640, 34);
  ctx.fillStyle = "#cfe8d4";
  ctx.font = "bold 15px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("KAMPUNG KICKOFF  •  " + matchClockText(state.clock), 640, 62);
  // Titik merah di kiri-kanan papan (warna tim).
  ctx.fillStyle = "#e23b3b";
  ctx.beginPath();
  ctx.arc(404, 32, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2f7fd0";
  ctx.beginPath();
  ctx.arc(876, 32, 6, 0, Math.PI * 2);
  ctx.fill();

  // Baris info bawah.
  ctx.fillStyle = "rgba(8, 26, 16, 0.72)";
  ctx.fillRect(70, 640, 1140, 22);
  ctx.fillStyle = "#eaf5ec";
  ctx.font = "15px 'Segoe UI', system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(state.lastEvent, 82, 652);
  ctx.textAlign = "right";
  const phaseLabel = state.phase === "play" ? "BERMAIN"
    : state.phase === "goal" ? "GOL!"
    : state.phase === "fulltime" ? "FULL-TIME" : "KICKOFF";
  ctx.fillText(phaseLabel, 1198, 652);

  if (state.phase === "kickoff") drawCenterCard(ctx, "KAMPUNG KICKOFF", "Sepak bola kampung 5 lawan 5 — Garuda Merah vs Biru Samudra", "Tekan ENTER untuk mulai  •  WASD gerak  •  X operan  •  Spasi tembak  •  Shift sprint");
  if (state.phase === "goal") drawGoalBanner(ctx, state);
  if (state.phase === "fulltime") drawFullTimeCard(ctx, state);
}

function drawCenterCard(ctx, title, sub, controls) {
  ctx.fillStyle = "rgba(8, 26, 16, 0.82)";
  ctx.fillRect(340, 260, 600, 170);
  ctx.strokeStyle = "#f5c542";
  ctx.lineWidth = 3;
  ctx.strokeRect(340, 260, 600, 170);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe14d";
  ctx.font = "bold 40px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(title, 640, 305);
  ctx.fillStyle = "#ffffff";
  ctx.font = "18px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(sub, 640, 345);
  ctx.fillStyle = "#cfe8d4";
  ctx.font = "15px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(controls, 640, 385);
  ctx.fillText("Laga 90 menit (2 menit waktu nyata)  •  Tekan R untuk ulang", 640, 410);
}

function drawGoalBanner(ctx, state) {
  const pop = 1 + Math.sin(Math.min(state.phaseT * 6, Math.PI)) * 0.06;
  ctx.save();
  ctx.translate(640, 300);
  ctx.scale(pop, pop);
  ctx.fillStyle = "rgba(8, 26, 16, 0.85)";
  ctx.fillRect(-320, -58, 640, 116);
  ctx.strokeStyle = "#ffe14d";
  ctx.lineWidth = 4;
  ctx.strokeRect(-320, -58, 640, 116);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe14d";
  ctx.font = "bold 64px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("GOOOL!", 0, -6);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 20px 'Segoe UI', system-ui, sans-serif";
  const scorer = state.goalScorer === "home" ? "GARUDA MERAH" : "BIRU SAMUDRA";
  ctx.fillText(scorer + "  " + state.scoreHome + " – " + state.scoreAway, 0, 34);
  ctx.restore();
}

function drawFullTimeCard(ctx, state) {
  ctx.fillStyle = "rgba(8, 26, 16, 0.88)";
  ctx.fillRect(330, 240, 620, 210);
  ctx.strokeStyle = "#f5c542";
  ctx.lineWidth = 3;
  ctx.strokeRect(330, 240, 620, 210);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe14d";
  ctx.font = "bold 44px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("FULL-TIME", 640, 290);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 30px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText("GARUDA MERAH  " + state.scoreHome + " – " + state.scoreAway + "  BIRU SAMUDRA", 640, 340);
  let result = "Hasil imbang — kedua kampung berbagi poin!";
  if (state.scoreHome > state.scoreAway) result = "Garuda Merah juara kampung malam ini!";
  if (state.scoreAway > state.scoreHome) result = "Biru Samudra juara kampung malam ini!";
  ctx.fillStyle = "#cfe8d4";
  ctx.font = "17px 'Segoe UI', system-ui, sans-serif";
  ctx.fillText(result, 640, 380);
  ctx.fillText("Tekan R untuk main lagi", 640, 410);
}
