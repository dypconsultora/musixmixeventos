# Musicmix Eventos — sitio rehecho

Reconstrucción completa de **musicmixeventos.com.ar** (salón de eventos, Eduardo Arana 750,
Monte Grande, Buenos Aires) como sitio estático multipágina, sin WordPress ni dependencias
de build.

## Deploy

La web vive en **musicmixeventos.com.ar** (hosting compartido de Hostinger, usuario
`u761525878`). El `public_html` es un clon de este repo, así que publicar es traer el commit:

```bash
git fetch origin main && git reset --hard origin/main
```

Después hay que **purgar la caché** del hosting (hPanel → Rendimiento → Vaciar caché, o la
API). Sin eso el CDN sigue sirviendo lo viejo un rato.

El remoto del servidor apunta a HTTPS, no a SSH: la clave de host de GitHub no estaba
registrada y el `git fetch` por SSH fallaba. Como el repo es público, HTTPS alcanza.

### Versionado de CSS y JS

El hosting manda `cache-control: max-age=604800` (7 días) **sin revalidar**. Las imágenes no
sufren esto porque cada una tiene su propio nombre, pero `style.css` y `main.js` mantienen la
URL: quien ya visitó el sitio se quedaba con la versión vieja hasta una semana, aunque el
servidor tuviera la nueva.

Por eso las dos URLs llevan `?v=<hash del contenido>`. Si tocás el CSS o el JS, antes de
commitear:

```bash
python3 version-assets.py
```

Reescribe los links de las 5 páginas con el hash nuevo. Si te lo olvidás, el cambio no le
llega a quien ya entró al sitio.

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
assets/img/       Imágenes servidas (WebP, ~4 MB en total)
assets/video/     Recorrido del salón (video original del sitio)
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

**Imágenes:** las 23 fotos del sitio son **fotos reales que mandó Pablo** (diciembre 2026),
convertidas a WebP. Ya no queda ninguna imagen generada ni de archivo.

- Nombradas por contenido (`hero-pista`, `barra`, `cabecera-15`, `pergola-verde`…) para que
  se entienda qué hay en cada una sin abrirlas.
- Los originales quedan en `fotos musicmix/`, fuera del repo (los trae el `.gitignore`).
- `assets/img/brand/logo-music.png` → logo original de la marca.

De las 31 que llegaron se descartaron 8:

| Foto | Motivo |
|---|---|
| 1 captura de pantalla | Se veía la barra de navegación de Android |
| 4 con marca de agua | Llevaban el logo **BATY PROD** del fotógrafo |
| Living | Colchoneta naranja en primer plano y equipos a la vista |
| Frente con cartel | 43% de negro puro, el edificio no se leía |
| Pista magenta | La humareda la dejaba lavada y sin contraste |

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
- **Derechos de imagen:** la galería muestra invitados y quinceañeras identificables. Las
  mandó Pablo para el sitio, pero conviene que confirme que tiene permiso para publicarlas,
  sobre todo tratándose de menores.
- Los 2 videos que mandó quedaron sin usar: ver "Videos" más abajo.

## Videos

Pablo mandó dos clips que **no se usaron**, y la razón es de calidad, no de olvido:

| Clip | Qué es | Por qué quedó afuera |
|---|---|---|
| 854×480, 4 s | Foto grupal de los invitados saludando | Cuatro segundos no alcanzan para un reproductor, y a 480p estirado se ve blando |
| 480×854, 16 s | Recorrido del salón montado | Vertical y a 480p; el salón ya se recorre mejor en el video de 1280×720 y 62 s que ya está en `salon.html` |

Las 30 fotos nuevas muestran el salón con mucho más detalle del que aportan esos clips.
Sirven mejor para Instagram o estados que para la web. Si más adelante hay un recorrido
filmado en horizontal y en alta, ese sí reemplaza al actual.
