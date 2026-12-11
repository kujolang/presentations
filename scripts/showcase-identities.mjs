import { escape as h } from './showcase-art.mjs';

import { hasDiagram } from './showcase-exhibits.mjs';

const layouts = new Set([
  'banner', 'blueprint', 'catalog', 'counters', 'docket', 'field', 'folder', 'folio',
  'handoff', 'lane', 'ledger', 'letter', 'lineup', 'path', 'poster', 'shelf',
  'signal', 'specimen', 'split', 'terminal', 'ticket', 'typecase',
  'photo-deep', 'photo-edge', 'photo-tall', 'photo-top',
]);
const fonts = new Set(['grotesk', 'humanist', 'mono', 'serif']);
const written = (value, limit) => typeof value === 'string' && Boolean(value.trim()) && value.length <= limit;

export function hasIdentityPhoto(identity) {
  return identity.layout.startsWith('photo-');
}

export function validateIdentity(identity, deck) {
  const slide = deck?.slides[identity?.slide - 1];
  if (!slide || !Number.isInteger(identity.slide) || slide.visual || deck.direction?.photoScenes ||
      (identity.diagram !== undefined && !hasDiagram(identity.diagram)) || !layouts.has(identity.layout) || !fonts.has(identity.font) || !written(identity.label, 60) ||
      !written(identity.title, 86) || !written(identity.subject, 75) || !written(identity.takeaway, 170) ||
      !Array.isArray(identity.exhibit) || identity.exhibit.length !== 3 ||
      !identity.exhibit.every(item => written(item?.label, 27) && written(item?.text, 90)) ||
      new Set(identity.exhibit.map(item => item.label)).size !== identity.exhibit.length) {
    throw new Error('Invalid showcase presentation identity: ' + (deck?.id ?? 'unknown deck'));
  }
}

export function identityTitle(deck, index) {
  return deck.identity?.slide === index + 1 ? deck.identity.title : deck.slides[index].title;
}

export function exhibit(identity) {
  return `<dl class="identity-exhibit" aria-label="${h(identity.subject)}">${identity.exhibit.map(item =>
    `<div data-identity-mark><dt>${h(item.label)}</dt><dd>${h(item.text)}</dd></div>`).join('')}</dl>`;
}
