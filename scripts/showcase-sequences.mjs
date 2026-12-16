import { readdirSync, readFileSync } from 'node:fs';
import { readArt } from './showcase-art.mjs';

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const transitions = new Set(['dissolve', 'wipe', 'push', 'cut']);
const written = value => typeof value === 'string' && value.trim().length > 0;

export function loadSequences(decks, prompts) {
  const byId = new Map(decks.map(deck => [deck.id, deck]));
  const directory = 'showcase/sequences';
  for (const file of readdirSync(directory, {withFileTypes: true})) {
    if (!/^\d{3}\.json$/.test(file.name)) continue;
    const path = directory + '/' + file.name;
    const deck = byId.get(file.name.slice(0, 3));
    if (!file.isFile() || !deck) throw new Error('Invalid sequence source ' + path);
    const sequences = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(sequences) || !sequences.length) throw new Error('Expected a nonempty sequence array: ' + path);
    deck.sequences = new Map();
    for (const sequence of sequences) {
      const {slide, label, steps, marker, transition = 'dissolve'} = sequence;
      const index = deck.slides.findIndex(item => item.title === slide);
      const fail = message => { throw new Error(`${path}, ${slide}: ${message}`); };
      if (index < 0 || deck.sequences.has(index)) fail('Invalid or duplicate slide');
      if (!written(label) || !transitions.has(transition) || !Array.isArray(steps) ||
          steps.length < 3 || steps.length > 6 || (marker !== undefined && !written(marker))) fail('Invalid sequence');
      const used = new Set();
      const assembled = steps.map(step => {
        const {title, text, art, point} = step;
        if (!written(title) || !written(text) || !slug.test(art) || used.has(art)) fail('Invalid or repeated step');
        used.add(art);
        if ((marker === undefined && point !== undefined) ||
            (marker !== undefined && (!Array.isArray(point) || point.length !== 2 ||
            !point.every((coordinate, axis) => Number.isFinite(coordinate) &&
              coordinate >= 0 && coordinate <= [640, 400][axis])))) fail('Invalid marker coordinates');
        const source = readArt(art === 'art' ? deck.id : deck.id + '-' + art, prompts);
        if (!source || !source.alt || (source.extension === 'svg' && (source.width !== 640 || source.height !== 400)) ||
            (point && source.extension !== 'svg')) fail('Expected described artwork matching the sequence frame for ' + art);
        return {title, text, point, art: {...source, suffix: art}};
      });
      deck.sequences.set(index, {label, transition, marker, steps: assembled, source: path});
      deck.interactive = true;
    }
  }
}

export function deckArtwork(deck) {
  const assets = new Map();
  function add(art, slide) {
    const known = assets.get(art.suffix);
    if (known && known.art.source !== art.source) throw new Error('Conflicting artwork suffix ' + art.suffix);
    if (!known) assets.set(art.suffix, {art, slides: new Set([slide + 1])});
    else known.slides.add(slide + 1);
  }
  for (const [slide, art] of deck.slideArt || []) add(art, slide);
  for (const [slide, art] of deck.studyArt || []) {
    add(art, slide);
    for (const frame of art.earlier) add(frame, slide);
  }
  for (const [slide, sequence] of deck.sequences || []) {
    for (const step of sequence.steps) add(step.art, slide);
  }
  return [...assets.values()];
}
