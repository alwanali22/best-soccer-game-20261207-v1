// main.js — boot Kampung Kickoff: loop game, kontrol pemain, dan preset demo.
import { PITCH } from "./pitch.js";
import { createMatch, startMatch, onGoal, updateMatch, restartMatch } from "./match.js";
import { drawPitch } from "./pitch.js";
import { createInput, moveDirection, takePressed, takeClick } from "./input.js";
import { createAudio } from "./audio.js";
import { updateBall, drawBall } from "./ball.js";
import { updatePlayers, drawPlayers, controlledPlayer, switchControl, passBall, shootBall, ballCarrier } from "./players.js";
import { drawCrowd, updateCrowd } from "./crowd.js";
import { drawHud } from "./hud.js";
import { clamp } from "./physics.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const audio = createAudio();
const input = createInput(canvas);
const state = createMatch();
state.audio = audio;
state.input = input;
let lastNow = performance.now();
let timeSec = 0;

// Preset demo untuk screenshot (?demo=kickoff|play|goal|fulltime).
function applyDemoPreset() {
  const demo = new URLSearchParams(window.location.search).get("demo");
  if (!demo) return;
  if (demo === "play") {
    state.phase = "play";
    state.clock = 45.6; // tampil 34:12
    state.scoreHome = 1;
    state.scoreAway = 0;
    state.ball.owner = null;
    state.ball.x = 790;
    state.ball.y = 350;
    state.ball.vx = 300;
    state.ball.vy = -50;
    state.lastEvent = "Garuda menyerang — bola mengalir ke sayap kanan";
    const fw = state.players[4];
    fw.x = 760; fw.y = 330;
    const mf = state.players[3];
    mf.x = 640; mf.y = 420;
  } else if (demo === "goal") {
    state.phase = "goal";
    state.phaseT = 0.6;
    state.clock = 89.8; // tampil 67:23
    state.scoreHome = 2;
    state.scoreAway = 1;
    state.goalScorer = "home";
    state.ball.x = PITCH.x + PITCH.w + 2;
    state.ball.y = 360;
    state.ball.owner = null;
    state.crowd.excitement = 1;
    state.lastEvent = "GOOOL! Garuda Merah mencetak gol!";
  } else if (demo === "fulltime") {
    state.phase = "fulltime";
    state.phaseT = 0.5;
    state.clock = 120;
    state.scoreHome = 3;
    state.scoreAway = 2;
    state.lastEvent = "Peluit panjang — pertandingan selesai";
  }
}

function moveControlledPlayer(dt) {
  const p = controlledPlayer(state.players);
  const dir = moveDirection(input);
  const sprinting = (input.keys.has("shift")) && p.stamina > 1 && (dir.x !== 0 || dir.y !== 0);
  if (sprinting) p.stamina = Math.max(0, p.stamina - dt * 26);
  else p.stamina = Math.min(100, p.stamina + dt * 12);
  const speed = p.speed * (sprinting ? 1.45 : 1);
  p.x = clamp(p.x + dir.x * speed * dt, PITCH.x + 8, PITCH.x + PITCH.w - 8);
  p.y = clamp(p.y + dir.y * speed * dt, PITCH.y + 8, PITCH.y + PITCH.h - 8);
  if (dir.x !== 0 || dir.y !== 0) {
    p.faceX = dir.x;
    p.faceY = dir.y;
  }
}

function handleActions() {
  if (state.phase === "kickoff") {
    if (takePressed(input, "enter") || takePressed(input, " ")) {
      audio.ensure();
      startMatch(state);
    }
  } else {
    takePressed(input, "enter"); // buang Enter basi supaya tidak auto-start di kickoff berikut
  }
  if (takePressed(input, "r")) {
    audio.ensure();
    restartMatch(state);
    audio.click();
  }
  if (takePressed(input, "tab")) {
    switchControl(state.players, state.ball);
    audio.click();
  }
  if (state.phase !== "play") return;
  const carrier = ballCarrier(state.players, state.ball);
  const iControlBall = carrier && carrier.controlled;
  if (takePressed(input, "x") && iControlBall) passBall(state, input.mouse.x, input.mouse.y);
  if (takePressed(input, " ") && iControlBall) shootBall(state);
  const click = takeClick(input);
  if (click && iControlBall) {
    const goalX = PITCH.x + PITCH.w;
    const nearGoal = Math.abs(click.x - goalX) < 260;
    if (nearGoal) shootBall(state);
    else passBall(state, click.x, click.y);
  }
}

function frame(now) {
  const dt = Math.min((now - lastNow) / 1000, 0.05);
  lastNow = now;
  timeSec += dt;
  audio.ensure();
  handleActions();
  if (state.phase === "play") {
    moveControlledPlayer(dt);
    updatePlayers(state, dt);
    const scorer = updateBall(state.ball, dt);
    if (scorer) onGoal(state, scorer);
  } else if (state.phase === "goal") {
    updatePlayers(state, dt);
  }
  updateMatch(state, dt);
  updateCrowd(state.crowd, dt);
  render();
  requestAnimationFrame(frame);
}

function render() {
  ctx.clearRect(0, 0, 1280, 720);
  drawPitch(ctx);
  drawCrowd(ctx, state.crowd, timeSec);
  drawPlayers(ctx, state, timeSec);
  drawBall(ctx, state.ball);
  drawHud(ctx, state);
  // Retikel bidikan operan saat menguasai bola.
  if (state.phase === "play" && ballCarrier(state.players, state.ball)?.controlled) {
    ctx.strokeStyle = "rgba(255,225,77,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(input.mouse.x, input.mouse.y, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(input.mouse.x - 18, input.mouse.y);
    ctx.lineTo(input.mouse.x - 6, input.mouse.y);
    ctx.moveTo(input.mouse.x + 6, input.mouse.y);
    ctx.lineTo(input.mouse.x + 18, input.mouse.y);
    ctx.moveTo(input.mouse.x, input.mouse.y - 18);
    ctx.lineTo(input.mouse.x, input.mouse.y - 6);
    ctx.moveTo(input.mouse.x, input.mouse.y + 6);
    ctx.lineTo(input.mouse.x, input.mouse.y + 18);
    ctx.stroke();
  }
}

applyDemoPreset();
canvas.focus();
requestAnimationFrame(frame);
