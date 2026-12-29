/**
 * Synthesized Web Audio API sound effects & desert ambience for G1452: GLYPH TACHOMETER.
 */
window.G1452 = window.G1452 || {};

window.G1452.AudioSys = (function () {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = "sine", volume = 0.12) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac) return;

    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);

    gain.gain.setValueAtTime(volume, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
  }

  function playToggle(active) {
    playTone(active ? 520 : 320, 0.12, "triangle", 0.14);
  }

  function playRpmTick(up) {
    playTone(up ? 660 : 440, 0.06, "square", 0.06);
  }

  function playRedlineWarn() {
    playTone(220, 0.15, "sawtooth", 0.08);
  }

  function playWin() {
    playTone(523.25, 0.14, "triangle", 0.14);
    setTimeout(() => playTone(659.25, 0.14, "triangle", 0.14), 110);
    setTimeout(() => playTone(783.99, 0.25, "triangle", 0.16), 220);
  }

  function playLose() {
    playTone(240, 0.18, "sawtooth", 0.14);
    setTimeout(() => playTone(160, 0.3, "sawtooth", 0.14), 160);
  }

  function toggleMute() {
    muted = !muted;
    return muted;
  }

  return {
    playToggle,
    playRpmTick,
    playRedlineWarn,
    playWin,
    playLose,
    toggleMute,
    isMuted: () => muted
  };
})();
