<p align="center">
  <img src="./assets/cover.png" alt="Редакционная иллюстрация обложки Folio" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <a href="zh-CN.md">简体中文</a> | <a href="zh-TW.md">繁體中文</a> | <a href="fr.md">Français</a> | <a href="es.md">Español</a> | <a href="pt.md">Português</a> | <strong>Русский</strong> | <a href="de.md">Deutsch</a> | <a href="ja.md">日本語</a> | <a href="ko.md">한국어</a>
</p>

> Тема для чтения в эстетике бумаги и чернил и высокопроизводительный фреймворк документации для Astro Starlight. 4 бумажные палитры, изолированные шрифты CJK и латиницы, математика без JavaScript, печать на белой бумаге, рабочая среда MindMap на чистом SVG и 37 MDX-компонентов без фреймворков.

Сайт на Folio сочетает интерфейс на 10 языках с моделью плагинов Starlight. Демо: [folio.hxcn.dev](https://folio.hxcn.dev/) | Исходный код пакета: [packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md).

## Возможности

- **4 бумажные палитры и 12 цветовых тем кода без JavaScript**: схемы серого, зеленого, кремового и темного оформления следуют системной настройке или ручному выбору с прерываемой анимацией смены темы за 420ms. Подсветка кода включает 12 тем Shiki, переключаемых через переменные CSS без перерисовки страницы, а также разделенную кнопку копирования для обычного текста и форматированного вывода в Word/RTF.
- **Изолированные шрифты, настройки читателя и математика без JavaScript**: 12 пресетов шрифтов CJK и 8 латинских загружаются по `unicode-range` с системными резервными шрифтами для японского, корейского и традиционного китайского. Читатели настраивают колонки, ширину контента, размер шрифта, интервалы и таблицы с 3 состояниями; формулы компилируются в нативный MathML со встроенным математическим шрифтом и без клиентского скрипта KaTeX.
- **Деревья категорий, поиск, архивы и теги**: до трех уровней категорий с проверкой на этапе сборки, предотвращающей появление страниц без категории, группировка нескольких досок через `categories.groups` и пункты быстрых ссылок в `links`. Отдельная страница `/search` работает на Pagefind 1.6 с изолированными по языкам индексами, рекурсивными фильтрами категорий и защитой от устаревших результатов; `/archives` и `/tags` подключаются опционально и изолированы по языкам.
- **Сворачиваемые ответы, печать на белой бумаге и единые водяные знаки**: блоки `<details data-answer>` по умолчанию свернуты и открываются переключателем в заголовке, а в конце страницы выводится сводная таблица. Опциональный каркас `/print/...` печатает черным по белому с таблицами на всю ширину и тремя размерами изображений и использует общий настраиваемый водяной знак для предпросмотра и экспорта MindMap.
- **Движок MindMap на чистом SVG**: 14 макетов рендерятся в тексте через блоки ```` ```mindmap ```` или `<MindMap />`, а опциональная полноэкранная рабочая среда `/mindmap` редактирует, импортирует и экспортирует JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io, SVG, PNG, JPG, PDF и автономный интерактивный HTML со встроенными шрифтами и водяными знаками.
- **37 компонентов Kit без фреймворков**: `AudioPlayer`, `FileTree` со структурированными узлами папок и файлов, `FuseButton` с отменой по таймеру обратного отсчета, `ButtonGroup`, `CopyPrompt`, `RichTable`, `Tabs`, `Callout` и другие импортируются напрямую в MDX и свободно вкладываются друг в друга. GFM, `RichTable` и DSL ```` ```table ```` используют единый алгоритм расчета ширины столбцов, а каждый компонент преобразуется в обычный Markdown в `/raw`, `llms.txt` и корпусах MCP.
- **Интерфейс на 10 языках**: встроенные словари подписей охватывают английский, упрощенный и традиционный китайский, французский, испанский, португальский, русский, немецкий, японский и корейский языки (223 ключа на язык с совпадающими плейсхолдерами). Переопределения компонентов, полноэкранные каркасы и маршруты вроде `/search` и `/categories` читают данные из одних и тех же таблиц.
- **Управление SEO, GEO, MCP и производительностью**: метаданные OG, JSON-LD, `/robots.txt` и `/rss.xml` включены по умолчанию; зеркала сырого Markdown, разделенное меню «Спросить ИИ», экспорт `llms.txt` и опциональные инструменты `/mcp` подключаются по желанию. Переключатели `perf.*` и `compat.*` настраивают стоимость рендеринга и резервные режимы для старых браузеров, а опциональные счетчики Umami запрашиваются один раз при входе без периодического опроса.

## Быстрый старт

Установите пакет темы из npm в проект на Starlight:

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

Подключите Folio в массиве `plugins` конфигурации Starlight (Folio является плагином Starlight, а не интеграцией верхнего уровня Astro):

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

Расширьте схему коллекции документации, чтобы поля front matter от Folio сохранялись:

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

## Экспорты пакета

- `starlight-theme-folio`: экспорт по умолчанию плагина Starlight и общие вспомогательные функции времени выполнения.
- `starlight-theme-folio/schema`: расширение схемы front matter `folioSchema` для коллекций документации Starlight.
- `starlight-theme-folio/kit`: все 37 MDX-компонентов из одного barrel-экспорта.
- `starlight-theme-folio/i18n`: десять таблиц подписей локалей вместе с хелперами `folioT` и `getFolioLabels`.
- `starlight-theme-folio/categories` и `starlight-theme-folio/locale`: хелперы дерева категорий и определения локали для пользовательских страниц.
- `starlight-theme-folio/print` и `starlight-theme-folio/print.css`: экспорты отдельного каркаса печати на белой бумаге.
- `starlight-theme-folio/build`: вспомогательные функции сборки для OG-изображений, `llms.txt`, корпуса MCP, оптимизации SVG и совместимости CSS.

## Структура репозитория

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

## Документация и ссылки

- Демо-сайт: [https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- Руководство по установке: [docs/user/installation.en.md](../docs/user/installation.en.md)
- Руководство по настройке: [docs/user/configuration.en.md](../docs/user/configuration.en.md)
- Справочник параметров: [docs/reference/options.en.md](../docs/reference/options.en.md)
- Токены CSS: [docs/reference/tokens.en.md](../docs/reference/tokens.en.md)
- Контракты подсистем: [docs/subsystems/index.en.md](../docs/subsystems/index.en.md)
- Руководство по развертыванию MCP: [docs/user/mcp-deployment.en.md](../docs/user/mcp-deployment.en.md)
- Участие в проекте и процесс выпуска релизов: [CONTRIBUTING.md](../CONTRIBUTING.md)

## Статус и релизы

- Пакет темы находится в `packages/starlight-theme-folio/` в версии `0.1.0` и подготовлен к первоначальной публикации в npm.
- Релизы выпускаются через Changesets (`.changeset/`) и `.github/workflows/release.yml` (ручной запуск `workflow_dispatch`). Ветка `main` служит исходной для релизов темы, а `demo` размещает демо-сайт на 10 языках.
- Опциональные peer-зависимости сборки (`satori`, `@resvg/resvg-js`, `sharp`, `svgo`) и опциональная peer-зависимость MCP-сервера (`@modelcontextprotocol/server`) требуют установки только при включении этих функций.

## Лицензия

Распространяется по [лицензии MIT](../LICENSE). Уведомления и лицензии сторонних ресурсов перечислены в [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md).
