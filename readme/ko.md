<p align="center">
  <img src="./assets/cover.png" alt="Folio 편집 스타일 표지 일러스트" width="100%" />
</p>

<h1 align="center">Folio</h1>

<p align="center">
  <a href="../README.md">English</a> | <a href="zh-CN.md">简体中文</a> | <a href="zh-TW.md">繁體中文</a> | <a href="fr.md">Français</a> | <a href="es.md">Español</a> | <a href="pt.md">Português</a> | <a href="ru.md">Русский</a> | <a href="de.md">Deutsch</a> | <a href="ja.md">日本語</a> | <strong>한국어</strong>
</p>

> 종이와 잉크의 감성을 담은 읽기용 테마이자 Astro Starlight를 위한 고성능 문서 프레임워크입니다. 4가지 종이 팔레트, 분리된 CJK 및 라틴 폰트, JavaScript 없이 작동하는 수식, 백지 인쇄, 순수 SVG MindMap 워크벤치, 37개의 프레임워크 독립적 MDX 컴포넌트를 제공합니다.

Folio 사이트는 10개 언어 인터페이스와 Starlight의 플러그인 모델을 결합합니다. 라이브 데모: [folio.hxcn.dev](https://folio.hxcn.dev/) ｜ 패키지 소스: [packages/starlight-theme-folio](../packages/starlight-theme-folio/README.md).

## 기능

- **4가지 종이 팔레트와 JavaScript 없는 12가지 코드 테마**: 회색, 초록, 크림, 다크 색상 구성은 시스템 환경설정이나 수동 선택에 따라 변경되며, 중단 가능한 420ms 테마 전환 효과를 제공합니다. 코드 하이라이팅은 12개의 Shiki 테마를 기본 제공하며 CSS 변수를 통해 페이지를 다시 렌더링하지 않고 전환합니다. 일반 텍스트와 서식이 적용된 Word/RTF 출력을 지원하는 분할 복사 버튼도 포함됩니다.
- **분리된 폰트, 독자 설정, JavaScript 없는 수식**: 12개의 CJK 폰트와 8개의 라틴 폰트 프리셋을 `unicode-range`로 불러오며, 일본어, 한국어, 번체 중국어에 대한 시스템 폰트 대체를 지원합니다. 독자는 단 구성, 본문 너비, 글자 크기, 간격, 3상태 표 스타일을 조정할 수 있습니다. 수식은 번들된 수학 폰트와 함께 네이티브 MathML로 컴파일되므로 클라이언트 측 KaTeX 스크립트가 필요하지 않습니다.
- **카테고리 트리, 검색, 아카이브, 태그**: 최대 3단계 카테고리와 빌드 시점의 미분류 페이지 검사, `categories.groups`를 통한 다중 보드 그룹화, `links` 바로가기 항목을 지원합니다. 독립된 `/search` 페이지는 Pagefind 1.6 기반으로 동작하며 언어별로 분리된 인덱스, 재귀적 카테고리 필터, 오래된 결과 방지 기능을 갖추고 있습니다. `/archives`와 `/tags`는 선택적으로 활성화할 수 있으며 언어별로 분리됩니다.
- **접힌 답변, 백지 인쇄, 통일된 워터마크**: `<details data-answer>` 블록은 기본적으로 접혀 있으며 헤더 토글로 펼칠 수 있고, 페이지 끝에 요약 표가 함께 표시됩니다. 선택형 `/print/...` 셸은 흰 배경에 검은 글자로 전체 너비 표와 3가지 이미지 크기를 인쇄하며, MindMap 미리보기 및 익스포트와 설정 가능한 워터마크를 공유합니다.
- **순수 SVG MindMap 엔진**: 14가지 레이아웃을 ```` ```mindmap ```` 펜스 또는 `<MindMap />`으로 인라인 렌더링합니다. 선택형 `/mindmap` 전체 화면 워크벤치는 편집과 함께 JSON, Markdown, XMind, FreeMind, OPML, Mermaid, Draw.io, SVG, PNG, JPG, PDF, 그리고 폰트와 워터마크가 내장된 오프라인 인터랙티브 HTML의 임포트 및 익스포트를 지원합니다.
- **37개의 프레임워크 독립적 Kit 컴포넌트**: `AudioPlayer`, 구조화된 디렉터리 및 파일 노드를 갖춘 `FileTree`, 카운트다운 실행 취소 기능의 `FuseButton`, `ButtonGroup`, `CopyPrompt`, `RichTable`, `Tabs`, `Callout` 등을 MDX에서 직접 가져와 자유롭게 중첩할 수 있습니다. GFM, `RichTable`, ```` ```table ```` DSL은 하나의 열 너비 해석기를 공유하며, 모든 컴포넌트는 `/raw`, `llms.txt`, MCP 말뭉치에서 일반 Markdown으로 렌더링됩니다.
- **10개 언어 인터페이스**: 번들된 라벨 사전은 영어, 간체 중국어, 번체 중국어, 프랑스어, 스페인어, 포르투갈어, 러시아어, 독일어, 일본어, 한국어를 지원합니다(언어별 223개 키와 일치하는 플레이스홀더). 컴포넌트 오버라이드, 전체 화면 셸, `/search` 및 `/categories`와 같은 라우트는 모두 동일한 테이블에서 문자열을 읽습니다.
- **SEO, GEO, MCP, 성능 제어**: OG 메타데이터, JSON-LD, `/robots.txt`, `/rss.xml`이 기본적으로 활성화되어 있습니다. 원본 Markdown 미러, 「AI에게 질문」 분할 메뉴, `llms.txt` 익스포트, 선택형 `/mcp` 도구는 선택적으로 활성화할 수 있습니다. `perf.*`와 `compat.*` 스위치로 렌더링 비용과 구형 브라우저 대체 동작을 조정할 수 있으며, 선택형 Umami 카운터는 진입 시 한 번만 가져오고 반복 조회하지 않습니다.

## 빠른 시작

Starlight 프로젝트에서 npm으로 테마 패키지를 설치합니다:

```bash
npm install starlight-theme-folio
# or: bun add starlight-theme-folio / pnpm add starlight-theme-folio
```

Starlight의 `plugins` 배열에 Folio를 등록합니다(Folio는 Starlight 플러그인이며 최상위 Astro 통합이 아닙니다):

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

Folio 프런트매터 필드가 유지되도록 문서 컬렉션 스키마를 확장합니다:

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

## 패키지 익스포트

- `starlight-theme-folio`: Starlight 플러그인 기본 익스포트와 공용 런타임 헬퍼.
- `starlight-theme-folio/schema`: Starlight 문서 컬렉션용 `folioSchema` 프런트매터 확장.
- `starlight-theme-folio/kit`: 하나의 배럴 익스포트로 제공되는 모든 37개 MDX 컴포넌트.
- `starlight-theme-folio/i18n`: 10개 언어 라벨 테이블과 `folioT`, `getFolioLabels` 헬퍼.
- `starlight-theme-folio/categories` 및 `starlight-theme-folio/locale`: 사용자 정의 페이지에서 사용하는 카테고리 트리 및 로케일 해석 헬퍼.
- `starlight-theme-folio/print` 및 `starlight-theme-folio/print.css`: 독립형 백지 인쇄 셸 익스포트.
- `starlight-theme-folio/build`: OG 이미지, `llms.txt`, MCP 말뭉치, SVG 최적화, CSS 호환성 빌드 헬퍼.

## 저장소 구조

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

## 문서 및 링크

- 라이브 데모 사이트: [https://folio.hxcn.dev/](https://folio.hxcn.dev/)
- 설치 가이드: [docs/user/installation.en.md](../docs/user/installation.en.md)
- 구성 가이드: [docs/user/configuration.en.md](../docs/user/configuration.en.md)
- 옵션 참조: [docs/reference/options.en.md](../docs/reference/options.en.md)
- CSS 토큰: [docs/reference/tokens.en.md](../docs/reference/tokens.en.md)
- 서브시스템 계약: [docs/subsystems/index.en.md](../docs/subsystems/index.en.md)
- MCP 배포 가이드: [docs/user/mcp-deployment.en.md](../docs/user/mcp-deployment.en.md)
- 기여 및 릴리스 워크플로: [CONTRIBUTING.md](../CONTRIBUTING.md)

## 상태 및 릴리스

- 테마 패키지는 `packages/starlight-theme-folio/`에 버전 `0.1.0`으로 위치해 있으며 최초 npm 릴리스를 위해 준비되었습니다.
- 릴리스는 Changesets(`.changeset/`)와 `.github/workflows/release.yml`(수동 `workflow_dispatch`)을 통해 진행됩니다. `main`은 테마 릴리스의 소스 브랜치이며, `demo`는 10개 언어 데모 사이트를 호스팅합니다.
- 선택적 빌드 피어(`satori`, `@resvg/resvg-js`, `sharp`, `svgo`)와 선택적 MCP 서버 피어(`@modelcontextprotocol/server`)는 해당 기능을 활성화할 때만 설치하면 됩니다.

## 라이선스

[MIT 라이선스](../LICENSE)에 따라 공개됩니다. 서드파티 자산 고지 및 라이선스는 [THIRD-PARTY-LICENSES.md](../THIRD-PARTY-LICENSES.md)에 나와 있습니다.
