# Deploy a deck

Build with the intended `--site-url` and publish only `output/<deck-id>/` to a
static host with directory-index support. Do not publish the repository,
`.build/`, source briefs, or dependency checkouts. Every file in the deck's
`assets/` is copied into output, even when no slide uses it. Review that directory
before publishing. Hidden entries (names beginning with `.`), symlinks (including
links within the asset tree), special files, and trees deeper than 16 directory
levels are rejected. This also applies to `--check`. Keep private files outside
`assets/`; a normal filename does not make a file safe to publish.

Use HTTPS. For confidential decks, put authentication and access controls on the
static host; a hard-to-guess slide URL is not access control. Presentations has no
accounts, tenant isolation, upload service, or server-side authorization.

Serve JavaScript with a JavaScript MIME type, CSS as `text/css`, and fonts with
their correct MIME types. Allow same-origin fetches so fullscreen and optional
transitions can load generated pages. Test direct slide URLs, refresh, history,
and the reading edition on the actual host.

Use short cache lifetimes or revalidation for HTML and unversioned CSS/JavaScript.
Asset names are not fingerprinted, so long immutable caching can serve an old
viewer with new content. A future versioned-asset pipeline is tracked in the
[readiness review](readiness-review.md).

Host response headers should include `X-Content-Type-Options: nosniff` and a
referrer policy suited to the audience. Choose framing rules for your intended
embedding policy. Test a Content Security Policy in report-only mode first:
viewer modules and fetches are local, but crop styles and Motion set inline
styles. A blanket ban on inline styles will break those features. Custom themes
or templates may add further requirements.

Build only trusted projects in a private workspace. Themes and templates are
code, dependency setup executes dependency tooling, and asset copying is not a
sandbox for hostile uploads. A hosted rendering service would require a separate
isolation design. Native build/preview verification currently covers macOS and
Linux, not Windows.

## Build recovery

The native entry point locks each deck ID under `.build/.locks/`. Different IDs
can build independently; a second build for the same ID fails with a clear error.
SSG generates the deck inside a private temporary directory under `.build/`.
A successful build replaces `output/<id>`. Staging cleanup preserves inspection
reports and other files in `.build/<id>/`. Copy and generation errors leave the
last successful output intact.

Replacement uses two filesystem renames with the previous deck held at
`.build/<id>.previous`. There can be a brief gap between renames. Upload finished
output through your host's release mechanism. After an interrupted swap, the
next build restores missing output from the backup before generating anything.
If both directories exist, the builder preserves both. Review the backup before
moving it out of the build directory.

Stop all builds for that ID, including child Kujo processes, before removing a
stale empty lock with `rmdir .build/.locks/<id>`. Then repeat the normal build.
Use `build.kujo` as the entry point and keep the build directories private and
trusted throughout generation. The contract test runs the pinned SSG in both
interpreter and VM modes and compares generated files.

## Host fixture

Browser tests use a separate loopback static-host fixture on port 8087. It serves
the generated output with MIME types, revalidation, and an enforced same-origin
CSP that permits inline styles. It tests direct routes and `/mounted/` hosting.
The native Kujo preview has a separate start/build/HTTP smoke test. This split
isolates browser/deck behavior from preview-server transport; it does not certify
all preview-server/browser combinations or replace tests on your chosen host.

To reproduce the native-preview Firefox cases after building, run:

```sh
PRESENTATION_TEST_HOST=kujo npx playwright test decks.spec.js motion.spec.js --project=firefox
```

The mounted-host test targets the fixture and is not part of this command.

## Public showcase site

The assets-only Cloudflare Worker for <https://presentations.kujolang.ai/> keeps
the four established routes `/original/`, `/investor/`, `/sales/`, and
`/live-talk/`. The production build adds decks that have passed the
publication gate. With Kujo, the pinned upstream dependencies, and authorized
Cloudflare Wrangler access installed, run:

```sh
npm run deploy:site
```

This builds every public deck with its production canonical route, stages only
the generated decks and collection assets in `.build/public-site/`, and deploys
through pinned Wrangler 4.151.3. `wrangler.jsonc` binds the custom domain. Source
files, repository history, briefs, private notes, and audit receipts remain
outside the published directory. Use `npm run build:site` to prepare the same
artifact without deploying.

The builder supplies canonical links, social text metadata, WebPage JSON-LD,
robots.txt, and a sitemap. The sitemap includes collection pages and accepted
overview and reading routes. The original decks retain their established
numbered-slide entries. Individual slides for additions and utility pages use
`noindex,follow`.
Set `--site-url` to the full deployment base, including a subdirectory when
needed; the default example.com URL is for local development only.

The reference host enforces the policy in `deployment/_headers`, supports real
404 responses, and redirects directory routes to their trailing-slash form.
Verify each deployment with:

```sh
npm run verify:site -- https://presentations.kujolang.ai/
```

For the 106-deck release, record the currently deployed Worker version before
publishing. After the authorized deployment, verify the four established routes,
then confirm that the public registry contains 106 entries and that all eleven
collection links open from the gallery. Spot-check a new overview, numbered
slide, reading page and print page through the custom domain. Confirm that the
new numbered slide carries `noindex,follow`.

If the acceptance checks fail, restore the recorded Worker version through
Cloudflare’s dashboard or Wrangler, then rerun the established-route smoke
check. [Cloudflare rollback procedure](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)

See the [2026-10-01 audit](../seo-audit/2026-10-01/executive-summary.md) for crawl
evidence and measurement limits. Search indexing and AI citations require
subsequent observations; deployment does not guarantee either.
