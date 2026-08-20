# Musicmix Eventos — sitio rehecho

Reconstrucción completa de **musicmixeventos.com.ar** (salón de eventos, Eduardo Arana 750,
Monte Grande, Buenos Aires) como sitio estático multipágina, sin WordPress ni dependencias
de build.

## Cómo verlo

```bash
python3 serve.py
```

Después abrí `http://127.0.0.1:4173`. También se puede abrir `index.html` directo con doble
clic; lo único que necesita servidor es el mapa embebido de Google.

## Estructura

```
index.html        Home
servicios.html    Tipos de evento + los 10 servicios
nosotros.html     Quiénes somos, contadores y valores
salon.html        El salón, video, galería con lightbox
contacto.html     Datos, mapa y formulario → WhatsApp
css/style.css     Sistema de diseño completo (tokens, componentes, responsive)
js/main.js        GSAP: telón, hero, parallax, reveals, contadores, menú, lightbox, form
assets/img/       Imágenes servidas (WebP, ~1,6 MB en total)
assets/video/     Recorrido del salón (video original del sitio)
assets/_source/   Originales sin optimizar (PNG/JPG) por si hace falta reeditar
```

## De dónde sale cada cosa

**Textos:** extraídos íntegros del sitio original (las 5 páginas). Se corrigieron erratas
y se pasó todo a voseo consistente; no se inventó ningún dato.

**Datos duros** (los mismos del sitio original):

| Dato | Valor |
|---|---|
| Dirección | Eduardo Arana 750, B1842 Monte Grande, Buenos Aires |
| Teléfonos | +54 11 6801-1217 · +54 11 4972-5007 |
| WhatsApp | 54 9 11 6801-1217 |
| Redes | facebook.com/musicmixeventos · instagram.com/musicmixeventos |
| Contadores | 2.300 eventos · 130 proveedores · 90 staff · 30.000 personas · 1 salón · 25 espacios |

**Imágenes:**

- `assets/img/real-salon-monte-grande*.webp` → **fotos reales** del salón, descargadas del
  sitio original y convertidas a WebP. Son las que se usan en la galería de `salon.html`.
- El resto (`hero-salon`, `terraza`, `ev-*`, `serv-*`, `cta-band`) → **generadas con
  Higgsfield** (modelo `soul_location`), dirigidas para que coincidan con el look real del
  salón: cortinados blancos, esferas espejadas, luz magenta/violeta, mesas con moños.
- `assets/img/brand/logo-music.png` → logo original de la marca.

## Decisiones de diseño

- **Estilo:** salón de eventos premium nocturno. Base casi negra (`#0B0A0C`), acento
  champagne (`#D8B25E`) y la tríada del isotipo (rojo → dorado → verde) como gradiente de
  marca en reglas, subrayados de menú y hovers.
- **Tipografía:** Cormorant Garamond (títulos, elegante) + Montserrat (texto e interfaz).
- **Navegación:** los cinco botones quedaron separados en páginas propias, con menú fijo en
  desktop y menú a pantalla completa en mobile.

## Selector noche / día

Selector de dos posiciones con perilla deslizante: se ve de entrada en qué modo está
y cuál es la otra opción. En la barra va compacto (solo iconos) y dentro del menú va
ancho y con etiquetas. Son `input[type=radio]` reales dentro de un `role="radiogroup"`,
así que las flechas del teclado funcionan sin código extra, y los dos selectores se
mantienen sincronizados entre sí.

- Arranca siguiendo `prefers-color-scheme` del sistema; si la persona elige, se guarda en
  `localStorage` (`mm-theme`) y esa elección manda de ahí en más.
- Un script inline en el `<head>` aplica el tema **antes del primer pintado**, así no hay
  flash blanco al cargar.
- El modo día usa marfil `#F7F4EF` con oro profundo `#8A6725`: el dorado claro del modo
  noche no llega a 4,5:1 sobre fondo claro. Todos los pares de color están verificados
  contra WCAG AA.
- Hero, cabeceras de página, banda CTA, footer y menú **mantienen la paleta oscura en los
  dos modos**: van sobre fotos y el texto claro es lo único legible ahí. El footer oscuro
  sobre página clara es una decisión de diseño, no un descuido.
- En modo día la barra superior nunca es transparente: sobre la foto oscura del hero el
  texto del tema claro no se leería.

## Animaciones (GSAP 3.13 + ScrollTrigger)

| Dónde | Qué hace |
|---|---|
| Carga | Preloader con el logo (solo la primera visita de la sesión) |
| Entre páginas | Telón de 5 paneles que sube al salir y baja al entrar |
| Hero | Títulos que suben línea por línea + zoom lento de la foto al scrollear |
| Secciones | Reveals con stagger, reglas de marca que se dibujan |
| Imágenes | Parallax suave (`data-parallax`) |
| Números | Contadores que suben al entrar en pantalla |
| Marquesina | Loop infinito con `modifiers` |
| Menú mobile | Ítems que entran escalonados, con foco atrapado y Escape |

Todo respeta `prefers-reduced-motion`, y **si GSAP no carga el contenido queda visible**:
los estados iniciales se aplican solo desde JS, nunca desde CSS.

## Formulario de contacto

No hay backend: el formulario valida en el navegador y arma un mensaje de WhatsApp con los
datos ya escritos, para que la persona lo revise antes de mandarlo. Si más adelante querés
recibirlo por mail, hay que sumar un endpoint (Formspree, Netlify Forms o un PHP propio).

## Pendientes / a revisar con el cliente

- El video del recorrido arranca **silenciado** y sin autoplay (el original tenía audio
  automático, que es molesto y penaliza en Google).
- Faltan datos que el sitio original tampoco tenía: capacidad exacta del salón, horarios y
  precios. Los textos están escritos para que se puedan sumar sin rehacer nada.
- El dominio original no tiene certificado SSL (`https://` da error). Conviene resolverlo
  antes de publicar.
