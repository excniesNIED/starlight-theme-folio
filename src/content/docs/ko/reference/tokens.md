---
title: 디자인 토큰
description: "종이와 잉크를 바탕으로 한 시각적 기준 위에 모든 색상, 모서리 둥글기, 이징 곡선, 컨트롤 높이를 --folio- 접두사의 CSS 변수로 노출합니다. 선택자가 아니라 변수를 재정의하십시오."
pubDatetime: 2026-12-27T00:00:00Z
tags: [레퍼런스, tokens]
printable: true
---

## 색상

| 변수 | 용도 | `gray` | `green` | `cream` | `dark` |
| --- | --- | --- | --- | --- | --- |
| `--folio-canvas` | 페이지 배경 | `#f4f5f6` | `#eef5eb` | `#f7f4ed` | `#161512` |
| `--folio-surface` | 카드, 패널, 코드 블록 배경 | `#e7ebee` | `#e6ede3` | `#eeece7` | `#26241f` |
| `--folio-fg` | 본문 텍스트 | `#191c1f` | `#1b1f19` | `#1e1d1a` | `#eeece6` |
| `--folio-muted` | 보조 텍스트 | `#535c65` | `#586553` | `#635f54` | `#bab5a8` |
| `--folio-border` | 테두리와 구분선 | `#d1d6db` | `#d1dace` | `#dcd9d0` | `#3a372f` |
| `--folio-accent` | 링크, 현재 항목, 강조 | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 35%, 48%)` | `hsl(226, 54%, 69%)` |
| `--folio-accent-fg` | 강조색 위의 텍스트 | `#fbfcfd` | `#f7fbf5` | `#fbf9f4` | `#161512` |

네 가지 강조 색 구성은 `html[data-theme]`로 전환되며 `--sl-color-*`에 매핑됩니다. 밝은 세 구성은 `html[data-mode="light"]`를 공유하여 스크롤바, 탐색 영역, 인라인 코드 배경을 일관되게 밝게 유지합니다. 어두운 모드에는 반투명 형광펜 토큰 8개(`--folio-hl-{yellow,orange,blue,cyan,green,purple,red,accent}`)와 고대비 `::selection`이 추가로 정의되며, 밝은 모드에서는 파스텔 톤의 형광펜 색과 짝을 이룹니다.

## 둥글기, 이징, 크기

| 변수 | 기본값 | 용도 |
| --- | --- | --- |
| `--folio-radius-xs` | `4px` | 인라인 코드, kbd |
| `--folio-radius-sm` | `6px` | 버튼, 입력창, 메뉴 항목 |
| `--folio-radius-md` | `8px` | 카드, 드롭다운 패널, 표 |
| `--folio-radius-lg` | `12px` | 큰 카드, 답변 블록 |
| `--folio-radius-xl` | `16px` | 팝오버 패널과 큰 틀 |
| `--folio-radius-full` | `9999px` | 알약형 배지와 원형 전송 버튼 |
| `--folio-radius-control` | `8px` | 헤더 컨트롤 공통 둥글기(ReaderPrefs, ThemeSelect, LanguageSelect, Search, Drawer) |
| `--folio-radius-menu` | `8px` | 드롭다운 메뉴 표면의 둥글기 |
| `--folio-radius-menu-item` | `6px` | 8px 메뉴와 짝을 이루는 중첩 항목의 둥글기 |
| `--folio-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | 열림 및 슬라이더 전환 |
| `--folio-ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | 대칭 전환 효과 |
| `--folio-ctrl-h` | `2.25rem`(모바일에서는 `1.875rem`) | 헤더 컨트롤 공통 높이 |
| `--folio-doc-font-size` | `12pt` | 본문 글자 크기 단계 |
| `--folio-doc-line-height` | `2.05` | 본문 기본 줄 간격 |
| `--folio-doc-block-gap` | `1.3em` | 문단 간격 단계(프리셋 인덱스 `5`) |

## 그림자, 알약 테두리, 텍스트 링크 호버

알약과 카드는 `:root`(기본은 어두운 모드)와 `:root[data-mode="light"]`에 정의된 종이와 잉크 그림자 토큰 한 세트를 공유합니다.

| 변수 | 어두운 모드 기본(`:root`) | 밝은 구성(`:root[data-mode="light"]`) | 용도 |
| --- | --- | --- | --- |
| `--folio-pill-border` | `var(--sl-color-gray-5)` | `var(--sl-color-gray-5)`(밝은 구성의 회색 단계에서 파생) | 알약과 분류 카드의 테두리색(`CategoryCard` 타일, 태그 캡슐) |
| `--folio-pill-shadow` | `0 1px 2px hsla(40, 20%, 4%, 0.35)` | `0 1px 2px hsla(40, 20%, 20%, 0.08)` | 가벼운 알약·버튼 그림자: 독립 버튼(`.folio-q-btn`), `ButtonGroup`(`.folio-btn-group`), 분류 캡슐 |
| `--folio-card-shadow` | `var(--folio-pill-shadow)` | `var(--folio-pill-shadow)`(밝은 재정의 값 상속) | 카드 표면의 높임을 나타내는 별칭. 카드 컨테이너와 접이식 블록이 공유합니다 |

`--folio-card-shadow`가 적용되는 대상은 다음과 같습니다.

- 킷 카드와 컨테이너: `.folio-card`(`Card`, `LayerCard` 등), 링크 카드(`a.folio-github-card`, `a.folio-bili-card`, `LinkCard`의 `.sl-link-card`), 아코디언 항목 `.kit-accordion-item`, 카드 표면, `CategoryCard` / `CategorySubTree` 타일.
- 콜아웃과 접이식 답변: `styles/callout.css`의 `.folio-callout`(Starlight의 `aside` 콜아웃과 함께), `styles/answers.css`의 답변 블록.
- 콘텐츠 목록과 탐색 카드: `PostRows.astro`의 행 카드, 이전/다음 페이지 이동 `.pagination-links`(`styles/chrome.css`), 관련 글 패널 `.folio-related__card`(`RelatedPosts.astro`), 404 분류 격자 카드 `.folio-404-cats__grid-card`.
- `ButtonGroup` 내부에서는 각 자식 버튼의 자체 그림자를 명시적으로 지워(`box-shadow: none !important`) 바깥쪽 그룹 틀만 `--folio-pill-shadow`를 드리웁니다.
- **인쇄 시 모든 그림자 제거**: `@media print`에서 `.folio-card`, `.folio-callout`, `.kit-accordion-item`, 위의 링크 카드, 답변 블록, `.folio-q-btn`과 `.folio-btn-group`, `.pagination-links`, `.folio-related__card`, `.folio-404-cats__grid-card`, 표 래퍼 `.folio-table-box` 모두에 `box-shadow: none !important`를 강제합니다.

일반 텍스트 링크 호버 규칙(`styles/chrome.css`): 텍스트 탐색 및 목차 링크는 `:hover`에서 강조색 글자 `color: var(--sl-color-text-accent)`에 점선 밑줄 `text-decoration-line: underline; text-decoration-style: dashed; text-underline-offset: 4px`를 더하고 배경은 `transparent`로 유지합니다.

- 적용 선택자: `.folio-site-nav a`, `.sidebar-content a`, 비활성 `.folio-toc-item` 및 `.folio-htoc-list a`, `a.folio-footer-link`, `a.folio-footer-brand`.
- 카드형 링크(관련 글 `.folio-related__link`, 404 분류 링크 `.folio-404-cats__link`)는 동일한 점선 밑줄(오프셋 4px)을 안쪽 텍스트 요소 `.folio-related__name` / `.folio-404-cats__name`에만 적용하고 카드 바깥 틀에는 적용하지 않습니다.
- **제외 대상**: 현재 페이지 링크(`[aria-current="page"]` 또는 `.current`), 활성 목차 항목(`[data-folio-active="true"]` / `[aria-current="true"]`), 버튼과 아이콘 버튼, 알약·배지, 인라인 아이콘 링크에는 이 호버 처리를 적용하지 않습니다. `--folio-accent` 같은 색상 토큰을 재정의해 조정하고, 공유 점선 스타일과 4px 오프셋은 깨지 마십시오.

## 일러스트

| 변수 | 기본값 | 용도 |
| --- | --- | --- |
| `--art-field` | 카드의 강조색 계열 | 전체를 채우는 색면. 어두운 모드에서 명도를 8~12포인트 낮춥니다 |
| `--art-carrier` | `#faf9f5` | 상아색 받침 도형(캔버스 면적의 55~80%) |
| `--art-ink` | `#141413` | 검은색에 가까운 선과 채운 점 |

일러스트는 3계층 기하 규칙을 따릅니다. 전체 배경 `--art-field`, 상아색 `--art-carrier` 도형, 검은색에 가까운 `--art-ink` 선입니다. 선은 `path`, `rect`, `circle` 기본 도형과 세 가지 선 굵기로만 구성하며, 모든 채우기와 선은 `var(--art-*)`에 묶어 어두운 모드에 자동으로 대응합니다.

## 글꼴

| 변수 | 용도 |
| --- | --- |
| `--folio-font-cjk` | 현재 적용된 중국어 글꼴 스택 |
| `--folio-font-latin` | 현재 적용된 서양어 글꼴 스택(라틴 `unicode-range`로 엄격히 분리, 총괄 글꼴 키워드 없음) |
| `--folio-font-mono` | 고정폭 글꼴 스택. 코드와 kbd에 고정 사용 |
| `--sl-font` | 조합 결과: `var(--folio-font-latin), var(--folio-font-cjk), generic fallback`(총괄 대체 글꼴) |
| `--folio-print-font-body` | 인쇄 화면의 본문 타이포그래피 역할(현재 글꼴 설정에서 파생) |
| `--folio-print-font-heading` | 인쇄 화면의 제목 타이포그래피 역할 |
| `--folio-print-font-ui` | 인쇄 화면의 도구 모음, 컨트롤, 메타데이터 UI 글꼴 역할 |
| `--folio-print-font-mono` | 인쇄 화면의 코드 블록과 `<kbd>` 고정폭 역할 |

## 상태 속성

| 속성 | 값 | 효과 |
| --- | --- | --- |
| `html[data-theme]` | `gray` / `green` / `cream` / `dark` | 색상 구성 선택 |
| `html[data-mode]` | `light` / `dark` | 파생된 밝기 의미. 컴포넌트에서 하드코딩하지 마십시오 |
| `html[data-folio-layout]` | `all` / `no-toc` / `no-nav` / `clean` | 열 레이아웃 |
| `html[data-folio-header]` | `hide-title` / `hide-cover` / `hide-both` | 제목과 표지 배너 표시 |
| `html[data-folio-width]` | `wide` / `full` | 콘텐츠 너비 |
| `html[data-folio-columns]` | `left right` / `left` / `right` / 빈 값 | 현재 표시되는 측면 열 |
| `html[data-folio-ghost]` | `left right` / `left` / `right` / 빈 값 | 숨겨져 있지만 격자 자리를 차지하는 열 |
| `html[data-folio-drawer]` | `yes` | 사이드바가 숨겨졌을 때 데스크톱 네이티브 popover 서랍 활성화 |
| `html[data-folio-mobile-nav]` | `open` | 모바일(`<50rem`) 서랍 열림 상태. iOS Safari Popover 관련 문제를 우회합니다 |
| `html[data-folio-table]` | `wrap` / `full` / `scroll` | 본문 표의 3단계 표시 모드(기본 `wrap`) |
| `html[data-folio-font-cjk]` | `hei` / `song` / `kai` / `fangsong` / `smiley` / `wen-kai` / `sarasa` / `siyuanhei` / `siyuansong` / `zhi-song` / `xi-hei` / `maple-cn` | 중국어 글꼴, 12가지(기본 `hei`) |
| `html[data-folio-font-latin]` | `mono` / `sans` / `serif` / `inter` / `geist` / `jetbrains` / `firamono` / `sourceserif` | 서양어 글꼴, 8가지(기본 `mono`) |
| `html.answers-hidden` | 불리언 클래스 | 답변 본문 숨김 |
| `html.folio-sidebar-collapsed` | 불리언 클래스 | 데스크톱 사이드바 접힘 상태 |

## 저장소 키

| 키 | 값 | 용도 |
| --- | --- | --- |
| `folio-theme` | `data-theme`와 동일한 값 및 `system` | 테마 선택 |
| `folio-reader-layout` | `all` / `no-toc` / `no-nav` / `clean` | 열 레이아웃 |
| `folio-reader-header` | `show-all` / `hide-title` / `hide-cover` / `hide-both` | 헤더 영역 표시 |
| `folio-reader-width` | `default` / `wide` / `full` | 콘텐츠 너비 |
| `folio-reader-font` | `0`–`9` | 글자 크기 프리셋 인덱스 |
| `folio-reader-gap` | `0`–`9` | 문단 간격 프리셋 인덱스(기본 `5` = `1.3em`) |
| `folio-table-mode` | `wrap` / `full` / `scroll` | 표 표시 모드(맞춰 줄바꿈 / 늘려 채우기 / 가로 스크롤) |
| `folio-font-cjk` | 글꼴 ID | 중국어 글꼴 선택 |
| `folio-font-latin` | 글꼴 ID | 서양어 글꼴 선택 |
| `folio-answers-default` | `expanded` / `collapsed` / `end` / `hidden` | 답변 기본 상태 |
| `folio-print-auto-mcq` | `0` / `1` | 객관식 문항 자동 표 그룹화 |
| `folio-print-table-pairs` | `1`–`5` | 나란히 놓는 표 열 쌍 수 |
| `folio-print-img-size` | `compact` / `auto` / `full` | 인쇄 이미지 크기 3단계 설정 |
| `folio-sidebar-collapsed` | `0` / `1` | 사이드바 접힘 설정 |
| `folio-toc-folded` | `0` / `1` | 오른쪽 열 목차 접힘 설정 |
| `folio-search-back` | URL(`sessionStorage`) | 헤더 검색이 마지막 결과로 돌아감 |
| `folio-lang` | 로케일 코드(예 `en` / `zh`) | 언어 설정(명시적으로 선택했을 때만 기록) |
| `umami.disabled` | `"1"` | 푸터의 두 Umami 추적 스크립트와 공유 API 요청 비활성화 |

키 이름은 공개된 시점부터 공개 계약입니다. 이름을 바꾸려면 마이그레이션 안내를 함께 제공해야 합니다.
