import { studyFigure } from './showcase-studies.mjs';
import { editorialComposition, editorialOpening } from './showcase-editorial.mjs';
import { escape as h, fontFamily } from './showcase-art.mjs';
import { origin } from './showcase-model.mjs';
import { exhibit, hasIdentityPhoto, identityTitle } from './showcase-identities.mjs';
import { diagram } from './showcase-exhibits.mjs';
import { screenLayout } from './showcase-layouts.mjs';

const icon = id => `<svg aria-hidden="true" width="18" height="18"><use href="/assets/catalog/tabler.svg#${id}"/></svg>`;
const link = (path, text, cls = '') => `<a ${cls} href="${h(path)}">${h(text)}</a>`;
const disclosure = 'The scenarios in this example are fictional. Sample figures do not represent actual results.';
const indexPath = '/#collection';

function shell({ title, description, route, image, body, script, preview, utility, className, theme, deckLayouts = false, identity = false, css = '/assets/catalog/catalog.css' }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${h(title)} | Kujo Presentations</title><meta name="description" content="${h(description)}">
<link rel="canonical" href="${origin}${h(route)}">
${preview || utility ? '<meta name="robots" content="noindex,follow">' : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="Kujo Presentations">
<meta property="og:title" content="${h(title)}"><meta property="og:description" content="${h(description)}">
<meta property="og:url" content="${origin}${h(route)}">${image ? `<meta property="og:image" content="${origin}${h(image)}"><meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="/assets/kujo-logomark.svg" type="image/svg+xml"><link rel="stylesheet" href="${css}">${deckLayouts ? '<link rel="stylesheet" href="/assets/catalog/deck-layouts.css">' : ''}${identity ? '<link rel="stylesheet" href="/assets/catalog/deck-identities.css">' : ''}${script ? `<script type="module" src="/assets/catalog/${script}.js"></script>` : ''}
</head><body class="${className || ''}"${theme ? ` style="${h(theme)}"` : ''}><a class="skip" href="#main">Skip to content</a>
${body}
</body></html>`;
}

// Only advertise published assets. A development version may not have a release yet.
const releaseVersion = '0.4.0';
const releases = 'https://github.com/kujolang/presentations/releases';
function releaseLinks() {
  return `<nav class="release-links" aria-label="Official release">
    <a href="${releases}/tag/v${releaseVersion}">Release notes</a>
    <a class="action primary" href="${releases}/download/v${releaseVersion}/Presentations-${releaseVersion}-source.zip">Download v${releaseVersion} (ZIP)</a>
  </nav>`;
}

function masthead(preview, showRelease = false) {
  return `<header class="mast"><a href="/" class="brand"><img src="/assets/kujo-logomark.svg" alt="" width="28" height="28">Kujo Presentations</a>
${preview ? '<span class="edition">Review preview</span>' : showRelease ? releaseLinks() : ''}</header>`;
}

function footer() {
  return '<footer class="site-footer"><a href="/">Kujo Presentations</a><a href="/presentation-registry.json">Presentation registry</a></footer>';
}

function card(entry, { filter = false, eager = false } = {}) {
  return `<li class="card"${filter ? ` data-card="${h(JSON.stringify({
    search: [entry.title, entry.description, entry.industry, entry.format, entry.visualStyle, ...entry.tags].join(' ').toLowerCase(),
    industry: entry.industry, format: entry.format, style: entry.visualStyle, length: entry.length,
    motion: entry.motionIntensity, data: entry.dataVisualization, interactive: entry.interactive, featured: entry.featured,
  }))}"` : ''}><a href="${entry.route}">
    <img src="${entry.cover}" width="800" height="450" alt="" loading="${eager ? 'eager' : 'lazy'}" decoding="async">
    <div><p class="eyebrow">${h(entry.format)} <span>· ${entry.slideCount} slides</span></p>
    <h3>${h(entry.title)}</h3>${icon('arrow-up-right')}</div></a></li>`;
}

function select(label, name, values) {
  return `<label>${label}<select name="${name}"><option value="">All</option>${[...new Set(values)].sort().map(value => `<option>${h(value)}</option>`).join('')}</select></label>`;
}

export function gallery(entries, preview, collection) {
  const filtered = collection ? entries.filter(entry => entry.collection === collection) : entries;
  const groups = [...new Map(entries.map(entry => [entry.collection, entry.industry]))].filter(([id]) => id);
  const industry = filtered[0]?.industry;
  const featured = entries.filter(entry => entry.featured).slice(0, 8);
  const title = collection ? industry : 'A collection of presentations authored for the web';
  const count = entries.reduce((sum, entry) => sum + entry.slideCount, 0);
  const description = collection ? `Explore ${filtered.length} browser-native presentations in ${industry.toLowerCase()}.`
    : `Explore ${entries.length} browser-native presentations with ${count} slides to present, share, read or print.`;
  const intro = collection ? `<h1>${h(industry)}</h1><p class="lede">${h(description)}</p>` :
    `<div class="intro-copy"><p class="eyebrow">The presentation collection</p><h1>One design layer.<br><em>Infinite ways to tell the story.</em></h1>
    <p class="lede">Presentations built for the browser. Explore ${entries.length} decks and ${count.toLocaleString('en-US')} slides across ${groups.length} industries.</p>
    <div class="actions">${link('#collection', 'Explore the collection', 'class="action primary"')}${featured[0] ? link(featured[0].route, 'Open a featured deck', 'class="action"') : ''}</div></div>
    ${featured[0] ? `<figure class="spotlight"><a href="${featured[0].route}"><img src="${featured[0].cover}" alt="" width="800" height="450" fetchpriority="high"><span class="spotlight-caption">${h(featured[0].title)} ${icon('arrow-up-right')}</span></a></figure>` : ''}`;
  return shell({ title, description, route: collection ? `/collections/${collection}/` : '/', preview, className: 'catalog', script: 'gallery',
    image: '/assets/social/kujo-presentations.png',
    body: `${masthead(preview, true)}<main id="main" class="wrap">
    <section class="intro${collection ? ' collection-intro' : ''}">${intro}</section>
    ${!collection && featured.length ? `<section class="feature-section"><h2>Featured presentations</h2><ul class="card-grid featured">${featured.slice(0, 6).map(entry => card(entry)).join('')}</ul></section>` : ''}
    ${!collection && groups.length ? `<nav class="collections" aria-label="Browse by industry"><h2>Browse by industry</h2><ul>${groups.map(([id, name]) => `<li>${link(`/collections/${id}/`, name)}</li>`).join('')}</ul></nav>` : ''}
    <section id="collection" class="library"><div class="library-heading"><h2>${collection ? 'Presentations' : 'All presentations'}</h2><p data-count role="status">${filtered.length} presentations</p></div>
    <form class="filters" hidden><label class="search-label">Search presentations
    <span class="search-box">${icon('search')}<input type="search" name="q" placeholder="Search by title, topic or style"></span></label>
    <details class="filter-details"><summary>Filters</summary><div class="filter-grid">
    ${collection ? '' : select('Industry', 'industry', filtered.map(entry => entry.industry))}
    ${select('Format', 'format', filtered.map(entry => entry.format))}
    ${select('Visual style', 'style', filtered.map(entry => entry.visualStyle))}
    ${select('Length', 'length', filtered.map(entry => entry.length))}
    ${select('Motion', 'motion', filtered.map(entry => entry.motionIntensity))}
    <fieldset><legend>Features</legend><label><input type="checkbox" name="data">Data visualization</label>
    <label><input type="checkbox" name="interactive">Interactive</label><label><input type="checkbox" name="featured">Featured</label></fieldset>
    </div></details><button type="reset">Clear filters</button></form>
    <p class="empty" data-empty hidden>No presentations match your filters.</p>
    <ul class="card-grid" data-results>${filtered.map(entry => card(entry, { filter: true })).join('')}</ul></section>
    </main>${footer()}` });
}

function theme(deck) {
  const [bg, fg, accent] = deck.palette;
  return `--paper:${bg};--ink:${fg};--ink-accent:${accent};--display:${fontFamily[deck.font]}`;
}

const squareStage = `<div class="study-stage" aria-hidden="true"><span class="study-axis"></span>
  <span class="study-from"></span><span class="study-to"></span><span class="study-square"></span></div>`;

function graphic(visual, { staticMode = false, id = 'choices', timing = false } = {}) {
  if (!visual) return '';
  const { kind, labels, values, scale } = visual;
  const itemList = (tag = 'ol') => `<${tag} class="figure-list">${labels.map(label => `<li data-mark>${h(label)}</li>`).join('')}</${tag}>`;
  if (kind === 'motion') {
    if (staticMode) return `<figure class="figure figure-motion">${itemList()}</figure>`;
    return `<figure class="figure figure-motion" data-study="${h(labels[0])}">
      ${squareStage}
      <figcaption>${h(labels.slice(1).join(' · '))}</figcaption></figure>`;
  }
  if (kind === 'bars' || kind === 'line') {
    const max = scale ?? Math.max(1, ...values.map(point => point.value));
    const caption = scale ? 'Illustrative data · shared scale 0–' + scale.toLocaleString('en-US') : 'Illustrative data';
    if (staticMode) return `<table><caption>${h(caption)}</caption><thead><tr><th scope="col">Category</th><th scope="col">Value</th></tr></thead><tbody>${values.map(({label,value}) => `<tr><th scope="row">${h(label)}</th><td>${value}</td></tr>`).join('')}</tbody></table>`;
    const coordinates = values.map(({value}, index) => [
      (index * 300 / Math.max(1, values.length - 1) + 10).toFixed(2),
      (130 - value / max * 118).toFixed(2),
    ]);
    const plot = kind === 'line' && values.length > 1 ? `<svg class="line-plot" viewBox="0 0 320 140" aria-hidden="true">
      <path class="chart-grid" d="M10 12h300M10 51h300M10 91h300M10 130h300M10 12v118"/>
      <path data-draw pathLength="1" d="M${coordinates.map(point => point.join(' ')).join('L')}"/>
      ${coordinates.map(([x,y]) => `<circle class="chart-point" cx="${x}" cy="${y}" r="3.5"/>`).join('')}</svg>` : '';
    return `<figure class="figure figure-${kind}"><figcaption>${h(caption)}</figcaption>${plot}<ul>${values.map(({label,value}) => `<li><span>${h(label)}</span><strong>${value}</strong>${kind === 'bars' ? `<span class="bar-track" aria-hidden="true"><i data-bar style="--value:${100 * value / max}%"></i></span>` : ''}</li>`).join('')}</ul></figure>`;
  }
  if (kind === 'scenario' && !staticMode) {
    return `<fieldset class="figure scenario"${timing ? ' data-study="timing"' : ''}><legend>${timing ? 'Compare timing' : 'Explore the options'}</legend>${labels.map((label, index) => {
      const [title, ...rest] = label.split(': ');
      const option = id + '-' + index;
      return `<div class="choice" data-mark><input type="radio" name="${id}" id="${option}"${index === 0 ? ' checked' : ''}><label for="${option}">${h(rest.length ? title : 'Option ' + (index + 1))}</label><p>${h(rest.length ? rest.join(': ') : title)}</p></div>`;
    }).join('')}${timing ? squareStage : ''}</fieldset>`;
  }
  if (kind === 'quote') return `<blockquote class="figure quotation" data-mark>${labels.map(label => `<p>${h(label)}</p>`).join('')}</blockquote>`;
  const ordered = ['flow','timeline','journey','steps','sequence'].includes(kind);
  return `<figure class="figure figure-${kind}${ordered ? ' figure-ordered' : ''}">${itemList(ordered ? 'ol' : 'ul')}</figure>`;
}

function originalArt(deck, art, eager) {
  return `<img class="story-art" src="/assets/catalog/${deck.slug}-${art.suffix}.${art.extension}" alt="${h(art.alt || deck.motif)}" width="${art.width}" height="${art.height}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
}

const effects = ['clip', 'stagger', 'rise', 'scale', 'trace', 'sweep'];
const visualLayouts = {
  bars:'panel', line:'spread', flow:'feature', map:'spread', timeline:'margin',
  compare:'spread', quote:'wide', feature:'panel', scenario:'feature', matrix:'wide',
  network:'spread', gallery:'wide', stack:'margin', steps:'feature', layers:'spread',
  table:'panel', journey:'wide', sequence:'margin', motion:'lab',
};
function profile(deck) {
  if (['005','021','022','023','027','065','070','099'].includes(deck.id)) return 'technical';
  if (['011','014','017','047','061','068','095','097'].includes(deck.id)) return 'refined';
  if (['004','053','057','072','078','091'].includes(deck.id)) return 'type-intense';
  if (['040','051','054','058','077','089','093','096','100'].includes(deck.id)) return 'cinematic';
  return 'editorial';
}
function layoutFor(deck, slide, index) {
  if (index === 0) return deck.art ? 'hero-art' : 'hero-type';
  if (index === deck.slides.length - 1) return 'close';
  if (slide.visual) return visualLayouts[slide.visual.kind];
  return ['column','margin','center','wide'][(+deck.id + index) % 4];
}

function sequenceGraphic(deck, sequence, index, screen) {
  const {label, steps, transition, marker} = sequence;
  const last = steps.length - 1;
  const transcript = `<ol class="sequence-transcript">${steps.map(step =>
    `<li><strong>${h(step.title)}</strong> <span>${h(step.text)}</span></li>`).join('')}</ol>`;
  const frame = (step, position) => {
    const {art, point} = step;
    return `<img src="/assets/catalog/${deck.slug}-${art.suffix}.${art.extension}" width="${art.width}" height="${art.height}"
      alt="${screen ? '' : h(art.alt)}"${screen ? ` data-sequence-frame${position === last ? ' data-active' : ''}${point ? ` data-point="${point.join(',')}"` : ''}` : ''}>`;
  };
  if (!screen) {
    return `<figure class="sequence-static"><figcaption>${h(label)}</figcaption>${frame(steps[last], last)}${transcript}</figure>`;
  }
  const id = 'sequence-' + index;
  const pin = marker ? `<i class="sequence-marker" data-sequence-marker
    style="left:${steps[last].point[0] / 6.4}%;top:${steps[last].point[1] / 4}%"></i>` : '';
  return `<figure class="sequence-figure" data-sequence="${transition}" aria-labelledby="${id}-label">
    <figcaption id="${id}-label">${h(label)}</figcaption>
    <div class="sequence-stage" aria-hidden="true">${steps.map(frame).join('')}${pin}</div>
    <div class="sequence-controls" data-sequence-controls role="group" aria-label="Select a step" hidden>
      ${steps.map((step, position) => `<button type="button" data-sequence-step="${position}" aria-pressed="${position === last}">${h(step.title)}</button>`).join('')}
    </div>
    <p class="sequence-current" data-sequence-current hidden></p>
    <span class="sequence-announcement" data-sequence-announcement role="status"></span>
    <details class="sequence-all" open><summary>Read the complete sequence</summary>${transcript}</details>
  </figure>`;
}

function slideBody(deck, slide, index, mode) {
  const rendered = mode === 'screen';
  const sequence = deck.sequences?.get(index);
  const opening = deck.identity?.slide === index + 1 ? deck.identity : undefined;
  const closing = index === deck.slides.length - 1 ? deck.identity : undefined;
  const displayTitle = identityTitle(deck, index);
  const asset = deck.slideArt.get(index);
  const photo = rendered && !sequence ? deck.direction?.photoScenes?.[index + 1] : undefined;
  const bleed = asset?.extension === 'webp' && deck.direction?.bleedSlides?.includes(index + 1);
  const layout = photo ? 'photo-feature' : rendered ? screenLayout(deck, slide, index, { sequence, asset, bleed }) : undefined;
  const composition = sequence ? 'signature' : layout === 'cinema' ? 'bleed' : photo ? 'photo-feature' : layoutFor(deck, slide, index);
  const art = asset && !sequence ? originalArt(deck, asset, rendered) : '';
  const graphicMarkup = graphic(slide.visual, {
    staticMode: !rendered, id: 'choices-' + (index + 1),
    timing: deck.id === '057' && slide.visual?.kind === 'scenario',
  });
  const supplement = sequence && graphicMarkup && rendered
    ? `<details class="sequence-context"><summary>Supporting slide details</summary>${graphicMarkup}</details>`
    : graphicMarkup;
  const effect = photo ? 'photo' : layout === 'cinema' ? 'cinema' : effects[(+deck.id + index) % effects.length];
  const action = closing ? `<p class="identity-takeaway"><strong>Next step</strong> ${h(closing.takeaway)}</p>` : '';
  if (opening && rendered && editorialComposition(deck)) {
    return editorialOpening(deck, { title:displayTitle, art:hasIdentityPhoto(opening) ? art : undefined, diagram:diagram(opening.diagram),
      exhibit:exhibit(opening), body:slide.body });
  }
  const study = studyFigure(deck, index);
  if (opening && rendered && !study) {
    return `<article class="slide-frame identity-opening" data-frame data-layout="identity" data-effect="identity"
      data-treatment="${opening.layout}"${opening.diagram ? ' data-diagram' : ''}>
      <header class="identity-header"><p class="identity-label">${h(opening.label)}</p>
      <h1 tabindex="-1" data-slide-title>${h(displayTitle)}</h1>
      <p class="identity-subject">${h(opening.subject)}</p></header>
      ${hasIdentityPhoto(opening) ? art : diagram(opening.diagram)}
      ${exhibit(opening)}
      <p class="identity-context">${h(slide.body)}</p>${action}
    </article>`;
  }
  if (study && !photo) {
    const heading = rendered ? 'h1' : 'h2';
    const attributes = rendered ? ' data-frame data-layout="study" data-effect="study"' : '';
    const supporting = opening ? exhibit(opening) : graphicMarkup;
    const details = supporting ? `<details class="study-details"${rendered ? '' : ' open'}><summary>Supporting details</summary>${supporting}</details>` : '';
    const treatment = opening ? ` data-treatment="${h(opening.layout)}"` : '';
    return `<article class="slide-frame study-page"${attributes}${treatment}>
      <div class="slide-copy">${mode === 'reading' ? `<p class="eyebrow">Slide ${index + 1}</p>` : ''}
        <${heading}${rendered ? ' tabindex="-1" data-slide-title' : ''}>${h(displayTitle)}</${heading}>
        <p>${h(slide.body)}</p>${action}${details}</div>${study}</article>`;
  }
  const badge = photo?.icon ? `<svg class="slide-icon" aria-hidden="true" width="64" height="64" viewBox="0 0 24 24"><use href="/assets/catalog/service-icons.svg#${h(photo.icon)}"/></svg>` : '';
  return `<article class="slide-frame layout-${composition}${art ? ' with-art' : ''}${art && slide.visual ? ' with-art-and-figure' : ''}"${rendered ? ` data-frame data-layout="${layout}" data-effect="${effect}"${photo ? ` data-photo="${photo.composition}"` : ''}` : ''}>
    <div class="slide-copy">${mode === 'reading' ? `<p class="eyebrow">Slide ${index + 1}</p>` : ''}${badge}
    <${rendered ? 'h1' : 'h2'}${rendered ? ' tabindex="-1" data-slide-title' : ''}>${h(displayTitle)}</${rendered ? 'h1' : 'h2'}>
    <p>${h(slide.body)}</p>${action}${study}</div>${opening ? exhibit(opening) : ''}${sequence ? sequenceGraphic(deck, sequence, index, rendered) : ''}${supplement}${art}</article>`;
}

function sources(deck) {
  return `<aside class="notes"><h2>Content and sources</h2>${deck.fictional ? '<p>' + disclosure + '</p>' : ''}${deck.sources.length
    ? `<ul>${deck.sources.map(url => `<li>${link(url, new URL(url).hostname + new URL(url).pathname)}</li>`).join('')}</ul>` : ''}</aside>`;
}

export function deckPage(deck, entry, mode, { preview, related = [], index = 0 } = {}) {
  const build = (title, route, body, options = {}) => shell({
    title, route, description: mode === 'slide' ? deck.slides[index].body : entry.description, body,
    image: entry.cover, preview, ...options,
  });
  const crumbs = `<nav aria-label="Breadcrumb"><ol class="crumbs"><li>${link(indexPath, 'Collection')}</li>
    <li>${link(`/collections/${deck.collection}/`, deck.industry)}</li></ol></nav>`;
  const navigation = `<nav class="actions" aria-label="Presentation editions">
    ${link(entry.route + '1/', 'Start presentation', 'class="action primary"')}
    ${link(entry.reading, 'Read text edition', 'class="action"')}${link(entry.print, 'Print edition', 'class="action"')}</nav>`;
  if (mode === 'overview') {
    return build(deck.title, entry.route, `${masthead(preview)}<main class="wrap deck-overview" id="main">${crumbs}
      <header class="deck-intro"><div><p class="eyebrow">${h(deck.format)} · ${entry.slideCount} slides</p>
      <h1>${h(deck.title)}</h1><p class="lede">${h(entry.description)}</p>${navigation}</div>
      <img src="${entry.cover}" width="800" height="450" alt="" fetchpriority="high"></header>
      <section class="deck-outline"><header><h2>Slide outline</h2><p>Use the left and right arrow keys to advance. Use Escape to exit fullscreen.</p></header>
      <ol>${deck.slides.map((_, i) => `<li>${link(entry.route + (i + 1) + '/', identityTitle(deck, i))}${icon('arrow-up-right')}</li>`).join('')}</ol></section>
      ${sources(deck)}${related.length ? `<section class="feature-section"><h2>Related presentations</h2><ul class="card-grid">${related.map(item => card(item)).join('')}</ul></section>` : ''}
      </main>${footer()}`);
  }
  if (mode === 'reading' || mode === 'print') {
    const label = mode === 'reading' ? 'Text edition' : 'Print edition';
    return build(deck.title + ' · ' + label, entry.route + mode + '/', `${masthead(preview)}
      <main class="wrap edition-body" id="main"><header class="edition-header">${crumbs}
      <p class="eyebrow">${label}</p><h1>${h(deck.title)}</h1>${navigation}${mode === 'print' ? '<button hidden type="button" data-print>Print presentation</button>' : ''}</header>
      ${deck.slides.map((slide, i) => slideBody(deck, slide, i, mode)).join('')}${sources(deck)}</main>${footer()}`,
      { utility: mode === 'print', script: mode === 'print' ? 'player' : undefined, className: 'edition-page ' + mode + '-edition', identity: Boolean(deck.identity), theme: theme(deck) });
  }
  const current = deck.slides[index];
  const route = entry.route + (index + 1) + '/';
  return build(identityTitle(deck, index) + ' · ' + deck.title, route, `<main id="main" class="player" data-player="${entry.slug}">
    <header class="player-head">${link(entry.route, deck.title, 'class="deck-link"')}
    <div><button type="button" hidden data-replay title="Replay slide animation">${icon('rotate-clockwise')}<span>Replay</span></button>
    <button type="button" hidden data-motion>Motion</button><button type="button" hidden data-fullscreen>Fullscreen</button></div></header>
    ${slideBody(deck, current, index, 'screen')}
    <nav class="player-nav" aria-label="Slide navigation">
    ${index > 0 ? link(entry.route + index + '/', '← Previous', 'data-prev') : link(entry.route, '← Overview', 'data-prev')}
    <span class="progress" aria-label="Slide ${index + 1} of ${entry.slideCount}">${index + 1} / ${entry.slideCount}</span>
    ${index + 1 < entry.slideCount ? link(entry.route + (index + 2) + '/', 'Next →', 'data-next') : link(entry.reading, 'Read the deck →', 'data-next')}</nav>
    </main>`, { utility: true, script: 'player', deckLayouts: true, identity: Boolean(deck.identity), theme: theme(deck),
    className: 'viewer-page design-' + profile(deck) + (deck.direction ? ' direction-' + deck.direction.style : '') +
      (deck.identity ? ' identity-deck identity-font-' + deck.identity.font + ' identity-' + deck.identity.layout : '') });
}
