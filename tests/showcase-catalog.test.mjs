import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cover, readArt, readCoverArt, escape } from '../scripts/showcase-art.mjs';
import { loadShowcase, registryEntry } from '../scripts/showcase-model.mjs';
import { deckPage } from '../scripts/showcase-render.mjs';

test('the mission has 100 complete authored decks with unique routes and planned lengths', () => {
  const { decks } = loadShowcase({ requireComplete: true });
  const mission = decks.filter(deck => Number(deck.id) <= 100);
  assert.equal(mission.length, 100);
  const sizes = Object.groupBy(mission, deck => deck.length);
  assert.deepEqual(Object.fromEntries(Object.entries(sizes).map(([length, group]) => [length, group.length])), {
    Short: 20, Standard: 45, Extended: 25, Flagship: 10,
  });
  assert(mission.reduce((count, deck) => count + deck.slides.length, 0) >= 1200);
  assert(mission.filter(deck => deck.interactive).length >= 20);
  assert(mission.every(deck => deck.slides.every(slide => slide.title && slide.body)));
});

test('preview routes and utilities are excluded from indexing and static editions carry scenario choices', () => {
  const { decks } = loadShowcase();
  const deck = decks.find(deck => deck.id === '096');
  const entry = registryEntry(deck);
  const { slides } = deck;
  const scenario = slides.findIndex(slide => slide.visual?.kind === 'scenario');
  deck.slideArt = new Map();
  assert(deckPage(deck, entry, 'overview', { preview: true }).includes('noindex,follow'));
  assert(deckPage(deck, entry, 'slide', { index: scenario }).includes('type="radio"'));
  assert(deckPage(deck, entry, 'slide', { index: scenario }).includes('noindex,follow'));
  for (const mode of ['reading','print']) {
    const html = deckPage(deck, entry, mode);
    assert.equal((html.match(/class="slide-frame/g) || []).length, slides.length);
    assert(!html.includes('type="radio"'));
    for (const label of slides[scenario].visual.labels) assert(html.includes(label));
  }
  assert(!deckPage(deck, entry, 'reading').includes('noindex,follow'));
});

test('authored covers use bounded dimensions and preserve raster provenance', () => {
  const { decks } = loadShowcase();
  const prompts = JSON.parse(readFileSync('showcase/art/prompts.json', 'utf8'));
  const deck = decks.find(deck => deck.id === '047');
  const art = readArt(deck.id, prompts);
  assert(art.prompt && art.alt && art.width > 0 && art.height > 0);
  assert(cover({...deck,art}).includes('viewBox="0 0 800 450"'));
  assert(cover({...deck,art}).includes('data:image/webp;base64,'));
});

test('the flagship signatures have authored local stages and complete text and print transcripts', async () => {
  const {loadSequences} = await import('../scripts/showcase-sequences.mjs');
  const {decks} = loadShowcase({requireComplete:true});
  loadSequences(decks, JSON.parse(readFileSync('showcase/art/prompts.json', 'utf8')));
  const flagships = decks.filter(deck => deck.length === 'Flagship');
  assert.equal(flagships.length, 10);
  for (const deck of flagships) {
    assert(deck.sequences?.size >= 3, deck.title);
    deck.slideArt = new Map();
    const entry = registryEntry(deck);
    assert(entry.interactive);
    const print = deckPage(deck, entry, 'print');
    for (const [index, sequence] of deck.sequences) {
      const slide = deckPage(deck, entry, 'slide', {index});
      assert(slide.includes('data-sequence="'));
      assert.equal((slide.match(/data-sequence-frame/g) || []).length, sequence.steps.length);
      assert.equal((slide.match(/data-active/g) || []).length, 1);
      assert.equal((slide.match(/data-sequence-step=/g) || []).length, sequence.steps.length);
      assert(print.includes(escape(sequence.steps.at(-1).art.alt)));
      for (const step of sequence.steps) {
        assert(print.includes(escape(step.text)));
        assert(entry.assets.includes(step.art.suffix + '-' + deck.id));
      }
    }
  }
});

test('collection design briefs bind each art direction to a cover and three or more sequences', async () => {
  const {loadSequences} = await import('../scripts/showcase-sequences.mjs');
  const {decks} = loadShowcase({requireComplete:true});
  const prompts = JSON.parse(readFileSync('showcase/art/prompts.json', 'utf8'));
  loadSequences(decks, prompts);
  const revised = decks.filter(deck => Number(deck.id) <= 100 && deck.direction);
  assert(revised.length >= 26);
  for (const deck of revised) {
    const artwork = readCoverArt(deck, prompts);
    assert(artwork?.alt, deck.id + ' authored cover');
    assert(deck.sequences?.size >= 3, deck.id + ' narrative sequences');
    assert(cover(deck, artwork).includes('xMidYMid meet'), deck.id + ' cover geometry');
  }
});

test('signature scenes use the deck’s visual direction with multiple screen compositions', async () => {
  const {loadSequences} = await import('../scripts/showcase-sequences.mjs');
  const {decks} = loadShowcase({requireComplete:true});
  loadSequences(decks, JSON.parse(readFileSync('showcase/art/prompts.json', 'utf8')));
  const layouts = new Map();
  for (const deck of decks) {
    deck.slideArt = new Map();
    const entry = registryEntry(deck);
    for (const index of deck.sequences?.keys() ?? []) {
      const html = deckPage(deck, entry, 'slide', {index});
      const layout = html.match(/data-frame data-layout="([a-z-]+)"/)?.[1];
      assert(layout, deck.title);
      assert(html.includes('href="/assets/catalog/deck-layouts.css"'));
      layouts.set(layout, (layouts.get(layout) ?? 0) + 1);
    }
    assert(!deckPage(deck, entry, 'print').includes('deck-layouts.css'));
  }
  const total = [...layouts.values()].reduce((sum, count) => sum + count, 0);
  assert(layouts.size >= 9, 'Expected visibly different ways to stage a signature scene');
  assert(Math.max(...layouts.values()) < total / 4, 'One layout dominates the signature catalog');
});

test('trade proposals use distinct, credited full-width photos with Tabler service icons', () => {
  const { decks } = loadShowcase({ requireComplete: true });
  const illustrations = JSON.parse(readFileSync('showcase/illustrations.json'));
  const prompts = JSON.parse(readFileSync('showcase/art/prompts.json'));
  const symbols = readFileSync('vendor/tabler-service/icons.svg', 'utf8');
  for (const id of ['101', '102']) {
    const deck = decks.find(deck => deck.id === id);
    deck.slideArt = new Map(deck.slides.map((slide, index) => {
      const suffix = index === 0 ? 'art' : illustrations[id][slide.title];
      const art = readArt(index === 0 ? id : id + '-' + suffix, prompts);
      assert(art?.alt && art.prompt && art.width >= 1440, slide.title);
      return [index, { ...art, suffix }];
    }));
    assert.equal(new Set([...deck.slideArt.values()].map(art => art.suffix)).size, deck.slides.length);
    const entry = registryEntry(deck);
    for (const [index] of deck.slides.entries()) {
      const { composition, icon } = deck.direction.photoScenes[index + 1];
      const html = deckPage(deck, entry, 'slide', { index });
      assert(html.includes('data-photo="' + composition + '"'));
      assert(html.includes('data-effect="photo"'));
      assert(html.includes('service-icons.svg#' + icon));
      assert(symbols.includes('id="' + icon + '"'));
    }
  }
});

test('reworked decks have their own exhibit, visible scene and actionable closing', async () => {
  const { identityCover } = await import('../scripts/showcase-art.mjs');
  const { identityTitle, hasIdentityPhoto } = await import('../scripts/showcase-identities.mjs');
  const { editorialComposition } = await import('../scripts/showcase-editorial.mjs');
  const { loadSequences } = await import('../scripts/showcase-sequences.mjs');
  const { decks } = loadShowcase({ requireComplete: true });
  const prompts = JSON.parse(readFileSync('showcase/art/prompts.json'));
  const illustrations = JSON.parse(readFileSync('showcase/illustrations.json'));
  loadSequences(decks, prompts);
  const mission = decks.filter(deck => Number(deck.id) <= 100);
  const identities = mission.filter(deck => deck.identity);
  assert.equal(identities.length, 71);
  assert(mission.every(deck => Boolean(deck.identity) !== Boolean(deck.direction?.photoScenes)));
  assert.equal(new Set(identities.map(deck => deck.identity.title)).size, 71);
  assert(new Set(identities.map(deck => deck.identity.layout)).size > 20);
  assert(identities.filter(deck => hasIdentityPhoto(deck.identity)).length >= 24);
  for (const deck of identities) {
    const { identity } = deck;
    const index = identity.slide - 1;
    assert.equal(identity.title, deck.slides[index].title, deck.id);
    const suffix = illustrations[deck.id]?.[deck.slides[index].title];
    const source = suffix && suffix !== 'art' ? deck.id + '-' + suffix : deck.id;
    const art = hasIdentityPhoto(identity) ? readArt(source, prompts, ['webp']) : undefined;
    if (hasIdentityPhoto(identity)) assert(art?.alt, deck.id);
    assert(!deck.sequences?.has(index));
    deck.slideArt = art ? new Map([[index, { ...art, suffix: suffix || 'art' }]]) : new Map();
    const entry = registryEntry(deck);
    const screen = deckPage(deck, entry, 'slide', { index });
    assert(screen.includes('data-treatment="' + identity.layout + '"'));
    assert(screen.includes(escape(identityTitle(deck, index))));
    const editorial = editorialComposition(deck);
    if (editorial) {
      assert(screen.includes('data-editorial="' + editorial[0] + '"'));
      assert(screen.includes('<summary>Exhibit notes</summary>'));
      assert(screen.includes(escape(deck.slides[index].body)));
    }
    if (identity.diagram) {
      assert.match(screen, /class="identity-diagram"[\s\S]*?<figcaption>[^<]+<\/figcaption>/);
      assert.match(screen, /class="diagram-plot" tabindex="0"/);
      assert.match(screen, /class="diagram-label">[^<]+<\/text>/);
    }
    for (const item of identity.exhibit) assert(screen.includes(escape(item.text)));
    for (const mode of ['reading', 'print']) {
      const edition = deckPage(deck, entry, mode);
      assert(edition.includes(escape(identity.takeaway)));
      assert(edition.includes(escape(identity.title)));
    }
    assert(identityCover(deck, art).includes(escape(identity.label.toUpperCase())));
  }
});


test('explicit trade publication authorization preserves independent review status', async () => {
  const { eligibleForPublication } = await import('../scripts/showcase-model.mjs');
  const { decks } = loadShowcase();
  const trades = decks.filter(deck => deck.collection === 11);
  assert.deepEqual(trades.map(deck => deck.id), ['101', '102']);
  for (const deck of trades) {
    assert.equal(deck.review.status, 'pending');
    assert.equal(registryEntry(deck).publication, 'eligible');
    assert.equal(eligibleForPublication({ ...deck, publicationAuthorization: undefined }), false);
    assert.equal(eligibleForPublication({ ...deck, review: { status: 'revise' } }), false);
  }
});

test('each showcase deck has a study with registered artwork and accessible text in every edition', async () => {
  const { loadStudies, studyAt } = await import('../scripts/showcase-studies.mjs');
  const { loadSequences } = await import('../scripts/showcase-sequences.mjs');
  const { decks } = loadShowcase({ requireComplete: true });
  const prompts = JSON.parse(readFileSync('showcase/art/prompts.json'));
  loadSequences(decks, prompts);
  for (const deck of decks) {
    loadStudies(deck, prompts);
    deck.slideArt = new Map();
    const entry = registryEntry(deck);
    const indices = [...deck.slides.keys()].filter(index => studyAt(deck, index));
    assert(indices.length, deck.slug);
    const editions = ['reading', 'print'].map(mode => deckPage(deck, entry, mode));
    for (const index of indices) {
      const study = studyAt(deck, index);
      assert(!deck.sequences?.has(index), 'A study cannot replace a playable sequence');
      const screen = deckPage(deck, entry, 'slide', { index });
      for (const page of [screen, ...editions]) {
        assert(page.includes('<figcaption>' + escape(study.title) + '</figcaption>'), deck.slug);
        assert(page.includes(escape(deck.slides[index].body)), deck.slug);
      }
      if (study.artwork) {
        const art = deck.studyArt.get(index);
        assert(entry.assets.includes(art.suffix + '-' + deck.id));
        assert(screen.includes('/assets/catalog/' + deck.slug + '-' + art.suffix + '.' + art.extension));
      }
    }
  }
});

test('photo crops, sequence comparisons and plotted examples preserve their source data', async () => {
  const { loadStudies, studyFigure } = await import('../scripts/showcase-studies.mjs');
  const { decks } = loadShowcase({ requireComplete: true });
  const prompts = JSON.parse(readFileSync('showcase/art/prompts.json'));
  const figure = (id, number) => {
    const deck = decks.find(item => Number(item.id) === id);
    loadStudies(deck, prompts);
    const markup = studyFigure(deck, number - 1);
    assert.doesNotMatch(markup, /NaN|undefined|Infinity/);
    return markup;
  };
  assert.match(figure(44, 5), /data-panel="1" data-crop="floor"/);
  assert.match(figure(49, 2), /data-crop="proof"/);
  assert.match(figure(1, 9), /dispatch-1.svg.*dispatch-3.svg/s);
  assert.match(figure(13, 9), /cash-bridge.*height:60%.*height:40%.*bottom:25%;height:75%.*\$1,500/s);
  assert.match(figure(63, 12), /data-signed="true".*data-direction="loss".*−\$600k/s);
  assert.match(figure(14, 12), /flex:48.*flex:37.*flex:15/s);
  assert.equal(figure(91, 9).match(/<b>54 s<\/b>/g).length, 2);
  assert.equal(figure(97, 12).match(/data-filled="true"/g).length, 27);
});

test('monospace cover titles wrap within the artwork margins', async () => {
  const { identityCover } = await import('../scripts/showcase-art.mjs');
  const deck = loadShowcase().decks.find(d => d.slug === 'the-internet-archive-of-tomorrow');
  const lines = [...identityCover(deck).matchAll(/<tspan [^>]*>([^<]+)<\/tspan>/g)].map(m => m[1]);
  assert.equal(lines.join(' '), deck.title);
  assert(lines.every(line => line.length <= 20));
});
