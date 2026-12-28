<p align="center">
  <img src="./assets/cover.png" alt="Ilustração editorial da capa do Folio" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <a href="zh-CN.md">简体中文</a> | <a href="zh-TW.md">繁體中文</a> | <a href="fr.md">Français</a> | <a href="es.md">Español</a> | <strong>Português</strong> | <a href="ru.md">Русский</a> | <a href="de.md">Deutsch</a> | <a href="ja.md">日本語</a> | <a href="ko.md">한국어</a>
</p>

> Um tema de leitura com estética de papel e tinta e um framework de documentação de alto desempenho para o Astro Starlight. 4 paletas de papel, fontes CJK e latinas isoladas, fórmulas matemáticas sem JavaScript, impressão em papel branco, um workbench de MindMap em SVG puro e 37 componentes MDX sem framework.

Um site Folio combina uma interface em 10 idiomas com o modelo de plugins do Starlight. Demonstração ao vivo: [folio.hxcn.dev](https://folio.hxcn.dev/) | Código do pacote: [packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md).

## Recursos

- **4 paletas de papel e 12 temas de código sem JavaScript**: esquemas cinza, verde, creme e escuro seguem a preferência do sistema ou uma escolha manual, com uma transição de tema de 420ms que pode ser interrompida. O realce de código inclui 12 temas Shiki alternados por variáveis CSS, sem re-renderizar a página, além de um botão dividido de cópia para texto simples e saída estilizada em Word/RTF.
- **Fontes isoladas, configurações do leitor e matemática sem JavaScript**: 12 predefinições de fontes CJK e 8 latinas são carregadas por `unicode-range`, com fontes alternativas do sistema para japonês, coreano e chinês tradicional. Os leitores ajustam colunas, largura do conteúdo, tamanho da fonte, espaçamento e tabelas de 3 estados; as fórmulas são compiladas em MathML nativo com uma fonte matemática incluída e sem script KaTeX no cliente.
- **Árvores de categorias, busca, arquivos e tags**: até três níveis de categorias com uma verificação em tempo de build que impede páginas sem categoria, agrupamento de múltiplos quadros com `categories.groups` e entradas de atalho em `links`. A página independente `/search` usa o Pagefind 1.6 com índices isolados por idioma, filtros recursivos de categoria e proteção contra resultados desatualizados; `/archives` e `/tags` são opcionais e isolados por idioma.
- **Respostas recolhidas, impressão em papel branco e marcas d'água unificadas**: blocos `<details data-answer>` ficam recolhidos por padrão e abrem por um botão no cabeçalho, com uma tabela resumo no fim da página. O shell opcional `/print/...` imprime em preto sobre branco com tabelas de largura total e três tamanhos de imagem, compartilhando uma marca d'água configurável com as prévias e exportações do MindMap.
- **Motor de MindMap em SVG puro**: 14 layouts renderizam inline por blocos ```` ```mindmap ```` ou `<MindMap />`, e um workbench de tela cheia `/mindmap` opcional edita, importa e exporta JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io, SVG, PNG, JPG, PDF e HTML interativo offline com fontes e marcas d'água incorporadas.
- **37 componentes Kit sem framework**: `AudioPlayer`, `FileTree` com nós estruturados de pastas e arquivos, `FuseButton` com desfazer por contagem regressiva, `ButtonGroup`, `CopyPrompt`, `RichTable`, `Tabs`, `Callout` e outros são importados diretamente no MDX e podem ser aninhados livremente. GFM, `RichTable` e a DSL ```` ```table ```` compartilham um único solucionador de largura de colunas, e cada componente degrada para Markdown puro em `/raw`, `llms.txt` e nos corpora MCP.
- **Interface em 10 idiomas**: dicionários de rótulos incluídos cobrem inglês, chinês simplificado, chinês tradicional, francês, espanhol, português, russo, alemão, japonês e coreano (223 chaves por idioma com placeholders correspondentes). Sobrescritas de componentes, shells de tela cheia e rotas como `/search` e `/categories` leem das mesmas tabelas.
- **Controles de SEO, GEO, MCP e desempenho**: metadados OG, JSON-LD, `/robots.txt` e `/rss.xml` vêm ativados por padrão; espelhos em Markdown puro, o menu dividido `Perguntar à IA`, exportações `llms.txt` e ferramentas `/mcp` opcionais são ativados sob demanda. Opções `perf.*` e `compat.*` ajustam o custo de renderização e os fallbacks para navegadores legados, e contadores Umami opcionais são buscados uma vez na entrada, sem polling.

## Início rápido

Instale o pacote do tema a partir do npm em um projeto Starlight:

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

Monte o Folio dentro do array `plugins` do Starlight (o Folio é um plugin do Starlight, não uma integração de nível superior do Astro):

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

Estenda o schema da coleção de documentação para preservar os campos de front matter do Folio:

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

## Exportações do pacote

- `starlight-theme-folio`: exportação padrão do plugin Starlight e funções auxiliares compartilhadas de execução.
- `starlight-theme-folio/schema`: extensão `folioSchema` de front matter para coleções de documentação do Starlight.
- `starlight-theme-folio/kit`: todos os 37 componentes MDX a partir de uma única exportação barrel.
- `starlight-theme-folio/i18n`: as dez tabelas de rótulos de idiomas mais os auxiliares `folioT` e `getFolioLabels`.
- `starlight-theme-folio/categories` e `starlight-theme-folio/locale`: auxiliares de árvore de categorias e resolução de idioma usados por páginas personalizadas.
- `starlight-theme-folio/print` e `starlight-theme-folio/print.css`: exportações do shell independente de impressão em papel branco.
- `starlight-theme-folio/build`: auxiliares de build para imagens OG, `llms.txt`, corpus MCP, otimização de SVG e compatibilidade de CSS.

## Estrutura do repositório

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

## Documentação e links

- Site de demonstração ao vivo: [https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- Guia de instalação: [docs/user/installation.en.md](../docs/user/installation.en.md)
- Guia de configuração: [docs/user/configuration.en.md](../docs/user/configuration.en.md)
- Referência de opções: [docs/reference/options.en.md](../docs/reference/options.en.md)
- Tokens de CSS: [docs/reference/tokens.en.md](../docs/reference/tokens.en.md)
- Contratos dos subsistemas: [docs/subsystems/index.en.md](../docs/subsystems/index.en.md)
- Guia de implantação do MCP: [docs/user/mcp-deployment.en.md](../docs/user/mcp-deployment.en.md)
- Fluxo de contribuição e release: [CONTRIBUTING.md](../CONTRIBUTING.md)

## Status e releases

- O pacote do tema está em `packages/starlight-theme-folio/` na versão `0.1.0` e está preparado para sua publicação inicial no npm.
- As releases são gerenciadas pelo Changesets (`.changeset/`) e por `.github/workflows/release.yml` (`workflow_dispatch` manual). `main` é o branch de origem das releases do tema; `demo` hospeda o site de demonstração em 10 idiomas.
- As peer dependencies opcionais de build (`satori`, `@resvg/resvg-js`, `sharp`, `svgo`) e a peer dependency opcional do servidor MCP (`@modelcontextprotocol/server`) só precisam ser instaladas quando esses recursos são ativados.

## Licença

Distribuído sob a [licença MIT](../LICENSE). Os avisos e licenças de recursos de terceiros estão listados em [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md).
