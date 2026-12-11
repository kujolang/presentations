// Schematic illustrations pair with the authored explanation in each exhibit.
const drawings = {
  pipeline: `<path d="M145 76v105m145-105v105m145-105v105M145 130h290"/>
    <rect x="38" y="53" width="150" height="52"/><rect x="215" y="53" width="150" height="52"/><rect x="392" y="53" width="150" height="52"/>
    <path d="M96 181h98m47 0h98m47 0h98" stroke-width="8"/>`,
  compounding: `<path d="M60 186h460M105 31v155" opacity=".5"/>
    <path d="M150 155L287 105L425 50" data-draw pathLength="1" stroke-width="7"/>
    <circle cx="150" cy="155" r="9"/><circle cx="287" cy="105" r="9"/><circle cx="425" cy="50" r="9"/>
    <g class="identity-diagram-label"><text x="140" y="137">$200</text><text x="272" y="87">$220</text><text x="410" y="32">$242</text></g>`,
  bridge: `<path d="M36 180h145m218 0h145M72 106h435M111 108v72m358-72v72M111 109l58-64 60 64 61-64 61 64 60-64 58 64M169 45h242M53 194h474"/>
    <path d="M196 164h191" stroke-dasharray="8 12" opacity=".6"/><path d="M218 150h100l-12-12m12 12-12 12"/>`,
  stop: `<path d="M42 126h172m156 0h167M72 100v51m39-51v51m40-51v51m40-51v51m197-51v51m41-51v51m41-51v51m40-51v51" opacity=".5"/>
    <circle cx="291" cy="126" r="66" stroke-width="6"/><path d="M274 101v51m34-51v51" stroke-width="13"/>`,
  genome: `<path d="M68 51h444M68 111h444M68 171h444" opacity=".42"/>
    <path d="M99 51h145m52 0h161M99 111h49m48 0h261m-314 60h137m74 0h93" stroke-width="17" stroke-linecap="square"/>
    <path d="M139 32v157m147-157v157m65-157v157m106-157v157" stroke-dasharray="5 9" opacity=".3"/>`,
  joint: `<path d="M65 194h450M150 190l125-66 125-1M275 124l41-93 96 28" opacity=".55"/>
    <circle cx="276" cy="124" r="19"/><circle cx="151" cy="190" r="10"/><circle cx="404" cy="122" r="10"/>
    <path d="M341 150a73 73 0 0 0-32-93m0 0 17 8m-17-8 2 20" stroke-width="4"/>
    <path d="M403 106h53l-7 42h-40Z m38 10h17v17h-14"/>`,
  waveform: `<path d="M32 115h516M75 36v153m65-153v153m65-153v153m65-153v153m65-153v153m65-153v153m65-153v153" opacity=".32"/>
    <path d="M32 112C84 4 117 4 167 112s82 107 133 0 84-107 135 0 74 76 112 0" pathLength="1" data-draw stroke-width="5"/>`,
  letterforms: `<path d="M49 170h478M49 68h478" opacity=".4"/><g class="identity-diagram-label identity-type-sample">
    <text x="57" y="171" font-family="Georgia,serif">Aa</text>
    <text x="238" y="171" font-family="Arial,sans-serif">Aa</text>
    <text x="410" y="171" font-family="monospace">Aa</text></g>`,
  motion: `<path d="M71 141h424" stroke-dasharray="5 9" opacity=".5"/>
    <rect x="96" y="105" width="65" height="65" opacity=".27"/><rect x="249" y="105" width="65" height="65" opacity=".55"/>
    <rect x="414" y="105" width="65" height="65" fill="currentColor"/><path d="m461 74 17 14-17 14m-351-14h366"/>`,
  crossing: `<path d="M51 58h476M49 180h480M197 23v174M407 23v174" stroke-width="16" opacity=".3"/>
    <path d="M103 71v93h218V71h123" stroke-width="5" pathLength="1" data-draw/>
    <circle cx="103" cy="71" r="11" fill="var(--paper)"/><circle cx="321" cy="164" r="11" fill="var(--paper)"/><circle cx="444" cy="71" r="11" fill="var(--paper)"/>`,
  load: `<path d="M60 144h459m-379 4-26 39h52Zm298 0-26 39h52Z" stroke-width="5"/>
    <path d="M266 31v98m-14-14 14 14 14-14M140 217v-23m-9 9 9-9 9 9m289 14v-23m-9 9 9-9 9 9" opacity=".75"/>`,
  computing: `<path d="M43 52h149v103H43zM65 82h12m15 0h12m15 0h12m15 0h12m-93 28h12m15 0h12m15 0h12m15 0h12m-93 28h66"/>
    <path d="M235 51h130v90H235zM258 164h84m-42-23v23m113-117h116v33H413zm0 47h116v33H413zm0 47h116v33H413z"/>`,
  feeder: `<path d="M54 128h130m0 0 111-61h167m-278 61 111 58h167m-278-58h198" stroke-width="5"/>
    <circle cx="184" cy="128" r="15" fill="var(--paper)"/><rect x="459" y="48" width="60" height="40"/>
    <rect x="459" y="165" width="60" height="40"/><path d="M389 117h80v21h-80z"/>`,
  track: `<rect x="43" y="49" width="490" height="126" rx="63" stroke-width="4"/>
    <rect x="54" y="60" width="468" height="104" rx="52"/><rect x="66" y="72" width="444" height="80" rx="40"/>
    <path d="M169 49V73m219 78v24m109-38 19 17" stroke-width="6"/><path d="M262 61h98" stroke-width="8"/>`,
};

export function hasDiagram(key) {
  return Object.hasOwn(drawings, key);
}

export function diagram(key) {
  return hasDiagram(key) ? `<svg aria-hidden="true" class="identity-diagram" viewBox="0 0 580 230"
    fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${drawings[key]}</svg>` : '';
}
