"use strict";
// Música ambiental ORIGINAL de demostración. No se incluye la grabación comercial.
(() => {
  const settings = window.GENESIS_CONTENT?.site || {};
  const licensedPath = (typeof settings.backgroundAudio === "string" &&
     /^assets\/audio\/[\w.-]+\.(?:mp3|m4a|ogg|wav)$/i.test(settings.backgroundAudio))
     ? settings.backgroundAudio : "";
  const AudioContextType = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextType && !licensedPath) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "music-toggle";
  button.setAttribute("aria-label", "Activar música ambiental");
  button.setAttribute("aria-pressed", "false");
  button.textContent = "♫ Activar música";
  document.body.append(button);
  let ctx = null, source = null, master = null, licensed = null;
  let wanted = false, pausedByVideo = false, initializing = false;
  const gainValue = Math.min(.12, Math.max(.025, Number(settings.backgroundVolume) || .08));
  const notes = [
    [220,261.63,329.63],[174.61,220,261.63],
    [130.81,164.81,196],[196,246.94,293.66]
  ];
  // Melodía suave y original, diseñada para repetirse sin cortes audibles.
  const melody = [659.25,523.25,440,523.25,440,392,329.63,392,392,329.63,523.25,659.25,493.88,587.33,392,493.88];
  function makeLoop(context) {
    const sampleRate = context.sampleRate, duration = 9.6;
    const size = Math.round(sampleRate * duration);
    const buffer = context.createBuffer(1, size, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i=0; i<size; i++) {
      const t = i/sampleRate, bar = Math.min(3, Math.floor(t/2.4));
      const within = t - bar*2.4, chord = notes[bar];
      const soften = Math.min(1, within*8, (2.4-within)*8);
      let pad = 0;
      for (let k=0; k<chord.length; k++) {
        const f = chord[k];
        pad += (Math.sin(2*Math.PI*f*t) + .11*Math.sin(4*Math.PI*f*t)) * .14;
      }
      const step = Math.floor(t/.6), elapsed = t-step*.6, frequency = melody[Math.min(step,15)];
      const attack = 1-Math.exp(-elapsed*34);
      const bell = attack*Math.exp(-elapsed*6.3) *
        (Math.sin(2*Math.PI*frequency*elapsed) + .16*Math.sin(2*Math.PI*frequency*3*elapsed))*.20;
      const bass = Math.sin(2*Math.PI*(chord[0]/2)*t) * .08;
      const loopFade = Math.min(1,t/.06,(duration-t)/.06);
      data[i] = (pad*soften + bass*soften + bell)*Math.max(0,loopFade);
    }
    return buffer;
  }
  function updateButton() {
    const playing = wanted && ((licensed && !licensed.paused) || (ctx && ctx.state === "running"));
    button.setAttribute("aria-pressed", String(!!playing));
    button.textContent = playing ? "♫ Pausar música" : "♫ Activar música";
    button.setAttribute("aria-label", playing ? "Pausar música ambiental" : "Activar música ambiental");
  }
  function initialize() {
    if (licensedPath) {
      licensed = document.createElement("audio");
      licensed.src = licensedPath; licensed.loop = true; licensed.preload = "none";
      licensed.volume = gainValue;
      licensed.addEventListener("play", updateButton);
      licensed.addEventListener("pause", updateButton);
      return;
    }
    ctx = new AudioContextType();
    master = ctx.createGain();
    master.gain.value = gainValue;
    master.connect(ctx.destination);
    source = ctx.createBufferSource();
    source.buffer = makeLoop(ctx);
    source.loop = true;
    source.connect(master);
    source.start();
    ctx.suspend(); // se reanuda exclusivamente por gesto del visitante
  }
  function play() {
    if (initializing || pausedByVideo) return;
    wanted = true;
    if (!ctx && !licensed) initialize();
    initializing = true;
    const operation = licensed ? licensed.play() : ctx.resume();
    Promise.resolve(operation).catch(() => {}).finally(() => {
      initializing = false;
      updateButton();
    });
    updateButton();
  }
  function pause() {
    wanted = false;
    if (licensed) licensed.pause();
    if (ctx && ctx.state === "running") ctx.suspend();
    updateButton();
  }
  button.addEventListener("click", () => wanted ? pause() : play());
  // El botón 18+ cuenta como interacción válida para audio en iOS/Safari.
  document.getElementById("ageAccept")?.addEventListener("click", play);
  // Si la sesión ya fue confirmada, se inicia al primer toque posterior.
  document.addEventListener("pointerdown", event => {
    if (!wanted && !document.body.classList.contains("is-locked") && !event.target.closest(".music-toggle")) play();
  }, { once: true, passive: true });
  document.addEventListener("play", event => {
    if (!(event.target instanceof HTMLVideoElement) || event.target.muted || !wanted) return;
    pausedByVideo = true;
    if (licensed) licensed.pause();
    else ctx?.suspend();
    updateButton();
  }, true);
  function resumeAfterVideo(event) {
    if (!(event.target instanceof HTMLVideoElement) || !wanted || !pausedByVideo) return;
    if ([...document.querySelectorAll("video")].some(v => !v.muted && !v.paused && !v.ended)) return;
    pausedByVideo = false;
    play();
  }
  document.addEventListener("pause", resumeAfterVideo, true);
  document.addEventListener("ended", resumeAfterVideo, true);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (licensed) licensed.pause(); else ctx?.suspend();
    } else if (wanted) {
      if (licensed) licensed.play().catch(() => {}); else ctx?.resume();
    }
    updateButton();
  });
})();
