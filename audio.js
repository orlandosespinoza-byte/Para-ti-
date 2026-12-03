/**
 * Reproductor de la canción principal (./cancion.mp3) + chimes suaves en Web Audio API.
 * Si cancion.mp3 no está disponible, usa la melodía suave sintetizada como respaldo.
 */
window.LoveAudio = (() => {
  let ctx = null;
  let isPlaying = false;
  let loopTimer = null;
  let stepIndex = 0;
  let songEl = null;
  let useFallbackSynth = false;
  const listeners = new Set();

  const melodyHz = [
    349.23, 440.0, 523.25, 659.25,
    293.66, 349.23, 440.0, 523.25,
    233.08, 349.23, 440.0, 587.33,
    261.63, 392.0, 440.0, 587.33
  ];

  function notify() {
    listeners.forEach((fn) => {
      try {
        fn(isPlaying);
      } catch {}
    });
  }

  function initSongElement() {
    if (songEl) return songEl;
    songEl = document.getElementById("bg-song") || new Audio("./cancion.mp3?v=10");
    songEl.loop = true;
    songEl.preload = "auto";
    songEl.volume = 0.78;
    songEl.addEventListener("error", () => {
      useFallbackSynth = true;
    });
    return songEl;
  }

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

  function playTone(freq, duration = 1.4, volume = 0.04, delay = 0, type = "sine") {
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
    subGain.gain.setValueAtTime(0.16, now);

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

  function startFallbackSynth() {
    const audio = ensureContext();
    if (!audio) return false;
    isPlaying = true;
    stepIndex = 0;
    const tick = () => {
      if (!isPlaying) return;
      const note = melodyHz[stepIndex % melodyHz.length];
      playTone(note, 1.8, 0.032, 0, "sine");
      stepIndex += 1;
      loopTimer = window.setTimeout(tick, 720);
    };
    tick();
    notify();
    return true;
  }

  function tryAutoplay() {
    if (isPlaying) return Promise.resolve(true);
    const el = initSongElement();
    if (!el || useFallbackSynth) return Promise.resolve(false);

    return el
      .play()
      .then(() => {
        isPlaying = true;
        notify();
        return true;
      })
      .catch((err) => {
        // Solo usar respaldo si realmente falló el archivo mp3, NO por bloqueo de autoplay móvil
        const blockedByPolicy = err && err.name === "NotAllowedError";
        if (!blockedByPolicy && el.error) {
          useFallbackSynth = true;
        }
        isPlaying = false;
        notify();
        return false;
      });
  }

  function startAmbient() {
    if (isPlaying) return true;
    const el = initSongElement();

    if (!useFallbackSynth && el) {
      isPlaying = true;
      notify();
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err) => {
          const blockedByPolicy = err && err.name === "NotAllowedError";
          if (!blockedByPolicy && el.error) {
            useFallbackSynth = true;
            startFallbackSynth();
          } else {
            isPlaying = false;
            notify();
          }
        });
      }
      return true;
    }

    return startFallbackSynth();
  }

  function stopAmbient() {
    isPlaying = false;
    if (songEl) {
      songEl.pause();
    }
    if (loopTimer) {
      clearTimeout(loopTimer);
      loopTimer = null;
    }
    notify();
  }

  function toggleAmbient() {
    if (isPlaying) {
      stopAmbient();
      return false;
    }
    return startAmbient();
  }

  function onStateChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function playOpenChime() {
    [349.23, 440.0, 523.25, 698.46].forEach((f, idx) => {
      playTone(f, 1.3, 0.035, idx * 0.08);
    });
  }

  function playCardTap() {
    playTone(587.33, 0.45, 0.02, 0);
  }

  function playCelebration() {
    [349.23, 440.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 1.6, 0.04, idx * 0.08);
    });
  }

  return {
    tryAutoplay,
    toggleAmbient,
    startAmbient,
    stopAmbient,
    onStateChange,
    playOpenChime,
    playCardTap,
    playCelebration,
    get playing() {
      return isPlaying;
    }
  };
})();
