"use strict";
(() => {
  const config=window.GENESIS_CONTENT||{};
  const byId=id=>document.getElementById(id);
  const siteShell=byId('siteShell'), ageGate=byId('ageGate'), denied=byId('deniedScreen');
  const AGE_KEY='genesis-adult-confirmed-v5';
  const lightbox=byId('lightbox'), lightboxMedia=byId('lightboxMedia'), lightboxClose=byId('lightboxClose');
  let lastFocus=null;
  const getSession=()=>{try{return sessionStorage.getItem(AGE_KEY)==='yes';}catch{return false;}};
  function unlock(){ageGate.hidden=true;denied.hidden=true;siteShell.inert=false;siteShell.removeAttribute('aria-hidden');document.body.classList.remove('is-locked');document.body.classList.add('is-unlocked');byId('heroTitle').tabIndex=-1;byId('heroTitle').focus({preventScroll:true});}
  function deny(){ageGate.hidden=true;denied.hidden=false;byId('deniedTitle').tabIndex=-1;byId('deniedTitle').focus();}
  byId('ageAccept').addEventListener('click',()=>{try{sessionStorage.setItem(AGE_KEY,'yes');}catch{}unlock();});
  byId('ageReject').addEventListener('click',deny);if(getSession())unlock();
  const element=(name,cls,text)=>{const e=document.createElement(name);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  function safeUrl(input){if(typeof input!=='string')return '';try{const u=new URL(input);return u.protocol==='https:'?u.href:'';}catch{return '';}}
  function localPath(input){return typeof input==='string' && /^(?:GALERIA|VIDEO PERFIL)\/[^\\?#]+\.(?:jpe?g|png|webp|gif|avif|mp4|webm)$/i.test(input) && !input.includes('..') ? input.split('/').map(encodeURIComponent).join('/') : '';}
  byId('heroDescription').textContent=config.site?.intro||'';
  byId('copyrightYear').textContent=new Date().getFullYear();
  const heroFile=localPath(config.site?.heroVideo||'');
  if(heroFile&&/\.(mp4|webm)$/i.test(heroFile)){const video=byId('heroVideo');video.src=heroFile;video.hidden=false;byId('heroVideoPlaceholder').hidden=true;video.addEventListener('contextmenu',e=>e.preventDefault());video.play().catch(()=>{});}
  const knownIcon={telegram:'telegram',whatsapp:'whatsapp',tiktok:'tiktok',stars:'stars'};
  const knownPlatform=new Set(['telegram','whatsapp','tiktok','stars','payments']);
  const socialLinks=byId('socialLinks');
  for(const social of config.socials||[]){
    const platform=knownPlatform.has(social.platform)?social.platform:'telegram';
    const href=safeUrl(social.url),card=element(href?'a':'div','social-card social-'+platform+(social.featured?' featured':'')+(href?'':' pending'));
    if(href){card.href=href;card.target='_blank';card.rel='noopener noreferrer external';card.referrerPolicy='no-referrer';}else{card.setAttribute('aria-label',social.name+', próximamente');}
    const icon=element('span','social-icon'),img=element('img');img.src='assets/icons/'+(knownIcon[social.icon]||'stars')+'.svg';img.alt='';img.width=30;img.height=30;icon.append(img);
    const words=element('span','social-words');words.append(element('strong','',social.name),element('small','',social.subtitle||''));
    const end=element('span',href?'social-arrow':'social-status',href?'↗':'Próximamente');end.setAttribute('aria-hidden','true');
    card.append(icon,words,end);socialLinks.append(card);
  }
  const galleryGrid=byId('galleryGrid');const gallery=(window.GENESIS_GALLERY||[]).filter(item=>item&&(item.type==='photo'||item.type==='video')&&!!localPath(item.src));
  function openLightbox(item){
    lastFocus=document.activeElement;lightboxMedia.replaceChildren();const path=localPath(item.src);let media;
    if(item.type==='video'){
      media=element('video','lightbox-video');media.src=path;media.controls=true;media.playsInline=true;media.preload='metadata';media.setAttribute('controlsList','nodownload noplaybackrate noremoteplayback');media.disablePictureInPicture=true;media.disableRemotePlayback=true;media.addEventListener('contextmenu',e=>e.preventDefault());
    }else{media=element('img','lightbox-image');media.src=path;media.alt='Fotografía de la galería';media.addEventListener('contextmenu',e=>e.preventDefault());media.draggable=false;}
    lightboxMedia.append(media);lightbox.hidden=false;document.body.classList.add('modal-open');siteShell.inert=true;byId('lightboxTitle').textContent='Ver '+(item.type==='video'?'video':'foto');lightboxClose.focus();
  }
  function closeLightbox(){if(lightbox.hidden)return;const video=lightboxMedia.querySelector('video');if(video)video.pause();lightbox.hidden=true;lightboxMedia.replaceChildren();document.body.classList.remove('modal-open');siteShell.inert=false;if(lastFocus?.isConnected)lastFocus.focus();}
  for(const item of gallery){
    const button=element('button','gallery-card');button.type='button';button.dataset.type=item.type;button.setAttribute('aria-label','Ver '+(item.type==='video'?'video':'foto'));
    if(item.type==='photo'){const img=element('img','gallery-img');img.src=localPath(item.src);img.alt='Fotografía de la galería';img.loading='lazy';img.decoding='async';img.draggable=false;img.addEventListener('contextmenu',e=>e.preventDefault());button.append(img);}
    else{button.classList.add('gallery-video-card');button.append(element('span','video-mark','▶'));}
    const action=element('span','gallery-action','Ver');button.append(action);button.addEventListener('click',()=>openLightbox(item));galleryGrid.append(button);
  }
  if(!gallery.length)galleryGrid.append(element('p','gallery-empty','Aquí aparecerán tus fotos y videos cuando los agreguemos a la carpeta GALERIA.'));
  document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{const f=button.dataset.filter;document.querySelectorAll('.filter').forEach(b=>{const active=button===b;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',active?'true':'false');});galleryGrid.querySelectorAll('.gallery-card').forEach(card=>{card.hidden=f!=='all'&&card.dataset.type!==f;});}));
  lightboxClose.addEventListener('click',closeLightbox);lightbox.addEventListener('click',e=>{if(e.target.dataset.close==='true')closeLightbox();});document.addEventListener('keydown',e=>{if(lightbox.hidden)return;if(e.key==='Escape')closeLightbox();else if(e.key==='Tab'){e.preventDefault();lightboxClose.focus();}});
  const copy=byId('copyFreefireUID');copy.addEventListener('click',async()=>{const uid=copy.dataset.copyUid;let ok=false;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(uid);ok=true;}else{const field=element('textarea');field.value=uid;field.style.cssText='position:fixed;left:-9999px;';document.body.append(field);field.select();ok=document.execCommand('copy');field.remove();}}catch{}copy.textContent=ok?'¡ID copiado!':'Copia mi ID: '+uid;});
  if('IntersectionObserver'in window){const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');obs.unobserve(e.target);}})},{threshold:.05});document.querySelectorAll('.appear').forEach(el=>obs.observe(el));}else{document.querySelectorAll('.appear').forEach(el=>el.classList.add('shown'));}
})();
