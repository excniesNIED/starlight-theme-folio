---
title: Tokens de design
description: "Construído sobre uma base visual de papel e tinta, cada cor, raio, curva de aceleração e altura de controlo é exposto como variável CSS sob o prefixo --folio-. Sobrescreva variáveis em vez de seletores."
pubDatetime: 2026-12-27T00:00:00Z
tags: [referencia, tokens]
printable: true
---

## Cor

| Variável | Função | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | Fundo da página | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | Fundo de cartões, painéis e blocos de código | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | Texto principal | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | Texto secundário | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | Bordas e divisores | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | Ligações, item atual, ênfase | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | Texto sobre a cor de destaque | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

Os quatro esquemas de destaque alternam por `html[data-theme]` e mapeiam para `--sl-color-*`; os três esquemas claros partilham `html[data-mode="light"]` para manter barras de deslocação, superfícies de navegação e fundos de código inline com um aspeto uniformemente claro. O modo escuro define também 8 tokens translúcidos de marca-texto (`--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}`) e uma seleção `::selection` de alto contraste (acompanhada de tons pastel no modo claro).

## Raios, aceleração e dimensões

| Variável | Predefinição | Função |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | Código inline, kbd |
| `--folio-radius-sm` | `6px` | Botões, campos, itens de menu |
| `--folio-radius-md` | `8px` | Cartões, painéis suspensos, tabelas |
| `--folio-radius-lg` | `12px` | Cartões grandes, blocos de resposta |
| `--folio-radius-xl` | `16px` | Painéis popover e molduras grandes |
| `--folio-radius-full` | `9999px` | Etiquetas em pílula e botões circulares de envio |
| `--folio-radius-control` | `8px` | Raio comum dos controlos de cabeçalho (ReaderPrefs, ThemeSelect, LanguageSelect, Search, Drawer) |
| `--folio-radius-menu` | `8px` | Raio da superfície dos menus suspensos |
| `--folio-radius-menu-item` | `6px` | Raio dos itens aninhados, combinado com menus de 8px |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Transições de abertura e do indicador deslizante |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Transições simétricas de alternância |
| `--folio-ctrl-h` | `2.25rem` (`1.875rem` em telemóvel) | Altura comum dos controlos de cabeçalho |
| `--folio-doc-font-size` | `12pt` | Nível de tamanho do texto principal |
| `--folio-doc-line-height` | `2.05` | Altura de linha predefinida do texto principal |
| `--folio-doc-block-gap` | `1.3em` | Nível de espaçamento entre parágrafos (índice de predefinição `5`) |

## Sombras, bordas de pílula e hover de ligações de texto

Pílulas e cartões partilham um conjunto de tokens de sombra de papel e tinta definido em `:root` (escuro por predefinição) e `:root[data-mode="light"]`:

| Variável | Escuro predefinido (`:root`) | Esquemas claros (`:root[data-mode="light"]`) | Função |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)` (derivado da escala de cinzentos clara) | Cor de borda de pílulas e cartões de categoria (mosaicos `CategoryCard`, cápsulas de etiquetas) |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | Sombra leve de pílulas e botões: botões autónomos (`.folio-q-btn`), `ButtonGroup` (`.folio-btn-group`) e cápsulas de categoria |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)` (herda a sobrescrita clara) | Alias de elevação para superfícies de cartão, partilhado por contentores de cartões e blocos recolhíveis |

`--folio-card-shadow` aplica-se a:

- Cartões e contentores do kit: `.folio-card` (`Card`, `LayerCard`, etc.), cartões de ligação (`a.folio-github-card`, `a.folio-bili-card` e `.sl-link-card` de `LinkCard`), itens de acordeão `.kit-accordion-item`, superfícies de cartão e mosaicos `CategoryCard` / `CategorySubTree`.
- Avisos e respostas recolhíveis: `.folio-callout` em `styles/callout.css` (junto com os avisos `aside` do Starlight) e blocos de resposta em `styles/answers.css`.
- Listas de conteúdo e cartões de navegação: cartões de linha em `PostRows.astro`, paginação anterior/seguinte `.pagination-links` (`styles/chrome.css`), painel de artigos relacionados `.folio-related__card` (`RelatedPosts.astro`) e cartão da grelha de categorias 404 `.folio-404-cats__grid-card`.
- Dentro de `ButtonGroup`, a sombra própria de cada botão filho é explicitamente anulada (`box-shadow: none !important`) para que apenas a moldura exterior do grupo projete `--folio-pill-shadow`.
- **A impressão remove todas as sombras**: sob `@media print`, `.folio-card`, `.folio-callout`, `.kit-accordion-item`, os cartões de ligação, os blocos de resposta, `.folio-q-btn` e `.folio-btn-group`, `.pagination-links`, `.folio-related__card`, `.folio-404-cats__grid-card` e os invólucros de tabela `.folio-table-box` forçam todos `box-shadow: none !important`.

Convenção de hover para ligações de texto simples (`styles/chrome.css`): as ligações de navegação textual e do índice recebem em `:hover` a tinta de destaque `color: var(--sl-color-text-accent)` e um sublinhado tracejado `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px` sobre um fundo `transparent`.

- Seletores abrangidos: `.folio-site-nav a`, `.sidebar-content a`, `.folio-toc-item` e `.folio-htoc-list a` inativos, `a.folio-footer-link` e `a.folio-footer-brand`.
- As ligações em cartão (artigos relacionados `.folio-related__link`, categorias 404 `.folio-404-cats__link`) aplicam o mesmo sublinhado tracejado (deslocamento de 4px) apenas ao nó de texto interno `.folio-related__name` / `.folio-404-cats__name`, nunca à moldura exterior do cartão.
- **Exclusões**: ligações da página atual (`[aria-current="page"]` ou `.current`), itens ativos do índice (`[data-folio-active="true"]` / `[aria-current="true"]`), botões e botões de ícone, pílulas/etiquetas e ligações de ícone inline nunca recebem este tratamento de hover. Personalize sobrescrevendo tokens de cor como `--folio-accent`, sem alterar o estilo tracejado partilhado nem o deslocamento de 4px.

## Ilustrações

| Variável | Predefinição | Função |
| --- | --- | --- |
| `--art-field` | Família de destaque do cartão | Campo de cor por toda a área, escurecido entre 8 e 12 pontos de luminosidade no modo escuro |
| `--art-carrier` | `#faf9f5` | Forma portadora em marfim (entre 55 e 80 % da área da tela) |
| `--art-ink` | `#141413` | Traços e pontos sólidos quase negros |

As ilustrações seguem uma convenção geométrica de três camadas: um fundo `--art-field` por toda a área, uma forma marfim `--art-carrier` e um traçado quase negro `--art-ink` construído apenas com as primitivas `path`, `rect` e `circle` em três espessuras de traço, com todos os preenchimentos e contornos ligados a `var(--art-*)` para que o modo escuro se adapte automaticamente.

## Tipografias

| Variável | Função |
| --- | --- |
| `--folio-font-cjk` | Pilha de fontes chinesas ativa |
| `--folio-font-latin` | Pilha de fontes ocidentais ativa (isolamento estrito por `unicode-range` latino, sem palavra-chave de família genérica) |
| `--folio-font-mono` | Pilha monoespaçada, fixa para código e kbd |
| `--sl-font` | Resultado combinado: `var(--folio-font-latin), var(--folio-font-cjk), generic fallback` (fallback genérico) |
| `--folio-print-font-body` | Função tipográfica do corpo de texto no modo de impressão (derivada das preferências ativas) |
| `--folio-print-font-heading` | Função tipográfica dos títulos no modo de impressão |
| `--folio-print-font-ui` | Função tipográfica da barra de ferramentas, controlos e metadados no modo de impressão |
| `--folio-print-font-mono` | Função monoespaçada dos blocos de código e `<kbd>` no modo de impressão |

## Atributos de estado

| Atributo | Valores | Efeito |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | Seleciona a paleta |
| `html[data-mode]` | `light` / `dark` | Semântica derivada; os componentes não devem fixá-la em código |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | Disposição das colunas |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | Visibilidade do título e da faixa de capa |
| `html[data-folio-width]` | `wide` / `full` | Largura do conteúdo |
| `html[data-folio-columns]` | `left right` / `left` / `right` / vazio | Colunas laterais atualmente visíveis |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / vazio | Colunas ocultas que reservam espaço na grelha |
| `html[data-folio-drawer]` | `yes` | Ativa a gaveta popover nativa de secretária quando a barra lateral está oculta |
| `html[data-folio-mobile-nav]` | `open` | Estado aberto da gaveta móvel (`<50rem`), que contorna as particularidades do Popover do iOS Safari |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | Modo de apresentação de tabelas no texto em três estados (predefinição `wrap`) |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | Fonte chinesa, 12 opções (predefinição `hei`) |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | Fonte ocidental, 8 opções (predefinição `mono`) |
| `html.answers-hidden` | classe booleana | Oculta o corpo das respostas |
| `html.folio-sidebar-collapsed` | classe booleana | Estado recolhido da barra lateral em secretária |

## Chaves de armazenamento

| Chave | Valores | Função |
| --- | --- | --- |
| `folio-theme` | iguais a `data-theme`, mais `system` | Escolha do tema |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | Disposição das colunas |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | Visibilidade da área de cabeçalho |
| `folio-reader-width` | `default` / `wide` / `full` | Largura do conteúdo |
| `folio-reader-font` | `0`–`9` | Índice da predefinição de tamanho de fonte |
| `folio-reader-gap` | `0`–`9` | Índice da predefinição de espaçamento entre parágrafos (predefinição `5` = `1.3em`) |
| `folio-table-mode` | `wrap` / `full` / `scroll` | Modo de apresentação de tabelas (ajustar e quebrar linha / esticar / deslocação horizontal) |
| `folio-font-cjk` | identificador de fonte | Escolha da fonte chinesa |
| `folio-font-latin` | identificador de fonte | Escolha da fonte ocidental |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | Estado predefinido das respostas |
| `folio-print-auto-mcq` | `0` / `1` | Agrupamento automático de perguntas objetivas em tabela |
| `folio-print-table-pairs` | `1`–`5` | Pares de colunas de tabelas lado a lado |
| `folio-print-img-size` | `compact` / `auto` / `full` | Preferência de tamanho de imagem na impressão, em três níveis |
| `folio-sidebar-collapsed` | `0` / `1` | Preferência de barra lateral recolhida |
| `folio-toc-folded` | `0` / `1` | Preferência de índice da coluna direita recolhido |
| `folio-search-back` | URL (`sessionStorage`) | A pesquisa de cabeçalho regressa ao último resultado |
| `folio-lang` | código de locale (ex. `en` / `zh`) | Preferência de idioma (gravada apenas na escolha explícita) |
| `umami.disabled` | `"1"` | Desativa os dois scripts de rastreio Umami do rodapé e os pedidos à API de partilha |

Os nomes das chaves são um contrato público assim que publicados; renomeá-los exige uma nota de migração.
