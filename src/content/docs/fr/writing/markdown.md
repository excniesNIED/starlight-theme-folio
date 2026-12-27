---
title: Markdown et syntaxe
description: "Bases GFM et extensions de Folio au build : surlignage en huit couleurs, abréviations, extraits @include, images zoomables et légendes de figures compatibles mathématiques."
pubDatetime: 2026-12-27T00:00:00Z
tags: [rédaction, markdown]
printable: true
---

Chaque page Folio est du Markdown ou du MDX standard. Les tableaux GFM, listes de tâches, texte barré et notes de bas de page fonctionnent d’emblée, et dix plugins au build ajoutent surlignages, abréviations, inclusions de fichiers, zoom d’images et légendes compatibles mathématiques. Chaque extension se bascule indépendamment sous l’option `markdown`, si bien que vous pouvez les adopter une à une.

## Bases GFM

Les listes de tâches, le texte barré, les notes de bas de page et les autoliens s’affichent sans configuration :

- [x] Rédiger le plan de la page
- [ ] Ajouter un exemple en direct

Remplacez ~~l’ancienne syntaxe~~ par l’actuelle, citez une source[^gfm], ou collez une URL nue telle que https://docs.example.com.

[^gfm]: Les notes de bas de page se regroupent en fin de page.

Le code source de la démo ci-dessus :

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## Surligner du texte en huit couleurs

Entourez une expression de doubles signes égal pour tracer une marque de surligneur. La forme nue vaut orange par défaut ; un `{.color}` final choisit parmi huit teintes, et les alias sémantiques pointent vers la même palette : ==orange par défaut==, ==jaune=={.yellow}, ==bleu / info=={.info}, ==cyan=={.cyan}, ==vert / tip=={.tip}, ==violet / note=={.note}, ==rouge / danger=={.danger} et ==accent=={.accent}.

Les alias se résolvent ainsi : `info` → bleu, `tip` → vert, `note` → violet, `caution` / `warn` → orange, et `danger` → rouge. Les marques clonent leur décoration au passage des retours à la ligne et basculent vers des teintes adaptées au papier à l’impression. Le plugin ignore le code en ligne, le code délimité et les nœuds mathématiques, de sorte que `==` dans une formule reste littéral. Mettez `markdown.marker: false` pour le désactiver.

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## Définir des abréviations

Survolez FOLIO ou WOFF2 pour inspecter leurs infobulles `<abbr>` HTML natives. Une ligne de définition n’importe où dans la page enseigne l’expansion au plugin ; chaque mot correspondant dans le texte est enveloppé automatiquement, tandis que les segments de code et le texte des liens sont laissés de côté. Basculez avec `markdown.abbreviations`.

*[FOLIO]: Thème de lecture papier-et-encre Starlight Folio
*[WOFF2]: Polices web compressées Web Open Font Format 2

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## Réutiliser des fichiers avec @include

Un commentaire `@include` s’étend au build en le contenu du fichier cible. L’extrait ci-dessous provient de `./_snippets/sample.ts` par rapport à cette page :

<!-- @include: ./_snippets/sample.ts -->

Trois formes sont prises en charge : le fichier entier, une tranche de lignes avec `{10-25}` (l’une ou l’autre borne peut être omise) et un bloc nommé `#region` délimité par les marqueurs `#region` / `#endregion` dans la cible. Les fichiers à extension de code deviennent un bloc coloré dans ce langage ; `.md`, `.mdx` et `.txt` s’étendent comme du texte. Les chemins se résolvent strictement à l’intérieur de la racine du projet ; une traversée hors de celle-ci lève une erreur. Basculez avec `markdown.includes`.

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## Zoomer les images et légender les figures

Cliquez sur l’image ci-dessous pour ouvrir la visionneuse native `<dialog>` ; appuyez sur `Esc` ou cliquez sur l’arrière-plan pour fermer. Le zoom s’applique automatiquement aux images du texte et ignore les images liées, les icônes décoratives, les petites icônes en ligne (32 px ou moins) et tout élément marqué `data-no-zoom`.

![Marque Starlight Folio](/favicon.svg)

Pour une légende numérotée, écrivez un bloc `<figure>`. Le plugin `figureMath` rend `$...$` à l’intérieur de `<figcaption>`, afin que formules et libellés soient composés aux côtés de l’image :

<figure>
  <img src="/favicon.svg" alt="Marque Starlight Folio" width="96" height="96" />
  <figcaption>Figure 1. La marque Folio ; l’identité d’Euler $e^{i\pi} + 1 = 0$ est rendue dans la légende.</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## Pièges

- Une cible `@include` manquante ou hors de la racine fait échouer le build avec les chemins source et cible ; elle n’émet jamais silencieusement un fragment vide.
- `==` dans du code en ligne, des blocs ou des mathématiques n’est jamais traité comme un surlignage ; n’attendez pas de marques à cet endroit.
- La correspondance des abréviations ignore le code et les liens, et une définition ne s’applique qu’aux correspondances de mots entiers dans le texte.
- Désactiver un plugin (`markdown.<name>: false`) laisse sa syntaxe en texte brut sans affecter les autres.
- Les images à l’intérieur de liens ne sont pas zoomables par conception ; ajoutez `data-no-zoom` pour exclure toute autre image.

## Étapes suivantes

- Construire des [tableaux](/fr/writing/tables/) avec largeurs de colonnes intelligentes et cellules enrichies.
- Styliser les [blocs de code](/fr/writing/code-blocks/) avec douze thèmes sans JS et copie scindée.
- Écrire des [mathématiques et diagrammes](/fr/writing/math/) avec MathML natif et Mermaid.
- Parcourir les [composants Kit](/fr/components/) pour les conteneurs et cartes MDX.
