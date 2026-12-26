# User documentation

> For people using the theme. Development and implementation live in [`../develop/index.en.md`](../develop/index.en.md).

English | [中文](index.md)

## What this is

`starlight-theme-folio` combines paper-and-ink long-form reading with a high-performance Starlight documentation framework: four accent schemes, 12 zero-JS Shiki code themes, reader controls with unicode-isolated 12 CJK + 8 Latin fonts, zero-JS native MathML math, a pure-SVG MindMap workbench, unified configurable watermarks, Pagefind 1.6 search, answer folding, white-paper print export, SEO/GEO/MCP (including an optional SSR `/mcp` endpoint), and 37 zero-framework MDX components.

## Current status

The theme package source has been extracted into `packages/starlight-theme-folio/`, while npm publishing remains on hold (see [`../../CONTRIBUTING.md`](../../CONTRIBUTING.md)); the live demo application resides on the `demo` branch. See [`../reference/options.en.md`](../reference/options.en.md) for configuration options and [`../subsystems/index.en.md`](../subsystems/index.en.md) for subsystem contracts.

## Reading order

1. [`installation.en.md`](installation.en.md): install and wire the content collection.
2. [`configuration.en.md`](configuration.en.md): minimal config, multilingual setup, build switches.
3. [`mcp-deployment.en.md`](mcp-deployment.en.md): self-hosting `/mcp` across 12 deployment platforms and connecting agents.
4. [`../reference/options.en.md`](../reference/options.en.md): every option and its default.
5. [`../reference/tokens.en.md`](../reference/tokens.en.md): CSS variables, `data-*` attributes, and localStorage keys.

## Getting help

- Before filing an issue, check [`installation.en.md`](installation.en.md), [`../reference/options.en.md`](../reference/options.en.md), and the failure-modes sections under [`../subsystems/index.en.md`](../subsystems/index.en.md).
- Report the Starlight version, the Astro version, the page that reproduces, and the console error.
