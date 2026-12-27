---
title: Журнал изменений
description: "История разработки до релиза, обратно несовместимые изменения, заметки о миграции и связанная документация starlight-theme-folio."
pubDatetime: 2026-12-01T00:00:00Z
tags: [изменения, релизы]
---

Все значимые изменения `starlight-theme-folio` собраны в разделе `[Не выпущено]`, пока пакет остаётся предрелизным (`0.1.0` ещё не опубликован в npm).

## [Не выпущено]

### Добавлено

- **Автономный пакет и система тем «бумага и чернила»**:
  - Выделение `starlight-theme-folio` с экспортами подпутей `.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, `./locale`, `./i18n` и `./build`.
  - Четыре малоконтрастные схемы «бумага и чернила» (`gray`, `green`, `cream`, `dark`, откалиброванная по `#161512` с `theme-color: #1d1c18`), синхронизация с `system`, диагональные переходы View Transition и пустое переопределение `ThemeProvider`, чтобы двухрежимный скрипт Starlight никогда не затирал четырёхсхемные темы.
  - Создание `ReaderPrefs` (раскладка колонок, возврат ширины контента, видимость шапки, трёхрежимное отображение таблиц, независимые CJK- и латинские шрифты, тема подсветки кода, размер шрифта, межстрочный интервал прозы `2.05` и отступ блоков по умолчанию `1.3em`) и переопределений оболочки (`Head`, `Header`, сворачиваемая `Sidebar`, `PageFrame`, `MobileMenuToggle`, `BlockToc` без перекомпоновки с `tocCompact`, параллакс обложки `PageTitle`, `MarkdownContent`, `ReaderTip`, `Pagination`, `RelatedPosts` и `Footer` 2×2).
- **12 JS-независимых тем кода Shiki и раздельная кнопка копирования**:
  - Семантический движок тем Shiki (`styles/code-themes.css`) с темой кода по умолчанию `folio`, выровненной по палитре, и 11 отобранными темами Shiki, переключаемыми в `ThemeSelect` и `ReaderPrefs` через чистые CSS-свойства, без клиентской JS-переподсветки.
  - Обновление элементов копирования Expressive Code до раздельной кнопки с поддержкой режимов `styled` (HTML с форматированным текстом Word/RTF) и `plain`.
- **Движок MindMap на чистом SVG, рабочая область `/mindmap` и `FullscreenShell`**:
  - Добавление `components/FullscreenShell.astro` для автономных полноэкранных рабочих областей и опциональная маршрутизация рабочей области `mindmap: true` (`/mindmap`).
  - Построение движка MindMap на чистом SVG (`lib/mindmap/`, `<MindMap />` и блоки ```` ```mindmap ```` на чистом HAST с промежуточным ПО Vite в памяти и выводом в `outDir/mindmap-data/*.json`, без загрязнения `public/`): 14 раскладок, встроенное редактирование, защита от сбоев CJK-IME, перетаскивание, поиск, узлы формул/кода/изображений/вложенных карт, 8+ форматов импорта и экспорта (JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io) и точные относительно предпросмотра экспорты в SVG, PNG, прозрачный PNG, JPG, PDF, векторный PDF и офлайн-интерактивный HTML со встроенными шрифтами.
- **Единый настраиваемый водяной знак (`watermark`)**:
  - Единое ядро отрисовки водяного знака (`lib/watermark.ts`) с поддержкой `title`, `description`, `color` / `darkColor`, `opacity` / `darkOpacity`, `angle`, `titleFont` / `descriptionFont`, `layout` (`auto` / `center` / `tile`) и переключателей по целям; используется в предпросмотре `/print/` и PDF, живых областях MindMap, экспортах SVG/PNG/JPG/PDF и офлайн-HTML (включая экспорт SVG внутри просмотрщика), с отключением на странице через `watermark: false`.
- **30 компонентов Kit без фреймворка и произвольная вложенность контейнеров**:
  - Поставка 30 MDX-компонентов из `starlight-theme-folio/kit`: `RichTable`, `Row`, `Cell`, `Columns`, `Column`, `Callout`, `Card`, `MindMap`, `SelectDropdown` (меню с фиксированным позиционированием, автоматическим переворотом вверх и режимом только иконки), `Tabs`, `TabItem` (прямая ссылка по `#hash` URL и уведомления о скрытом контейнере `folio:container-reveal`), `Steps`, `FileTree`, `CardGrid`, `CodeBlock` (одиночный, многотабовый, `compact`), `Timeline`, `Accordion`, `AccordionItem` (с ограниченным областью вложенным `exclusive`), `Preview`, `PropsTable`, `Badge` (включая `variant="ink"`), `Kbd`, `Icon`, `LinkCard`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo`, `EncryptedContent` и `McpExample`.
  - Унификация повторного входа `.folio-prose-slot`, изоляция оттенков `--folio-cell-bg` и `--folio-surface-bg`, плавное движение поповеров по всему сайту (`lib/popover-manager.ts`, ни одного нативного `<select>`).
- **Расширения Markdown и умные таблицы**:
  - Блочный DSL таблиц ```` ```table ```` на чистом HAST (`remark-table`), умная раскладка таблиц (`rehype-table-layout` с `.folio-table-wrap`, режимами по ширине, фиксированным и плотным, подсказками переноса `<wbr>` и выравниванием `rowspan`), `remark-includes`, 8 цветных маркеров (`remark-marker` с семантическими псевдонимами), доступные с сенсора и клавиатуры `remark-abbreviations`, `remark-code-tabs`, `rehype-image-zoom`, `rehype-figure-math`, `remark-mermaid`, `rehype-card-grid` и `rehype-image-attrs`.
  - Значение `perf.katexOutput` по умолчанию переведено на нативный `"mathml"` без JS, встроен WOFF2 `Latin Modern Math` (`styles/mathml.css`), а Pagefind исключает `.katex-mathml` и `math annotation`.
- **Навигация, обнаружение и печать**:
  - Опциональные хронологические ленты `/archives`, страницы тем `/tags` и `/tags/[tag]`, `PostRows` с закреплёнными датами и вертикальными разделителями, многоуровневые `/categories` с проверками `onUncategorized` на этапе сборки, изолированный по языку `/search` на Pagefind 1.6, двуязычная витрина `/about` и предсказание URL для 404 (`lib/url-prediction.ts`) с бейджами `ink` «Лучшее совпадение», зависящими от уверенности, и `pathAliases`.
  - Сворачивание `<details data-answer>`, трёхрежимные элементы управления в шапке, приложения в конце страницы и автономный экспорт на белой бумаге `/print/[...slug]` с упреждающим декодированием изображений (`waitForPrintImages`), таблицами печати на всю ширину, трёхуровневым размером печатных изображений (`compact` / `auto` / `full`) и защитой от конфликтов маршрутов.
- **SEO, GEO, MCP, однократная аналитика Umami и проверки качества**:
  - Включённые по умолчанию Head SEO, JSON-LD, `/robots.txt`, `/rss.xml` и опциональный `/raw/[...id].md` (с деградацией MDX в Markdown без внешних зависимостей через `build/mdx-degrade.ts` для `/raw`, `llms*.txt` и MCP), раздельные меню «Спросить ИИ» в PageTitle, наборы `llms.txt`, генераторы корпусов MCP (`catalog.js` / `bodies.js`) с руководством по самостоятельному развёртыванию на 12 платформах и защитой AI/MCP для защищённого контента (`lib/ai-prompts.ts`).
  - `footer.analytics` с однократным запросом статистики Umami при входе (`cacheTtlMs: 0`, без фонового опроса, отображение `Views` и `Online` за последний час), общий `scheduleFolioAnalytics` для `Footer.astro` и `FullscreenShell.astro`, отчёт о виртуальных просмотрах (`trackFolioPageview` подключён к изменениям запросов в рабочей области MindMap) и подавление через `localStorage["umami.disabled"] === "1"`.
  - Многоуровневые CDN-заголовки `public/_headers` и 6-ступенчатый контроль `check:docs` (`check:i18n`, `check:cjk`, `check:answers`, `check:icons` по 90 SVG, `check:select` и `check:desc`), закреплённый в `AGENTS.md`.

### Изменено

- **Шрифты по умолчанию и изоляция Unicode**: для CJK по умолчанию задан `hei` (Heiti), для латиницы `mono` (Monospace) через явные идентификаторы по умолчанию; строгая изоляция `LATIN_UNICODE_RANGE` для всех латинских начертаний и перевод всех 4 CJK-вебшрифтов (`wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`) на нарезаемые по запросу CDN-таблицы стилей `cn-font-split` (ноль внешних запросов шрифтов при первой загрузке).
- **Пользовательские выпадающие меню и единый индикатор активности**: нативный переключатель языка `<select>` Starlight заменён пользовательским выпадающим меню `LanguageSelect` только с иконкой; `ThemeSelect`, `LanguageSelect`, `SelectDropdown` и селекторы ReaderPrefs объединены на общей левой акцентной направляющей `.folio-menu-option`.
- **Мобильная панель, карточки, пагинация и связанные записи**: переписана мобильная панель `<50rem` через `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts` (`data-folio-mobile-nav="open"` + `inert` для `.main-frame`), `CardGrid` и `/categories` переведены на адаптивные многоколоночные раскладки (`column-count: 2/3`), `Pagination` и `RelatedPosts` переведены на одноблочные сетки в 2 колонки с рамкой, гибридным IDF-скорингом и сопоставлением высот на этапе сборки, а подпись подвала по умолчанию изменена на `Starlight Folio` с поддержкой соцсети X.
- **Документация и позиционирование**: README, описание пакета, `/about` и главная страница выровнены вокруг чтения «бумага и чернила» в паре с высокопроизводительным фреймворком документации Starlight; устаревшие черновики дорожной карты удалены после переноса долговечных контрактов в документацию подсистем и справочник.

### Исправлено

- **BlockTOC и View Transitions**: исправлены 5 проблем `BlockToc` (выравнивание уровней заголовков по умолчанию на H2–H4, направляющие линии перехода уровней, отслеживание активного раздела при прокрутке, сохранение свёртки и очистка ClientRouter), добавлены внутристраничные защиты от дублирования `view-transition-name` в `CategoryCard` и `PostRows`, синхронизированы атрибуты шрифтов `data-folio-default-*` / `data-folio-valid-*` при `astro:before-swap`, исправлены ключи `dataset` статических 404 с дефисом и цифрой.
- **Печать, таблицы и вложенные контейнеры**: таблицы принудительно растянуты на всю ширину в предпросмотре печати, исправлено схлопывание `rowspan` в `rehype-table-layout`, откалиброван вертикальный отступ хронологии печати (`left: 0.25rem`), учтён `[hidden]` для `.folio-prefs-section` и `.print-control`, удалён неиспользуемый `.is-active` у `.print-answers-appendix`, исправлена отрисовка Mermaid в скрытой вкладке через `folio:container-reveal` и исправлено протекание области действия вложенного `<Accordion exclusive>`.
- **Иконки панели инструментов и ресурсы**: удалены конкурирующие переопределения специфичности `.folio-code-toolbtn svg`, исправлено зависание при двойном клике в копировании `Mermaid` с таймерами `WeakMap`, в `EncryptedContent` добавлены `Icon.eyeOff` + `aria-pressed`, ограничен `assetsInlineLimit` Vite, чтобы SVG-спрайты никогда не встраивались в URI `data:`, и явно объявлены runtime-зависимости (`shiki`, `fflate`, `hast-*`, `unist-*`).

### Обратно несовместимые изменения

- **Чистое пространство имён `--folio-*` и базовая платформа**: требует Astro 7 (`>=7.0.0 <8`), `@astrojs/starlight >=0.43.0 <1`, `scopedStyleStrategy: "where"` и использует идентификаторы `--folio-*` / `folio-*` / `data-folio-*` во всех стилях, атрибутах и ключах хранилища.
- **`perf.prosePatch` и строгая проверка шрифтов**: используется `perf.prosePatch` (`"off" | "warn" | "apply"`, по умолчанию `"warn"`), а пользовательские не встроенные семейства `fonts` выбрасывают ошибку при запуске, если не указаны `woff2` или `stylesheet`.
- **Необязательность схемы `printable` и нативный `footer.analytics`**: `folioSchema` задаёт `printable: z.boolean().optional()`, поэтому только явные `printable: false` или `copyable: false` включают защиты AI/MCP для защищённого контента; `footer.analytics` заменяет пользовательские обёртки `Footer` для отслеживания Umami.

### Заметки о миграции

1. Убедитесь, что `astro.config.mjs` задаёт `scopedStyleStrategy: "where"` и `markdown: { processor: unified({}) }` при использовании Markdown-плагинов Folio.
2. Убедитесь, что `src/content.config.ts` расширяет схему Starlight через `docsSchema({ extend: folioSchema })`.
3. Перенесите любую пользовательскую конфигурацию обёртки `Footer` для Umami (`websiteId`, `shareUrl`, `scripts`) в `folio({ footer: { analytics } })`.
4. Убедитесь, что пользовательские записи WebFont в `fonts` содержат `woff2` или `stylesheet`, и явно задайте `fonts.default`, если предпочитаете Songti + Serif вместо Heiti + Monospace.
5. Обновите устаревшие ссылки `/docs/roadmap/` на `/changelog/` или `/docs/subsystems/`.

### Связанная документация

- [Установка и настройка схемы](/ru/docs/user/installation/)
- [Справочник параметров](/ru/getting-started/configuration/)
- [Токены дизайна](/ru/docs/reference/tokens/)
- [Контракты подсистем](/ru/docs/subsystems/)
- [Карта репозитория](/ru/docs/develop/repo-map/)
- [Проверка и бенчмарки](/ru/docs/develop/testing/)
- [Руководство по самостоятельному развёртыванию MCP (12 платформ)](/ru/docs/user/mcp-deployment/)
