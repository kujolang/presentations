import { constants, cpSync, lstatSync, mkdirSync, mkdtempSync, renameSync, rmdirSync, rmSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { transformSync } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { isAbsolute, join } from 'node:path';
import { buildCatalog } from './build-showcase-catalog.mjs';

const preview = process.argv.includes('--mission-preview');

const origin = 'https://presentations.kujolang.ai';
const decks = [
  { source: 'examples/reference', id: 'reference', route: 'original', previewSource: 'deployment/previews/original.webp' },
  { source: 'decks/kujo-demo-investor', id: 'kujo-demo-investor', route: 'investor', previewSource: 'deployment/previews/investor.webp' },
  { source: 'decks/kujo-demo-sales', id: 'kujo-demo-sales', route: 'sales', previewSource: 'deployment/previews/sales.webp' },
  { source: 'decks/kujo-demo-talk', id: 'kujo-demo-talk', route: 'live-talk', previewSource: 'deployment/previews/live-talk.webp' },
];

function directory(path) {
  const stats = lstatSync(path, { throwIfNoEntry: false });
  if (stats && !stats.isDirectory()) throw new Error('Build path must be a real directory: ' + path);
  return Boolean(stats);
}

function copySiteInput(source, destination, options = {}) {
  cpSync(source, destination, {
    mode: constants.COPYFILE_FICLONE,
    ...options,
    filter(path) {
      const stats = lstatSync(path);
      if (!stats.isFile() && !stats.isDirectory()) throw new Error('Showcase input must be a regular file or directory: ' + path);
      return true;
    },
  });
}

function buildShowcase(target) {
  for (const deck of decks) {
    const result = spawnSync(
      process.env.KUJO_BIN || 'kujo',
      ['run', 'build.kujo', '--', '--deck', deck.source, '--site-url', `${origin}/${deck.route}/`, '--social-image', `${origin}/assets/social/${deck.route}.png`],
      { stdio: 'inherit', timeout: 20 * 60_000 },
    );
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error("Deck build failed: " + deck.id);
  }

  mkdirSync(`${target}/assets/previews`, { recursive: true });
  mkdirSync(`${target}/assets/fonts`, { recursive: true });
  mkdirSync(`${target}/assets/social`, { recursive: true });

  copySiteInput('deployment/index.html', `${target}/index.html`);
  copySiteInput('deployment/404.html', `${target}/404.html`);
  copySiteInput('deployment/site.css', `${target}/assets/site.css`);
  copySiteInput('deployment/_headers', `${target}/_headers`);
  copySiteInput('videos/kujo-presentations-promo/assets/generated/kujo-logomark.svg', `${target}/assets/kujo-logomark.svg`);
  copySiteInput('.deps/site-kit/dist/fonts/DepartureMono-Regular.woff2', `${target}/assets/fonts/DepartureMono-Regular.woff2`);
  copySiteInput('videos/kujo-presentations-promo/assets/fonts/captured-inter-latin-400.woff2', `${target}/assets/fonts/inter-latin-400.woff2`);
  copySiteInput('videos/kujo-presentations-promo/assets/fonts/captured-inter-latin-700.woff2', `${target}/assets/fonts/inter-latin-700.woff2`);
  copySiteInput('deployment/social', `${target}/assets/social`, { recursive: true });

  for (const deck of decks) {
    copySiteInput(`output/${deck.id}`, `${target}/${deck.route}`, { recursive: true });
    copySiteInput(
      deck.previewSource || `videos/kujo-presentations-promo/assets/variants/${deck.preview}/slide-01.png`,
      `${target}/assets/previews/${deck.route}.webp`,
    );
  }

  const catalog = buildCatalog(target, { preview });

  for (const path of readdirSync(target, { recursive: true }).filter(path => path.endsWith('.css'))) {
    const file = `${target}/${path}`;
    writeFileSync(file, transformSync(readFileSync(file, 'utf8'), { loader: 'css', minify: true, legalComments: 'inline' }).code);
  }

  const redirects = ['/index.html / 301'];
  const urls = [origin + '/', ...catalog.indexed];
  for (const deck of decks) {
    const deckBase = '/' + deck.route;
    const slides = readdirSync('output/' + deck.id, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && /^[1-9]\d*$/.test(entry.name))
      .map(entry => entry.name)
      .sort((left, right) => Number(left) - Number(right));
    if (slides.length === 0) throw new Error('Deck has no published slides: ' + deck.id);
    for (const route of ['', 'reading', 'print', 'presenter', ...slides]) {
      const base = deckBase + (route ? '/' + route : '');
      redirects.push(base + ' ' + base + '/ 301', base + '/index.html ' + base + '/ 301');
    }
    urls.push(origin + deckBase + '/');
    for (const slide of slides) urls.push(origin + deckBase + '/' + slide + '/');
    urls.push(origin + deckBase + '/reading/');
  }
  writeFileSync(target + '/_redirects', redirects.join('\n') + '\n');

  writeFileSync(
    `${target}/sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,
  );
  writeFileSync(`${target}/robots.txt`, preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
  if (preview) {
    const headers = readFileSync(target + '/_headers', 'utf8');
    writeFileSync(target + '/_headers', headers.replace('/*\n', '/*\n  X-Robots-Tag: noindex, nofollow\n'));
  }
  return { decks: catalog.count, urls: preview ? 0 : urls.length };
}

const configuredRoot = process.env.PRESENTATION_SITE_BUILD_ROOT;
if (configuredRoot && !isAbsolute(configuredRoot)) {
  throw new Error('PRESENTATION_SITE_BUILD_ROOT must be an absolute directory');
}
const root = configuredRoot || '.build';
const target = join(root, preview ? 'mission-preview' : 'public-site');
const backup = target + '.previous';
const lock = '.build/.public-site.lock';
if (!directory('.build')) mkdirSync('.build');
if (root !== '.build' && !directory(root)) mkdirSync(root);
try {
  mkdirSync(lock);
} catch (error) {
  if (error.code === 'EEXIST') throw new Error('Public showcase build is locked: ' + lock, { cause: error });
  throw error;
}

let stage;
try {
  if (directory(backup)) {
    if (directory(target)) throw new Error('Both the showcase and its backup exist; review ' + backup);
    renameSync(backup, target);
  }
  const hasPrevious = directory(target);
  stage = mkdtempSync(join(root, 'showcase-'));
  const count = buildShowcase(stage);
  if (hasPrevious) renameSync(target, backup);
  try {
    renameSync(stage, target);
    stage = undefined;
  } catch (error) {
    if (hasPrevious) renameSync(backup, target);
    throw error;
  }
  if (hasPrevious) rmSync(backup, { recursive: true });
  console.log('Public showcase built: ' + target + ' (' + count.decks + ' decks, ' + count.urls + ' indexed routes)');
} finally {
  if (stage) rmSync(stage, { recursive: true, force: true });
  rmdirSync(lock);
}
