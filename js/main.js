'use strict';
(() => {
  const config = window.GENESIS_CONTENT || {};
  const byId = id => document.getElementById(id);
  const siteShell = byId('siteShell'), ageGate = byId('ageGate'), deniedScreen = byId('deniedScreen');
  const lightbox = byId('lightbox'), lightboxMedia = byId('lightboxMedia'), lightboxClose = byId('lightboxClose');
  const AGE_KEY = 'genesis-age-confirmed-session-v3';
  let lastFocusedElement = null;

  function readSession() { try {return sessionStorage.getItem(AGE_KEY) === 'yes';} catch {return false;} }
  function saveSession() { try {sessionStorage.setItem(AGE_KEY, 'yes');} catch {} }
  function unlock() {
    ageGate.hidden = true; deniedScreen.hidden = true;
    siteShell.inert = false; siteShell.removeAttribute('aria-hidden');
    document.body.classList.remove('is-locked'); document.body.classList.add('is-unlocked');
    byId('heroTitle').tabIndex = -1; byId('heroTitle').focus({preventScroll:true});
    // No reveal animations before age confirmation.
    requestAnimationFrame(()=>document.body.classList.add('motion-ready'));
  }
  function deny() {
    ageGate.hidden = true; deniedScreen.hidden = false;
    document.body.classList.add('is-locked');
    byId('deniedTitle').tabIndex = -1; byId('deniedTitle').focus();
  }
  byId('ageAccept').addEventListener('click',()=>{saveSession();unlock();});
  byId('ageReject').addEventListener('click',deny);
  if (readSession()) unlock();
  function element(tag, cls, txt) {
    const e=document.createElement(tag); if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;
  }
  function safeUrl(input) {
    if(typeof input!=='string'||!input)return '';
    try {const u=new URL(input); return u.protocol==='https:'?u.href:'';}catch{return '';}
  }
  function externalLink(a,url) {
    const safe=safeUrl(url);if(!safe)return false;
    a.href=safe;a.target='_blank';a.rel='noopener noreferrer external';a.referrerPolicy='no-referrer';return true;
  }
  function isLocalAsset(path,pattern){return typeof path==='string'&&/^assets\/[a-z0-9/_\-.]+$/i.test(path)&&!path.includes('..')&&pattern.test(path);}
  byId('heroDescription').textContent=(config.site&&config.site.intro)||'';
  byId('copyrightYear').textContent=String(new Date().getFullYear());

  const socialLinks=byId('socialLinks');
  const knownIcons={whatsapp:'whatsapp',telegram:'telegram',tiktok:'tiktok'};
  const knownPlatforms=new Set(['whatsapp','telegram','tiktok','stars']);
  for(const social of config.socials||[]){
    const platform=knownPlatforms.has(social.platform)?social.platform:'telegram';
    const url=safeUrl(social.url);
    const tag=url?'a':'button';
    const card=element(tag,'social-card social-'+platform+(social.featured?' featured':'')+(!url?' is-pending':''));
    if(url){externalLink(card,url);}else{card.type='button';card.disabled=true;card.setAttribute('aria-label',social.name+', enlace pendiente');}
    const ico=element('span','social-icon');ico.setAttribute('aria-hidden','true');
    const iconName=knownIcons[social.icon]||'telegram';
    const icon=element('img','brand-icon');icon.src='assets/icons/'+iconName+'.svg';icon.alt='';icon.width=26;icon.height=26;
    ico.append(icon);
    if(platform==='stars'){
      const star=element('img','stars-icon');star.src='assets/icons/stars.svg';star.alt='';star.width=19;star.height=19;
      ico.append(star);
    }
    const copy=element('span','social-copy');copy.append(element('strong','',social.name),element('small','',social.subtitle||'Enlace oficial'));
    const side=url?element('span','social-arrow','↗'):element('span','social-status','Próximamente');
    side.setAttribute('aria-hidden','true');card.append(ico,copy,side);socialLinks.append(card);
  }
  if(!socialLinks.children.length)socialLinks.append(element('p','empty-note','Los enlaces oficiales estarán disponibles próximamente.'));

  const galleryGrid=byId('galleryGrid');
  const imgPattern=/\.(?:svg|png|jpe?g|webp|avif)$/i, vidPattern=/\.(?:mp4|webm)$/i;
  const gallery=(config.gallery||[]).filter(item=>item&&(item.type==='photo'||item.type==='video')&&(item.type==='video'?isLocalAsset(item.poster,imgPattern):isLocalAsset(item.src,imgPattern)));
  function openLightbox(item){
    lastFocusedElement=document.activeElement;lightboxMedia.replaceChildren();
    let media;
    if(item.type==='video'&&isLocalAsset(item.src,vidPattern)){
      media=element('video','preview-video');media.controls=true;media.playsInline=true;media.preload='metadata';media.src=item.src;media.setAttribute('controlslist','nodownload noplaybackrate');media.disablePictureInPicture=true;
      if(isLocalAsset(item.poster,imgPattern))media.poster=item.poster;
    }else{
      media=element('img','preview-image');media.src=item.type==='video'?item.poster:item.src;media.alt=item.alt||item.title;
    }
    lightboxMedia.append(media);byId('lightboxTitle').textContent=item.title;
    lightbox.hidden=false;document.body.classList.add('modal-open');siteShell.inert=true;lightboxClose.focus();
  }
  function closeLightbox(){
    if(lightbox.hidden)return;const v=lightboxMedia.querySelector('video');if(v)v.pause();
    lightbox.hidden=true;lightboxMedia.replaceChildren();document.body.classList.remove('modal-open');siteShell.inert=false;
    if(lastFocusedElement&&lastFocusedElement.isConnected)lastFocusedElement.focus();
  }
  for(const item of gallery){
    const button=element('button','gallery-card');button.type='button';button.dataset.type=item.type;
    button.setAttribute('aria-label',`${item.type==='video'?'Ver':'Ampliar'}: ${item.title}`);
    const image=element('img','gallery-image');image.loading='lazy';image.decoding='async';
    image.src=item.type==='video'?item.poster:item.src;image.alt=item.alt||item.title;
    const badge=element('span','gallery-badge',item.label||(item.type==='video'?'VIDEO':'FOTO'));
    const overlay=element('span','gallery-overlay');overlay.append(element('span','gallery-title',item.title),element('span','gallery-action',item.type==='video'?'▶ Ver video':'↗ Ampliar'));
    button.append(image,badge,overlay);button.addEventListener('click',()=>openLightbox(item));galleryGrid.append(button);
  }
  if(!gallery.length)galleryGrid.append(element('p','empty-note','La galería estará disponible próximamente.'));
  document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{
    const filter=btn.dataset.filter;
    document.querySelectorAll('.filter').forEach(b=>{const active=b===btn;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    galleryGrid.querySelectorAll('.gallery-card').forEach(card=>{card.hidden=filter!=='all'&&card.dataset.type!==filter;});
  }));
  lightboxClose.addEventListener('click',closeLightbox);
  lightbox.addEventListener('click',e=>{if(e.target.dataset.close==='true')closeLightbox();});
  document.addEventListener('keydown',e=>{
    if(lightbox.hidden)return;
    if(e.key==='Escape')closeLightbox();
    if(e.key==='Tab'){e.preventDefault();lightboxClose.focus();}
  });

  // Free Fire: solo se copia el UID al pulsar el botón, sin redirecciones ni rastreo.
  const ffCopy=byId('copyFreefireUID'), ffCopyLabel=byId('freefireCopyLabel');
  if(ffCopy&&ffCopyLabel){
    ffCopy.addEventListener('click',async()=>{
      const uid=ffCopy.dataset.copyUid;
      if(!/^\d{6,20}$/.test(uid))return;
      try{
        if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(uid);}
        else{const field=document.createElement('textarea');field.value=uid;field.style.position='fixed';field.style.left='-9999px';document.body.append(field);field.select();const worked=document.execCommand('copy');field.remove();if(!worked)throw new Error('copy');}
        ffCopyLabel.textContent='UID copiado';
      }catch{ffCopyLabel.textContent='Copia el UID: '+uid;}
    });
  }

  // Animación ambiental solo en elementos visibles; respeta preferencias de movimiento reducido.
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}},{threshold:.08});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  }else{document.querySelectorAll('.reveal').forEach(el=>el.classList.add('is-visible'));}
})();
