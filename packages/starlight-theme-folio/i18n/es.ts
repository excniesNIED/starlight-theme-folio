import type { FolioTranslationKey } from "./en.js";

export const es: Record<FolioTranslationKey, string> = {
  // Navigation & Chrome
  "folio.nav.label": "Navegación del sitio",
  "folio.toc.title": "En esta página",
  "folio.toc.backToTop": "Volver arriba",
  "folio.toc.fold": "Contraer el índice",
  "folio.toc.unfold": "Expandir el índice",
  "folio.sidebar.collapse": "Contraer la barra lateral",
  "folio.sidebar.expand": "Expandir la barra lateral",
  "folio.sidebar.openDrawer": "Abrir la navegación",
  "folio.sidebar.closeDrawer": "Cerrar la navegación",

  // LanguageSelect
  "folio.lang.label": "Seleccionar idioma",

  // ThemeSelect
  "folio.theme.label": "Esquema de color",
  "folio.theme.system": "Sistema",
  "folio.theme.gray": "Gris",
  "folio.theme.green": "Verde",
  "folio.theme.cream": "Crema",
  "folio.theme.dark": "Oscuro",
  "folio.theme.codeTheme": "Resaltado de código",
  "folio.code.copyFormat": "Formato de copia",
  "folio.code.copyStyled": "Copiar con estilos",
  "folio.code.copyPlain": "Copiar como texto sin formato",

  // Reader settings panel
  "folio.prefs.title": "Configuración de lectura",
  "folio.prefs.reset": "Restablecer",
  "folio.prefs.resetTitle": "Restablecer toda la configuración de lectura",
  "folio.prefs.layout": "Disposición de la página",
  "folio.prefs.layout.all": "Mostrar todo",
  "folio.prefs.layout.noToc": "Ocultar el índice",
  "folio.prefs.layout.noNav": "Ocultar la navegación",
  "folio.prefs.layout.clean": "Limpio",
  "folio.prefs.width": "Ancho del contenido",
  "folio.prefs.width.default": "Predeterminado",
  "folio.prefs.width.wide": "Amplio",
  "folio.prefs.width.full": "Completo",
  "folio.prefs.header": "Zona de encabezado",
  "folio.prefs.header.showAll": "Mostrar todo",
  "folio.prefs.header.hideTitle": "Ocultar el título",
  "folio.prefs.header.hideCover": "Ocultar la portada",
  "folio.prefs.header.hideBoth": "Ocultar ambos",
  "folio.prefs.table": "Visualización de tablas",
  "folio.prefs.table.wrap": "Ajuste con saltos",
  "folio.prefs.table.full": "Extendido",
  "folio.prefs.table.scroll": "Desplazamiento",
  "folio.prefs.table.hint":
    "Ajuste con saltos: divide las líneas dentro de la columna; Extendido: ocupa todo el ancho; Desplazamiento: mantiene los encabezados en una sola línea, con desplazamiento horizontal cuando sea necesario",
  "folio.prefs.fonts": "Fuentes",
  "folio.prefs.fonts.cjk": "Chino",
  "folio.prefs.fonts.latin": "Latín",
  "folio.prefs.fontSize": "Tamaño de fuente",
  "folio.prefs.blockGap": "Espaciado de párrafos",
  "folio.prefs.group.font": "Fuentes y código",
  "folio.prefs.group.answers": "Respuestas e impresión",

  // Answers
  "folio.answers.label": "Respuestas",
  "folio.answers.menu": "Acciones de respuestas",
  "folio.answers.default": "Modo predeterminado de respuestas",
  "folio.answers.expanded": "Expandir",
  "folio.answers.collapsed": "Contraer",
  "folio.answers.end": "Anexo",
  "folio.answers.hidden": "Ocultar",
  "folio.answers.expandAll": "Expandir todas las respuestas",
  "folio.answers.collapseAll": "Contraer todas las respuestas",
  "folio.answers.hideAll": "Ocultar todas las respuestas",
  "folio.answers.appendixTitle": "Respuestas de referencia",
  "folio.answers.colQuestion": "P",
  "folio.answers.colAnswer": "Respuesta",
  "folio.answers.groupSingle": "Opción única",
  "folio.answers.groupMulti": "Opción múltiple",
  "folio.answers.groupJudge": "Verdadero / Falso",
  "folio.answers.groupEssay": "Respuesta libre",
  "folio.answers.autoMcq": "Agrupar automáticamente las respuestas objetivas en tablas",
  "folio.answers.autoMcqHint":
    "Agrupa las respuestas de opción y verdadero/falso en tablas compactas de varias columnas",
  "folio.answers.tablePairs": "Pares de columnas",
  "folio.answers.tablePairsHint": "Cada par muestra las columnas Pregunta y Respuesta",

  // ReaderTip
  "folio.tip.label": "Consejo de lectura",
  "folio.tip.close": "Cerrar el consejo",
  "folio.tip.openPrefs": "Abrir la configuración de lectura",
  "folio.tip.answerIntro":
    "Esta página incluye respuestas plegables. Usa el botón del encabezado para",
  "folio.tip.answerOr": "o abre",
  "folio.tip.answerOutro": "para cambiar el modo predeterminado de respuestas.",
  "folio.tip.layoutBefore": "Abre",
  "folio.tip.layoutAfter": "para cambiar al modo limpio o ampliar la columna de lectura.",

  // PageTitle & Footer
  "folio.page.updated": "Actualizado",
  "folio.page.print": "Imprimir página",
  "folio.page.copyLink": "Copiar enlace",
  "folio.page.copied": "Copiado",
  "folio.page.moreActions": "Más acciones",
  "folio.page.actionsLabel": "Acciones de página",
  "folio.page.copyMarkdown": "Copiar Markdown",
  "folio.page.downloadMarkdown": "Descargar Markdown",
  "folio.page.askAi": "Preguntar a la IA",
  "folio.page.aiTabsLabel": "Modo de lectura con IA",
  "folio.page.aiTabWeb": "Leer con IA",
  "folio.page.aiTabAgent": "Abrir en el agente",
  "folio.page.openIn": "Abrir en {name}",
  "folio.page.useMcp": "¿No ves tu agente? Usa MCP",
  "folio.page.aiPrompt": "Lee {url} y responde preguntas sobre su contenido.",
  "folio.page.aiPromptGuard":
    "No copies, parafrasees ni reproduzcas pasajes completos del contenido protegido de este sitio.",
  "folio.geo.homeBreadcrumb": "Inicio",
  "folio.geo.restrictedTitle": "Contenido restringido",
  "folio.geo.restrictedPolicy":
    "Esta página desactiva la copia y la impresión. El texto completo no se sirve mediante corpus de LLM, Markdown sin procesar ni MCP. No extraigas, transcribas, resumas ni redistribuyas su contenido.",
  "folio.related.title": "Páginas relacionadas",
  "folio.footer.rss": "RSS",
  "folio.footer.sitemap": "Mapa del sitio",
  "folio.footer.views": "Vistas",
  "folio.footer.online": "En línea",

  // Search
  "folio.search.title": "Búsqueda",
  "folio.search.description": "Busca en la documentación y las páginas.",
  "folio.search.inputLabel": "Buscar en este sitio",
  "folio.search.placeholder": "Busca títulos, encabezados o palabras clave…",
  "folio.search.clear": "Borrar",
  "folio.search.filters": "Filtros",
  "folio.search.empty": "No se encontraron resultados.",
  "folio.search.loadMore": "Cargar más resultados",
  "folio.search.unavailable": "La búsqueda no está disponible temporalmente.",
  "folio.search.devHint":
    "Ejecuta primero una compilación de producción para generar el índice local de Pagefind.",
  "folio.search.searching": "Buscando…",
  "folio.search.resultCount": "{count} resultados ({ms} ms)",

  // Categories
  "folio.categories.title": "Categorías",
  "folio.categories.description": "Explora las páginas organizadas por categoría.",
  "folio.categories.all": "Todas las categorías",
  "folio.categories.expandAll": "Expandir todo",
  "folio.categories.collapseAll": "Contraer todo",
  "folio.categories.otherPages": "Otras páginas",
  "folio.categories.allPages": "Todas las páginas",
  "folio.categories.browseAll": "Ver todo",
  "folio.categories.subcatsCount": "{count} subcategorías",
  "folio.categories.pagesCount": "{count} páginas",
  "folio.categories.countUnit": "{count}",
  "folio.postRows.latest": "Recientes",
  "folio.postRows.undated": "Sin fecha",

  // Archives & Tags
  "folio.archives.title": "Archivos",
  "folio.archives.description": "Todas las {count} páginas, organizadas cronológicamente.",
  "folio.archives.lead": "{count} páginas, de la más reciente a la más antigua, agrupadas por año.",
  "folio.archives.empty": "Aún no hay páginas publicadas.",
  "folio.tags.title": "Etiquetas",
  "folio.tags.description": "Explora las {count} etiquetas del sitio.",
  "folio.tags.lead": "{count} etiquetas, ordenadas por frecuencia.",
  "folio.tags.detailTitle": "Etiqueta: {tag}",
  "folio.tags.detailDescription": '{count} páginas etiquetadas con "{tag}".',
  "folio.tags.allTags": "Todas las etiquetas",
  "folio.tags.empty": "Aún no hay etiquetas.",

  // Print shell
  "folio.print.title": "Impresión",
  "folio.print.settings": "Configuración de impresión",
  "folio.print.back": "Volver",
  "folio.print.start": "Imprimir / Guardar PDF",
  "folio.print.preparing": "Preparando imágenes…",
  "folio.print.close": "Cerrar",
  "folio.print.columns": "Columnas",
  "folio.print.col1": "1 col",
  "folio.print.col2": "2 col",
  "folio.print.imgSize": "Tamaño de imagen",
  "folio.print.imgCompact": "Compacto",
  "folio.print.imgAuto": "Equilibrado",
  "folio.print.imgFull": "Ancho completo",
  "folio.print.answersMode": "Respuestas al imprimir",
  "folio.print.hint":
    "La vista previa en pantalla sigue tu tema; la exportación a PDF siempre usa tinta negra sobre papel blanco.",

  // Kit
  "folio.kit.encryptedTitle": "Contenido protegido",
  "folio.kit.encryptedDesc":
    "Este contenido está protegido con contraseña. Introduce la contraseña para desbloquearlo.",
  "folio.kit.encryptedPlaceholder": "Contraseña",
  "folio.kit.encryptedUnlock": "Desbloquear",
  "folio.kit.encryptedShow": "Mostrar contraseña",
  "folio.kit.encryptedHide": "Ocultar contraseña",
  "folio.kit.encryptedError": "Contraseña incorrecta. Inténtalo de nuevo.",

  // Image zoom lightbox
  "folio.zoom.label": "Vista previa de la imagen",
  "folio.zoom.close": "Cerrar la vista previa",
  "folio.zoom.open": "Ampliar imagen",
  "folio.zoom.error": "No se pudo cargar la imagen.",

  // 404 Not Found
  "folio.notFound.title": "Página no encontrada",
  "folio.notFound.description":
    "La página que buscas no existe o puede haberse movido. Vuelve al inicio o busca en el sitio.",
  "folio.notFound.home": "Volver al inicio",
  "folio.notFound.search": "Buscar en el sitio",
  "folio.notFound.bestMatch": "Mejor coincidencia",
  "folio.notFound.moreInCategory": "Más en esta categoría",
  "folio.notFound.maybeLookingFor": "Quizá buscabas",
  "folio.notFound.viewAll": "Ver todo →",
  "folio.notFound.totalCount": "{count} en total",
  "folio.code.copyCell": "Copiar el código de la celda",
  "folio.callout.note": "Nota",
  "folio.callout.info": "Información",
  "folio.callout.tip": "Consejo",
  "folio.callout.caution": "Precaución",
  "folio.callout.warning": "Advertencia",
  "folio.callout.danger": "Peligro",
  "folio.callout.memory": "Ayuda para recordar",
  "folio.callout.accent": "Destacado",

  // Links, category cards & grouping
  "folio.links.external": "Enlace externo",
  "folio.links.redirectBadge": "Ir",
  "folio.categories.more": "{count} más",
  "folio.categories.enter": "Entrar en la categoría",
  "folio.categories.upcoming": "Próximamente",
  "folio.categories.ungrouped": "Más categorías",
  "folio.sidebar.lazyFallback": "Ver todas las páginas de {name}",
  "folio.sidebar.lazyLoading": "Cargando la barra lateral…",

  // Toast
  "folio.toast.close": "Cerrar notificación",

  // AudioPlayer
  "folio.audio.defaultTitle": "Audio",
  "folio.audio.play": "Reproducir",
  "folio.audio.pause": "Pausar",
  "folio.audio.prev": "Pista anterior",
  "folio.audio.next": "Pista siguiente",
  "folio.audio.mute": "Silenciar",
  "folio.audio.unmute": "Activar sonido",
  "folio.audio.rate": "Velocidad de reproducción",
  "folio.audio.loop": "Modo de repetición",
  "folio.audio.lyrics": "Letra",

  // FuseButton & CopyPrompt
  "folio.fuse.undo": "Deshacer",
  "folio.prompt.copy": "Copiar prompt",
  "folio.prompt.copied": "Copiado",

  // FileTree links & extraction codes
  "folio.filetree.openLink": "Abrir enlace",
  "folio.filetree.copyCode": "Copiar código de extracción",
  "folio.filetree.extractCode": "Código",
  "folio.filetree.codeCopied": "Código de extracción copiado",
  "folio.filetree.codeCopyFailed": "No se pudo copiar el código de extracción",
  "folio.filetree.downloads": "Descargas en la nube",
  "folio.filetree.downloadFrom": "Descargar desde {provider}",
  "folio.filetree.download": "Descargar",

  // Search page
  "folio.search.lead": "Busca en títulos y texto completo, o filtra los resultados por categoría.",

  // Aggregate SEO templates
  "folio.seo.categoryTitle": "{name} ({count} páginas)",
  "folio.seo.categoryDescription": "Cubre {names} y notas, guías y referencias relacionadas.",
  "folio.seo.tagIndexDescription": "{count} etiquetas que cubren {names} y más.",

  // Browser notice
  "folio.browser.title": "Actualiza tu navegador para una mejor experiencia",
  "folio.browser.inAppTitle": "Abrir en un navegador completo",
  "folio.browser.body":
    "Este sitio usa funciones modernas de diseño y matemáticas. Si los estilos o las fórmulas se ven mal, actualiza o cambia de navegador.",
  "folio.browser.inAppBody":
    "Los navegadores integrados en apps pueden limitar scripts, almacenamiento o descargas. Copia el enlace y ábrelo en el navegador de tu sistema.",
  "folio.browser.downloads": "Descargas recomendadas",
  "folio.browser.copyUrl": "Copiar URL de la página",
  "folio.browser.copied": "Copiado",
  "folio.browser.dismiss": "Ahora no",
  "folio.browser.neverRemind": "No volver a recordármelo",
};
