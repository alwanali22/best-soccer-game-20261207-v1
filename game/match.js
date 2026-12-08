// match.js — mesin pertandingan: kickoff, gol, dan full-time.
import { MATCH_LENGTH_SEC } from "./pitch.js";
import { createBall, resetBallForKickoff } from "./ball.js";
import { createTeams, resetTeams } from "./players.js";
import { createCrowd, cheerCrowd } from "./crowd.js";

export function createMatch() {
  const state = {
    phase: "kickoff", // kickoff | play | goal | fulltime
    phaseT: 0,
    clock: 0,
    scoreHome: 0,
    scoreAway: 0,
    ball: createBall(),
    players: createTeams(),
    crowd: createCrowd(),
    goalScorer: null,
    kickoffTeam: "home",
    lastEvent: "Kickoff — tekan Enter untuk mulai",
  };
  placeKickoffTaker(state);
  return state;
}

// Gelandang tim kickoff berdiri di samping bola supaya bola langsung dikuasai.
function placeKickoffTaker(state) {
  const taker = state.players.find((p) => p.team === state.kickoffTeam && p.role === "Gelandang");
  if (!taker) return;
  taker.x = state.kickoffTeam === "home" ? 622 : 658;
  taker.y = 366;
  taker.faceX = state.kickoffTeam === "home" ? 1 : -1;
  taker.faceY = 0;
  state.ball.owner = state.kickoffTeam;
}

export function startMatch(state) {
  if (state.phase !== "kickoff") return;
  state.phase = "play";
  state.phaseT = 0;
  state.lastEvent = "Pertandingan dimulai — Garuda menguasai bola";
  state.audio.whistle(1);
}

export function resetForKickoff(state, scoringTeam) {
  resetTeams(state.players);
  resetBallForKickoff(state.ball, true);
  // Tim yang kebobolan memulai dari tengah.
  state.kickoffTeam = scoringTeam === "home" ? "away" : "home";
  placeKickoffTaker(state);
  state.phase = "kickoff";
  state.phaseT = 0;
}

export function onGoal(state, scoringTeam) {
  if (scoringTeam === "home") state.scoreHome += 1;
  else state.scoreAway += 1;
  state.goalScorer = scoringTeam;
  state.phase = "goal";
  state.phaseT = 0;
  cheerCrowd(state.crowd);
  state.audio.goalCheer();
  state.audio.whistle(1);
  state.lastEvent = scoringTeam === "home"
    ? "GOOOL! Garuda Merah mencetak gol!"
    : "GOOOL! Biru Samudra mencetak gol!";
}

export function updateMatch(state, dt) {
  state.phaseT += dt;
  if (state.phase === "play") {
    state.clock += dt;
    if (state.clock >= MATCH_LENGTH_SEC) {
      state.clock = MATCH_LENGTH_SEC;
      state.phase = "fulltime";
      state.phaseT = 0;
      state.audio.whistle(3);
      state.lastEvent = "Peluit panjang — pertandingan selesai";
    }
  } else if (state.phase === "goal" && state.phaseT > 3.5) {
    resetForKickoff(state, state.goalScorer);
    state.phase = "play";
    state.phaseT = 0;
    state.lastEvent = "Kickoff — bola kembali ke tengah";
  }
}

export function restartMatch(state) {
  state.phase = "kickoff";
  state.phaseT = 0;
  state.clock = 0;
  state.scoreHome = 0;
  state.scoreAway = 0;
  state.goalScorer = null;
  state.lastEvent = "Kickoff — tekan Enter untuk mulai";
  resetTeams(state.players);
  resetBallForKickoff(state.ball, true);
  state.kickoffTeam = "home";
  placeKickoffTaker(state);
}
