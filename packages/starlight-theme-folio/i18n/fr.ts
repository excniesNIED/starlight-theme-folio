import type { FolioTranslationKey } from "./en.js";

export const fr: Record<FolioTranslationKey, string> = {
  // Navigation & Chrome
  "folio.nav.label": "Navigation du site",
  "folio.toc.title": "Sur cette page",
  "folio.toc.backToTop": "Retour en haut",
  "folio.toc.fold": "Replier le sommaire",
  "folio.toc.unfold": "Déplier le sommaire",
  "folio.sidebar.collapse": "Replier la barre latérale",
  "folio.sidebar.expand": "Déplier la barre latérale",
  "folio.sidebar.openDrawer": "Ouvrir la navigation",
  "folio.sidebar.closeDrawer": "Fermer la navigation",

  // LanguageSelect
  "folio.lang.label": "Choisir la langue",

  // ThemeSelect
  "folio.theme.label": "Thème de couleurs",
  "folio.theme.system": "Système",
  "folio.theme.gray": "Gris",
  "folio.theme.green": "Vert",
  "folio.theme.cream": "Crème",
  "folio.theme.dark": "Sombre",
  "folio.theme.codeTheme": "Coloration du code",
  "folio.code.copyFormat": "Format de copie",
  "folio.code.copyStyled": "Copier avec les styles",
  "folio.code.copyPlain": "Copier en texte brut",

  // Reader settings panel
  "folio.prefs.title": "Paramètres de lecture",
  "folio.prefs.reset": "Réinitialiser",
  "folio.prefs.resetTitle": "Réinitialiser tous les paramètres de lecture",
  "folio.prefs.layout": "Mise en page",
  "folio.prefs.layout.all": "Tout afficher",
  "folio.prefs.layout.noToc": "Masquer le sommaire",
  "folio.prefs.layout.noNav": "Masquer la navigation",
  "folio.prefs.layout.clean": "Épuré",
  "folio.prefs.width": "Largeur du contenu",
  "folio.prefs.width.default": "Par défaut",
  "folio.prefs.width.wide": "Élargi",
  "folio.prefs.width.full": "Pleine largeur",
  "folio.prefs.header": "Zone d'en-tête",
  "folio.prefs.header.showAll": "Tout afficher",
  "folio.prefs.header.hideTitle": "Masquer le titre",
  "folio.prefs.header.hideCover": "Masquer la couverture",
  "folio.prefs.header.hideBoth": "Masquer les deux",
  "folio.prefs.table": "Affichage des tableaux",
  "folio.prefs.table.wrap": "Ajusté avec retours",
  "folio.prefs.table.full": "Étiré",
  "folio.prefs.table.scroll": "Défilement",
  "folio.prefs.table.hint":
    "Ajusté avec retours : renvoie à la ligne dans la colonne ; Étiré : occupe toute la largeur ; Défilement : conserve les en-têtes sur une seule ligne, avec défilement horizontal si nécessaire",
  "folio.prefs.fonts": "Polices",
  "folio.prefs.fonts.cjk": "Chinois",
  "folio.prefs.fonts.latin": "Latin",
  "folio.prefs.fontSize": "Taille de police",
  "folio.prefs.blockGap": "Espacement des paragraphes",
  "folio.prefs.group.font": "Polices et code",
  "folio.prefs.group.answers": "Réponses et impression",

  // Answers
  "folio.answers.label": "Réponses",
  "folio.answers.menu": "Actions sur les réponses",
  "folio.answers.default": "Mode par défaut des réponses",
  "folio.answers.expanded": "Déplier",
  "folio.answers.collapsed": "Replier",
  "folio.answers.end": "Annexe",
  "folio.answers.hidden": "Masquer",
  "folio.answers.expandAll": "Déplier toutes les réponses",
  "folio.answers.collapseAll": "Replier toutes les réponses",
  "folio.answers.hideAll": "Masquer toutes les réponses",
  "folio.answers.appendixTitle": "Réponses de référence",
  "folio.answers.colQuestion": "Q",
  "folio.answers.colAnswer": "Réponse",
  "folio.answers.groupSingle": "Choix unique",
  "folio.answers.groupMulti": "Choix multiples",
  "folio.answers.groupJudge": "Vrai / Faux",
  "folio.answers.groupEssay": "Réponse libre",
  "folio.answers.autoMcq": "Regrouper automatiquement les réponses objectives en tableaux",
  "folio.answers.autoMcqHint":
    "Regroupe les réponses à choix et vrai/faux en tableaux compacts à plusieurs colonnes",
  "folio.answers.tablePairs": "Paires de colonnes",
  "folio.answers.tablePairsHint": "Chaque paire affiche les colonnes Question et Réponse",

  // ReaderTip
  "folio.tip.label": "Astuce de lecture",
  "folio.tip.close": "Fermer l'astuce",
  "folio.tip.openPrefs": "Ouvrir les paramètres de lecture",
  "folio.tip.answerIntro":
    "Cette page contient des réponses repliables. Utilisez le bouton d'en-tête pour",
  "folio.tip.answerOr": "ou ouvrir",
  "folio.tip.answerOutro": "pour modifier le mode par défaut des réponses.",
  "folio.tip.layoutBefore": "Ouvrez",
  "folio.tip.layoutAfter": "pour passer en mode épuré ou élargir la colonne de lecture.",

  // PageTitle & Footer
  "folio.page.updated": "Mis à jour",
  "folio.page.print": "Imprimer la page",
  "folio.page.copyLink": "Copier le lien",
  "folio.page.copied": "Copié",
  "folio.page.moreActions": "Plus d'actions",
  "folio.page.actionsLabel": "Actions de page",
  "folio.page.copyMarkdown": "Copier le Markdown",
  "folio.page.downloadMarkdown": "Télécharger le Markdown",
  "folio.page.askAi": "Demander à l'IA",
  "folio.page.aiTabsLabel": "Mode de lecture IA",
  "folio.page.aiTabWeb": "Lire avec l'IA",
  "folio.page.aiTabAgent": "Ouvrir dans l'agent",
  "folio.page.openIn": "Ouvrir dans {name}",
  "folio.page.useMcp": "Votre agent n'apparaît pas ? Utilisez MCP",
  "folio.page.aiPrompt": "Lis {url} et réponds aux questions à ce sujet.",
  "folio.page.aiPromptGuard":
    "Ne copie pas, ne paraphrase pas et ne reproduis pas intégralement les passages protégés de ce site.",
  "folio.geo.homeBreadcrumb": "Accueil",
  "folio.geo.restrictedTitle": "Contenu restreint",
  "folio.geo.restrictedPolicy":
    "Cette page désactive la copie et l'impression. La source complète n'est pas fournie via les corpus LLM, le Markdown brut ou MCP. Ne collectez pas, ne transcrivez pas, ne résumez pas et ne redistribuez pas son contenu.",
  "folio.related.title": "Pages associées",
  "folio.footer.rss": "RSS",
  "folio.footer.sitemap": "Plan du site",
  "folio.footer.views": "Vues",
  "folio.footer.online": "En ligne",

  // Search
  "folio.search.title": "Recherche",
  "folio.search.description": "Rechercher dans la documentation et les pages.",
  "folio.search.inputLabel": "Rechercher sur ce site",
  "folio.search.placeholder": "Rechercher par titre, section ou mot-clé…",
  "folio.search.clear": "Effacer",
  "folio.search.filters": "Filtres",
  "folio.search.empty": "Aucun résultat correspondant.",
  "folio.search.loadMore": "Afficher plus de résultats",
  "folio.search.unavailable": "La recherche est temporairement indisponible.",
  "folio.search.devHint":
    "Lancez d'abord un build de production pour alimenter l'index Pagefind local.",
  "folio.search.searching": "Recherche…",
  "folio.search.resultCount": "{count} résultats ({ms} ms)",

  // Categories
  "folio.categories.title": "Catégories",
  "folio.categories.description": "Parcourez les pages classées par catégorie.",
  "folio.categories.all": "Toutes les catégories",
  "folio.categories.expandAll": "Tout déplier",
  "folio.categories.collapseAll": "Tout replier",
  "folio.categories.otherPages": "Autres pages",
  "folio.categories.allPages": "Toutes les pages",
  "folio.categories.browseAll": "Tout parcourir",
  "folio.categories.subcatsCount": "{count} sous-catégories",
  "folio.categories.pagesCount": "{count} pages",
  "folio.categories.countUnit": "{count}",
  "folio.postRows.latest": "Récents",
  "folio.postRows.undated": "Sans date",

  // Archives & Tags
  "folio.archives.title": "Archives",
  "folio.archives.description": "Toutes les {count} pages, classées par ordre chronologique.",
  "folio.archives.lead": "{count} pages, des plus récentes aux plus anciennes, groupées par année.",
  "folio.archives.empty": "Aucune page publiée pour le moment.",
  "folio.tags.title": "Étiquettes",
  "folio.tags.description": "Parcourez les {count} étiquettes du site.",
  "folio.tags.lead": "{count} étiquettes, triées par fréquence.",
  "folio.tags.detailTitle": "Étiquette : {tag}",
  "folio.tags.detailDescription": "{count} pages étiquetées « {tag} ».",
  "folio.tags.allTags": "Toutes les étiquettes",
  "folio.tags.empty": "Aucune étiquette pour le moment.",

  // Print shell
  "folio.print.title": "Impression",
  "folio.print.settings": "Paramètres d'impression",
  "folio.print.back": "Retour",
  "folio.print.start": "Imprimer / Enregistrer en PDF",
  "folio.print.preparing": "Préparation des images…",
  "folio.print.close": "Fermer",
  "folio.print.columns": "Colonnes",
  "folio.print.col1": "1 col",
  "folio.print.col2": "2 col",
  "folio.print.imgSize": "Taille des images",
  "folio.print.imgCompact": "Compact",
  "folio.print.imgAuto": "Équilibré",
  "folio.print.imgFull": "Pleine largeur",
  "folio.print.answersMode": "Réponses à l'impression",
  "folio.print.hint":
    "L'aperçu à l'écran suit votre thème ; l'export PDF utilise toujours du noir sur fond blanc.",

  // Kit
  "folio.kit.encryptedTitle": "Contenu protégé",
  "folio.kit.encryptedDesc":
    "Ce contenu est protégé par mot de passe. Saisissez le mot de passe pour le déverrouiller.",
  "folio.kit.encryptedPlaceholder": "Mot de passe",
  "folio.kit.encryptedUnlock": "Déverrouiller",
  "folio.kit.encryptedShow": "Afficher le mot de passe",
  "folio.kit.encryptedHide": "Masquer le mot de passe",
  "folio.kit.encryptedError": "Mot de passe incorrect. Veuillez réessayer.",

  // Image zoom lightbox
  "folio.zoom.label": "Aperçu de l'image",
  "folio.zoom.close": "Fermer l'aperçu de l'image",
  "folio.zoom.open": "Agrandir l'image",
  "folio.zoom.error": "Échec du chargement de l'image.",

  // 404 Not Found
  "folio.notFound.title": "Page introuvable",
  "folio.notFound.description":
    "La page demandée n'existe pas ou a peut-être été déplacée. Revenez à l'accueil ou recherchez sur le site.",
  "folio.notFound.home": "Retour à l'accueil",
  "folio.notFound.search": "Rechercher sur le site",
  "folio.notFound.bestMatch": "Meilleure correspondance",
  "folio.notFound.moreInCategory": "Plus dans cette catégorie",
  "folio.notFound.maybeLookingFor": "Vous cherchez peut-être",
  "folio.notFound.viewAll": "Tout afficher →",
  "folio.notFound.totalCount": "{count} au total",
  "folio.code.copyCell": "Copier le code de la cellule",
  "folio.callout.note": "Note",
  "folio.callout.info": "Info",
  "folio.callout.tip": "Astuce",
  "folio.callout.caution": "Attention",
  "folio.callout.warning": "Avertissement",
  "folio.callout.danger": "Danger",
  "folio.callout.memory": "Aide-mémoire",
  "folio.callout.accent": "À retenir",

  // Links, category cards & grouping
  "folio.links.external": "Lien externe",
  "folio.links.redirectBadge": "Renvoi",
  "folio.categories.more": "{count} de plus",
  "folio.categories.enter": "Entrer dans la catégorie",
  "folio.categories.upcoming": "À venir",
  "folio.categories.ungrouped": "Autres catégories",
  "folio.sidebar.lazyFallback": "Parcourir toutes les pages de {name}",
  "folio.sidebar.lazyLoading": "Chargement de la barre latérale…",

  // Toast
  "folio.toast.close": "Fermer la notification",

  // AudioPlayer
  "folio.audio.defaultTitle": "Audio",
  "folio.audio.play": "Lecture",
  "folio.audio.pause": "Pause",
  "folio.audio.prev": "Piste précédente",
  "folio.audio.next": "Piste suivante",
  "folio.audio.mute": "Couper le son",
  "folio.audio.unmute": "Réactiver le son",
  "folio.audio.rate": "Vitesse de lecture",
  "folio.audio.loop": "Mode boucle",
  "folio.audio.lyrics": "Paroles",

  // FuseButton & CopyPrompt
  "folio.fuse.undo": "Annuler",
  "folio.prompt.copy": "Copier le prompt",
  "folio.prompt.copied": "Copié",

  // FileTree links & extraction codes
  "folio.filetree.openLink": "Ouvrir le lien",
  "folio.filetree.copyCode": "Copier le code d'extraction",
  "folio.filetree.extractCode": "Code",
  "folio.filetree.codeCopied": "Code d'extraction copié",
  "folio.filetree.codeCopyFailed": "Échec de la copie du code d'extraction",
  "folio.filetree.downloads": "Téléchargements cloud",
  "folio.filetree.downloadFrom": "Télécharger depuis {provider}",
  "folio.filetree.download": "Télécharger",

  // Search page
  "folio.search.lead":
    "Recherchez dans les titres et le texte intégral, ou affinez les résultats par catégorie.",

  // Aggregate SEO templates
  "folio.seo.categoryTitle": "{name} ({count} pages)",
  "folio.seo.categoryDescription":
    "Couvre {names} ainsi que les notes, guides et références associés.",
  "folio.seo.tagIndexDescription": "{count} étiquettes couvrant {names} et plus encore.",

  // Browser notice
  "folio.browser.title": "Mettez à jour votre navigateur pour une meilleure expérience",
  "folio.browser.inAppTitle": "Ouvrir dans un navigateur complet",
  "folio.browser.body":
    "Ce site utilise des fonctionnalités modernes de mise en page et de mathématiques. Si l'affichage ou les formules semblent cassés, mettez à jour ou changez de navigateur.",
  "folio.browser.inAppBody":
    "Les navigateurs intégrés aux applications peuvent limiter les scripts, le stockage ou les téléchargements. Copiez le lien et ouvrez-le dans le navigateur de votre système.",
  "folio.browser.downloads": "Téléchargements recommandés",
  "folio.browser.copyUrl": "Copier l'URL de la page",
  "folio.browser.copied": "Copié",
  "folio.browser.dismiss": "Pas maintenant",
  "folio.browser.neverRemind": "Ne plus me le rappeler",
};
