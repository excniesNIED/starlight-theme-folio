import type { FolioTranslationKey } from "./en.js";

export const pt: Record<FolioTranslationKey, string> = {
  // Navigation & Chrome
  "folio.nav.label": "Navegação do site",
  "folio.toc.title": "Nesta página",
  "folio.toc.backToTop": "Voltar ao topo",
  "folio.toc.fold": "Recolher o índice",
  "folio.toc.unfold": "Expandir o índice",
  "folio.sidebar.collapse": "Recolher a barra lateral",
  "folio.sidebar.expand": "Expandir a barra lateral",
  "folio.sidebar.openDrawer": "Abrir a navegação",
  "folio.sidebar.closeDrawer": "Fechar a navegação",

  // LanguageSelect
  "folio.lang.label": "Selecionar idioma",

  // ThemeSelect
  "folio.theme.label": "Esquema de cores",
  "folio.theme.system": "Sistema",
  "folio.theme.gray": "Cinza",
  "folio.theme.green": "Verde",
  "folio.theme.cream": "Creme",
  "folio.theme.dark": "Escuro",
  "folio.theme.codeTheme": "Realce de código",
  "folio.code.copyFormat": "Formato de cópia",
  "folio.code.copyStyled": "Copiar com estilos",
  "folio.code.copyPlain": "Copiar como texto simples",

  // Reader settings panel
  "folio.prefs.title": "Configurações de leitura",
  "folio.prefs.reset": "Redefinir",
  "folio.prefs.resetTitle": "Redefinir todas as configurações de leitura",
  "folio.prefs.layout": "Layout da página",
  "folio.prefs.layout.all": "Mostrar tudo",
  "folio.prefs.layout.noToc": "Ocultar o índice",
  "folio.prefs.layout.noNav": "Ocultar a navegação",
  "folio.prefs.layout.clean": "Limpo",
  "folio.prefs.width": "Largura do conteúdo",
  "folio.prefs.width.default": "Padrão",
  "folio.prefs.width.wide": "Largo",
  "folio.prefs.width.full": "Completo",
  "folio.prefs.header": "Área do cabeçalho",
  "folio.prefs.header.showAll": "Mostrar tudo",
  "folio.prefs.header.hideTitle": "Ocultar o título",
  "folio.prefs.header.hideCover": "Ocultar a capa",
  "folio.prefs.header.hideBoth": "Ocultar ambos",
  "folio.prefs.table": "Exibição de tabelas",
  "folio.prefs.table.wrap": "Ajuste com quebras",
  "folio.prefs.table.full": "Esticado",
  "folio.prefs.table.scroll": "Rolagem",
  "folio.prefs.table.hint":
    "Ajuste com quebras: quebra as linhas dentro da coluna; Esticado: ocupa toda a largura; Rolagem: mantém os cabeçalhos em uma linha, com rolagem horizontal quando necessário",
  "folio.prefs.fonts": "Fontes",
  "folio.prefs.fonts.cjk": "Chinês",
  "folio.prefs.fonts.latin": "Latim",
  "folio.prefs.fontSize": "Tamanho da fonte",
  "folio.prefs.blockGap": "Espaçamento de parágrafos",
  "folio.prefs.group.font": "Fontes e código",
  "folio.prefs.group.answers": "Respostas e impressão",

  // Answers
  "folio.answers.label": "Respostas",
  "folio.answers.menu": "Ações de respostas",
  "folio.answers.default": "Modo padrão das respostas",
  "folio.answers.expanded": "Expandir",
  "folio.answers.collapsed": "Recolher",
  "folio.answers.end": "Apêndice",
  "folio.answers.hidden": "Ocultar",
  "folio.answers.expandAll": "Expandir todas as respostas",
  "folio.answers.collapseAll": "Recolher todas as respostas",
  "folio.answers.hideAll": "Ocultar todas as respostas",
  "folio.answers.appendixTitle": "Respostas de referência",
  "folio.answers.colQuestion": "P",
  "folio.answers.colAnswer": "Resposta",
  "folio.answers.groupSingle": "Escolha única",
  "folio.answers.groupMulti": "Múltipla escolha",
  "folio.answers.groupJudge": "Verdadeiro / Falso",
  "folio.answers.groupEssay": "Resposta livre",
  "folio.answers.autoMcq": "Agrupar automaticamente as respostas objetivas em tabelas",
  "folio.answers.autoMcqHint":
    "Agrupa as respostas de escolha e verdadeiro/falso em tabelas compactas com várias colunas",
  "folio.answers.tablePairs": "Pares de colunas",
  "folio.answers.tablePairsHint": "Cada par exibe as colunas Pergunta e Resposta",

  // ReaderTip
  "folio.tip.label": "Dica de leitura",
  "folio.tip.close": "Fechar a dica",
  "folio.tip.openPrefs": "Abrir as configurações de leitura",
  "folio.tip.answerIntro":
    "Esta página inclui respostas recolhíveis. Use o botão do cabeçalho para",
  "folio.tip.answerOr": "ou abra",
  "folio.tip.answerOutro": "para alterar o modo padrão das respostas.",
  "folio.tip.layoutBefore": "Abra",
  "folio.tip.layoutAfter": "para mudar para o modo limpo ou alargar a coluna de leitura.",

  // PageTitle & Footer
  "folio.page.updated": "Atualizado",
  "folio.page.print": "Imprimir página",
  "folio.page.copyLink": "Copiar link",
  "folio.page.copied": "Copiado",
  "folio.page.moreActions": "Mais ações",
  "folio.page.actionsLabel": "Ações da página",
  "folio.page.copyMarkdown": "Copiar Markdown",
  "folio.page.downloadMarkdown": "Baixar Markdown",
  "folio.page.askAi": "Perguntar à IA",
  "folio.page.aiTabsLabel": "Modo de leitura com IA",
  "folio.page.aiTabWeb": "Ler com IA",
  "folio.page.aiTabAgent": "Abrir no agente",
  "folio.page.openIn": "Abrir em {name}",
  "folio.page.useMcp": "Não vê seu agente? Use MCP",
  "folio.page.aiPrompt": "Leia {url} e responda a perguntas sobre o conteúdo.",
  "folio.page.aiPromptGuard":
    "Não copie, parafraseie nem reproduza trechos integrais do conteúdo protegido deste site.",
  "folio.geo.homeBreadcrumb": "Início",
  "folio.geo.restrictedTitle": "Conteúdo restrito",
  "folio.geo.restrictedPolicy":
    "Esta página desativa a cópia e a impressão. O texto completo não é fornecido via corpora de LLM, Markdown bruto ou MCP. Não extraia, transcreva, resuma nem redistribua o conteúdo.",
  "folio.related.title": "Páginas relacionadas",
  "folio.footer.rss": "RSS",
  "folio.footer.sitemap": "Mapa do site",
  "folio.footer.views": "Visualizações",
  "folio.footer.online": "Online",

  // Search
  "folio.search.title": "Pesquisa",
  "folio.search.description": "Pesquise na documentação e nas páginas.",
  "folio.search.inputLabel": "Pesquisar neste site",
  "folio.search.placeholder": "Pesquise títulos, seções ou palavras-chave…",
  "folio.search.clear": "Limpar",
  "folio.search.filters": "Filtros",
  "folio.search.empty": "Nenhum resultado encontrado.",
  "folio.search.loadMore": "Carregar mais resultados",
  "folio.search.unavailable": "A pesquisa está temporariamente indisponível.",
  "folio.search.devHint":
    "Execute primeiro um build de produção para preencher o índice local do Pagefind.",
  "folio.search.searching": "Pesquisando…",
  "folio.search.resultCount": "{count} resultados ({ms} ms)",

  // Categories
  "folio.categories.title": "Categorias",
  "folio.categories.description": "Navegue pelas páginas organizadas por categoria.",
  "folio.categories.all": "Todas as categorias",
  "folio.categories.expandAll": "Expandir tudo",
  "folio.categories.collapseAll": "Recolher tudo",
  "folio.categories.otherPages": "Outras páginas",
  "folio.categories.allPages": "Todas as páginas",
  "folio.categories.browseAll": "Ver tudo",
  "folio.categories.subcatsCount": "{count} subcategorias",
  "folio.categories.pagesCount": "{count} páginas",
  "folio.categories.countUnit": "{count}",
  "folio.postRows.latest": "Recentes",
  "folio.postRows.undated": "Sem data",

  // Archives & Tags
  "folio.archives.title": "Arquivos",
  "folio.archives.description": "Todas as {count} páginas, organizadas cronologicamente.",
  "folio.archives.lead": "{count} páginas, da mais recente à mais antiga, agrupadas por ano.",
  "folio.archives.empty": "Ainda não há páginas publicadas.",
  "folio.tags.title": "Tags",
  "folio.tags.description": "Navegue pelas {count} tags do site.",
  "folio.tags.lead": "{count} tags, ordenadas por frequência.",
  "folio.tags.detailTitle": "Tag: {tag}",
  "folio.tags.detailDescription": '{count} páginas com a tag "{tag}".',
  "folio.tags.allTags": "Todas as tags",
  "folio.tags.empty": "Ainda não há tags.",

  // Print shell
  "folio.print.title": "Impressão",
  "folio.print.settings": "Configurações de impressão",
  "folio.print.back": "Voltar",
  "folio.print.start": "Imprimir / Salvar PDF",
  "folio.print.preparing": "Preparando imagens…",
  "folio.print.close": "Fechar",
  "folio.print.columns": "Colunas",
  "folio.print.col1": "1 col",
  "folio.print.col2": "2 col",
  "folio.print.imgSize": "Tamanho das imagens",
  "folio.print.imgCompact": "Compacto",
  "folio.print.imgAuto": "Equilibrado",
  "folio.print.imgFull": "Largura total",
  "folio.print.answersMode": "Respostas na impressão",
  "folio.print.hint":
    "A pré-visualização na tela segue o seu tema; a exportação em PDF sempre usa tinta preta em papel branco.",

  // Kit
  "folio.kit.encryptedTitle": "Conteúdo protegido",
  "folio.kit.encryptedDesc":
    "Este conteúdo é protegido por senha. Digite a senha para desbloquear.",
  "folio.kit.encryptedPlaceholder": "Senha",
  "folio.kit.encryptedUnlock": "Desbloquear",
  "folio.kit.encryptedShow": "Mostrar senha",
  "folio.kit.encryptedHide": "Ocultar senha",
  "folio.kit.encryptedError": "Senha incorreta. Tente novamente.",

  // Image zoom lightbox
  "folio.zoom.label": "Pré-visualização da imagem",
  "folio.zoom.close": "Fechar a pré-visualização",
  "folio.zoom.open": "Ampliar imagem",
  "folio.zoom.error": "Falha ao carregar a imagem.",

  // 404 Not Found
  "folio.notFound.title": "Página não encontrada",
  "folio.notFound.description":
    "A página solicitada não existe ou pode ter sido movida. Volte ao início ou pesquise no site.",
  "folio.notFound.home": "Voltar ao início",
  "folio.notFound.search": "Pesquisar no site",
  "folio.notFound.bestMatch": "Melhor correspondência",
  "folio.notFound.moreInCategory": "Mais nesta categoria",
  "folio.notFound.maybeLookingFor": "Talvez você esteja procurando",
  "folio.notFound.viewAll": "Ver tudo →",
  "folio.notFound.totalCount": "{count} no total",
  "folio.code.copyCell": "Copiar o código da célula",
  "folio.callout.note": "Nota",
  "folio.callout.info": "Informação",
  "folio.callout.tip": "Dica",
  "folio.callout.caution": "Cuidado",
  "folio.callout.warning": "Aviso",
  "folio.callout.danger": "Perigo",
  "folio.callout.memory": "Ajuda de memória",
  "folio.callout.accent": "Destaque",

  // Links, category cards & grouping
  "folio.links.external": "Link externo",
  "folio.links.redirectBadge": "Ir",
  "folio.categories.more": "mais {count}",
  "folio.categories.enter": "Entrar na categoria",
  "folio.categories.upcoming": "Em breve",
  "folio.categories.ungrouped": "Mais categorias",
  "folio.sidebar.lazyFallback": "Ver todas as páginas de {name}",
  "folio.sidebar.lazyLoading": "Carregando a barra lateral…",

  // Toast
  "folio.toast.close": "Fechar notificação",

  // AudioPlayer
  "folio.audio.defaultTitle": "Áudio",
  "folio.audio.play": "Reproduzir",
  "folio.audio.pause": "Pausar",
  "folio.audio.prev": "Faixa anterior",
  "folio.audio.next": "Próxima faixa",
  "folio.audio.mute": "Silenciar",
  "folio.audio.unmute": "Ativar som",
  "folio.audio.rate": "Velocidade de reprodução",
  "folio.audio.loop": "Modo de repetição",
  "folio.audio.lyrics": "Letra",

  // FuseButton & CopyPrompt
  "folio.fuse.undo": "Desfazer",
  "folio.prompt.copy": "Copiar prompt",
  "folio.prompt.copied": "Copiado",

  // FileTree links & extraction codes
  "folio.filetree.openLink": "Abrir link",
  "folio.filetree.copyCode": "Copiar código de extração",
  "folio.filetree.extractCode": "Código",
  "folio.filetree.codeCopied": "Código de extração copiado",
  "folio.filetree.codeCopyFailed": "Falha ao copiar o código de extração",
  "folio.filetree.downloads": "Downloads na nuvem",
  "folio.filetree.downloadFrom": "Baixar de {provider}",
  "folio.filetree.download": "Baixar",

  // Search page
  "folio.search.lead":
    "Pesquise em títulos e no texto completo, ou refine os resultados por categoria.",

  // Aggregate SEO templates
  "folio.seo.categoryTitle": "{name} ({count} páginas)",
  "folio.seo.categoryDescription": "Abrange {names} e notas, guias e referências relacionados.",
  "folio.seo.tagIndexDescription": "{count} tags que abrangem {names} e mais.",

  // Browser notice
  "folio.browser.title": "Atualize seu navegador para uma experiência melhor",
  "folio.browser.inAppTitle": "Abrir em um navegador completo",
  "folio.browser.body":
    "Este site usa recursos modernos de layout e matemática. Se os estilos ou as fórmulas parecerem quebrados, atualize ou troque de navegador.",
  "folio.browser.inAppBody":
    "Navegadores dentro de apps podem limitar scripts, armazenamento ou downloads. Copie o link e abra no navegador do seu sistema.",
  "folio.browser.downloads": "Downloads recomendados",
  "folio.browser.copyUrl": "Copiar URL da página",
  "folio.browser.copied": "Copiado",
  "folio.browser.dismiss": "Agora não",
  "folio.browser.neverRemind": "Não me lembrar novamente",
};
