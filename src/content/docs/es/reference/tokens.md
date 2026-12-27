---
title: Tokens de diseño
description: "Sobre una base visual de papel y tinta, cada color, radio, curva de aceleración y altura de control se expone como variable CSS bajo el prefijo --folio-. Sobrescribe variables en lugar de selectores."
pubDatetime: 2026-12-27T00:00:00Z
tags: [referencia, tokens]
printable: true
---

## Color

| Variable | Función | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | Fondo de página | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | Fondo de tarjetas, paneles y bloques de código | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | Texto principal | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | Texto secundario | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | Bordes y separadores | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | Enlaces, elemento actual, énfasis | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | Texto sobre el color de acento | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

Las cuatro combinaciones de acento cambian mediante `html[data-theme]` y se asignan a `--sl-color-*`; las tres combinaciones claras comparten `html[data-mode="light"]` para mantener claras las barras de desplazamiento, las superficies de navegación y los fondos del código en línea. El modo oscuro define además 8 tokens translúcidos de resaltado (`--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}`) y una selección `::selection` de alto contraste (acompañada de tintes pastel en el modo claro).

## Radio, aceleración y tamaño

| Variable | Valor predeterminado | Función |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | Código en línea, kbd |
| `--folio-radius-sm` | `6px` | Botones, campos, elementos de menú |
| `--folio-radius-md` | `8px` | Tarjetas, paneles desplegables, tablas |
| `--folio-radius-lg` | `12px` | Tarjetas grandes, bloques de respuesta |
| `--folio-radius-xl` | `16px` | Paneles emergentes y marcos grandes |
| `--folio-radius-full` | `9999px` | Insignias de píldora y botones circulares de envío |
| `--folio-radius-control` | `8px` | Radio común de los controles de cabecera (ReaderPrefs, ThemeSelect, LanguageSelect, Search, Drawer) |
| `--folio-radius-menu` | `8px` | Radio de la superficie de los menús desplegables |
| `--folio-radius-menu-item` | `6px` | Radio de los elementos anidados, combinado con menús de 8px |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Transiciones de apertura y del indicador deslizante |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Transiciones simétricas de conmutación |
| `--folio-ctrl-h` | `2.25rem` (`1.875rem` en móvil) | Altura común de los controles de cabecera |
| `--folio-doc-font-size` | `12pt` | Paso de tamaño del texto principal |
| `--folio-doc-line-height` | `2.05` | Interlineado predeterminado del texto principal |
| `--folio-doc-block-gap` | `1.3em` | Paso de separación entre párrafos (índice de preajuste `5`) |

## Sombras, bordes de píldora y hover de enlaces de texto

Las píldoras y las tarjetas comparten un conjunto de tokens de sombra de papel y tinta definido en `:root` (oscuro por defecto) y `:root[data-mode="light"]`:

| Variable | Oscuro predeterminado (`:root`) | Combinaciones claras (`:root[data-mode="light"]`) | Función |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)` (derivado de la escala de grises clara) | Color de borde de píldoras y tarjetas de categoría (teselas `CategoryCard`, cápsulas de etiquetas) |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | Sombra ligera de píldoras y botones: botones independientes (`.folio-q-btn`), `ButtonGroup` (`.folio-btn-group`) y cápsulas de categoría |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)` (hereda la sobreescritura clara) | Alias de elevación para superficies de tarjeta, compartido por contenedores de tarjetas y bloques plegables |

`--folio-card-shadow` se aplica a:

- Tarjetas y contenedores del kit: `.folio-card` (`Card`, `LayerCard`, etc.), tarjetas de enlace (`a.folio-github-card`, `a.folio-bili-card` y `.sl-link-card` de `LinkCard`), elementos de acordeón `.kit-accordion-item`, superficies de tarjeta y teselas `CategoryCard` / `CategorySubTree`.
- Avisos y respuestas plegables: `.folio-callout` en `styles/callout.css` (junto con los avisos `aside` de Starlight) y bloques de respuesta en `styles/answers.css`.
- Listas de contenido y tarjetas de navegación: tarjetas de fila en `PostRows.astro`, paginación anterior/siguiente `.pagination-links` (`styles/chrome.css`), panel de artículos relacionados `.folio-related__card` (`RelatedPosts.astro`) y tarjeta de la cuadrícula de categorías 404 `.folio-404-cats__grid-card`.
- Dentro de `ButtonGroup`, la sombra propia de cada botón hijo se elimina explícitamente (`box-shadow: none !important`) para que solo el marco exterior del grupo proyecte `--folio-pill-shadow`.
- **La impresión elimina todas las sombras**: bajo `@media print`, `.folio-card`, `.folio-callout`, `.kit-accordion-item`, las tarjetas de enlace, los bloques de respuesta, `.folio-q-btn` y `.folio-btn-group`, `.pagination-links`, `.folio-related__card`, `.folio-404-cats__grid-card` y los envoltorios de tabla `.folio-table-box` fuerzan `box-shadow: none !important`.

Convención de hover para enlaces de texto plano (`styles/chrome.css`): los enlaces de navegación textual y del índice reciben en `:hover` la tinta de acento `color: var(--sl-color-text-accent)` y un subrayado discontinuo `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px` sobre un fondo `transparent`.

- Selectores cubiertos: `.folio-site-nav a`, `.sidebar-content a`, `.folio-toc-item` y `.folio-htoc-list a` inactivos, `a.folio-footer-link` y `a.folio-footer-brand`.
- Los enlaces en formato tarjeta (artículos relacionados `.folio-related__link`, categorías 404 `.folio-404-cats__link`) aplican ese mismo subrayado discontinuo (desplazamiento de 4px) solo al texto interno `.folio-related__name` / `.folio-404-cats__name`, nunca al marco exterior de la tarjeta.
- **Exclusiones**: enlaces de la página actual (`[aria-current="page"]` o `.current`), elementos activos del índice (`[data-folio-active="true"]` / `[aria-current="true"]`), botones y botones de icono, píldoras/insignias y enlaces de icono en línea nunca reciben este tratamiento de hover. Personaliza sobrescribiendo tokens de color como `--folio-accent`, sin romper el estilo discontinuo compartido ni el desplazamiento de 4px.

## Ilustraciones

| Variable | Valor predeterminado | Función |
| --- | --- | --- |
| `--art-field` | Familia de acento de la tarjeta | Campo de color a sangre, oscurecido entre 8 y 12 puntos de luminosidad en el modo oscuro |
| `--art-carrier` | `#faf9f5` | Forma portadora marfil (del 55 al 80 % del área del lienzo) |
| `--art-ink` | `#141413` | Trazos y puntos sólidos casi negros |

Las ilustraciones siguen una convención geométrica de tres capas: un fondo a sangre `--art-field`, una forma marfil `--art-carrier` y un trazado casi negro `--art-ink` construido únicamente con las primitivas `path`, `rect` y `circle` en tres grosores de trazo, con todos los rellenos y trazos vinculados a `var(--art-*)` para que el modo oscuro se adapte automáticamente.

## Tipografías

| Variable | Función |
| --- | --- |
| `--folio-font-cjk` | Pila de fuentes chinas activa |
| `--folio-font-latin` | Pila de fuentes occidentales activa (aislamiento estricto por `unicode-range` latino, sin palabra clave de familia genérica) |
| `--folio-font-mono` | Pila monoespaciada, fija para código y kbd |
| `--sl-font` | Resultado combinado: `var(--folio-font-latin), var(--folio-font-cjk), generic fallback` (respaldo genérico) |
| `--folio-print-font-body` | Rol tipográfico del cuerpo en el entorno de impresión (derivado de las preferencias activas) |
| `--folio-print-font-heading` | Rol tipográfico de los títulos en el entorno de impresión |
| `--folio-print-font-ui` | Rol tipográfico de la barra de herramientas, los controles y los metadatos en el entorno de impresión |
| `--folio-print-font-mono` | Rol monoespaciado de los bloques de código y `<kbd>` en el entorno de impresión |

## Atributos de estado

| Atributo | Valores | Efecto |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | Selecciona la paleta |
| `html[data-mode]` | `light` / `dark` | Semántica derivada; los componentes no deben fijarla por código |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | Disposición de columnas |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | Visibilidad del título y la cabecera de portada |
| `html[data-folio-width]` | `wide` / `full` | Ancho del contenido |
| `html[data-folio-columns]` | `left right` / `left` / `right` / vacío | Columnas laterales visibles en ese momento |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / vacío | Columnas ocultas que reservan espacio en la cuadrícula |
| `html[data-folio-drawer]` | `yes` | Activa el cajón popover nativo de escritorio cuando la barra lateral está oculta |
| `html[data-folio-mobile-nav]` | `open` | Estado abierto del cajón móvil (`<50rem`), que evita las particularidades del Popover de iOS Safari |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | Modo de visualización de tablas del texto en tres estados (por defecto `wrap`) |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | Fuente china, 12 opciones (por defecto `hei`) |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | Fuente occidental, 8 opciones (por defecto `mono`) |
| `html.answers-hidden` | clase booleana | Oculta el cuerpo de las respuestas |
| `html.folio-sidebar-collapsed` | clase booleana | Estado plegado de la barra lateral en escritorio |

## Claves de almacenamiento

| Clave | Valores | Función |
| --- | --- | --- |
| `folio-theme` | iguales a `data-theme`, más `system` | Elección de tema |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | Disposición de columnas |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | Visibilidad del área de cabecera |
| `folio-reader-width` | `default` / `wide` / `full` | Ancho del contenido |
| `folio-reader-font` | `0`–`9` | Índice del preajuste de tamaño de fuente |
| `folio-reader-gap` | `0`–`9` | Índice del preajuste de separación entre párrafos (por defecto `5` = `1.3em`) |
| `folio-table-mode` | `wrap` / `full` / `scroll` | Modo de visualización de tablas (ajustar y envolver / estirar / desplazamiento horizontal) |
| `folio-font-cjk` | identificador de fuente | Elección de fuente china |
| `folio-font-latin` | identificador de fuente | Elección de fuente occidental |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | Estado predeterminado de las respuestas |
| `folio-print-auto-mcq` | `0` / `1` | Agrupación automática de preguntas objetivas en tabla |
| `folio-print-table-pairs` | `1`–`5` | Pares de columnas de tablas en disposición paralela |
| `folio-print-img-size` | `compact` / `auto` / `full` | Preferencia de tamaño de imagen para impresión en tres niveles |
| `folio-sidebar-collapsed` | `0` / `1` | Preferencia de barra lateral plegada |
| `folio-toc-folded` | `0` / `1` | Preferencia de índice de la columna derecha plegado |
| `folio-search-back` | URL (`sessionStorage`) | La búsqueda de cabecera vuelve al último resultado |
| `folio-lang` | código de locale (p. ej. `en` / `zh`) | Preferencia de idioma (se escribe solo al elegirlo explícitamente) |
| `umami.disabled` | `"1"` | Desactiva los dos scripts de seguimiento Umami del pie y las solicitudes a la API de uso compartido |

Los nombres de claves son un contrato público desde su publicación; renombrarlos exige una nota de migración.
