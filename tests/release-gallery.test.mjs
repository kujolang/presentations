import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

test('the release gallery contains all 102 showcases and preserves legacy routes', () => {
  const site = join(process.env.PRESENTATION_SITE_BUILD_ROOT || '.build', 'public-site');
  const { decks } = JSON.parse(readFileSync(join(site, 'presentation-registry.json')));
  const established = decks.filter(d => d.publication === 'established');
  assert.deepEqual(established.map(d => d.route).sort(), ['/investor/', '/live-talk/', '/original/', '/sales/']);
  const gallery = decks.filter(d => d.publication === 'eligible');
  assert.equal(gallery.length, 102);
  assert.equal(new Set(decks.map(d => d.route)).size, 106);
  assert.equal(gallery.reduce((total, d) => total + d.slideCount, 0), 1354);
  assert.deepEqual(gallery.filter(d => ['101','102'].includes(d.id)).map(d => d.route).sort(),
    ['/brassline-plumbing/', '/northline-hvac/']);
  for (const deck of decks) {
    for (const route of [deck.route, deck.reading, deck.print,
      ...Array.from({length: deck.slideCount}, (_, i) => deck.route + (i + 1) + '/')]) {
      assert(statSync(join(site, route, 'index.html')).size > 0, route);
    }
  }
  for (const deck of established) {
    const manifest = JSON.parse(readFileSync(join(site, deck.route, 'assets/sitekit/sitekit-manifest.json')));
    assert.equal(manifest.version, '1.3.0');
  }
});

test('the gallery and every collection link to the published source ZIP and release notes', () => {
  const site = join(process.env.PRESENTATION_SITE_BUILD_ROOT || '.build', 'public-site');
  const { decks } = JSON.parse(readFileSync(join(site, 'presentation-registry.json')));
  const collections = new Set(decks.filter(d => d.publication === 'eligible').map(d => d.collection));
  const base = 'https://github.com/kujolang/presentations/releases';
  for (const route of ['', ...Array.from(collections, id => 'collections/' + id)]) {
    const html = readFileSync(join(site, route, 'index.html'), 'utf8');
    assert(html.includes(`href="${base}/tag/v0.4.0"`), route);
    assert(html.includes(`href="${base}/download/v0.4.0/Presentations-0.4.0-source.zip"`), route);
  }
});
