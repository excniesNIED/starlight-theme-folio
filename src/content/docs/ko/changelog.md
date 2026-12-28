---
title: 변경 기록
description: "starlight-theme-folio 0.1.0 초기 릴리스에 포함된 호환성 요구 사항, 새로운 기능, 동작 변경, 수정 사항."
pubDatetime: 2026-12-01T00:00:00Z
tags: [변경-이력, 릴리스]
---

`v0.1.0`은 `starlight-theme-folio`의 첫 번째 릴리스(npm 패키지 버전 `0.1.0`)로, 독립 테마 추출부터 현재 테마 및 데모 동기화까지의 모든 내용을 통합한 버전입니다. 설정 절차는 [설치 가이드](/ko/getting-started/installation/)에, 프론트 매터 필드는 [프론트 매터 레퍼런스](/ko/reference/frontmatter/)에, CSS 변수는 [CSS 토큰 레퍼런스](/ko/reference/tokens/)에 정리되어 있으며, 전체 릴리스 문서는 GitHub의 [changelog/v0.1.0.en.md](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/changelog/v0.1.0.en.md)에서 확인할 수 있습니다.

## v0.1.0

### 요구 사항

- Node.js는 리포지토리의 `engines` 범위(`>=22.23.4`)와 일치해야 합니다.
- `astro >=7.0.0 <8` 및 `@astrojs/starlight >=0.43.0 <1`이 필요하며, Starlight는 `scopedStyleStrategy: "where"`로 설정해야 합니다.
- 이 테마는 TypeScript와 Astro 소스를 직접 배포하며 Starlight의 `plugins` 배열(`plugins: [folio()]`) 안에 마운트됩니다. 최상위 Astro 통합이 아니라 Starlight 플러그인이므로 `astro add`는 올바른 설치 방법이 아닙니다.
- Starlight의 `docsSchema`를 `folioSchema`로 확장하여 프론트 매터에서 `tocCompact`, `printable`, `watermark`, `copyable`, `cover`, `foldQuestionHeadings`, `contentPassword`를 유지해야 합니다.
- 선택적 피어 의존성은 특정 기능을 사용할 때만 필요합니다. OG 공유 이미지에는 `satori`, `@resvg/resvg-js`, `sharp`가, 빌드 후 SVG 최적화에는 `svgo`가, SSR 어댑터가 있는 사이트의 `/mcp`에는 `@modelcontextprotocol/server`가 필요합니다.

### 추가

#### 종이 팔레트와 JS 없는 코드 테마

- 저눈부심 팔레트 4가지(`gray`, `green`, `cream`, `dark`)와 `system` 추적, `#161512`의 다크 표면과 `theme-color` `#1d1c18`, Starlight의 2모드 스크립트가 4가지 색상 구성 상태를 덮어쓰지 못하게 하는 빈 `ThemeProvider` 재정의를 제공합니다.
- `transitionSeq` 가드와 캡처 단계 취소를 갖춘 중단 가능한 420ms 대각선 테마 전환을 지원합니다. 테마 외의 루트 뷰 전환은 `0s`로 실행되고 이름이 지정된 공유 요소 모프는 유지됩니다.
- 12가지 Shiki 테마(기본 `folio`와 프리셋 11가지)를 CSS 변수로 전환하며 클라이언트 재하이라이팅이 없고, 버튼 크기를 일정하게 유지하면서 일반 텍스트와 스타일이 적용된 Word/RTF 출력을 위한 분할 복사 버튼을 제공합니다.
#### 읽기 타이포그래피, 글꼴, 진행률 링

- `ReaderPrefs`는 칼럼, 콘텐츠 너비, 글꼴 크기, `2.05` 줄 높이, `1.3em` 블록 간격, 코드 테마, 3단계 표 설정(`wrap` / `full` / `scroll`)을 저장하며, 네이티브 `<select>` 요소 없이 사용자 지정 목록 상자를 사용합니다.
- CJK 글꼴 12종과 라틴 글꼴 8종이 분할된 중국어 WebFont와 함께 `unicode-range`로 로드되며, `ja`, `ko`, `zh-TW` 전용 시스템 글꼴 폴리백을 제공합니다.
- 헤더 TOC 알약과 레일 제목 행에 단일 rAF 읽기 진행률 링을 배치하여 스마트폰에서는 링을, 태블릿과 데스크톱에서는 링과 퍼센트를 표시하고, 리플로가 없는 `BlockToc`와 H2–H4 기본 TOC 깊이를 적용했습니다.
#### 프레임워크 없는 Kit 컴포넌트 37개와 표 솔버

- `starlight-theme-folio/kit`의 익스포트 37개에는 `AudioPlayer`, 구조화된 `FileTree`(`FileTreeFolder` / `FileTreeFile`, 필드별 링크 재정의 병합, 추출 코드), `FuseButton`(카운트다운 후 `folio:fuse-confirm`, 다시 클릭하거나 `Esc`로 취소) 및 `ButtonGroup`, ```` ```prompt ```` 펜스를 갖춘 `CopyPrompt`, `RichTable`, `MindMap`, URL `#hash` 딥링크를 지원하는 `Tabs` 등이 포함됩니다.
- `.folio-prose-slot` 본문 재진입과 표시 시 `folio:container-reveal`을 갖춘 임의의 컨테이너 중첩, `smooth-details`를 통한 280ms 부드러운 접기, `addToast`를 통한 명시적 색상 전역 토스트를 지원합니다.
- GFM 표, `<RichTable>`, ```` ```table ```` DSL이 공유하는 하나의 순수한 칼럼 너비 솔버(`lib/table-layout.ts`)를 사용하며, `.folio-table-box`로 한 번만 감쌉니다.
- 빌드 시 MDX에서 Markdown으로의 저하 변환(`build/mdx-degrade.ts`)을 `/raw`, `llms*.txt`, MCP 코퍼스가 공유합니다.
#### MindMap 엔진과 통합 워터마크

- 14가지 레이아웃을 갖춘 순수 SVG MindMap 엔진을 ```` ```mindmap ```` 펜스, `<MindMap />`, 선택적 `/mindmap` 작업대에서 사용할 수 있으며 JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io 및 SVG/PNG/JPG/PDF/오프라인 HTML 출력 형식을 지원합니다.
- 공유 워터마크 커널(`lib/watermark.ts`)을 인쇄 미리보기, PDF, 라이브 MindMap 뷰포트, 모든 출력에 적용하며 페이지 단위로 비활성화할 수 있습니다. 가져오기 시에는 MathML 및 URL 허용 목록과 아카이브 제한을 적용합니다.
#### 카테고리, 검색, 답변, 인쇄

- 분류되지 않은 페이지에 대한 가드가 있는 최대 3단계 카테고리, `categories.groups`를 통한 다중 보드 그룹화, `links` 바로가기 항목, `redirectTo`, 로케일별로 분리된 선택적 `/archives` 및 `/tags` 페이지를 제공합니다.
- 로케일별로 분리된 인덱스, OR 논리를 사용하는 재귀적 카테고리 필터, 요청 토큰을 통한 오래된 결과 방지를 갖춘 Pagefind 1.6 기반의 독립 `/search` 페이지를 제공합니다. 기존 `/docs/...` 리다이렉트는 모든 로케일 접두사를 처리합니다.
- `<details data-answer>` 접기와 헤더 3단계 컨트롤, 페이지 끝 요약, 전체 너비 border-box 표, 3단계 이미지 크기, 즉시 이미지 디코딩을 갖춘 선택적 `/print/[...slug]` 백지 셸을 지원합니다.
#### 10개 로케일 UI 사전과 데모 미러

- 각각 223개의 키와 일치하는 플레이스홀더를 갖춘 10개의 번들 UI 레이블 테이블(`en`, `zh-CN`, `zh-TW`, `fr`, `es`, `pt`, `ru`, `de`, `ja`, `ko`)을 포함합니다. `zh-tw`와 `zh-hant`는 번체 중국어로 해석됩니다.
- 데모 사이트는 10개 로케일로 제공되며 각각 완전한 64페이지 문서 미러, 현지화된 탐색, 사이드바, 카테고리 트리, 푸터를 갖추고 있습니다. 번체 중국어 경로는 소문자 키 `zh-tw`와 `lang="zh-TW"`를 사용합니다. 자세한 내용은 [국제화](/ko/features/i18n/)를 참고하십시오.
#### SEO, GEO, MCP, 분석

- 기본 OG 메타데이터, JSON-LD, `/robots.txt`, `/rss.xml`과 함께 선택적 OG 공유 이미지, 빌드 후 SVGO, `/raw/[...id].md` 미러, "AI에게 질문" 분할 메뉴, `llms.txt` 출력, 정적 MCP 코퍼스, 보호된 본문 인터셉션을 갖춘 SSR `/mcp`를 지원합니다. 자세한 내용은 [SEO 및 GEO](/ko/features/seo-geo/)와 [에이전트 연결](/ko/ai/connect/)을 참고하십시오.
- 유휴 시 단일 실행 Umami 스크립트 주입, 폴리링 없이 한 번만 가져오는 푸터 조회수/온라인 카운터, 작업대 상태 변경에 대한 중복 제거된 가상 페이지뷰를 제공합니다.

### 변경

- **비주얼 및 CSS 규약**: 컴포넌트 루트에 `not-content`를 부여하고, 카드, 콜아웃, 아코디언은 `--folio-pill-border` 헤어라인과 `--folio-card-shadow`(인쇄 시 제거)를 공유합니다. 텍스트 링크는 호버 시 강조 색상의 파선 밑줄을 사용하며 카드는 `text-decoration: none !important`를 유지합니다.
- **작성 규칙**: `.mdx`의 굵은 텍스트에는 `<strong>`을 사용합니다. 콜아웃에는 네이티브 `:::note[Title]` 또는 Kit `<Callout>`를 사용하며, 모든 드롭다운은 네이티브 `<select>` 대신 `SelectDropdown.astro`를 사용합니다.
- **수식 및 호환성 기본값**: 네이티브 JS 없는 MathML(`perf.katexOutput: "mathml"`)에 번들된 `Latin Modern Math` WOFF2와 `<mtable>` 정렬 수정을 적용합니다. `compat.colorMixFallback`은 기본적으로 켜져 있고, `compat.legacyBrowsers`와 `compat.browserNotice`는 선택적으로 활성화합니다. `mathmlFallback`은 `MathMLElement`가 없을 때만 KaTeX 스타일을 로드합니다.
- **성능 및 탐색**: `prosePatch`, `contentVisibility`, `sidebarLazy`에 대한 `perf.*` 스위치(외부 `/sidebar-data.json`은 `robots.txt`에서 허용하지 않음), `4px` 전역 스크롤바, `toTransitionName(pathname)`과 중복 이름 방지 기능을 갖춘 뷰 전환을 적용했습니다.
- **데모 아키텍처**: 쇼케이스 갤러리를 대체하는 작업 중심의 데모 정보 아키텍처와 `/ai/connect/`의 독립적인 LLM 및 에이전트 카드를 포함한 6개의 단일 주제 홈페이지 기능 카드를 도입했습니다.

### 수정

- 분할 복사 캐럿 SVG를 인라인하여 덮어쓰기되던 아이콘 스타일 문제를 해결하고, `FileTree`의 행 구조와 링크 병합을 다시 작성했으며, 브레이크포인트 전반에서 정확한 TOC 진행률 링 값을 복원했습니다.
- 테마 스크립트가 4가지 색상 구성 팔레트를 2모드 값으로 덮어쓰는 것을 막고, SSR 사이드바가 비어 보이지 않도록 `html[data-folio-prefs-ready]` 뒤에서만 사이드바 칼럼 회수가 실행되도록 제한했습니다.
- `[data-folio-copy-prompt]`에 헤더 복사 런타임을 마운트하고 문단 크기를 리더 설정에 연결하여 `CopyPrompt` 표시 문제를 해결했습니다. 또한 좁은 칼럼과 탭에서 발생하던 `FileTree` 및 `CopyPrompt` 레이아웃 흔들림도 수정했습니다.
- 작은 아이콘이 `<use>` 참조를 깨뜨리는 데이터 URI로 변환되지 않도록 빌드 시 인라인 아이콘을 `*.svg?raw`로 전환했습니다.
- 로케일 간 문제를 수정했습니다. 대문자 번체 중국어 로케일 키로 인한 중복 중첩 경로, YAML description의 따옴표 없는 콜론, 누락된 `PropsTable` 헤더 레이블, 스페인어와 러시아어 예시에서 JSX로 파싱되던 `<label>` 텍스트, 한국어 및 러시아어 설정 가이드에 각각 있던 끊어진 페이지 내 앵커 50개, 포르투갈어 인쇄 경로 접두사, 스페인어 CSS의 소수점 쉼표, 오래되었던 30개 컴포넌트 및 90개 아이콘 수치를 바로잡았습니다.

### 빠른 시작

패키지와 선택적 빌드 피어 의존성은 필요할 때만 설치합니다.

- 패키지: 기존 Starlight 사이트에서 `npm install starlight-theme-folio`(또는 `bun add starlight-theme-folio`)를 실행합니다.
- OG 및 SVG 최적화를 위한 선택적 피어 의존성: `npm install -D satori @resvg/resvg-js sharp svgo`.
- Starlight의 `plugins` 배열에 `folio()`를 마운트하고 `astro.config.mjs`에 `scopedStyleStrategy: "where"`를 설정합니다. 전체 설정 예시는 [빠른 시작](/ko/getting-started/quickstart/)과 [패키지 README](https://github.com/excniesNIED/starlight-theme-folio/blob/demo/packages/starlight-theme-folio/README.md)에 있습니다.
- `/print`, `/mindmap`, `/archives`, `/tags` 같은 선택적 경로는 `folio({ ... })`에서 활성화하기 전까지 꺼져 있습니다.

### 병합된 풀 리퀘스트

첫 번째 릴리스에는 다음 업스트림 풀 리퀘스트가 통합되었습니다.

- [#1](https://github.com/excniesNIED/starlight-theme-folio/pull/1): 기여자 가이드와 GitHub 템플릿을 추가했습니다.
- [#2](https://github.com/excniesNIED/starlight-theme-folio/pull/2): 사용자 지정 드롭다운과 SEO/GEO 기본 기능을 갖춘 독립 테마 패키지를 추출했습니다.
- [#3](https://github.com/excniesNIED/starlight-theme-folio/pull/3): 이중 언어 데모 사이트와 GEO 엔드포인트를 구축했습니다.
- [#4](https://github.com/excniesNIED/starlight-theme-folio/pull/4): 테마 비주얼, Kit 컴포넌트, Markdown 확장, 읽기 기능을 업그레이드했습니다.
- [#5](https://github.com/excniesNIED/starlight-theme-folio/pull/5): 데모를 동기화하고 홈페이지 및 카테고리 스타일을 다듬었습니다.
- [#6](https://github.com/excniesNIED/starlight-theme-folio/pull/6): 분할 복사 캐럿을 수정하고 `FileTree`를 다시 작성했으며 TOC 진행률 링을 개선했습니다.
- [#7](https://github.com/excniesNIED/starlight-theme-folio/pull/7): 작업 중심의 이중 언어 데모 정보 아키텍처를 도입했습니다.
- [#8](https://github.com/excniesNIED/starlight-theme-folio/pull/8): 8개의 추가 UI 사전과 문자 체계별 CJK 글꼴 폴리백을 추가했습니다.
- [#9](https://github.com/excniesNIED/starlight-theme-folio/pull/9): 10개 로케일 데모 연결, 8개의 64페이지 문서 미러, 일반화된 페어링 게이트를 구성했습니다.
- [#10](https://github.com/excniesNIED/starlight-theme-folio/pull/10): 독립적인 LLM 및 에이전트 카드를 포함하도록 홈페이지 기능 그리드를 다시 분할했습니다.

### 검증

릴리스 브랜치에서 실행한 검사는 다음과 같습니다.

- `npm run format:check`, `npm run lint`, `npm run check:docs`(페어링, CJK 타이포그래피, 답변 유출 방지, 아이콘 무결성, 네이티브 select 0개, description 검사)가 모두 통과합니다.
- `npm run check`(`astro check`)가 오류 0개, 경고 0개로 통과합니다.
- `npm run build`는 오류 없이 2,260개 페이지를 빌드하고 630개 문서를 다루는 `llms.txt`를 생성합니다. 10개 로케일 스모크 검사는 홈, 가이드, 컴포넌트, 인쇄 경로에서 모두 통과합니다.
- `packages/starlight-theme-folio` 디렉터리에서 `npm pack --dry-run`을 실행하면 `LICENSE`, `THIRD-PARTY-LICENSES.md`, 패키지 README가 포함되고 `node_modules`는 제외됨을 확인할 수 있습니다. 릴리스는 `.github/workflows/release.yml`에서 수동으로 실행합니다.
