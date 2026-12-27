---
title: 변경 기록
description: "starlight-theme-folio의 미출시 개발 이력, 호환되지 않는 변경, 마이그레이션 안내, 관련 문서."
pubDatetime: 2026-12-01T00:00:00Z
tags: [변경-이력, 릴리스]
---

`starlight-theme-folio`의 주요 변경 사항은 패키지가 프리릴리스(`0.1.0`은 아직 npm에 게시되지 않았습니다)인 동안 `[미출시]` 아래에 모두 모아 둡니다.

## [미출시]

### 추가

- **독립 패키지와 종이와 잉크 테마 시스템**:
  - `starlight-theme-folio`를 추출하고 `.`, `./schema`, `./kit`, `./answers`, `./print`, `./categories`, `./locale`, `./i18n`, `./build` 하위 경로 익스포트를 제공합니다.
  - 눈부심이 적은 종이와 잉크 배색 네 가지(`gray`, `green`, `cream`, `#161512` 기준으로 보정한 `dark`와 `theme-color: #1d1c18`)와 `system` 동기화, 대각선 View Transition 스윕, Starlight의 2모드 스크립트가 4배색 테마를 덮어쓰지 못하게 하는 빈 `ThemeProvider` 재정의를 구현했습니다.
  - `ReaderPrefs`(칼럼 레이아웃, 본문 폭 회수, 헤더 표시, 3단계 표 표시, 독립 CJK/라틴 글꼴, 코드 하이라이트 테마, 글꼴 크기, 본문 `2.05` 줄 높이, 기본 블록 간격 `1.3em`)와 셸 재정의(`Head`, `Header`, 접을 수 있는 `Sidebar`, `PageFrame`, `MobileMenuToggle`, `tocCompact`가 있는 리플로 없는 `BlockToc`, `PageTitle` 표지 패럴랙스, `MarkdownContent`, `ReaderTip`, `Pagination`, `RelatedPosts`, 2×2 `Footer`)를 구축했습니다.
- **JS 없는 Shiki 코드 테마 12종과 분할 복사 버튼**:
  - 의미 기반 Shiki 테마 엔진(`styles/code-themes.css`)을 추가해 팔레트에 맞춘 기본 `folio` 코드 테마와 엄선된 Shiki 테마 11종을 제공하며, `ThemeSelect`와 `ReaderPrefs`에서 순수 CSS 사용자 지정 속성으로 전환되어 클라이언트 JS 재하이라이트가 없습니다.
  - Expressive Code 복사 컨트롤을 분할 버튼으로 업그레이드해 `styled`(Word/RTF 서식 있는 텍스트 HTML)와 `plain` 복사 모드를 지원합니다.
- **순수 SVG 마인드맵 엔진, `/mindmap` 작업대, `FullscreenShell`**:
  - 독립 전체 화면 작업 공간용 `components/FullscreenShell.astro`와 선택적 `mindmap: true`(`/mindmap`) 작업대 라우팅을 추가했습니다.
  - 순수 SVG 마인드맵 엔진(`lib/mindmap/`, `<MindMap />`, 메모리 내 Vite 개발 미들웨어와 `outDir/mindmap-data/*.json` 출력을 갖춘 순수 HAST ```` ```mindmap ```` 펜스로 `public/` 오염 없음)을 구축했습니다. 14가지 레이아웃, 인라인 편집, CJK IME 가드, 드래그 앤 드롭, 검색, 수식/코드/이미지/중첩 맵 노드, 8+ 가지 가져오기/내보내기 형식(JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io), 글꼴이 포함된 미리보기와 동일한 SVG, PNG, 투명 PNG, JPG, PDF, 벡터 PDF, 오프라인 대화형 HTML 내보내기를 제공합니다.
- **통합 설정 가능한 워터마크(`watermark`)**:
  - 단일 워터마크 렌더링 커널(`lib/watermark.ts`)을 구축해 `title`, `description`, `color` / `darkColor`, `opacity` / `darkOpacity`, `angle`, `titleFont` / `descriptionFont`, `layout`(`auto` / `center` / `tile`), 대상별 토글을 지원합니다. `/print/` 미리보기와 PDF, 실시간 마인드맵 뷰포트, SVG/PNG/JPG/PDF 내보내기, 오프라인 HTML(뷰어 내 SVG 내보내기 포함)에서 공유하며 페이지별 `watermark: false`로 제외할 수 있습니다.
- **프레임워크 없는 Kit 컴포넌트 30개와 임의 컨테이너 중첩**:
  - `starlight-theme-folio/kit`에서 MDX 컴포넌트 30개를 제공합니다: `RichTable`, `Row`, `Cell`, `Columns`, `Column`, `Callout`, `Card`, `MindMap`, `SelectDropdown`(고정 위치 자동 반전 메뉴와 아이콘 전용 모드), `Tabs`, `TabItem`(URL `#hash` 직접 링크와 `folio:container-reveal` 숨김 컨테이너 알림), `Steps`, `FileTree`, `CardGrid`, `CodeBlock`(단일, 다중 탭, `compact`), `Timeline`, `Accordion`, `AccordionItem`(범위가 지정된 중첩 `exclusive`), `Preview`, `PropsTable`, `Badge`(`variant="ink"` 포함), `Kbd`, `Icon`, `LinkCard`, `GitHubCard`, `BilibiliCard`, `BilibiliVideo`, `YouTubeVideo`, `EncryptedContent`, `McpExample`.
  - `.folio-prose-slot` 재진입, `--folio-cell-bg`와 `--folio-surface-bg` 색조 분리, 사이트 전체의 부드러운 팝오버 움직임(`lib/popover-manager.ts`, 네이티브 `<select>` 0개)을 통일했습니다.
- **Markdown 확장과 스마트 표**:
  - 순수 HAST ```` ```table ```` 블록 DSL(`remark-table`), 스마트 표 레이아웃(`.folio-table-wrap`, fit/fixed/dense 모드, `<wbr>` 줄바꿈 힌트, `rowspan` 정렬을 갖춘 `rehype-table-layout`), `remark-includes`, 8색 형광펜(`remark-marker`와 의미 별칭), 터치/키보드 접근 가능한 `remark-abbreviations`, `remark-code-tabs`, `rehype-image-zoom`, `rehype-figure-math`, `remark-mermaid`, `rehype-card-grid`, `rehype-image-attrs`를 추가했습니다.
  - `perf.katexOutput` 기본값을 JS 없는 네이티브 `"mathml"`로 전환하고 `Latin Modern Math` WOFF2(`styles/mathml.css`)를 번들했으며, Pagefind에서 `.katex-mathml`과 `math annotation`을 제외했습니다.
- **내비게이션, 발견, 인쇄**:
  - 선택적 `/archives` 연대기, `/tags`와 `/tags/[tag]` 주제 페이지, 고정 날짜와 세로 구분선이 있는 `PostRows`, 빌드 시 `onUncategorized` 가드가 있는 다단계 `/categories`, 로케일별로 격리된 Pagefind 1.6 `/search`, 이중 언어 `/about` 쇼케이스, 신뢰도 기준으로 표시되는 `ink` "최적 일치" 배지와 `pathAliases`가 있는 404 URL 예측(`lib/url-prediction.ts`)을 추가했습니다.
  - `<details data-answer>` 접기, 헤더 3단계 컨트롤, 페이지 끝 부록, 이미지 선행 디코딩(`waitForPrintImages`), 전체 너비 인쇄 표, 3단계 인쇄 이미지 크기(`compact` / `auto` / `full`), 라우트 충돌 가드가 있는 독립 `/print/[...slug]` 흰 종이 내보내기를 구축했습니다.
- **SEO, GEO, MCP, 1회성 Umami 분석, 품질 게이트**:
  - 기본 활성 Head SEO, JSON-LD, `/robots.txt`, `/rss.xml`, 선택적 `/raw/[...id].md`(의존성 없는 `build/mdx-degrade.ts`로 `/raw`, `llms*.txt`, MCP에서 MDX를 Markdown으로 저하), PageTitle의 "AI에게 질문" 분할 메뉴, `llms.txt` 모음, 12개 플랫폼 자체 호스팅 안내가 포함된 MCP 코퍼스 생성기(`catalog.js` / `bodies.js`), 보호 콘텐츠 AI/MCP 가드(`lib/ai-prompts.ts`)를 추가했습니다.
  - 페이지 진입 시 1회성 Umami 통계(`cacheTtlMs: 0`, 백그라운드 폴링 없음, `Views`와 최근 1시간 `Online` 방문자 표시)를 제공하는 `footer.analytics`, `Footer.astro`와 `FullscreenShell.astro`가 공유하는 `scheduleFolioAnalytics`, 가상 페이지뷰 보고(마인드맵 작업대 쿼리 변경에 연결된 `trackFolioPageview`), `localStorage["umami.disabled"] === "1"` 억제를 추가했습니다.
  - 단계별 CDN 헤더 `public/_headers`와 `AGENTS.md`에 기반한 6개 게이트 `check:docs`(`check:i18n`, `check:cjk`, `check:answers`, 90개 SVG 대상 `check:icons`, `check:select`, `check:desc`)를 추가했습니다.

### 변경

- **기본 글꼴과 Unicode 격리**: 명시적 기본 ID로 CJK는 `hei`(Heiti), 라틴은 `mono`(Monospace)로 기본 설정했습니다. 모든 라틴 글꼴에 엄격한 `LATIN_UNICODE_RANGE` 격리를 적용하고, CJK 웹폰트 4종(`wen-kai`, `zhi-song`, `xi-hei`, `maple-cn`)을 주문형 `cn-font-split` 분할 CDN 스타일시트로 옮겨 초기 외부 글꼴 요청을 0으로 만들었습니다.
- **사용자 지정 드롭다운과 통합 활성 표시기**: Starlight의 네이티브 `<select>` 언어 전환기를 아이콘 전용 사용자 지정 `LanguageSelect` 드롭다운으로 교체하고, `ThemeSelect`, `LanguageSelect`, `SelectDropdown`, ReaderPrefs 선택기를 공유 `.folio-menu-option` 왼쪽 강조 레일로 통일했습니다.
- **모바일 드로어, 카드, 페이지네이션, 관련 글**: `<50rem` 모바일 드로어를 `PageFrame` / `MobileMenuToggle` / `lib/mobile-nav.ts`(`data-folio-mobile-nav="open"` + `.main-frame` `inert`)로 다시 작성하고, `CardGrid`와 `/categories`를 칼럼 적응형 다중 열 레이아웃(`column-count: 2/3`)으로, `Pagination`과 `RelatedPosts`를 하이브리드 IDF 점수와 빌드 시 높이 페어링을 갖춘 단일 프레임 테두리 2열 그리드로 업그레이드했으며, 기본 푸터 표기를 X 소셜 지원과 함께 `Starlight Folio`로 변경했습니다.
- **문서와 포지셔닝**: README, 패키지 설명, `/about`, 홈페이지를 종이와 잉크 읽기 경험과 고성능 Starlight 문서 프레임워크의 결합에 맞춰 정렬했습니다. 지속적인 계약을 하위 시스템 및 레퍼런스 문서로 이전한 뒤 기존 로드맵 초안을 폐기했습니다.

### 수정

- **BlockTOC와 View Transitions**: `BlockToc`의 문제 5가지(기본 제목 깊이를 H2–H4로 정렬, 레벨 점프 가이드 라인, 스크롤 시 활성 추적, 접힘 상태 유지, ClientRouter 정리)를 수정하고, `CategoryCard`와 `PostRows`에 페이지 내 중복 `view-transition-name` 가드를 추가하고, `astro:before-swap` 전반에 `data-folio-default-*` / `data-folio-valid-*` 글꼴 속성을 동기화했으며, 정적 404의 하이픈+숫자 `dataset` 키를 수정했습니다.
- **인쇄, 표, 중첩 컨테이너**: 인쇄 미리보기에서 표를 전체 너비로 강제하고, `rehype-table-layout`의 `rowspan` 붕괴를 수정하고, 인쇄 타임라인의 세로 거터(`left: 0.25rem`)를 보정하고, `.folio-prefs-section`과 `.print-control`의 `[hidden]`을 반영하고, `.print-answers-appendix`의 사용하지 않는 `.is-active`를 제거하고, `folio:container-reveal`로 숨겨진 탭의 Mermaid 렌더링을 수정했으며, 중첩 `<Accordion exclusive>`의 범위 누출을 수정했습니다.
- **도구 모음 아이콘과 에셋**: 경쟁하는 `.folio-code-toolbtn svg` 명시도 재정의를 제거하고, `WeakMap` 타이머로 `Mermaid` 복사 더블 클릭 고착을 수정하고, `EncryptedContent`에 `Icon.eyeOff` + `aria-pressed`를 추가하고, SVG 스프라이트가 `data:` URI로 인라인되지 않도록 Vite `assetsInlineLimit`을 보호했으며, 런타임 의존성(`shiki`, `fflate`, `hast-*`, `unist-*`)을 명시적으로 선언했습니다.

### 호환되지 않는 변경

- **깔끔한 `--folio-*` 네임스페이스와 플랫폼 기준선**: Astro 7(`>=7.0.0 <8`), `@astrojs/starlight >=0.43.0 <1`, `scopedStyleStrategy: "where"`를 요구하며 모든 스타일, 속성, 저장소 키에서 `--folio-*` / `folio-*` / `data-folio-*` 식별자를 사용합니다.
- **`perf.prosePatch`와 엄격한 글꼴 검증**: `perf.prosePatch`(`"off" | "warn" | "apply"`, 기본값 `"warn"`)를 사용하며, 사용자 지정 비내장 `fonts` 패밀리는 `woff2` 또는 `stylesheet`를 제공하지 않으면 시작 시 오류를 발생시킵니다.
- **`printable` 스키마의 선택적 정의와 네이티브 `footer.analytics`**: `folioSchema`는 `printable: z.boolean().optional()`을 정의하므로 명시적인 `printable: false` 또는 `copyable: false`만이 보호 콘텐츠 AI/MCP 가드를 트리거합니다. `footer.analytics`는 Umami 추적을 위한 사용자 지정 `Footer` 래퍼를 대체합니다.

### 마이그레이션 안내

1. Folio Markdown 플러그인을 사용할 때 `astro.config.mjs`에 `scopedStyleStrategy: "where"`와 `markdown: { processor: unified({}) }`가 설정되어 있는지 확인하십시오.
2. `src/content.config.ts`가 `docsSchema({ extend: folioSchema })`로 Starlight 스키마를 확장하는지 확인하십시오.
3. 사용자 지정 Umami `Footer` 래퍼 구성(`websiteId`, `shareUrl`, `scripts`)을 `folio({ footer: { analytics } })`로 옮기십시오.
4. `fonts`의 사용자 지정 WebFont 항목에 `woff2` 또는 `stylesheet`가 포함되어 있는지 확인하고, Songti + Serif를 Heiti + Monospace보다 선호한다면 `fonts.default`를 명시적으로 설정하십시오.
5. 이전 `/docs/roadmap/` 링크를 `/changelog/` 또는 `/docs/subsystems/`로 업데이트하십시오.

### 관련 문서

- [설치 및 스키마 설정](/ko/docs/user/installation/)
- [옵션 레퍼런스](/ko/getting-started/configuration/)
- [디자인 토큰](/ko/docs/reference/tokens/)
- [하위 시스템 계약](/ko/docs/subsystems/)
- [저장소 지도](/ko/docs/develop/repo-map/)
- [검증 및 벤치마크](/ko/docs/develop/testing/)
- [MCP 자체 호스팅 안내(12개 플랫폼)](/ko/docs/user/mcp-deployment/)
