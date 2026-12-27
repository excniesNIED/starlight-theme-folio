---
title: Markdown e sintaxe
description: "Fundamentos de GFM mais as extensões de build do Folio: destaques em oito cores, abreviações, trechos @include, imagens com clique para ampliar e legendas de figura com suporte a fórmulas."
pubDatetime: 2026-12-27T00:00:00Z
tags: [escrita, markdown]
printable: true
---

Toda página Folio é Markdown ou MDX padrão. Tabelas GFM, listas de tarefas, tachado e notas de rodapé funcionam sem configuração, e dez plugins de build acrescentam destaques, abreviações, inclusão de arquivos, zoom em imagens e legendas com suporte a fórmulas. Cada extensão é ativada de forma independente na opção `markdown`, então você pode adotá-las uma de cada vez.

## Fundamentos de GFM

Listas de tarefas, tachado, notas de rodapé e autolinks são renderizados sem nenhuma configuração:

- [x] Rascunhe o esboço da página
- [ ] Adicione um exemplo ao vivo

Substitua ~~a sintaxe antiga~~ pela atual, cite uma fonte[^gfm] ou cole uma URL simples como https://docs.example.com.

[^gfm]: As notas de rodapé são reunidas no final da página.

O código-fonte da demonstração acima:

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## Destaque texto em oito cores

Envolva uma frase em sinais de igual duplos para desenhar uma marca de destaque. A forma sem sufixo usa laranja; um `{.color}` no final escolhe qualquer um de oito tons, e aliases semânticos mapeiam para a mesma paleta: ==laranja padrão==, ==amarelo=={.yellow}, ==azul / info=={.info}, ==ciano=={.cyan}, ==verde / tip=={.tip}, ==roxo / note=={.note}, ==vermelho / danger=={.danger} e ==destaque=={.accent}.

Os aliases resolvem como `info` → azul, `tip` → verde, `note` → roxo, `caution` / `warn` → laranja e `danger` → vermelho. As marcas clonam sua decoração entre quebras de linha e mudam para tons seguros para papel na impressão. O plugin ignora código inline, blocos de código e nós de fórmula, então `==` dentro de uma fórmula permanece literal. Defina `markdown.marker: false` para desativá-lo.

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## Defina abreviações

Passe o mouse sobre FOLIO ou WOFF2 para inspecionar as dicas nativas de `<abbr>` do HTML. Uma linha de definição em qualquer lugar da página ensina a expansão ao plugin; toda palavra correspondente no texto é envolvida automaticamente, enquanto trechos de código e texto de links ficam de fora. Ative ou desative com `markdown.abbreviations`.

*[FOLIO]: Tema de leitura de papel e tinta Starlight Folio
*[WOFF2]: Formato de fonte web comprimido Web Open Font Format 2

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## Reutilize arquivos com @include

Um comentário `@include` é expandido no build para o conteúdo do arquivo de destino. O trecho abaixo é puxado de `./_snippets/sample.ts`, relativo a esta página:

<!-- @include: ./_snippets/sample.ts -->

Três formas são suportadas: o arquivo inteiro, um recorte de linhas com `{10-25}` (qualquer um dos limites pode ser omitido) e um bloco `#region` nomeado, delimitado por marcadores `#region` / `#endregion` no arquivo de destino. Arquivos com extensão de código viram um bloco destacado naquela linguagem; `.md`, `.mdx` e `.txt` são expandidos como texto. Os caminhos são resolvidos estritamente dentro da raiz do projeto; qualquer travessia para fora dela lança erro. Ative ou desative com `markdown.includes`.

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## Amplie imagens e legende figuras

Clique na imagem abaixo para abrir o lightbox nativo `<dialog>`; pressione `Esc` ou clique no fundo para fechar. O zoom se aplica automaticamente a imagens do texto e ignora imagens dentro de links, ícones decorativos, ícones inline minúsculos (32 px ou menos) e qualquer item marcado com `data-no-zoom`.

![Marca Starlight Folio](/favicon.svg)

Para uma legenda numerada, escreva um bloco `<figure>`. O plugin `figureMath` renderiza `$...$` dentro de `<figcaption>`, então fórmulas e rótulos são compostos junto com a imagem:

<figure>
  <img src="/favicon.svg" alt="Marca Starlight Folio" width="96" height="96" />
  <figcaption>Figura 1. A marca Folio; a identidade de Euler $e^{i\pi} + 1 = 0$ é renderizada dentro da legenda.</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## Armadilhas

- Um alvo `@include` ausente ou fora da raiz falha o build com os caminhos de origem e de destino; nunca emite um fragmento vazio silenciosamente.
- `==` dentro de código inline, blocos de código ou fórmulas nunca é tratado como destaque; não espere marcas ali.
- A correspondência de abreviações ignora código e links, e uma definição só dispara em correspondências de palavra inteira no texto.
- Desativar um plugin (`markdown.<name>: false`) deixa sua sintaxe como texto simples, sem afetar os demais.
- Imagens dentro de links não são ampliáveis por design; adicione `data-no-zoom` para excluir qualquer outra imagem.

## Próximos passos

- Construa [tabelas](/pt/writing/tables/) com larguras de coluna inteligentes e células ricas.
- Estilize [blocos de código](/pt/writing/code-blocks/) com doze temas sem JS e cópia dividida.
- Escreva [fórmulas e diagramas](/pt/writing/math/) com MathML nativo e Mermaid.
- Explore os [componentes do Kit](/pt/components/) para contêineres e cartões MDX.