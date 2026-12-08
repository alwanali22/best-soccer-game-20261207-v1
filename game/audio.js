// audio.js — semua bunyi dibuat dengan WebAudio, tanpa file suara.
export function createAudio() {
  const audio = { ctx: null, enabled: true };

  audio.ensure = function ensure() {
    if (!audio.ctx) {
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        audio.ctx = new Ctor();
      } catch (err) {
        audio.enabled = false;
      }
    }
    if (audio.ctx && audio.ctx.state === "suspended") audio.ctx.resume();
  };

  function tone(freq, dur, type, gain, slideTo) {
    if (!audio.ctx || !audio.enabled) return;
    const t0 = audio.ctx.currentTime;
    const osc = audio.ctx.createOscillator();
    const amp = audio.ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain || 0.12, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp);
    amp.connect(audio.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, gain) {
    if (!audio.ctx || !audio.enabled) return;
    const t0 = audio.ctx.currentTime;
    const len = Math.floor(audio.ctx.sampleRate * dur);
    const buffer = audio.ctx.createBuffer(1, len, audio.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audio.ctx.createBufferSource();
    src.buffer = buffer;
    const amp = audio.ctx.createGain();
    amp.gain.setValueAtTime(gain || 0.2, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(amp);
    amp.connect(audio.ctx.destination);
    src.start(t0);
  }

  audio.kick = function kick() {
    tone(140, 0.12, "sine", 0.22, 55);
    noiseBurst(0.05, 0.08);
  };

  audio.pass = function pass() {
    tone(320, 0.08, "triangle", 0.1, 520);
  };

  audio.whistle = function whistle(times) {
    const n = times || 1;
    for (let i = 0; i < n; i++) {
      setTimeout(() => tone(2350, 0.28, "square", 0.05), i * 320);
    }
  };

  audio.goalCheer = function goalCheer() {
    noiseBurst(1.4, 0.28);
    tone(523, 0.5, "triangle", 0.1, 784);
    tone(659, 0.5, "triangle", 0.1, 988);
    tone(784, 0.7, "triangle", 0.12, 1046);
  };

  audio.click = function click() {
    tone(660, 0.06, "triangle", 0.08);
  };

  return audio;
}
