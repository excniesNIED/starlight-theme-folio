import type { FolioTranslationKey } from "./en.js";

export const ru: Record<FolioTranslationKey, string> = {
  // Navigation & Chrome
  "folio.nav.label": "Навигация по сайту",
  "folio.toc.title": "На этой странице",
  "folio.toc.backToTop": "Наверх",
  "folio.toc.fold": "Свернуть содержание",
  "folio.toc.unfold": "Развернуть содержание",
  "folio.sidebar.collapse": "Свернуть боковую панель",
  "folio.sidebar.expand": "Развернуть боковую панель",
  "folio.sidebar.openDrawer": "Открыть навигацию",
  "folio.sidebar.closeDrawer": "Закрыть навигацию",

  // LanguageSelect
  "folio.lang.label": "Выбрать язык",

  // ThemeSelect
  "folio.theme.label": "Цветовая схема",
  "folio.theme.system": "Системная",
  "folio.theme.gray": "Серая",
  "folio.theme.green": "Зелёная",
  "folio.theme.cream": "Кремовая",
  "folio.theme.dark": "Тёмная",
  "folio.theme.codeTheme": "Подсветка кода",
  "folio.code.copyFormat": "Формат копирования",
  "folio.code.copyStyled": "Копировать со стилями",
  "folio.code.copyPlain": "Копировать как текст",

  // Reader settings panel
  "folio.prefs.title": "Настройки чтения",
  "folio.prefs.reset": "Сбросить",
  "folio.prefs.resetTitle": "Сбросить все настройки чтения",
  "folio.prefs.layout": "Макет страницы",
  "folio.prefs.layout.all": "Всё",
  "folio.prefs.layout.noToc": "Скрыть содержание",
  "folio.prefs.layout.noNav": "Скрыть навигацию",
  "folio.prefs.layout.clean": "Чистый режим",
  "folio.prefs.width": "Ширина текста",
  "folio.prefs.width.default": "Обычная",
  "folio.prefs.width.wide": "Широкая",
  "folio.prefs.width.full": "На всю ширину",
  "folio.prefs.header": "Верхняя область",
  "folio.prefs.header.showAll": "Показать всё",
  "folio.prefs.header.hideTitle": "Скрыть заголовок",
  "folio.prefs.header.hideCover": "Скрыть обложку",
  "folio.prefs.header.hideBoth": "Скрыть оба",
  "folio.prefs.table": "Отображение таблиц",
  "folio.prefs.table.wrap": "Вписать в колонку",
  "folio.prefs.table.full": "Растянуть",
  "folio.prefs.table.scroll": "Прокрутка",
  "folio.prefs.table.hint":
    "«Вписать в колонку»: текст переносится по ширине колонки; «Растянуть»: таблица занимает всю ширину; «Прокрутка»: заголовки остаются в одну строку, при необходимости появляется горизонтальная прокрутка",
  "folio.prefs.fonts": "Шрифты",
  "folio.prefs.fonts.cjk": "Китайский",
  "folio.prefs.fonts.latin": "Латиница",
  "folio.prefs.fontSize": "Размер шрифта",
  "folio.prefs.blockGap": "Интервал между абзацами",
  "folio.prefs.group.font": "Шрифты и код",
  "folio.prefs.group.answers": "Ответы и печать",

  // Answers
  "folio.answers.label": "Ответы",
  "folio.answers.menu": "Действия с ответами",
  "folio.answers.default": "Режим ответов по умолчанию",
  "folio.answers.expanded": "Развернуть",
  "folio.answers.collapsed": "Свернуть",
  "folio.answers.end": "В конце",
  "folio.answers.hidden": "Скрыть",
  "folio.answers.expandAll": "Развернуть все ответы",
  "folio.answers.collapseAll": "Свернуть все ответы",
  "folio.answers.hideAll": "Скрыть все ответы",
  "folio.answers.appendixTitle": "Справочные ответы",
  "folio.answers.colQuestion": "Вопрос",
  "folio.answers.colAnswer": "Ответ",
  "folio.answers.groupSingle": "Один вариант",
  "folio.answers.groupMulti": "Несколько вариантов",
  "folio.answers.groupJudge": "Верно / Неверно",
  "folio.answers.groupEssay": "Развёрнутый ответ",
  "folio.answers.autoMcq": "Автоматически сводить тестовые ответы в таблицы",
  "folio.answers.autoMcqHint":
    "Ответы с выбором и «верно/неверно» сводятся в компактные таблицы с несколькими колонками",
  "folio.answers.tablePairs": "Пары колонок",
  "folio.answers.tablePairsHint": "Каждая пара — колонки «Вопрос» и «Ответ»",

  // ReaderTip
  "folio.tip.label": "Подсказка",
  "folio.tip.close": "Закрыть подсказку",
  "folio.tip.openPrefs": "Открыть настройки чтения",
  "folio.tip.answerIntro":
    "На этой странице есть сворачиваемые ответы. Нажмите кнопку в заголовке, чтобы",
  "folio.tip.answerOr": "или откройте",
  "folio.tip.answerOutro": "и измените режим ответов по умолчанию.",
  "folio.tip.layoutBefore": "В разделе",
  "folio.tip.layoutAfter": "можно включить чистый режим или расширить колонку текста.",

  // PageTitle & Footer
  "folio.page.updated": "Обновлено",
  "folio.page.print": "Печать страницы",
  "folio.page.copyLink": "Копировать ссылку",
  "folio.page.copied": "Скопировано",
  "folio.page.moreActions": "Другие действия",
  "folio.page.actionsLabel": "Действия со страницей",
  "folio.page.copyMarkdown": "Копировать Markdown",
  "folio.page.downloadMarkdown": "Скачать Markdown",
  "folio.page.askAi": "Спросить ИИ",
  "folio.page.aiTabsLabel": "Режим чтения с ИИ",
  "folio.page.aiTabWeb": "Читать с ИИ",
  "folio.page.aiTabAgent": "Открыть в агенте",
  "folio.page.openIn": "Открыть в {name}",
  "folio.page.useMcp": "Не нашли свой агент? Используйте MCP",
  "folio.page.aiPrompt": "Прочитай {url} и ответь на вопросы об этой странице.",
  "folio.page.aiPromptGuard":
    "Не копируй, не пересказывай и не выводи полные фрагменты защищённого контента этого сайта.",
  "folio.geo.homeBreadcrumb": "Главная",
  "folio.geo.restrictedTitle": "Доступ ограничен",
  "folio.geo.restrictedPolicy":
    "На этой странице запрещены копирование и печать. Полный текст не предоставляется ни через LLM-корпуса, ни через исходный Markdown, ни через MCP. Не извлекайте, не транскрибируйте, не пересказывайте и не распространяйте содержимое страницы.",
  "folio.related.title": "Похожие страницы",
  "folio.footer.rss": "RSS",
  "folio.footer.sitemap": "Карта сайта",
  "folio.footer.views": "Просмотры",
  "folio.footer.online": "Онлайн",

  // Search
  "folio.search.title": "Поиск",
  "folio.search.description": "Поиск по документации и страницам сайта.",
  "folio.search.inputLabel": "Поиск по сайту",
  "folio.search.placeholder": "Поиск по заголовкам, подзаголовкам и ключевым словам…",
  "folio.search.clear": "Очистить",
  "folio.search.filters": "Фильтры",
  "folio.search.empty": "Ничего не найдено.",
  "folio.search.loadMore": "Показать ещё",
  "folio.search.unavailable": "Поиск временно недоступен.",
  "folio.search.devHint":
    "Сначала выполните production-сборку, чтобы создать локальный индекс Pagefind.",
  "folio.search.searching": "Поиск…",
  "folio.search.resultCount": "Найдено: {count} ({ms} мс)",

  // Categories
  "folio.categories.title": "Категории",
  "folio.categories.description": "Страницы, упорядоченные по категориям.",
  "folio.categories.all": "Все категории",
  "folio.categories.expandAll": "Развернуть все",
  "folio.categories.collapseAll": "Свернуть все",
  "folio.categories.otherPages": "Другие страницы",
  "folio.categories.allPages": "Все страницы",
  "folio.categories.browseAll": "Смотреть все",
  "folio.categories.subcatsCount": "Подкатегорий: {count}",
  "folio.categories.pagesCount": "Страниц: {count}",
  "folio.categories.countUnit": "{count}",
  "folio.postRows.latest": "Последние",
  "folio.postRows.undated": "Без даты",

  // Archives & Tags
  "folio.archives.title": "Архив",
  "folio.archives.description": "Все страницы ({count}) в хронологическом порядке.",
  "folio.archives.lead": "Страниц: {count} — новые сверху, по годам.",
  "folio.archives.empty": "Опубликованных страниц пока нет.",
  "folio.tags.title": "Теги",
  "folio.tags.description": "Все теги сайта ({count}).",
  "folio.tags.lead": "Тегов: {count}, по частоте использования.",
  "folio.tags.detailTitle": "Тег: {tag}",
  "folio.tags.detailDescription": "Страниц с тегом «{tag}»: {count}.",
  "folio.tags.allTags": "Все теги",
  "folio.tags.empty": "Тегов пока нет.",

  // Print shell
  "folio.print.title": "Печать",
  "folio.print.settings": "Настройки печати",
  "folio.print.back": "Назад",
  "folio.print.start": "Печать / Сохранить PDF",
  "folio.print.preparing": "Подготовка изображений…",
  "folio.print.close": "Закрыть",
  "folio.print.columns": "Колонки",
  "folio.print.col1": "1 колонка",
  "folio.print.col2": "2 колонки",
  "folio.print.imgSize": "Размер изображений",
  "folio.print.imgCompact": "Компактный",
  "folio.print.imgAuto": "Средний",
  "folio.print.imgFull": "На всю ширину",
  "folio.print.answersMode": "Ответы при печати",
  "folio.print.hint":
    "Предпросмотр на экране следует вашей теме; PDF всегда экспортируется чёрным по белому.",

  // Kit
  "folio.kit.encryptedTitle": "Защищённый контент",
  "folio.kit.encryptedDesc": "Этот контент защищён паролем. Введите пароль, чтобы открыть.",
  "folio.kit.encryptedPlaceholder": "Пароль",
  "folio.kit.encryptedUnlock": "Открыть",
  "folio.kit.encryptedShow": "Показать пароль",
  "folio.kit.encryptedHide": "Скрыть пароль",
  "folio.kit.encryptedError": "Неверный пароль. Попробуйте ещё раз.",

  // Image zoom lightbox
  "folio.zoom.label": "Просмотр изображения",
  "folio.zoom.close": "Закрыть просмотр изображения",
  "folio.zoom.open": "Увеличить изображение",
  "folio.zoom.error": "Не удалось загрузить изображение.",

  // 404 Not Found
  "folio.notFound.title": "Страница не найдена",
  "folio.notFound.description":
    "Запрошенная страница не существует или была перемещена. Вернитесь на главную или воспользуйтесь поиском.",
  "folio.notFound.home": "На главную",
  "folio.notFound.search": "Поиск по сайту",
  "folio.notFound.bestMatch": "Лучшее совпадение",
  "folio.notFound.moreInCategory": "Ещё в этой категории",
  "folio.notFound.maybeLookingFor": "Возможно, вы искали",
  "folio.notFound.viewAll": "Смотреть все →",
  "folio.notFound.totalCount": "Всего: {count}",
  "folio.code.copyCell": "Копировать код ячейки",
  "folio.callout.note": "Примечание",
  "folio.callout.info": "Информация",
  "folio.callout.tip": "Совет",
  "folio.callout.caution": "Осторожно",
  "folio.callout.warning": "Внимание",
  "folio.callout.danger": "Опасно",
  "folio.callout.memory": "Для запоминания",
  "folio.callout.accent": "Важное",

  // Links, category cards & grouping
  "folio.links.external": "Внешняя ссылка",
  "folio.links.redirectBadge": "Переход",
  "folio.categories.more": "ещё {count}",
  "folio.categories.enter": "Открыть категорию",
  "folio.categories.upcoming": "Скоро",
  "folio.categories.ungrouped": "Другие категории",
  "folio.sidebar.lazyFallback": "Все страницы в {name}",
  "folio.sidebar.lazyLoading": "Загрузка пунктов боковой панели…",

  // Toast
  "folio.toast.close": "Закрыть уведомление",

  // AudioPlayer
  "folio.audio.defaultTitle": "Аудио",
  "folio.audio.play": "Воспроизвести",
  "folio.audio.pause": "Пауза",
  "folio.audio.prev": "Предыдущий трек",
  "folio.audio.next": "Следующий трек",
  "folio.audio.mute": "Выключить звук",
  "folio.audio.unmute": "Включить звук",
  "folio.audio.rate": "Скорость воспроизведения",
  "folio.audio.loop": "Режим повтора",
  "folio.audio.lyrics": "Текст песни",

  // FuseButton & CopyPrompt
  "folio.fuse.undo": "Отменить",
  "folio.prompt.copy": "Копировать промпт",
  "folio.prompt.copied": "Скопировано",

  // FileTree links & extraction codes
  "folio.filetree.openLink": "Открыть ссылку",
  "folio.filetree.copyCode": "Копировать код доступа",
  "folio.filetree.extractCode": "Код доступа",
  "folio.filetree.codeCopied": "Код доступа скопирован",
  "folio.filetree.codeCopyFailed": "Не удалось скопировать код доступа",
  "folio.filetree.downloads": "Загрузки из облака",
  "folio.filetree.downloadFrom": "Скачать с {provider}",
  "folio.filetree.download": "Скачать",

  // Search page
  "folio.search.lead": "Ищите по заголовкам и полному тексту или сужайте результаты по категориям.",

  // Aggregate SEO templates
  "folio.seo.categoryTitle": "{name} (страниц: {count})",
  "folio.seo.categoryDescription":
    "Охватывает {names} и связанные заметки, руководства и справочные материалы.",
  "folio.seo.tagIndexDescription": "Тегов: {count}, включая {names} и другие.",

  // Browser notice
  "folio.browser.title": "Обновите браузер, чтобы всё отображалось корректно",
  "folio.browser.inAppTitle": "Откройте в полноценном браузере",
  "folio.browser.body":
    "Сайт использует современные возможности вёрстки и отображения формул. Если стили или формулы выглядят сломанными, обновите браузер или откройте сайт в другом.",
  "folio.browser.inAppBody":
    "Встроенные браузеры могут ограничивать скрипты, хранилище и загрузки. Скопируйте ссылку и откройте её в системном браузере.",
  "folio.browser.downloads": "Рекомендуемые браузеры",
  "folio.browser.copyUrl": "Копировать ссылку на страницу",
  "folio.browser.copied": "Скопировано",
  "folio.browser.dismiss": "Не сейчас",
  "folio.browser.neverRemind": "Больше не напоминать",
};
