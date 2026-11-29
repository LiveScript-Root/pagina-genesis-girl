# GenesiGirl V17 — enlaces configurados

Web estática local con acceso 18+ básico, video de portada pendiente, redes sociales destacadas, galería compartida, cinta en movimiento y Free Fire al final.

## Carpetas que editarás

- **GALERIA/**: fotos y videos ilimitados de la galería (hay 3 fotos y 1 video de la versión anterior). Se actualiza `config/gallery-data.js` con `ACTUALIZAR_GALERIA.ps1` o cuando devuelvas el ZIP.
- **VIDEO PERFIL/**: video vertical que sustituye la foto de perfil. Se conecta al ejecutar el mismo script o al devolver el ZIP.

## Arranque

Abrir `index.html` en Chrome/Edge. La pantalla 18+ no sustituye verificación legal de edad.

## Configuración

- `config/content.js`: texto y enlaces sociales; dejar `url: ''` si aún no existe.
- `config/gallery-data.js`: lista de fotos y videos generada automáticamente.

## Publicación

Todavía **NO** subir esta versión a GitHub. Antes de publicar en un repositorio público, revisar cuidadosamente todo el contenido de GALERIA y VIDEO PERFIL. Los visitantes podrán acceder a los archivos multimedia incluidos en una web pública. Las opciones visibles para descargar están desactivadas, no existe protección absoluta contra capturas o extracción de archivos. Si alguna foto o video es privado, mantenerlo fuera del despliegue.


## Portadas de video 4K (V7)
Las seis portadas .webp miden 2160 x 3840 píxeles. Son fotogramas reales de videos originales 720 x 1280 mejorados y ampliados; el escalado no recupera detalles que la fuente no tenía. Las miniaturas están en assets/images/video-posters/ y enlazadas desde config/gallery-data.js.

### WhatsApp personal

El enlace `https://wa.me/qr/REDJXRLDGAYMJ1?s=r` se utiliza **solamente** para el contacto personal y para el botón de enviar captura de diamantes. No es un grupo ni canal. El visitante deberá adjuntar la captura manualmente.

## Enlaces configurados (V17)
`config/content.js` administra los enlaces. Para un destino directo utiliza `url`; para varias opciones utiliza `links`. Los respaldos y los ocho accesos de Unlockt.me se despliegan en el apartado de redes, sin numeración ni títulos de contenidos inventados. WhatsApp sigue siendo un enlace personal.
