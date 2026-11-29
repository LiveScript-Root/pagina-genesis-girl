"use strict";
// Reproductor opcional: solo cuando exista una pista con permiso de uso publico.
(() => {
  const site = window.GENESIS_CONTENT?.site || {};
  const path = site.backgroundAudio;
  if (typeof path !== 'string' || !/^assets\/audio\/[A-Za-z0-9._-]+\.(?:mp3|m4a|ogg)$/i.test(path)) return;
  const audio = document.createElement('audio');
  audio.src = path;
  audio.loop = true;
  audio.preload = 'none';
  audio.volume = Number.isFinite(site.backgroundVolume) ? Math.max(0,Math.min(.12,site.backgroundVolume)) : .07;
  const btn = document.createElement('button');
  btn.className = 'music-toggle';
  btn.type = 'button';
  btn.setAttribute('aria-pressed','false');
  btn.textContent = '♫ Música';
  btn.setAttribute('aria-label','Activar música ambiental');
  document.body.append(audio,btn);
  let requested = false, pausedForVideo = false;
  function sync() {
    const playing = !audio.paused;
    btn.setAttribute('aria-pressed',String(playing));
    btn.textContent = playing ? '♫ Silenciar' : '♫ Música';
    btn.setAttribute('aria-label',playing ? 'Silenciar música ambiental' : 'Activar música ambiental');
  }
  async function play() { requested = true; try { await audio.play(); } catch { /* Safari puede bloquear audio automatico. */ } sync(); }
  function toggle() { if (!audio.paused) { requested = false; audio.pause(); } else { play(); } sync(); }
  btn.addEventListener('click',toggle);
  document.getElementById('ageAccept')?.addEventListener('click',play);
  document.addEventListener('play',event=>{
    if (event.target instanceof HTMLVideoElement && !event.target.muted && !audio.paused) { pausedForVideo = true; audio.pause(); sync(); }
  },true);
  const restartIfPossible=()=>{
    if (pausedForVideo && requested && ![...document.querySelectorAll('video')].some(video=>!video.muted && !video.paused && !video.ended)) {
      pausedForVideo = false; play();
    }
  };
  document.addEventListener('pause',event=>{if(event.target instanceof HTMLVideoElement)restartIfPossible();},true);
  document.addEventListener('ended',event=>{if(event.target instanceof HTMLVideoElement)restartIfPossible();},true);
  audio.addEventListener('play',sync);
  audio.addEventListener('pause',sync);
})();
