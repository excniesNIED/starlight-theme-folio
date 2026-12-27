---
title: Registro de cambios
description: "Historial de desarrollo sin publicar, cambios incompatibles, notas de migración y documentación relacionada de starlight-theme-folio."
pubDatetime: 2026-12-01T00:00:00Z
tags: [cambios, versiones]
---

Todos los cambios notables de `starlight-theme-folio` se agrupan en `[Sin publicar]` mientras el paquete siga en prelanzamiento (`0.1.0` aún no se ha publicado en npm).

## [Sin publicar]

### Añadido

- **Paquete independiente y sistema de temas papel y tinta**:
  - Extracción de `starlight-theme-folio` con exportaciones de subrutas `.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, `./locale`, `./i18n` y `./build`.
  - Cuatro esquemas papel y tinta de bajo deslumbramiento (`gray`, `green`, `cream`, `dark` calibrado a `#161512` con `theme-color: #1d1c18`), sincronización `system`, barridos diagonales de View Transition y una anulación vacía de `ThemeProvider` para que el script de dos modos de Starlight nunca sobrescriba los temas de cuatro esquemas.
  - Construcción de `ReaderPrefs` (diseño de columnas, recuperación del ancho del contenido, visibilidad de la cabecera, visualización de tablas en 3 estados, fuentes CJK y latinas independientes, tema de resaltado de código, tamaño de fuente, interlineado de prosa `2.05` y separación de bloque predeterminada `1.3em`) y anulaciones de la carcasa (`Head`, `Header`, `Sidebar` plegable, `PageFrame`, `MobileMenuToggle`, `BlockToc` sin reflujo con `tocCompact`, paralaje de portada en `PageTitle`, `MarkdownContent`, `ReaderTip`, `Pagination`, `RelatedPosts` y `Footer` en 2×2).
- **12 temas de código Shiki sin JS y botón de copia dividido**:
  - Motor semántico de temas Shiki (`styles/code-themes.css`) con el tema de código predeterminado `folio` alineado con la paleta y 11 temas Shiki seleccionados, intercambiables en `ThemeSelect` y `ReaderPrefs` mediante propiedades CSS puras, sin recoloración JS en el cliente.
  - Controles de copia de Expressive Code actualizados a un botón dividido compatible con los modos de copia `styled` (HTML de texto enriquecido Word/RTF) y `plain`.
- **Motor MindMap en SVG puro, entorno de trabajo `/mindmap` y `FullscreenShell`**:
  - Añadido `components/FullscreenShell.astro` para espacios de trabajo a pantalla completa independientes y enrutado opcional del entorno de trabajo `mindmap: true` (`/mindmap`).
  - Motor MindMap en SVG puro (`lib/mindmap/`, `<MindMap />` y bloques ```` ```mindmap ```` en HAST puro con middleware de desarrollo de Vite en memoria y emisión en `outDir/mindmap-data/*.json`, sin contaminar `public/`) con 14 diseños, edición en línea, protecciones de IME CJK, arrastrar y soltar, búsqueda, nodos de fórmula/código/imagen/mapa anidado, 8+ formatos de importación y exportación (JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io) y exportaciones fieles a la vista previa en SVG, PNG, PNG transparente, JPG, PDF, PDF vectorial y HTML interactivo sin conexión con fuentes incrustadas.
- **Marca de agua configurable unificada (`watermark`)**:
  - Núcleo único de renderizado de marca de agua (`lib/watermark.ts`) con soporte para `title`, `description`, `color` / `darkColor`, `opacity` / `darkOpacity`, `angle`, `titleFont` / `descriptionFont`, `layout` (`auto` / `center` / `tile`) y conmutadores por destino, compartido por la vista previa `/print/` y el PDF, los lienzos MindMap en vivo, las exportaciones SVG/PNG/JPG/PDF y el HTML sin conexión (incluida su exportación SVG dentro del visor), con exclusión por página mediante `watermark: false`.
- **30 componentes Kit sin framework y anidamiento arbitrario de contenedores**:
  - Entrega de 30 componentes MDX desde `starlight-theme-folio/kit`: `RichTable`, `Row`, `Cell`, `Columns`, `Column`, `Callout`, `Card`, `MindMap`, `SelectDropdown` (menú de posición fija que se voltea automáticamente y modo solo icono), `Tabs`, `TabItem` (enlace directo por `#hash` de URL y notificaciones de contenedor oculto `folio:container-reveal`), `Steps`, `FileTree`, `CardGrid`, `CodeBlock` (simple, multipestaña, `compact`), `Timeline`, `Accordion`, `AccordionItem` (con `exclusive` anidado acotado a su ámbito), `Preview`, `PropsTable`, `Badge` (incluido `variant="ink"`), `Kbd`, `Icon`, `LinkCard`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo`, `EncryptedContent` y `McpExample`.
  - Reentrada unificada de `.folio-prose-slot`, aislamiento de tintes `--folio-cell-bg` frente a `--folio-surface-bg` y movimiento fluido de popovers en todo el sitio (`lib/popover-manager.ts`, cero elementos `<select>` nativos).
- **Extensiones Markdown y tablas inteligentes**:
  - DSL de tabla a nivel de bloque ```` ```table ```` en HAST puro (`remark-table`), diseño inteligente de tablas (`rehype-table-layout` con `.folio-table-wrap`, modos ajustado/fijo/denso, indicaciones de corte `<wbr>` y alineación de `rowspan`), `remark-includes`, 8 resaltadores de color (`remark-marker` con alias semánticos), `remark-abbreviations` accesible con táctil y teclado, `remark-code-tabs`, `rehype-image-zoom`, `rehype-figure-math`, `remark-mermaid`, `rehype-card-grid` y `rehype-image-attrs`.
  - Valor predeterminado de `perf.katexOutput` cambiado a `"mathml"` nativo sin JS, con WOFF2 `Latin Modern Math` incluido (`styles/mathml.css`) y exclusión de `.katex-mathml` y `math annotation` en Pagefind.
- **Navegación, descubrimiento e impresión**:
  - Líneas cronológicas `/archives` opcionales, páginas temáticas `/tags` y `/tags/[tag]`, `PostRows` con fechas fijas y divisores verticales, `/categories` multinivel con comprobaciones `onUncategorized` en tiempo de compilación, `/search` de Pagefind 1.6 aislado por idioma, escaparate bilingüe `/about` y predicción de URL 404 (`lib/url-prediction.ts`) con insignias `ink` de «Mejor coincidencia» condicionadas por la confianza y `pathAliases`.
  - Plegado `<details data-answer>`, controles de cabecera en 3 estados, apéndices al final de página y exportación independiente en papel blanco `/print/[...slug]` con decodificación anticipada de imágenes (`waitForPrintImages`), tablas de impresión a ancho completo, tamaño de imagen de impresión en 3 niveles (`compact` / `auto` / `full`) y protecciones contra conflictos de ruta.
- **SEO, GEO, MCP, analítica Umami de una sola petición y controles de calidad**:
  - SEO de cabecera activo por defecto, JSON-LD, `/robots.txt`, `/rss.xml` y `/raw/[...id].md` opcional (con degradación de MDX a Markdown sin dependencias mediante `build/mdx-degrade.ts` en `/raw`, `llms*.txt` y MCP), menús divididos «Preguntar a la IA» en PageTitle, suites `llms.txt`, generadores de corpus MCP (`catalog.js` / `bodies.js`) con guía de autoalojamiento en 12 plataformas y protecciones de IA/MCP para contenido protegido (`lib/ai-prompts.ts`).
  - `footer.analytics` con estadísticas Umami de una sola petición al entrar (`cacheTtlMs: 0`, sin sondeos en segundo plano, mostrando `Views` y visitantes `Online` de la última hora), `scheduleFolioAnalytics` compartido entre `Footer.astro` y `FullscreenShell.astro`, informes de páginas vistas virtuales (`trackFolioPageview` conectado a los cambios de consulta del entorno MindMap) y supresión con `localStorage["umami.disabled"] === "1"`.
  - Cabeceras CDN por niveles `public/_headers` y control `check:docs` de 6 puertas (`check:i18n`, `check:cjk`, `check:answers`, `check:icons` sobre 90 SVG, `check:select` y `check:desc`) respaldado por `AGENTS.md`.

### Cambiado

- **Fuentes predeterminadas y aislamiento Unicode**: CJK por defecto en `hei` (Heiti) y latino en `mono` (Monospace) mediante identificadores predeterminados explícitos; aislamiento estricto `LATIN_UNICODE_RANGE` en todas las caras latinas y paso de las 4 WebFonts CJK (`wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) a hojas de estilo CDN divididas bajo demanda con `cn-font-split` (cero peticiones de fuentes externas en la carga inicial).
- **Desplegables personalizados e indicador activo unificado**: sustitución del selector de idioma `<select>` nativo de Starlight por un desplegable personalizado `LanguageSelect` solo con icono y unificación de `ThemeSelect`, `LanguageSelect`, `SelectDropdown` y los selectores de ReaderPrefs en el carril de acento izquierdo compartido `.folio-menu-option`.
- **Cajón móvil, tarjetas, paginación y entradas relacionadas**: reescritura del cajón móvil `<50rem` mediante `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` (`data-folio-mobile-nav="open"` + `inert` en `.main-frame`), mejora de `CardGrid` y `/categories` a diseños multicolumna adaptativos (`column-count: 2/3`), mejora de `Pagination` y `RelatedPosts` a cuadrículas bordeadas de 2 columnas en un solo marco con puntuación IDF híbrida y emparejamiento de alturas en tiempo de compilación, y atribución predeterminada del pie a `Starlight Folio` con soporte para la red X.
- **Documentación y posicionamiento**: alineación de los README, la descripción del paquete, `/about` y la página de inicio en torno a la lectura papel y tinta combinada con un framework de documentación Starlight de alto rendimiento; retirada de borradores antiguos de hoja de ruta tras migrar los contratos duraderos a la documentación de subsistemas y de referencia.

### Corregido

- **BlockTOC y View Transitions**: corrección de 5 problemas de `BlockToc` (alineación de niveles de título por defecto a H2–H4, líneas guía de salto de nivel, seguimiento activo al desplazar, persistencia del plegado y limpieza de ClientRouter), protección contra duplicados en la página de `view-transition-name` en `CategoryCard` y `PostRows`, sincronización de los atributos de fuente `data-folio-default-*` / `data-folio-valid-*` durante `astro:before-swap` y corrección de claves `dataset` de 404 estáticos con guion y dígito.
- **Impresión, tablas y contenedores anidados**: tablas forzadas a ancho completo en la vista previa de impresión, corrección del colapso de `rowspan` en `rehype-table-layout`, calibración del margen vertical de la línea de tiempo de impresión (`left: 0.25rem`), respeto de `[hidden]` en `.folio-prefs-section` y `.print-control`, eliminación del `.is-active` obsoleto en `.print-answers-appendix`, corrección del renderizado de Mermaid en pestañas ocultas mediante `folio:container-reveal` y corrección de la fuga de ámbito en `<Accordion exclusive>` anidado.
- **Iconos de la barra de herramientas y recursos**: eliminación de anulaciones de especificidad competidoras de `.folio-code-toolbtn svg`, corrección del bloqueo por doble clic en la copia de `Mermaid` con temporizadores `WeakMap`, añadido `Icon.eyeOff` + `aria-pressed` a `EncryptedContent`, protección de `assetsInlineLimit` de Vite para que los sprites SVG nunca se incrusten como URI `data:` y declaración explícita de dependencias de ejecución (`shiki`, `fflate`, `hast-*`, `unist-*`).

### Cambios incompatibles

- **Espacio de nombres `--folio-*` limpio y base de plataforma**: requiere Astro 7 (`>=7.0.0 <8`), `@astrojs/starlight >=0.43.0 <1`, `scopedStyleStrategy: "where"`, y usa identificadores `--folio-*` / `folio-*` / `data-folio-*` en todos los estilos, atributos y claves de almacenamiento.
- **`perf.prosePatch` y validación estricta de fuentes**: usa `perf.prosePatch` (`"off" | "warn" | "apply"`, predeterminado `"warn"`), y las familias `fonts` personalizadas no integradas lanzan un error al inicio salvo que se proporcione `woff2` o `stylesheet`.
- **Carácter opcional del esquema `printable` y `footer.analytics` nativo**: `folioSchema` define `printable: z.boolean().optional()`, de modo que solo `printable: false` o `copyable: false` explícitos activan las protecciones de IA/MCP para contenido protegido; `footer.analytics` reemplaza los envoltorios `Footer` personalizados para el seguimiento de Umami.

### Notas de migración

1. Confirme que `astro.config.mjs` establece `scopedStyleStrategy: "where"` y `markdown: { processor: unified({}) }` al usar los plugins Markdown de Folio.
2. Asegúrese de que `src/content.config.ts` extienda el esquema de Starlight con `docsSchema({ extend: folioSchema })`.
3. Mueva cualquier configuración personalizada del envoltorio `Footer` de Umami (`websiteId`, `shareUrl`, `scripts`) a `folio({ footer: { analytics } })`.
4. Asegúrese de que las entradas WebFont personalizadas de `fonts` incluyan `woff2` o `stylesheet`, y establezca `fonts.default` explícitamente si prefiere Songti + Serif sobre Heiti + Monospace.
5. Actualice los enlaces antiguos `/docs/roadmap/` a `/changelog/` o `/docs/subsystems/`.

### Documentación relacionada

- [Instalación y configuración del esquema](/es/docs/user/installation/)
- [Referencia de opciones](/es/getting-started/configuration/)
- [Tokens de diseño](/es/docs/reference/tokens/)
- [Contratos de subsistemas](/es/docs/subsystems/)
- [Mapa del repositorio](/es/docs/develop/repo-map/)
- [Verificación y benchmarks](/es/docs/develop/testing/)
- [Guía de autoalojamiento de MCP (12 plataformas)](/es/docs/user/mcp-deployment/)
