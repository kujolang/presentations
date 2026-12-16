import { createHash } from 'node:crypto';
import { readFileSync, lstatSync } from 'node:fs';

export const escape = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const sha = value => createHash('sha256').update(value).digest('hex');

function ink(fields) {
  const { seed, width: w, height: h, accent, foreground } = fields;
  const n = Number.parseInt(seed.slice(0, 7), 16);
  const r = step => Number.parseInt(seed.slice(step % 25, step % 25 + 5), 16) / 0xfffff;
  const series = (length, draw) => Array.from({ length }, (_, i) => draw(i)).join('');
  const path = (d, attributes = '') => `<path d="${d}" ${attributes}/>`;
  const line = (x,y,x2,y2, attributes = '') => path(`M${x} ${y}L${x2} ${y2}`, attributes);

  const designs = [
    () => series(19, i => {
      const x = Math.round(w * (0.09 + 0.8 * r(i)));
      const y = Math.round(h * (0.15 + 0.68 * r(i + 8)));
      const x2 = Math.round(w * (0.1 + 0.8 * r(i + 4)));
      return path(`M${x} ${y}H${x2}V${Math.round(h * r(i + 10))}`, 'opacity=".42"') +
        `<circle cx="${x}" cy="${y}" r="${i % 5 + 2}" fill="${i % 3 ? accent : foreground}"/>`;
    }),
    () => series(11, i => {
      const x = w * (.15 + .65 * r(i));
      const y = h * (.22 + .62 * r(i + 11));
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${16 + i * 8}" fill="${i === 2 ? accent : 'none'}" opacity="${i === 2 ? '.9' : '.55'}"/>`;
    }),
    () => series(12, i => {
      const y = 15 + i * h / 15;
      return path(`M0 ${y}Q${w * .29} ${y + (r(i) - .2) * h * .55} ${w * .5} ${y}T${w} ${y + h * .13}`, `opacity="${.24 + i * .045}" stroke-width="${i % 3 + 1}"`);
    }),
    () => series(9, i => {
      const x = 12 + i * w / 10;
      const height = Math.round(h * (.22 + r(i + 5) * .65));
      return `<rect x="${x}" y="${h - height - 12}" width="${w / 20}" height="${height}" fill="${i === 4 ? accent : foreground}" opacity="${i === 4 ? 1 : .25 + i * .035}"/>`;
    }),
    () => series(19, i => {
      const x = w * (.08 + .8 * r(i));
      const y = h * (.12 + .7 * r(i + 3));
      return `<rect x="${x}" y="${y}" width="${w * (.12 + .12 * r(i + 6))}" height="${h * (.04 + .14 * r(i + 7))}" fill="${i % 4 ? 'none' : accent}" opacity=".56" transform="rotate(${n % 4 * 15 - 18} ${x} ${y})"/>`;
    }),
    () => series(9, i => {
      const x = 18 + i * w / 11;
      return path(`M${x} ${h}L${w * (.2 + r(i) * .65)} ${h * .19}L${w - x} ${h}`, `fill="${i % 3 ? 'none' : accent}" fill-opacity=".24" opacity=".78"`);
    }),
    () => series(36, i => {
      const x = w * (.12 + .78 * r(i));
      const y = h * (.12 + .76 * r(i + 11));
      return line(x-5,y,x+5,y) + line(x,y-5,x,y+5) +
        (i % 6 === 0 ? `<circle cx="${x}" cy="${y}" r="15" opacity=".44"/>` : '');
    }),
    () => series(8, i => path(`M${w * .08} ${h * .5} C${w * .18} ${h * r(i)} ${w * .76} ${h * (1 - r(i + 7))} ${w * .94} ${h * .5 + i * 5}`, `stroke-width="${4 + 8 * r(i + 16)}" opacity="${.19 + r(i + 9) * .63}"`)),
    () => series(12, i => `<ellipse cx="${w * (.38 + i * .018)}" cy="${h * (.46 + i * .022)}" rx="${w * (.12 + i * .015)}" ry="${h * (.17 + i * .014)}" transform="rotate(${(r(i) - .5) * 100} ${w / 2} ${h / 2})" opacity=".57"/>`),
    () => series(13, i => path(`M${w * .06} ${h * (.18 + i * .055)} L${w * .4} ${h * (.12 + i * .055)} ${w * .59} ${h * (.33 + i * .041)} ${w * .92} ${h * (.17 + i * .06)}`, `stroke-dasharray="${6 + i * 3} ${3 + n % 7}" opacity=".72"`)),
  ];
  return `<g fill="none" stroke="${accent}" stroke-width="2">${designs[n % designs.length]()}</g>`;
}

function titleLines(title, width) {
  const lines = [''];
  for (const word of title.split(' ')) {
    const last = lines.length - 1;
    if (lines[last] && lines[last].length + word.length >= width) lines.push(word);
    else lines[last] += (lines[last] ? ' ' : '') + word;
  }
  return lines;
}

export const fontFamily = { serif: 'Georgia, serif', sans: 'Arial, sans-serif', mono: 'monospace' };

export function cover(deck, authoredArt) {
  const [background, foreground, accent] = deck.palette;
  const seed = sha(deck.motif);
  const layout = deck.direction ? ['split', 'reverse', 'top', 'stack'].indexOf(deck.direction.cover) : parseInt(seed.slice(-4), 16) % 4;
  const [title, subtitle] = deck.title.split(' — ');
  const stacked = layout > 1;
  const width = stacked ? 29 : 15;
  const lines = titleLines(title, width);
  const subs = subtitle ? titleLines(subtitle, stacked ? 55 : 29) : [];
  const x = layout === 1 ? 420 : 50;
  const size = stacked ? 60 : 51;
  const textHeight = 65 + (lines.length - 1) * size + (subs.length ? 30 + subs.length * 25 : 0);
  const y = layout === 2 ? 429 - textHeight : 57;
  const artX = stacked ? 0 : layout === 1 ? 0 : 425;
  const artY = layout === 2 ? 14 : layout === 3 ? Math.max(236, y + textHeight + 10) : 28;
  const artW = stacked ? 800 : 380;
  const artH = layout === 2 ? y - 24 : layout === 3 ? Math.min(205, 450 - artY) : 394;
  const maxLine = stacked ? 700 : layout === 1 ? 345 : 360;
  const metrics = (line, size) => {
    const weight = [...line].reduce((sum, letter) => sum + (
      deck.font === 'mono' ? .61 : /[ilI .,:!]/.test(letter) ? .3 : /[MW@]/.test(letter) ? .92 : /[A-Z]/.test(letter) ? .72 : .53
    ), 0);
    return `textLength="${Math.min(maxLine, Math.round(size * weight))}" lengthAdjust="spacingAndGlyphs"`;
  };
  const titleText = lines.map((line, i) => `<text x="${x}" y="${y + 60 + i * size}" font-size="${size}" ${metrics(line, size)} font-weight="${deck.font === 'serif' ? 400 : 700}">${escape(line)}</text>`).join('');
  const subtitleText = subs.map((line, i) => `<text x="${x}" y="${y + 79 + (lines.length - 1) * size + (i + 1) * 25}" font-size="20" ${metrics(line, 20)}>${escape(line)}</text>`).join('');
  const artwork = authoredArt || deck.art;
  const fit = authoredArt ? 'meet' : 'slice';
  const art = artwork ? `<image x="0" y="0" width="${artW}" height="${artH}" preserveAspectRatio="xMidYMid ${fit}" href="data:${artwork.type};base64,${artwork.body.toString('base64')}"/>`
    : ink({ seed, width: artW, height: artH, accent, foreground });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450" role="img">
  <title>${escape(deck.title)}</title>
  <rect width="800" height="450" fill="${background}"/>
  <g transform="translate(${artX} ${artY})">${art}</g>
  <g fill="${foreground}" font-family="${fontFamily[deck.font]}">${titleText}${subtitleText}</g>
</svg>`;
}

export function identityCover(deck, photograph) {
  const { layout, label, exhibit, font } = deck.identity;
  const inverted = ['banner', 'lineup', 'poster'].includes(layout);
  const [paper, ink, accent] = deck.palette;
  const base = inverted ? ink : paper;
  const text = inverted ? paper : ink;
  const fontKey = font === 'grotesk' || font === 'humanist' ? 'sans' : font;
  // Leave both 46px margins clear at 56px monospace (about 34px per glyph).
  const lines = titleLines(deck.title.split(' — ')[0], fontKey === 'mono' ? 20 : 23);
  const photo = photograph ? `<image width="800" height="450" preserveAspectRatio="xMidYMid slice"
    href="data:${photograph.type};base64,${photograph.body.toString('base64')}"/>
    <path fill="${base}" d="M0 218h800v232H0Z"/>` : '';
  const head = photograph ? 274 : 107;
  const coverTitle = lines.map((line, i) => `<tspan x="46" dy="${i ? 53 : 0}">${escape(line)}</tspan>`).join('');
  const tabs = !photograph ? exhibit.map(({label}, i) => `<g transform="translate(${46+i*238} 341)">
    <path d="M0 0h204" stroke="${accent}" stroke-width="${i===0 ? 8 : 2}"/>
    <text y="36" font-size="19" textLength="${Math.min(200,label.length*10)}" lengthAdjust="spacingAndGlyphs">${escape(label)}</text>
  </g>`).join('') : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="800" height="450" role="img">
    <title>${escape(deck.title)}</title>
    <rect width="800" height="450" fill="${base}"/>
    ${photo}
    <path d="M46 ${head - 14}h80" stroke="${accent}" stroke-width="8"/>
    <g fill="${text}" font-family="${fontFamily[fontKey]}">
      <text x="46" y="${head + 21}" font-size="18" letter-spacing="1.5">${escape(label.toUpperCase())}</text>
      <text x="46" y="${head + 87}" font-size="56" font-weight="${font === 'serif' ? 400 : 700}">${coverTitle}</text>
      ${tabs}
    </g>
  </svg>`;
}

export function readArt(id, prompts, extensions = ['webp','svg']) {
  for (const [extension, type] of [['webp','image/webp'], ['svg','image/svg+xml']]) {
    if (!extensions.includes(extension)) continue;
    const source = `showcase/art/${id}.${extension}`;
    const stats = lstatSync(source, {throwIfNoEntry: false});
    if (!stats) continue;
    if (!stats.isFile()) throw new Error('Artwork must be a regular file: ' + source);
    const body = readFileSync(source);
    if (extension === 'svg' && /<(?:script|foreignObject|image|use)\b|\bon\w+\s*=|url\(\s*[^(#]/i.test(body.toString())) {
      throw new Error('Artwork must be self-contained SVG: ' + source);
    }
    const details = prompts[id] || {};
    if (extension === 'webp' && !details.prompt) throw new Error('Raster artwork requires provenance: ' + source);
    const svg = extension === 'svg' ? body.toString() : '';
    const title = svg.match(/<title>([^<]+)<\/title>/)?.[1];
    const box = svg.match(/viewBox="[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)"/);
    const format = svg ? '' : body.toString('ascii', 12, 16);
    let width, height;
    if (box) [width, height] = box.slice(1).map(Number);
    if (format === 'VP8X') [width, height] = [body.readUIntLE(24, 3) + 1, body.readUIntLE(27, 3) + 1];
    if (format === 'VP8 ') [width, height] = [body.readUInt16LE(26) & 0x3fff, body.readUInt16LE(28) & 0x3fff];
    if (format === 'VP8L') {
      const packed = body.readUInt32LE(21);
      [width, height] = [(packed & 0x3fff) + 1, ((packed >>> 14) & 0x3fff) + 1];
    }
    if (!width || !height) throw new Error('Missing asset dimensions: ' + source);
    return {source, extension, type, body, width, height, alt: details.alt || title || '', prompt: details.prompt, reference: details.reference};
  }
}

export function readCoverArt(deck, prompts) {
  if (!deck.direction) return undefined;
  return deck.direction.coverArtwork === 'primary' ? readArt(deck.id, prompts) : readArt(deck.id + '-cover', prompts);
}

export function assetRecord(id, path, body, rest) {
  return { id, path, bytes: Buffer.byteLength(body), sha256: sha(body), ...rest };
}
