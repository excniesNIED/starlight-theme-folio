<p align="center">
  <img src="./assets/cover.png" alt="Illustration de couverture éditoriale de Folio" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <a href="zh-CN.md">简体中文</a> | <a href="zh-TW.md">繁體中文</a> | <strong>Français</strong> | <a href="es.md">Español</a> | <a href="pt.md">Português</a> | <a href="ru.md">Русский</a> | <a href="de.md">Deutsch</a> | <a href="ja.md">日本語</a> | <a href="ko.md">한국어</a>
</p>

> Un thème de lecture papier et encre et un framework de documentation haute performance pour Astro Starlight. 4 palettes de papier, polices CJK et latines isolées, formules sans JavaScript, impression sur papier blanc, atelier MindMap en SVG pur et 37 composants MDX sans framework.

Un site Folio associe une interface en 10 langues au modèle de plugins de Starlight. Démo en ligne : [folio.hxcn.dev](https://folio.hxcn.dev/) / Sources du paquet : [packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md).

## Fonctionnalités

- **4 palettes de papier et 12 thèmes de code sans JavaScript** : les thèmes gris, vert, crème et sombre suivent la préférence système ou un choix manuel, avec une transition de thème de 420ms interruptible. La coloration syntaxique propose 12 thèmes Shiki commutés par variables CSS sans nouveau rendu de la page, ainsi qu'un bouton de copie divisé pour le texte brut et la sortie Word/RTF mise en forme.
- **Polices isolées, réglages de lecture et formules sans JavaScript** : 12 polices CJK et 8 polices latines prédéfinies se chargent via `unicode-range`, avec des polices système de secours pour le japonais, le coréen et le chinois traditionnel. Les lecteurs ajustent les colonnes, la largeur du contenu, la taille de police, l'espacement et des tableaux à 3 états ; les formules sont compilées en MathML natif avec une police mathématique intégrée et sans script KaTeX côté client.
- **Arbres de catégories, recherche, archives et étiquettes** : jusqu'à trois niveaux de catégories avec un garde-fou de page non catégorisée à la compilation, regroupement multi-tableaux via `categories.groups` et entrées de raccourcis `links`. La page dédiée `/search` repose sur Pagefind 1.6 avec des index isolés par locale, des filtres de catégories récursifs et une protection contre les résultats obsolètes ; `/archives` et `/tags` sont optionnels et isolés par locale.
- **Réponses repliées, impression sur papier blanc et filigranes unifiés** : les blocs `<details data-answer>` sont repliés par défaut et s'ouvrent depuis un bouton de l'en-tête, avec un tableau récapitulatif en fin de page. La structure optionnelle `/print/...` imprime en noir sur blanc avec des tableaux pleine largeur et trois tailles d'image, en partageant un même filigrane configurable avec les aperçus et exports MindMap.
- **Moteur MindMap en SVG pur** : 14 dispositions s'affichent directement dans la page via des blocs ```` ```mindmap ```` ou `<MindMap />`, et un atelier plein écran optionnel `/mindmap` permet d'éditer, d'importer et d'exporter du JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io, SVG, PNG, JPG, PDF et du HTML interactif hors ligne avec polices intégrées et filigranes.
- **37 composants Kit sans framework** : `AudioPlayer`, `FileTree` avec des nœuds structurés de dossiers et de fichiers, `FuseButton` avec annulation temporisée, `ButtonGroup`, `CopyPrompt`, `RichTable`, `Tabs`, `Callout` et bien d'autres s'importent directement dans MDX et s'imbriquent librement. GFM, `RichTable` et le DSL ```` ```table ```` partagent un même solveur de largeur de colonnes, et chaque composant se dégrade en Markdown simple dans `/raw`, `llms.txt` et les corpus MCP.
- **Interface en 10 langues** : les dictionnaires de libellés intégrés couvrent l'anglais, le chinois simplifié, le chinois traditionnel, le français, l'espagnol, le portugais, le russe, l'allemand, le japonais et le coréen (223 clés par locale avec des paramètres de substitution correspondants). Les surcharges de composants, les interfaces plein écran et les routes comme `/search` et `/categories` puisent dans ces mêmes tables.
- **Contrôles SEO, GEO, MCP et performance** : les métadonnées OG, JSON-LD, `/robots.txt` et `/rss.xml` sont activés par défaut ; les miroirs en Markdown brut, le menu partagé « Demander à l'IA », les exports `llms.txt` et l'outillage optionnel `/mcp` sont optionnels. Les commutateurs `perf.*` et `compat.*` ajustent le coût de rendu et les solutions de repli pour les navigateurs anciens, et les compteurs Umami optionnels récupèrent leurs données une seule fois à l'entrée sans interrogation périodique.

## Démarrage rapide

Installer le paquet du thème depuis npm dans un projet Starlight :

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

Monter Folio dans le tableau `plugins` de Starlight (Folio est un plugin Starlight, et non une intégration Astro de premier niveau) :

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

Étendre le schéma de la collection de documentation pour conserver les champs de front matter de Folio :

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

## Exports du paquet

- `starlight-theme-folio` : export par défaut du plugin Starlight et fonctions d'exécution partagées.
- `starlight-theme-folio/schema` : extension `folioSchema` du front matter pour les collections de documentation Starlight.
- `starlight-theme-folio/kit` : les 37 composants MDX depuis un point d'entrée d'export unique.
- `starlight-theme-folio/i18n` : les 10 tables de libellés de locales ainsi que les utilitaires `folioT` et `getFolioLabels`.
- `starlight-theme-folio/categories` et `starlight-theme-folio/locale` : utilitaires d'arbre de catégories et de résolution de locale utilisés par les pages personnalisées.
- `starlight-theme-folio/print` et `starlight-theme-folio/print.css` : exports de la structure autonome d'impression sur papier blanc.
- `starlight-theme-folio/build` : utilitaires de compilation pour l'image OG, `llms.txt`, le corpus MCP, l'optimisation SVG et la compatibilité CSS.

## Structure du dépôt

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

## Documentation et liens

- Site de démonstration en ligne : [https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- Guide d'installation : [docs/user/installation.en.md](../docs/user/installation.en.md)
- Guide de configuration : [docs/user/configuration.en.md](../docs/user/configuration.en.md)
- Référence des options : [docs/reference/options.en.md](../docs/reference/options.en.md)
- Tokens CSS : [docs/reference/tokens.en.md](../docs/reference/tokens.en.md)
- Contrats des sous-systèmes : [docs/subsystems/index.en.md](../docs/subsystems/index.en.md)
- Guide de déploiement MCP : [docs/user/mcp-deployment.en.md](../docs/user/mcp-deployment.en.md)
- Contribution et flux de publication : [CONTRIBUTING.md](../CONTRIBUTING.md)

## Statut et publication

- Le paquet du thème réside dans `packages/starlight-theme-folio/` à la version `0.1.0` et est préparé pour sa publication initiale sur npm.
- Les publications passent par Changesets (`.changeset/`) et `.github/workflows/release.yml` (`workflow_dispatch` manuel). `main` est la branche source des publications du thème ; `demo` héberge le site de démonstration en 10 langues.
- Les dépendances pairs optionnelles de compilation (`satori`, `@resvg/resvg-js`, `sharp`, `svgo`) et la dépendance pair optionnelle du serveur MCP (`@modelcontextprotocol/server`) ne doivent être installées qu'en cas d'activation de ces fonctionnalités.

## Licence

Publié sous licence [MIT](../LICENSE). Les mentions et licences des ressources tierces sont répertoriées dans [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md).
