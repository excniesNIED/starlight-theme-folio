# Third-Party Licenses

`starlight-theme-folio` itself is licensed under the [MIT License](LICENSE). This file records the provenance, license terms, and distribution obligations for bundled and referenced third-party assets.

## Summary

| Asset | Upstream | License | Bundled in npm package | Key obligations |
| --- | --- | --- | --- | --- |
| Starlight vendor components & processors | [@astrojs/starlight](https://github.com/withastro/starlight) (0.43.x) | MIT | Yes (derived) | Retain copyright and MIT notice |
| Maple Mono NL (Latin WOFF2) | [subframe7536/maple-font](https://github.com/subframe7536/maple-font) | SIL OFL 1.1 | Yes (Regular & Bold WOFF2 + `LICENSE.txt`) | Ship `LICENSE.txt`; do not sell font alone; rename before altering glyphs |
| Latin Modern Math (WOFF2) | [GUST e-foundry](https://www.gust.org.pl/projects/e-foundry/lm-math) | GUST Font License (LPPL 1.3c) | Yes (`latin-modern-math.woff2` + `GUST-FONT-LICENSE.txt`) | Retain license notice; rename before modifying glyphs |
| LXGW Neo ZhiSong (霞鹜新致宋) | [lxgw/LxgwNeoZhiSong](https://github.com/lxgw/LxgwNeoZhiSong) | IPA Font License 1.0 | Optional (on-demand sliced CDN or site-provided subset) | Ship full IPA 1.0 text; subsetting counts as a modification and must be stated while keeping IPA 1.0 terms |
| LXGW Neo XiHei (霞鹜新晰黑) | [lxgw/LxgwNeoXiHei](https://github.com/lxgw/LxgwNeoXiHei) | IPA Font License 1.0 | Optional (on-demand sliced CDN or site-provided subset) | Ship full IPA 1.0 text; subsetting counts as a modification and must be stated while keeping IPA 1.0 terms |
| LXGW WenKai (霞鹜文楷) | [lxgw/LxgwWenKai](https://github.com/lxgw/LxgwWenKai) | SIL OFL 1.1 (with RFN web-subset addendum) | Optional (on-demand sliced CDN or site-provided subset) | Ship `OFL.txt`; Reserved Font Name permitted only for web subsetting/format conversion, not desktop redistribution |
| UI, Callout & MindMap SVG icons | [Lucide Icons](https://github.com/lucide-icons/lucide) | ISC | Yes (`assets/icons/*.svg`, including `callout-*` and `mm-*`) | Retain copyright and ISC notice |
| AI brand SVG icons | [LobeHub Icons](https://github.com/lobehub/lobe-icons) (`@lobehub/icons`) | MIT | Yes (`assets/icons/ai-*.svg`) | Retain copyright and MIT notice; brand trademarks belong to their respective owners |
| FileTree seti file icons | [jesseweed/seti-ui](https://github.com/jesseweed/seti-ui) via Starlight | MIT | Yes (`components/kit/file-tree-icons.js`) | Retain copyright and MIT notice |
| Expressive Code plugins | [expressive-code/expressive-code](https://github.com/expressive-code/expressive-code) | MIT | Dependency | Standard MIT dependency attribution |
| Shiki syntax highlighter & themes | [shikijs/shiki](https://github.com/shikijs/shiki) | MIT | Dependency | Standard MIT dependency attribution |
| fflate ZIP compression library | [101arrowz/fflate](https://github.com/101arrowz/fflate) | MIT | Dependency | Standard MIT dependency attribution |
| PostCSS | [postcss/postcss](https://github.com/postcss/postcss) | MIT | Dependency | Build-time CSS `color-mix()` / viewport-unit fallbacks and optional flattened `@layer` extraction |
| postcss-selector-parser | [postcss/postcss-selector-parser](https://github.com/postcss/postcss-selector-parser) | MIT | Dependency | Build-time selector downgrade for the Chrome 86–87 legacy fallback sheet (`compat.legacyBrowsers`) |
| Model Context Protocol server SDK | [@modelcontextprotocol/server](https://github.com/modelcontextprotocol/typescript-sdk) | Apache-2.0 | Optional peer (only loaded when SSR `/mcp` serving is enabled) | Retain copyright and Apache-2.0 notice when distributing the SDK; preserve `NOTICE` if upstream provides one |
| Carbon `prompt` icon | [IBM Carbon Icons](https://github.com/carbon-design-system/carbon/tree/main/packages/icons) | Apache-2.0 | Yes (`assets/icons/prompt.svg`, monochrome) | Retain copyright and Apache-2.0 notice; vector recolored to `currentColor` |
| Cloud drive & netdisk brand marks | Public brand vector sources (`baidu`, `pan123`, `quark`) and Simple Icons (`cloud-*` paths, CC0 1.0) | Trademarks of respective owners; Simple Icons paths CC0 1.0 | Yes (`assets/icons/baidu.svg`, `pan123.svg`, `quark.svg`, `cloud-*.svg`) | Monochrome `currentColor` recolor; brand trademarks belong to their owners and are used only to identify download providers |
| Browser brand marks | [thesvg.org](https://thesvg.org/), public brand vectors, [Supermium logo](https://cdnlogo.com/logo/supermium_239322.html) (wordmark cropped), 360 browser mark | Trademarks of respective owners (Google, Apple, Mozilla, Microsoft, Brave, Vivaldi, 360, Helium, Supermium, Tencent, etc.) | Yes (`assets/icons/chrome.svg`, `safari.svg`, `brave.svg`, `vivaldi.svg`, `360-browser.svg`, `helium.svg`, `supermium.svg`, `wechat-browser.svg`, `qq-browser.svg`, etc., monochrome) | Monochrome `currentColor` recolor (cropped wordmark on Supermium); used solely for nominative identification of browsers in the optional browser-upgrade dialog, no trademark endorsement implied |
| Smiley Sans (得意黑) | [atelier-anchor/smiley-sans](https://github.com/atelier-anchor/smiley-sans) | SIL OFL 1.1 | Optional (external sliced stylesheet only; never bundled) | Sliced WOFF2 loaded from zeoseven FontsAPI only when selected; retain OFL terms if self-hosted |
| Sarasa Gothic SC (更纱黑体) | [be5invis/Sarasa-Gothic](https://github.com/be5invis/Sarasa-Gothic) | SIL OFL 1.1 | Optional (external sliced stylesheet only; never bundled) | Sliced WOFF2 loaded on demand; do not sell standalone |
| Noto Sans CJK / Source Han Sans SC (思源黑体) | [notofonts/noto-cjk](https://github.com/notofonts/noto-cjk) / [adobe-fonts/source-han-sans](https://github.com/adobe-fonts/source-han-sans) | SIL OFL 1.1 | Optional (external sliced stylesheet only; never bundled) | Sliced WOFF2 loaded on demand; Reserved Font Name terms apply to modified desktop redistribution |
| Noto Serif CJK / Source Han Serif SC (思源宋体) | [notofonts/noto-cjk](https://github.com/notofonts/noto-cjk) / [adobe-fonts/source-han-serif](https://github.com/adobe-fonts/source-han-serif) | SIL OFL 1.1 | Optional (external sliced stylesheet only; never bundled) | Sliced WOFF2 loaded on demand |
| Inter | [rsms/inter](https://github.com/rsms/inter) | SIL OFL 1.1 | Optional (external sliced stylesheet only; never bundled) | Sliced WOFF2 loaded on demand only when selected |
| Geist | [vercel/geist-font](https://github.com/vercel/geist-font) | SIL OFL 1.1 | Optional (external WOFF2 only; never bundled) | Variable WOFF2 loaded from zeoseven FontsAPI on demand |
| JetBrains Mono | [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono) | SIL OFL 1.1 | Optional (external WOFF2 only; never bundled) | Variable WOFF2 loaded on demand |
| Fira Mono | [mozilla/Fira](https://github.com/mozilla/Fira) | SIL OFL 1.1 | Optional (external WOFF2 only; never bundled) | Static WOFF2 loaded on demand |
| Source Serif | [adobe-fonts/source-serif](https://github.com/adobe-fonts/source-serif) | SIL OFL 1.1 | Optional (external WOFF2 only; never bundled) | Variable WOFF2 loaded on demand |

> External font delivery: all new optional fonts above are fetched from `https://fontsapi.zeoseven.com/` (zeoseven FontsAPI `cn-font-split` sliced WOFF2 stylesheets or variable WOFF2) strictly on demand when a reader selects the font in Reader Preferences. Zero font requests are made for non-default selections, and no external font binaries are shipped in the npm tarball. System Kaiti (`kai`) and FangSong (`fangsong`) use local system fonts only.

> Note: All Markdown plugins in `packages/starlight-theme-folio/markdown/` (`remark-includes`, `remark-marker`, `remark-abbreviations`, `remark-code-tabs`, `remark-table`, `remark-mindmap`, `rehype-image-zoom`, `rehype-table-layout`, `rehype-card-grid`) and the SVG MindMap engine in `packages/starlight-theme-folio/lib/mindmap/` are original MIT implementations written for this package; no unlicensed external code is vendored.

---

## Detailed Notices

### 1. Astro & Starlight Derived Components (MIT)

Derived components and processors (`PageFrame.astro`, `MobileMenuToggle.astro`, `SidebarSublist.astro`, `Badge.astro`, `FileTree.astro`, `LinkCard.astro`, `Steps.astro`, `Tabs.astro`, and their build-time processors) originate from `@astrojs/starlight` `0.43.x`.

```text
MIT License

Copyright (c) 2023 Astro contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### 2. Maple Mono NL / CN (SIL OFL 1.1)

Copyright 2022 The Maple Mono Project Authors (<https://github.com/subframe7536/maple-font>).

Licensed under the SIL Open Font License, Version 1.1. The full license text is distributed alongside the bundled WOFF2 files at `packages/starlight-theme-folio/assets/fonts/MapleMonoNormalNL/LICENSE.txt`.

### 2b. Latin Modern Math (GUST Font License / LPPL 1.3c)

Copyright (c) 2003–2014 Bogusław Jackowski and Janusz M. Nowacki (GUST — Polish TeX Users Group, <https://www.gust.org.pl/projects/e-foundry/lm-math>).

Licensed under the GUST Font License (LPPL 1.3c). Distributed unmodified alongside `packages/starlight-theme-folio/assets/fonts/LatinModernMath/GUST-FONT-LICENSE.txt` for zero-JS native MathML typesetting and MindMap SVG/HTML formula rendering.

### 3. LXGW Neo ZhiSong / 霞鹜新致宋 & LXGW Neo XiHei / 霞鹜新晰黑 (IPA Font License 1.0)

Upstreams: <https://github.com/lxgw/LxgwNeoZhiSong>, <https://github.com/lxgw/LxgwNeoXiHei>.

- License: **IPA Font License Agreement v1.0** (<https://opensource.org/licenses/IPA>).
- Not included in the default npm tarball to keep package size small; referenced on demand via `cn-font-split` sliced stylesheets or site-configured subsets. Sites that bundle a WOFF2 subset must ship the full IPA Font License 1.0 text, must not sell the font standalone, and must note that the web subset is a Modified Program derived from the original font under IPA Font License 1.0.

### 4. LXGW WenKai / 霞鹜文楷 (SIL OFL 1.1 + Web Subset Addendum)

Upstream: <https://github.com/lxgw/LxgwWenKai>.

- License: **SIL Open Font License 1.1** with Reserved Font Name ("LXGW WenKai") and upstream's explicit web-subsetting / format-conversion allowance.
- Not included in the default npm tarball. Sites bundling WOFF2 subsets must ship `OFL.txt` and must not redistribute subsetted files as desktop fonts under the Reserved Font Name.

### 5. Lucide-Style Icons (ISC)

Applies to bundled UI, Callout (`callout-*.svg`), and MindMap toolbar (`mm-*.svg`) monochrome SVG icons under `assets/icons/`.

```text
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT).
All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### 6. LobeHub Icons (MIT)

Upstream: <https://github.com/lobehub/lobe-icons> (`@lobehub/icons`).

Monochrome `currentColor` AI provider and protocol icons (`assets/icons/ai-*.svg`) are distributed under the MIT License; product names and brand marks remain the property of their respective trademark holders.

### 7. Shiki & fflate (MIT)

- **Shiki** (<https://github.com/shikijs/shiki>): MIT License. Used at build time for semantic code-block highlighting (`styles/code-themes.css`) and MindMap code-node syntax highlighting.
- **fflate** (<https://github.com/101arrowz/fflate>): MIT License. Used for client-side `.xmind` ZIP parsing and packaging in the MindMap workbench.

### 8. Optional Remote Fonts (SIL OFL 1.1)

Smiley Sans, Sarasa Gothic SC, Noto Sans CJK / Source Han Sans SC, Noto Serif CJK / Source Han Serif SC, Inter, Geist, JetBrains Mono, Fira Mono, and Source Serif are licensed under the SIL Open Font License 1.1 (<https://openfontlicense.org/>). They are referenced exclusively through `stylesheet` or remote `.woff2` URLs in `DEFAULT_CJK_FONTS` / `DEFAULT_LATIN_FONTS` and are never bundled in the package tarball. Sites that download and re-host these font files or subsets must include the upstream `OFL.txt` and comply with Reserved Font Name requirements for modified files.

### 9. PostCSS and postcss-selector-parser (MIT) and Model Context Protocol Server SDK (Apache-2.0)

- **PostCSS** (<https://github.com/postcss/postcss>): MIT License, `Copyright (c) Andrey Sitnik <andrey@sitnik.ru>`. Build-time dependency used for legacy `color-mix()` companion-variable fallbacks, `vh`/`vw` viewport-unit companions, and optional `@layer` flattening.
- **postcss-selector-parser** (<https://github.com/postcss/postcss-selector-parser>): MIT License. Build-time dependency used to downgrade `:where()` / `:is()` argument lists and split nested `:not(:-webkit-any(:lang(...)))` for the Chrome 86–87 fallback sheet (`compat.legacyBrowsers`). Alternative considered: regex rewriting, which is only used for the tiny inline scoped-style pass; nested pseudo-class lists require an AST parser.
- **`@modelcontextprotocol/server`** (<https://github.com/modelcontextprotocol/typescript-sdk>): **Apache License 2.0** (optional peer dependency, verified from upstream `package.json` v2.6.0). Not installed or loaded for static sites or unless `geo.mcp.serve: true` is enabled on an SSR/hybrid site. Sites distributing bundles that include the SDK must provide a copy of the Apache-2.0 license and retain copyright/attribution notices (and include upstream `NOTICE` contents if present).

### 10. Carbon Icon and Brand Marks Notices

- **`prompt.svg`**: IBM Carbon Icons, Apache License 2.0 (<https://github.com/carbon-design-system/carbon>), modified to monochrome `currentColor` geometry.
- **Netdisk / cloud icons** (`baidu.svg`, `pan123.svg`, `quark.svg`, `cloud-gdrive.svg`, `cloud-icloud.svg`, `cloud-mega.svg`, `cloud-onedrive.svg`): vector paths from Simple Icons / public brand icon sources (Simple Icons paths are CC0 1.0; brand names and logos remain trademarks of Baidu, 123Pan, Quark/Alibaba, Google, Apple, MEGA, and Microsoft respectively). Converted to single-color `currentColor` outlines for external `<use>` rendering and used solely to identify download sources.
- **Browser brand icons** (`chrome.svg`, `safari.svg`, `brave.svg`, `vivaldi.svg`, `360-browser.svg`, `helium.svg`, `supermium.svg`, `wechat-browser.svg`, `qq-browser.svg`, etc.): monochrome conversions of browser logos sourced from thesvg.org and public brand vectors (Supermium wordmark cropped from the cdnlogo.com Supermium logo; 360 icon from public 360 browser vector). All trademarks remain the property of their respective owners (Google LLC, Apple Inc., Brave Software, Vivaldi Technologies, 360, Helium, Supermium contributors, Tencent, etc.). They appear only inside the opt-in browser-update / open-in-system-browser notice to identify alternative browsers and imply no affiliation or endorsement.
