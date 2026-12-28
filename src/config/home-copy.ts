export type HomeCopy = {
  titleFull: string;
  titlePrefix: string;
  titlePhrases: string[];
  titleSuffix: string;
  lead: string;
  primaryCta: string;
  tertiaryCta: string;
  installTitle: string;
  featuresTitle: string;
  featuresLead: string;
  categoriesTitle: string;
  categoriesLead: string;
  categoriesCta: string;
  recentTitle: string;
  recentLead: string;
  archivesCta: string;
  tagsCta: string;
  features: { id: string; title: string; desc: string; href: string }[];
};

export const homeCopyExtra: Record<
  "zh-TW" | "fr" | "es" | "pt" | "ru" | "de" | "ja" | "ko",
  HomeCopy
> = {
  "zh-TW": {
    titleFull: "一個閱讀友善、高效能的 Astro Starlight 文件框架",
    titlePrefix: "一個",
    titlePhrases: ["閱讀友善", "高效能", "Astro Starlight"],
    titleSuffix: "文件框架",
    lead: "閱讀友善：紙墨配色與字體隔離載入，排版交給讀者決定。高效能：零 JS 公式與建置期渲染。元件齊全：數十個零框架 MDX 元件。",
    primaryCta: "閱讀文件",
    tertiaryCta: "瀏覽元件庫",
    installTitle: "快速安裝",
    featuresTitle: "核心能力與效能工程",
    featuresLead:
      "配色與字體照顧長文閱讀，建置期渲染與分層快取保住速度，零框架元件與思維導圖工作台覆蓋日常寫作。",
    categoriesTitle: "分類導覽",
    categoriesLead: "依指南、元件與參考建立多層分類樹，內建建置期未分類檢查，卡片版型一致。",
    categoriesCta: "所有分類",
    recentTitle: "最近更新",
    recentLead: "依發布時間倒序列出最新指南與元件文件，可再透過歸檔與標籤篩選。",
    archivesCta: "查看歸檔",
    tagsCta: "全部標籤",
    features: [
      {
        id: "theme",
        title: "四種紙墨配色，12 套程式碼主題",
        desc: "灰、綠、米、深四組紙墨色階跟隨系統切換，程式碼高亮透過 CSS 變數更新，不必重繪頁面。複製按鈕支援純文字與保留樣式的富文字兩種格式。",
        href: "/zh-tw/reading/themes/",
      },
      {
        id: "reading",
        title: "字體隔離、排版可調、零 JS 公式",
        desc: "12 種中文字體與 8 種西文字體按 Unicode 區段隔離載入，欄數、寬度、字級與區塊間距由讀者調整。公式在建置期輸出原生 MathML 並隨包數學字體，首屏不發外部請求。",
        href: "/zh-tw/reading/fonts/",
      },
      {
        id: "answers",
        title: "折疊答案、白紙列印與統一浮水印",
        desc: "答案預設收合，可從頂欄一次展開或隱藏。列印版面為白紙黑字，表格全寬、圖片三種尺寸。列印與思維導圖匯出共用同一組可設定浮水印。",
        href: "/zh-tw/reading/print-watermark/",
      },
      {
        id: "kit",
        title: "37 個零框架元件，可任意巢狀",
        desc: "卡片、容器、富表格、媒體與檔案樹在 MDX 中匯入即渲染，容器之間可以互相包裹，匯出 Markdown 時自動降階為純文字結構。思維導圖工作台另提供 14 種版型與 SVG、PNG、PDF、離線 HTML 匯出。",
        href: "/zh-tw/components/",
      },
      {
        id: "search",
        title: "獨立搜尋頁與分類樹篩選",
        desc: "Pagefind 獨立搜尋頁可依分類樹篩選文件，索引按語言分開建立。連續輸入關鍵字時，較早送出的查詢結果不會覆蓋新結果。",
        href: "/zh-tw/features/search/",
      },
      {
        id: "llms",
        title: "LLM 與 Agent 語料介面",
        desc: "每篇文件都附原始 Markdown 鏡像，MDX 元件自動降階為純文字，llms.txt 索引隨建置產生。頂欄「問問 AI」選單可複製原文或交給外部 AI，另提供四個唯讀 MCP 工具與常見用戶端接入範本。",
        href: "/zh-tw/ai/connect/",
      },
    ],
  },
  fr: {
    titleFull: "Un framework Astro Starlight agréable à lire et performant pour vos docs",
    titlePrefix: "Un framework ",
    titlePhrases: ["agréable à lire", "haute performance", "Astro Starlight"],
    titleSuffix: "pour vos docs",
    lead: "Lecture agréable : palettes papier et polices chargées séparément, la mise en page reste entre les mains du lecteur. Rapidité : maths sans JavaScript et rendu à la compilation. Composants : des dizaines de composants MDX sans framework.",
    primaryCta: "Lire la documentation",
    tertiaryCta: "Parcourir les composants",
    installTitle: "Installation rapide",
    featuresTitle: "Fonctionnalités et optimisation",
    featuresLead:
      "Palettes et polices pensées pour les longs textes, rendu à la compilation et cache par niveaux pour garder des pages vives, composants sans framework et atelier de cartes mentales pour l'écriture quotidienne.",
    categoriesTitle: "Parcourir par catégorie",
    categoriesLead:
      "Arborescences à plusieurs niveaux pour guides, composants et références, avec contrôle des pages non classées à la compilation et cartes adaptatives.",
    categoriesCta: "Toutes les catégories",
    recentTitle: "Mises à jour récentes",
    recentLead:
      "Guides et pages de composants les plus récents, du plus neuf au plus ancien, avec accès aux archives et aux étiquettes.",
    archivesCta: "Voir les archives",
    tagsCta: "Toutes les étiquettes",
    features: [
      {
        id: "theme",
        title: "Quatre palettes papier, 12 thèmes de code",
        desc: "Gris, vert, crème et anthracite suivent le thème du système. La coloration syntaxique passe par des variables CSS, sans redessiner la page, et le bouton de copie propose texte brut ou texte mis en forme.",
        href: "/fr/reading/themes/",
      },
      {
        id: "reading",
        title: "Polices isolées, typographie réglable, maths sans JS",
        desc: "12 polices CJK et 8 polices latines se chargent par plage Unicode. Le lecteur règle colonnes, largeur, taille du texte et espacement des blocs. Les formules deviennent du MathML natif à la compilation avec une police mathématique embarquée : aucun appel externe au premier affichage.",
        href: "/fr/reading/fonts/",
      },
      {
        id: "answers",
        title: "Réponses repliées, impression sur papier blanc, filigrane unique",
        desc: "Les réponses restent repliées jusqu'au bouton de la barre supérieure. L'impression sort en noir sur blanc, avec tableaux pleine largeur et trois tailles d'images. Impression et export des cartes mentales partagent le même filigrane configurable.",
        href: "/fr/reading/print-watermark/",
      },
      {
        id: "kit",
        title: "37 composants sans framework, imbriqués à volonté",
        desc: "Cartes, conteneurs, tableaux enrichis, médias et arborescences de fichiers s'affichent dès l'import en MDX et s'emboîtent librement, puis redeviennent du texte structuré à l'export Markdown. L'atelier de cartes mentales ajoute 14 dispositions avec export SVG, PNG, PDF ou HTML hors ligne.",
        href: "/fr/components/",
      },
      {
        id: "search",
        title: "Page de recherche dédiée et filtres par catégorie",
        desc: "La page /search repose sur Pagefind, filtre les résultats par arborescence de catégories et garde un index séparé par langue. Lors d'une saisie rapide, la réponse d'une requête précédente n'écrase jamais les résultats récents.",
        href: "/fr/features/search/",
      },
      {
        id: "llms",
        title: "Corpus Markdown pour LLM et agents",
        desc: "Chaque page possède un miroir en Markdown brut où les composants MDX redeviennent du texte, et l'index llms.txt est généré à la compilation. Le menu « Demander à l'IA » copie le texte ou l'envoie à un outil d'IA externe. Quatre outils MCP en lecture seule et des modèles de configuration pour Claude Code ou Cursor facilitent la connexion des agents.",
        href: "/fr/ai/connect/",
      },
    ],
  },
  es: {
    titleFull:
      "Un framework Astro Starlight fácil de leer y de alto rendimiento para tu documentación",
    titlePrefix: "Un framework ",
    titlePhrases: ["fácil de leer", "de alto rendimiento", "Astro Starlight"],
    titleSuffix: "para tu documentación",
    lead: "Lectura cómoda: paletas de papel y fuentes cargadas por separado, con la maquetación en manos del lector. Rendimiento: matemáticas sin JavaScript y renderizado en tiempo de compilación. Componentes: decenas de componentes MDX sin framework.",
    primaryCta: "Leer la documentación",
    tertiaryCta: "Explorar componentes",
    installTitle: "Instalación rápida",
    featuresTitle: "Funciones y optimización",
    featuresLead:
      "Paletas y tipografía pensadas para textos largos, renderizado en compilación y caché por niveles para mantener la velocidad, componentes sin framework y un taller de mapas mentales para escribir a diario.",
    categoriesTitle: "Explorar por categoría",
    categoriesLead:
      "Árboles de categorías de varios niveles para guías, componentes y referencias, con control de entradas sin clasificar en la compilación y tarjetas adaptables.",
    categoriesCta: "Todas las categorías",
    recentTitle: "Actualizaciones recientes",
    recentLead:
      "Guías y documentación de componentes más recientes en orden inverso de publicación, con acceso al archivo y a las etiquetas.",
    archivesCta: "Ver el archivo",
    tagsCta: "Todas las etiquetas",
    features: [
      {
        id: "theme",
        title: "Cuatro paletas de papel, 12 temas de código",
        desc: "Gris, verde, crema y carbón siguen la preferencia del sistema. El resaltado de código cambia mediante variables CSS sin volver a renderizar la página, y el botón de copiar ofrece texto plano o texto con formato.",
        href: "/es/reading/themes/",
      },
      {
        id: "reading",
        title: "Fuentes aisladas, tipografía ajustable y matemáticas sin JS",
        desc: "12 fuentes CJK y 8 latinas se cargan según su rango Unicode. El lector ajusta columnas, ancho, tamaño de letra y espaciado de bloques. Las fórmulas se generan como MathML nativo durante la compilación con una fuente matemática incluida, sin peticiones externas en la primera carga.",
        href: "/es/reading/fonts/",
      },
      {
        id: "answers",
        title: "Respuestas plegadas, impresión en papel blanco y marca de agua única",
        desc: "Las respuestas permanecen plegadas hasta que se despliegan desde la barra superior. La versión para imprimir usa fondo blanco, tablas a ancho completo y tres tamaños de imagen. Impresión y exportación de mapas mentales comparten una misma marca de agua configurable.",
        href: "/es/reading/print-watermark/",
      },
      {
        id: "kit",
        title: "37 componentes sin framework, anidables entre sí",
        desc: "Tarjetas, contenedores, tablas enriquecidas, multimedia y árboles de archivos se renderizan al importarlos en MDX y se anidan libremente, y al exportar a Markdown vuelven a ser texto estructurado. El taller de mapas mentales añade 14 disposiciones con exportación a SVG, PNG, PDF y HTML sin conexión.",
        href: "/es/components/",
      },
      {
        id: "search",
        title: "Página de búsqueda propia y filtros por categoría",
        desc: "La página /search usa Pagefind, filtra resultados según el árbol de categorías y mantiene un índice separado por idioma. Al escribir varias palabras seguidas, la respuesta de una consulta anterior nunca sobrescribe los resultados nuevos.",
        href: "/es/features/search/",
      },
      {
        id: "llms",
        title: "Corpus en Markdown para LLM y agentes",
        desc: "Cada página tiene una copia en Markdown puro donde los componentes MDX vuelven a ser texto, y el índice llms.txt se genera al compilar. El menú « Preguntar a la IA » copia el original o lo pasa a herramientas externas de IA. Cuatro herramientas MCP de solo lectura y plantillas para clientes como Claude Code o Cursor facilitan conectar un agente.",
        href: "/es/ai/connect/",
      },
    ],
  },
  pt: {
    titleFull:
      "Um framework Astro Starlight agradável de ler e de alto desempenho para a sua documentação",
    titlePrefix: "Um framework ",
    titlePhrases: ["agradável de ler", "de alto desempenho", "Astro Starlight"],
    titleSuffix: "para a sua documentação",
    lead: "Leitura confortável: paletas de papel e fontes carregadas de forma isolada, com a diagramação nas mãos do leitor. Desempenho: matemática sem JavaScript e renderização na compilação. Componentes: dezenas de componentes MDX sem framework.",
    primaryCta: "Ler a documentação",
    tertiaryCta: "Explorar componentes",
    installTitle: "Instalação rápida",
    featuresTitle: "Recursos e otimização",
    featuresLead:
      "Paletas e tipografia para leituras longas, renderização na compilação e cache em camadas para manter a agilidade, componentes sem framework e uma mesa de mapas mentais para o dia a dia da escrita.",
    categoriesTitle: "Navegar por categoria",
    categoriesLead:
      "Árvores de categorias em vários níveis para guias, componentes e referências, com verificação de itens sem categoria na compilação e cartões adaptáveis.",
    categoriesCta: "Todas as categorias",
    recentTitle: "Atualizações recentes",
    recentLead:
      "Guias e páginas de componentes mais recentes em ordem inversa de publicação, com acesso aos arquivos e às etiquetas.",
    archivesCta: "Ver arquivos",
    tagsCta: "Todas as etiquetas",
    features: [
      {
        id: "theme",
        title: "Quatro paletas de papel, 12 temas de código",
        desc: "Cinza, verde, creme e carvão acompanham a preferência do sistema. O realce de código muda por variáveis CSS sem redesenhar a página, e o botão de copiar oferece texto simples ou texto formatado.",
        href: "/pt/reading/themes/",
      },
      {
        id: "reading",
        title: "Fontes isoladas, tipografia ajustável e matemática sem JS",
        desc: "12 fontes CJK e 8 latinas carregam por intervalo Unicode. O leitor ajusta colunas, largura, tamanho da fonte e espaçamento entre blocos. As fórmulas viram MathML nativo na compilação com uma fonte matemática embutida, sem requisições externas na primeira tela.",
        href: "/pt/reading/fonts/",
      },
      {
        id: "answers",
        title: "Respostas recolhidas, impressão em papel branco e marca d'água única",
        desc: "As respostas ficam recolhidas até serem abertas pela barra superior. A versão de impressão sai em preto e branco, com tabelas em largura total e três tamanhos de imagem. Impressão e exportação de mapas mentais usam a mesma marca d'água configurável.",
        href: "/pt/reading/print-watermark/",
      },
      {
        id: "kit",
        title: "37 componentes sem framework, aninháveis livremente",
        desc: "Cartões, contêineres, tabelas ricas, mídias e árvores de arquivos renderizam ao serem importados no MDX e se aninham livremente, voltando a ser texto estruturado na exportação para Markdown. A mesa de mapas mentais oferece ainda 14 layouts e exportação em SVG, PNG, PDF ou HTML offline.",
        href: "/pt/components/",
      },
      {
        id: "search",
        title: "Página de busca própria e filtros por categoria",
        desc: "A página /search usa Pagefind, filtra resultados pela árvore de categorias e mantém um índice separado por idioma. Ao digitar várias palavras seguidas, a resposta de uma consulta antiga nunca sobrescreve os resultados novos.",
        href: "/pt/features/search/",
      },
      {
        id: "llms",
        title: "Corpus em Markdown para LLM e agentes",
        desc: "Cada página tem um espelho em Markdown puro com os componentes MDX convertidos em texto, e o índice llms.txt é gerado na compilação. O menu « Perguntar à IA » copia o original ou envia a página para ferramentas externas de IA. Quatro ferramentas MCP somente de leitura e modelos para clientes como Claude Code ou Cursor facilitam a conexão de agentes.",
        href: "/pt/ai/connect/",
      },
    ],
  },
  ru: {
    titleFull:
      "Удобный для чтения, высокопроизводительный фреймворк документации на Astro Starlight",
    titlePrefix: "",
    titlePhrases: ["Удобный для чтения", "Высокопроизводительный", "Astro Starlight"],
    titleSuffix: "фреймворк документации",
    lead: "Чтение: бумажные палитры и раздельная загрузка шрифтов, настройки типографики остаются у читателя. Скорость: формулы без JavaScript и рендеринг на этапе сборки. Компоненты: десятки MDX-компонентов без фреймворка.",
    primaryCta: "Читать документацию",
    tertiaryCta: "Смотреть компоненты",
    installTitle: "Быстрая установка",
    featuresTitle: "Возможности и оптимизация",
    featuresLead:
      "Палитры и шрифты для длинных текстов, рендеринг при сборке и многоуровневое кэширование для скорости, компоненты без фреймворка и мастерская ментальных карт для повседневной работы с текстом.",
    categoriesTitle: "Разделы по категориям",
    categoriesLead:
      "Многоуровневые деревья для руководств, компонентов и справочников с проверкой неотнесённых страниц при сборке и единым оформлением карточек.",
    categoriesCta: "Все категории",
    recentTitle: "Последние обновления",
    recentLead:
      "Новые руководства и страницы компонентов в обратном порядке публикации, с переходом к архиву и тегам.",
    archivesCta: "Открыть архив",
    tagsCta: "Все теги",
    features: [
      {
        id: "theme",
        title: "Четыре бумажные палитры, 12 тем для кода",
        desc: "Серая, зелёная, кремовая и тёмная палитры следуют настройкам системы. Подсветка кода переключается через CSS-переменные без перерисовки страницы, а кнопка копирования даёт обычный текст или текст с форматированием.",
        href: "/ru/reading/themes/",
      },
      {
        id: "reading",
        title: "Раздельные шрифты, гибкая типографика и формулы без JS",
        desc: "12 китайских и японских шрифтов и 8 латинских загружаются по диапазонам Unicode. Читатель меняет число колонок, ширину, размер текста и отступы блоков. Формулы собираются в нативный MathML со встроенным математическим шрифтом, поэтому первый показ не делает внешних запросов.",
        href: "/ru/reading/fonts/",
      },
      {
        id: "answers",
        title: "Свёрнутые ответы, печать на белом и единый водяной знак",
        desc: "Ответы по умолчанию свёрнуты и раскрываются или скрываются кнопкой в верхней панели. Печатная версия даёт чёрный текст на белом, таблицы на всю ширину и три размера изображений. Печать и экспорт ментальных карт используют один настраиваемый водяной знак.",
        href: "/ru/reading/print-watermark/",
      },
      {
        id: "kit",
        title: "37 компонентов без фреймворка, свободное вложение",
        desc: "Карточки, контейнеры, расширенные таблицы, медиа и деревья файлов отображаются сразу при импорте в MDX и свободно вкладываются друг в друга, а при экспорте в Markdown сводятся к простой текстовой структуре. Редактор ментальных карт дополнительно предлагает 14 раскладок и экспорт в SVG, PNG, PDF или автономный HTML.",
        href: "/ru/components/",
      },
      {
        id: "search",
        title: "Отдельная страница поиска и фильтры по категориям",
        desc: "Страница /search работает на Pagefind, фильтрует выдачу по дереву категорий и держит отдельный индекс для каждого языка. При быстром вводе ответ на старый запрос не перезапишет результаты нового.",
        href: "/ru/features/search/",
      },
      {
        id: "llms",
        title: "Markdown для LLM и агентов",
        desc: "Для каждой страницы есть зеркало в исходном Markdown, где компоненты MDX сводятся к тексту, а индекс llms.txt собирается при компиляции. Меню «Спросить ИИ» копирует текст или передаёт страницу во внешние ИИ-сервисы. Четыре инструмента MCP только для чтения и шаблоны для Claude Code, Cursor и других клиентов упрощают подключение агентов.",
        href: "/ru/ai/connect/",
      },
    ],
  },
  de: {
    titleFull: "Ein lesefreundliches, performantes Astro-Starlight-Framework für Dokumentation",
    titlePrefix: "Ein ",
    titlePhrases: ["lesefreundliches", "performantes", "Astro-Starlight-"],
    titleSuffix: "Framework",
    lead: "Lesefreundlich: Papierfarben und getrennt geladene Schriften, das Layout bleibt beim Leser. Schnell: Mathematik ohne JavaScript und Rendern beim Build. Komponentenreich: Dutzende MDX-Komponenten ohne Framework.",
    primaryCta: "Dokumentation lesen",
    tertiaryCta: "Komponenten ansehen",
    installTitle: "Schnelle Installation",
    featuresTitle: "Funktionen und Performance",
    featuresLead:
      "Farben und Schriften für lange Texte, Build-Zeit-Rendering und gestaffeltes Caching für Tempo, Framework-freie Komponenten und eine MindMap-Werkstatt für den Alltag beim Schreiben.",
    categoriesTitle: "Nach Kategorien stöbern",
    categoriesLead:
      "Mehrstufige Kategoriebäume für Anleitungen, Komponenten und Referenz, mit Build-Prüfung für nicht zugeordnete Seiten und einheitlichem Kartenlayout.",
    categoriesCta: "Alle Kategorien",
    recentTitle: "Neueste Aktualisierungen",
    recentLead:
      "Die neuesten Anleitungen und Komponentenseiten in umgekehrter Veröffentlichungsreihenfolge, mit Zugang zu Archiv und Schlagwörtern.",
    archivesCta: "Archiv ansehen",
    tagsCta: "Alle Schlagwörter",
    features: [
      {
        id: "theme",
        title: "Vier Papierpaletten, 12 Code-Designs",
        desc: "Grau, Grün, Creme und Anthrazit folgen der Systemeinstellung. Die Syntaxhervorhebung wechselt über CSS-Variablen ohne Neurendern der Seite, die Kopier-Schaltfläche bietet reinen Text oder formatierten Text.",
        href: "/de/reading/themes/",
      },
      {
        id: "reading",
        title: "Getrennte Schriften, anpassbare Typografie, Mathematik ohne JS",
        desc: "12 CJK- und 8 lateinische Schriften laden nach Unicode-Bereich. Leser stellen Spalten, Breite, Schriftgröße und Blockabstände ein. Formeln werden beim Build zu nativem MathML mit mitgelieferter Mathematikschrift, der erste Aufruf benötigt keine externen Anfragen.",
        href: "/de/reading/fonts/",
      },
      {
        id: "answers",
        title: "Eingeklappte Antworten, Weißpapier-Druck, ein Wasserzeichen",
        desc: "Antworten bleiben eingeklappt, bis die Kopfzeile sie ein- oder ausblendet. Die Druckansicht setzt schwarzen Text auf Weiß, Tabellen über volle Breite und drei Bildgrößen. Druck und MindMap-Export nutzen dasselbe konfigurierbare Wasserzeichen.",
        href: "/de/reading/print-watermark/",
      },
      {
        id: "kit",
        title: "37 Komponenten ohne Framework, beliebig verschachtelbar",
        desc: "Karten, Container, erweiterte Tabellen, Medien und Dateibäume werden beim Import in MDX direkt gerendert, lassen sich frei verschachteln und fallen beim Markdown-Export auf einfache Textstruktur zurück. Die MindMap-Werkstatt ergänzt 14 Layouts mit Export als SVG, PNG, PDF oder Offline-HTML.",
        href: "/de/components/",
      },
      {
        id: "search",
        title: "Eigene Suchseite und Kategorie-Filter",
        desc: "Die Seite /search läuft mit Pagefind, filtert Treffer nach dem Kategoriebaum und hält getrennte Indizes je Sprache bereit. Bei schneller Eingabe überschreibt eine langsame Antwort auf eine ältere Anfrage niemals die neueren Treffer.",
        href: "/de/features/search/",
      },
      {
        id: "llms",
        title: "Markdown für LLMs und Agenten",
        desc: "Jede Seite liegt zusätzlich als reines Markdown vor, mit zu Text zurückgeführten MDX-Komponenten, und der Index llms.txt entsteht beim Build. Das Menü „KI fragen“ kopiert den Originaltext oder übergibt ihn an externe KI-Dienste. Vier MCP-Werkzeuge nur zum Lesen und Konfigurationsvorlagen für Claude Code, Cursor und andere Clients erleichtern die Anbindung von Agenten.",
        href: "/de/ai/connect/",
      },
    ],
  },
  ja: {
    titleFull: "読みやすく高性能な Astro Starlight ドキュメントフレームワーク",
    titlePrefix: "",
    titlePhrases: ["読みやすい", "高性能", "Astro Starlight"],
    titleSuffix: "ドキュメントフレームワーク",
    lead: "読みやすい：紙とインクの配色とフォントの分離読み込みで、組版は読者が決められる。高性能：JavaScript 不要の数式とビルド時レンダリング。コンポーネントが豊富：数十種類のゼロフレームワーク MDX コンポーネント。",
    primaryCta: "ドキュメントを読む",
    tertiaryCta: "コンポーネントを見る",
    installTitle: "クイックインストール",
    featuresTitle: "主な機能とパフォーマンス最適化",
    featuresLead:
      "配色とフォントは長文の読書向け、ビルド時レンダリングと階層キャッシュで表示を速く保ち、ゼロフレームワークのコンポーネントとマインドマップ作業台で日々の執筆を支えます。",
    categoriesTitle: "カテゴリーから探す",
    categoriesLead:
      "ガイド、コンポーネント、リファレンスの多階層ツリー。ビルド時に未分類ページを検査し、カードの見た目もそろえています。",
    categoriesCta: "すべてのカテゴリー",
    recentTitle: "最近の更新",
    recentLead:
      "新しいガイドとコンポーネントのドキュメントを公開日時の新しい順に並べ、アーカイブやタグからも絞り込めます。",
    archivesCta: "アーカイブを見る",
    tagsCta: "すべてのタグ",
    features: [
      {
        id: "theme",
        title: "4 種の紙調配色、12 種のコードテーマ",
        desc: "グレー、グリーン、ベージュ、ダークの 4 段階がシステム設定に追従します。コードハイライトは CSS 変数で切り替わるためページを再描画せず、コピーボタンはプレーンテキストと書式付きテキストに対応します。",
        href: "/ja/reading/themes/",
      },
      {
        id: "reading",
        title: "フォントの分離読み込み、調整可能な組版、JS 不要の数式",
        desc: "12 種の日本語・中国語フォントと 8 種の欧文フォントを Unicode 範囲ごとに読み込みます。段数、幅、文字サイズ、ブロック間隔は読者が調整できます。数式はビルド時にネイティブ MathML へ出力し、数式フォントも同梱するため初回表示で外部リクエストは発生しません。",
        href: "/ja/reading/fonts/",
      },
      {
        id: "answers",
        title: "折りたたみ解答、白紙印刷、共通の透かし",
        desc: "解答は既定で折りたたまれ、上部バーから一括して開閉できます。印刷時は白地に黒字、表は全幅、画像は 3 段階のサイズに対応します。印刷とマインドマップの書き出しは同じ設定可能な透かしを共有します。",
        href: "/ja/reading/print-watermark/",
      },
      {
        id: "kit",
        title: "37 個のゼロフレームワークコンポーネント、自由な入れ子",
        desc: "カード、コンテナー、リッチテーブル、メディア、ファイルツリーは MDX で読み込むだけで描画され、自由に入れ子にできます。Markdown へ書き出す際はテキスト構造に変換されます。マインドマップの作業台では 14 種類のレイアウトを用意し、SVG、PNG、PDF、オフライン HTML への書き出しに対応しています。",
        href: "/ja/components/",
      },
      {
        id: "search",
        title: "専用検索ページとカテゴリー絞り込み",
        desc: "/search の専用ページは Pagefind で動作し、カテゴリーツリーでの絞り込みと言語ごとの独立したインデックスに対応しています。連続してキーワードを入力しても、先に送った検索の結果が新しい結果を上書きすることはありません。",
        href: "/ja/features/search/",
      },
      {
        id: "llms",
        title: "LLM とエージェントへの本文提供",
        desc: "各ページには元の Markdown ミラーがあり、MDX コンポーネントはプレーンテキストに展開されます。llms.txt インデックスもビルド時に生成されます。「AI に聞く」メニューから本文のコピーや外部 AI への受け渡しができ、4 つの読み取り専用 MCP ツールと Claude Code などの設定テンプレートも用意しています。",
        href: "/ja/ai/connect/",
      },
    ],
  },
  ko: {
    titleFull: "읽기 편하고 고성능인 Astro Starlight 문서 프레임워크",
    titlePrefix: "",
    titlePhrases: ["읽기 편한", "고성능", "Astro Starlight"],
    titleSuffix: "문서 프레임워크",
    lead: "읽기 편함: 종이 톤 팔레트와 글꼴 분리 로딩으로 판형을 독자가 정합니다. 고성능: JavaScript 없는 수식과 빌드 시 렌더링. 풍부한 컴포넌트: 수십 개의 프레임워크 없는 MDX 컴포넌트.",
    primaryCta: "문서 읽기",
    tertiaryCta: "컴포넌트 둘러보기",
    installTitle: "빠른 설치",
    featuresTitle: "주요 기능과 성능 최적화",
    featuresLead:
      "긴 글을 위한 색상과 글꼴, 빌드 시 렌더링과 계층 캐시로 유지하는 속도, 프레임워크 없는 컴포넌트와 마인드맵 작업대로 일상적인 문서 작성을 돕습니다.",
    categoriesTitle: "카테고리로 찾기",
    categoriesLead:
      "가이드, 컴포넌트, 레퍼런스를 위한 다단계 카테고리 트리와 빌드 시 미분류 항목 검사, 일관된 카드 레이아웃을 제공합니다.",
    categoriesCta: "모든 카테고리",
    recentTitle: "최근 업데이트",
    recentLead:
      "최신 가이드와 컴포넌트 문서를 게시일 역순으로 보여 주며, 보관함과 태그로도 좁힐 수 있습니다.",
    archivesCta: "보관함 보기",
    tagsCta: "모든 태그",
    features: [
      {
        id: "theme",
        title: "네 가지 종이 톤 팔레트, 12개 코드 테마",
        desc: "회색, 초록, 베이지, 짙은 회색 네 단계가 시스템 설정을 따릅니다. 코드 강조는 CSS 변수로 바뀌어 페이지를 다시 그리지 않으며, 복사 버튼은 일반 텍스트와 서식 있는 텍스트를 모두 지원합니다.",
        href: "/ko/reading/themes/",
      },
      {
        id: "reading",
        title: "글꼴 분리 로딩, 조절 가능한 판형, JS 없는 수식",
        desc: "12종의 한·중 글꼴과 8종의 라틴 글꼴을 유니코드 범위별로 불러옵니다. 독자가 단 수, 너비, 글자 크기, 블록 간격을 조절할 수 있습니다. 수식은 빌드 시 네이티브 MathML로 출력하고 수식 글꼴도 함께 제공해 첫 화면에서 외부 요청이 없습니다.",
        href: "/ko/reading/fonts/",
      },
      {
        id: "answers",
        title: "접힌 정답, 흰 종이 인쇄, 하나의 워터마크",
        desc: "정답은 기본으로 접히며 상단 막대에서 한 번에 펼치거나 숨길 수 있습니다. 인쇄 화면은 흰 배경에 검은 글자, 전체 너비 표, 세 단계 이미지 크기를 사용합니다. 인쇄와 마인드맵 내보내기는 같은 설정 가능한 워터마크를 공유합니다.",
        href: "/ko/reading/print-watermark/",
      },
      {
        id: "kit",
        title: "프레임워크 없는 37개 컴포넌트, 자유로운 중첩",
        desc: "카드, 컨테이너, 서식 있는 표, 미디어, 파일 트리는 MDX에서 가져오는 즉시 렌더링되며 자유롭게 중첩할 수 있고, Markdown으로 저장할 때는 일반 텍스트 구조로 바뀝니다. 마인드맵 작업대에서는 14가지 레이아웃으로 만들고 SVG, PNG, PDF, 오프라인 HTML 형식으로 저장할 수 있습니다.",
        href: "/ko/components/",
      },
      {
        id: "search",
        title: "전용 검색 페이지와 카테고리 필터",
        desc: "/search 전용 페이지는 Pagefind로 동작하며 카테고리 트리 필터링과 언어별로 분리된 색인을 지원합니다. 빠르게 연속 입력할 때도 이전 요청의 결과가 새로운 결과를 덮어쓰지 않습니다.",
        href: "/ko/features/search/",
      },
      {
        id: "llms",
        title: "LLM과 에이전트를 위한 원문 제공",
        desc: "모든 페이지에 원본 Markdown 미러를 제공하고, MDX 컴포넌트는 일반 텍스트로 변환됩니다. llms.txt 색인도 빌드 시 생성됩니다. 「AI에게 질문」 메뉴에서 원문을 복사하거나 외부 AI 도구로 넘길 수 있고, 네 개의 읽기 전용 MCP 도구와 Claude Code 같은 클라이언트 설정 예시도 함께 제공합니다.",
        href: "/ko/ai/connect/",
      },
    ],
  },
};
