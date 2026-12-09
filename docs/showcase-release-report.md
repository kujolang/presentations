# Kujo Presentations 100-deck release

The revised pack went live on December 9, 2026, from commit `4eeb6c0`. The public gallery contains 104 decks and 1,374 slides, including the four established demos. The inventory and verification sections below record the original 100-deck release candidate. [Public gallery](https://presentations.kujolang.ai/) · [Layout revision](showcase-diversity-audit.md#layout-revision-after-the-100-slide-reel)

## Production verification

After the Cloudflare release, 1,701 live responses matched the staged files byte-for-byte. These checks covered all 1,374 slide URLs, the three deck editions, ten collection pages, the registry, sitemap and revised stylesheet. Browser rendering showed the photograph above the title in The Modern Museum and the map beside the title in The Great American Road Trip. Keyboard stage selection passed on a 390 px viewport. [Museum slide](https://presentations.kujolang.ai/the-modern-museum/1/) · [Road Trip slide](https://presentations.kujolang.ai/the-great-american-road-trip/22/)

## Collection inventory

| Industry | New decks |
| --- | ---: |
| Technology, software and AI | 10 |
| Finance, business and professional services | 10 |
| Manufacturing, automotive and engineering | 10 |
| Healthcare, science and research | 10 |
| Consumer brands, retail and ecommerce | 10 |
| Creative industries, media and culture | 10 |
| Architecture, real estate and construction | 10 |
| Education, nonprofit and public service | 10 |
| Energy, environment and agriculture | 10 |
| Sports, travel, hospitality and experiences | 10 |

The length mix is 20 short, 45 standard, 25 extended and 10 flagship decks. The full format distribution, from investor letters and product launches to archival exhibits and photographic essays, is in the [verification inventory](evidence/showcase-final-verification.json). [Catalog](../showcase/catalog.json)

- The new decks have 100 theme identities and 100 original covers. The optimized public asset registry contains 1,153 entries totaling 9,574,712 bytes. It includes 100 cover compositions, 1,005 other original SVGs and 48 generated WebP illustrations totaling 3,229,518 bytes. The SVG count includes individual frames of animated scenes. The ratio of photography to diagrams follows the subject of each deck. [Image prompts, attribution and alternatives](../showcase/art/prompts.json)
- The visual audit documents 37 composition patterns, including cinematic and full-frame photography, wayfinding routes, working diagrams, technical plates, annotated objects, and scenario controls. Covers use subject-specific artwork within a consistent gallery system. [Creative diversity audit](showcase-diversity-audit.md)
- All 100 decks have user-selectable motion steps. There are 308 signature scenes and 930 stages, with three scenes in 92 decks and four in eight decks. An additional 31 decks have scenario interactions. The 29 data-led decks include bars, lines, tables, comparisons or numeric models. Reading and print editions carry the written scenario branches, numeric tables and complete ordered motion transcripts.
- Every deck has a distinct narrative and an audience. The 89 structured creative briefs and 11 separate signature-deck briefs document choices about type, composition, artwork, motion and accessible fallback. [Structured briefs](../showcase/creative-directions.json) · [Signature-deck briefs](showcase-diversity-audit.md#early-signature-decks)

## Engineering

The existing Kujo SSG builder, viewer and URLs remain available for the original examples. The showcase extends the static staging pipeline with validated registry ingestion, original asset provenance, publication eligibility, static gallery and industry pages, dedicated text and print renderers, and a route-specific player. The gallery server-renders all deck links and loads the filter script without the player. Gallery images below the first view load lazily. Title search and combined filters can be shared as URLs.

The new build dependency is Ajv 8.20.0. The player uses the existing official Motion 13.4.6 mini build and Tabler icon sprite. It combines configurable wipes, cuts, dissolves, timed marker trajectories, path drawing, bar growth, reveals and staggered entrances. The shared player manages startup, replay, interruption on navigation, motion preferences and the completed fallback. Navigation and labels have native HTML equivalents.

The repository retains the production work manifest, slide source and independent publication decisions. Production was split by collection with isolated file ownership and review separate from authoring. The original local Software Factory run was limited by Docker availability. The work used scoped Codex agents and repository verification scripts, with RunLedger receipt `2026-12-09-gpt-6-kujo-presentations-expansion-001` for the initial pass. The final acceptance and print fix are in commits `7a4f1eb` and `41a4e5f`. Commit `c77e1bb` is the final render source. [Authoring, examples and troubleshooting](showcase-authoring.md) · [Architecture](architecture.md)

## Verification

| Check | Result |
| --- | --- |
| Candidate HTTP | 2,853 route and asset responses, including all 1,374 slides. Each registered asset's served size and hash matched. |
| Discovery | 255 sitemap routes, canonical and robots metadata checked on every new slide. Static gallery links reached all 104 presentations. All 20,496 local references resolved, including linked fragments. |
| Rendered slide evidence | 1,338 slide JPEGs, 104 cover captures, 100 per-deck slide sheets, two gallery-wide contact sheets, four gallery viewport captures. |
| Gallery and presenter controls | Combined filters, URL persistence, reset and empty state, keyboard navigation, fullscreen, motion toggle, replay and 31 scenario routes. |
| Signature motion | 308 sequences, 930 keyboard-selected states, reduced-motion finales, replay, interruption, and complete no-JavaScript fallback. |
| Print and text editions | All 100 text and print editions resolved and carried the full narrative. Chromium checked tagged PDF page counts for all 100 and A4 landscape geometry for all ten flagships. |
| Accessibility | Zero axe findings across 25 catalog samples and 100 sequence samples. Manual keyboard and visible-focus checks, sampled control names in the browser accessibility tree, contrast and transcript reviews. |
| Existing suite | 22 Node tests, one native startup smoke and 97 browser tests passed. Two fullscreen cases were skipped by their existing browser configuration. Seven candidate-specific Node checks passed. |
| Original decks | 208 staged files under the four established deck paths matched the earlier public build byte-for-byte. Comparison of 16 earlier and final desktop captures produced 0.171%–5.962% mean absolute channel differences, which include browser and JPEG capture differences. |
| Release pins | Two upstream pins, two reproducible bundles, 44 package licenses, local media hashes and the npm advisory check passed. |
| Existing production | Read-only HTTPS verification passed for the deployed original overviews and their related editions, assets and headers. |

All 100 new decks have individual independent rubric decisions. Scores range from 85 to 93 with a mean of 89.32. The ten flagships meet their 92-point minimum. A host restart cleared some temporary review artifacts for the last four collections. Independent reviewers repeated the 35 affected reviews against the rebuilt preview. Final verification retried one timed-out screenshot at lower concurrency. In Velocity, a dense print table created an empty extra page. Reducing print-only table padding fixed it without changing screen layouts or dropping table data. [All 100 scores](../showcase/review.json) · [Signature review](signature-sequence-review.md) · [Collections 01–03](collections-01-03-review.md) · [Collections 04–06](collections-04-06-review.md) · [Collections 07–10](collections-07-10-review.md)

Horizon Health and Boreal link to the current primary references. The older CDC and FAO paths were refreshed after the external link check. [CDC planning frameworks](https://www.cdc.gov/public-health-gateway/php/public-health-strategy/public-health-strategies-for-community-health-assessment-models-frameworks-tools.html) · [FAO restoration module](https://www.fao.org/sustainable-forest-management-toolbox/modules/forest-and-landscape-restoration/)

Dense diagrams and transcripts can scroll at narrow widths and reduced heights. The accessibility evidence covers Chromium's accessibility tree, keyboard use, alternate editions and sampled browser checks. Dedicated assistive-technology coverage and field Core Web Vitals remain unmeasured. Repeatable local desktop, mobile and throttled mobile results record gallery transfer size, first slide load, navigation latency, frame intervals, JavaScript and build resources. [Final performance measurements](showcase-performance-final.md)

## Artifacts and publication

The candidate stages to `.build/public-site/` and the review build to `.build/mission-preview/`. Checksums, build commits and test totals are recorded in the [verification receipt](evidence/showcase-final-verification.json). The release evidence directory is `.build/mission-evidence/final-release/`.

| Evidence | Relative to the evidence directory |
| --- | --- |
| Gallery covers and representative interiors | `catalog/contacts/all-covers.jpg`, `catalog/contacts/representative-interiors.jpg` |
| Every new slide and per-deck sheet | `catalog/slides/`, `catalog/contacts/` |
| Representative motion recordings | `motion/city-in-layers-rain.webm`, `motion/stadium-sightlines.webm` |
| Browser verification and repaired screenshot | `catalog/report.json`, `catalog-retry-060/report.json`, `npm-test.log`, `accepted-site-tests.log` |
| Sequence controls and corrected tagged PDFs | `sequences/report.json`, `sequences-print-fixed-tail/report.json`, `sequences-updated-sources/report.json`, `print-probe-final.json`, `print-091.pdf` |
| Release and prior deployment | `public-build-final.log`, `public-http-final.json`, `link-closure.json`, `release-pins.log`, `live-baseline.log` |
| Baseline and original-deck comparisons | `../baseline/`, `legacy-capture-comparison.json` |

For future releases, run `npm run deploy:site` with the existing pinned Wrangler workflow after release authorization. Verify the production host with `npm run verify:site -- https://presentations.kujolang.ai/` and check the expanded registry, sitemap and example routes. The deployment guide records how to restore the preceding Worker deployment. [Deployment and rollback](deployment.md#public-showcase-site)

## Examples and future work

For the first public tour, highlight Vector Intelligence (`/vector-intelligence/6/`) for the decision sequence, Detroit Works (`/detroit-works/`) for assembly, Maison Vale (`/maison-vale/`) for art direction, Motion Matters (`/motion-matters/`) for easing, The History of Computing (`/the-history-of-computing/`) for layered instruction, City in Layers (`/city-in-layers/11/`) for photographic pacing, and Stadium of Tomorrow (`/stadium-of-tomorrow/5/`) for animated sightlines. These paths are available under the production domain.

Field performance measurement and an assistive-technology review would extend the existing evidence. High-traffic entry routes would provide starting points for both.
