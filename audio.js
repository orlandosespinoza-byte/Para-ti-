/**
 * Sintetizador suave en Web Audio API (sin archivos externos, 100% offline).
 * Genera notas tipo caja musical / arpa cálida para acompañar la carta.
 */
window.LoveAudio = (() => {
  let ctx = null;
  let isPlaying = false;
  let loopTimer = null;
  let stepIndex = 0;

  // Progresión romántica suave en Fa mayor (Fmaj7 - Dm7 - Bbmaj7 - C9)
  const melodyHz = [
    349.23, 440.0, 523.25, 659.25, // Fmaj7
    293.66, 349.23, 440.0, 523.25, // Dm7
    233.08, 349.23, 440.0, 587.33, // Bbmaj7
    261.63, 392.0, 440.0, 587.33   // C6/9
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 1.4, volume = 0.05, delay = 0, type = "sine") {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const sub = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    sub.type = "triangle";
    sub.frequency.setValueAtTime(freq * 2, now);

    const subGain = audio.createGain();
    subGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    sub.connect(subGain);
    subGain.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    sub.start(now);
    osc.stop(now + duration + 0.05);
    sub.stop(now + duration + 0.05);
  }

  function startAmbient() {
    if (isPlaying) return true;
    const audio = ensureContext();
    if (!audio) return false;
    isPlaying = true;
    stepIndex = 0;

    const tick = () => {
      if (!isPlaying) return;
      const note = melodyHz[stepIndex % melodyHz.length];
      playTone(note, 1.8, 0.036, 0, "sine");
      stepIndex += 1;
      loopTimer = window.setTimeout(tick, 720);
    };
    tick();
    return true;
  }

  function stopAmbient() {
    isPlaying = false;
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
  }

  function toggleAmbient() {
    if (isPlaying) {
      stopAmbient();
      return false;
    }
    return startAmbient();
  }

  function playOpenChime() {
    [349.23, 440.0, 523.25, 698.46].forEach((f, idx) => {
      playTone(f, 1.5, 0.045, idx * 0.09);
    });
  }

  function playCardTap() {
    playTone(587.33, 0.55, 0.025, 0);
  }

  function playCelebration() {
    [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 1.8, 0.05, idx * 0.08);
    });
  }

  return {
    toggleAmbient,
    startAmbient,
    stopAmbient,
    playOpenChime,
    playCardTap,
    playCelebration,
    get playing() {
      return isPlaying;
    }
  };
})();
