import { readFileSync, readdirSync } from 'node:fs';
import { deckArtwork } from './showcase-sequences.mjs';
import { validateIdentity } from './showcase-identities.mjs';

export const origin = 'https://presentations.kujolang.ai';
const data = path => JSON.parse(readFileSync('showcase/' + path, 'utf8'));
const text = path => readFileSync('showcase/' + path, 'utf8');

const legacy = [
  ['original', 'A New Perspective on Media', 'Original demo', 'A nine-slide exploration of the changing media landscape.'],
  ['investor', 'Vela Investor Briefing', 'Investor pitch', 'A premium membership and payments investor narrative.'],
  ['sales', 'Springline Consumer Company Overview', 'Company overview', 'A portfolio-led consumer brand story for everyday occasions.'],
  ['live-talk', 'Morrow Worklab — AI at Work', 'Research report', 'A survey-driven story about AI adoption, workflows, and agents.'],
];

const hex = /^#[0-9a-f]{6}$/i;
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const artDirections = new Set(['interface', 'plate', 'terminal', 'poster', 'instrument',
  'folio', 'route', 'ledger', 'worksheet', 'theater', 'documentary', 'specimen', 'exhibition']);
const photoCompositions = new Set(['left', 'right', 'bottom', 'band']);
const photoIcons = new Set(['air-conditioning', 'building-store', 'calendar-check', 'clipboard-check', 'droplet', 'gauge', 'phone', 'tools']);
function validPhotoScenes(scenes, count) {
  return scenes && typeof scenes === 'object' && !Array.isArray(scenes) &&
    Object.entries(scenes).every(([slide, scene]) => /^[1-9]\d*$/.test(slide) && Number(slide) <= count &&
      scene && photoCompositions.has(scene.composition) && (scene.icon === undefined || photoIcons.has(scene.icon)));
}
const coverDirections = new Set(['split', 'reverse', 'stack', 'top']);
const directionFields = ['objective', 'voice', 'identity', 'imagery', 'icons', 'charts',
  'motion', 'signature', 'accessibility'];
const visualKinds = new Set(['flow', 'timeline', 'compare', 'bars', 'quote', 'feature', 'map', 'scenario',
  'matrix', 'network', 'line', 'gallery', 'stack', 'steps', 'layers', 'table', 'journey', 'sequence', 'motion']);

function luminance(color) {
  const [r, g, b] = color.slice(1).match(/../g).map(pair => {
    const value = parseInt(pair, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function parseContent(file, decks, briefs) {
  let deck, slide;
  for (const [index, raw] of text('content/' + file).split(/\r?\n/).entries()) {
    const fail = message => { throw new Error(`${file}:${index + 1} ${message}`); };
    const line = raw.trim();
    if (!line || line.startsWith('//')) continue;
    if (line.startsWith('@')) {
      const [id, format, audience, style, colors, font, motif, ...extra] = line.slice(1).split('|').map(value => value.trim());
      if (!briefs.has(id) || decks.has(id) || extra.length || !format || !audience || !style || !colors || !motif) fail('Invalid or duplicate deck header');
      const palette = colors.split(/\s+/);
      if (palette.length !== 3 || !palette.every(color => hex.test(color)) || !['serif', 'sans', 'mono'].includes(font)) fail('Invalid theme');
      const [dark, light] = palette.slice(0, 2).map(luminance).sort((a, b) => a - b);
      if ((light + .05) / (dark + .05) < 4.5) fail('Foreground and background must have at least 4.5:1 contrast');
      deck = { ...briefs.get(id), format, audience, style, palette, font, motif, slides: [], sources: [], source: 'showcase/content/' + file };
      decks.set(id, deck);
      slide = undefined;
    } else if (!deck) {
      fail('Expected a deck header');
    } else if (line.startsWith('! ')) {
      const url = new URL(line.slice(2));
      if (url.protocol !== 'https:' || url.username || url.password) fail('Source links must be public HTTPS URLs');
      deck.sources.push(url.href);
    } else if (line.startsWith('## ')) {
      slide = { title: line.slice(3), body: '' };
      deck.slides.push(slide);
    } else if (!slide) {
      fail('Expected a slide heading');
    } else if (line.startsWith('+ ')) {
      const [specification, ...labels] = line.slice(2).split('|').map(value => value.trim());
      const [kind, scaleText] = specification.split(/\s+/);
      const scale = scaleText === undefined ? undefined : Number(scaleText);
      if (scaleText !== undefined && (!['bars', 'line'].includes(kind) || !Number.isFinite(scale) || scale <= 0)) fail('Invalid chart scale');
      if (slide.visual || !visualKinds.has(kind) || labels.length === 0 || labels.some(label => !label)) fail('Invalid slide visual ' + kind);
      slide.visual = { kind, labels, scale };
      if (kind === 'bars' || kind === 'line') {
        slide.visual.values = labels.map(label => {
          const match = /^(.+):\s*(\d+(?:\.\d+)?)$/.exec(label);
          if (!match || !Number.isFinite(Number(match[2]))) fail('Expected label:number');
          if (scale !== undefined && Number(match[2]) > scale) fail('Chart value exceeds the common scale');
          return { label: match[1].trim(), value: Number(match[2]) };
        });
      }
    } else {
      if (slide.body) fail('Expected one body paragraph per slide');
      slide.body = line;
    }
  }
}

export function loadShowcase({ requireComplete = false } = {}) {
  const catalog = data('catalog.json');
  const statuses = data('review.json');
  const authorizations = data('publication-authorizations.json');
  const ids = new Set(), routes = new Set(legacy.map(([route]) => route));
  for (const brief of catalog) {
    if (!/^\d{3}$/.test(brief.id) || ids.has(brief.id) || !slug.test(brief.slug) || routes.has(brief.slug) ||
        !brief.title || !brief.industry || !brief.brief || Math.ceil(+brief.id / 10) !== brief.collection) {
      throw new Error('Invalid or duplicate catalog entry ' + brief.id);
    }
    ids.add(brief.id);
    routes.add(brief.slug);
  }
  if (catalog.length < 100 || Array.from({length: 100}, (_, index) => String(index + 1).padStart(3, '0')).some(id => !ids.has(id))) {
    throw new Error('Mission catalog is missing required presentations');
  }
  const entries = new Map();
  const briefs = new Map(catalog.map(entry => [entry.id, entry]));
  for (const file of readdirSync('showcase/content').filter(name => /^\d+\.txt$/.test(name)).sort()) parseContent(file, entries, briefs);
  for (const [id, direction] of Object.entries(data('creative-directions.json'))) {
    const deck = entries.get(id);
    const written = value => typeof value === 'string' && Boolean(value.trim());
    if (!deck || !direction || !artDirections.has(direction.style) || !coverDirections.has(direction.cover) ||
        (direction.coverArtwork !== undefined && direction.coverArtwork !== 'primary') ||
        (direction.photoScenes !== undefined && !validPhotoScenes(direction.photoScenes, deck.slides.length)) ||
        (direction.bleedSlides !== undefined && (!Array.isArray(direction.bleedSlides) ||
          !direction.bleedSlides.every(number => Number.isInteger(number) && number >= 1 && number <= deck.slides.length))) ||
        !Array.isArray(direction.arc) || direction.arc.length !== 3 || !direction.arc.every(written) ||
        !directionFields.every(field => written(direction[field]))) throw new Error('Invalid creative direction ' + id);
    deck.direction = direction;
  }
  for (const [id, identity] of Object.entries(data('identities.json'))) {
    const deck = entries.get(id);
    validateIdentity(identity, deck);
    deck.identity = identity;
  }
  for (const [id, review] of Object.entries(statuses)) {
    if (!entries.has(id) || !review.reviewer || !review.evidence || !['accepted','revise'].includes(review.status)) throw new Error('Invalid independent review ' + id);
    if (review.status === 'accepted' && (review.score < (entries.get(id).slides.length >= 21 ? 92 : 85) ||
        !Number.isFinite(review.score) || review.score > 100 || review.accessibility !== 'passed' ||
        review.visual !== 'passed' || review.content !== 'passed' || review.technical !== 'passed')) {
      throw new Error('Acceptance gates have not passed for ' + id);
    }
  }
  for (const [id, authorization] of Object.entries(authorizations)) {
    if (!entries.has(id) || statuses[id]?.status === 'revise' || authorization?.authorizedBy !== 'Site owner' ||
        typeof authorization.authorizedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(authorization.authorizedOn) ||
        typeof authorization.evidence !== 'string' || !authorization.evidence.trim()) {
      throw new Error('Invalid owner publication authorization ' + id);
    }
  }
  const decks = [...entries.values()].sort((a, b) => a.id.localeCompare(b.id));
  const titles = new Set();
  for (const deck of decks) {
    if (deck.slides.length < 8 || deck.slides.length > 30) throw new Error('Deck must contain 8–30 authored slides: ' + deck.id);
    titles.clear();
    for (const slide of deck.slides) {
      if (!slide.body || !slide.title || titles.has(slide.title) || /\b(?:lorem ipsum|insert title|TODO)\b/i.test(slide.body)) throw new Error('Invalid slide in ' + deck.id + ': ' + slide.title);
      titles.add(slide.title);
    }
    deck.review = statuses[deck.id] || { status: 'pending' };
    deck.publicationAuthorization = authorizations[deck.id];
    deck.featured = ['003','021','040','047','057','065','072','089','096','100'].includes(deck.id);
    deck.interactive = deck.slides.some(slide => slide.visual?.kind === 'scenario');
    deck.data = deck.slides.some(slide => ['bars', 'line', 'matrix', 'table'].includes(slide.visual?.kind));
    deck.length = deck.slides.length >= 21 ? 'Flagship' : deck.slides.length >= 15 ? 'Extended' : deck.slides.length >= 11 ? 'Standard' : 'Short';
  }
  if (requireComplete && decks.length !== catalog.length) throw new Error('Unauthored decks: ' + catalog.filter(item => !entries.has(item.id)).map(item => item.id).join(', '));
  return { decks, catalog, legacy };
}

export function eligibleForPublication(deck) {
  return deck.review.status === 'accepted' ||
    (deck.review.status === 'pending' && Boolean(deck.publicationAuthorization));
}

export function registryEntry(deck) {
  return {
    id: deck.id, slug: deck.slug, title: deck.title, shortTitle: deck.title.split(' — ')[0],
    description: deck.slides[0].body, industry: deck.industry, collection: deck.collection,
    format: deck.format, audience: deck.audience, visualStyle: deck.style, themeId: deck.id,
    tags: [deck.format, deck.length, deck.motif], length: deck.length,
    slideCount: deck.slides.length, durationMinutes: Math.ceil(deck.slides.length * 0.65),
    cover: '/assets/catalog/' + deck.slug + '.svg', coverAlt: 'Cover of ' + deck.title,
    route: '/' + deck.slug + '/', reading: '/' + deck.slug + '/reading/', print: '/' + deck.slug + '/print/',
    motionIntensity: deck.length === 'Flagship' ? 'High' : 'Moderate', interactive: deck.interactive,
    dataVisualization: deck.data, featured: deck.featured, fictional: deck.fictional === true || /fictional|illustrative|synthetic|simulated/i.test(deck.brief + " " + deck.slides.map(slide => slide.body).join(" ")),
    sources: deck.sources, assets: ['cover-' + deck.id, ...deckArtwork(deck).map(({art}) => art.suffix + '-' + deck.id)],
    review: deck.review, publication: eligibleForPublication(deck) ? 'eligible' : 'preview',
  };
}

export function legacyEntries(target, readDirectories) {
  return legacy.map(([slug, title, format, description]) => ({
    id: 'legacy-' + slug, slug, title, shortTitle: title, description,
    industry: 'Original collection', collection: 0, format, audience: 'Showcase visitors',
    visualStyle: 'Original identity', themeId: slug, tags: [], length: 'Short',
    slideCount: readDirectories(target + '/' + slug).filter(name => /^\d+$/.test(name)).length,
    durationMinutes: 6, cover: '/assets/previews/' + slug + '.webp',
    coverAlt: 'Cover of ' + title, route: '/' + slug + '/', reading: '/' + slug + '/reading/',
    print: '/' + slug + '/print/', motionIntensity: 'Moderate', interactive: false,
    dataVisualization: slug !== 'original', featured: false, fictional: slug !== 'original',
    sources: [], assets: [], review: {status: 'legacy'}, publication: 'established',
  }));
}
