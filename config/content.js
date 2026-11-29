/* CONFIGURACIÓN PÚBLICA. Solo pegar enlaces oficiales HTTPS cuando se aprueben.
   Dejar url: '' para mostrar el botón como "Próximamente" sin redirección.
   No guardar claves, IP privadas, números de documento ni fotografías originales. */
window.GENESIS_CONTENT = Object.freeze({
  site: {intro: 'Un poquito de misterio, un poquito de mí. Pasa, ponte cómodo y descubre mis rinconcitos favoritos.'},
  socials: [
    { id: 'telegram-oficial', name: 'Canal oficial', subtitle: 'Telegram · Canal principal', url: '', platform: 'telegram', icon: 'telegram', featured: true },
    { id: 'telegram-respaldos', name: 'Canales de respaldo', subtitle: 'Telegram · Canales alternativos', url: '', platform: 'telegram', icon: 'telegram' },
    { id: 'telegram-stars', name: 'Canal VIP por Stars', subtitle: 'Telegram · Acceso VIP', url: '', platform: 'stars', icon: 'telegram' },
    { id: 'whatsapp-grupo', name: 'Grupo de WhatsApp', subtitle: 'Únete al grupo', url: '', platform: 'whatsapp', icon: 'whatsapp' },
    { id: 'whatsapp-contacto', name: 'WhatsApp', subtitle: 'Contacto directo', url: '', platform: 'whatsapp', icon: 'whatsapp' },
    { id: 'tiktok', name: 'TikTok', subtitle: 'Sígueme en TikTok', url: '', platform: 'tiktok', icon: 'tiktok' }
  ],
  gallery: [
    { type: 'photo', title: 'Luces de neón', src: 'assets/images/luz-neon.webp', alt: 'Fotografía de la galería Luces de neón', label: 'FOTO' },
    { type: 'photo', title: 'Un toque de misterio', src: 'assets/images/misterio.webp', alt: 'Fotografía de la galería Misterio', label: 'FOTO' },
    { type: 'photo', title: 'Mi vibra', src: 'assets/images/mi-vibra.webp', alt: 'Fotografía de la galería Mi vibra', label: 'FOTO' },
    { type: 'video', title: 'Un adelanto', src: 'assets/videos/adelanto.mp4', poster: 'assets/images/adelanto-portada.webp', alt: 'Vista previa del video Un adelanto', label: 'VIDEO' }
  ]
});
