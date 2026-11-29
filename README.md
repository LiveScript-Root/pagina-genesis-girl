# GenesiGirl · Primera versión de prueba (V1)

Página estática de presentación 18+ con galería, video de demostración, catálogo promocional y enlaces a redes. Diseño negro + morado neón + rojo + naranja.

## Poner la carpeta en el Escritorio (Windows)

1. Descargar `GenesiGirl_Proyecto_V1.zip`.
2. Clic derecho > **Extraer todo**.
3. Mover la carpeta resultante `pagina-genesis-girl` al **Escritorio de Windows** (el Escritorio puede estar sincronizado con OneDrive).
4. Abrir `Escritorio\pagina-genesis-girl\index.html` con Microsoft Edge o Chrome.
5. Hacer clic en `Sí, tengo 18 años o más` y probar galería, filtros, video, tienda y enlaces.

**Importante:** no hace falta instalar Node.js, Python ni plugins para esta prueba.

## Estructura

```text
pagina-genesis-girl/
├── index.html                    Pantalla 18+ y secciones
├── css/styles.css                Tema visual adaptable
├── js/main.js                    Interacciones y galería
├── config/content.js             CONTENIDO PÚBLICO EDITABLE
├── assets/
│   ├── images/                   Imágenes de DEMOSTRACIÓN
│   ├── videos/video-demo.mp4     Video de DEMOSTRACIÓN
│   └── icons/favicon.svg        Icono propio
├── _headers                      Reglas a aplicar en alojamiento compatible
├── robots.txt                    Solicitud de no indexación
└── README.md                     Estas instrucciones
```

## Cambiar enlaces, textos, galería y catálogo

Editar `config/content.js` con VS Code o un editor de texto. Los enlaces sociales tienen un campo `url`:

- URL HTTPS correcta → aparece un botón funcional.
- URL vacía → el botón se oculta.
- En esta primera versión está configurado el Telegram público `https://t.me/GenesiGirlHN`. Los demás quedan vacíos, para evitar publicar datos incorrectos.

En la galería, `type` acepta `photo` o `video`; `src` debe apuntar a un archivo público dentro de `assets/`; para videos también se puede especificar `poster`. Los formatos de video recomendados son MP4 (H.264) o WebM.

**Nunca guardar ni vincular archivos originales privados en la carpeta pública**. Si agregas un archivo a `assets`, los visitantes podrán pedir su URL cuando la web esté publicada. Los marcadores de agua en las fotos de ejemplo no son un mecanismo de prevención absoluta de copia. Los visitantes pueden hacer capturas.

## Seguridad incluida y límites

- Ventana de confirmación 18+ que recuerda la sesión mediante `sessionStorage`. **No constituye verificación legal de edad ni protege los archivos a nivel servidor.**
- Sin registro, formularios, contraseñas, cookies analíticas, procesador de pagos ni chat.
- Enlaces externos HTTPS con `noopener`, `noreferrer` y política que evita pasar URL de referencia.
- Sin librerías de terceros ni fuentes remotas.
- `textContent` para insertar contenido del archivo de configuración sin interpretar HTML.
- `_headers` preparado para hosts compatibles (CSP, anti-iframe, no-sniff, referrer, etc.). **Estas cabeceras no se activan por abrir la web desde el Escritorio**, y deben verificarse después del despliegue.
- `robots.txt` y noindex solicitan no aparecer en buscadores; **NO vuelven privados los archivos**.

**No existe forma de mostrar una foto o un video en el navegador e impedir al 100% que el visitante lo guarde o capture.** Tampoco es posible ocultar el HTML/CSS/JS que el navegador recibe. La IP del alojamiento y la información técnica de la conexión son visibles según la infraestructura de despliegue. El objetivo es no exponer tu IP residencial ni secretos, y mantener originales privados fuera del sitio.

### Antes de subir la página a Internet

1. Sustituir las imágenes y videos de demo por **versiones promocionales, autorizadas, reducidas y con marca de agua**, sin información EXIF sensible (especialmente GPS).
2. **No subir ningún original** ni archivos privados al alojamiento público.
3. Elegir hosting con HTTPS, dominio y protección de IP del origen, y activar las cabeceras de seguridad.
4. Verificar que el hosting aplique `_headers`, porque no todos lo hacen.
5. Si la jurisdicción exige verificación real de edad, implementar un proveedor verificado y bloqueo **del lado del servidor** antes de publicar contenido restringido. La pregunta “¿tienes 18?” no basta.
6. Confirmar derechos, permisos y edad de todas las personas retratadas, y requisitos aplicables al contenido, las ventas y el alojamiento.
7. Revisar políticas de los servicios externos usados para compra y promoción de contenido adulto.
8. Probar con el navegador las rutas públicas y escanear los metadatos de las imágenes antes de subirlas.

## Estado de esta entrega

Es una primera versión para validar **diseño y navegación**; no es una plataforma final certificada en seguridad ni un sistema de almacenamiento privado. No se ha publicado en Internet ni se han modificado discos del usuario.
