'use strict';
(() => {
  const config = window.GENESIS_CONTENT;
  const byId = id => document.getElementById(id);
  const siteShell = byId('siteShell');
  const ageGate = byId('ageGate');
  const deniedScreen = byId('deniedScreen');
  const ageAccept = byId('ageAccept');
  const ageReject = byId('ageReject');
  const lightbox = byId('lightbox');
  const lightboxMedia = byId('lightboxMedia');
  const lightboxClose = byId('lightboxClose');
  const menuToggle = byId('menuToggle');
  const primaryNav = byId('primaryNav');
  const AGE_KEY = 'genesis-age-confirmed-session-v1';
  let lastFocusedElement = null;

  function readSession() {
    try { return sessionStorage.getItem(AGE_KEY) === 'yes'; } catch { return false; }
  }
  function saveSession() {
    try { sessionStorage.setItem(AGE_KEY, 'yes'); } catch { /* Modo privado: se pedirá de nuevo */ }
  }
  function unlock() {
    ageGate.hidden = true;
    deniedScreen.hidden = true;
    siteShell.inert = false;
    siteShell.removeAttribute('aria-hidden');
    document.body.classList.remove('is-locked');
    document.body.classList.add('is-unlocked');
    byId('heroTitle').setAttribute('tabindex', '-1');
    byId('heroTitle').focus({ preventScroll: true });
  }
  function deny() {
    ageGate.hidden = true;
    deniedScreen.hidden = false;
    document.body.classList.add('is-locked');
    byId('deniedTitle').setAttribute('tabindex', '-1');
    byId('deniedTitle').focus();
  }
  ageAccept.addEventListener('click', () => { saveSession(); unlock(); });
  ageReject.addEventListener('click', deny);
  if (readSession()) unlock(); else ageAccept.focus();

  function element(tag, className, textValue) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textValue !== undefined) node.textContent = textValue;
    return node;
  }
  function safeUrl(input) {
    if (!input || typeof input !== 'string') return '';
    try {
      const u = new URL(input);
      return u.protocol === 'https:' ? u.href : '';
    } catch { return ''; }
  }
  function externalLink(link, url) {
    const safe = safeUrl(url);
    if (!safe) return false;
    link.href = safe;
    link.target = '_blank';
    link.rel = 'noopener noreferrer external';
    link.referrerPolicy = 'no-referrer';
    return true;
  }
  function isLocalAsset(path, extensionPattern) {
    return typeof path === 'string' && /^assets\/[a-z0-9/_\-.]+$/i.test(path) && !path.includes('..') && extensionPattern.test(path);
  }

  // Los enlaces de la configuración no son secretos, sino públicos.
  const telegram = (config.socials || []).find(s => s.id === 'telegram' && safeUrl(s.url));
  document.querySelectorAll('.external-telegram').forEach(a => {
    if (telegram) externalLink(a, telegram.url);
    else { a.href = '#redes'; a.textContent = 'Mis redes ↗'; }
  });
  byId('heroDescription').textContent = (config.site && config.site.intro) || '';
  byId('copyrightYear').textContent = String(new Date().getFullYear());

  // Redes sociales (solo se muestran los enlaces correctamente configurados).
  const socialLinks = byId('socialLinks');
  for (const social of config.socials || []) {
    if (!safeUrl(social.url)) continue;
    const a = element('a', 'social-card' + (social.featured ? ' featured' : ''));
    externalLink(a, social.url);
    const symbol = element('span', 'social-icon', social.icon || '✦');
    symbol.setAttribute('aria-hidden', 'true');
    const copy = element('span', 'social-copy');
    copy.append(element('strong', '', social.name), element('small', '', social.subtitle || 'Enlace oficial'));
    const arrow = element('span', 'social-arrow', '↗');
    arrow.setAttribute('aria-hidden', 'true');
    a.append(symbol, copy, arrow);
    socialLinks.append(a);
  }
  if (!socialLinks.children.length) socialLinks.append(element('p', 'empty-note', 'Los enlaces oficiales se añadirán próximamente.'));

  // Galería: se publican solamente imágenes demostrativas o promociones autorizadas.
  const galleryGrid = byId('galleryGrid');
  const entries = (config.gallery || []).filter(item => item && (item.type === 'photo' || item.type === 'video') && isLocalAsset(item.src, item.type === 'photo' ? /\.(?:svg|png|jpg|jpeg|webp|avif)$/i : /\.(?:mp4|webm)$/i));
  function createGalleryCard(item) {
    const button = element('button', 'gallery-card');
    button.type = 'button';
    button.dataset.type = item.type;
    button.setAttribute('aria-label', `${item.type === 'video' ? 'Reproducir' : 'Ampliar'}: ${item.title}`);
    const image = element('img', 'gallery-image');
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = item.type === 'photo' ? item.src : (isLocalAsset(item.poster, /\.(?:svg|png|jpg|jpeg|webp|avif)$/i) ? item.poster : 'assets/images/video-demo-poster.svg');
    image.alt = item.alt || item.title;
    const badge = element('span', 'gallery-badge', item.label || (item.type === 'video' ? 'VIDEO' : 'FOTO'));
    const overlay = element('span', 'gallery-overlay');
    overlay.append(element('span', 'gallery-title', item.title), element('span', 'gallery-action', item.type === 'video' ? '▶ Ver video' : '↗ Ampliar'));
    button.append(image, badge, overlay);
    button.addEventListener('click', () => openLightbox(item));
    return button;
  }
  for (const entry of entries) galleryGrid.append(createGalleryCard(entry));
  if (!entries.length) galleryGrid.append(element('p', 'empty-note', 'Todavía no hay contenido en la galería.'));

  document.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      document.querySelectorAll('.filter').forEach(b => { const on = b === btn; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
      galleryGrid.querySelectorAll('.gallery-card').forEach(card => { card.hidden = filter !== 'all' && card.dataset.type !== filter; });
    });
  });

  function openLightbox(item) {
    lastFocusedElement = document.activeElement;
    lightboxMedia.replaceChildren();
    let media;
    if (item.type === 'video') {
      media = element('video', 'preview-video');
      media.controls = true;
      media.playsInline = true;
      media.preload = 'metadata';
      media.src = item.src;
      if (isLocalAsset(item.poster, /\.(?:svg|png|jpg|jpeg|webp|avif)$/i)) media.poster = item.poster;
    } else {
      media = element('img', 'preview-image');
      media.src = item.src;
      media.alt = item.alt || item.title;
    }
    lightboxMedia.append(media);
    byId('lightboxTitle').textContent = item.title;
    byId('lightboxCaption').textContent = 'Vista promocional de demostración. No incluye archivos originales.';
    lightbox.hidden = false;
    document.body.classList.add('modal-open');
    siteShell.inert = true;
    lightboxClose.focus();
  }
  function closeLightbox() {
    if (lightbox.hidden) return;
    const video = lightboxMedia.querySelector('video');
    if (video) video.pause();
    lightbox.hidden = true;
    lightboxMedia.replaceChildren();
    document.body.classList.remove('modal-open');
    siteShell.inert = false;
    if (lastFocusedElement && lastFocusedElement.isConnected) lastFocusedElement.focus();
  }
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', event => { if (event.target.dataset.close === 'true') closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!lightbox.hidden) {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'Tab') { event.preventDefault(); lightboxClose.focus(); }
      return;
    }
    if (event.key === 'Escape') closeMenu();
  });

  // Catálogo sin pagos ni carrito: solo redirecciones externas.
  const productGrid = byId('productGrid');
  for (const product of config.products || []) {
    const article = element('article', 'product-card');
    const imageWrap = element('div', 'product-picture');
    if (isLocalAsset(product.image, /\.(?:svg|png|jpg|jpeg|webp|avif)$/i)) {
      const image = element('img'); image.src = product.image; image.alt = 'Vista de ejemplo: ' + product.title; image.loading = 'lazy'; imageWrap.append(image);
    }
    imageWrap.append(element('span', 'product-tag', product.tag || 'CATÁLOGO'));
    const body = element('div', 'product-body');
    body.append(element('h3', '', product.title || 'Contenido'), element('p', '', product.description || ''));
    if (product.price) body.append(element('span', 'product-price', product.price));
    const cta = element(safeUrl(product.url) ? 'a' : 'span', safeUrl(product.url) ? 'product-cta' : 'product-cta disabled', product.action || 'Conocer más');
    if (cta.tagName === 'A') externalLink(cta, product.url);
    if (cta.tagName === 'A') cta.append(element('span', '', '↗'));
    body.append(cta); article.append(imageWrap, body); productGrid.append(article);
  }
  if (!productGrid.children.length) productGrid.append(element('p', 'empty-note', 'El catálogo se añadirá próximamente.'));

  function closeMenu() { primaryNav.classList.remove('is-open'); menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Abrir menú'); }
  menuToggle.addEventListener('click', () => {
    const isOpen = primaryNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
  });
  primaryNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
})();
