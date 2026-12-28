---
title: Journal des modifications
description: "Exigences de compatibilité, nouvelles fonctionnalités, changements de comportement et corrections inclus dans la version initiale 0.1.0 de starlight-theme-folio."
pubDatetime: 2026-12-01T00:00:00Z
tags: [journal, versions]
---

`v0.1.0` est la première version de `starlight-theme-folio` (version `0.1.0` sur npm), qui regroupe l'ensemble des travaux, de l'extraction autonome du thème jusqu'à la synchronisation actuelle du thème et du site de démonstration. Les étapes d'installation figurent dans le [guide d'installation](/fr/getting-started/installation/), les champs de front matter dans la [référence du front matter](/fr/reference/frontmatter/), les variables CSS dans la [référence des jetons CSS](/fr/reference/tokens/) et le document complet de version dans [changelog/v0.1.0.en.md sur GitHub](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.en.md).

## v0.1.0

### Exigences

- Une version de Node.js conforme à la plage `engines` du dépôt (`>=22.23.4`).
- `astro >=7.0.0 <8` et `@astrojs/starlight >=0.43.0 <1`, avec Starlight configuré avec `scopedStyleStrategy: "where"`.
- Le thème livre directement ses sources TypeScript et Astro et se monte dans le tableau `plugins` de Starlight (`plugins: [folio()]`). Il s'agit d'un plugin Starlight et non d'une intégration Astro de premier niveau : `astro add` ne constitue donc pas la procédure d'installation adaptée.
- Étendez le `docsSchema` de Starlight avec `folioSchema` afin de conserver `tocCompact`, `printable`, `watermark`, `copyable`, `cover`, `foldQuestionHeadings` et `contentPassword` dans le front matter.
- Les dépendances de pair facultatives ne sont requises que pour des fonctionnalités précises : `satori`, `@resvg/resvg-js` et `sharp` pour les images de partage OG, `svgo` pour l'optimisation SVG après compilation, et `@modelcontextprotocol/server` pour `/mcp` sur les sites dotés d'un adaptateur SSR.

### Ajouts

#### Palettes papier et thèmes de code sans JS

- Quatre palettes à faible éblouissement (`gray`, `green`, `cream`, `dark`) avec suivi `system`, surfaces sombres en `#161512` et `theme-color` en `#1d1c18`, ainsi qu'un override `ThemeProvider` vide empêchant le script à deux modes de Starlight d'écraser l'état des quatre schémas.
- Transitions diagonales de thème de 420ms interruptibles, protégées par `transitionSeq` avec annulation en phase de capture ; les transitions de vue racine hors thème s'exécutent en `0s` tandis que les morphoses nommées d'éléments partagés restent actives.
- 12 thèmes Shiki (`folio` par défaut plus 11 préréglages) commutés via des variables CSS sans re-coloration côté client, accompagnés d'un bouton de copie scindé pour le texte brut et la sortie Word/RTF stylée, à dimensions stables.
#### Typographie de lecture, polices et anneau de progression

- `ReaderPrefs` conserve les colonnes, la largeur du contenu, la taille de police, l'interligne `2.05`, l'espacement de blocs `1.3em`, le thème de code et les tableaux à 3 états (`wrap` / `full` / `scroll`), au moyen de listes déroulantes personnalisées sans aucun élément `<select>` natif.
- 12 polices CJK et 8 polices latines chargées par `unicode-range` avec des WebFonts chinoises découpées, ainsi que des polices de secours système dédiées pour `ja`, `ko` et `zh-TW`.
- Anneau de progression de lecture à rAF unique sur la pilule TOC de l'en-tête et la ligne de titre du rail (anneau sur téléphone, anneau et pourcentage sur tablette et ordinateur), `BlockToc` sans reflow et profondeur TOC H2–H4 par défaut.
#### 37 composants Kit sans framework et solveur de tableaux

- 37 exports depuis `starlight-theme-folio/kit`, dont `AudioPlayer`, le composant `FileTree` structuré (`FileTreeFolder` / `FileTreeFile`, fusion des surcharges de liens par champ, codes d'extraction), `FuseButton` (compte à rebours puis `folio:fuse-confirm`, annulation par nouveau clic ou `Esc`) et `ButtonGroup`, `CopyPrompt` avec la clôture ```` ```prompt ````, `RichTable`, `MindMap` et `Tabs` avec liens profonds `#hash` d'URL.
- Imbrication arbitraire de conteneurs avec réentrée de prose `.folio-prose-slot` et événement `folio:container-reveal` à la révélation, pliage fluide de 280ms via `smooth-details` et toast global à couleur explicite via `addToast`.
- Un solveur pur de largeur de colonnes (`lib/table-layout.ts`) partagé par les tableaux GFM, `<RichTable>` et le DSL ```` ```table ````, enveloppé une seule fois dans `.folio-table-box`.
- Dégradation MDX vers Markdown à la compilation (`build/mdx-degrade.ts`) partagée par `/raw`, `llms*.txt` et les corpus MCP.
#### Moteur MindMap et filigrane unifié

- Moteur MindMap en SVG pur avec 14 dispositions dans les clôtures ```` ```mindmap ````, `<MindMap />` et l'atelier optionnel `/mindmap`, prenant en charge JSON, Markdown, XMind, FreeMind, OPML, Mermaid et Draw.io, ainsi que les exports SVG/PNG/JPG/PDF et HTML hors ligne.
- Noyau de filigrane partagé (`lib/watermark.ts`) pour l'aperçu d'impression, le PDF, les zones d'affichage MindMap en direct et chaque export, avec désactivation par page ; les imports appliquent des listes d'autorisation MathML et d'URL ainsi que des limites d'archive.
#### Catégories, recherche, réponses et impression

- Jusqu'à trois niveaux de catégories avec gardes pour les pages non catégorisées, regroupement multi-tableaux `categories.groups`, entrées de raccourci `links`, `redirectTo` et pages `/archives` et `/tags` optionnelles isolées par langue.
- Page `/search` autonome sur Pagefind 1.6 avec index isolés par langue, filtres de catégories récursifs à sémantique OU et protection contre les résultats périmés par jeton de requête ; les redirections héritées `/docs/...` couvrent tous les préfixes de langue.
- Pliage `<details data-answer>` avec contrôles d'en-tête à 3 états et résumés en fin de page, ainsi que la coque optionnelle de livre blanc `/print/[...slug]` avec tableaux `border-box` pleine largeur, 3 niveaux d'images et décodage d'images anticipé.
#### Dictionnaires d'interface en dix langues et miroirs de démonstration

- 10 tables d'étiquettes d'interface intégrées (`en`, `zh-CN`, `zh-TW`, `fr`, `es`, `pt`, `ru`, `de`, `ja`, `ko`) avec chacune 223 clés et des espaces réservés correspondants ; `zh-tw` et `zh-hant` renvoient au chinois traditionnel.
- Site de démonstration en 10 langues, chacune dotée d'un miroir complet de documentation de 64 pages, d'une navigation, d'une barre latérale, d'une arborescence de catégories et d'un pied de page localisés ; les routes en chinois traditionnel utilisent la clé en minuscules `zh-tw` avec `lang="zh-TW"`. Consultez [l'internationalisation](/fr/features/i18n/).
#### SEO, GEO, MCP et analytique

- Métadonnées OG par défaut, JSON-LD, `/robots.txt` et `/rss.xml` ; images de partage OG optionnelles, SVGO après compilation, miroirs `/raw/[...id].md`, menu scindé «Demander à l'IA», exports `llms.txt`, corpus MCP statiques et `/mcp` en SSR avec interception des corps protégés. Détails dans [SEO et GEO](/fr/features/seo-geo/) et [Connecter un agent](/fr/ai/connect/).
- Injection unique du script Umami à l'état inactif, compteurs de vues et de visiteurs en ligne du pied de page chargés en une seule requête sans interrogation périodique, et pages vues virtuelles dédupliquées pour les changements d'état de l'atelier.

### Modifications

- **Contrats visuels et CSS** : les racines des composants portent `not-content` ; les cartes, les encadrés et les accordéons partagent les filets `--folio-pill-border` et l'ombre `--folio-card-shadow` (supprimée à l'impression) ; les liens textuels utilisent au survol des soulignements pointillés de la couleur d'accent, tandis que les cartes conservent `text-decoration: none !important`.
- **Règles de rédaction** : le texte en gras dans les fichiers `.mdx` utilise `<strong>` ; les encadrés utilisent la syntaxe native `:::note[Title]` ou le composant `<Callout>` de Kit ; chaque liste déroulante utilise `SelectDropdown.astro` à la place de `<select>` natif.
- **Mathématiques et valeurs par défaut de compatibilité** : MathML natif sans JS (`perf.katexOutput: "mathml"`) avec la police WOFF2 `Latin Modern Math` intégrée et les corrections d'alignement `<mtable>` ; `compat.colorMixFallback` activé par défaut ; `compat.legacyBrowsers` et `compat.browserNotice` optionnels ; `mathmlFallback` ne charge les styles KaTeX que lorsque `MathMLElement` est absent.
- **Performance et navigation** : commutateurs `perf.*` pour `prosePatch`, `contentVisibility` et `sidebarLazy` (`/sidebar-data.json` externe interdit dans `robots.txt`) ; barres de défilement globales de 4px ; transitions de vue avec `toTransitionName(pathname)` et protection contre les noms en double.
- **Architecture de la démonstration** : architecture d'information orientée tâches remplaçant la galerie de vitrine, et six cartes de fonctionnalités monothématiques sur la page d'accueil dont une carte autonome dédiée aux LLM et agents sur `/ai/connect/`.

### Corrections

- SVG de l'indicateur de copie scindée intégré directement afin de corriger les styles d'icône écrasés ; anatomie des lignes et fusion des liens de `FileTree` réécrites ; valeurs exactes de l'anneau de progression TOC rétablies sur tous les points de rupture.
- Le script du thème n'écrase plus les palettes à quatre schémas avec des valeurs à deux modes, et la récupération de la colonne latérale est subordonnée à `html[data-folio-prefs-ready]` pour éviter les barres latérales SSR vides.
- Visibilité de `CopyPrompt` corrigée en montant le runtime de copie de l'en-tête sur `[data-folio-copy-prompt]` et en liant le dimensionnement de ses paragraphes aux réglages de lecture ; correction des sauts de mise en page de `FileTree` et `CopyPrompt` dans les colonnes étroites et les onglets.
- Icônes inline de compilation passées à `*.svg?raw` afin que les petites icônes ne soient pas converties en URI data rompant les références `<use>`.
- Problèmes inter-langues corrigés : clés de langue en majuscules du chinois traditionnel provoquant des routes imbriquées en double, deux-points non entre guillemets dans les descriptions YAML, étiquettes d'en-tête `PropsTable` manquantes, texte `<label>` analysé comme du JSX dans les exemples espagnols et russes, 50 ancres internes rompues dans chacun des guides de configuration coréen et russe, préfixes de routes d'impression portugais, virgules décimales espagnoles dans le CSS, et compteurs obsolètes de 30 composants ou 90 icônes.

### Démarrage rapide

Installez le paquet et les dépendances de compilation facultatives uniquement lorsque vous en avez besoin :

- Paquet : exécutez `npm install starlight-theme-folio` (ou `bun add starlight-theme-folio`) dans un site Starlight existant.
- Dépendances de pair facultatives pour OG et l'optimisation SVG : `npm install -D satori @resvg/resvg-js sharp svgo`.
- Montez `folio()` dans le tableau `plugins` de Starlight et définissez `scopedStyleStrategy: "where"` dans `astro.config.mjs` ; vous trouverez les extraits de configuration complets dans le [Démarrage rapide](/fr/getting-started/quickstart/) et le [README du paquet](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md).
- Les routes optionnelles comme `/print`, `/mindmap`, `/archives` et `/tags` restent désactivées tant qu'elles ne sont pas activées dans `folio({ ... })`.

### Pull requests fusionnées

La première version regroupe les pull requests upstream suivantes :

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1) : guide du contributeur et modèles GitHub.
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2) : extraction du paquet de thème autonome avec listes déroulantes personnalisées et bases SEO/GEO.
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3) : site de démonstration bilingue et points de terminaison GEO.
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4) : visuels du thème, composants Kit, extensions Markdown et améliorations de lecture.
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5) : synchronisation de la démonstration et styles de la page d'accueil et des catégories.
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6) : correction de l'indicateur de copie scindée, réécriture de `FileTree` et anneau de progression TOC.
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7) : architecture d'information de la démonstration bilingue orientée tâches.
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8) : huit dictionnaires d'interface supplémentaires et polices de secours CJK propres aux écritures.
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9) : câblage de la démonstration en dix langues, huit miroirs de documentation de 64 pages et contrôles d'appariement généralisés.
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10) : nouvelle répartition de la grille de fonctionnalités de la page d'accueil avec une carte autonome pour les LLM et les agents.

### Vérification

Vérifications exécutées sur la branche de publication :

- `npm run format:check`, `npm run lint` et `npm run check:docs` (appariement, typographie CJK, protection contre la fuite de réponses, intégrité des icônes, absence de listes `<select>` natives et vérification des descriptions) passent tous.
- `npm run check` (`astro check`) passe avec 0 erreur et 0 avertissement.
- `npm run build` génère 2,260 pages sans erreur et produit `llms.txt` couvrant 630 documents ; les vérifications rapides en dix langues passent pour les routes d'accueil, de guide, de composant et d'impression.
- `npm pack --dry-run` exécuté dans `packages/starlight-theme-folio` confirme que `LICENSE`, `THIRD-PARTY-LICENSES.md` et le README du paquet sont inclus et que `node_modules` est exclu. Les publications sont déclenchées manuellement depuis `.github/workflows/release.yml`.
