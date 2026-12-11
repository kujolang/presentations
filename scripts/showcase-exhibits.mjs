import { escape as h } from './showcase-art.mjs';

const label = (x, y, text, anchor = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" class="diagram-label">${h(text)}</text>`;
const labels = (...points) => points.map(([x, y, text]) => label(x, y, text)).join('');
const trace = d => `<path class="diagram-trace" d="${d}" pathLength="1" data-draw/>`;
const rule = d => `<path class="diagram-rule" d="${d}"/>`;
const node = (x, y, w, text) => `<rect class="diagram-node" x="${x}" y="${y}" width="${w}" height="48" rx="3"/>
  ${label(x + w / 2, y + 30, text)}`;
const point = (x, y) => `<circle class="diagram-point" cx="${x}" cy="${y}" r="6"/>`;

const diagrams = {
  pipeline: {
    caption: 'Trace one release from build to recovery',
    note: 'The version follows the release. Stop authority stays with the on-call owner.',
    visual: `${trace('M211 86H321m230 0h110M760 110v53H432v-28m-7 7 7-7 7 7')}
      ${node(53,62,158,'Pinned artifact')}${node(321,62,230,'Target environment')}${node(661,62,190,'Recovery decision')}
      ${labels([267,67,'deploy'],[606,67,'review'],[590,189,'restore the previous version'])}`,
  },
  compounding: {
    caption: 'Balance by year',
    note: 'Illustrative account with a 10% annual rate and no fees or contributions.',
    visual: `${rule('M110 138h739M110 98h739M110 58h739M110 36v123')}
      ${label(92,143,'$200','end')}${label(92,103,'$220','end')}${label(92,63,'$240','end')}
      ${trace('M158 138 468 98 778 54')}
      ${point(158,138)}${point(468,98)}${point(778,54)}
      ${labels([158,118,'$200'],[468,78,'$220'],[778,35,'$242'],[158,184,'Start'],[468,184,'Year 1'],[778,184,'Year 2'])}`,
  },
  bridge: {
    caption: 'Bridge section through the working yard',
    note: 'A concept section showing public circulation above the maintenance route.',
    visual: `${rule('M110 155h675M220 85v70m450-70v70M238 84l70-48 70 48 70-48 70 48 70-48 70 48M308 36h280')}
      ${trace('M167 84h573m-10-9 10 9-10 9M255 129h395m-10-9 10 9-10 9')}
      ${labels([448,24,'Pedestrian bridge'],[448,121,'Maintenance access below'],[220,181,'West landing'],[670,181,'East landing'])}`,
  },
  stop: {
    caption: 'Abnormality response at the line',
    note: 'Keep the reason visible until the team agrees the restart condition is met.',
    visual: `${trace('M214 82h82m-10-9 10 9-10 9M552 82h107m-10-9 10 9-10 9')}
      ${node(43,58,171,'Normal cycle')}${node(296,58,256,'Signal and pause')}${node(659,58,188,'Review restart')}
      ${rule('M44 139h803')}${labels([128,169,'observe'],[426,169,'name the issue'],[753,169,'confirm together'])}`,
  },
  genome: {
    caption: 'From shared instructions to different cell functions',
    note: 'A teaching diagram. The highlighted marks indicate activity without showing a real genetic sequence.',
    visual: `${rule('M205 51h626M205 107h626M205 163h626')}
      <path class="diagram-trace" d="M270 51h101m77 0h117m105 0h61M270 107h99m300 0h63M449 163h119"/>
      ${label(190,57,'Shared DNA','end')}${label(190,113,'Cell context A','end')}${label(190,169,'Cell context B','end')}
      ${labels([319,25,'Region A'],[506,25,'Region B'],[700,25,'Region C'])}`,
  },
  joint: {
    caption: 'Arm movement from table to lift',
    note: 'A schematic view. Observe the elbow angle using the same starting position each time.',
    visual: `${rule('M102 166h697M248 154l155-52 150 28m-150-28 62-66 120 19')}
      ${trace('M465 129a66 66 0 0 0-22-72m0 0 15 8m-15-8 3 16')}
      ${point(403,102)}${rule('M554 117h33l-5 29h-23ZM584 39h33l-5 29h-23Z')}
      ${labels([270,190,'Starting position'],[403,89,'Elbow axis'],[629,38,'Lift position'],[675,153,'Table'])}`,
  },
  waveform: {
    caption: 'Pressure change over time',
    note: 'Illustrative waveform with relative pressure on the vertical axis.',
    visual: `${rule('M131 36v130h681M131 100h681M280 36v130m151-130v130m151-130v130m151-130v130')}
      ${trace('M131 100Q206 6 282 100T431 100T581 100T732 100T812 61')}
      ${label(116,52,'Higher','end')}${label(116,106,'Ambient','end')}${label(116,158,'Lower','end')}${labels([754,188,'Time →'],[206,34,'Peak'],[355,167,'Trough'])}`,
  },
  letterforms: {
    caption: 'Type specimen',
    note: 'The same letters show how serifs, proportions and spacing change the texture of a line.',
    visual: `${rule('M55 137h781M55 52h781M301 35v145m298-145v145')}
      <g class="diagram-label diagram-type"><text x="134" y="137" font-family="Georgia,serif">Aa</text>
      <text x="406" y="137" font-family="Arial,sans-serif">Aa</text><text x="674" y="137" font-family="monospace">Aa</text></g>
      ${labels([170,173,'Serif'],[450,173,'Sans serif'],[728,173,'Monospaced'])}`,
  },
  motion: {
    caption: 'One movement from arrival to rest',
    note: 'Use the hold at the end to give the audience time to read the final state.',
    visual: `${trace('M118 90h646m-11-9 11 9-11 9')}${rule('M188 67v63m252-63v63m253-63v63')}
      <rect class="diagram-node" x="161" y="36" width="54" height="54"/><rect class="diagram-node" x="413" y="36" width="54" height="54"/>
      <rect class="diagram-filled" x="666" y="36" width="54" height="54"/>
      ${labels([188,156,'Arrive'],[440,156,'Move'],[693,156,'Hold'],[550,192,'Time →'])}`,
  },
  crossing: {
    caption: 'Walk from the library to the grocery',
    note: 'An illustrative route through fictional Eastbank. Check the crossing and loading route in person.',
    visual: `${rule('M99 57h705M99 155h705M300 35v137M582 35v137')}
      ${trace('M157 57h143v98h282V57h135')}
      ${point(157,57)}${point(300,155)}${point(717,57)}
      ${labels([157,38,'Library'],[300,181,'Main crossing'],[718,38,'Grocery'],[677,181,'Delivery route'])}`,
  },
  load: {
    caption: 'Free-body sketch of the bridge deck',
    note: 'The downward applied load and the support reactions point in opposite directions.',
    visual: `${rule('M84 111h728m-546 3-21 30h42Zm368 0-21 30h42Z')}
      ${trace('M472 36v64m-8-8 8 8 8-8M266 190v-37m-8 8 8-8 8 8M634 190v-37m-8 8 8-8 8 8')}
      ${labels([472,25,'Applied load'],[176,172,'Left reaction'],[725,172,'Right reaction'])}`,
  },
  computing: {
    caption: 'Where the instructions live',
    note: 'Each exhibit asks who can see, change and keep the instructions working.',
    visual: `${trace('M233 89h84m-9-9 9 9-9 9M570 89h72m-9-9 9 9-9 9')}
      ${node(55,65,178,'Punched card')}${node(317,65,253,'Wired program')}${node(642,65,193,'Linked service')}
      ${labels([144,150,'Physical pattern'],[444,150,'Machine room'],[738,150,'User interface'])}`,
  },
  feeder: {
    caption: 'One feeder, two operating schedules',
    note: 'A planning schematic. Compare service duration and coincident demand before sizing equipment.',
    visual: `${trace('M210 105h104l111-55h179m-290 55 111 50h179')}
      ${node(46,81,164,'Shared feeder')}${node(604,26,233,'District A schedule')}${node(604,131,233,'District B schedule')}
      ${point(314,105)}${labels([444,96,'Compare overlapping demand'],[444,122,'Check available capacity'])}`,
  },
  track: {
    caption: 'Review the lap by segment',
    note: 'Mark the area where rhythm changed, then pick one cue for the next rep.',
    visual: `<rect class="diagram-rule" x="87" y="48" width="729" height="110" rx="55"/>
      <rect class="diagram-rule" x="102" y="62" width="699" height="82" rx="41"/>
      ${trace('M289 48h220')}${point(289,48)}${point(509,48)}
      ${labels([399,27,'Segment to review'],[440,110,'Watch the athlete’s rhythm through the marked segment'],[452,187,'Record date, conditions and practice cue'])}`,
  },
};

export function hasDiagram(key) {
  return Object.hasOwn(diagrams, key);
}

export function diagram(key) {
  if (!hasDiagram(key)) return '';
  const { caption, note, visual } = diagrams[key];
  return `<figure class="identity-diagram" aria-label="${h(caption)}">
    <figcaption>${h(caption)}</figcaption>
    <div class="diagram-plot" tabindex="0" role="region" aria-label="Illustration">
      <svg aria-hidden="true" viewBox="0 0 890 200" fill="none" stroke-linecap="round" stroke-linejoin="round">${visual}</svg>
    </div>
    <p>${h(note)}</p>
  </figure>`;
}
