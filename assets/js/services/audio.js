/* José y Jessika V - Audio retro y musica arcade sintetizada con Web Audio API */
(() => {
  const app = (window.JOSE = window.JOSE || {});

  let soundEnabled = true;
  let musicEnabled = false;
  let musicTimer = null;
  let musicStep = 0;
  let audioCtx = null;

  // Secuencia synthwave romantica/arcade en La menor (Am - F - C - G)
  const LEAD_NOTES = [
    440, 523.25, 659.25, 523.25, 587.33, 523.25, 493.88, 392,
    349.23, 440, 523.25, 659.25, 587.33, 523.25, 493.88, 392
  ];
  const BASS_NOTES = [
    110, 110, 110, 110, 87.31, 87.31, 87.31, 87.31,
    130.81, 130.81, 130.81, 130.81, 98.0, 98.0, 98.0, 98.0
  ];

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

    if (type === "fever") {
      playNote(ac, 261.63, 0, 0.12, "sawtooth", 0.09, 329.63);
      playNote(ac, 392.0, 0.08, 0.14, "sawtooth", 0.1, 523.25);
      playNote(ac, 523.25, 0.16, 0.18, "triangle", 0.12, 783.99);
      playNote(ac, 783.99, 0.24, 0.32, "sine", 0.13, 1046.5);
      return;
    }

    if (type === "revive") {
      playNote(ac, 392.0, 0, 0.11, "triangle", 0.12);
      playNote(ac, 523.25, 0.08, 0.13, "triangle", 0.12);
      playNote(ac, 659.25, 0.16, 0.15, "triangle", 0.13);
      playNote(ac, 1046.5, 0.24, 0.3, "sine", 0.14);
      return;
    }

    if (type === "smash") {
      playNote(ac, 220, 0, 0.11, "sawtooth", 0.12, 72);
      playNote(ac, 680, 0.04, 0.14, "triangle", 0.1, 1120);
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

  function scheduleMusicTick() {
    if (!musicEnabled || !soundEnabled) {
      musicTimer = null;
      return;
    }
    const isFever = app.state && app.state.feverTimer > 0;
    const isPlaying = app.state && app.state.mode === "playing";
    const stepMs = isFever ? 132 : isPlaying ? 175 : 230;

    if (!document.hidden) {
      const ac = ensureAudio();
      if (ac) {
        const idx = musicStep % LEAD_NOTES.length;
        const octaveBoost = isFever ? 1.25 : 1;
        playNote(ac, BASS_NOTES[idx] * (isFever ? 1.12 : 1), 0, stepMs / 1000 * 0.85, "triangle", 0.032);
        if (isPlaying || idx % 2 === 0) {
          playNote(ac, LEAD_NOTES[idx] * octaveBoost, 0, stepMs / 1000 * 0.72, isFever ? "sawtooth" : "sine", isFever ? 0.024 : 0.028);
        }
        musicStep = (musicStep + 1) % LEAD_NOTES.length;
      }
    }

    musicTimer = setTimeout(scheduleMusicTick, stepMs);
  }

  function startMusic() {
    musicEnabled = true;
    if (app.state) app.state.musicEnabled = true;
    if (!soundEnabled) return;
    ensureAudio();
    if (!musicTimer) scheduleMusicTick();
  }

  function stopMusic() {
    musicEnabled = false;
    if (app.state) app.state.musicEnabled = false;
    if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
  }

  function toggleMusic() {
    if (musicEnabled) {
      stopMusic();
      return false;
    }
    if (!soundEnabled) soundEnabled = true;
    startMusic();
    return true;
  }

  function isMusicEnabled() {
    return musicEnabled;
  }

  function toggle() {
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
      ensureAudio();
      if (musicEnabled && !musicTimer) scheduleMusicTick();
    } else if (musicTimer) {
      clearTimeout(musicTimer);
      musicTimer = null;
    }
    return soundEnabled;
  }

  function isEnabled() {
    return soundEnabled;
  }

  app.audio = {
    ensureAudio,
    play,
    toggle,
    isEnabled,
    startMusic,
    stopMusic,
    toggleMusic,
    isMusicEnabled
  };
})();
