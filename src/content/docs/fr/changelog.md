---
title: Journal des modifications
description: "Historique de développement non publié, changements incompatibles, notes de migration et documentation associée de starlight-theme-folio."
pubDatetime: 2026-12-01T00:00:00Z
tags: [journal, versions]
---

Toutes les modifications notables de `starlight-theme-folio` sont regroupées sous `[Non publié]` tant que le paquet reste en pré-version (`0.1.0` n’est pas encore publié sur npm).

## [Non publié]

### Ajouts

- **Paquet autonome et système de thème papier-encre** :
  - Extraction de `starlight-theme-folio` avec les exports de sous-chemins `.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, `./locale`, `./i18n` et `./build`.
  - Quatre palettes papier-encre à faible éblouissement (`gray`, `green`, `cream`, `dark` calibrée sur `#161512` avec `theme-color: #1d1c18`), synchronisation `system`, balayages diagonaux View Transition et surcharge `ThemeProvider` vide pour que le script bicolore de Starlight n’écrase jamais les thèmes à quatre palettes.
  - Construction de `ReaderPrefs` (disposition des colonnes, récupération de la largeur du contenu, visibilité de l’en-tête, affichage des tableaux sur 3 états, polices CJK et latines indépendantes, thème de coloration du code, taille de police, interligne de prose `2.05` et espacement de bloc par défaut `1.3em`) et des surcharges de coque (`Head`, `Header`, `Sidebar` repliable, `PageFrame`, `MobileMenuToggle`, `BlockToc` sans décalage de mise en page avec `tocCompact`, parallaxe de couverture de `PageTitle`, `MarkdownContent`, `ReaderTip`, `Pagination`, `RelatedPosts` et `Footer` en 2×2).
- **12 thèmes de code Shiki sans JS et bouton de copie scindé** :
  - Ajout d’un moteur de thèmes Shiki sémantique (`styles/code-themes.css`) proposant le thème de code par défaut `folio`, aligné sur la palette, plus 11 thèmes Shiki sélectionnés, commutables dans `ThemeSelect` et `ReaderPrefs` via des propriétés CSS personnalisées, sans aucune recoloration JS côté client.
  - Mise à niveau des contrôles de copie d’Expressive Code en bouton scindé prenant en charge les modes de copie `styled` (HTML en texte enrichi Word/RTF) et `plain`.
- **Moteur MindMap en SVG pur, atelier `/mindmap` et `FullscreenShell`** :
  - Ajout de `components/FullscreenShell.astro` pour les espaces de travail plein écran autonomes et du routage d’atelier optionnel `mindmap: true` (`/mindmap`).
  - Construction d’un moteur MindMap en SVG pur (`lib/mindmap/`, `<MindMap />` et blocs ```` ```mindmap ```` en HAST pur, avec middleware de développement Vite en mémoire et émission `outDir/mindmap-data/*.json`, sans aucune pollution de `public/`) offrant 14 dispositions, édition en ligne, gardes IME CJK, glisser-déposer, recherche, nœuds formule/code/image/carte imbriquée, 8+ formats d’import et d’export (JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io) et exports fidèles à l’aperçu en SVG, PNG, PNG transparent, JPG, PDF, PDF vectoriel et HTML interactif hors ligne avec polices intégrées.
- **Filigrane configurable unifié (`watermark`)** :
  - Construction d’un noyau de rendu unique (`lib/watermark.ts`) prenant en charge `title`, `description`, `color` / `darkColor`, `opacity` / `darkOpacity`, `angle`, `titleFont` / `descriptionFont`, `layout` (`auto` / `center` / `tile`) et des bascules par cible, partagé entre l’aperçu `/print/` et le PDF, les vues MindMap en direct, les exports SVG/PNG/JPG/PDF et le HTML hors ligne (y compris son export SVG intégré à la visionneuse), avec désactivation par page via `watermark: false`.
- **30 composants Kit sans framework et imbrication de conteneurs arbitraire** :
  - Livraison de 30 composants MDX depuis `starlight-theme-folio/kit` : `RichTable`, `Row`, `Cell`, `Columns`, `Column`, `Callout`, `Card`, `MindMap`, `SelectDropdown` (menu à position fixe qui bascule automatiquement + mode icône seule), `Tabs`, `TabItem` (liaison directe par `#hash` d’URL et notifications de conteneur masqué `folio:container-reveal`), `Steps`, `FileTree`, `CardGrid`, `CodeBlock` (simple, multi-onglets, `compact`), `Timeline`, `Accordion`, `AccordionItem` (avec `exclusive` imbriqué limité à sa portée), `Preview`, `PropsTable`, `Badge` (dont `variant="ink"`), `Kbd`, `Icon`, `LinkCard`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo`, `EncryptedContent` et `McpExample`.
  - Unification de la réentrée `.folio-prose-slot`, isolation des teintes `--folio-cell-bg` et `--folio-surface-bg`, et mouvement fluide des popovers sur tout le site (`lib/popover-manager.ts`, aucun élément `<select>` natif).
- **Extensions Markdown et tableaux intelligents** :
  - Ajout d’un DSL de tableau en bloc ```` ```table ```` en HAST pur (`remark-table`), d’une mise en page de tableau intelligente (`rehype-table-layout` avec `.folio-table-wrap`, modes ajusté/fixe/dense, indices de coupure `<wbr>` et alignement `rowspan`), de `remark-includes`, de 8 surligneurs (`remark-marker` avec alias sémantiques), de `remark-abbreviations` accessible au tactile et au clavier, de `remark-code-tabs`, `rehype-image-zoom`, `rehype-figure-math`, `remark-mermaid`, `rehype-card-grid` et `rehype-image-attrs`.
  - Passage de la valeur par défaut de `perf.katexOutput` à `"mathml"` natif sans JS, avec la police WOFF2 `Latin Modern Math` intégrée (`styles/mathml.css`) et l’exclusion Pagefind de `.katex-mathml` et `math annotation`.
- **Navigation, découverte et impression** :
  - Ajout de chronologies `/archives` optionnelles, de pages thématiques `/tags` et `/tags/[tag]`, de `PostRows` avec dates collantes et séparateurs verticaux, de `/categories` multi-niveaux avec garde `onUncategorized` à la compilation, d’une recherche `/search` Pagefind 1.6 isolée par langue, d’une vitrine `/about` bilingue et de la prédiction d’URL 404 (`lib/url-prediction.ts`) avec badges `ink` « Meilleure correspondance » conditionnés par la confiance et `pathAliases`.
  - Construction du pliage `<details data-answer>`, des contrôles d’en-tête à 3 états, des annexes de fin de page et de l’export papier blanc autonome `/print/[...slug]` avec décodage d’image anticipé (`waitForPrintImages`), tableaux d’impression pleine largeur, dimensionnement des images d’impression en 3 niveaux (`compact` / `auto` / `full`) et gardes de conflit de route.
- **SEO, GEO, MCP, analytique Umami à requête unique et contrôles qualité** :
  - Ajout du SEO Head actif par défaut, JSON-LD, `/robots.txt`, `/rss.xml` et `/raw/[...id].md` optionnel (avec dégradation MDX vers Markdown sans dépendance `build/mdx-degrade.ts` sur `/raw`, `llms*.txt` et MCP), menus scindés « Demander à l’IA » dans PageTitle, suites `llms.txt`, générateurs de corpus MCP (`catalog.js` / `bodies.js`) avec guide d’auto-hébergement sur 12 plateformes, et gardes IA/MCP pour contenu protégé (`lib/ai-prompts.ts`).
  - Ajout de `footer.analytics` avec statistiques Umami en une requête à l’entrée (`cacheTtlMs: 0`, aucun sondage en arrière-plan, affichage des `Views` et des visiteurs `Online` de la dernière heure), `scheduleFolioAnalytics` partagé entre `Footer.astro` et `FullscreenShell.astro`, déclaration de pages vues virtuelles (`trackFolioPageview` branché sur les changements de requête de l’atelier MindMap) et neutralisation via `localStorage["umami.disabled"] === "1"`.
  - Ajout des en-têtes CDN gradués `public/_headers` et du contrôle `check:docs` à 6 portes (`check:i18n`, `check:cjk`, `check:answers`, `check:icons` sur 90 SVG, `check:select` et `check:desc`) adossé à `AGENTS.md`.

### Modifications

- **Polices par défaut et isolation Unicode** : CJK par défaut sur `hei` (Heiti) et latin sur `mono` (Monospace) via des identifiants par défaut explicites ; isolation stricte `LATIN_UNICODE_RANGE` appliquée à toutes les fontes latines et passage des 4 WebFonts CJK (`wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) à des feuilles de style CDN découpées à la demande par `cn-font-split` (aucune requête de police externe au premier chargement).
- **Menus déroulants personnalisés et indicateur actif unifié** : remplacement du sélecteur de langue `<select>` natif de Starlight par un menu déroulant personnalisé `LanguageSelect` en icône seule, et unification de `ThemeSelect`, `LanguageSelect`, `SelectDropdown` et des sélecteurs ReaderPrefs sur le rail d’accent gauche partagé `.folio-menu-option`.
- **Tiroir mobile, cartes, pagination et articles liés** : réécriture du tiroir mobile `<50rem` via `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` (`data-folio-mobile-nav="open"` + `inert` sur `.main-frame`), passage de `CardGrid` et `/categories` à des mises en page multi-colonnes adaptatives (`column-count: 2/3`), passage de `Pagination` et `RelatedPosts` à des grilles bordées à 2 colonnes dans un cadre unique avec score IDF hybride et appariement des hauteurs à la compilation, et attribution par défaut du pied de page à `Starlight Folio` avec prise en charge du réseau X.
- **Documentation et positionnement** : alignement des README, de la description du paquet, de `/about` et de la page d’accueil sur une lecture papier-encre associée à un framework de documentation Starlight performant ; retrait des anciens brouillons de feuille de route après migration des contrats durables vers les docs de sous-systèmes et de référence.

### Corrections

- **BlockTOC et View Transitions** : correction de 5 problèmes `BlockToc` (alignement des niveaux de titre par défaut sur H2–H4, lignes de guidage de saut de niveau, suivi actif au défilement, persistance du pliage et nettoyage ClientRouter), ajout de gardes contre les doublons intra-page de `view-transition-name` dans `CategoryCard` et `PostRows`, synchronisation des attributs de police `data-folio-default-*` / `data-folio-valid-*` lors de `astro:before-swap`, et correction des clés `dataset` des 404 statiques avec trait d’union suivi d’un chiffre.
- **Impression, tableaux et conteneurs imbriqués** : tableaux forcés en pleine largeur dans l’aperçu d’impression, correction de l’effondrement `rowspan` dans `rehype-table-layout`, calage de la gouttière verticale de la chronologie d’impression (`left: 0.25rem`), prise en compte de `[hidden]` sur `.folio-prefs-section` et `.print-control`, suppression du `.is-active` obsolète sur `.print-answers-appendix`, correction du rendu Mermaid dans un onglet masqué via `folio:container-reveal`, et correction de la fuite de portée dans `<Accordion exclusive>` imbriqué.
- **Icônes de barre d’outils et ressources** : suppression des surcharges de spécificité concurrentes `.folio-code-toolbtn svg`, correction du blocage au double-clic de la copie `Mermaid` avec des minuteries `WeakMap`, ajout de `Icon.eyeOff` + `aria-pressed` à `EncryptedContent`, garde sur `assetsInlineLimit` de Vite pour que les sprites SVG ne soient jamais intégrés en URI `data:`, et déclaration explicite des dépendances d’exécution (`shiki`, `fflate`, `hast-*`, `unist-*`).

### Changements incompatibles

- **Espace de noms `--folio-*` propre et socle de plateforme** : exige Astro 7 (`>=7.0.0 <8`), `@astrojs/starlight >=0.43.0 <1`, `scopedStyleStrategy: "where"`, et utilise les identifiants `--folio-*` / `folio-*` / `data-folio-*` dans tous les styles, attributs et clés de stockage.
- **`perf.prosePatch` et validation stricte des polices** : utilise `perf.prosePatch` (`"off" | "warn" | "apply"`, `"warn"` par défaut), et les familles `fonts` personnalisées non intégrées lèvent une erreur au démarrage si `woff2` ou `stylesheet` n’est pas fourni.
- **Caractère facultatif du schéma `printable` et `footer.analytics` natif** : `folioSchema` définit `printable: z.boolean().optional()` afin que seuls `printable: false` ou `copyable: false` explicites déclenchent les gardes IA/MCP du contenu protégé ; `footer.analytics` remplace les wrappers `Footer` personnalisés pour le suivi Umami.

### Notes de migration

1. Vérifiez que `astro.config.mjs` définit `scopedStyleStrategy: "where"` et `markdown: { processor: unified({}) }` lorsque vous utilisez les plugins Markdown Folio.
2. Assurez-vous que `src/content.config.ts` étend le schéma de Starlight avec `docsSchema({ extend: folioSchema })`.
3. Déplacez toute configuration de wrapper `Footer` Umami personnalisée (`websiteId`, `shareUrl`, `scripts`) dans `folio({ footer: { analytics } })`.
4. Assurez-vous que les entrées WebFont personnalisées de `fonts` incluent `woff2` ou `stylesheet`, et définissez `fonts.default` explicitement si vous préférez Songti + Serif à Heiti + Monospace.
5. Mettez à jour les anciens liens `/docs/roadmap/` vers `/changelog/` ou `/docs/subsystems/`.

### Documentation associée

- [Installation et configuration du schéma](/fr/docs/user/installation/)
- [Référence des options](/fr/getting-started/configuration/)
- [Jetons de design](/fr/docs/reference/tokens/)
- [Contrats de sous-système](/fr/docs/subsystems/)
- [Carte du dépôt](/fr/docs/develop/repo-map/)
- [Vérification et benchmarks](/fr/docs/develop/testing/)
- [Guide d’auto-hébergement MCP (12 plateformes)](/fr/docs/user/mcp-deployment/)
