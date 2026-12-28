---
title: Registro de alterações
description: "Requisitos de compatibilidade, novos recursos, mudanças de comportamento e correções incluídos na versão inicial 0.1.0 do starlight-theme-folio."
pubDatetime: 2026-12-01T00:00:00Z
tags: [mudancas, versoes]
---

`v0.1.0` é a primeira versão do `starlight-theme-folio` (versão `0.1.0` no npm), reunindo todo o trabalho desde a extração independente do tema até a sincronização atual do tema e do site de demonstração. As etapas de instalação estão no [guia de instalação](/pt/getting-started/installation/), os campos do front matter na [referência de front matter](/pt/reference/frontmatter/), as variáveis CSS na [referência de tokens CSS](/pt/reference/tokens/) e o documento completo da versão em [changelog/v0.1.0.en.md no GitHub](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.en.md).

## v0.1.0

### Requisitos

- Versão do Node.js compatível com a faixa `engines` do repositório (`>=22.23.4`).
- `astro >=7.0.0 <8` e `@astrojs/starlight >=0.43.0 <1`, com o Starlight configurado com `scopedStyleStrategy: "where"`.
- O tema distribui diretamente o código-fonte em TypeScript e Astro e é montado no array `plugins` do Starlight (`plugins: [folio()]`). Trata-se de um plugin do Starlight e não de uma integração de nível superior do Astro, portanto `astro add` não é o caminho correto de instalação.
- Estender o `docsSchema` do Starlight com `folioSchema` para manter `tocCompact`, `printable`, `watermark`, `copyable`, `cover`, `foldQuestionHeadings` e `contentPassword` no front matter.
- As dependências de par opcionais são necessárias apenas para recursos específicos: `satori`, `@resvg/resvg-js` e `sharp` para imagens de compartilhamento OG, `svgo` para otimização de SVG pós-build e `@modelcontextprotocol/server` para `/mcp` em sites com um adaptador SSR.

### Adicionado

#### Paletas de papel e temas de código sem JS

- Quatro paletas de baixo ofuscamento (`gray`, `green`, `cream`, `dark`) mais rastreamento `system`, superfícies escuras em `#161512` com `theme-color` em `#1d1c18` e uma substituição vazia de `ThemeProvider` para que o script de dois modos do Starlight nunca sobrescreva o estado dos quatro esquemas.
- Varreduras diagonais de tema de 420ms interruptíveis com guardas `transitionSeq` e cancelamento na fase de captura; as transições de vista de raiz fora do tema executam em `0s` enquanto as transformações de elementos compartilhados nomeados permanecem ativas.
- 12 temas Shiki (`folio` por padrão mais 11 predefinições) alternados via variáveis CSS sem re-realce no cliente, além de um botão de cópia dividido para texto simples e saída estilizada em Word/RTF com dimensões de botão estáveis.
#### Tipografia de leitura, fontes e anel de progresso

- `ReaderPrefs` persiste colunas, largura do conteúdo, tamanho da fonte, entrelinha `2.05`, espaçamento de blocos `1.3em`, tema de código e tabelas de 3 estados (`wrap` / `full` / `scroll`), usando listboxes personalizados sem nenhum elemento `<select>` nativo.
- 12 fontes CJK e 8 fontes latinas carregadas por `unicode-range` com WebFonts chinesas fatiadas, além de fontes de fallback do sistema dedicadas para `ja`, `ko` e `zh-TW`.
- Anel de progresso de leitura de rAF único na pílula de TOC do cabeçalho e na linha de título do trilho (anel em celulares, anel mais porcentagem em tablets e desktop), `BlockToc` sem reflow e profundidade padrão de TOC H2–H4.
#### 37 componentes Kit sem framework e solucionador de tabelas

- 37 exports de `starlight-theme-folio/kit`, incluindo `AudioPlayer`, `FileTree` estruturado (`FileTreeFolder` / `FileTreeFile`, mesclagem de substituição de links por campo, códigos de extração), `FuseButton` (contagem regressiva e depois `folio:fuse-confirm`, cancelamento ao clicar novamente ou com `Esc`) e `ButtonGroup`, `CopyPrompt` com o bloco ```` ```prompt ````, `RichTable`, `MindMap` e `Tabs` com links profundos `#hash` de URL.
- Aninhamento arbitrário de contêineres com reentrada de prosa `.folio-prose-slot` e `folio:container-reveal` ao revelar, recolhimento suave de 280ms via `smooth-details` e toast global de cor explícita via `addToast`.
- Um solucionador puro de largura de colunas (`lib/table-layout.ts`) compartilhado por tabelas GFM, `<RichTable>` e a DSL ```` ```table ````, encapsulado uma única vez em `.folio-table-box`.
- Degradação de MDX para Markdown em tempo de build (`build/mdx-degrade.ts`) compartilhada por `/raw`, `llms*.txt` e os corpora MCP.
#### Motor MindMap e marca-d'água unificada

- Motor MindMap em SVG puro com 14 layouts nos blocos ```` ```mindmap ````, `<MindMap />` e o workbench opt-in `/mindmap`, com suporte a JSON, Markdown, XMind, FreeMind, OPML, Mermaid e Draw.io, além de exports SVG/PNG/JPG/PDF e HTML offline.
- Núcleo de marca-d'água compartilhado (`lib/watermark.ts`) na prévia de impressão, no PDF, nos viewports MindMap ao vivo e em cada exportação, com exclusão por página; as importações aplicam listas de permissão de MathML e URL e limites de arquivos compactados.
#### Categorias, busca, respostas e impressão

- Até três níveis de categorias com guardas para páginas sem categoria, agrupamento de múltiplos quadros `categories.groups`, entradas de atalho `links`, `redirectTo` e páginas `/archives` e `/tags` opt-in isoladas por idioma.
- Página `/search` independente no Pagefind 1.6 com índices isolados por idioma, filtros de categoria recursivos com semântica OR e proteção contra resultados obsoletos por token de requisição; os redirecionamentos legados `/docs/...` cobrem todos os prefixos de idioma.
- Recolhimento `<details data-answer>` com controles de cabeçalho de 3 estados e resumos no fim da página, além do shell opt-in de white paper `/print/[...slug]` com tabelas `border-box` em largura total, 3 níveis de imagem e decodificação antecipada de imagens.
#### Dicionários de UI em dez idiomas e espelhos da demonstração

- 10 tabelas de rótulos de UI incluídas (`en`, `zh-CN`, `zh-TW`, `fr`, `es`, `pt`, `ru`, `de`, `ja`, `ko`) com 223 chaves e placeholders correspondentes em cada uma; `zh-tw` e `zh-hant` resolvem para chinês tradicional.
- Site de demonstração em 10 idiomas, cada um com um espelho completo de documentação de 64 páginas, navegação, barra lateral, árvore de categorias e rodapé localizados; as rotas em chinês tradicional usam a chave em minúsculas `zh-tw` com `lang="zh-TW"`. Consulte [internacionalização](/pt/features/i18n/).
#### SEO, GEO, MCP e analytics

- Metadados OG padrão, JSON-LD, `/robots.txt` e `/rss.xml`; imagens de compartilhamento OG opt-in, SVGO pós-build, espelhos `/raw/[...id].md`, menu dividido «Perguntar à IA», exports `llms.txt`, corpora MCP estáticos e `/mcp` em SSR com interceptação de corpos protegidos. Detalhes em [SEO e GEO](/pt/features/seo-geo/) e [Conectar um agente](/pt/ai/connect/).
- Injeção única do script do Umami em tempo ocioso, contadores de visualizações e online no rodapé com uma única busca e sem polling, e visualizações de página virtuais deduplicadas para mudanças de estado do workbench.

### Alterado

- **Contratos visuais e de CSS**: as raízes dos componentes carregam `not-content`; cartões, callouts e acordeões compartilham os filetes `--folio-pill-border` e a sombra `--folio-card-shadow` (removida na impressão); links de texto usam sublinhados tracejados na cor de destaque no hover, enquanto cartões mantêm `text-decoration: none !important`.
- **Regras de autoria**: texto em negrito em `.mdx` usa `<strong>`; callouts usam o nativo `:::note[Title]` ou `<Callout>` do Kit; cada menu suspenso usa `SelectDropdown.astro` em vez de `<select>` nativo.
- **Padrões de matemática e compatibilidade**: MathML nativo sem JS (`perf.katexOutput: "mathml"`) com WOFF2 `Latin Modern Math` embutido e correções de alinhamento `<mtable>`; `compat.colorMixFallback` ativado por padrão; `compat.legacyBrowsers` e `compat.browserNotice` opt-in; `mathmlFallback` carrega estilos do KaTeX somente quando `MathMLElement` está ausente.
- **Desempenho e navegação**: chaves `perf.*` para `prosePatch`, `contentVisibility` e `sidebarLazy` (`/sidebar-data.json` externo proibido em `robots.txt`); barras de rolagem globais de 4px; transições de vista com `toTransitionName(pathname)` e proteção contra nomes duplicados.
- **Arquitetura da demonstração**: arquitetura de informação orientada a tarefas substituindo a galeria de vitrine, e seis cartões de recursos monotemáticos na página inicial, incluindo um cartão independente de LLM e agentes em `/ai/connect/`.

### Corrigido

- SVG da seta de cópia dividida embutido diretamente para corrigir a estilização sobrescrita do ícone; reescritura da anatomia de linhas e da mesclagem de links de `FileTree`; valores precisos do anel de progresso do TOC restaurados em todos os breakpoints.
- Impedido que o script do tema sobrescrevesse as paletas de quatro esquemas com valores de dois modos, e recuperação da coluna lateral condicionada a `html[data-folio-prefs-ready]` para evitar barras laterais SSR vazias.
- Visibilidade de `CopyPrompt` corrigida montando o runtime de cópia do cabeçalho em `[data-folio-copy-prompt]` e vinculando o dimensionamento de seus parágrafos às configurações do leitor; corrigida a instabilidade de layout de `FileTree` e `CopyPrompt` em colunas estreitas e abas.
- Ícones inline de build alterados para `*.svg?raw` para que ícones pequenos não sejam convertidos em URIs de dados que quebram referências `<use>`.
- Problemas entre idiomas corrigidos: chaves de localidade em maiúsculas do chinês tradicional causando rotas aninhadas duplicadas, dois-pontos sem aspas em descrições YAML, rótulos de cabeçalho do `PropsTable` ausentes, texto `<label>` interpretado como JSX nos exemplos em espanhol e russo, 50 âncoras internas quebradas em cada um dos guias de configuração em coreano e russo, prefixos de rotas de impressão em português, vírgulas decimais espanholas no CSS e contagens desatualizadas de 30 componentes ou 90 ícones.

### Início rápido

Instalar o pacote e os peers opcionais de build somente quando necessário:

- Pacote: executar `npm install starlight-theme-folio` (ou `bun add starlight-theme-folio`) em um site Starlight existente.
- Peers opcionais para OG e otimização de SVG: `npm install -D satori @resvg/resvg-js sharp svgo`.
- Montar `folio()` no array `plugins` do Starlight e definir `scopedStyleStrategy: "where"` em `astro.config.mjs`; trechos completos de configuração estão no [Início rápido](/pt/getting-started/quickstart/) e no [README do pacote](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md).
- Rotas opt-in como `/print`, `/mindmap`, `/archives` e `/tags` permanecem desativadas até serem habilitadas em `folio({ ... })`.

### Pull requests mesclados

A primeira versão combina estes pull requests upstream:

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1): guia de contribuidores e templates do GitHub.
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2): extração do pacote de tema independente com dropdowns personalizados e fundamentos de SEO/GEO.
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3): site de demonstração bilíngue e endpoints GEO.
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4): visuais do tema, componentes Kit, extensões de Markdown e melhorias de leitura.
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5): sincronização da demonstração e estilos de página inicial e categorias.
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6): correção da seta de cópia dividida, reescrita do `FileTree` e anel de progresso do TOC.
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7): arquitetura de informação bilíngue da demonstração orientada a tarefas.
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8): oito dicionários de UI adicionais e fallbacks de fontes CJK específicos por escrita.
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9): conexão da demonstração em dez idiomas, oito espelhos de documentação de 64 páginas e verificações de pareamento generalizadas.
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10): nova divisão da grade de recursos da página inicial com um cartão independente de LLM e agentes.

### Verificação

Verificações executadas na branch de release:

- `npm run format:check`, `npm run lint` e `npm run check:docs` (pareamento, tipografia CJK, proteção contra vazamento de respostas, integridade de ícones, zero selects nativos e verificações de descrição) passam.
- `npm run check` (`astro check`) passa com 0 erros e 0 avisos.
- `npm run build` compila 2,260 páginas sem erros e emite `llms.txt` cobrindo 630 documentos; as verificações de fumaça em dez idiomas passam para as rotas de início, guia, componente e impressão.
- `npm pack --dry-run` dentro de `packages/starlight-theme-folio` confirma que `LICENSE`, `THIRD-PARTY-LICENSES.md` e o README do pacote estão incluídos e `node_modules` está excluído. As releases são disparadas manualmente a partir de `.github/workflows/release.yml`.
