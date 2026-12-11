# Authoring the presentation showcase

The showcase has two build targets. `npm run build:site` builds the established four Kujo decks and additions eligible for publication to `.build/public-site`. `npm run build:mission` builds the full review collection to `.build/mission-preview`. Wrangler reads the public target. The review target carries crawler exclusions.

Run `npm ci` and use the dependency setup in [the deployment guide](deployment.md). Both builds stage output and replace it after a successful build. Set `PRESENTATION_SITE_BUILD_ROOT` to an absolute directory to stage and verify on a different filesystem. Wrangler still points at the default public target. The original decks still flow through `build.kujo`, Kujo SSG and their existing layout contracts. The additional decks are pre-rendered by the showcase build step. The player loads one slide at a time. The overview, slide, text and print routes render from the same authored copy.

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

## Animate a subject through successive states

Add `showcase/sequences/101.json` to a deck with a slide titled “The block at noon.” Stages use owned artwork and written explanations. A dissolve can bridge changing light, a cut can move between viewpoints, and a wipe can expose a progressive diagram.

```json
[
  {
    "slide": "The block at noon",
    "label": "Follow a pedestrian through lunch",
    "transition": "wipe",
    "marker": "Pedestrian position",
    "steps": [
      {"title":"Read the menu","text":"The menu faces the crossing.","art":"menu","point":[130,210]},
      {"title":"Find the queue","text":"The line starts behind the corner.","art":"queue","point":[290,210]},
      {"title":"Find a seat","text":"An open path reaches the shaded benches.","art":"seats","point":[510,170]}
    ]
  }
]
```

Create `101-menu.svg`, `101-queue.svg` and `101-seats.svg` under `showcase/art/` with descriptive titles and a shared 640 × 400 viewBox. Use a marker only if each step supplies a point in the common viewBox. Sequences without markers can use described WebP photos with provenance. The suffix `art` uses the deck’s primary artwork. The sequence finishes automatically and can be stepped by keyboard. Reduced motion, no JavaScript, text and print editions preserve the final state and complete ordered transcript. An existing chart or scenario remains available as supporting slide details.

Run `npm run verify:sequences` against the running preview for keyboard, accessibility, playback and print checks on all signature sequences.

## Composition and delivery

Use `flow`, `timeline`, `network`, `map`, `steps` and `journey` for sequences or relationships. Use `compare`, `matrix`, `table`, `bars` and `line` for comparisons. Use `feature`, `quote`, `gallery`, `layers` and `stack` where those structures clarify the content. Choose a subject-specific illustration when the relationship needs its own geometry. Text editions include the labels and numeric values as lists and tables.

Motion.js is loaded locally through the pinned Motion mini bundle. Bars, paths, marks and art can animate on entry. The player provides replay and an off switch, honors the system motion preference and cancels work when a new slide loads. All slide links work without the player script. Use the Tabler sprite with a text label for controls. Add meaningful labels and alternatives for charts, interaction states and visuals. The print edition renders the complete static state with landscape pages.

The [creative briefs](../showcase/creative-directions.json) record each independently developed art direction. Each entry adds a narrative arc, art and chart direction, composition, motion purpose and accessibility treatment to the audience, palette and format in the deck header. A cover-specific SVG at `showcase/art/NNN-cover.svg` can accompany that brief. Set `coverArtwork` to `primary` to use the deck’s existing original art or photograph. The build fits the original artwork into the cover composition and records its source path and any image prompt in the asset registry.

The presentation player uses the brief’s `style` to choose how copy, artwork and stage controls share the screen. [The layout map](../scripts/showcase-layouts.mjs) assigns treatments for image-led openings, signature scenes, editorial slides and closing statements. Slide content can select a more suitable arrangement, such as a comparison register for data or an image-first sequence for photographs. [The viewer stylesheet](../showcase/deck-layouts.css) sizes each composition for desktop and keeps a single readable column on phones. Review a deck’s opening, two signature scenes and closing slide at both sizes before changing its direction.

Set `bleedSlides` to the numbers of slides whose WebP illustration should cover the full presentation frame. The illustration follows normal text and graphic placement in the reading and print editions. Habitat is a source example with a full-frame illustration and a compact supporting diagram on the same slide.

Set `SHOWCASE_REVIEW_IDS` to a comma-separated list of deck IDs when collecting a batch. The catalog verifier still verifies every route and captures the selected covers and slides in full mode. The sequence verifier runs the selected decks' controls, transcript and print checks. Pass the same list to `showcase-contact-sheets.py --decks` to assemble the scoped contact sheets.

The production build includes overview and reading URLs in the sitemap for eligible decks. Record explicit, deck-specific owner authorization in `showcase/publication-authorizations.json` with a dated evidence reference. A deck authorized this way retains its actual independent review status. Decks marked for revision require a new review before publication. Individual slide and print URLs have `noindex,follow`. Existing deck URLs retain their established behavior. Use the existing [deployment and rollback process](deployment.md) after release authorization.

## Deck identity and decision exhibits

An entry in `showcase/identities.json` gives a deck a display title and an
exhibit for one full-width presentation scene, a matching gallery cover,
heading typography across the deck, and a practical next step at the close.
Choose the treatment based on the content. For example, a terminal suits a
developer walkthrough, a decision docket suits an approval, a contact sheet
fits a collection, and a photographic scene can show a place or product.

Select a scene without a chart or interactive sequence so those scenes remain
available in their established layouts. The selected slide’s existing prose
provides context. Its three exhibit labels and descriptions should stand on
their own and be supported by the deck. Choose a `photo-*` treatment only
when a WebP with alt text and provenance is assigned to that slide. Review the
scene and closing step in the viewer, reading edition and print edition.

When a chart or diagram is the main exhibit, give it its own row and a plain
caption. Name the quantities, steps or places directly on the artwork. Include
units and comparable scales for numeric data. Keep qualifications near the
exhibit and the underlying explanation in text. On narrow screens, the viewer
lets readers scroll a wide diagram inside its panel while the caption and note
wrap normally. Check the gaps between the heading, copy, chart and rules at
both presentation and phone widths.
