import { escape as h } from './showcase-art.mjs';

const compositions = {
  '001': ['handover','Approval to installation'],
  '004': ['console','Setup check walkthrough'],
  '007': ['inventory','From the stockroom to the shop floor'],
  '013': ['cash','The order of cash movements'],
  '018': ['dispatch','On the repair floor'],
  '023': ['machining','Valve carrier production'],
  '028': ['specimens','Two equal test coupons'],
  '036': ['fieldwork','A seawater sample'],
  '047': ['object','Maison Vale'],
  '052': ['frequency','Pressure across time'],
  '053': ['specimen-type','A comparison of typefaces'],
  '055': ['publication','Echo'],
  '062': ['route','Eastbank crossing study'],
  '069': ['structure','The structure still standing'],
  '084': ['carbon','Carbon movements through a leaf'],
  '085': ['network','Shared feeder planning'],
};

export function editorialComposition(deck) {
  return compositions[deck.id];
}

const label = (x,y,text) => `<text x="${x}" y="${y}">${h(text)}</text>`;
const svg = (title, content, view = '0 0 740 360') =>
  `<svg viewBox="${view}" role="img" aria-label="${h(title)}">${content}</svg>`;

function inventory() {
  const tins = [82,140,198,256,372,430,488,546];
  return svg('A shelf gap calls for a local replenishment decision even while stock is recorded elsewhere.',`
    <rect class="plate-fill" x="49" y="54" width="588" height="235"/>
    <path class="plate-line" d="M57 167h574m-574 76h574"/>
    <g class="plate-fill-strong">${tins.map(x=>`<rect x="${x}" y="118" width="38" height="45" rx="4"/>
      <rect x="${x}" y="192" width="38" height="46" rx="4"/>`).join('')}</g>
    <rect class="plate-focus" x="313" y="115" width="45" height="53" rx="4"/>
    <path class="plate-accent" d="M336 114V86l51-20"/>
    ${label(397,71,'Local gap')}${label(52,322,'Store shelf')}${label(488,322,'Replenishment decision')}
  `);
}

export function carbon() {
  return svg('Carbon enters via photosynthesis. Plant respiration and decomposition can return carbon to the air.',`
    <path class="plate-leaf" d="M342 285C146 217 197 98 477 52c21 118-49 213-135 233Z"/>
    <path class="plate-line" d="M306 327 446 93m-61 98-105-43m127 10 24 58m-87-39-62-76m65 165 72-39"/>
    <path class="plate-accent" d="M35 106h112l33 37m-18-2 18 2-1-18M503 189l33-42h133m-12-9 12 9-12 9M415 285l40 35h209m-11-10 11 10-11 10"/>
    ${label(46,90,'Atmosphere')}${label(43,131,'Photosynthesis')}${label(540,129,'Plant respiration')}
    ${label(510,305,'Decay and return')}
  `);
}

function specimens() {
  return svg('Matching sample dimensions let the lab compare resistance to deformation and energy absorbed before breaking.',`
    <path class="plate-line" d="M68 128h600m-600 121h600"/>
    <path class="plate-fill-strong" d="M121 105h110l33 14h194l33-14h110v49H491l-33-14H264l-33 14H121Zm0 120h110l33 14h194l33-14h110v49H491l-33-14H264l-33 14H121Z"/>
    <path class="plate-accent" d="M75 128h41m-29-9-12 9 12 9m514-9h56m-12-9 12 9-12 9M75 249h41m-29-9-12 9 12 9m514-9h56m-12-9 12 9-12 9"/>
    ${label(120,83,'Sample A')}${label(120,203,'Sample B')}${label(120,319,'Compare deformation and energy to failure')}
  `);
}

function typeSpecimen() {
  return `<figure class="editorial-type" aria-label="A serif and a sans serif set at different scales">
    <strong>Aa</strong><strong>Aa</strong><span aria-hidden="true">Serif</span><span aria-hidden="true">Sans serif</span>
    <figcaption>Letterform changes the first impression</figcaption>
  </figure>`;
}

function consoleExhibit() {
  return `<div class="editorial-console" aria-label="Illustrative setup-check output">
    <header>Forge / Setup check</header>
    <p><span>01</span> Read the task inputs</p>
    <p><span>02</span> Report the first mismatch</p>
    <p><span>03</span> Leave a review receipt</p>
  </div>`;
}

function subjectExhibit(deck, art, diagram) {
  switch (compositions[deck.id][0]) {
    case 'inventory': return inventory();
    case 'carbon': return carbon();
    case 'specimens': return specimens();
    case 'specimen-type': return typeSpecimen();
    case 'console': return consoleExhibit();
    case 'frequency':
    case 'route':
    case 'network': return diagram;
    case 'cash':
    case 'handover': return `<ol class="editorial-timing">${deck.identity.exhibit.map(item =>
      `<li><strong>${h(item.label)}</strong><span>${h(item.text)}</span></li>`).join('')}</ol>`;
    default: return art;
  }
}

export function editorialOpening(deck, { title, art, diagram, exhibit, body }) {
  const [composition, caption] = compositions[deck.id];
  const identity = deck.identity;
  const visual = subjectExhibit(deck, art, diagram);
  const supportingDiagram = diagram === visual ? '' : diagram;
  return `<article class="slide-frame editorial-opening" data-frame data-layout="editorial" data-effect="identity"
    data-treatment="${h(identity.layout)}" data-editorial="${composition}">
    <div class="editorial-stage">
      <header class="identity-header editorial-heading">
        <p class="editorial-label">${h(identity.label)}</p><h1 tabindex="-1" data-slide-title>${h(title)}</h1>
        <p class="editorial-subject">${h(identity.subject)}</p>
      </header>
      <div class="editorial-visual">${visual}</div>
      ${art ? `<p class="editorial-caption">${h(caption)}</p>` : ''}
    </div>
    <details class="editorial-notes"><summary>Exhibit notes</summary>${exhibit}${supportingDiagram}<p>${h(body)}</p></details>
  </article>`;
}
