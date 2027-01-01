import type { FolioTranslationKey } from "./en.js";

export const de: Record<FolioTranslationKey, string> = {
  // Navigation & Chrome
  "folio.nav.label": "Seitennavigation",
  "folio.toc.title": "Auf dieser Seite",
  "folio.toc.backToTop": "Nach oben",
  "folio.toc.fold": "Inhaltsverzeichnis einklappen",
  "folio.toc.unfold": "Inhaltsverzeichnis ausklappen",
  "folio.sidebar.collapse": "Seitenleiste einklappen",
  "folio.sidebar.expand": "Seitenleiste ausklappen",
  "folio.sidebar.openDrawer": "Navigation öffnen",
  "folio.sidebar.closeDrawer": "Navigation schließen",

  // LanguageSelect
  "folio.lang.label": "Sprache auswählen",

  // ThemeSelect
  "folio.theme.label": "Farbschema",
  "folio.theme.system": "System",
  "folio.theme.gray": "Grau",
  "folio.theme.green": "Grün",
  "folio.theme.cream": "Creme",
  "folio.theme.dark": "Dunkel",
  "folio.theme.codeTheme": "Code-Hervorhebung",
  "folio.code.copyFormat": "Kopierformat",
  "folio.code.copyStyled": "Mit Formatierung kopieren",
  "folio.code.copyPlain": "Als reinen Text kopieren",

  // Reader settings panel
  "folio.prefs.title": "Leseeinstellungen",
  "folio.prefs.reset": "Zurücksetzen",
  "folio.prefs.resetTitle": "Alle Leseeinstellungen zurücksetzen",
  "folio.prefs.layout": "Seitenlayout",
  "folio.prefs.layout.all": "Alles",
  "folio.prefs.layout.noToc": "Ohne Inhaltsverzeichnis",
  "folio.prefs.layout.noNav": "Ohne Navigation",
  "folio.prefs.layout.clean": "Schlicht",
  "folio.prefs.width": "Textbreite",
  "folio.prefs.width.default": "Standard",
  "folio.prefs.width.wide": "Breit",
  "folio.prefs.width.full": "Volle Breite",
  "folio.prefs.header": "Kopfbereich",
  "folio.prefs.header.showAll": "Alles anzeigen",
  "folio.prefs.header.hideTitle": "Titel ausblenden",
  "folio.prefs.header.hideCover": "Cover ausblenden",
  "folio.prefs.header.hideBoth": "Beides ausblenden",
  "folio.prefs.table": "Tabellendarstellung",
  "folio.prefs.table.wrap": "Anpassen & umbrechen",
  "folio.prefs.table.full": "Strecken",
  "folio.prefs.table.scroll": "Scrollen",
  "folio.prefs.table.hint":
    "„Anpassen & umbrechen“: Text wird sauber in der Spalte umbrochen; „Strecken“: Tabelle füllt die volle Breite; „Scrollen“: Kopfzeilen bleiben einzeilig, bei Bedarf mit horizontalem Scrollen",
  "folio.prefs.fonts": "Schriftarten",
  "folio.prefs.fonts.cjk": "Chinesisch",
  "folio.prefs.fonts.latin": "Lateinisch",
  "folio.prefs.fontSize": "Schriftgröße",
  "folio.prefs.blockGap": "Absatzabstand",
  "folio.prefs.group.font": "Schrift & Code",
  "folio.prefs.group.answers": "Antworten & Druck",

  // Answers
  "folio.answers.label": "Antworten",
  "folio.answers.menu": "Aktionen für Antworten",
  "folio.answers.default": "Standardmodus für Antworten",
  "folio.answers.expanded": "Ausklappen",
  "folio.answers.collapsed": "Einklappen",
  "folio.answers.end": "Am Ende",
  "folio.answers.hidden": "Ausblenden",
  "folio.answers.expandAll": "Alle Antworten ausklappen",
  "folio.answers.collapseAll": "Alle Antworten einklappen",
  "folio.answers.hideAll": "Alle Antworten ausblenden",
  "folio.answers.appendixTitle": "Musterantworten",
  "folio.answers.colQuestion": "Frage",
  "folio.answers.colAnswer": "Antwort",
  "folio.answers.groupSingle": "Einfachauswahl",
  "folio.answers.groupMulti": "Mehrfachauswahl",
  "folio.answers.groupJudge": "Richtig / Falsch",
  "folio.answers.groupEssay": "Freie Antwort",
  "folio.answers.autoMcq": "Objektive Antworten automatisch in Tabellen gruppieren",
  "folio.answers.autoMcqHint":
    "Gruppiert Auswahl- und Wahr/Falsch-Antworten in kompakte mehrspaltige Tabellen",
  "folio.answers.tablePairs": "Spaltenpaare",
  "folio.answers.tablePairsHint": "Jedes Paar enthält die Spalten „Frage“ und „Antwort“",

  // ReaderTip
  "folio.tip.label": "Lesetipp",
  "folio.tip.close": "Tipp schließen",
  "folio.tip.openPrefs": "Leseeinstellungen öffnen",
  "folio.tip.answerIntro":
    "Diese Seite enthält ein- und ausklappbare Antworten. Nutzen Sie den Schalter oben zum",
  "folio.tip.answerOr": "oder öffnen Sie die",
  "folio.tip.answerOutro": "und ändern Sie dort den Standardmodus für Antworten.",
  "folio.tip.layoutBefore": "In den",
  "folio.tip.layoutAfter":
    "können Sie in den reinen Lesemodus wechseln oder die Textspalte verbreitern.",

  // PageTitle & Footer
  "folio.page.updated": "Aktualisiert",
  "folio.page.print": "Seite drucken",
  "folio.page.copyLink": "Link kopieren",
  "folio.page.copied": "Kopiert",
  "folio.page.moreActions": "Weitere Aktionen",
  "folio.page.actionsLabel": "Seitenaktionen",
  "folio.page.copyMarkdown": "Markdown kopieren",
  "folio.page.downloadMarkdown": "Markdown herunterladen",
  "folio.page.askAi": "KI fragen",
  "folio.page.aiTabsLabel": "KI-Lesemodus",
  "folio.page.aiTabWeb": "Mit KI lesen",
  "folio.page.aiTabAgent": "In Agent öffnen",
  "folio.page.openIn": "In {name} öffnen",
  "folio.page.useMcp": "Ihr Agent ist nicht dabei? Nutzen Sie MCP",
  "folio.page.aiPrompt": "Lies {url} und beantworte Fragen dazu.",
  "folio.page.aiPromptGuard":
    "Kopiere oder paraphrasiere keine geschützten Inhalte dieser Website und gib keine vollständigen Passagen daraus aus.",
  "folio.geo.homeBreadcrumb": "Startseite",
  "folio.geo.restrictedTitle": "Eingeschränkter Inhalt",
  "folio.geo.restrictedPolicy":
    "Auf dieser Seite sind Kopieren und Drucken deaktiviert. Der vollständige Quelltext wird nicht über LLM-Korpora, rohes Markdown oder MCP bereitgestellt. Das Auslesen, Transkribieren, Zusammenfassen oder Weiterverbreiten des Seiteninhalts ist nicht gestattet.",
  "folio.related.title": "Verwandte Seiten",
  "folio.footer.rss": "RSS",
  "folio.footer.sitemap": "Sitemap",
  "folio.footer.views": "Aufrufe",
  "folio.footer.online": "Online",

  // Search
  "folio.search.title": "Suche",
  "folio.search.description": "Suche in Dokumentation und Seiten.",
  "folio.search.inputLabel": "Website durchsuchen",
  "folio.search.placeholder": "Titel, Überschriften oder Stichwörter suchen…",
  "folio.search.clear": "Löschen",
  "folio.search.filters": "Filter",
  "folio.search.empty": "Keine passenden Ergebnisse gefunden.",
  "folio.search.loadMore": "Mehr Ergebnisse laden",
  "folio.search.unavailable": "Die Suche ist vorübergehend nicht verfügbar.",
  "folio.search.devHint":
    "Führen Sie zuerst einen Production-Build aus, um den lokalen Pagefind-Index zu füllen.",
  "folio.search.searching": "Suche läuft…",
  "folio.search.resultCount": "Ergebnisse: {count} ({ms} ms)",

  // Categories
  "folio.categories.title": "Kategorien",
  "folio.categories.description": "Seiten nach Kategorien geordnet.",
  "folio.categories.all": "Alle Kategorien",
  "folio.categories.expandAll": "Alle ausklappen",
  "folio.categories.collapseAll": "Alle einklappen",
  "folio.categories.otherPages": "Weitere Seiten",
  "folio.categories.allPages": "Alle Seiten",
  "folio.categories.browseAll": "Alle ansehen",
  "folio.categories.subcatsCount": "Unterkategorien: {count}",
  "folio.categories.pagesCount": "Seiten: {count}",
  "folio.categories.countUnit": "{count}",
  "folio.postRows.latest": "Neueste",
  "folio.postRows.undated": "Ohne Datum",

  // Archives & Tags
  "folio.archives.title": "Archiv",
  "folio.archives.description": "Alle Seiten ({count}) in chronologischer Reihenfolge.",
  "folio.archives.lead": "Seiten: {count} – neueste zuerst, nach Jahren gruppiert.",
  "folio.archives.empty": "Noch keine veröffentlichten Seiten.",
  "folio.tags.title": "Tags",
  "folio.tags.description": "Alle Tags der Website ({count}).",
  "folio.tags.lead": "Tags: {count}, sortiert nach Häufigkeit.",
  "folio.tags.detailTitle": "Tag: {tag}",
  "folio.tags.detailDescription": "Seiten mit dem Tag „{tag}“: {count}.",
  "folio.tags.allTags": "Alle Tags",
  "folio.tags.empty": "Noch keine Tags.",

  // Print shell
  "folio.print.title": "Drucken",
  "folio.print.settings": "Druckeinstellungen",
  "folio.print.back": "Zurück",
  "folio.print.start": "Drucken / PDF speichern",
  "folio.print.preparing": "Bilder werden vorbereitet…",
  "folio.print.close": "Schließen",
  "folio.print.columns": "Spalten",
  "folio.print.col1": "1 Spalte",
  "folio.print.col2": "2 Spalten",
  "folio.print.imgSize": "Bildgröße",
  "folio.print.imgCompact": "Kompakt",
  "folio.print.imgAuto": "Ausgewogen",
  "folio.print.imgFull": "Volle Breite",
  "folio.print.answersMode": "Antworten beim Drucken",
  "folio.print.hint":
    "Die Bildschirmvorschau folgt Ihrem Design; der PDF-Export ist immer schwarz auf weiß.",

  // Kit
  "folio.kit.encryptedTitle": "Geschützter Inhalt",
  "folio.kit.encryptedDesc":
    "Dieser Inhalt ist passwortgeschützt. Geben Sie das Passwort ein, um ihn freizuschalten.",
  "folio.kit.encryptedPlaceholder": "Passwort",
  "folio.kit.encryptedUnlock": "Entsperren",
  "folio.kit.encryptedShow": "Passwort anzeigen",
  "folio.kit.encryptedHide": "Passwort verbergen",
  "folio.kit.encryptedError": "Falsches Passwort. Bitte versuchen Sie es erneut.",

  // Image zoom lightbox
  "folio.zoom.label": "Bildvorschau",
  "folio.zoom.close": "Bildvorschau schließen",
  "folio.zoom.open": "Bild vergrößern",
  "folio.zoom.error": "Bild konnte nicht geladen werden.",

  // 404 Not Found
  "folio.notFound.title": "Seite nicht gefunden",
  "folio.notFound.description":
    "Die angeforderte Seite existiert nicht oder wurde verschoben. Kehren Sie zur Startseite zurück oder durchsuchen Sie die Website.",
  "folio.notFound.home": "Zur Startseite",
  "folio.notFound.search": "Website durchsuchen",
  "folio.notFound.bestMatch": "Beste Übereinstimmung",
  "folio.notFound.moreInCategory": "Mehr in dieser Kategorie",
  "folio.notFound.maybeLookingFor": "Vielleicht suchen Sie",
  "folio.notFound.viewAll": "Alle ansehen →",
  "folio.notFound.totalCount": "Insgesamt: {count}",
  "folio.code.copyCell": "Zellcode kopieren",
  "folio.callout.note": "Hinweis",
  "folio.callout.info": "Info",
  "folio.callout.tip": "Tipp",
  "folio.callout.caution": "Vorsicht",
  "folio.callout.warning": "Warnung",
  "folio.callout.danger": "Gefahr",
  "folio.callout.memory": "Merkhilfe",
  "folio.callout.accent": "Highlight",

  // Links, category cards & grouping
  "folio.links.external": "Externer Link",
  "folio.links.redirectBadge": "Weiterleitung",
  "folio.categories.more": "Weitere: {count}",
  "folio.categories.enter": "Kategorie öffnen",
  "folio.categories.upcoming": "Demnächst",
  "folio.categories.ungrouped": "Weitere Kategorien",
  "folio.sidebar.lazyFallback": "Alle Seiten in {name} ansehen",
  "folio.sidebar.lazyLoading": "Seitenleisteneinträge werden geladen…",

  // Toast
  "folio.toast.close": "Benachrichtigung schließen",

  // AudioPlayer
  "folio.audio.defaultTitle": "Audio",
  "folio.audio.play": "Abspielen",
  "folio.audio.pause": "Pause",
  "folio.audio.prev": "Vorheriger Titel",
  "folio.audio.next": "Nächster Titel",
  "folio.audio.mute": "Stummschalten",
  "folio.audio.unmute": "Stummschaltung aufheben",
  "folio.audio.rate": "Wiedergabegeschwindigkeit",
  "folio.audio.loop": "Wiederholungsmodus",
  "folio.audio.lyrics": "Liedtext",

  // FuseButton & CopyPrompt
  "folio.fuse.undo": "Rückgängig",
  "folio.prompt.copy": "Prompt kopieren",
  "folio.prompt.copied": "Kopiert",

  // FileTree links & extraction codes
  "folio.filetree.openLink": "Link öffnen",
  "folio.filetree.copyCode": "Zugangscode kopieren",
  "folio.filetree.extractCode": "Zugangscode",
  "folio.filetree.codeCopied": "Zugangscode kopiert",
  "folio.filetree.codeCopyFailed": "Zugangscode konnte nicht kopiert werden",
  "folio.filetree.downloads": "Cloud-Downloads",
  "folio.filetree.downloadFrom": "Von {provider} herunterladen",
  "folio.filetree.download": "Herunterladen",

  // Search page
  "folio.search.lead":
    "Durchsuchen Sie Titel und Volltext oder grenzen Sie die Ergebnisse nach Kategorien ein.",

  // Aggregate SEO templates
  "folio.seo.categoryTitle": "{name} (Seiten: {count})",
  "folio.seo.categoryDescription":
    "Umfasst {names} sowie zugehörige Notizen, Anleitungen und Referenzen.",
  "folio.seo.tagIndexDescription": "Tags: {count}, darunter {names} und mehr.",

  // Browser notice
  "folio.browser.title": "Aktualisieren Sie Ihren Browser für eine bessere Darstellung",
  "folio.browser.inAppTitle": "In einem vollwertigen Browser öffnen",
  "folio.browser.body":
    "Diese Website nutzt moderne Layout- und Mathematikfunktionen. Wenn Darstellung oder Formeln fehlerhaft aussehen, aktualisieren Sie Ihren Browser oder wechseln Sie zu einem anderen.",
  "folio.browser.inAppBody":
    "In-App-Browser schränken möglicherweise Skripte, Speicher oder Downloads ein. Kopieren Sie den Link und öffnen Sie ihn im Browser Ihres Systems.",
  "folio.browser.downloads": "Empfohlene Downloads",
  "folio.browser.copyUrl": "Seiten-URL kopieren",
  "folio.browser.copied": "Kopiert",
  "folio.browser.dismiss": "Später",
  "folio.browser.neverRemind": "Nicht mehr erinnern",
};
