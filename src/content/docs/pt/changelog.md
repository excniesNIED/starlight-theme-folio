---
title: Registro de alterações
description: "Histórico de desenvolvimento não publicado, mudanças incompatíveis, notas de migração e documentação relacionada do starlight-theme-folio."
pubDatetime: 2026-12-01T00:00:00Z
tags: [mudancas, versoes]
---

Todas as mudanças notáveis do `starlight-theme-folio` ficam reunidas em `[Não publicado]` enquanto o pacote estiver em pré-lançamento (`0.1.0` ainda não foi publicado no npm).

## [Não publicado]

### Adicionado

- **Pacote independente e sistema de tema papel e tinta**:
  - Extração de `starlight-theme-folio` com exports de subrotas `.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, `./locale`, `./i18n` e `./build`.
  - Quatro esquemas papel e tinta de baixo ofuscamento (`gray`, `green`, `cream`, `dark` calibrado em `#161512` com `theme-color: #1d1c18`), sincronização `system`, varreduras diagonais de View Transition e uma substituição vazia de `ThemeProvider` para que o script de dois modos do Starlight nunca sobrescreva temas de quatro esquemas.
  - Construção de `ReaderPrefs` (layout de colunas, recuperação da largura do conteúdo, visibilidade do cabeçalho, exibição de tabelas em 3 estados, fontes CJK e latinas independentes, tema de destaque de código, tamanho da fonte, entrelinha de prosa `2.05` e espaçamento padrão de bloco `1.3em`) e substituições da casca (`Head`, `Header`, `Sidebar` recolhível, `PageFrame`, `MobileMenuToggle`, `BlockToc` sem reflow com `tocCompact`, paralaxe de capa em `PageTitle`, `MarkdownContent`, `ReaderTip`, `Pagination`, `RelatedPosts` e `Footer` 2×2).
- **12 temas de código Shiki sem JS e botão de cópia dividido**:
  - Motor semântico de temas Shiki (`styles/code-themes.css`) com o tema de código padrão `folio` alinhado à paleta e mais 11 temas Shiki selecionados, alternáveis em `ThemeSelect` e `ReaderPrefs` via propriedades CSS puras, sem nenhuma recoloração JS no cliente.
  - Controles de cópia do Expressive Code atualizados para um botão dividido com suporte aos modos de cópia `styled` (HTML de texto rico Word/RTF) e `plain`.
- **Motor MindMap em SVG puro, ambiente `/mindmap` e `FullscreenShell`**:
  - Adição de `components/FullscreenShell.astro` para espaços de trabalho em tela cheia independentes e roteamento opcional do ambiente `mindmap: true` (`/mindmap`).
  - Motor MindMap em SVG puro (`lib/mindmap/`, `<MindMap />` e blocos ```` ```mindmap ```` em HAST puro com middleware de desenvolvimento do Vite em memória e emissão em `outDir/mindmap-data/*.json`, sem poluir `public/`) com 14 layouts, edição em linha, guardas de IME CJK, arrastar e soltar, busca, nós de fórmula/código/imagem/mapa aninhado, 8+ formatos de importação e exportação (JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io) e exports fiéis à visualização em SVG, PNG, PNG transparente, JPG, PDF, PDF vetorial e HTML interativo offline com fontes embutidas.
- **Marca-d'água configurável unificada (`watermark`)**:
  - Núcleo único de renderização de marca-d'água (`lib/watermark.ts`) com suporte a `title`, `description`, `color` / `darkColor`, `opacity` / `darkOpacity`, `angle`, `titleFont` / `descriptionFont`, `layout` (`auto` / `center` / `tile`) e chaves por destino, compartilhado pela visualização `/print/` e PDF, pelos canvases MindMap ao vivo, pelos exports SVG/PNG/JPG/PDF e pelo HTML offline (incluindo seu export SVG dentro do visualizador), com exclusão por página via `watermark: false`.
- **30 componentes Kit sem framework e aninhamento arbitrário de contêineres**:
  - Entrega de 30 componentes MDX de `starlight-theme-folio/kit`: `RichTable`, `Row`, `Cell`, `Columns`, `Column`, `Callout`, `Card`, `MindMap`, `SelectDropdown` (menu de posição fixa que se abre para cima automaticamente e modo somente ícone), `Tabs`, `TabItem` (link direto por `#hash` de URL e notificações de contêiner oculto `folio:container-reveal`), `Steps`, `FileTree`, `CardGrid`, `CodeBlock` (simples, multiaba, `compact`), `Timeline`, `Accordion`, `AccordionItem` (com `exclusive` aninhado restrito ao escopo), `Preview`, `PropsTable`, `Badge` (incluindo `variant="ink"`), `Kbd`, `Icon`, `LinkCard`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo`, `EncryptedContent` e `McpExample`.
  - Reentrada unificada de `.folio-prose-slot`, isolamento das tonalidades `--folio-cell-bg` e `--folio-surface-bg` e movimento fluido de popovers em todo o site (`lib/popover-manager.ts`, zero elementos `<select>` nativos).
- **Extensões Markdown e tabelas inteligentes**:
  - DSL de tabela em nível de bloco ```` ```table ```` em HAST puro (`remark-table`), layout inteligente de tabelas (`rehype-table-layout` com `.folio-table-wrap`, modos ajustado/fixo/denso, dicas de quebra `<wbr>` e alinhamento de `rowspan`), `remark-includes`, 8 marcadores de destaque (`remark-marker` com aliases semânticos), `remark-abbreviations` acessível por toque e teclado, `remark-code-tabs`, `rehype-image-zoom`, `rehype-figure-math`, `remark-mermaid`, `rehype-card-grid` e `rehype-image-attrs`.
  - Padrão de `perf.katexOutput` alterado para `"mathml"` nativo sem JS, com WOFF2 `Latin Modern Math` incluído (`styles/mathml.css`) e exclusão de `.katex-mathml` e `math annotation` no Pagefind.
- **Navegação, descoberta e impressão**:
  - Linhas do tempo `/archives` opcionais, páginas temáticas `/tags` e `/tags/[tag]`, `PostRows` com datas fixas e divisores verticais, `/categories` multinível com verificações `onUncategorized` em tempo de build, `/search` do Pagefind 1.6 isolado por idioma, vitrine bilíngue `/about` e previsão de URL 404 (`lib/url-prediction.ts`) com selos `ink` de «Melhor correspondência» condicionados pela confiança e `pathAliases`.
  - Recolhimento `<details data-answer>`, controles de cabeçalho em 3 estados, apêndices no fim da página e exportação independente em papel branco `/print/[...slug]` com decodificação antecipada de imagens (`waitForPrintImages`), tabelas de impressão em largura total, dimensionamento de imagem de impressão em 3 níveis (`compact` / `auto` / `full`) e guardas de conflito de rota.
- **SEO, GEO, MCP, analytics Umami de uma única requisição e portas de qualidade**:
  - SEO de cabeçalho ativo por padrão, JSON-LD, `/robots.txt`, `/rss.xml` e `/raw/[...id].md` opcional (com degradação de MDX para Markdown sem dependências via `build/mdx-degrade.ts` em `/raw`, `llms*.txt` e MCP), menus divididos «Perguntar à IA» no PageTitle, suítes `llms.txt`, geradores de corpus MCP (`catalog.js` / `bodies.js`) com guia de auto-hospedagem em 12 plataformas e guardas de IA/MCP para conteúdo protegido (`lib/ai-prompts.ts`).
  - `footer.analytics` com estatísticas Umami de uma única requisição na entrada (`cacheTtlMs: 0`, sem sondagem em segundo plano, exibindo `Views` e visitantes `Online` da última hora), `scheduleFolioAnalytics` compartilhado entre `Footer.astro` e `FullscreenShell.astro`, relatório de visualizações de página virtuais (`trackFolioPageview` ligado às mudanças de consulta do ambiente MindMap) e supressão com `localStorage["umami.disabled"] === "1"`.
  - Cabeçalhos CDN em camadas `public/_headers` e controle `check:docs` de 6 portas (`check:i18n`, `check:cjk`, `check:answers`, `check:icons` em 90 SVGs, `check:select` e `check:desc`) apoiado em `AGENTS.md`.

### Alterado

- **Fontes padrão e isolamento Unicode**: CJK padrão em `hei` (Heiti) e latino em `mono` (Monospace) via IDs padrão explícitos; isolamento estrito `LATIN_UNICODE_RANGE` em todas as faces latinas e migração das 4 WebFonts CJK (`wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) para folhas de estilo CDN fatiadas sob demanda com `cn-font-split` (zero requisições externas de fonte na carga inicial).
- **Menus suspensos personalizados e indicador ativo unificado**: substituição do seletor de idioma `<select>` nativo do Starlight por um menu suspenso personalizado `LanguageSelect` somente com ícone e unificação de `ThemeSelect`, `LanguageSelect`, `SelectDropdown` e seletores do ReaderPrefs no trilho de destaque esquerdo compartilhado `.folio-menu-option`.
- **Gaveta móvel, cartões, paginação e posts relacionados**: reescrita da gaveta móvel `<50rem` via `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` (`data-folio-mobile-nav="open"` + `inert` em `.main-frame`), atualização de `CardGrid` e `/categories` para layouts multicoluna adaptativos (`column-count: 2/3`), atualização de `Pagination` e `RelatedPosts` para grades bordejadas de 2 colunas em quadro único com pontuação IDF híbrida e pareamento de alturas em tempo de build, e atribuição padrão do rodapé para `Starlight Folio` com suporte à rede X.
- **Documentação e posicionamento**: alinhamento dos READMEs, da descrição do pacote, de `/about` e da página inicial em torno da leitura em papel e tinta associada a um framework de documentação Starlight de alto desempenho; aposentadoria dos rascunhos antigos de roteiro após migrar os contratos duráveis para a documentação de subsistemas e de referência.

### Corrigido

- **BlockTOC e View Transitions**: correção de 5 problemas do `BlockToc` (alinhamento de níveis de título padrão em H2–H4, linhas-guia de salto de nível, acompanhamento ativo na rolagem, persistência da dobra e limpeza do ClientRouter), guardas contra duplicação de `view-transition-name` na mesma página em `CategoryCard` e `PostRows`, sincronização dos atributos de fonte `data-folio-default-*` / `data-folio-valid-*` em `astro:before-swap` e correção das chaves `dataset` de 404 estáticos com hífen seguido de dígito.
- **Impressão, tabelas e contêineres aninhados**: tabelas forçadas em largura total na visualização de impressão, correção do colapso de `rowspan` no `rehype-table-layout`, calibração da calha vertical da linha do tempo de impressão (`left: 0.25rem`), respeito de `[hidden]` em `.folio-prefs-section` e `.print-control`, remoção do `.is-active` obsoleto em `.print-answers-appendix`, correção da renderização do Mermaid em abas ocultas via `folio:container-reveal` e correção do vazamento de escopo em `<Accordion exclusive>` aninhado.
- **Ícones da barra de ferramentas e recursos**: remoção das substituições concorrentes de especificidade de `.folio-code-toolbtn svg`, correção do travamento por duplo clique na cópia do `Mermaid` com timers `WeakMap`, adição de `Icon.eyeOff` + `aria-pressed` ao `EncryptedContent`, proteção do `assetsInlineLimit` do Vite para que sprites SVG nunca sejam embutidos em URIs `data:` e declaração explícita das dependências de execução (`shiki`, `fflate`, `hast-*`, `unist-*`).

### Mudanças incompatíveis

- **Namespace `--folio-*` limpo e base de plataforma**: exige Astro 7 (`>=7.0.0 <8`), `@astrojs/starlight >=0.43.0 <1`, `scopedStyleStrategy: "where"`, e usa identificadores `--folio-*` / `folio-*` / `data-folio-*` em todos os estilos, atributos e chaves de armazenamento.
- **`perf.prosePatch` e validação estrita de fontes**: usa `perf.prosePatch` (`"off" | "warn" | "apply"`, padrão `"warn"`), e famílias `fonts` personalizadas não embutidas lançam erro na inicialização, a menos que `woff2` ou `stylesheet` seja fornecido.
- **Caráter opcional do esquema `printable` e `footer.analytics` nativo**: `folioSchema` define `printable: z.boolean().optional()`, de modo que apenas `printable: false` ou `copyable: false` explícitos disparam as guardas de IA/MCP para conteúdo protegido; `footer.analytics` substitui wrappers `Footer` personalizados para rastreamento Umami.

### Notas de migração

1. Confirme que `astro.config.mjs` define `scopedStyleStrategy: "where"` e `markdown: { processor: unified({}) }` ao usar os plugins Markdown do Folio.
2. Garanta que `src/content.config.ts` estenda o esquema do Starlight com `docsSchema({ extend: folioSchema })`.
3. Mova qualquer configuração personalizada do wrapper `Footer` do Umami (`websiteId`, `shareUrl`, `scripts`) para `folio({ footer: { analytics } })`.
4. Garanta que as entradas WebFont personalizadas em `fonts` incluam `woff2` ou `stylesheet`, e defina `fonts.default` explicitamente se preferir Songti + Serif a Heiti + Monospace.
5. Atualize os links antigos `/docs/roadmap/` para `/changelog/` ou `/docs/subsystems/`.

### Documentação relacionada

- [Instalação e configuração do esquema](/pt/docs/user/installation/)
- [Referência de opções](/pt/getting-started/configuration/)
- [Tokens de design](/pt/docs/reference/tokens/)
- [Contratos de subsistemas](/pt/docs/subsystems/)
- [Mapa do repositório](/pt/docs/develop/repo-map/)
- [Verificação e benchmarks](/pt/docs/develop/testing/)
- [Guia de auto-hospedagem do MCP (12 plataformas)](/pt/docs/user/mcp-deployment/)
