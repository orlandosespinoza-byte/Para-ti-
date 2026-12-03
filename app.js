(() => {
  const defaultConfig = structuredClone(window.LOVE_APP_CONFIG || {});
  let config = mergeSharedConfig(defaultConfig);

  let currentScreen = "envelope";
  let currentReasonIndex = 0;
  let noTapCount = 0;
  let deferredInstallPrompt = null;

  const els = {
    envelopeBox: document.getElementById("envelope-box"),
    btnBack: document.getElementById("btn-back"),
    btnInstall: document.getElementById("btn-install"),
    btnSound: document.getElementById("btn-sound"),
    soundOff: document.getElementById("sound-icon-off"),
    soundOn: document.getElementById("sound-icon-on"),
    btnCustomize: document.getElementById("btn-customize"),
    stepDots: document.getElementById("step-dots"),
    musicBanner: document.getElementById("music-banner"),
    musicBannerTitle: document.getElementById("music-banner-title"),
    musicBannerState: document.getElementById("music-banner-state"),

    screens: {
      envelope: document.getElementById("screen-envelope"),
      letter: document.getElementById("screen-letter"),
      reasons: document.getElementById("screen-reasons"),
      question: document.getElementById("screen-question")
    },

    envelopeTag: document.getElementById("envelope-tag"),
    coverRecipient: document.getElementById("cover-recipient"),
    envelopeDate: document.getElementById("envelope-date"),
    autoplayHint: document.getElementById("autoplay-hint"),
    sealHint: document.getElementById("seal-hint"),
    coverSender: document.getElementById("cover-sender"),
    letterGreeting: document.getElementById("letter-greeting"),
    letterBody: document.getElementById("letter-body"),
    letterClosing: document.getElementById("letter-closing"),
    letterSender: document.getElementById("letter-sender"),
    btnToReasons: document.getElementById("btn-to-reasons"),

    reasonsTitle: document.getElementById("reasons-title"),
    reasonsSubtitle: document.getElementById("reasons-subtitle"),
    reasonCard: document.getElementById("reason-card"),
    reasonCounter: document.getElementById("reason-counter"),
    reasonLabel: document.getElementById("reason-label"),
    reasonText: document.getElementById("reason-text"),
    reasonPills: document.getElementById("reason-pills"),
    btnPrevReason: document.getElementById("btn-prev-reason"),
    btnNextReason: document.getElementById("btn-next-reason"),
    polaroidCard: document.getElementById("polaroid-card"),
    polaroidPlaceholder: document.getElementById("polaroid-placeholder"),
    memoryTitleBadge: document.getElementById("memory-title-badge"),
    polaroidImg: document.getElementById("polaroid-img"),
    polaroidCaption: document.getElementById("polaroid-caption"),
    scratchBox: document.getElementById("scratch-box"),
    scratchCanvas: document.getElementById("scratch-canvas"),
    scratchSecretText: document.getElementById("scratch-secret-text"),
    btnToQuestion: document.getElementById("btn-to-question"),

    questionAskView: document.getElementById("question-ask-view"),
    questionYesView: document.getElementById("question-yes-view"),
    questionPretitle: document.getElementById("question-pretitle"),
    questionTitle: document.getElementById("question-title"),
    questionSubtitle: document.getElementById("question-subtitle"),
    playfulFeedback: document.getElementById("playful-feedback"),
    btnYes: document.getElementById("btn-yes"),
    btnNo: document.getElementById("btn-no"),
    ticketTitle: document.getElementById("ticket-title"),
    ticketSubtitle: document.getElementById("ticket-subtitle"),
    ticketRecipient: document.getElementById("ticket-recipient"),
    ticketSender: document.getElementById("ticket-sender"),
    ticketDetail: document.getElementById("ticket-detail"),
    ticketFooter: document.getElementById("ticket-footer"),
    cherryCard: document.getElementById("cherry-card"),
    cherryCakeBtn: document.getElementById("cherry-cake-btn"),
    cherryPromptText: document.getElementById("cherry-prompt-text"),
    cherryWishBox: document.getElementById("cherry-wish-box"),
    cherryWishText: document.getElementById("cherry-wish-text"),
    hugFeedback: document.getElementById("hug-feedback"),
    btnHugShower: document.getElementById("btn-hug-shower"),
    btnReplay: document.getElementById("btn-replay"),

    installModal: document.getElementById("install-modal"),
    installInstructions: document.getElementById("install-instructions"),
    closeInstallModal: document.getElementById("close-install-modal"),
    confirmInstallModal: document.getElementById("confirm-install-modal"),
    customizerModal: document.getElementById("customizer-modal"),
    closeCustomizer: document.getElementById("close-customizer"),
    customizerForm: document.getElementById("customizer-form"),
    photoFileInput: document.getElementById("photo-file-input"),
    btnCopyLink: document.getElementById("btn-copy-link"),
    btnDownloadConfig: document.getElementById("btn-download-config"),
    customizerStatus: document.getElementById("customizer-status")
  };

  function encodeUtf8Base64(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decodeUtf8Base64(str) {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
    const bin = atob(padded);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function mergeSharedConfig(base) {
    const params = new URLSearchParams(window.location.search);
    const dataParam = params.get("d");
    if (!dataParam) return base;
    try {
      const decoded = decodeUtf8Base64(dataParam);
      return { ...base, ...decoded };
    } catch {
      return base;
    }
  }

  function renderConfig() {
    document.title = config.appTitle || `Para ${config.recipientName} 🎀`;

    els.envelopeTag.textContent = config.envelopeTag || "";
    els.coverRecipient.textContent = config.recipientName || "";
    els.envelopeDate.textContent = config.envelopeDate || "";
    els.sealHint.textContent = config.sealHint || "";
    els.coverSender.textContent = config.senderName || "";

    els.letterGreeting.textContent = config.letterGreeting || "";
    els.letterBody.innerHTML = "";
    (config.letterParagraphs || []).forEach((pText, idx) => {
      const p = document.createElement("p");
      p.style.setProperty("--p-idx", String(idx));
      p.textContent = pText;
      els.letterBody.appendChild(p);
    });
    els.letterClosing.textContent = config.letterClosing || "";
    els.letterSender.textContent = config.senderName || "";

    els.reasonsTitle.textContent = config.reasonsTitle || "";
    els.reasonsSubtitle.textContent = config.reasonsSubtitle || "";
    currentReasonIndex = 0;
    renderReasonCard();

    els.memoryTitleBadge.textContent = config.memoryTitle || "Un detalle tan lindo como tú";
    els.polaroidCaption.textContent = config.photoCaption || "";
    if (config.photoUrl && config.photoUrl.trim()) {
      els.polaroidImg.src = config.photoUrl.trim();
      els.polaroidImg.classList.remove("hidden");
      els.polaroidPlaceholder.classList.add("hidden");
    } else {
      els.polaroidImg.classList.add("hidden");
      els.polaroidPlaceholder.classList.remove("hidden");
    }

    els.questionPretitle.textContent = config.questionPreTitle || "";
    els.questionTitle.textContent = config.questionTitle || "";
    els.questionSubtitle.textContent = config.questionSubtitle || "";
    els.btnYes.textContent = config.yesButtonText || "Sí, me gustó este detalle 💌";
    els.btnNo.textContent = config.noButtonText || "Tengo que mejorar para sacarte una sonrisa verdad :(";

    els.ticketTitle.textContent = config.ticketTitle || "";
    els.ticketSubtitle.textContent = config.ticketSubtitle || "";
    els.ticketRecipient.textContent = config.recipientName || "";
    els.ticketSender.textContent = config.senderName || "";
    els.ticketDetail.textContent = config.ticketDetail || "";
    els.ticketFooter.textContent = config.ticketFooter || "";
    els.musicBannerTitle.textContent = config.songTitle || "Eres ese algo · Para tus ojitos hermosos";
    els.cherryPromptText.textContent = config.cherryPrompt || "La cereza del pastel · Toca la cerecita 🍒";
    els.cherryWishText.textContent =
      config.cherryWishMessage ||
      "🍒 Deseo guardado: Que nunca te falten motivos para sonreír, Wendy. — Cristian 💕";
    els.scratchSecretText.textContent =
      config.scratchSecretMessage ||
      "Sorpresa secreta: Ojalá hoy tengas un día tan lindo como tu sonrisa, Wendy 🎀 — Cristian";

    const params = new URLSearchParams(window.location.search);
    const isLocal = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);
    if (params.has("editar") || (isLocal && !params.has("d"))) {
      els.btnCustomize.classList.remove("hidden");
    } else {
      els.btnCustomize.classList.add("hidden");
    }
  }

  function renderReasonCard(animate = false) {
    const list = config.reasons && config.reasons.length ? config.reasons : [{ label: "Tú", text: "Eres increíble." }];
    if (currentReasonIndex >= list.length) currentReasonIndex = 0;
    if (currentReasonIndex < 0) currentReasonIndex = list.length - 1;

    const item = list[currentReasonIndex];
    if (animate) {
      els.reasonCard.classList.add("flipping");
      window.setTimeout(() => els.reasonCard.classList.remove("flipping"), 180);
    }

    els.reasonCounter.textContent = `${currentReasonIndex + 1} / ${list.length}`;
    els.reasonLabel.textContent = item.label || "";
    els.reasonText.textContent = item.text || "";

    els.reasonPills.innerHTML = "";
    list.forEach((_, idx) => {
      const dot = document.createElement("span");
      dot.className = "reason-pill" + (idx === currentReasonIndex ? " active" : "");
      els.reasonPills.appendChild(dot);
    });
  }

  function goToScreen(name) {
    currentScreen = name;
    Object.entries(els.screens).forEach(([key, sec]) => {
      sec.classList.toggle("active", key === name);
    });

    const stepMap = { letter: 1, reasons: 2, question: 3 };
    if (name === "envelope") {
      els.btnBack.classList.add("hidden");
      els.stepDots.classList.add("hidden");
      els.musicBanner.classList.toggle("hidden", !window.LoveAudio.playing);
    } else {
      els.btnBack.classList.remove("hidden");
      els.stepDots.classList.remove("hidden");
      els.musicBanner.classList.remove("hidden");
      const activeIdx = stepMap[name] || 1;
      els.stepDots.querySelectorAll(".dot").forEach((d) => {
        d.classList.toggle("active", Number(d.dataset.step) === activeIdx);
      });
    }
    if (name === "reasons") {
      window.requestAnimationFrame(initScratchCard);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    if (currentScreen === "letter") {
      els.envelopeBox.classList.remove("opening");
      goToScreen("envelope");
    } else if (currentScreen === "reasons") {
      goToScreen("letter");
    } else if (currentScreen === "question") {
      goToScreen("reasons");
    }
  }

  let openingInProgress = false;
  function openEnvelope() {
    if (openingInProgress || currentScreen !== "envelope") return;
    openingInProgress = true;

    if (navigator.vibrate) navigator.vibrate([18, 30, 12]);
    window.LoveAudio.playOpenChime();

    if (!window.LoveAudio.playing && !soundManuallyMuted) {
      const started = window.LoveAudio.startAmbient();
      updateSoundIcons(started);
    }

    els.envelopeBox.classList.add("opening");
    burstPetals(24);

    window.setTimeout(() => {
      goToScreen("letter");
      openingInProgress = false;
    }, 950);
  }

  let soundManuallyMuted = false;
  function updateSoundIcons(playing) {
    els.soundOn.classList.toggle("hidden", !playing);
    els.soundOff.classList.toggle("hidden", playing);
    els.musicBanner.classList.toggle("paused", !playing);
    els.musicBannerState.textContent = playing ? "Sonando" : "Pausada";
    if (playing) {
      els.autoplayHint.classList.add("hidden");
      els.musicBanner.classList.remove("hidden");
    }
  }

  function setupAutoplayMusic() {
    window.LoveAudio.tryAutoplay().then((started) => {
      if (started) {
        updateSoundIcons(true);
        return;
      }
      // En iPhone/Android los navegadores exigen 1 toque en pantalla para audio con volumen
      els.autoplayHint.classList.remove("hidden");
      const unlockOnce = (e) => {
        // Si tocó el botón de silencio explícitamente, no forzar
        if (e.target && els.btnSound.contains(e.target)) return;
        if (!soundManuallyMuted && !window.LoveAudio.playing) {
          window.LoveAudio.startAmbient();
        }
        cleanupUnlock();
      };
      const cleanupUnlock = () => {
        ["pointerdown", "touchstart", "click", "keydown"].forEach((ev) =>
          document.removeEventListener(ev, unlockOnce, true)
        );
      };
      ["pointerdown", "touchstart", "click", "keydown"].forEach((ev) =>
        document.addEventListener(ev, unlockOnce, { capture: true, passive: true })
      );
    });
  }

  // --- Extras interactivos: Tarjeta Raspa y Descubre, Polaroid tap y Lluvia de abrazos ---
  let scratchReady = false;
  let scratchRevealed = false;
  function initScratchCard() {
    if (scratchReady || scratchRevealed) return;
    const box = els.scratchBox;
    const sc = els.scratchCanvas;
    if (!box || !sc) return;

    const rect = box.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    scratchReady = true;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    sc.width = Math.round(rect.width * dpr);
    sc.height = Math.round(rect.height * dpr);
    const sctx = sc.getContext("2d");
    sctx.scale(dpr, dpr);

    // Capa rosa pastel brillante para raspar
    const grad = sctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, "#ffd4e5");
    grad.addColorStop(0.5, "#f7a8c6");
    grad.addColorStop(1, "#fbc2d7");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, rect.width, rect.height);

    // Puntos de brillo suaves
    sctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    for (let i = 0; i < 28; i += 1) {
      sctx.beginPath();
      sctx.arc(Math.random() * rect.width, Math.random() * rect.height, 1.5 + Math.random() * 2, 0, Math.PI * 2);
      sctx.fill();
    }

    sctx.fillStyle = "#8a2d52";
    sctx.font = "700 14px Quicksand, sans-serif";
    sctx.textAlign = "center";
    sctx.textBaseline = "middle";
    sctx.fillText(config.scratchPrompt || "Raspa aquí con tu dedo ✨", rect.width / 2, rect.height / 2);

    let scratching = false;
    let strokes = 0;

    const scratchAt = (clientX, clientY) => {
      if (scratchRevealed) return;
      const b = sc.getBoundingClientRect();
      const x = clientX - b.left;
      const y = clientY - b.top;
      sctx.globalCompositeOperation = "destination-out";
      sctx.beginPath();
      sctx.arc(x, y, 22, 0, Math.PI * 2);
      sctx.fill();

      strokes += 1;
      if (strokes % 8 === 0) {
        const imgData = sctx.getImageData(0, 0, sc.width, sc.height).data;
        let cleared = 0;
        const step = 16;
        for (let i = 3; i < imgData.length; i += 4 * step) {
          if (imgData[i] < 128) cleared += 1;
        }
        const totalSampled = Math.ceil(imgData.length / (4 * step));
        if (cleared / totalSampled > 0.42) {
          scratchRevealed = true;
          box.classList.add("revealed");
          burstPetals(32);
          window.LoveAudio.playCelebration();
        }
      }
    };

    sc.addEventListener("pointerdown", (e) => {
      scratching = true;
      sc.setPointerCapture?.(e.pointerId);
      scratchAt(e.clientX, e.clientY);
    });
    sc.addEventListener("pointermove", (e) => {
      if (scratching) scratchAt(e.clientX, e.clientY);
    });
    window.addEventListener("pointerup", () => {
      scratching = false;
    });
  }

  let kittyTapIdx = 0;
  function handlePolaroidTap() {
    const msgs = config.kittyTapMessages || ["🎀 Kitty dice: hoy te ves súper linda, Wendy ✨"];
    els.polaroidCaption.textContent = msgs[kittyTapIdx % msgs.length];
    kittyTapIdx += 1;
    burstPetals(16);
    window.LoveAudio.playCardTap();
  }

  let hugIdx = 0;
  function handleHugShower() {
    const msgs = config.hugMessages || ["🫂 ¡Abrazo rosado entregado con todo cariño! 💕"];
    els.hugFeedback.textContent = msgs[hugIdx % msgs.length];
    els.hugFeedback.classList.remove("hidden");
    hugIdx += 1;
    burstPetals(42);
    if (navigator.vibrate) navigator.vibrate([15, 25, 15]);
    window.LoveAudio.playCardTap();
  }

  function handleCherryTap() {
    els.cherryCard.classList.add("opened");
    els.cherryWishBox.classList.remove("hidden");
    els.cherryPromptText.textContent = "¡Deseo guardado con cereza y cariño! 🍒✨";
    burstPetals(58);
    if (navigator.vibrate) navigator.vibrate([20, 35, 20]);
    window.LoveAudio.playCelebration();
  }

  const sentChoices = { yes: false, no: false };

  function notifySilently(choiceLabel, detailMessage, key) {
    if (sentChoices[key]) return;
    sentChoices[key] = true;

    const subject = config.emailSubject || `Respuesta de ${config.recipientName || "Wendy"} 🎀`;
    const web3Key = (config.web3formsKey || "").trim();

    if (web3Key) {
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          access_key: web3Key,
          subject,
          from_name: config.recipientName || "Wendy",
          eleccion: choiceLabel,
          mensaje: detailMessage,
          fecha: new Date().toLocaleString("es-MX")
        })
      }).catch(() => {});
      return;
    }

    const endpoint = (config.formspreeEndpoint || config.silentWebhookUrl || "").trim();
    if (!endpoint) return;

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify({
        _subject: subject,
        _captcha: "false",
        para: config.senderName || "Cristian",
        de: config.recipientName || "Wendy",
        eleccion: choiceLabel,
        mensaje: detailMessage,
        fecha: new Date().toLocaleString("es-MX")
      })
    }).catch(() => {});
  }

  function handleNoTap() {
    const msgs = config.noButtonPlayfulMessages || ["😿 Prometo esforzarme el doble para sacarte una sonrisa 🎀"];
    els.playfulFeedback.textContent = msgs[noTapCount % msgs.length];
    els.playfulFeedback.classList.remove("hidden");
    noTapCount += 1;

    const offsets = [
      "translate(8px, -2px) scale(0.98)",
      "translate(-8px, 3px) scale(0.97)",
      "translate(6px, 4px) scale(0.96)",
      "translate(-6px, -2px) scale(0.96)"
    ];
    els.btnNo.style.transform = offsets[noTapCount % offsets.length];
    window.LoveAudio.playCardTap();

    notifySilently(
      config.noButtonText || "Tengo que mejorar para sacarte una sonrisa verdad :(",
      `${config.recipientName || "Wendy"} tocó el botón: "${config.noButtonText || "Tengo que mejorar para sacarte una sonrisa verdad :("}"`,
      "no"
    );
  }

  function handleYesTap() {
    if (navigator.vibrate) navigator.vibrate([25, 40, 25]);
    window.LoveAudio.playCelebration();
    burstPetals(60);
    els.questionAskView.classList.add("hidden");
    els.questionYesView.classList.remove("hidden");

    notifySilently(
      config.yesButtonText || "Sí, me gustó este detalle 💌",
      config.emailBody || "¡Wendy abrió el detalle rosa y pulsó que SÍ le gustó! 🎀💕",
      "yes"
    );
  }

  function openCustomizer() {
    const f = els.customizerForm;
    f.recipientName.value = config.recipientName || "";
    f.senderName.value = config.senderName || "";
    f.contactEmail.value = config.contactEmail || "";
    f.formspreeEndpoint.value = config.formspreeEndpoint || "";
    f.envelopeDate.value = config.envelopeDate || "";
    f.letterGreeting.value = config.letterGreeting || "";
    f.letterText.value = (config.letterParagraphs || []).join("\n\n");
    f.reasonsText.value = (config.reasons || []).map((r) => `${r.label} | ${r.text}`).join("\n");
    f.photoUrl.value = (config.photoUrl || "").startsWith("data:") ? "" : (config.photoUrl || "");
    f.photoCaption.value = config.photoCaption || "";
    f.questionTitle.value = config.questionTitle || "";
    f.ticketDetail.value = config.ticketDetail || "";
    els.customizerStatus.textContent = "";
    els.customizerModal.classList.remove("hidden");
  }

  function readFormIntoConfig() {
    const f = els.customizerForm;
    const paragraphs = f.letterText.value
      .split(/\n\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean);

    const reasons = f.reasonsText.value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split("|");
        if (parts.length >= 2) {
          return { label: parts[0].trim(), text: parts.slice(1).join("|").trim() };
        }
        return { label: `0${idx + 1} · Razón`, text: line };
      });

    const typedPhoto = f.photoUrl.value.trim();
    const resolvedPhoto = typedPhoto || ((config.photoUrl || "").startsWith("data:") ? config.photoUrl : "");

    return {
      ...config,
      recipientName: f.recipientName.value.trim() || config.recipientName,
      senderName: f.senderName.value.trim() || config.senderName,
      contactEmail: f.contactEmail.value.trim(),
      formspreeEndpoint: f.formspreeEndpoint.value.trim(),
      envelopeDate: f.envelopeDate.value.trim(),
      letterGreeting: f.letterGreeting.value.trim(),
      letterParagraphs: paragraphs.length ? paragraphs : config.letterParagraphs,
      reasons: reasons.length ? reasons : config.reasons,
      photoUrl: resolvedPhoto,
      photoCaption: f.photoCaption.value.trim(),
      questionTitle: f.questionTitle.value.trim() || config.questionTitle,
      ticketDetail: f.ticketDetail.value.trim() || config.ticketDetail
    };
  }

  function handlePhotoUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        config.photoUrl = canvas.toDataURL("image/jpeg", 0.78);
        els.customizerStatus.textContent = "Foto cargada. Aplica cambios o descarga config.js.";
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function copyShareLink() {
    config = readFormIntoConfig();
    renderConfig();

    const shareObj = { ...config };
    if ((shareObj.photoUrl || "").startsWith("data:")) {
      delete shareObj.photoUrl;
      els.customizerStatus.textContent = "Enlace copiado (sin foto local; usa 'Descargar config.js' para incluir fotos locales).";
    } else {
      els.customizerStatus.textContent = "¡Enlace personalizado copiado al portapapeles!";
    }

    const base = window.location.origin + window.location.pathname;
    const url = `${base}?d=${encodeUtf8Base64(shareObj)}`;
    navigator.clipboard?.writeText(url).catch(() => {
      prompt("Copia este enlace:", url);
    });
  }

  function downloadConfigFile() {
    config = readFormIntoConfig();
    renderConfig();
    const content = `window.LOVE_APP_CONFIG = ${JSON.stringify(config, null, 2)};\n`;
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "config.js";
    a.click();
    URL.revokeObjectURL(a.href);
    els.customizerStatus.textContent = "Archivo config.js descargado. Reemplázalo en tu carpeta antes de subir a GitHub.";
  }

  function setupPWA() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

    if (!isStandalone && isIos) {
      els.btnInstall.classList.remove("hidden");
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      els.btnInstall.classList.remove("hidden");
    });

    els.btnInstall.addEventListener("click", async () => {
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        els.btnInstall.classList.add("hidden");
      } else {
        els.installInstructions.innerHTML = isIos
          ? 'En Safari, toca <strong>Compartir</strong> (el cuadrito con flecha hacia arriba) y selecciona <strong>"Añadir a pantalla de inicio"</strong> para guardarlo con el ícono rosado 🎀.'
          : 'En el menú de tu navegador (⋮), elige <strong>"Instalar aplicación"</strong> o <strong>"Añadir a pantalla de inicio"</strong>.';
        els.installModal.classList.remove("hidden");
      }
    });
  }

  // --- Partículas rosa pastel cremoso & destellos ---
  const canvas = document.getElementById("petals-canvas");
  const ctx2d = canvas.getContext("2d");
  const particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createParticle(burst = false) {
    const kindRoll = Math.random();
    const kind = kindRoll < 0.3 ? "sparkle" : kindRoll < 0.65 ? "petal" : "heart";
    return {
      x: burst ? canvas.width * (0.28 + Math.random() * 0.44) : Math.random() * canvas.width,
      y: burst ? canvas.height * 0.48 : -20 - Math.random() * canvas.height * 0.3,
      vx: burst ? (Math.random() - 0.5) * 6.5 : (Math.random() - 0.5) * 0.6,
      vy: burst ? -2.4 - Math.random() * 5.2 : 0.55 + Math.random() * 0.85,
      size: kind === "sparkle" ? 2.5 + Math.random() * 2.5 : 6 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      kind,
      color: kind === "sparkle" ? "#ffe3ee" : Math.random() < 0.5 ? "#f9a8c8" : "#f47da9",
      alpha: 0.45 + Math.random() * 0.45,
      burst
    };
  }

  function burstPetals(count) {
    for (let i = 0; i < count; i += 1) {
      particles.push(createParticle(true));
    }
  }

  function drawHeart(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.3);
    c.bezierCurveTo(-s, -s * 0.4, -s * 0.5, -s * 1.1, 0, -s * 0.45);
    c.bezierCurveTo(s * 0.5, -s * 1.1, s, -s * 0.4, 0, s * 0.3);
    c.fill();
  }

  function animateCanvas() {
    ctx2d.clearRect(0, 0, canvas.width, canvas.height);

    while (particles.filter((p) => !p.burst).length < 20) {
      particles.push(createParticle(false));
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vRot;
      if (p.burst) {
        p.vy += 0.14;
        p.alpha -= 0.008;
      } else {
        p.vx += Math.sin(p.y * 0.015) * 0.01;
      }

      ctx2d.save();
      ctx2d.translate(p.x, p.y);
      ctx2d.rotate(p.rot);
      ctx2d.globalAlpha = Math.max(0, p.alpha);
      ctx2d.fillStyle = p.color;

      if (p.kind === "sparkle") {
        ctx2d.beginPath();
        ctx2d.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx2d.fill();
      } else if (p.kind === "heart") {
        drawHeart(ctx2d, p.size * 0.9);
      } else {
        ctx2d.beginPath();
        ctx2d.ellipse(0, 0, p.size, p.size * 0.6, 0, 0, Math.PI * 2);
        ctx2d.fill();
      }
      ctx2d.restore();

      if (p.y > canvas.height + 30 || p.alpha <= 0) {
        particles.splice(i, 1);
      }
    }
    requestAnimationFrame(animateCanvas);
  }

  function bindEvents() {
    els.envelopeBox.addEventListener("click", openEnvelope);
    els.envelopeBox.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openEnvelope();
      }
    });

    els.btnBack.addEventListener("click", handleBack);
    els.btnToReasons.addEventListener("click", () => {
      window.LoveAudio.playCardTap();
      goToScreen("reasons");
    });
    els.btnToQuestion.addEventListener("click", () => {
      window.LoveAudio.playCardTap();
      goToScreen("question");
    });

    const nextReason = () => {
      currentReasonIndex += 1;
      window.LoveAudio.playCardTap();
      renderReasonCard(true);
    };
    const prevReason = () => {
      currentReasonIndex -= 1;
      window.LoveAudio.playCardTap();
      renderReasonCard(true);
    };

    els.reasonCard.addEventListener("click", nextReason);
    els.btnNextReason.addEventListener("click", nextReason);
    els.btnPrevReason.addEventListener("click", prevReason);

    let touchStartX = 0;
    els.reasonCard.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    els.reasonCard.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        if (dx < 0) nextReason();
        else prevReason();
      }
    }, { passive: true });

    els.btnNo.addEventListener("click", handleNoTap);
    els.btnYes.addEventListener("click", handleYesTap);
    els.btnHugShower.addEventListener("click", handleHugShower);
    els.cherryCakeBtn.addEventListener("click", handleCherryTap);
    els.polaroidCard.addEventListener("click", handlePolaroidTap);
    els.polaroidCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handlePolaroidTap();
      }
    });
    els.btnReplay.addEventListener("click", () => {
      els.questionYesView.classList.add("hidden");
      els.questionAskView.classList.remove("hidden");
      els.btnNo.style.transform = "";
      els.playfulFeedback.classList.add("hidden");
      els.hugFeedback.classList.add("hidden");
      noTapCount = 0;
      els.envelopeBox.classList.remove("opening");
      goToScreen("envelope");
    });

    const toggleSound = () => {
      const playing = window.LoveAudio.toggleAmbient();
      soundManuallyMuted = !playing;
      updateSoundIcons(playing);
    };
    els.btnSound.addEventListener("click", toggleSound);
    els.musicBanner.addEventListener("click", toggleSound);
    window.LoveAudio.onStateChange(updateSoundIcons);

    els.closeInstallModal.addEventListener("click", () => els.installModal.classList.add("hidden"));
    els.confirmInstallModal.addEventListener("click", () => els.installModal.classList.add("hidden"));

    els.btnCustomize.addEventListener("click", openCustomizer);
    els.closeCustomizer.addEventListener("click", () => els.customizerModal.classList.add("hidden"));
    els.photoFileInput.addEventListener("change", handlePhotoUpload);
    els.btnCopyLink.addEventListener("click", copyShareLink);
    els.btnDownloadConfig.addEventListener("click", downloadConfigFile);

    els.customizerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      config = readFormIntoConfig();
      renderConfig();
      els.customizerStatus.textContent = "¡Cambios aplicados en la vista previa!";
    });

    window.addEventListener("resize", resizeCanvas);
  }

  renderConfig();
  bindEvents();
  setupPWA();
  setupAutoplayMusic();
  resizeCanvas();
  animateCanvas();

  if (new URLSearchParams(window.location.search).has("editar")) {
    openCustomizer();
  }
})();
