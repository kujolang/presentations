// The creative brief assigns a composition for each part of the deck.
const directions = {
  documentary: { opening: 'cinema', image: 'picture-first', sequence: 'gallery', text: 'essay', close: 'statement' },
  exhibition: { opening: 'picture-first', image: 'gallery', sequence: 'gallery', text: 'label', close: 'essay' },
  folio: { opening: 'folio', image: 'folio', sequence: 'folio', text: 'essay', close: 'label' },
  instrument: { opening: 'evidence', image: 'evidence', sequence: 'readout', text: 'brief', close: 'lead' },
  interface: { opening: 'workspace', image: 'workspace', sequence: 'workspace', text: 'brief', close: 'statement' },
  ledger: { opening: 'folio', image: 'folio', sequence: 'register', text: 'lead', close: 'essay' },
  plate: { opening: 'evidence', image: 'evidence', sequence: 'evidence', text: 'label', close: 'brief' },
  poster: { opening: 'poster', image: 'poster', sequence: 'poster', text: 'statement', close: 'statement' },
  route: { opening: 'atlas', image: 'atlas', sequence: 'atlas', text: 'essay', close: 'lead' },
  specimen: { opening: 'cabinet', image: 'cabinet', sequence: 'cabinet', text: 'label', close: 'label' },
  terminal: { opening: 'workspace', image: 'workspace', sequence: 'register', text: 'brief', close: 'brief' },
  theater: { opening: 'cinema', image: 'picture-first', sequence: 'backdrop', text: 'statement', close: 'statement' },
  worksheet: { opening: 'lead', image: 'evidence', sequence: 'workshop', text: 'lead', close: 'brief' },
};

const signatureDirections = {
  '003': 'interface',
  '008': 'terminal',
  '017': 'ledger',
  '021': 'plate',
  '047': 'specimen',
  '057': 'poster',
  '065': 'instrument',
  '072': 'exhibition',
  '089': 'instrument',
  '096': 'route',
  '100': 'documentary',
};

export function screenLayout(deck, slide, index, { sequence, asset, bleed }) {
  const direction = directions[deck.direction?.style ?? signatureDirections[deck.id]] ?? directions.folio;
  const photograph = asset?.extension === 'webp';
  if (sequence) {
    if (sequence.steps.every(step => step.art.extension === 'webp')) return 'picture-first';
    if (sequence.marker && slide.visual?.kind === 'map') return 'atlas';
    return direction.sequence;
  }
  if (bleed) return 'cinema';
  if (asset) {
    const layout = index === 0 ? direction.opening : direction.image;
    return layout === 'cinema' && !photograph ? 'backdrop' : layout;
  }
  if (slide.visual) {
    if (['bars', 'line', 'table', 'matrix'].includes(slide.visual.kind)) return 'register';
    if (['map', 'network', 'layers'].includes(slide.visual.kind)) return 'evidence';
    if (['scenario', 'motion'].includes(slide.visual.kind)) return 'workshop';
    if (slide.visual.kind === 'quote') return 'quotation';
    return 'workspace';
  }
  if (index === 0 || index === deck.slides.length - 1) return direction.close;
  return direction.text;
}
