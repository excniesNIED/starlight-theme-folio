<p align="center">
  <img src="./assets/cover.png" alt="Ilustración de portada editorial de Folio" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <a href="zh-CN.md">简体中文</a> | <a href="zh-TW.md">繁體中文</a> | <a href="fr.md">Français</a> | <strong>Español</strong> | <a href="pt.md">Português</a> | <a href="ru.md">Русский</a> | <a href="de.md">Deutsch</a> | <a href="ja.md">日本語</a> | <a href="ko.md">한국어</a>
</p>

> Un tema de lectura papel y tinta y un framework de documentación de alto rendimiento para Astro Starlight. 4 paletas de papel, fuentes CJK y latinas aisladas, fórmulas sin JavaScript, impresión en papel blanco, banco de trabajo MindMap en SVG puro y 37 componentes MDX sin framework.

Un sitio Folio combina una interfaz en 10 idiomas con el modelo de plugins de Starlight. Demostración en vivo: [folio.hxcn.dev](https://folio.hxcn.dev/) / Código fuente del paquete: [packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md).

## Características

- **4 paletas de papel y 12 temas de código sin JavaScript**: los esquemas gris, verde, crema y oscuro siguen la preferencia del sistema o una elección manual, con una transición de tema interruptible de 420ms. El resaltado de código incluye 12 temas de Shiki que se cambian mediante variables CSS sin volver a renderizar la página, además de un botón de copia dividido para texto sin formato y salida Word/RTF con formato.
- **Fuentes aisladas, ajustes de lectura y fórmulas sin JavaScript**: 12 fuentes CJK y 8 fuentes latinas predefinidas se cargan mediante `unicode-range`, con fuentes del sistema como respaldo para japonés, coreano y chino tradicional. Los lectores ajustan las columnas, el ancho del contenido, el tamaño de fuente, el espaciado y tablas de 3 estados; las fórmulas se compilan en MathML nativo con una fuente matemática integrada y sin script de KaTeX en el cliente.
- **Árboles de categorías, búsqueda, archivo histórico y etiquetas**: hasta tres niveles de categorías con una protección en tiempo de compilación contra páginas sin categoría, agrupación de varios tableros con `categories.groups` y entradas de acceso directo `links`. La página independiente `/search` funciona con Pagefind 1.6 con índices aislados por locale, filtros de categorías recursivos y protección contra resultados desactualizados; `/archives` y `/tags` son opcionales y están aislados por locale.
- **Respuestas plegadas, impresión en papel blanco y marcas de agua unificadas**: los bloques `<details data-answer>` se muestran plegados de forma predeterminada y se abren desde un botón en la cabecera, con una tabla resumen al final de la página. La plantilla independiente `/print/...` imprime en negro sobre blanco con tablas a todo el ancho y tres tamaños de imagen, y comparte una misma marca de agua configurable con las vistas previas y exportaciones de MindMap.
- **Motor MindMap en SVG puro**: 14 disposiciones se renderizan en línea mediante bloques ```` ```mindmap ```` o `<MindMap />`, y un banco de trabajo a pantalla completa opcional en `/mindmap` permite editar, importar y exportar JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io, SVG, PNG, JPG, PDF y HTML interactivo sin conexión con fuentes incrustadas y marcas de agua.
- **37 componentes Kit sin framework**: `AudioPlayer`, `FileTree` con nodos estructurados de carpetas y archivos, `FuseButton` con deshacer mediante cuenta atrás, `ButtonGroup`, `CopyPrompt`, `RichTable`, `Tabs`, `Callout` y muchos más se importan directamente en MDX y se anidan libremente. GFM, `RichTable` y el DSL ```` ```table ```` comparten un mismo resolvedor de anchos de columna, y cada componente se representa como Markdown simple en `/raw`, `llms.txt` y los corpus MCP.
- **Interfaz en 10 idiomas**: los diccionarios de etiquetas incluidos cubren inglés, chino simplificado, chino tradicional, francés, español, portugués, ruso, alemán, japonés y coreano (223 claves por locale con marcadores de posición coincidentes). Las sobrescrituras de componentes, las vistas a pantalla completa y rutas como `/search` y `/categories` leen de estas mismas tablas.
- **Controles de SEO, GEO, MCP y rendimiento**: los metadatos OG, JSON-LD, `/robots.txt` y `/rss.xml` están activados por defecto; las copias en Markdown sin procesar, el menú dividido «Preguntar a la IA», las exportaciones `llms.txt` y las herramientas opcionales en `/mcp` son opcionales. Los interruptores `perf.*` y `compat.*` ajustan el coste de renderizado y las alternativas para navegadores antiguos, y los contadores opcionales de Umami obtienen los datos una sola vez al entrar sin sondeos periódicos.

## Inicio rápido

Instalar el paquete del tema desde npm en un proyecto Starlight:

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

Montar Folio dentro del array `plugins` de Starlight (Folio es un plugin de Starlight, no una integración de Astro de nivel superior):

```ts
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import folio from "starlight-theme-folio";

export default defineConfig({
  scopedStyleStrategy: "where",
  integrations: [
    starlight({
      title: "Docs",
      plugins: [folio()],
    }),
  ],
});
```

Extender el esquema de la colección de documentación para conservar los campos de front matter de Folio:

```ts
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { folioSchema } from "starlight-theme-folio/schema";

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({ extend: folioSchema }),
  }),
};
```

## Exportaciones del paquete

- `starlight-theme-folio`: exportación predeterminada del plugin de Starlight y utilidades de ejecución compartidas.
- `starlight-theme-folio/schema`: extensión `folioSchema` del front matter para las colecciones de documentación de Starlight.
- `starlight-theme-folio/kit`: los 37 componentes MDX desde un único punto de exportación.
- `starlight-theme-folio/i18n`: las 10 tablas de etiquetas de locales junto con las utilidades `folioT` y `getFolioLabels`.
- `starlight-theme-folio/categories` y `starlight-theme-folio/locale`: utilidades de árbol de categorías y resolución de locale usadas por las páginas personalizadas.
- `starlight-theme-folio/print` y `starlight-theme-folio/print.css`: exportaciones de la plantilla independiente de impresión en papel blanco.
- `starlight-theme-folio/build`: utilidades de compilación para la imagen OG, `llms.txt`, el corpus MCP, la optimización SVG y la compatibilidad CSS.

## Estructura del repositorio

```text
.
├── packages/starlight-theme-folio/  # Publishable theme package (plugin, Kit, routes, styles, i18n)
├── src/                             # Ten-locale demo site content, config, and components
├── readme/                          # Translated README files and shared cover artwork
├── docs/                            # Contributor docs (Chinese primary with English mirrors)
├── scripts/                         # Pairing, typography, icon, select, and description gates
├── tests/                           # Node test files for pure logic modules
└── .changeset/                      # Changesets release entries for the theme package
```

## Documentación y enlaces

- Sitio de demostración en vivo: [https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- Guía de instalación: [docs/user/installation.en.md](../docs/user/installation.en.md)
- Guía de configuración: [docs/user/configuration.en.md](../docs/user/configuration.en.md)
- Referencia de opciones: [docs/reference/options.en.md](../docs/reference/options.en.md)
- Tokens CSS: [docs/reference/tokens.en.md](../docs/reference/tokens.en.md)
- Contratos de los subsistemas: [docs/subsystems/index.en.md](../docs/subsystems/index.en.md)
- Guía de despliegue de MCP: [docs/user/mcp-deployment.en.md](../docs/user/mcp-deployment.en.md)
- Contribución y flujo de publicación: [CONTRIBUTING.md](../CONTRIBUTING.md)

## Estado y publicación

- El paquete del tema se encuentra en `packages/starlight-theme-folio/` en la versión `0.1.0` y está preparado para su publicación inicial en npm.
- Las publicaciones se gestionan mediante Changesets (`.changeset/`) y `.github/workflows/release.yml` (`workflow_dispatch` manual). `main` es la rama de origen de las publicaciones del tema; `demo` aloja el sitio de demostración en 10 idiomas.
- Los peers de compilación opcionales (`satori`, `@resvg/resvg-js`, `sharp`, `svgo`) y el peer opcional del servidor MCP (`@modelcontextprotocol/server`) solo deben instalarse al activar esas funciones.

## Licencia

Publicado bajo la [licencia MIT](../LICENSE). Los avisos y licencias de recursos de terceros se enumeran en [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md).
