/* José y Jessika V - Audio retro sintetizado con Web Audio API */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) audioCtx = new AudioCtor();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNote(ac, freq, startOffset, duration, wave, peakGain, endFreq) {
    const now = ac.currentTime + startOffset;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(peakGain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  function play(type, multiplier = 1) {
    const ac = ensureAudio();
    if (!ac) return;

    if (type === "gift") {
      playNote(ac, 523.25, 0, 0.16, "triangle", 0.11);
      playNote(ac, 659.25, 0.08, 0.18, "triangle", 0.11);
      playNote(ac, 783.99, 0.16, 0.26, "sine", 0.12);
      return;
    }

    if (type === "level" || type === "mission") {
      playNote(ac, 440, 0, 0.11, "triangle", 0.1);
      playNote(ac, 554.37, 0.07, 0.13, "triangle", 0.1);
      playNote(ac, 659.25, 0.14, 0.15, "triangle", 0.11);
      playNote(ac, 880, 0.22, 0.26, "sine", 0.12);
      return;
    }

    if (type === "powerup") {
      playNote(ac, 520, 0, 0.1, "sine", 0.11, 780);
      playNote(ac, 780, 0.08, 0.18, "triangle", 0.12, 1180);
      return;
    }

    if (type === "shieldBreak") {
      playNote(ac, 620, 0, 0.14, "sawtooth", 0.11, 210);
      playNote(ac, 880, 0.06, 0.18, "triangle", 0.09, 440);
      return;
    }

    if (type === "doubleJump") {
      playNote(ac, 420, 0, 0.12, "triangle", 0.12, 860);
      return;
    }

    if (type === "roar") {
      playNote(ac, 145, 0, 0.34, "sawtooth", 0.14, 52);
      playNote(ac, 110, 0.06, 0.36, "triangle", 0.12, 42);
      return;
    }

    if (type === "superman") {
      playNote(ac, 392, 0, 0.12, "triangle", 0.09);
      playNote(ac, 523.25, 0.1, 0.14, "triangle", 0.1);
      playNote(ac, 783.99, 0.2, 0.28, "sawtooth", 0.07, 987.77);
      return;
    }

    if (type === "carHorn") {
      playNote(ac, 420, 0, 0.11, "sawtooth", 0.08);
      playNote(ac, 525, 0, 0.11, "sawtooth", 0.07);
      playNote(ac, 420, 0.15, 0.16, "sawtooth", 0.08);
      playNote(ac, 525, 0.15, 0.16, "sawtooth", 0.07);
      playNote(ac, 95, 0.36, 0.42, "sawtooth", 0.08, 220);
      return;
    }

    if (type === "boost") {
      playNote(ac, 320, 0, 0.18, "sawtooth", 0.08, 860);
      playNote(ac, 520, 0.06, 0.22, "triangle", 0.09, 1080);
      return;
    }

    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.connect(gain);
    gain.connect(ac.destination);

    if (type === "jump") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(590, now + 0.11);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.start(now);
      osc.stop(now + 0.14);
    } else if (type === "coin") {
      const pitchBoost = 1 + Math.min(4, Math.max(0, multiplier - 1)) * 0.11;
      osc.type = "sine";
      osc.frequency.setValueAtTime(740 * pitchBoost, now);
      osc.frequency.setValueAtTime(1040 * pitchBoost, now + 0.06);
      gain.gain.setValueAtTime(0.13, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (type === "hit") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.22);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "whoosh") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.25);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  }

  function toggle() {
    soundEnabled = !soundEnabled;
    if (soundEnabled) ensureAudio();
    return soundEnabled;
  }

  function isEnabled() {
    return soundEnabled;
  }

  app.audio = { ensureAudio, play, toggle, isEnabled };
})();
