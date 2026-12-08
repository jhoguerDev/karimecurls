# KarimeCurls — Sitio web

Página web de una sola página para **KarimeCurls · Karime Curly hair Specialist**, especialista en cabello rizado, ondulado y afro en Northlake, IL y el área de Chicago.

Está hecha con HTML5 semántico, CSS3 y JavaScript vanilla. No necesita build, frameworks ni dependencias. Lo único externo son las fuentes de Google Fonts y el mapa embebido de Google Maps.

## Estructura

```
KarimeCurls/
├── index.html        Página completa (header, hero, servicios, sobre, galería,
│                     testimonios, reservas, contacto, footer, WhatsApp flotante, lightbox)
├── styles.css        Estilos mobile-first: tokens → base → componentes → secciones → media queries
├── script.js         Menú, acordeón, lightbox, carrusel, validación, WhatsApp, animaciones
├── README.md
└── assets/
    ├── favicon.svg   ✅ incluido
    ├── hero.jpg      ⬜ por añadir
    ├── karime.jpg    ⬜ por añadir
    ├── og-image.jpg  ⬜ por añadir
    └── gallery/
        └── galeria-1.jpg … galeria-6.jpg   ⬜ por añadir
```

## Fotos que debes añadir

Mientras falten, la web muestra recuadros verde salvia con el nombre del archivo. El hero usa un degradado oscuro. Para sustituirlas, coloca tus fotos **con estos nombres exactos**:

| Archivo | Dónde aparece | Tamaño recomendado | Consejo |
|---|---|---|---|
| `assets/hero.jpg` | Fondo del hero | 1920×1080 px, < 400 KB | Rizos en movimiento o Karime trabajando. Deja espacio libre a la izquierda para el texto. |
| `assets/karime.jpg` | Sección "Sobre Karime" | 800×1000 px (4:5) | Retrato vertical, con luz natural. |
| `assets/gallery/galeria-1.jpg` … `galeria-6.jpg` | Galería y lightbox | 1200×1500 px (4:5) | Collage antes/después (dos fotos lado a lado en una sola imagen). |
| `assets/og-image.jpg` | Vista previa al compartir el enlace | 1200×630 px | Logo y una foto de rizos. |

Si cambias el texto de las fotos de la galería, actualiza también su `alt` y su `data-caption` en `index.html`.

Para optimizarlas, pásalas por [Squoosh](https://squoosh.app) (o una herramienta similar) y expórtalas en JPG o WebP con calidad entre 75 y 80.

## Contenido que debes revisar (marcado con `TODO` / `EJEMPLOS`)

- **Horario** (sección Contacto): ahora dice "Martes a sábado 9:00 a. m. – 6:00 p. m.". Es un texto de ejemplo.
- **Testimonios**: son reseñas de ejemplo. Sustitúyelas por reseñas reales.
- **Historia de "Sobre Karime"**: es un texto base. Personalízalo con tus palabras.
- **Dominio** (`canonical` y `og:url` en el `<head>`): pon la URL definitiva.
- **Dirección**: la web solo dice "Northlake, IL" y aclara que la dirección exacta se comparte al confirmar la cita. Si quieres mostrarla, cambia el texto y la `q=` del iframe del mapa.

## Ejecutarlo en local

Basta con abrir `index.html` en el navegador (doble clic). Para que todo funcione igual que en producción, es mejor usar un servidor local:

```bash
# Opción 1: Python
python -m http.server 8000
# → http://localhost:8000

# Opción 2: Node
npx serve .

# Opción 3: VS Code → extensión "Live Server" → clic derecho en index.html → "Open with Live Server"
```

## Desplegar

Es un sitio estático, así que cualquiera de estas opciones es gratuita y sirve.

**Netlify (la más sencilla)**
1. Entra en [app.netlify.com/drop](https://app.netlify.com/drop) y arrastra la carpeta `KarimeCurls`.
2. En *Domain settings* conecta tu dominio (p. ej. `karimecurls.com`). El HTTPS se activa automáticamente.

**Vercel**
1. Sube el proyecto a GitHub.
2. En [vercel.com/new](https://vercel.com/new) importa el repositorio. Framework: *Other*. No hace falta configurar nada más.

**GitHub Pages**
1. Sube el proyecto a un repositorio público.
2. Ve a *Settings → Pages → Source: Deploy from a branch → main / root*.
3. Quedará en `https://<usuario>.github.io/<repo>/`. Puedes añadir un dominio propio en la misma pantalla.

Después de publicar:
- Comprueba la vista previa social con el [Sharing Debugger de Facebook](https://developers.facebook.com/tools/debug/).
- Da de alta la web en [Google Search Console](https://search.google.com/search-console) y crea (o vincula) el **Perfil de Empresa de Google** para aparecer en Maps.

## Cómo funciona

- **Paleta**: los cuatro colores de marca están en `:root` (`styles.css`). Se añadió `--color-rose-text: #9A4A50` solo para texto y enlaces sobre crema, porque el rosa original no tiene contraste suficiente como texto (1.9:1). Los botones rosa llevan texto oscuro (7.2:1).
- **Reservas**: el formulario valida los datos, abre WhatsApp (`wa.me/14642557087`) con un mensaje listo y no guarda nada.
- **Botón flotante de WhatsApp**: si hay un servicio elegido en el formulario (o se pulsó "Reservar este servicio"), el mensaje lo menciona.
- **Accesibilidad**: tiene enlace "saltar al contenido", foco visible, `aria-expanded` en el menú y en los acordeones, `<dialog>` nativo para el lightbox (Escape y flechas), errores anunciados con `aria-live` y animaciones desactivadas si el sistema pide menos movimiento.
- **Sin JavaScript**: todo el contenido sigue siendo visible (los acordeones aparecen abiertos y la galería abre las imágenes directamente).
