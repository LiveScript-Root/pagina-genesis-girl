"use strict";
(() => {
  const config=window.GENESIS_CONTENT||{};
  // Evita zoom por pellizco y doble toque en navegadores iOS que lo permitan.
  document.addEventListener('gesturestart', e=>e.preventDefault(), {passive:false});
  document.addEventListener('gesturechange', e=>e.preventDefault(), {passive:false});
  document.addEventListener('gestureend', e=>e.preventDefault(), {passive:false});
  let lastTouchAt=0;
  document.addEventListener('touchend', e=>{
    if(e.changedTouches.length!==1)return;
    const node=e.target;
    if(node.closest && node.closest('a,button,input,textarea,select,video'))return;
    const now=Date.now();
    if(now-lastTouchAt<290)e.preventDefault();
    lastTouchAt=now;
  },{passive:false});
  const byId=id=>document.getElementById(id);
  const siteShell=byId('siteShell'), ageGate=byId('ageGate'), denied=byId('deniedScreen');
  const AGE_KEY='genesis-adult-confirmed-v5';
  const getSession=()=>{try{return sessionStorage.getItem(AGE_KEY)==='yes';}catch{return false;}};
  function unlock(){ageGate.hidden=true;denied.hidden=true;siteShell.inert=false;siteShell.removeAttribute('aria-hidden');document.body.classList.remove('is-locked');document.body.classList.add('is-unlocked');byId('heroTitle').tabIndex=-1;byId('heroTitle').focus({preventScroll:true});}
  function deny(){ageGate.hidden=true;denied.hidden=false;byId('deniedTitle').tabIndex=-1;byId('deniedTitle').focus();}
  byId('ageAccept').addEventListener('click',()=>{try{sessionStorage.setItem(AGE_KEY,'yes');}catch{}unlock();});
  byId('ageReject').addEventListener('click',deny);if(getSession())unlock();
  const element=(name,cls,text)=>{const e=document.createElement(name);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  function safeUrl(input){if(typeof input!=='string')return '';try{const u=new URL(input);return u.protocol==='https:'?u.href:'';}catch{return '';}}
  function localPath(input){return typeof input==='string' && /^(?:GALERIA|VIDEO PERFIL|assets\/images\/video-posters)\/[^\\?#]+\.(?:jpe?g|png|webp|gif|avif|mp4|webm)$/i.test(input) && !input.includes('..') ? input.split('/').map(encodeURIComponent).join('/') : '';}
  byId('heroDescription').textContent=config.site?.intro||'';
  byId('copyrightYear').textContent=new Date().getFullYear();
  const heroFile=localPath(config.site?.heroVideo||'');
  if(heroFile&&/\.(mp4|webm)$/i.test(heroFile)){const video=byId('heroVideo');video.src=heroFile;video.hidden=false;byId('heroVideoPlaceholder').hidden=true;video.addEventListener('contextmenu',e=>e.preventDefault());video.play().catch(()=>{});}
  const knownIcon={telegram:'telegram',whatsapp:'whatsapp',tiktok:'tiktok',stars:'telegram',unlock:'unlock'};
  const knownPlatform=new Set(['telegram','whatsapp','tiktok','stars','payments']);
  const socialLinks=byId('socialLinks');
  const notice=element('div','app-toast');notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');document.body.append(notice);
  let noticeTimer;
  function showNotice(msg){notice.textContent=msg;notice.classList.add('visible');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.classList.remove('visible'),3300);}
  // Un solo apartado: accesos directos y desplegables para múltiples enlaces.
  const socialItems=new Map((config.socials||[]).map(s=>[s.id,s]));
  const socialOrder=['telegram-oficial','telegram-respaldos','telegram-stars','whatsapp-contacto','tiktok','pagos'];
  for(const id of socialOrder){
    const social=socialItems.get(id);if(!social)continue;
    const platform=knownPlatform.has(social.platform)?social.platform:'telegram';
    const href=safeUrl(social.url);
    const options=Array.isArray(social.links)?social.links.filter(item=>item&&safeUrl(item.url)):[];
    const expandable=options.length>0;
    const wrapper=element('div','network-entry'+(id==='telegram-oficial'?' is-primary':'')+(id==='pagos'?' is-payments':''));
    const card=element(expandable||!href?'button':'a','network-link social-'+platform+(href||expandable?'':' pending')+(id==='telegram-oficial'?' is-primary':'')+(expandable?' has-options':''));
    if(!expandable&&href){
      card.href=href;
      card.target=id==='telegram-stars'?'_self':'_blank';
      card.rel='noopener noreferrer external';
      card.referrerPolicy='no-referrer';
      // Telegram Stars: lanzar directamente la app usando el enlace oficial tg://join.
      // Si la app no se abre, conservar el enlace web original como alternativa.
      if(id==='telegram-stars'){
        card.addEventListener('click',event=>{
          const invite=/^https:\/\/t\.me\/\+([A-Za-z0-9_-]+)$/.exec(href);
          if(!invite)return;
          event.preventDefault();
          let handedOff=false;
          const onVisibility=()=>{if(document.hidden)handedOff=true;};
          document.addEventListener('visibilitychange',onVisibility);
          try{window.location.href='tg://join?invite='+invite[1];}
          catch{window.location.href=href;document.removeEventListener('visibilitychange',onVisibility);return;}
          window.setTimeout(()=>{
            document.removeEventListener('visibilitychange',onVisibility);
            if(!handedOff&&!document.hidden)window.location.href=href;
          },1800);
        });
      }
    }
    else{card.type='button';if(!expandable)card.addEventListener('click',()=>showNotice('El enlace de '+social.name+' aún no está disponible.'));}
    const icon=element('span','network-icon');
    const img=element('img');img.src='assets/icons/'+(knownIcon[social.icon]||'unlock')+'.svg';img.alt='';img.width=29;img.height=29;icon.append(img);
    const words=element('span','network-words'), heading=element('span','social-name-row');
    heading.append(element('strong','',social.name));
    if(id==='telegram-oficial'){const verified=element('span','social-verified','✓');verified.title='Canal oficial de GenesiGirl';verified.setAttribute('aria-label','Canal oficial');heading.append(verified);}
    if(id==='telegram-stars'){const star=element('span','social-vip-star','★');star.title='Canal VIP por Stars';star.setAttribute('aria-label','VIP por Stars');heading.append(star);}
    const subtitle=(social.subtitle||'').replace(/^(Telegram|WhatsApp|TikTok)\s*·\s*/i,'');
    words.append(heading,element('small','',subtitle));
    const closedLabel=id==='pagos'?'Explorar':'Elegir';
    const action=element('span','network-action',expandable?closedLabel:(href?'Entrar':'Ver'));action.setAttribute('aria-hidden','true');
    card.append(icon,words,action);wrapper.append(card);
    if(expandable){
      const choices=element('div','network-choices '+(id==='pagos'?'choices-payments':'choices-backups'));
      choices.id='enlaces-'+id;choices.hidden=true;choices.setAttribute('role','group');choices.setAttribute('aria-label',social.name);
      card.setAttribute('aria-expanded','false');card.setAttribute('aria-controls',choices.id);
      const choicesGrid=element('div','network-choices-grid');
      options.forEach(choice=>{
        const option=element('a','network-choice');
        option.href=safeUrl(choice.url);option.target='_blank';option.rel='noopener noreferrer external';option.referrerPolicy='no-referrer';
        option.setAttribute('aria-label',id==='pagos'?'Abrir contenido exclusivo':'Entrar a un canal de respaldo');
        const label=id==='pagos'?'DESBLOQUEAR 🔒':(choice.label||'Entrar al canal');
        option.append(element('span','choice-label',label));
        choicesGrid.append(option);
      });
      choices.append(choicesGrid);wrapper.append(choices);
      card.addEventListener('click',()=>{
        const opening=card.getAttribute('aria-expanded')!=='true';
        card.setAttribute('aria-expanded',String(opening));choices.hidden=!opening;action.textContent=opening?'Cerrar':closedLabel;
      });
    }
    socialLinks.append(wrapper);
  }
  const galleryGrid=byId('galleryGrid');const gallery=(window.GENESIS_GALLERY||[]).filter(item=>item&&(item.type==='photo'||item.type==='video')&&!!localPath(item.src));
  for(const item of gallery){
    const card=element('article','gallery-card');card.dataset.type=item.type;
    if(item.type==='photo'){
      const img=element('img','gallery-img');img.src=localPath(item.src);img.alt='Fotografía de la galería';img.loading='lazy';img.decoding='async';img.draggable=false;img.addEventListener('contextmenu',e=>e.preventDefault());card.append(img);
    }else{
      card.classList.add('gallery-video-card');
      const poster=localPath(item.poster||'');
      if(poster){const img=element('img','gallery-img gallery-video-poster');img.src=poster;img.alt='Vista previa del video';img.loading='lazy';img.decoding='async';img.draggable=false;img.addEventListener('contextmenu',e=>e.preventDefault());card.append(img);}
      const play=element('button','gallery-play');play.type='button';play.setAttribute('aria-label','Reproducir video aquí');
      play.append(element('span','video-mark','▶'),element('span','gallery-action','Ver'));
      play.addEventListener('click',()=>{
        if(card.classList.contains('is-playing'))return;
        galleryGrid.querySelectorAll('.gallery-inline-video').forEach(v=>v.pause());
        const video=element('video','gallery-inline-video');video.src=localPath(item.src);
        video.controls=true;video.playsInline=true;video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
        video.preload='metadata';video.setAttribute('controlsList','nodownload noremoteplayback noplaybackrate');video.disablePictureInPicture=true;video.disableRemotePlayback=true;
        if(poster)video.poster=poster;
        video.addEventListener('contextmenu',e=>e.preventDefault());
        video.addEventListener('error',()=>{card.classList.remove('is-playing');video.remove();play.hidden=false;showNotice('No se pudo reproducir este video.');});
        card.classList.add('is-playing');card.append(video);play.hidden=true;
        video.play().catch(()=>{showNotice('Toca el botón de reproducción del video.');});
      });
      card.append(play);
    }
    galleryGrid.append(card);
  }
  if(!gallery.length)galleryGrid.append(element('p','gallery-empty','Aquí aparecerán tus fotos y videos cuando los agreguemos a la carpeta GALERIA.'));
  const capture=byId('whatsappCapture');
  const whatsAppHref=safeUrl(config.whatsappCapture||'');
  if(capture&&whatsAppHref){
    const message='Holaaa, Geni 💕 Ya te envié diamantitos a tu Free Fire. Te adjunto la captura del envío 💎';
    const url=new URL(whatsAppHref);
    if(url.hostname==='wa.me'||url.hostname==='api.whatsapp.com'){
      // Los enlaces QR de WhatsApp no garantizan mensajes prellenados: conservar el enlace exacto.
      if(!url.pathname.startsWith('/qr/'))url.searchParams.set('text',message);
      capture.href=url.href;
      capture.target='_blank';capture.rel='noopener noreferrer external';capture.referrerPolicy='no-referrer';
      capture.classList.remove('pending');capture.removeAttribute('aria-disabled');capture.removeAttribute('title');
    }
  }
  const copy=byId('copyFreefireUID');copy.addEventListener('click',async()=>{const uid=copy.dataset.copyUid;let ok=false;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(uid);ok=true;}else{const field=element('textarea');field.value=uid;field.style.cssText='position:fixed;left:-9999px;';document.body.append(field);field.select();ok=document.execCommand('copy');field.remove();}}catch{}copy.textContent=ok?'¡ID copiado!':'Copia mi ID: '+uid;});
  if('IntersectionObserver'in window){const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');obs.unobserve(e.target);}})},{threshold:.05});document.querySelectorAll('.appear').forEach(el=>obs.observe(el));}else{document.querySelectorAll('.appear').forEach(el=>el.classList.add('shown'));}
})();
