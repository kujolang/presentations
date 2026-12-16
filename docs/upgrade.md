# Upgrade to Presentations 0.4.0

This release includes 102 showcase decks (1,354 slides), the four existing
public demos and the same three starter types. The showcase has its own
[authoring format](showcase-authoring.md). Your existing `deck.json` projects
keep their IDs, assets and routes. No content conversion is required for the
included 0.3.1 examples. Keep your current published output until you have
checked your own themes and extensions.

## Try the release alongside your current installation

Back up your project, including untracked assets, custom layouts, local changes
and private notes. Download the [0.4.0 source](https://github.com/kujolang/presentations/releases/tag/v0.4.0)
into a new directory or use the commands below. Use the full GitHub source for
the gallery. The smaller Kennel package contains the authoring tools and
starters. The artwork exceeds Kennel’s compressed package limit.

```sh
git clone --branch v0.4.0 --depth 1 https://github.com/kujolang/presentations.git presentations-0.4.0
cd presentations-0.4.0
npm ci
npm run deck -- setup
npm run build:site
node scripts/serve-showcase.mjs .build/public-site 8089
```

Visit http://127.0.0.1:8089/ and press Ctrl+C to stop. The downloadable site ZIP
also works when served at the root of a local HTTP server. Its canonical links
point to presentations.kujolang.ai. Review [deployment](deployment.md) before hosting.

Copy your own deck folder into a new, unused path such as `decks/my-pitch`.
Merge any changes to shared files separately. Never place private notes in
`assets/`. Replace the sample path below with your copy.

```sh
npm run deck -- check --deck decks/my-pitch
npm run deck -- build --deck decks/my-pitch
npm run deck -- preview --deck decks/my-pitch
```

Compare the overview, direct slide URLs, fonts, custom styles, reading and print
pages with your previous build. Check keyboard navigation and any custom HTML.
Test on the intended host before replacing production files. Builds reject
symlinks, hidden assets and unsafe output paths. Use ordinary files and
directories. Use absolute HTTP(S) site and social URLs without credentials,
queries or fragments.

## Update a clean 0.3.1 checkout in place

Use this path only if your work is backed up and `git status --short` is empty.
Stop running builds first. Record your current commit so you can return to it.

```sh
git rev-parse HEAD
git fetch origin tag v0.4.0
git switch --detach v0.4.0
npm ci
npm run upgrade:sitekit
npm run deck -- doctor
```

The upgrade command fetches the pinned SiteKit 1.3.0 distribution, saves the
previous managed checkout at `.deps/site-kit.pre-0.4.0` and installs the new
one at `.deps/site-kit`. It also works on a fresh install. It leaves sibling
repositories alone. A modified or unfamiliar checkout, or a conflicting
backup, stops the migration. Use a separate install in that case. The SSG pin
is unchanged. Normal setup never migrates an old checkout silently.

To compare a deck against your saved SiteKit, build in a separate copy with
`kujo run build.kujo -- --deck decks/my-pitch --sitekit .deps/site-kit.pre-0.4.0/dist`.
The full gallery expects the pinned distribution. SiteKit is vendored locally,
so other sites using an older copy can keep it.

## Roll back

For a side-by-side trial, return to the old directory and serve its saved
output. For an in-place upgrade, stop builds, check for local edits and switch
back to your recorded commit. If the backup exists, move the new checkout to
an unused location outside the project and move the backup back to
`.deps/site-kit`. Run `npm ci` and rebuild your deck. Restore the saved output
on your host if needed. Keep the backups until you have verified the rollback.
