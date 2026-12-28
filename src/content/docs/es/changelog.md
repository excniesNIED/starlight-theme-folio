---
title: Registro de cambios
description: "Requisitos de compatibilidad, nuevas capacidades, cambios de comportamiento y correcciones incluidos en la versión inicial 0.1.0 de starlight-theme-folio."
pubDatetime: 2026-12-01T00:00:00Z
tags: [cambios, versiones]
---

`v0.1.0` es la primera versión de `starlight-theme-folio` (versión `0.1.0` en npm), que reúne todo el trabajo desde la extracción independiente del tema hasta la sincronización actual del tema y del sitio de demostración. Los pasos de instalación se encuentran en la [guía de instalación](/es/getting-started/installation/), los campos del front matter en la [referencia de front matter](/es/reference/frontmatter/), las variables CSS en la [referencia de tokens CSS](/es/reference/tokens/) y el documento completo de la versión en [changelog/v0.1.0.en.md en GitHub](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.en.md).

## v0.1.0

### Requisitos

- Una versión de Node.js que cumpla el rango `engines` del repositorio (`>=22.23.4`).
- `astro >=7.0.0 <8` y `@astrojs/starlight >=0.43.0 <1`, con Starlight configurado con `scopedStyleStrategy: "where"`.
- El tema distribuye directamente el código fuente en TypeScript y Astro y se monta dentro del arreglo `plugins` de Starlight (`plugins: [folio()]`). Se trata de un plugin de Starlight; al no ser una integración de Astro de primer nivel, `astro add` no es la vía de instalación correcta.
- Extender el `docsSchema` de Starlight con `folioSchema` para conservar `tocCompact`, `printable`, `watermark`, `copyable`, `cover`, `foldQuestionHeadings` y `contentPassword` en el front matter.
- Las dependencias de pares opcionales solo son necesarias para funciones concretas: `satori`, `@resvg/resvg-js` y `sharp` para imágenes de compartición OG, `svgo` para la optimización de SVG posterior a la compilación y `@modelcontextprotocol/server` para `/mcp` en sitios con un adaptador SSR.

### Añadido

#### Paletas de papel y temas de código sin JS

- Cuatro paletas de bajo deslumbramiento (`gray`, `green`, `cream`, `dark`) más seguimiento `system`, superficies oscuras en `#161512` con `theme-color` en `#1d1c18`, y una anulación vacía de `ThemeProvider` para que el script de dos modos de Starlight nunca sobrescriba el estado de los cuatro esquemas.
- Barridos diagonales de tema de 420ms interrumpibles con guardas `transitionSeq` y cancelación en fase de captura; las transiciones de vista raíz ajenas al tema se ejecutan en `0s` mientras se mantienen las transformaciones de elementos compartidos con nombre.
- 12 temas Shiki (`folio` por defecto más 11 preajustes) conmutados mediante variables CSS sin reiluminado en el cliente, además de un botón de copia dividido para texto plano y salida estilizada en Word/RTF con dimensiones de botón estables.
#### Tipografía de lectura, fuentes y anillo de progreso

- `ReaderPrefs` conserva las columnas, el ancho del contenido, el tamaño de fuente, el interlineado `2.05`, el espaciado de bloques `1.3em`, el tema de código y las tablas de 3 estados (`wrap` / `full` / `scroll`), mediante listas personalizadas sin elementos `<select>` nativos.
- 12 fuentes CJK y 8 fuentes latinas cargadas por `unicode-range` con WebFonts chinas segmentadas, además de fuentes de reserva del sistema dedicadas para `ja`, `ko` y `zh-TW`.
- Anillo de progreso de lectura de un solo rAF en la píldora TOC de la cabecera y en la fila del título del riel (anillo en teléfonos, anillo más porcentaje en tableta y escritorio), `BlockToc` sin reflujo y profundidad TOC predeterminada H2–H4.
#### 37 componentes Kit sin framework y solucionador de tablas

- 37 exportaciones desde `starlight-theme-folio/kit`, incluidos `AudioPlayer`, `FileTree` estructurado (`FileTreeFolder` / `FileTreeFile`, combinación de sobrescritura de enlaces por campo, códigos de extracción), `FuseButton` (cuenta atrás y luego `folio:fuse-confirm`, cancelación al volver a hacer clic o con `Esc`) y `ButtonGroup`, `CopyPrompt` con la valla ```` ```prompt ````, `RichTable`, `MindMap` y `Tabs` con enlaces profundos `#hash` de URL.
- Anidamiento arbitrario de contenedores con reentrada de prosa `.folio-prose-slot` y evento `folio:container-reveal` al revelarse, plegado suave de 280ms mediante `smooth-details` y avisos flotantes globales de color explícito mediante `addToast`.
- Un solucionador puro de ancho de columnas (`lib/table-layout.ts`) compartido por las tablas GFM, `<RichTable>` y el DSL ```` ```table ````, envuelto una sola vez en `.folio-table-box`.
- Degradación de MDX a Markdown en tiempo de compilación (`build/mdx-degrade.ts`) compartida por `/raw`, `llms*.txt` y los corpus MCP.
#### Motor MindMap y marca de agua unificada

- Motor MindMap en SVG puro con 14 diseños en las vallas ```` ```mindmap ````, `<MindMap />` y el entorno de trabajo opcional `/mindmap`, compatible con JSON, Markdown, XMind, FreeMind, OPML, Mermaid y Draw.io, además de exportaciones en SVG/PNG/JPG/PDF y HTML sin conexión.
- Núcleo de marca de agua compartido (`lib/watermark.ts`) en la vista previa de impresión, el PDF, los lienzos MindMap en vivo y cada exportación, con exclusión por página; las importaciones aplican listas de permitidos de MathML y URL y límites de archivo.
#### Categorías, búsqueda, respuestas e impresión

- Hasta tres niveles de categorías con protección para páginas sin categoría, agrupación de varios tableros `categories.groups`, entradas de atajo `links`, `redirectTo` y páginas `/archives` y `/tags` opcionales aisladas por idioma.
- Página `/search` independiente sobre Pagefind 1.6 con índices aislados por idioma, filtros de categoría recursivos con semántica OR y protección contra resultados obsoletos mediante token de solicitud; las redirecciones heredadas `/docs/...` cubren todos los prefijos de idioma.
- Plegado `<details data-answer>` con controles de cabecera de 3 estados y resúmenes al final de la página, además de la carcasa opcional de libro blanco `/print/[...slug]` con tablas `border-box` a ancho completo, 3 niveles de imagen y decodificación anticipada de imágenes.
#### Diccionarios de interfaz en diez idiomas y réplicas de demostración

- 10 tablas de etiquetas de interfaz incluidas (`en`, `zh-CN`, `zh-TW`, `fr`, `es`, `pt`, `ru`, `de`, `ja`, `ko`) con 223 claves y marcadores de posición correspondientes en cada una; `zh-tw` y `zh-hant` se resuelven al chino tradicional.
- Sitio de demostración en 10 idiomas, cada uno con una réplica completa de documentación de 64 páginas, navegación, barra lateral, árbol de categorías y pie de página localizados; las rutas en chino tradicional usan la clave en minúsculas `zh-tw` con `lang="zh-TW"`. Consultar [internacionalización](/es/features/i18n/).
#### SEO, GEO, MCP y analítica

- Metadatos OG predeterminados, JSON-LD, `/robots.txt` y `/rss.xml`; imágenes de compartición OG opcionales, SVGO posterior a la compilación, réplicas `/raw/[...id].md`, menú dividido «Preguntar a la IA», exportaciones `llms.txt`, corpus MCP estáticos y `/mcp` en SSR con interceptación de cuerpos protegidos. Detalles en [SEO y GEO](/es/features/seo-geo/) y [Conectar un agente](/es/ai/connect/).
- Inyección única del script de Umami en tiempo inactivo, contadores de vistas y usuarios en línea del pie de página con una sola solicitud y sin sondeo, y páginas vistas virtuales deduplicadas para los cambios de estado del entorno de trabajo.

### Cambios

- **Contratos visuales y de CSS**: las raíces de los componentes llevan `not-content`; las tarjetas, los avisos y los acordeones comparten los bordes finos `--folio-pill-border` y la sombra `--folio-card-shadow` (eliminada en impresión); los enlaces de texto usan subrayados discontinuos del color de acento al pasar el cursor, mientras las tarjetas conservan `text-decoration: none !important`.
- **Reglas de autoría**: el texto en negrita en `.mdx` usa `<strong>`; los avisos usan el `:::note[Title]` nativo o `<Callout>` de Kit; cada lista desplegable usa `SelectDropdown.astro` en lugar de `<select>` nativo.
- **Valores predeterminados de matemáticas y compatibilidad**: MathML nativo sin JS (`perf.katexOutput: "mathml"`) con WOFF2 `Latin Modern Math` incluido y correcciones de alineación `<mtable>`; `compat.colorMixFallback` activado por defecto; `compat.legacyBrowsers` y `compat.browserNotice` opcionales; `mathmlFallback` carga los estilos de KaTeX únicamente cuando falta `MathMLElement`.
- **Rendimiento y navegación**: interruptores `perf.*` para `prosePatch`, `contentVisibility` y `sidebarLazy` (`/sidebar-data.json` externo prohibido en `robots.txt`); barras de desplazamiento globales de 4px; transiciones de vista con `toTransitionName(pathname)` y protección contra nombres duplicados.
- **Arquitectura de la demostración**: arquitectura de información orientada a tareas en sustitución de la galería de muestra, y seis tarjetas de características monográficas en la página de inicio, incluida una tarjeta independiente de LLM y agentes en `/ai/connect/`.

### Correcciones

- SVG del indicador de copia dividida integrado directamente para corregir el estilo sobrescrito del icono; reescritura de la anatomía de filas y la combinación de enlaces de `FileTree`; restauración de valores precisos del anillo de progreso TOC en todos los puntos de interrupción.
- Se impidió que el script del tema sobrescribiera las paletas de cuatro esquemas con valores de dos modos, y la recuperación de la columna lateral quedó condicionada a `html[data-folio-prefs-ready]` para evitar barras laterales SSR vacías.
- Visibilidad de `CopyPrompt` corregida montando el runtime de copia de cabecera en `[data-folio-copy-prompt]` y vinculando el tamaño de sus párrafos a los ajustes del lector; corregida la inestabilidad de diseño de `FileTree` y `CopyPrompt` en columnas estrechas y pestañas.
- Iconos en línea de compilación cambiados a `*.svg?raw` para que los iconos pequeños no se conviertan en URI de datos que rompen las referencias `<use>`.
- Problemas entre idiomas corregidos: claves de idioma en mayúsculas del chino tradicional que generaban rutas anidadas duplicadas, dos puntos sin comillas en descripciones YAML, etiquetas de cabecera de `PropsTable` ausentes, texto `<label>` analizado como JSX en los ejemplos en español y ruso, 50 anclas internas rotas en cada una de las guías de configuración en coreano y ruso, prefijos de rutas de impresión en portugués, comas decimales españolas en CSS y recuentos obsoletos de 30 componentes o 90 iconos.

### Inicio rápido

Instalar el paquete y las dependencias de compilación opcionales solo cuando sea necesario:

- Paquete: ejecutar `npm install starlight-theme-folio` (o `bun add starlight-theme-folio`) en un sitio Starlight existente.
- Pares opcionales para OG y optimización SVG: `npm install -D satori @resvg/resvg-js sharp svgo`.
- Montar `folio()` en el arreglo `plugins` de Starlight y establecer `scopedStyleStrategy: "where"` en `astro.config.mjs`; los fragmentos de configuración completos están en [Inicio rápido](/es/getting-started/quickstart/) y en el [README del paquete](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md).
- Las rutas opcionales como `/print`, `/mindmap`, `/archives` y `/tags` permanecen desactivadas hasta habilitarse en `folio({ ... })`.

### Pull requests fusionadas

La primera versión reúne estas pull requests upstream:

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1): guía de contribuyentes y plantillas de GitHub.
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2): extracción del paquete de tema independiente con listas desplegables personalizadas y bases de SEO/GEO.
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3): sitio de demostración bilingüe y puntos de conexión GEO.
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4): elementos visuales del tema, componentes Kit, extensiones de Markdown y mejoras de lectura.
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5): sincronización de la demostración y estilos de inicio y categorías.
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6): corrección del indicador de copia dividida, reescritura de `FileTree` y anillo de progreso TOC.
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7): arquitectura de información bilingüe de la demostración orientada a tareas.
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8): ocho diccionarios de interfaz adicionales y fuentes de reserva CJK específicas por escritura.
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9): conexión de la demostración en diez idiomas, ocho réplicas de documentación de 64 páginas y controles de emparejamiento generalizados.
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10): nueva división de la cuadrícula de características de inicio con una tarjeta independiente de LLM y agentes.

### Verificación

Comprobaciones ejecutadas en la rama de lanzamiento:

- `npm run format:check`, `npm run lint` y `npm run check:docs` (emparejamiento, tipografía CJK, protección contra fugas de respuestas, integridad de iconos, ausencia de selectores `<select>` nativos y comprobación de descripciones) pasan correctamente.
- `npm run check` (`astro check`) pasa con 0 errores y 0 advertencias.
- `npm run build` compila 2,260 páginas sin errores y genera `llms.txt` que cubre 630 documentos; las comprobaciones rápidas en diez idiomas pasan para las rutas de inicio, guía, componentes e impresión.
- `npm pack --dry-run` dentro de `packages/starlight-theme-folio` confirma que `LICENSE`, `THIRD-PARTY-LICENSES.md` y el README del paquete están incluidos y que `node_modules` queda excluido. Las publicaciones se activan manualmente desde `.github/workflows/release.yml`.
