---
title: Markdown과 구문
description: "GFM 기본 문법과 Folio의 빌드 시 확장 기능: 8색 형광 표시, 약어, @include 스니펫, 클릭 확대 이미지, 수식 인식 캡션."
pubDatetime: 2026-12-27T00:00:00Z
tags: [작성, markdown]
printable: true
---

모든 Folio 페이지는 표준 Markdown 또는 MDX입니다. GFM 표, 작업 목록, 취소선, 각주는 별도 설정 없이 동작하며, 빌드 시 플러그인 열 개가 형광 표시, 약어, 파일 포함, 이미지 확대, 수식 인식 캡션을 더합니다. 각 확장은 `markdown` 옵션 아래에서 독립적으로 켜고 끌 수 있으므로 하나씩 도입할 수 있습니다.

## GFM 기본 사항

작업 목록, 취소선, 각주, 자동 링크는 구성 없이 렌더링됩니다.

- [x] 페이지 개요 초안 작성
- [ ] 실제 예제 추가

~~이전 구문~~을 현재 구문으로 바꾸고, 출처를 인용하거나[^gfm] https://docs.example.com 같은 URL을 그대로 붙여 넣으십시오.

[^gfm]: 각주는 페이지 끝에 모입니다.

위 시연의 원본입니다.

```md
- [x] Draft the page outline
- [ ] Add a live example

Replace ~~the old syntax~~ with the current one, cite a source[^gfm], or paste a bare URL such as https://docs.example.com.

[^gfm]: Footnotes collect at the end of the page.
```

## 여덟 색으로 텍스트 강조

구절을 등호 두 개로 감싸면 형광 표시가 됩니다. 색을 생략하면 주황색이 기본이고, 뒤에 `{.color}`를 붙이면 여덟 색 중 하나를 고를 수 있으며 의미 별칭도 같은 팔레트에 매핑됩니다. ==기본 주황==, ==노랑=={.yellow}, ==파랑 / info=={.info}, ==청록=={.cyan}, ==초록 / tip=={.tip}, ==보라 / note=={.note}, ==빨강 / danger=={.danger}, ==accent=={.accent}.

별칭은 `info` → 파랑, `tip` → 초록, `note` → 보라, `caution` / `warn` → 주황, `danger` → 빨강으로 해석됩니다. 표시는 줄바꿈을 가로질러 장식을 복제하며 인쇄 시 종이에 안전한 색조로 바뀝니다. 플러그인은 인라인 코드, 코드 펜스, 수식 노드를 건너뛰므로 수식 안의 `==`는 문자 그대로 남습니다. `markdown.marker: false`로 끌 수 있습니다.

```md
==default orange==, ==yellow=={.yellow}, ==blue / info=={.info},
==cyan=={.cyan}, ==green / tip=={.tip}, ==purple / note=={.note},
==red / danger=={.danger}, and ==accent=={.accent}.
```

## 약어 정의

FOLIO나 WOFF2에 마우스를 올리면 네이티브 HTML `<abbr>` 툴팁을 볼 수 있습니다. 페이지 어디에든 정의 줄을 두면 플러그인이 확장 문구를 익혀 본문의 일치하는 단어를 자동으로 감싸며, 코드 범위와 링크 텍스트는 그대로 둡니다. `markdown.abbreviations`로 켜고 끕니다.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts

```md
Hover FOLIO or WOFF2 to inspect their tooltips.

*[FOLIO]: Starlight Folio paper-and-ink reading theme
*[WOFF2]: Web Open Font Format 2 compressed web fonts
```

## @include로 파일 재사용

`@include` 주석은 빌드 시 대상 파일의 내용으로 확장됩니다. 아래 스니펫은 이 페이지를 기준으로 `./_snippets/sample.ts`에서 가져옵니다.

<!-- @include: ./_snippets/sample.ts -->

세 가지 형식을 지원합니다. 전체 파일, `{10-25}`로 줄 범위 자르기(양 끝 중 하나 생략 가능), 대상 파일의 `#region` / `#endregion` 표시로 구분된 `#region` 이름 블록. 코드 확장자를 가진 파일은 해당 언어의 강조 펜스가 되고 `.md`, `.mdx`, `.txt`는 본문으로 확장됩니다. 경로는 프로젝트 루트 안으로 엄격히 제한되며 벗어나면 오류를 던집니다. `markdown.includes`로 켜고 끕니다.

```md
<!-- @include: ./_snippets/sample.ts -->
<!-- @include: ./_snippets/sample.ts{1-2} -->
<!-- @include: ./_snippets/sample.ts#greeting -->
```

## 이미지 확대와 그림 캡션

아래 이미지를 클릭하면 네이티브 `<dialog>` 라이트박스가 열리고 `Esc`나 배경 클릭으로 닫힙니다. 확대는 본문 이미지에 자동 적용되며, 링크로 감싼 이미지, 장식 아이콘, 32px 이하의 작은 인라인 아이콘, `data-no-zoom`이 표시된 요소는 건너뜁니다.

![Starlight Folio mark](/favicon.svg)

번호 붙은 캡션이 필요하면 `<figure>` 블록을 쓰십시오. `figureMath` 플러그인이 `<figcaption>` 안의 `$...$`를 렌더링하므로 이미지와 함께 수식과 설명을 조판할 수 있습니다.

<figure>
  <img src="/favicon.svg" alt="Starlight Folio 마크" width="96" height="96" />
  <figcaption>그림 1. Folio 마크; 오일러 항등식 $e^{i\pi} + 1 = 0$은 캡션 안에서도 렌더링됩니다.</figcaption>
</figure>

```mdx
![Starlight Folio mark](/favicon.svg)

<figure>
  <img src="/favicon.svg" alt="Starlight Folio mark" width="96" height="96" />
  <figcaption>Figure 1. The Folio mark; Euler's identity $e^{i\pi} + 1 = 0$ renders inside the caption.</figcaption>
</figure>
```

## 주의할 점

- `@include` 대상이 없거나 프로젝트 루트 밖이면 원본 경로와 대상 경로를 모두 표시하며 빌드가 실패합니다. 빈 조각을 조용히 출력하지 않습니다.
- 인라인 코드, 펜스, 수식 안의 `==`는 형광 표시로 처리되지 않습니다.
- 약어 대조는 코드와 링크를 건너뛰며, 정의는 본문의 온전한 단어 일치에서만 발동합니다.
- 플러그인 하나를 끄면(`markdown.<name>: false`) 해당 구문이 일반 텍스트로 남을 뿐 다른 확장에는 영향이 없습니다.
- 링크 안의 이미지는 설계상 확대할 수 없으며, 그 밖의 이미지는 `data-no-zoom`으로 제외할 수 있습니다.

## 다음 단계

- 스마트 열 너비와 풍부한 셀을 갖춘 [표](/ko/writing/tables/)를 만듭니다.
- JS 없는 12가지 테마와 분할 복사를 지원하는 [코드 블록](/ko/writing/code-blocks/)을 꾸밉니다.
- 네이티브 MathML과 Mermaid로 [수식과 도표](/ko/writing/math/)를 작성합니다.
- MDX 컨테이너와 카드는 [Kit 컴포넌트](/ko/components/)에서 살펴봅니다.
