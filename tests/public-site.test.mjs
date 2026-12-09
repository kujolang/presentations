import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync, mkdirSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

test('public showcase preserves four complete original decks and indexes eligible additions', () => {
  const root = join(process.env.PRESENTATION_SITE_BUILD_ROOT || '.build', 'public-site');
  const landing = readFileSync(`${root}/index.html`, 'utf8');
  const sitemap = readFileSync(`${root}/sitemap.xml`, 'utf8');
  const registry = JSON.parse(readFileSync(`${root}/presentation-registry.json`, 'utf8'));
  const additions = registry.decks.filter(deck => deck.publication === 'eligible');
  for (const deck of ['original', 'investor', 'sales', 'live-talk']) {
    assert(landing.includes(`href="/${deck}/"`));
    assert(existsSync(`${root}/${deck}/index.html`));
    assert(existsSync(`${root}/${deck}/1/index.html`));
    assert(existsSync(`${root}/${deck}/reading/index.html`));
    assert(existsSync(`${root}/assets/previews/${deck}.webp`));
    assert(existsSync(`${root}/assets/social/${deck}.png`));
    assert(sitemap.includes(`<loc>https://presentations.kujolang.ai/${deck}/</loc>`));
    const deckLanding = readFileSync(`${root}/${deck}/index.html`, 'utf8');
    assert(!deckLanding.includes('https://example.com/'));
    assert(deckLanding.includes(`property="og:image" content="https://presentations.kujolang.ai/assets/social/${deck}.png"`));
    assert(deckLanding.includes('name="twitter:card" content="summary_large_image"'));
  }
  assert(!landing.includes('/editorial/'));
  assert(!landing.includes('Night Shift'));
  assert(!landing.includes('View demo'));
  assert(landing.indexOf('href="/original/"') < landing.indexOf('href="/investor/"'));
  if (!additions.length) assert(landing.includes('class="page-title"'));
  assert(landing.includes('One design layer.'));
  assert(!landing.includes('One presentation layer.'));
  assert(landing.includes('Infinite ways to tell the story.'));
  assert(landing.includes('Vela Investor Briefing'));
  assert(!landing.includes('Signal Foundry'));
  assert(landing.includes('property="og:image" content="https://presentations.kujolang.ai/assets/social/kujo-presentations.png"'));
  assert(readFileSync(`${root}/assets/site.css`, 'utf8').includes('font-size:3.5rem'));
  const collectionCount = new Set(additions.map(deck => deck.collection)).size;
  assert.equal((sitemap.match(/<loc>/g) || []).length, 45 + 2 * additions.length + collectionCount);
  assert(!registry.decks.some(deck => deck.publication === 'preview'));
  for (const deck of additions) {
    assert(sitemap.includes('<loc>https://presentations.kujolang.ai' + deck.route + '</loc>'));
    assert(sitemap.includes('<loc>https://presentations.kujolang.ai' + deck.reading + '</loc>'));
    assert(!sitemap.includes(deck.route + '1/'));
    assert(readFileSync(root + deck.route + '1/index.html', 'utf8').includes('noindex,follow'));
  }
  assert(readFileSync(`${root}/404.html`, 'utf8').includes('noindex,follow'));
});

test('failed showcase staging preserves the existing publication and releases its lock', () => {
  const workspace=mkdtempSync(join(tmpdir(),'presentations-showcase-'));
  const target=join(workspace,'.build','public-site');
  mkdirSync(target,{recursive:true});
  writeFileSync(join(target,'index.html'),'last good showcase');
  try {
    // Bypass deck generation so this fixture reaches the missing-site-input error.
    const result=spawnSync(process.execPath,[resolve('scripts/build-site.mjs')],{
      cwd:workspace,env:{...process.env,PRESENTATION_SITE_BUILD_ROOT:'',KUJO_BIN:'/usr/bin/true'},encoding:'utf8',timeout:15000,
    });
    assert.notEqual(result.status,0);
    assert.match(result.stderr,/deployment[/\\]index\.html/);
    assert.equal(readFileSync(join(target,'index.html'),'utf8'),'last good showcase');
    assert.deepEqual(readdirSync(join(workspace,'.build')),['public-site']);
  } finally {
    rmSync(workspace,{recursive:true,force:true});
  }
});
