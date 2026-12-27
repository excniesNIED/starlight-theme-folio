---
title: Jetons de design
description: "Bâti sur une base visuelle papier et encre, chaque couleur, rayon, courbe d'accélération et hauteur de contrôle est exposé comme variable CSS sous le préfixe --folio-. Surchargez les variables plutôt que les sélecteurs."
pubDatetime: 2026-12-27T00:00:00Z
tags: [référence, tokens]
printable: true
---

## Couleurs

| Variable | Rôle | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | Fond de page | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | Fond des cartes, panneaux et blocs de code | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | Texte principal | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | Texte secondaire | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | Bordures et séparateurs | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | Liens, élément courant, emphase | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | Texte posé sur la couleur d'accent | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

Les quatre palettes d'accent basculent via `html[data-theme]` et se reportent sur `--sl-color-*` ; les trois palettes claires partagent `html[data-mode="light"]` afin de garder des barres de défilement, surfaces de navigation et fonds de code en ligne uniformément clairs. Le mode sombre définit aussi 8 jetons de surlignage translucides (`--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}`) et une sélection `::selection` à fort contraste (assortie de teintes pastel en mode clair).

## Rayons, accélérations et dimensions

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | Code en ligne, kbd |
| `--folio-radius-sm` | `6px` | Boutons, champs, éléments de menu |
| `--folio-radius-md` | `8px` | Cartes, panneaux déroulants, tableaux |
| `--folio-radius-lg` | `12px` | Grandes cartes, blocs de réponse |
| `--folio-radius-xl` | `16px` | Panneaux contextuels et grands cadres |
| `--folio-radius-full` | `9999px` | Badges pilules et boutons d'envoi circulaires |
| `--folio-radius-control` | `8px` | Rayon commun des contrôles d'en-tête (ReaderPrefs, ThemeSelect, LanguageSelect, Search, Drawer) |
| `--folio-radius-menu` | `8px` | Rayon de la surface des menus déroulants |
| `--folio-radius-menu-item` | `6px` | Rayon des éléments imbriqués, associé à des menus de 8px |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Transitions d'ouverture et de curseur glissant |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Transitions symétriques de bascule |
| `--folio-ctrl-h` | `2.25rem` (`1.875rem` sur mobile) | Hauteur commune des contrôles d'en-tête |
| `--folio-doc-font-size` | `12pt` | Palier de taille du texte courant |
| `--folio-doc-line-height` | `2.05` | Interligne par défaut du texte courant |
| `--folio-doc-block-gap` | `1.3em` | Palier d'espacement entre paragraphes (indice de préréglage `5`) |

## Ombres, bordures de pilules et survol des liens en texte

Pilules et cartes partagent un ensemble de jetons d'ombre papier et encre définis sur `:root` (sombre par défaut) et `:root[data-mode="light"]` :

| Variable | Sombre par défaut (`:root`) | Palettes claires (`:root[data-mode="light"]`) | Rôle |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)` (dérivé de l'échelle de gris clair) | Couleur de bordure des pilules et cartes de catégorie (tuiles `CategoryCard`, capsules de tags) |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | Ombre légère des pilules et boutons : boutons autonomes (`.folio-q-btn`), `ButtonGroup` (`.folio-btn-group`) et capsules de catégorie |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)` (hérite de la surcharge claire) | Alias pour l'élévation des surfaces de cartes, partagé par les conteneurs de cartes et les blocs repliables |

`--folio-card-shadow` s'applique à :

- Cartes et conteneurs du kit : `.folio-card` (`Card`, `LayerCard`, etc.), cartes de lien (`a.folio-github-card`, `a.folio-bili-card`, et `.sl-link-card` de `LinkCard`), éléments d'accordéon `.kit-accordion-item`, surfaces de cartes et tuiles `CategoryCard` / `CategorySubTree`.
- Encadrés et réponses repliables : `.folio-callout` dans `styles/callout.css` (ainsi que les encadrés `aside` de Starlight) et les blocs de réponse dans `styles/answers.css`.
- Listes de contenu et cartes de navigation : cartes de ligne dans `PostRows.astro`, pagination précédent/suivant `.pagination-links` (`styles/chrome.css`), panneau d'articles associés `.folio-related__card` (`RelatedPosts.astro`) et carte de la grille de catégories 404 `.folio-404-cats__grid-card`.
- Dans `ButtonGroup`, l'ombre propre de chaque bouton enfant est explicitement supprimée (`box-shadow: none !important`) afin que seul le cadre extérieur du groupe porte `--folio-pill-shadow`.
- **L'impression supprime toutes les ombres** : sous `@media print`, `.folio-card`, `.folio-callout`, `.kit-accordion-item`, les cartes de lien, les blocs de réponse, `.folio-q-btn` et `.folio-btn-group`, `.pagination-links`, `.folio-related__card`, `.folio-404-cats__grid-card` et les enveloppes de tableau `.folio-table-box` imposent toutes `box-shadow: none !important`.

Convention de survol pour les liens en texte brut (`styles/chrome.css`) : les liens de navigation textuelle et de sommaire reçoivent au `:hover` l'encre d'accent `color: var(--sl-color-text-accent)` ainsi qu'un soulignement en pointillés `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px` sur un fond `transparent`.

- Sélecteurs couverts : `.folio-site-nav a`, `.sidebar-content a`, `.folio-toc-item` non actifs et `.folio-htoc-list a`, `a.folio-footer-link`, `a.folio-footer-brand`.
- Les liens en carte (articles associés `.folio-related__link`, catégories 404 `.folio-404-cats__link`) appliquent ce même soulignement en pointillés (décalage de 4px) uniquement à l'élément de texte interne `.folio-related__name` / `.folio-404-cats__name`, jamais au cadre extérieur de la carte.
- **Exclusions** : liens de la page courante (`[aria-current="page"]` ou `.current`), éléments de sommaire actifs (`[data-folio-active="true"]` / `[aria-current="true"]`), boutons et boutons d'icône, pilules/badges et liens d'icône en ligne ne reçoivent jamais ce traitement de survol. Personnalisez en surchargeant des jetons de couleur comme `--folio-accent`, sans rompre le style de pointillés partagé ni le décalage de 4px.

## Illustrations

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `--art-field` | Famille d'accent de la carte | Champ de couleur pleine page, assombri de 8 à 12 points de luminosité en mode sombre |
| `--art-carrier` | `#faf9f5` | Forme porteuse ivoire (55 à 80 % de la surface du canevas) |
| `--art-ink` | `#141413` | Traits et points pleins presque noirs |

Les illustrations suivent une convention géométrique à trois couches : un fond pleine page `--art-field`, une forme ivoire `--art-carrier` et un traitage presque noir `--art-ink` construit uniquement à partir des primitives `path`, `rect` et `circle` en trois épaisseurs de trait, avec tous les remplissages et contours liés à `var(--art-*)` pour que le mode sombre s'adapte automatiquement.

## Polices

| Variable | Rôle |
| --- | --- |
| `--folio-font-cjk` | Pile de polices chinoises active |
| `--folio-font-latin` | Pile de polices occidentales active (isolation stricte par `unicode-range` latin, sans mot-clé de famille générique) |
| `--folio-font-mono` | Pile à chasse fixe, réservée au code et à kbd |
| `--sl-font` | Résultat combiné : `var(--folio-font-latin), var(--folio-font-cjk), generic fallback` (repli générique) |
| `--folio-print-font-body` | Rôle typographique du corps de texte dans la coque d'impression (dérivé des préférences actives) |
| `--folio-print-font-heading` | Rôle typographique des titres dans la coque d'impression |
| `--folio-print-font-ui` | Rôle typographique de la barre d'outils, des contrôles et des métadonnées dans la coque d'impression |
| `--folio-print-font-mono` | Rôle à chasse fixe des blocs de code et de `<kbd>` dans la coque d'impression |

## Attributs d'état

| Attribut | Valeurs | Effet |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | Sélectionne la palette |
| `html[data-mode]` | `light` / `dark` | Sémantique dérivée ; les composants ne doivent pas la coder en dur |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | Disposition des colonnes |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | Visibilité du titre et de la bannière de couverture |
| `html[data-folio-width]` | `wide` / `full` | Largeur du contenu |
| `html[data-folio-columns]` | `left right` / `left` / `right` / vide | Colonnes latérales actuellement visibles |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / vide | Colonnes masquées qui réservent leur place dans la grille |
| `html[data-folio-drawer]` | `yes` | Active le tiroir popover natif sur ordinateur lorsque la barre latérale est masquée |
| `html[data-folio-mobile-nav]` | `open` | État ouvert du tiroir mobile (`<50rem`) ; contourne les particularités du Popover d'iOS Safari |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | Mode d'affichage des tableaux du texte courant à trois états (par défaut `wrap`) |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | Police chinoise, 12 choix (par défaut `hei`) |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | Police occidentale, 8 choix (par défaut `mono`) |
| `html.answers-hidden` | classe booléenne | Masque le corps des réponses |
| `html.folio-sidebar-collapsed` | classe booléenne | État replié de la barre latérale sur ordinateur |

## Clés de stockage

| Clé | Valeurs | Rôle |
| --- | --- | --- |
| `folio-theme` | identiques à `data-theme`, plus `system` | Choix du thème |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | Disposition des colonnes |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | Visibilité de la zone d'en-tête |
| `folio-reader-width` | `default` / `wide` / `full` | Largeur du contenu |
| `folio-reader-font` | `0`–`9` | Indice du préréglage de taille de police |
| `folio-reader-gap` | `0`–`9` | Indice du préréglage d'espacement entre paragraphes (par défaut `5` = `1.3em`) |
| `folio-table-mode` | `wrap` / `full` / `scroll` | Mode d'affichage des tableaux (ajuster et envelopper / étendre / défilement horizontal) |
| `folio-font-cjk` | identifiant de police | Choix de la police chinoise |
| `folio-font-latin` | identifiant de police | Choix de la police occidentale |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | État par défaut des réponses |
| `folio-print-auto-mcq` | `0` / `1` | Regroupement automatique des questions à choix objectif en tableau |
| `folio-print-table-pairs` | `1`–`5` | Paires de colonnes de tableaux côte à côte |
| `folio-print-img-size` | `compact` / `auto` / `full` | Préférence de taille des images à l'impression, sur trois niveaux |
| `folio-sidebar-collapsed` | `0` / `1` | Préférence de repli de la barre latérale |
| `folio-toc-folded` | `0` / `1` | Préférence de repli du sommaire de la colonne de droite |
| `folio-search-back` | URL (`sessionStorage`) | La recherche d'en-tête revient au dernier résultat |
| `folio-lang` | code de locale (ex. `en` / `zh`) | Préférence de langue (écrite uniquement sur choix explicite) |
| `umami.disabled` | `"1"` | Désactive les deux scripts de suivi Umami du pied de page et les requêtes vers l'API de partage |

Les noms de clés constituent un contrat public dès la publication ; tout renommage exige une note de migration.
