// Each entry is keyed by deck ID and one-based slide number. Artwork belongs
// to the deck's existing sequence library or to an original photographic series.
import { escape as h, readArt } from './showcase-art.mjs';
import { carbon } from './showcase-editorial.mjs';

const studies = new Map();
const ledgerPlots = {
  '13/9': 'waterfall', '17/2': 'mix', '17/15': 'mix', '87/12': 'mix',
};
function scene(deck, slide, kind, title, rows, artwork) {
  const key = deck + '/' + slide;
  if (studies.has(key)) throw new Error('Duplicate study ' + key);
  const plot = kind === 'balance' ? ledgerPlots[key] : undefined;
  studies.set(key, { kind, title, rows, artwork, plot });
}

function plate(deck, slide, artwork, title, note) {
  scene(deck, slide, 'plate', title, [note], artwork);
}
function record(deck, slide, title, ...rows) {
  scene(deck, slide, 'record', title, rows);
}
function timeline(deck, slide, title, ...rows) {
  scene(deck, slide, 'timeline', title, rows);
}
function matrix(deck, slide, title, ...rows) {
  scene(deck, slide, 'matrix', title, rows);
}
// Positions follow the subjects in the individual frames, in shooting order.
// Keep packaging and posters intact where the edges are part of the story.
const framing = {
  21: ['floor', 'crown', 'horizon'], 41: ['proof', 'floor', 'center'],
  42: ['crown', 'center', 'horizon'], 43: ['center', 'crown', 'floor'],
  44: ['horizon', 'floor', 'proof'], 46: ['floor', 'center', 'crown'],
  49: ['proof', 'proof', 'floor'], 51: ['horizon', 'floor'],
  56: ['proof', 'proof', 'proof'], 58: ['floor', 'crown', 'center'],
  66: ['crown', 'horizon', 'floor'], 68: ['center', 'floor', 'crown'],
  83: ['horizon', 'crown', 'floor'], 88: ['center', 'horizon', 'floor'],
  89: ['floor', 'crown', 'center'], 92: ['horizon', 'floor', 'crown'],
  94: ['floor', 'center', 'horizon'], 95: ['center', 'proof', 'floor'],
  99: ['crown', 'horizon', 'center'],
};
function series(deck, slides, captions) {
  slides.forEach((slide, index) => {
    const whole = slides.length === 1;
    scene(deck, slide, 'photograph', captions[index], [whole ? 'all' : index, whole ? 'strip' : framing[deck][index]], 'series');
  });
}

// Technology and finance
matrix(1, 3, 'Dispatch queue · sample rollout', 'Store|Owner|Status', 'Downtown|Installer|Accepted', 'West|Floor lead|Overdue', 'North|Catalog team|Revision due');
plate(1, 9, 'dispatch-3', 'Installation queue', 'Check the assigned owner when the exception returns to triage.');
plate(2, 6, 'ingress-3', 'Regional traffic', 'The closest entry point and the authoritative copy can be in different regions.');
plate(2, 12, 'drain-3', 'Recovery rehearsal', 'Trace a request around the unavailable region.');
record(3, 8, 'Fee review · evidence file', 'Accounting|Invoice line and fee amount', 'Logistics|Proof of delivery', 'Purchasing|Agreed fee schedule', 'Reviewer|Approve only after the three agree');
scene(4, 5, 'terminal', 'Local check', ['Task|Build the selected package', 'Missing input|Pinned dependency', 'Result|Stop before caching']);
scene(4, 8, 'terminal', 'Setup check', ['First run|Missing declared input', 'Correction|Restore the pinned dependency', 'Clean checkout|Check passed']);
timeline(5, 6, 'Exercise log · example', '09:00|Service owner opens the drill', '09:12|Operator records the first observation', '09:25|Witness checks the restored sample');
record(5, 12, 'Board record', 'Capability|Restore the selected service', 'Evidence|Witnessed sample and elapsed time', 'Open item|Repeat with a different dependency');
matrix(6, 8, 'Temporary stop · publication check', 'Channel|Notice|Owner', 'Web|Map and new stop|Transit desk', 'Basic phone|Cross street in text|Dispatcher', 'Paper|Arrow at old stop|Field crew');
plate(6, 15, 'detour-3', 'One stop, one address', 'Retire the detour message when regular service resumes.');
record(7, 15, 'Store decision · sample', 'Shelf|Empty at opening', 'Stockroom|One case confirmed', 'Action|Move case to shelf', 'Owner|Opening lead');
plate(7, 16, 'availability-3', 'Shelf check · decision record', 'Verify the local count before transferring stock.');
timeline(8, 3, 'Release boundary', 'Search|Publish the compatible reader', 'Billing|Validate both event formats', 'Rollback|Return traffic to the prior reader');
matrix(8, 11, 'On-call handoff', 'Service|Primary|Rehearsal', 'Search|Search lead|Trace a query', 'Billing|Billing lead|Replay a queued event', 'Shared queue|Both leads|Check for duplicates');
plate(8, 17, 'platform-contract', 'Shared controls', 'Make ownership visible at the service boundary.');
timeline(8, 22, 'Cutover plan', 'Before|Both owners confirm compatibility', 'Cutover|Move search traffic first', 'Fallback|Restore the previous path if billing falls behind');
plate(9, 12, 'parallel-3', 'The notebook after reconnecting', 'Review both edits before choosing what to keep.');
record(10, 6, 'Release roster', 'First response|Triage maintainer', 'Review|Module owner', 'Publication|Release lead');
timeline(11, 6, 'Exit review', 'Thesis|Record the assumption that failed', 'Execution|Check normal trading capacity', 'Allocation|Move four points to holdings and three to cash');
scene(11, 1, 'allocation', 'Portfolio movements · illustrative example', [['Established',61,65],['Developing',19,12],['Cash',20,23]]);
record(11, 12, 'Investment committee record', 'Hold|Retain liquidity for new ideas', 'Add|Renewals support the distributor case', 'Exit|Document the broken assumption');
timeline(12, 6, 'Dani’s month · example', 'Payday|Set rent aside', 'Week 2|Check travel and groceries', 'Rent day|Release the reserved amount');
plate(12, 12, 'rent-3', 'At the front door', 'Dani can see what remains after rent.');
scene(13, 9, 'balance', 'Workshop · closing cash', ['Opening|$3,600', 'Deposits|+$2,400', 'Payments|−$4,500', 'Available|$1,500']);
plate(14, 12, 'commitments-3', 'Next investment review', 'Compare the next deal with the exposure already committed.');
matrix(15, 5, 'Higher volume', 'Option|Advantage|Constraint', 'Extra crew|Fast start|Training time', 'Automation|Throughput|Lead time', 'Partner|Surge capacity|Quality review');
matrix(15, 8, 'Capacity under two scenarios', 'Choice|Demand rises|Inputs tighten', 'Cross-train|Cover more shifts|Move staff', 'Automate|Lift throughput|Wait for supply', 'Partner|Absorb overflow|Check sourcing');
timeline(15, 16, 'Decision gates', 'Now|Cross-train intake and dispatch', 'If queues persist|Trial a partner', 'Before capital spend|Verify sustained volume and supply');
plate(16, 12, 'report-3', 'Claim file', 'Carry the same incident reference through to the policy review.');
scene(17, 2, 'balance', 'Beacon · illustrative sales', ['Agreements|$11m', 'Callouts|$8m', 'Projects|$5m', 'Total|$24m']);
record(17, 22, 'Committee pack · decision pending', 'Renewal cohort|Trace recurring service agreements', 'Reconciliation|Check the $3.3m earnings bridge', 'Continuity|Document permit coverage before transfer');
record(17, 11, 'Continuity condition', 'Permit|Regional operating authority', 'Dependency|Named responsible manager', 'Verification|Local operations and counsel', 'Decision|Hold transfer until confirmed');
scene(17, 15, 'balance', 'Proposed review cap · example', ['Earnings|$20,000', 'Operations|$15,000', 'Legal|$10,000', 'Approval sought|$45,000']);
matrix(17, 1, 'Confirmatory review · proposed cap $45,000', 'Evidence|Illustrative basis|Gate', 'Renewals|$11m agreements|Verify cohort', 'Earnings|$3.2m + $0.3m − $0.2m|Verify $3.3m', 'Continuity|Named manager|Check permit');
plate(18, 15, 'waiting-time-3', 'Bench handover', 'Match the waiting interval to the owner on the job tag.');
record(18, 8, 'Repair tag · example', 'Unit|Motor M-04', 'Waiting since|08:10 · two hours', 'Owner|Bench lead', 'Release|Confirm bearing arrival');
timeline(19, 15, 'Tuesday · revised diary', 'Morning|Four hours of bench work', 'Afternoon|Two customer hours', 'Close|Send invoices and plan the next job');
scene(20, 5, 'curve', 'Annual compounding · 10%', []);
// Manufacturing and science
series(21,[2,11,22],['Casting A · receiving drawing','Casting A · inspection point','Casting A · shipment']);
matrix(22, 9, 'Route log · sample worksheet', 'Route|Energy measure|Return check', 'Urban|kWh per stop|Depot time', 'Regional|kWh per mile|Charge window');
plate(22, 11, 'depot-log', 'Route log · energy per route', 'Use the same route and load when comparing energy demand.');
plate(23, 13, 'campaign', 'Valve carrier · delivery set', 'Attach the first-article report and the setup drawing to both samples.');
plate(23, 7, 'gauge-repeat', 'First article · bore inspection', 'Repeat the reading from the same locating face and attach it to the report.');
timeline(24, 6, 'Illustrative shift record', '07:10|Changeover · setup crew', '09:40|Material wait · line lead', '11:15|Gauge check · quality team');
plate(25, 5, 'aisle-stock', 'Replenishment point', 'Restock from the aisle side of the work area.');
plate(26, 12, 'accept-report', 'Site sign-off', 'Carry the clearance and recovery checks forward to the next cell.');
plate(26, 6, 'arm-grip', 'Grip confirmation', 'The next move waits for a confirmed grip and a clear destination.');
plate(27, 8, 'drain-maintain', 'Inspection access', 'Keep a clear path between the service yard and the drain.');
plate(27, 15, 'section-yard', 'Maintenance handover', 'Locate the crossing and the working yard on one section.');
plate(28, 14, 'tensile-start', 'Reference dimensions', 'Check the gauge length and the section before comparing either test.');
plate(28, 16, 'tensile-end', 'Matched coupons', 'Compare the initial slope and the area under each trace separately.');
timeline(29, 4, 'Transfer window · example', '14:10|Pickup scan', '15:30|Terminal arrival due', '16:00|Linehaul closes');
timeline(29, 8, 'Missed connection · example', '15:30|Arrival scan missing', '16:00|Departure closes without confirmation', '18:00|Next departure moves the repair slot');
matrix(29, 12, 'Illustrative repair arrival', 'Leg|On time|Missed scan', 'Terminal|15:30|Unconfirmed', 'Linehaul|16:00|18:00', 'Repair bay|18:30|20:30');
plate(29, 16, 'options-later', 'Revised route', 'Confirm the later arrival with the repair bay before releasing the crate.');
plate(30, 5, 'hold-signal', 'Pause the exercise', 'Who owns the next check before the cell restarts?');
plate(31, 12, 'take-home-3', 'Jo’s Tuesday plan', 'Keep the contact and the next visit together.');
plate(32, 12, 'human-reference-3', 'From coordinates back to a read', 'Trace the highlighted segment in reverse.');
plate(33, 6, 'cycles-3', 'Overnight record', 'Compare multiple signals over the same interval.');
scene(34, 5, 'message', 'Private invitation', ['Would a quiet walk on Thursday help? You can pass, and I’ll leave the invitation open.','This week is full. Please check back next week.']);
plate(35, 6, 'room-event-3', 'Cart priority', 'Follow the order as the next available room changes.');
plate(36, 8, 'food-web-3', 'Nutrient pathway', 'Follow the material from the grazer back to the microbial community.');
plate(37, 8, 'approach-3', 'Local access point', 'Compare the missed connection with a visit closer to home.');
plate(38, 6, 'palm-turn-3', 'Joint paths', 'Compare the hand position before and after the turn.');
plate(38, 12, 'cup-reach-1', 'Back at the table', 'Trace the return path from the hand to the shoulder.');
matrix(39, 6, 'Endpoint review', 'Measure|Question|Check', 'Symptoms|What changed?|Patient report', 'Function|Which activity?|Task result', 'Follow-up|For how long?|Review date');
plate(40, 20, 'transit-3', 'Rill · repeated transit', 'Find the dip that returns at the predicted interval.');

// Product, hospitality and creative portfolios
series(41,[5,6,10],['Starter shelf','Replaceable pump','Refill and reuse']);
series(42,[16],['The collection · structure, detail and finish']);
series(42,[3,8,15],['Underside detail','Shared leg connection','Finish study in daylight']);
series(43,[5,6,12],['First pour','Tasting service','After four']);
series(44,[3,5,9],['Flavor family','Cinema sampling cart','Retail tray']);
plate(45, 9, 'still-life', 'The final drawer', 'Keep only what earns a place in daily use.');
series(46,[5,6,12],['Weather test','Construction detail','Field review']);
plate(47, 17, 'box', 'First impression', 'Let the light separate the bottle from the edge of the package.');
record(48, 9, 'Order update · sample receipt', 'Choice|Replacement confirmed', 'Collection|Ready after 4 pm', 'Help|Return to the pickup desk');
plate(48, 16, 'substitution-3', 'Customer choice', 'Confirm the replacement and the pickup time together.');
series(49,[12],['One dinner across the freezer aisle']);
series(49,[2,6,10],['Front of pack','Ingredient panel study','Two-item freezer set']);
record(50, 12, 'Prototype review · sample agenda', 'Thursday, 10 am|Inspect the tray feet', 'Thursday, noon|Check the $30 cost model', 'Friday|Release or revise the sample');
series(51,[6,7],['00:00 · Wide','00:02 · Hands']);
series(51,[8],['00:00 Wide     /     00:02 Hands     /     00:04 Detail']);
scene(52, 6, 'waves', 'Pressure over equal time intervals', []);
scene(52, 12, 'waves', 'Which trace contains the extra frequency?', []);
scene(53, 14, 'type', 'One announcement, three settings', ['Doors open at six']);
scene(53, 16, 'type', 'Read from across the room', ['Doors open at six']);
plate(54, 12, 'gallery-reverse', 'Visitor route', 'Walk back through the room and check the last sightline.');
record(55, 7, 'Commission brief', 'Reader|Print subscriber', 'Format|Opening spread and web excerpt', 'Review|Compare responses by placement');
plate(55, 9, 'media-spread', 'Next commission', 'Reserve the opening spread for the story subscribers will receive first.');
series(56,[2,5,8],['River Room · entry','Library After Five · street window','Little Stage · venue poster']);
series(56,[12],['Three commissions in place']);
timeline(57, 20, 'Replay study · example timing', '0 ms|Read the starting state', '300 ms|Track the moving square', '600 ms|Compare the resting positions');
series(58,[2,8,15],['First light','Midday reflection','Evening return']);
scene(59, 12, 'balance', 'Release budget · direct costs', ['Tickets|$1,100', 'Preorders|$1,400', 'Costs|−$3,000', 'Still needed|$500']);
plate(60, 5, 'turn-evidence', 'Replay comparison', 'Check the missing turn against the captured route.');

// Architecture, public services and education
plate(61, 12, 'alder-entry-3', 'A resident arrives', 'Follow the accessible route from the street to the front door.');
scene(62, 1, 'crossing', 'Eastbank · walking route', []);
plate(62, 9, 'corner-pilot-3', 'At the grocery doors', 'Compare the temporary crossing with the original detour.');
scene(63, 12, 'balance', 'Annual operating case', ['Income|$1.44m', 'Expenses|−$600k', 'Net income|$840k', 'Downside case|$660k']);
plate(64, 16, 'column-head-3', 'Maintenance detail', 'Inspect the bearing surface at the marked connection.');
matrix(65, 11, '4,800 homes · 200 per block', 'Pattern|Block distribution|Access', 'Tower|16 central + 8 other|One main stop', 'Stations|8 at each of 3 stops|Three starts', 'Courts|6 in each of 4 courts|Four entries');
series(66,[7,8,15],['Morning access','Shared courtyard','Evening light']);
plate(67, 6, 'site-access-3', 'Site allowance', 'Carry the access constraint into the estimate until the route is confirmed.');
series(68,[5,7,9],['Conversation','Two garden views','Fabric and timber']);
plate(69, 10, 'warehouse-room-3', 'Room inside the old shell', 'Check sightlines before fixing the new partitions.');
plate(69, 16, 'campaign', 'Reversible pilot', 'Test the opening with movable partitions before changing the existing shell.');
plate(70, 13, 'offset-3', 'Support moved', 'Trace how the reaction changes with the new support position.');
timeline(71, 5, 'Sample morning timetable', '09:00|Studio planning', '09:20|Quiet reading and individual work', '10:00|Group critique moves after reading');
plate(72, 16, 'card-read-3', 'From punched card to instruction', 'Locate the operation before following the result to a display.');
plate(72, 22, 'handset-schedule', 'One instruction across eras', 'Compare the stored operation with the earlier punched card.');
matrix(73, 6, 'Practice · compare two routes', 'Edition|Student action|Evidence', 'Browser|Select a route|Saved reason', 'Read aloud|Describe the choice|Recorded reason', 'Paper|Mark the route|Written reason');
record(74, 16, 'Water point · example service log', 'Operator|Local maintenance team', 'Next inspection|First Monday of next month', 'Funding gap|Replacement seals awaiting approval');
plate(75, 15, 'packet-confirm', 'Submission receipt', 'Keep the original case reference after the correction.');
scene(76, 8, 'recall', 'Repeat the opening exercise', []);
scene(77, 12, 'ocean', 'Depth exercise · reveal the key', []);
record(78, 7, 'Booking confirmation · example', 'Room|Study room B', 'Start|2 pm', 'Status|Reserved', 'Change plans|Cancel from this receipt');
scene(78, 8, 'booking', 'Library rooms · example availability', []);
timeline(78, 16, 'Repeatable keyboard check', 'Find|Search for a study room', 'Choose|Select the 2 pm slot', 'Confirm|Read the receipt and locate Cancel');
plate(79, 1, 'mock-setup', 'Full-scale trial', 'Check the path from the door to the quiet area.');
plate(79, 7, 'mock-close', 'After the trial', 'Review the closing route with the evening team.');
scene(80, 12, 'balance', 'Skills course · participation', ['Enrolled|42', 'No submission|12', 'Submitted|30', 'Met criteria|24']);

// Energy, field studies and services
plate(81, 11, 'roof-2', 'Roof obstruction', 'Locate the stack relative to the proposed installation.');
plate(81, 12, 'roof-3', 'Site walk', 'Verify the shaded area at the hour of highest demand.');
plate(82, 9, 'siting-3', 'Installation review', 'Revisit the site if measured clearance is insufficient.');
series(83,[2,8,16],['Baseline strips','Traffic after rain','Comparison plot']);
scene(84, 1, 'leaf', 'Atmosphere and living carbon', []);
scene(84, 6, 'balance', 'Illustrative transfer · carbon units', ['Geological stock|−1', 'Atmosphere|+1', 'Net change|0']);
matrix(84, 12, 'Leaf ledger · example units', 'Transfer|Air|Leaf', 'Photosynthesis|−3|+3', 'Respiration|+1|−1', 'Net change|−2|+2');
plate(85, 6, 'window-3', 'One evening · two schedules', 'Compare charging and peak demand on the same clock.');
plate(86, 9, 'gaps-3', 'Next field visit', 'Sample the missing interval before treating the gap as a trend.');
scene(87, 12, 'balance', 'Illustrative repair quote', ['Replacement part|$24', 'Bench labor|$18', 'Return freight|$8', 'Repair total|$50']);
plate(87, 6, 'chair-3', 'Replacement estimate', 'Quote the removable part, labor and return freight separately.');
series(88,[2,9,16],['Watershed boundary','Comparison area','Regrowth survey']);
plate(88, 8, 'parcel-3', 'Shared boundary', 'Mark the work window and record which neighbors need access.');
plate(88, 14, 'riparian-3', 'Watershed review', 'Check the corridor against the next season’s field observations.');
series(89,[1,11,22],['Surface drift','Food web · krill','Below the surface']);
plate(89, 2, 'float-drift', 'Surface track · first fix', 'Mark the start and the first displacement on the same track.');
plate(89, 16, 'float-report', 'Observation track', 'Compare the float’s path with the area between observations.');
record(90, 11, 'Moss Junction · published service plan', 'Food|Confirm the staffed pickup point', 'Information|Post opening hours in print', 'Care|Name the transport coordinator');
plate(90, 6, 'service-map-3', 'Transport gap', 'Trace the trip from the homes without transport to the service hub.');
plate(91, 9, 'splits-3', 'One lap · three segments', 'Choose the next cue at the point where the split changes.');
series(92,[6,7,12],['Replay moment','Local partner','Sponsor review']);
plate(93, 12, 'detour-3', 'The other route', 'Return to the fork and trace the alternate descent.');
series(94,[3,5,9],['Breakfast service','Unscheduled afternoon','Return at dusk']);
timeline(95, 7, 'Guest route · early departure', 'Lift|Follow the oak wall', 'Landing|Find the bronze number', 'Lobby|Meet the host at the desk');
series(95,[5,8,9],['Guest corridor','Tactile landmark','Pilot room']);
plate(96, 4, 'atlas-lakes', 'Great Lakes', 'Locate the first chapter on the borrowed atlas.');
plate(96, 12, 'atlas-basin', 'Basin stop', 'Keep the route in view as the journey continues on foot.');
record(97, 12, 'Pilot service · 27 of 36 seats', 'Kitchen|Record ticket time and waste', 'Dining room|Collect guest feedback', 'Investment gate|Compare pilot results with the build-out quote');
plate(98, 9, 'trail-3', 'Guest route', 'Mark the first junction and agree on the return point.');
series(99,[6,7,12],['Seat view','Screen sightline','Viewing deck']);
plate(100, 22, 'evening-return', 'Return to the stop', 'Walk the revised route with the person going home.');
record(101, 7, 'Sample unit record · RTU 01', 'Location|Retail roof', 'Visit|Filter inspection complete', 'Handover|Store lead received report', 'Follow-up|Confirm next service window');
timeline(102, 4, 'Proposed service window', 'Before prep|Confirm interruption with chef', 'Agreed pause|Isolate the affected branch', 'Before reopening|Check fixture and obtain sign-off');

export function studyAt(deck, index) {
  return studies.get(Number(deck.id) + '/' + (index + 1));
}

export function loadStudies(deck, prompts) {
  deck.studyArt = new Map();
  for (const index of deck.slides.keys()) {
    const study = studyAt(deck, index);
    if (!study?.artwork) continue;
    const suffix = study.artwork;
    const source = deck.id + '-' + suffix;
    const art = readArt(source, prompts);
    if (!art?.alt) throw new Error('Missing study artwork for ' + deck.id + '/' + suffix);
    const panel = study.kind === 'photograph' ? study.rows[0] : undefined;
    const description = Number.isInteger(panel) ? prompts[source].panels[panel] : art.alt;
    if (!description) throw new Error('Missing panel description for ' + source);
    const earlier = [];
    if (study.kind === 'plate' && suffix.endsWith('-3') && !quantitativePlates[suffix]) {
      // Compare endpoints for text-heavy examples. Keep the intermediate
      // state for spatial sequences where the route changes in stages.
      const steps = ['dispatch','drain','ingress','detour','availability','parallel','report','take-home','room-event','substitution','human-reference','cycles'].includes(suffix.slice(0,-2)) ? [1] : [1,2];
      for (const step of steps) {
        const name = suffix.slice(0, -1) + step;
        const frame = readArt(deck.id + '-' + name, prompts);
        if (!frame?.alt) throw new Error('Missing comparison frame ' + name);
        earlier.push({ ...frame, suffix: name, description: frame.alt });
      }
    }
    deck.studyArt.set(index, { ...art, suffix, description, earlier });
  }
}

function matrixTable(rows) {
  const [labels, ...values] = rows.map(row => row.split('|'));
  return `<table><thead><tr>${labels.map(value => `<th scope="col">${h(value)}</th>`).join('')}</tr></thead>
    <tbody>${values.map(([key,...cells]) => `<tr data-mark><th scope="row">${h(key)}</th>${cells.map(value => `<td>${h(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

function plot(label, body) {
  return `<svg role="img" aria-label="${h(label)}" viewBox="0 0 640 310" fill="none" stroke="currentColor" stroke-width="3">${body}</svg>`;
}

function trace(points) {
  return `<polyline points="${points.join(' ')}" stroke="var(--ink-accent)" stroke-width="5" pathLength="1" data-draw stroke-dasharray="1"/>`;
}

function chart(study) {
  if (study.kind === 'waves') {
    const wave = harmonic => Array.from({length:301}, (_, i) => {
      const phase = i * Math.PI / 50;
      return [20 + i * 2, (harmonic ? 239 : 90) - 41 * Math.sin(phase) - harmonic * 14 * Math.sin(3 * phase)];
    });
    return plot('The lower trace adds a third harmonic to the same fundamental tone.',
      '<path opacity=".4" d="M20 90H620M20 239H620"/><text x="20" y="27">A</text><text x="20" y="177">B</text>' +
      trace(wave(0)) + trace(wave(1)));
  }
  if (study.kind === 'curve') {
    const values = Array.from({length:11}, (_, year) => [40 + year*55, 257 - (100 * 1.1 ** year - 100) * 1.24]);
    return plot('One hundred dollars grows to 133 dollars and 10 cents in three years and 259 dollars and 37 cents in ten years.',
      '<path opacity=".4" d="M40 45V258H600M205 215V258M590 60V258"/>' + trace(values) +
      '<text x="30" y="292">Year 0</text><text x="175" y="292">Year 3</text><text x="505" y="292">Year 10</text><text x="135" y="188">$133.10</text><text x="476" y="42">$259.37</text>');
  }
  return plot('A pedestrian must walk south to the crossing before returning north to the grocery.',
    '<path opacity=".14" stroke-width="66" d="M320 0V310M0 224H640"/><path opacity=".5" stroke-dasharray="7 8" d="M320 0V310M0 224H640"/>' +
    trace(['60,95','249,95','249,210','389,210','389,95','580,95']) +
    '<circle cx="60" cy="95" r="8"/><circle cx="580" cy="95" r="8"/><text x="35" y="64">Library</text><text x="485" y="64">Grocery</text><text x="195" y="278">Pedestrian crossing</text>');
}

// The values match the illustrated examples in the named sequence assets.
const quantitativePlates = {
  'waiting-time-3': { rows: ['Hands-on work|4 h', 'Waiting for review|96 h'] },
  'commitments-3': { plot: 'mix', rows: ['Initial checks|48%', 'Follow-on reserve|37%', 'Expenses and fees|15%', 'Illustrative commitments|100%'] },
  'rent-3': { plot: 'mix', rows: ['Reserved for rent|$900', 'Spendable|$1,500', 'Balance before rent|$2,400'] },
  'offset-3': { plot: 'mix', rows: ['Left support|75 N', 'Right support|25 N', 'Total upward force|100 N'] },
  'splits-3': { plot: 'lap' },
};

function lapChart() {
  const reps = [[15,19,20],[17,19,18]];
  return `<div class="lap-chart">${reps.map((times,i) =>
    `<div><strong>Rep ${i ? 'B' : 'A'}</strong>${times.map((time, segment) =>
      `<span data-mark style="flex:${time}"><small>Segment ${segment+1}</small>${time} s</span>`).join('')}<b>${times.reduce((a,b) => a+b)} s</b></div>`
  ).join('')}<p>Rep B lost two seconds in the first segment and gained them back in the last.</p></div>`;
}

// Use the signed, formatted amounts from the ledger for both labels and geometry.
function ledger(study) {
  const entries = study.rows.map(row => {
    const [label, amount] = row.split('|');
    const unit = amount.endsWith('m') ? 1e6 : amount.endsWith('k') ? 1e3 : 1;
    return {label, amount, value: Number(amount.replace('−', '-').replace(/[$,mk% hN]/g, '')) * unit};
  });
  const bar = (entry, start, span, direction = '') =>
    `<div class="measure" data-direction="${direction}"><dt>${h(entry.label)}</dt>
      <dd><span aria-hidden="true"><i data-bar style="left:${start}%;width:${span}%"></i></span><b>${h(entry.amount)}</b></dd></div>`;
  if (study.plot === 'waterfall') {
    let sum = 0;
    const levels = entries.map(({value}, i) => {
      const total = i === entries.length - 1;
      const from = total ? 0 : sum;
      if (total && sum !== value) throw new Error('Unbalanced cash flow');
      sum = from + value;
      return [Math.min(from, sum), Math.max(from, sum)];
    });
    const peak = Math.max(...levels.flat());
    return `<dl class="cash-bridge">${entries.map(({label, amount, value}, i) => {
      const [low, high] = levels[i];
      return `<div><dt>${h(label)}</dt><dd style="--level:${(value < 0 ? low : high)/peak*100}%;--previous:${(i === entries.length - 1 || value < 0 ? high : low)/peak*100}%"><b style="bottom:${high/peak*100}%">${h(amount)}</b>
        <i data-mark style="bottom:${low/peak*100}%;height:${(high-low)/peak*100}%" data-fall="${value < 0}"></i></dd></div>`;
    }).join('')}</dl>`;
  }
  if (study.plot === 'mix') {
    const total = entries.pop();
    if (entries.reduce((sum, e) => sum + e.value, 0) !== total.value) throw new Error('Unbalanced mix');
    return `<div class="mix-total">${h(total.label)} <b>${h(total.amount)}</b></div>
      <dl class="mix-strip">${entries.map(e => `<div style="flex:${e.value}" data-mark><dt>${h(e.label)}</dt><dd>${h(e.amount)}</dd></div>`).join('')}</dl>`;
  }
  const signed = entries.some(e => e.value < 0);
  const peak = Math.max(...entries.map(e => Math.abs(e.value)));
  return `<dl class="measures" data-signed="${signed}">${entries.map(e => {
    const span = Math.abs(e.value) / peak * (signed ? 50 : 100);
    return bar(e, signed ? 50 - (e.value < 0 ? span : 0) : 0, span, e.value < 0 ? 'loss' : 'gain');
  }).join('')}</dl>`;
}

function seating() {
  return `<div class="seat-plan" role="img" aria-label="27 occupied seats and 9 empty seats out of 36">
    ${Array.from({length:36}, (_, i) => `<i data-filled="${i < 27}"></i>`).join('')}</div>`;
}

function comparison(study) {
  if (study.kind === 'booking') {
    return `<div class="booking-bars" aria-hidden="true">${[2,5,3].map(n => `<i data-bar style="--size:${n*20}%"></i>`).join('')}</div>
      ${matrixTable(['Start time|Noon|2 pm|4 pm','Rooms free|2|5|3'])}`;
  }
  return `<div class="allocation">${['Opening','Illustrative close'].map((name,i) =>
    `<strong>${name}</strong><div>${study.rows.map(row => `<span data-bar style="flex:${row[i+1]}">${row[i+1]}%</span>`).join('')}</div>`
  ).join('')}</div><p>Established holdings · Developing positions · Cash</p>
  <p>Example sale of seven points from developing positions. Four move to established holdings and three to cash.</p>`;
}

function exhibitContent(study, image) {
  const { kind, rows } = study;
  switch (kind) {
    case 'photograph': return `<div class="study-photo" data-panel="${rows[0]}" data-crop="${rows[1]}">${image}</div>`;
    case 'plate': return image + `<p>${h(rows[0])}</p>`;
    case 'matrix': return matrixTable(rows);
    case 'balance': return ledger(study);
    case 'curve':
    case 'waves':
    case 'crossing': return chart(study);
    case 'booking':
    case 'allocation': return comparison(study);
    case 'leaf': return carbon();
    case 'ocean': return '<div class="depth-profile"><details><summary>Check your zones</summary><ol><li>Sunlit surface</li><li>Twilight</li><li>Dark ocean</li></ol></details></div>';
    case 'recall': return '<p>Recall the original words before checking your answer.</p><details><summary>Compare with the first exercise</summary>Lantern · Compass · River</details>';
    case 'type': return [0,1,2].map(() => `<p data-mark>${h(rows[0])}</p>`).join('');
    case 'message': return rows.map(row => `<p data-mark>${h(row)}</p>`).join('');
    default: return `<dl>${rows.map(row => {
      const [term, detail] = row.split('|');
      return `<div data-mark><dt>${h(term)}</dt><dd>${h(detail)}</dd></div>`;
    }).join('')}</dl>`;
  }
}

export function studyFigure(deck, index) {
  const study = studyAt(deck, index);
  if (!study) return '';
  const art = deck.studyArt?.get(index);
  const picture = art => `<img src="/assets/catalog/${deck.slug}-${art.suffix}.${art.extension}" alt="${h(art.description)}" width="${art.width}" height="${art.height}">`;
  let image = art ? picture(art) : '';
  const quantitative = quantitativePlates[art?.suffix];
  if (quantitative) {
    image = (quantitative.plot === 'lap' ? lapChart() : ledger(quantitative)) +
      `<details class="source-plate"><summary>View the original diagram</summary>${image}</details>`;
  } else if (art?.earlier.length) {
    image = `<div class="study-sequence">${[...art.earlier, art].map(frame =>
      `<div data-mark>${picture(frame)}</div>`).join('')}</div>`;
  } else if (art?.extension === 'webp' && study.kind === 'plate') {
    image = `<div class="study-photo" data-crop="floor" data-panel="single">${image}</div>`;
  }
  return `<figure class="study-figure" data-format="${study.kind}">
    <figcaption>${h(study.title)}</figcaption>${deck.id === '097' && index === 11 ? seating() : ''}${exhibitContent(study, image)}
  </figure>`;
}
