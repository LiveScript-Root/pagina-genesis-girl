"use strict";
// GenesiGirl: reproduccion ambiental de Pacto Remix suministrado por el propietario.
// La version web esta optimizada y dividida para facilitar la publicacion en GitHub.
// Safari/iOS requieren una interaccion para habilitar audio. Se realiza al confirmar 18+.
(() => {
  const options = window.GENESIS_CONTENT?.site || {};
  const parts = Array.isArray(options.backgroundAudioParts) ?
    options.backgroundAudioParts.filter(p => /^assets\/audio\/pacto\/part\d{2}\.b64$/.test(p)) : [];
  if (!parts.length) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "music-toggle";
  toggle.setAttribute("aria-pressed", "false");
  toggle.setAttribute("aria-label", "Reproducir Pacto Remix de fondo");
  toggle.textContent = "♫ Reproducir música";
  document.body.append(toggle);

  let ctx = null, gain = null, source = null, decoded = null, decoding = null;
  let enabled = false, pausedForVideo = false, failure = false;
  const volume = Math.max(.001, Math.min(.18, Number(options.backgroundVolume) || .005));
  const partDownload = Promise.all(parts.map(async path => {
    const response = await fetch(path, {cache:"force-cache", credentials:"same-origin"});
    if (!response.ok) throw new Error("No se pudo cargar el audio: " + path);
    const str = (await response.text()).trim();
    if (!str || !/^[A-Za-z0-9+/=]+$/.test(str)) throw new Error("Datos de audio inválidos");
    const binary = atob(str);
    const bytes = new Uint8Array(binary.length);
    for (let i=0; i<binary.length; ++i) bytes[i] = binary.charCodeAt(i);
    return bytes;
  })).then(all => {
    const length = all.reduce((sum, bytes) => sum + bytes.length, 0);
    const merged = new Uint8Array(length);
    let offset = 0;
    for (const bytes of all) { merged.set(bytes, offset); offset += bytes.length; }
    return merged.buffer;
  });
  // La carga ocurre mientras el visitante visualiza el acceso 18+.
  partDownload.catch(() => { failure = true; display(); });

  function display() {
    const isPlaying = enabled && !!source && !!ctx && ctx.state === "running" && !pausedForVideo;
    toggle.setAttribute("aria-pressed", String(isPlaying));
    if (failure) {
      toggle.textContent = "♫ Error de música";
      toggle.setAttribute("aria-label", "Música no disponible");
    } else if (enabled && !decoded) {
      toggle.textContent = "♫ Cargando música";
      toggle.setAttribute("aria-label", "Cargando Pacto Remix");
    } else if (isPlaying) {
      toggle.textContent = "♫ Pausar música";
      toggle.setAttribute("aria-label", "Pausar Pacto Remix");
    } else {
      toggle.textContent = "♫ Reproducir música";
      toggle.setAttribute("aria-label", "Reproducir Pacto Remix");
    }
  }
  function ensureContext() {
    if (ctx) return;
    ctx = new Context();
    gain = ctx.createGain();
    gain.gain.value = volume;
    gain.connect(ctx.destination);
  }
  function startSource() {
    if (!enabled || pausedForVideo || !ctx || !decoded || source) return;
    source = ctx.createBufferSource();
    source.buffer = decoded;
    source.loop = true;
    source.connect(gain);
    source.start(0);
    display();
  }
  function enable() {
    if (failure) { display(); return; }
    enabled = true;
    ensureContext();
    // Resume síncrono desde el gesto: fundamental en Safari iPhone.
    ctx.resume().catch(() => {});
    if (decoded) {
      startSource();
    } else if (!decoding) {
      decoding = partDownload.then(buffer => ctx.decodeAudioData(buffer)).then(result => {
        decoded = result;
        if (enabled && !pausedForVideo) {
          ctx.resume().catch(() => {});
          startSource();
        }
        display();
      }).catch(() => { failure = true; display(); });
    }
    display();
  }
  function pause() {
    enabled = false;
    if (ctx && ctx.state === "running") ctx.suspend().catch(() => {});
    display();
  }
  toggle.addEventListener("click", () => enabled ? pause() : enable());
  const confirm = document.getElementById("ageAccept");
  confirm?.addEventListener("click", enable);
  // Cuando la edad ya estaba aceptada, el primer toque reactiva la pista.
  document.addEventListener("pointerdown", event => {
    if (enabled || document.body.classList.contains("is-locked") || toggle.contains(event.target)) return;
    enable();
  }, {once:true, passive:true});

  document.addEventListener("play", event => {
    if (!(event.target instanceof HTMLVideoElement) || event.target.muted || !enabled) return;
    pausedForVideo = true;
    ctx?.suspend().catch(() => {});
    display();
  }, true);
  const resumeAfterVideo = event => {
    if (!(event.target instanceof HTMLVideoElement) || !enabled || !pausedForVideo) return;
    if ([...document.querySelectorAll("video")].some(v => !v.muted && !v.paused && !v.ended)) return;
    pausedForVideo = false;
    ctx?.resume().catch(() => {});
    startSource();
    display();
  };
  document.addEventListener("pause", resumeAfterVideo, true);
  document.addEventListener("ended", resumeAfterVideo, true);
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (enabled && !pausedForVideo) ctx.resume().catch(() => {});
    display();
  });
})();