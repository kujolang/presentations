# Presentations

[![Version](https://img.shields.io/badge/version-0.4.0-black)](https://github.com/kujolang/presentations)
[![License](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)
[![built with Kujo](https://img.shields.io/badge/built%20with-Kujo-white.svg)](https://github.com/kujolang/kujo)

Kujo Presentations builds browser-native slide decks with Kujo SSG and SiteKit.
Each deck becomes a static website with numbered slide URLs, an overview, a
readable text edition, print and PDF output, and optional presenter tools.
Add Motion presets or write custom layouts and CSS without locking your content
inside a presentation app. Speaker notes stay local to the presenter tab.

Presentations is an optional package. It adds no code or dependencies to SSG or
SiteKit. Version 0.4.0 is a preview; the content and extension APIs may change.
See [release status](docs/release.md) and the [support matrix](docs/support-matrix.md)
for verified platforms and known limits. GitHub releases distribute the source;
`package.json` keeps `private: true` to prevent accidental npm publication.

[Explore the live presentations](https://presentations.kujolang.ai/).

## The 102-deck showcase

[Download 0.4.0](https://github.com/kujolang/presentations/releases/tag/v0.4.0)
or [upgrade an existing installation](docs/upgrade.md). The full source includes
1,354 showcase slides across 11 collections, including commercial HVAC and
restaurant plumbing proposals. SiteKit 1.3.0 is pinned locally. Your other
sites can keep their existing SiteKit versions.

Run `npm ci`, `npm run deck -- setup` and `npm run build:site`, then
`node scripts/serve-showcase.mjs .build/public-site 8089`. Open
http://127.0.0.1:8089/. Edit the [showcase sources](docs/showcase-authoring.md)
under `showcase/`. The standalone demos and starters below use `deck.json`.

![Nine-slide media example](docs/images/reference-overview.webp)

## Download and customize the demos

The repository includes the source for every demo, not just screenshots or PDF
exports. Fork or clone it, then edit the deck's `deck.json`, `BRIEF.md`, assets,
and theme.

| Demo | Source | Live version |
| --- | --- | --- |
| Vela investor briefing | [`decks/kujo-demo-investor`](decks/kujo-demo-investor) | [View](https://presentations.kujolang.ai/investor/) |
| Springline company overview | [`decks/kujo-demo-sales`](decks/kujo-demo-sales) | [View](https://presentations.kujolang.ai/sales/) |
| Morrow AI workforce report | [`decks/kujo-demo-talk`](decks/kujo-demo-talk) | [View](https://presentations.kujolang.ai/live-talk/) |
| Night Shift editorial story | [`decks/kujo-demo-editorial`](decks/kujo-demo-editorial) | Source included |
| Original media presentation | [`examples/reference`](examples/reference) | [View](https://presentations.kujolang.ai/original/) |

To run an included deck locally:

```sh
git clone https://github.com/kujolang/presentations.git
cd presentations
npm run deck -- setup
npm run deck -- build --deck decks/kujo-demo-investor
npm run deck -- preview --deck decks/kujo-demo-investor
```

If you copy a demo, change its `id` before you build it so its output does not
replace another deck. See [authoring](docs/authoring.md) for layouts, themes,
motion, and custom HTML.

## Quick start

Install Git, patched Node 22.23.4+, 24.22.1+, or 26.12.1+, and [Kujo 1.5+](https://github.com/kujolang/kujo), then run:

```sh
git clone https://github.com/kujolang/presentations.git
cd presentations
npm run deck -- start investor my-pitch --title "My company"
```

This copies a starter to `decks/my-pitch/`, installs pinned SSG and SiteKit
versions, builds the deck, and serves it at `http://127.0.0.1:8086/`.
Press Ctrl+C to stop. Use `--port 8087` if the port is busy.
The draft contains placeholders for your facts and images.

| Starter | Purpose |
| --- | --- |
| `investor` | Explain the problem, product, market, traction, team, and funding ask |
| `live-talk` | Teach an idea through a hook, example, practical steps, and discussion |
| `sales` | Connect a buyer's needs to your offer, delivery plan, price, and next step |

For an agent-led workflow, give your agent [CREATE_A_DECK.md](CREATE_A_DECK.md)
and your brief. The catalog, JSON Schema, and layout limits describe what it can
build. See [getting started](docs/getting-started.md) for setup and troubleshooting.

## Edit and review

Edit `decks/my-pitch/deck.json` for content and order, `assets/theme.css` inside
that deck for its appearance, and `BRIEF.md` for sources and decisions.
Then run:

```sh
npm run deck -- check --deck decks/my-pitch --ready
npm run deck -- build --deck decks/my-pitch
npm run deck -- preview --deck decks/my-pitch
```

`check --ready` rejects unfinished placeholders. It does not verify facts or
visual fit. Review every slide before presenting. Changes require a rebuild;
the preview does not watch files.

Ten reusable layouts cover titles, indexes, images, metrics, features, business
models, and percentage charts. The canvas keeps its 16:9 composition as the
browser resizes. The overview, controls, and text edition adapt to the viewport.
See [authoring](docs/authoring.md) for fields, themes, and custom layouts.

## Motion and controls

Optional Motion presets range from fade, slide, and zoom to coordinated
headline, image, card, and chart animations. Editorial, Focus, and Kinetic
presets support per-slide settings, intensity, timing, and stagger.
The configured entrance plays on the first page load and when you change slides.
Use **Replay entrance** to review it again.

Motion loads from local files only when needed. Viewers can turn it off, and
system reduced-motion preferences always take precedence.
See [transitions](docs/transitions.md) for configuration.

| Control | Action |
| --- | --- |
| Left / Right | Previous / next slide |
| Space | Next slide; keeps normal behavior on buttons and links |
| Home / End | First / last slide |
| F / Escape | Enter slide-only fullscreen / exit fullscreen |
| Overview | View linked thumbnails of all slides |
| Read text | Read the deck, chart values, and image descriptions as a normal page |

Shortcuts leave text inputs and browser modifier keys alone. Native links work
without JavaScript. Fullscreen and enabled transitions fetch generated pages;
failed fetches fall back to normal navigation.

## Build and host

With dependencies installed under `.deps/`, or sibling `ssg/` and built
`site-kit/` checkouts, run from this repository:

```sh
kujo run build.kujo
kujo run build.kujo -- --deck examples/field-notes
kujo serve output --port 8086
```

Open `http://127.0.0.1:8086/reference/` or `/field-notes/`.
For dependencies elsewhere:

```sh
kujo run build.kujo -- --deck /path/to/my-deck \
  --ssg /path/to/ssg --sitekit /path/to/site-kit/dist \
  --site-url https://example.com/my-deck
```

`npm run deck -- setup` installs the pinned versions in [dependencies.json](dependencies.json)
under `.deps/`. Pass `--ssg .deps/ssg --sitekit .deps/site-kit/dist` to use those
paths explicitly with the native builder. Both entry points prefer `.deps/`
when available and otherwise use siblings. The Node CLI handles setup and review; Kujo renders
the deck.

Deploy `output/<deck-id>/` to a static host with directory-index support. Each
slide has a numbered URL, such as `/1/`, plus `/reading/` for the text edition.
Direct links and refresh need no rewrite rules. Relative links support hosting
under a subdirectory. Use HTTP for local previews; `file://` is not supported.

The build replaces `.build/<deck-id>/` and `output/<deck-id>/`. Keep authored
files elsewhere, and never run two builds for the same deck ID at once.

## Architecture

```text
Kujo SSG ─── CLI and templates ──┐
                               ├── Presentations ── individual decks
SiteKit ─── CSS and tokens ─────┘
```

The presentation package owns layouts, content validation, canvas geometry,
controls, and motion. SSG generates pages and copies assets. SiteKit supplies
controls, layout utilities, focus styles, and default tokens. Decks own content,
images, and themes. Neither upstream project depends on Presentations.
See [architecture](docs/architecture.md) for the boundaries and build process.

## Repository layout

| Path | Purpose |
| --- | --- |
| `build.kujo` | Stable public command; delegates to `src/build.kujo` |
| `src/` | Native build, validation, and rendering implementation |
| `assets/`, `layouts/` | Browser behavior, CSS, and reusable compositions |
| `scripts/` | Setup, authoring, bundling, and inspection tools |
| `examples/`, `starters/` | Separate content, themes, and starting points |
| `tests/`, `docs/` | Verification and author/maintainer guides |
| Root manifests and schema | Package metadata, pinned dependencies, and editor discovery |

The root entry point, manifests, schema, license, and agent instructions remain
where the CLI and package tools expect them. Generated output stays ignored.
Use trusted asset trees: every file under a deck's `assets/` is published in its
output. Validation rejects hidden entries, symlinks, and special files. Failed
builds preserve the last successful deck; same-ID builds are locked. See [deployment guidance](docs/deployment.md) for hosting and access.

## Verify

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm run test:native
```

Tests cover content validation, routes, assets, keyboard controls, history,
fullscreen, canvas layout, no-JavaScript navigation, motion, and axe accessibility
checks. The native command runs Firefox against the hardened Kujo preview server.
See the [Firefox and fullscreen review](docs/firefox-fullscreen-review.md) for
the pinned browser source correction and evidence. Browser test preparation
requires Python 3; the test commands prepare automatically. Deck builds do not. Browser screenshots go to `test-results/`. Automated checks do not replace
visual, factual, or accessibility review.

The media example uses fictional copy and metrics and follows a written design
brief. It is not a verified pixel match to a source image. Photography comes from
local AI-generated WebP artwork with recorded prompts and hashes; see [asset sources](examples/reference/ASSETS.md).

## Documentation

[Showcase authoring and local review](docs/showcase-authoring.md)

- [Getting started](docs/getting-started.md)
- [Agent workflow](CREATE_A_DECK.md)
- [Content, themes, and layouts](docs/authoring.md)
- [Motion settings](docs/transitions.md)
- [Language, presenter tools, and PDF](docs/presentation-features.md)
- [Performance measurements and budgets](docs/performance.md)
- [Support matrix and host checks](docs/support-matrix.md)
- [Release status and checks](docs/release.md)
- [Readiness review](docs/readiness-review.md)
- [Build-safety follow-up and next priorities](docs/next-session-build-safety.md)
- [Static hosting and access](docs/deployment.md)
- [Changelog](CHANGELOG.md)

Project code is released under the [MIT license](LICENSE). Bundled fonts and Motion
retain their own terms; see the asset credits and license files. Generated artwork
is included under MIT to the extent applicable; no exclusive rights are claimed.
