# Kujo Presentations expansion

The following report records the initial review build. See the latest [healthcare, consumer and creative collection review](collections-04-06-review.md) for current publication eligibility. Earlier scores and evidence are in the [signature sequence review](signature-sequence-review.md) and the [technology, finance and engineering collection review](collections-01-03-review.md).

## Release status

The review build contains 100 new decks and preserves the four established demos. Production eligibility still depends on independent creative, content, accessibility and technical acceptance. The release gate left every new deck in preview. The public build continues to stage the four established decks. No deployment was performed.

## Inventory

| Length | Decks | Slides per deck |
| --- | ---: | --- |
| Short | 20 | 8–10 |
| Standard | 45 | 11–14 |
| Extended | 25 | 15–20 |
| Flagship | 10 | 21–30 |
| **New total** | **100** | **1,338 slides** |
| **Including the originals** | **104** | **1,374 slides** |

Each of the ten industry collections contains ten new decks. The generated registry holds the authored format, theme, visual style, audience, sources, capabilities and routes for each deck. There are 100 authored theme identities, 31 decks with scenario interactions and 29 with numeric or tabular visualizations.

The optimized catalog contains 189 registered assets totaling 3,118,109 bytes at the final preview build. These comprise 100 generated SVG cover compositions, 72 authored SVG illustrations and 17 original WebP illustrations from built-in ImageGen. The associated prompts and alternatives are in [art provenance](../showcase/art/prompts.json). The original image target was 300–500 and remains unmet. Some image-led decks still lack sufficient bespoke photography or sequential artwork.

## Engineering

- The original Kujo SSG deck build, routes, viewer and deployment configuration were retained. The showcase compiles the new authored content in the existing atomic site staging pipeline. Report, preview and asset files are generated from the same source as the rendered slides.
- The gallery renders static links, industry pages, featured decks and search with combinable filters. Full decks and Motion are loaded only when visited. Gallery covers are lazy except for the featured hero. Slide routes are shareable and excluded from search indexing for the new collection. Overview and text editions can be indexed after acceptance.
- The viewer supports keyboard navigation, browser history, fullscreen, motion replay, system reduced motion and static fallback. The reader and print edition retain all authored slide text and numeric data.
- New build-only dependency Ajv 8.20.0 validates the [registry schema](../showcase/registry.schema.json). The viewer reuses the vendored Motion 13.4.6 mini bundle and existing Tabler icon sprite. No new frontend framework or production runtime is required.
- RunLedger receipt `2026-12-09-gpt-6-kujo-presentations-expansion-001` covers the verification and closeout phase. Independent content production was split by collection with isolated file ownership. The local Software Factory Docker engine was unavailable, so production and independent review used scoped Codex agents and repository-owned checks.

## Independent visual review

The rubric columns below are originality, typography, composition, narrative, art, motion, accessibility and technical quality. These observations cover the integrated review revision, including the new deck-specific illustrations. Subsequent fixes addressed cover clipping, small-screen control placement, Skyline’s shared chart scale and the timing demo in Motion Matters. Scores describe the reviewed revision. A blank score in the manifest means the rubric has yet to be independently applied.

| Deck | Originality /15 | Type /15 | Composition /15 | Narrative /15 | Art /10 | Motion /10 | Access /10 | Technical /10 | Total /100 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 003 Vector Intelligence | 12 | 12 | 11 | 14 | 9 | 7 | 9 | 10 | 84 |
| 008 Parallel | 11 | 12 | 9 | 14 | 7 | 5 | 9 | 10 | 77 |
| 017 Summit Partners | 11 | 13 | 10 | 14 | 8 | 6 | 9 | 10 | 81 |
| 021 Detroit Works | 13 | 12 | 10 | 15 | 9 | 7 | 9 | 10 | 85 |
| 047 Maison Vale | 13 | 13 | 12 | 12 | 9 | 5 | 9 | 9 | 82 |
| 057 Motion Matters | 14 | 11 | 12 | 13 | 8 | 8 | 9 | 9 | 84 |
| 065 Skyline 2040 | 12 | 13 | 12 | 14 | 8 | 6 | 8 | 9 | 82 |
| 072 History of Computing | 13 | 13 | 12 | 14 | 8 | 5 | 8 | 9 | 82 |
| 089 Blue Planet | 13 | 13 | 12 | 14 | 9 | 6 | 8 | 9 | 84 |
| 096 The Great American Road Trip | 14 | 13 | 11 | 14 | 9 | 6 | 9 | 9 | 85 |
| 100 The Human Experience | 14 | 13 | 13 | 14 | 8 | 7 | 9 | 9 | 87 |

The reviewers found that Vector’s evidence diagram and Maison Vale’s still life support their narratives well. Long runs of centered text and repeat motion treatments held back several decks. Detroit’s material and fixture illustrations need a progressive assembly sequence. History of Computing has first-rate material-specific diagrams for the early chapters but little visual evolution in later eras. Blue Planet needs legible diagram labels at reduced widths and convincing trajectories for ocean currents and float operation. The Road Trip’s route graphics need a geographic progression. The Human Experience needs three distinct viewpoint treatments and a visual close. Interior variety and motion are still below the acceptance thresholds. An automated axe scan and keyboard sample provide accessibility evidence. Manual screen-reader checks and full independent rubric scoring remain open.

## Technical verification

- Chromium checked 1,975 local route and resource responses, covering every new slide, each overview, text and print edition, industry collections and the registered asset hashes. The final route and control recheck reported zero failures. Keyboard navigation, browser history, fullscreen, replay, the motion switch, no-JavaScript links and keyboard scenario selection in all 31 interactive decks passed. The timing demo switched from linear motion to the selected easing curve at 720 × 450.
- Chromium exported all ten flagships to 22-page A4 landscape PDFs. All 1,338 new slides were rendered and saved. Eleven screenshot writes hit disk limits on the first pass and succeeded on retry. The gallery proof covers all 104 covers. The rendered HTML, CSS, scripts, fonts and visuals were byte-identical after rebuilding with the final review metadata.
- The first print harness read a PDF page-tree child rather than the root, reporting eight pages for a 22-page file. The corrected check verified all ten PDFs. Twenty-five final sampled axe scans reported zero violations, following a fix to citation target size in text editions.
- Twenty Node tests passed. The existing browser suite passed 96 tests with two configured skips and one WebKit screenshot write interrupted by disk space. That test passed on its own rerun. The browser installer also exhausted disk space, so local runs used available cached browser binaries. The dependency and release checks passed.
- The public build preserved the original four routes. All four deployed overviews returned HTTP 200. Sixteen new and baseline original-edition screenshots were compared. Their mean absolute pixel differences ranged from 0.171% to 5.640%, including differences from JPEG encoding and browser capture. The comparison does not establish pixel identity.
- Final gallery checks ran at 1,440 × 900, 1,024 × 768, 768 × 1,024 and 390 × 844. Dense slide layouts sometimes require scrolling at reduced heights. One Road Trip timeline was partly below the initial sticky navigation and fully visible after scrolling. Real-world Core Web Vitals, an exhaustive assistive-technology review and full independent scoring for 89 other decks are outstanding.

## Measured local performance

| Measure | Four-deck baseline | Expanded review build |
| --- | ---: | ---: |
| Desktop gallery transfer | 265,183 B | 981,396 B |
| Mobile gallery transfer | 265,183 B | 857,902 B |
| Desktop gallery load event | 467 ms | 543–754 ms |
| Mobile gallery load event | 47 ms | 168–205 ms |
| Site build wall time | 2.62 s | 8.32 s |
| Maximum build-process RSS | 65,421,312 B | 91,873,280 B |

These local, unthrottled measurements are from individual requests on the same host. The gallery pays a larger initial transfer cost. The Vector Intelligence opening transferred approximately 314 KB on desktop. Keyboard advance on that deck took 19–22 ms. A short animation sample had a 16.7 ms median browser frame interval. The page-specific JavaScript is approximately 1.9 KB for the gallery and 6.9 KB for the viewer, with a 9.8 KB Motion module loaded for playback.

## Reproduction, evidence and rollback

Run the commands in [showcase authoring](showcase-authoring.md) to generate the review build, registry, asset manifest, screenshots and contact sheets. Local evidence is under `.build/mission-evidence/`. The final results are in `route-and-control-recheck/report.json`, `expanded/capture-retry.json`, `expanded/contacts/`, `motion-timing-sample.webm` and the independent review folders. The preview was rendered from `c1419ea`, `e42943b`, `52d47bd` and `4491c06` plus the report commit. Use `.build/mission-preview/` to review the project and `.build/public-site/` for the release target. Roll back a production deployment using the established [deployment workflow](deployment.md). The review build is a work-in-progress preview.
