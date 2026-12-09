# Authoring the presentation showcase

The showcase has two build targets. `npm run build:site` deploys the established four Kujo decks and any independently accepted additions to `.build/public-site`. `npm run build:mission` builds the full review collection to `.build/mission-preview`. Wrangler reads the public target. The review target carries crawler exclusions.

Run `npm ci` and use the dependency setup in [the deployment guide](deployment.md). Both builds stage output and replace it after a successful build. The original decks still flow through `build.kujo`, Kujo SSG and their existing layout contracts. The additional decks are pre-rendered by the showcase build step. The player loads one slide at a time. The overview, slide, text and print routes render from the same authored copy.

## Add a deck

1. Add a stable ID, slug, title, industry, collection number and brief to `showcase/catalog.json`. IDs 001–100 are reserved by the mission. For example, give deck 101 the slug `the-lunch-hour`, title “The Lunch Hour”, collection 11 and industry “Food and public space”.
2. Create `showcase/content/11.txt`. The header records format, audience, style, background, foreground, accent, display type and a visual motif. Write a title and body for each slide. For an eight-slide deck, this could lead into observations about queues, shade, seating and how visitors cross the block.

   ```text
   @101 | Field report | Main street operators | Daylight editorial | #faf1dd #23221f #673d33 | serif | Lunch counter and sunlight
   ## The block at noon
   People cross the block for lunch in different ways. We observed the order in which they find the menu, a place in the queue and somewhere to sit.
   + flow | See a menu | Join a queue | Find a seat
   ```

3. Add a line beginning with `! ` for each primary HTTPS reference. Explain what sourced data measures and label hypothetical organizations, counts and outcomes in the text. Numeric graphics use values like `+ bars | Covered seats:12 | Open seats:18`. Include units in the labels or body. Use a shared maximum such as `+ bars 40 | Covered seats:12 | Open seats:18` for charts that will be compared across slides. Use `+ scenario | First choice: consequence | Second choice: consequence` when a decision helps the audience. The fieldset uses native radio controls and both alternatives appear in the text and print editions.
4. Add `showcase/art/101.svg` for a self-contained vector illustration with a meaningful title and viewBox. For a generated bitmap, add `101.webp` and an entry in `showcase/art/prompts.json` with the actual prompt and visual alternative. Inspect original artwork before saving the optimized variant. In this project, `cwebp -q 76 -resize 880 0 input.png -o 101.webp` produced the web variants. The build records dimensions, bytes, file hash and slide usage. Map an exact slide title to a filename suffix in `showcase/illustrations.json` for a separate interior illustration such as `101-crossing.svg`.
5. Run `npm run build:mission`, then `npm run preview:mission`. Check the title, outline and direct slide links. Verify the text and print editions, keyboard navigation, reduced motion, visible focus and charts at mobile and desktop sizes.
6. Run `npm run verify:mission` while the preview server is running to capture Chromium reports, thumbnails and slide screenshots in `.build/mission-evidence/expanded`. Make contact sheets with `python3 scripts/showcase-contact-sheets.py .build/mission-evidence/expanded .build/mission-preview/presentation-registry.json` in an environment with Pillow. Run `npm test` for the project regression suite. Independent reviewers record scores and evidence in `showcase/review.json`. Acceptance requires passing marks for content, visual, accessibility and technical review and the score threshold for the deck’s length.

## Composition and delivery

Use `flow`, `timeline`, `network`, `map`, `steps` and `journey` for sequences or relationships. Use `compare`, `matrix`, `table`, `bars` and `line` for comparisons. Use `feature`, `quote`, `gallery`, `layers` and `stack` where those structures clarify the content. Choose a subject-specific illustration when the relationship needs its own geometry. Text editions include the labels and numeric values as lists and tables.

Motion.js is loaded locally through the pinned Motion mini bundle. Bars, paths, marks and art can animate on entry. The player provides replay and an off switch, honors the system motion preference and cancels work when a new slide loads. All slide links work without the player script. Use the Tabler sprite with a text label for controls. Add meaningful labels and alternatives for charts, interaction states and visuals. The print edition renders the complete static state with landscape pages.

The production build includes overview and reading URLs in the sitemap for accepted decks. Individual slide and print URLs have `noindex,follow`. Existing deck URLs retain their established behavior. Use the existing [deployment and rollback process](deployment.md) after release authorization.
