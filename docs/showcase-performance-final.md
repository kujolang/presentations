# Performance of the 104-presentation showcase

The release gallery’s first view transferred 977,106 B on desktop and 853,804 B at a phone viewport. Chromium completed 24 desktop and 8 phone image requests during the sample window, with 104 gallery cards present. The gallery loads its search and filter script. The slide player and Motion bundle load on presentation routes.

## Measurement conditions

Headless Chromium 153.0.8010.12 accessed the staged public build over loopback HTTP. Sampled HTML and bundle digests, along with the gallery and asset registries, matched the build directory before and after the browser runs. Each route and profile was opened three times in a fresh context with the browser cache disabled. The probe waited for the load event and font readiness, then observed the page for another 850 ms to capture near-viewport lazy images and paint events. The experiment used a 1440 × 900 desktop viewport, an unthrottled 390 × 844 phone viewport and a constrained phone profile with 150 ms latency, 1.6 Mbit/s downstream, 0.75 Mbit/s upstream and 4× CPU slowdown.

The release build updated two primary citation URLs after browser sampling. SHA-256 matched for 3,032 of 3,039 public files, including all measured pages, the keyboard navigation target, bundles, artwork, fonts and the asset registry. Only the Horizon Health and Boreal overview, reading and print pages and the presentation registry changed. The 11 measured page and bundle responses, the navigation target and both registries on the final preview also matched their release files. Browser samples carry forward based on those matches. Build time and memory below come from the final build.

These lab measurements omit field conditions, CDN compression, device diversity and traffic effects. Largest contentful paint (LCP) and cumulative layout shift are initial observation-window values. Navigation timing covers a specific keyboard action. Field Core Web Vitals and interaction-to-next-paint distributions remain unmeasured. [Machine-readable measurements](evidence/showcase-performance-final.json)

## Initial load

Entries are medians. Transfer size includes HTTP overhead reported by Resource Timing. The request count includes the document and completed subresources during the observation window. The maximum horizontal overflow was 0 CSS pixels across the sampled routes and viewport profiles.

| Profile | Route | Transfer | Requests | Load event | First contentful paint | LCP | Layout shift |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | `/` | 977,106 B | 31 | 1,330 ms | 368 ms | 740 ms | 0.003 |
| Desktop | `/original/` | 802,777 B | 14 | 530 ms | 420 ms | 420 ms | 0.000 |
| Desktop | `/original/1/` | 694,517 B | 13 | 302 ms | 300 ms | 352 ms | 0.030 |
| Desktop | `/vector-intelligence/` | 325,477 B | 11 | 524 ms | 320 ms | 544 ms | 0.000 |
| Desktop | `/vector-intelligence/1/` | 326,028 B | 9 | 260 ms | 216 ms | 216 ms | 0.000 |
| Desktop | `/velocity/2/` | 309,794 B | 11 | 336 ms | 260 ms | 260 ms | 0.090 |
| Mobile | `/` | 853,804 B | 15 | 665 ms | 332 ms | 544 ms | 0.000 |
| Mobile | `/vector-intelligence/` | 325,477 B | 11 | 212 ms | 172 ms | 216 ms | 0.000 |
| Mobile | `/vector-intelligence/1/` | 326,028 B | 9 | 187 ms | 116 ms | 208 ms | 0.000 |
| Mobile | `/velocity/2/` | 309,794 B | 11 | 190 ms | 164 ms | 228 ms | 0.000 |
| Constrained mobile | `/` | 651,970 B | 12 | 3,380 ms | 1,216 ms | 1,628 ms | 0.017 |
| Constrained mobile | `/vector-intelligence/1/` | 326,028 B | 9 | 2,280 ms | 884 ms | 932 ms | 0.008 |

## Baseline comparison

The four-deck baseline used the same viewport sizes on local HTTP. It contains one sample per route and viewport under the load conditions of the earlier run. The expanded build contains three samples per comparison row. The load columns show the older sample and the expanded-build range. The timing comparisons capture observations on this host. A causal estimate would need controlled runs of both builds in the same session.

| Profile | Route | Four-deck transfer | 104-deck transfer | Four-deck load | 104-deck load range |
| --- | --- | ---: | ---: | ---: | ---: |
| Desktop | `/` | 265,183 B | 977,106 B | 467 ms | 1329–1395 ms |
| Mobile | `/` | 265,183 B | 853,804 B | 47 ms | 328–710 ms |
| Desktop | `/original/` | 802,777 B | 802,777 B | 532 ms | 502–582 ms |
| Desktop | `/original/1/` | 634,613 B | 694,517 B | 121 ms | 272–342 ms |

## Slide navigation and motion

Navigation uses ArrowRight on Vector Intelligence slide 1. The update ends on the first sampled frame with the new slide URL and focused heading. The measured paint opportunity follows two additional animation-frame callbacks. Each viewport has five advances in reduced-motion mode. Motion uses the first timed stage transition on Velocity slide 2 after replay. Each viewport has three replay runs sampled for approximately 575 ms once the transition begins. The last column counts frame intervals longer than 25 ms.

| Profile | Median slide update | Median paint opportunity | Paint opportunity range | Median frame interval | Frame interval p95 | Intervals above 25 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 107 ms | 232 ms | 131–305 ms | 16.7 ms | 16.8 ms | 0 / 106 |
| Mobile | 33 ms | 82 ms | 66–238 ms | 16.7 ms | 16.8 ms | 0 / 107 |

## Bundles, artwork and build

Listed bundle sizes are raw file bytes. The 1,153 registered illustrations and cover assets total 9.13 MiB. The full public output contains 1,193 images totaling 28.78 MiB, including legacy, social and interface images. Browsers request artwork by route and viewport.

| Bundle | Bytes |
| --- | ---: |
| `assets/site.css` | 3,617 B |
| `assets/catalog/catalog.css` | 22,987 B |
| `assets/catalog/gallery.js` | 1,893 B |
| `assets/catalog/player.js` | 10,637 B |
| `assets/catalog/motion-mini.js` | 9,811 B |

| Registered format | Pieces | Bytes |
| --- | ---: | ---: |
| SVG | 1,105 | 6,345,194 B |
| WEBP | 48 | 3,229,518 B |

| Build measurement | Four-deck baseline | 104-deck release |
| --- | ---: | ---: |
| Wall time | 2.62 s | 6.35 s |
| Maximum resident set size | 62.39 MiB | 113.45 MiB |

Build resource figures are the macOS `/usr/bin/time -l` values for each public build command. Maximum resident set size describes the command’s resource report. Summed memory across the build subprocesses was outside the measurement.

## Repeat on a public build

Build and serve the public output via `npm run build:site` and `npm run preview:mission -- .build/public-site 8095`, substituting the directory reported by the build if you specify a custom output. On macOS, prefix the build with `/usr/bin/time -l` to capture wall time and the reported maximum resident set size. The release experiment used a temporary Playwright probe under `.build/mission-evidence/final-performance/`.

For each row, create a fresh Chromium context at the specified viewport and disable cache through the Chrome DevTools Protocol. Give mobile contexts touch input and a device scale factor of 2. Attach observers for LCP and layout shift before navigation. At the end of the observation window, sum `transferSize` across the navigation and resource entries, record both paint events and take the highest layout-shift session sum, excluding events after recent input. For the constrained mobile rows, apply the network and CPU settings before navigation. Use the same route, key and frame sampling window above to repeat the interaction measurements.
