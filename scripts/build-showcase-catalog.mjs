import { loadStudies } from './showcase-studies.mjs';
import Ajv from 'ajv';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { loadShowcase, registryEntry, legacyEntries, origin, eligibleForPublication } from './showcase-model.mjs';
import { assetRecord, cover, identityCover, readArt, readCoverArt } from './showcase-art.mjs';
import { hasIdentityPhoto } from './showcase-identities.mjs';
import { deckPage, gallery } from './showcase-render.mjs';
import { loadSequences, deckArtwork } from './showcase-sequences.mjs';

export function buildCatalog(target, { preview = false } = {}) {
  const { decks, catalog } = loadShowcase();
  const published = preview ? decks : decks.filter(eligibleForPublication);
  const legacy = legacyEntries(target, readdirSync);
  const prompts = JSON.parse(readFileSync('showcase/art/prompts.json'));
  loadSequences(decks, prompts);
  const illustrations = JSON.parse(readFileSync('showcase/illustrations.json'));
  const write = (path, body) => {
    const destination = target + path;
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, body);
  };
  const writeJSON = (path, record) => write(path, JSON.stringify(record, null, 2) + '\n');
  const entries = published.map(deck => {
    loadStudies(deck, prompts);
    deck.art = readArt(deck.id, prompts);
    deck.slideArt = new Map();
    if (deck.art) {
      deck.slideArt.set(0, { ...deck.art, suffix: 'art' });
      const diagram = deck.art.extension === 'webp' ? readArt(deck.id, {}, ['svg']) : undefined;
      if (diagram) {
        const visualSlide = deck.slides.findIndex((slide, index) => index > 0 && !slide.visual);
        if (visualSlide !== -1) deck.slideArt.set(visualSlide, { ...diagram, suffix: 'diagram' });
      }
    }
    const usedSuffixes = new Set([...deck.slideArt.values()].map(art => art.suffix));
    for (const [title, suffix] of Object.entries(illustrations[deck.id] || {})) {
      const index = deck.slides.findIndex(slide => slide.title === title);
      if (index < 0 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(suffix) || (usedSuffixes.has(suffix) && suffix !== 'art')) {
        throw new Error('Invalid illustration assignment for ' + deck.id + ': ' + title);
      }
      const detail = suffix === 'art' ? deck.art : readArt(deck.id + '-' + suffix, prompts);
      if (!detail) throw new Error('Missing assigned illustration for ' + deck.id + ': ' + title);
      usedSuffixes.add(suffix);
      deck.slideArt.set(index, { ...detail, suffix });
    }
    for (const number of Object.keys(deck.direction?.photoScenes || {})) {
      const index = Number(number) - 1;
      if (deck.slideArt.get(index)?.extension !== 'webp' || deck.sequences?.has(index)) {
        throw new Error('Photo scene requires standalone WebP artwork: ' + deck.id + ':' + number);
      }
    }
    if (deck.identity) {
      const scene = deck.identity.slide - 1;
      if (deck.sequences?.has(scene) || (hasIdentityPhoto(deck.identity) && deck.slideArt.get(scene)?.extension !== 'webp')) {
        throw new Error('Identity scene needs its own slide and any required WebP: ' + deck.id);
      }
    }
    return registryEntry(deck);
  });
  const all = [...legacy, ...entries];
  const indexed = [];
  const schema = JSON.parse(readFileSync('showcase/registry.schema.json', 'utf8'));
  const validate = new Ajv({ allErrors: true }).compile(schema);
  const registry = { version: 1, decks: all };
  if (!validate(registry)) throw new Error('Invalid presentation registry: ' + JSON.stringify(validate.errors));
  writeJSON('/presentation-registry.json', registry);
  writeJSON('/presentation-registry.schema.json', schema);
  if (preview) {
    const authored = new Map(decks.map(deck => [deck.id, deck]));
    writeJSON('/mission-manifest.json', { version: 1, decks: catalog.map(item => {
      const deck = authored.get(item.id);
      return {
        ...item, workPackage: 'Collection ' + item.collection,
        status: deck?.review.status === 'pending' ? 'implemented' : deck?.review.status || 'pending',
        slideCount: deck?.slides.length ?? 0, assetCount: deck ? registryEntry(deck).assets.length : 0,
        source: deck?.source, creativeDirection: deck?.direction, signatureSequences: deck?.sequences?.size || 0,
        qualityScore: deck?.review.score ?? null,
        evidence: deck?.review.evidence || null, publication: 'preview',
      };
    }) });
  }
  if (!published.length && !preview) return { count: legacy.length, indexed };

  const dir = target + '/assets/catalog';
  mkdirSync(dir, { recursive: true });
  for (const [source, name] of [
    ['showcase/catalog.css', 'catalog.css'], ['showcase/deck-layouts.css', 'deck-layouts.css'], ['showcase/deck-identities.css', 'deck-identities.css'],
    ['showcase/player.js', 'player.js'], ['showcase/gallery.js', 'gallery.js'],
    ['vendor/motion/motion-mini.js','motion-mini.js'], ['vendor/motion/LICENSE.md','MOTION-LICENSE.md'],
    ['vendor/tabler-service/icons.svg','service-icons.svg'], ['vendor/tabler-service/LICENSE','SERVICE-ICONS-LICENSE.txt'],
    ['.deps/site-kit/dist/icons/tabler.svg','tabler.svg'], ['.deps/site-kit/dist/icons/LICENSE.txt','TABLER-LICENSE.txt'],
  ]) copyFileSync(source, dir + '/' + name);

  write('/index.html', gallery(all, preview));
  for (const collection of new Set(entries.map(entry => entry.collection))) {
    const route = '/collections/' + collection + '/';
    write(route + 'index.html', gallery(all, preview, collection));
    indexed.push(origin + route);
  }

  const assets = [];
  for (const [index, deck] of published.entries()) {
    const entry = entries[index];
    const customPhoto = deck.identity && hasIdentityPhoto(deck.identity) ? deck.slideArt.get(deck.identity.slide - 1) : undefined;
    const coverArtwork = deck.identity ? customPhoto : readCoverArt(deck, prompts);
    if (!deck.identity && deck.direction && !coverArtwork?.alt) throw new Error('Missing described cover artwork for ' + deck.id);
    const illustration = deck.identity ? identityCover(deck, coverArtwork) : cover(deck, coverArtwork);
    write(entry.cover, illustration);
    assets.push(assetRecord('cover-' + deck.id, entry.cover, illustration, {
      deckId: deck.id, slides: [], width: 800, height: 450, alt: entry.coverAlt,
      source: coverArtwork?.source || (deck.identity ? 'showcase/identities.json' : 'scripts/showcase-art.mjs'), tool: 'Authored SVG composition',
      prompt: coverArtwork?.prompt, reference: coverArtwork?.reference, licensing: 'Original artwork',
      review: deck.review.visual || 'pending',
    }));
    for (const {art, slides} of deckArtwork(deck)) {
      const path = '/assets/catalog/' + deck.slug + '-' + art.suffix + '.' + art.extension;
      write(path, art.body);
      assets.push(assetRecord(art.suffix + '-' + deck.id, path, art.body, {
        deckId: deck.id, slides: [...slides].sort((a,b) => a - b), width: art.width, height: art.height, source: art.source,
        tool: art.prompt ? 'OpenAI built-in ImageGen' : 'Authored SVG',
        prompt: art.prompt, reference: art.reference, alt: art.alt || deck.motif, licensing: 'Original artwork',
        review: deck.review.visual || 'pending',
      }));
    }
    const related = entries.filter(candidate => candidate.collection === entry.collection && candidate.id !== entry.id).slice(0, 3);
    write(entry.route + 'index.html', deckPage(deck, entry, 'overview', { preview, related }));
    write(entry.reading + 'index.html', deckPage(deck, entry, 'reading', { preview }));
    write(entry.print + 'index.html', deckPage(deck, entry, 'print', { preview }));
    for (let index = 0; index < deck.slides.length; index++) {
      write(entry.route + (index + 1) + '/index.html', deckPage(deck, entry, 'slide', { preview, index }));
    }
    indexed.push(origin + entry.route, origin + entry.reading);
  }
  writeJSON('/asset-registry.json', { version: 1, assets });
  return { count: all.length, indexed: preview ? [] : indexed };
}
