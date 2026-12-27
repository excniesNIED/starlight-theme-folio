---
title: Markdown y sintaxis
description: "Conceptos básicos de GFM más las extensiones en tiempo de compilación de Folio: resaltados de ocho colores, abreviaturas, fragmentos con @include, imágenes ampliables con clic y pies de figura con soporte matemático."
pubDatetime: 2026-12-27T00:00:00Z
tags: [escritura, markdown]
printable: true
---

Cada página de Folio es Markdown o MDX estándar. Las tablas GFM, las listas de tareas, el tachado y las notas al pie funcionan de fábrica, y diez plugins en tiempo de compilación añaden resaltados, abreviaturas, inclusión de archivos, zoom de imágenes y pies de figura con soporte matemático. Cada extensión se activa de forma independiente en la opción `markdown`, así que puede adoptarlas una por una.

## Conceptos básicos de GFM

Las listas de tareas, el tachado, las notas al pie y los enlaces automáticos se renderizan sin configuración:

- [x] Esboce el esquema de la página
- [ ] Añada un ejemplo en vivo

Sustituya ~~la sintaxis antigua~~ por la actual, cite una fuente[^gfm] o pegue una URL sin formato como https://docs.example.com.

[^gfm]: Las notas al pie se reúnen al final de la página.

El código fuente de la demostración anterior:

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## Resalte texto en ocho colores

Envuelva una frase entre signos de igual dobles para dibujar una marca de resaltador. La forma sin alias usa naranja de forma predeterminada; un `{.color}` final elige cualquiera de ocho tonos, y los alias semánticos se asignan a la misma paleta: ==naranja predeterminado==, ==amarillo=={.yellow}, ==azul / info=={.info}, ==cian=={.cyan}, ==verde / tip=={.tip}, ==morado / note=={.note}, ==rojo / danger=={.danger} y ==acento=={.accent}.

Los alias se resuelven como `info` → azul, `tip` → verde, `note` → morado, `caution` / `warn` → naranja y `danger` → rojo. Las marcas clonan su decoración a través de los saltos de línea y cambian a tintes seguros para papel al imprimir. El plugin omite el código en línea, el código cercado y los nodos matemáticos, así que `==` dentro de una fórmula permanece literal. Establezca `markdown.marker: false` para desactivarlo.

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## Defina abreviaturas

Pase el cursor sobre FOLIO o WOFF2 para inspeccionar sus sugerencias nativas de HTML `<abbr>`. Una línea de definición en cualquier lugar de la página enseña la expansión al plugin; cada palabra coincidente en la prosa se envuelve automáticamente, mientras que los fragmentos de código y el texto de los enlaces quedan intactos. Actívelo o desactívelo con `markdown.abbreviations`.

*[FOLIO]: Tema de lectura en papel y tinta Starlight Folio
*[WOFF2]: Formato de fuente web abierta WOFF2 para fuentes web comprimidas

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## Reutilice archivos con @include

Un comentario `@include` se expande en tiempo de compilación al contenido del archivo de destino. El fragmento siguiente se toma de `./_snippets/sample.ts` en relación con esta página:

<!-- @include: ./_snippets/sample.ts -->

Se admiten tres formas: el archivo completo, un corte de líneas con `{10-25}` (puede omitirse cualquiera de los dos límites) y un bloque `#region` con nombre delimitado por marcadores `#region` / `#endregion` en el destino. Los archivos con extensión de código se convierten en un bloque resaltado en ese lenguaje; `.md`, `.mdx` y `.txt` se expanden como prosa. Las rutas se resuelven estrictamente dentro de la raíz del proyecto; cualquier recorrido fuera de ella lanza un error. Actívelo o desactívelo con `markdown.includes`.

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## Amplíe imágenes y añada pies de figura

Haga clic en la imagen de abajo para abrir el visor nativo `<dialog>`; pulse `Esc` o haga clic en el fondo para cerrarlo. El zoom se aplica automáticamente a las imágenes de la prosa y omite las imágenes enlazadas, los iconos decorativos, los iconos en línea diminutos (32 px o menos) y cualquier cosa marcada con `data-no-zoom`.

![Starlight Folio mark](/favicon.svg)

Para un pie de figura numerado, escriba un bloque `<figure>`. El plugin `figureMath` renderiza `$...$` dentro de `<figcaption>`, así que las fórmulas y las etiquetas se componen junto a la imagen:

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figura 1. La marca de Folio; la identidad de Euler $e^{i\pi} + 1 = 0$ se renderiza dentro del pie.</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## Errores comunes

- Un destino `@include` ausente o fuera de la raíz hace fallar la compilación con las rutas de origen y destino; nunca emite un fragmento vacío en silencio.
- `==` dentro de código en línea, bloques cercados o matemáticas nunca se trata como resaltado; no espere marcas allí.
- La coincidencia de abreviaturas omite código y enlaces, y una definición solo se activa con palabras completas en la prosa.
- Desactivar un plugin (`markdown.<name>: false`) deja su sintaxis como texto plano sin afectar a los demás.
- Las imágenes dentro de enlaces no son ampliables por diseño; añada `data-no-zoom` para excluir cualquier otra imagen.

## Próximos pasos

- Cree [tablas](/es/writing/tables/) con anchos de columna inteligentes y celdas enriquecidas.
- Dé estilo a los [bloques de código](/es/writing/code-blocks/) con doce temas sin JavaScript y copia dividida.
- Escriba [matemáticas y diagramas](/es/writing/math/) con MathML nativo y Mermaid.
- Explore los [componentes del Kit](/es/components/) para contenedores y tarjetas MDX.
