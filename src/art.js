import { BOARD, DOGS } from './model.js';

const fallAngles = [-78, 72, -68, 82, -74, 70];

export function boardDefsMarkup() {
  return `
    <linearGradient id="board-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f7ecd9" />
      <stop offset="1" stop-color="#e7d6ba" />
    </linearGradient>
    <linearGradient id="street-wash" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#d6c5aa" />
      <stop offset="0.55" stop-color="#cbb89b" />
      <stop offset="1" stop-color="#bca78a" />
    </linearGradient>
    <linearGradient id="curb-light" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff7e8" />
      <stop offset="1" stop-color="#d5c2a4" />
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#769095" />
      <stop offset="0.45" stop-color="#385b62" />
      <stop offset="1" stop-color="#213e45" />
    </linearGradient>
    <linearGradient id="tree" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#8e9c66" />
      <stop offset="0.5" stop-color="#657c55" />
      <stop offset="1" stop-color="#425f4f" />
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#3e4a49" />
      <stop offset="0.5" stop-color="#70817d" />
      <stop offset="1" stop-color="#2e3a3a" />
    </linearGradient>
    <linearGradient id="lola-fur" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff4dc" />
      <stop offset="0.55" stop-color="#e9cfad" />
      <stop offset="1" stop-color="#c99e78" />
    </linearGradient>
    <linearGradient id="simone-fur" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c57c49" />
      <stop offset="0.55" stop-color="#995432" />
      <stop offset="1" stop-color="#663925" />
    </linearGradient>
    <linearGradient id="bernard-fur" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#55777b" />
      <stop offset="0.52" stop-color="#315a60" />
      <stop offset="1" stop-color="#1f4147" />
    </linearGradient>
    <radialGradient id="heart-glow">
      <stop offset="0" stop-color="#fff" stop-opacity="0.95" />
      <stop offset="0.45" stop-color="#f6c4cf" stop-opacity="0.65" />
      <stop offset="1" stop-color="#c85d74" stop-opacity="0" />
    </radialGradient>
    <pattern id="paving" width="54" height="36" patternUnits="userSpaceOnUse" patternTransform="skewX(-18)">
      <path d="M0 0H54M0 18H54M0 36H54M0 0V18M27 18V36M54 0V18" fill="none" stroke="#8f7d66" stroke-opacity="0.105" stroke-width="1.2" />
    </pattern>
    <filter id="soft-shadow" x="-40%" y="-40%" width="180%" height="200%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur" />
      <feOffset dy="6" result="offset" />
      <feColorMatrix in="offset" type="matrix" values="0 0 0 0 0.22 0 0 0 0 0.16 0 0 0 0 0.12 0 0 0 .28 0" />
      <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="tiny-shadow" x="-60%" y="-60%" width="220%" height="220%">
      <feDropShadow dx="0" dy="3" stdDeviation="2.5" flood-color="#392b22" flood-opacity="0.27" />
    </filter>
    <filter id="impact-blur" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="1.2" />
    </filter>
    <marker id="arrow-lola" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="strokeWidth">
      <path d="M0 0L9 4.5 0 9 2.5 4.5Z" fill="${DOGS.lola.accent}" />
    </marker>
    <marker id="arrow-simone" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="strokeWidth">
      <path d="M0 0L9 4.5 0 9 2.5 4.5Z" fill="${DOGS.simone.accent}" />
    </marker>
    <marker id="arrow-bernard" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto" markerUnits="strokeWidth">
      <path d="M0 0L10 5 0 10 2.4 5Z" fill="${DOGS.bernard.accent}" />
    </marker>
  `;
}

function walkerMarkup() {
  return `
    <g class="walker" transform="translate(${BOARD.walker.x} ${BOARD.walker.y})" filter="url(#tiny-shadow)">
      <ellipse cx="0" cy="25" rx="44" ry="15" fill="#4c3b30" opacity="0.17" />
      <path d="M-27 17C-29-15-20-47-3-55 15-45 25-17 22 18 10 28-13 29-27 17Z" fill="#7d5361" />
      <path d="M-19 9C-19-15-12-37-2-44 10-36 16-15 15 10 5 17-9 17-19 9Z" fill="#945f70" opacity="0.7" />
      <path d="M-22 17L-29 39M17 17L24 39" stroke="#4d4440" stroke-width="9" stroke-linecap="round" />
      <path d="M-30 40L-16 40M24 40L38 40" stroke="#2d3334" stroke-width="8" stroke-linecap="round" />
      <path d="M-24-24C-40-8-42 8-34 21M18-24C34-8 37 8 31 21" fill="none" stroke="#b98a72" stroke-width="10" stroke-linecap="round" />
      <circle cx="-1" cy="-67" r="23" fill="#c98a67" />
      <path d="M-24-72C-17-96 13-102 26-76 15-88-8-88-24-72Z" fill="#3c2c2b" />
      <path d="M-24-72C-13-77-2-70 1-57-8-53-18-58-24-72Z" fill="#3c2c2b" />
      <path d="M-7-65Q0-60 7-65" fill="none" stroke="#8b5441" stroke-width="2" stroke-linecap="round" />
      <g class="leash-handle">
        <path d="M-12-12C-5-21 8-20 15-10 8-2-4-1-12-12Z" fill="none" stroke="#382e2a" stroke-width="5" />
        <circle cx="2" cy="-11" r="4" fill="#d2a35c" />
      </g>
    </g>
  `;
}

function foodMarkup() {
  return `
    <g class="food-target" transform="translate(${BOARD.food.x} ${BOARD.food.y})" filter="url(#tiny-shadow)">
      <ellipse cx="0" cy="20" rx="34" ry="12" fill="#513b2f" opacity="0.18" />
      <path d="M-28 14C-25-8-18-23-4-29 15-25 27-8 27 15 12 25-13 25-28 14Z" fill="#d2a457" />
      <path d="M-16-22C-13-42-3-49 9-42 18-34 15-23 10-16" fill="#f2d6a1" stroke="#a06d3d" stroke-width="4" stroke-linecap="round" />
      <path d="M-14-8C-2-18 12-16 20-5" fill="none" stroke="#b16a42" stroke-width="5" stroke-linecap="round" />
      <path d="M-12 5Q0-5 13 5" fill="none" stroke="#fff4d5" stroke-width="4" stroke-linecap="round" />
      <circle cx="-9" cy="-4" r="2.5" fill="#6a4631" />
      <circle cx="7" cy="-7" r="2.5" fill="#6a4631" />
      <text x="0" y="39" text-anchor="middle" fill="#624938" font-size="12" font-weight="800" letter-spacing="1.6">CROQUETTES</text>
    </g>
  `;
}

export function environmentMarkup() {
  return `
    <rect width="1000" height="620" rx="26" fill="url(#board-sky)" />
    <path d="M0 110H1000V620H0Z" fill="#eadbc2" />
    <path d="M160 620L350 620 875 0 675 0Z" fill="url(#street-wash)" />
    <path d="M160 620L350 620 875 0 675 0Z" fill="url(#paving)" opacity="0.75" />
    <path d="M144 620L160 620 675 0 653 0Z" fill="url(#curb-light)" />
    <path d="M350 620L371 620 897 0 875 0Z" fill="#a99477" opacity="0.75" />
    <path d="M160 620L350 620" stroke="#fff7e9" stroke-opacity="0.55" stroke-width="3" />

    <g class="building" filter="url(#soft-shadow)">
      <path d="M0 0H1000V104L0 139Z" fill="#8d625b" />
      <path d="M0 0H1000V35L0 57Z" fill="#644844" opacity="0.55" />
      <path d="M0 92L1000 57V113L0 148Z" fill="#c7977e" />
      <path d="M650 73L960 62 956 132 640 142Z" fill="#f0d8b9" />
      <path d="M677 76L924 68 921 124 669 133Z" fill="url(#glass)" />
      <path d="M667 70L933 61 942 86 659 96Z" fill="#f3ead8" />
      <path d="M667 70L706 69 700 95 659 96ZM746 67L785 66 780 92 740 93ZM825 64L864 63 860 89 820 90ZM904 61L933 61 942 86 899 87Z" fill="#bd5f55" />
      <text x="796" y="111" text-anchor="middle" class="shop-sign">CHEZ BERNADETTE</text>
      <path d="M75 102L266 95 262 145 69 152Z" fill="#425f60" />
      <path d="M88 109L250 104 247 136 84 142Z" fill="#91a4a0" opacity="0.56" />
      <text x="169" y="130" text-anchor="middle" fill="#f9eedc" font-size="17" font-weight="800" letter-spacing="2">LE TOILETTEUR</text>
    </g>

    <g class="park-cluster" filter="url(#tiny-shadow)">
      <ellipse cx="95" cy="227" rx="70" ry="31" fill="#7b7657" opacity="0.18" />
      <path d="M65 225C42 199 49 162 76 150 78 119 112 106 133 128 159 120 183 141 177 169 198 190 180 220 151 222 132 241 87 244 65 225Z" fill="url(#tree)" />
      <path d="M110 196C110 226 106 248 100 268" stroke="#74503a" stroke-width="16" stroke-linecap="round" />
      <path d="M44 275C91 256 139 257 187 273L176 306C130 294 87 294 53 309Z" fill="#a06646" />
      <path d="M51 278C91 267 137 268 179 278" fill="none" stroke="#d7a26d" stroke-width="5" opacity="0.7" />
      <circle cx="70" cy="278" r="7" fill="#d6c47a" /><circle cx="96" cy="272" r="6" fill="#d08a67" />
      <circle cx="129" cy="274" r="7" fill="#e1c8a0" /><circle cx="157" cy="280" r="6" fill="#b45f5f" />
    </g>

    <g class="cafe-cluster" filter="url(#tiny-shadow)">
      <ellipse cx="905" cy="355" rx="74" ry="26" fill="#594436" opacity="0.15" />
      <path d="M846 347H956L943 372H858Z" fill="#8b6650" />
      <path d="M866 371L858 417M936 371L944 417" stroke="#4c4a43" stroke-width="7" stroke-linecap="round" />
      <path d="M862 333H942" stroke="#e5c493" stroke-width="13" stroke-linecap="round" />
      <path d="M877 333V319M927 333V319" stroke="#5b4d43" stroke-width="5" />
      <circle cx="876" cy="313" r="12" fill="#d18a60" /><circle cx="928" cy="313" r="12" fill="#78926b" />
      <path d="M824 292V394" stroke="url(#metal)" stroke-width="9" />
      <path d="M803 294Q824 258 845 294Z" fill="#3f5555" />
      <circle cx="824" cy="293" r="8" fill="#f4d6a0" />
    </g>

    <g opacity="0.48">
      <path d="M87 471C104 454 128 453 146 469" fill="none" stroke="#9f8d72" stroke-width="3" stroke-linecap="round" />
      <path d="M879 492C899 477 925 478 944 495" fill="none" stroke="#9f8d72" stroke-width="3" stroke-linecap="round" />
      <path d="M597 147l15-9M620 128l13-7M206 385l13-8" stroke="#9f8d72" stroke-width="3" stroke-linecap="round" />
    </g>

    ${foodMarkup()}
    ${walkerMarkup()}
  `;
}

function accessoryMarkup(pedestrian) {
  switch (pedestrian.variant % 6) {
    case 0:
      return `<path d="M-17-33Q0-47 18-32" fill="none" stroke="#c99f60" stroke-width="5" stroke-linecap="round" />`;
    case 1:
      return `<path d="M-20-31H20" stroke="#263b44" stroke-width="4" /><path d="M-13-33Q0-47 13-33" fill="#3e5660" />`;
    case 2:
      return `<path d="M-18-17Q0-4 18-17" fill="none" stroke="#f0c58d" stroke-width="6" stroke-linecap="round" />`;
    case 3:
      return `<circle cx="-8" cy="-26" r="6" fill="none" stroke="#5d5147" stroke-width="2.5" /><circle cx="8" cy="-26" r="6" fill="none" stroke="#5d5147" stroke-width="2.5" /><path d="M-2-26H2" stroke="#5d5147" stroke-width="2" />`;
    case 4:
      return `<path d="M-20-26Q0-50 21-25" fill="#563d4d" /><circle cx="20" cy="-28" r="5" fill="#d8b05c" />`;
    default:
      return `<path d="M-15-36Q0-44 17-34L13-25H-13Z" fill="#6e513d" />`;
  }
}

export function pedestrianMarkup(pedestrian) {
  const angle = fallAngles[pedestrian.variant % fallAngles.length];
  const mirror = pedestrian.variant % 2 === 0 ? 1 : -1;
  const coatPath = pedestrian.variant % 3 === 0
    ? 'M-16-10C-24 5-25 28-19 39 0 48 18 43 23 37 25 18 19-3 13-12Z'
    : 'M-15-10C-23 3-20 30-14 40 0 45 16 44 21 35 22 15 17-5 12-13Z';

  return `
    <g class="pedestrian" data-ped="${pedestrian.id}" style="transform:translate(${pedestrian.x}px, ${pedestrian.y}px); --fall-rotation:${angle}deg">
      <title>${pedestrian.name}</title>
      <ellipse class="ped-position-tile" cx="0" cy="28" rx="35" ry="20" />
      <g class="ped-body" style="--mirror:${mirror}">
        <ellipse class="ped-shadow" cx="0" cy="29" rx="24" ry="9" />
        <path d="M-8 30L-10 54M10 30L13 54" stroke="#4a4744" stroke-width="8" stroke-linecap="round" />
        <path d="M-17 55L-5 55M11 55L24 55" stroke="#32383a" stroke-width="7" stroke-linecap="round" />
        <path d="${coatPath}" fill="${pedestrian.coat}" />
        <path d="M-12-4C-4 2 10 1 16-6" fill="none" stroke="#fff" stroke-opacity="0.18" stroke-width="4" stroke-linecap="round" />
        <path d="M-16-3C-30 8-30 23-24 34M15-4C29 7 29 23 23 34" fill="none" stroke="${pedestrian.skin}" stroke-width="8" stroke-linecap="round" />
        <path d="M${mirror > 0 ? 22 : -22} 9Q${mirror > 0 ? 35 : -35} 18 ${mirror > 0 ? 30 : -30} 38" fill="none" stroke="${pedestrian.bag}" stroke-width="5" stroke-linecap="round" />
        <path d="M${mirror > 0 ? 20 : -38} 20C${mirror > 0 ? 37 : -20} 15 ${mirror > 0 ? 43 : -14} 27 ${mirror > 0 ? 36 : -20} 42H${mirror > 0 ? 21 : -39}Z" fill="${pedestrian.bag}" />
        <circle cx="0" cy="-26" r="18" fill="${pedestrian.skin}" />
        <path d="M-18-29C-17-47 16-51 20-27 10-35-2-38-18-29Z" fill="${pedestrian.hair}" />
        <path d="M-17-28C-19-18-14-10-8-7" fill="none" stroke="${pedestrian.hair}" stroke-width="5" stroke-linecap="round" />
        <circle cx="-6" cy="-26" r="1.8" fill="#342a27" /><circle cx="6" cy="-26" r="1.8" fill="#342a27" />
        <path d="M-4-18Q0-15 5-18" fill="none" stroke="#8e5847" stroke-width="1.8" stroke-linecap="round" />
        ${accessoryMarkup(pedestrian)}
      </g>
      <g class="ped-check" transform="translate(25 -35)">
        <circle r="12" />
        <path d="M-5 0l4 4 7-9" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    </g>
  `;
}

function lolaBoardArt() {
  return `
    <ellipse class="dog-ground-shadow" cx="0" cy="18" rx="31" ry="12" />
    <g class="dog-body dog-body-lola">
      <path d="M-23 13C-31-5-20-22 1-24 20-24 31-9 25 10 15 24-10 27-23 13Z" fill="url(#lola-fur)" />
      <path d="M-21 4C-33-6-38-19-29-28-20-27-16-16-14-7" fill="none" stroke="#d2ac86" stroke-width="10" stroke-linecap="round" />
      <path d="M17-9C27-24 44-19 42-5 40 7 28 10 22 7" fill="url(#lola-fur)" />
      <path d="M22-13C29-29 48-25 47-9 38-14 31-13 22-13Z" fill="#c2916d" />
      <circle cx="31" cy="-6" r="2.7" fill="#2f2928" />
      <path d="M39-1q5 3 8-1" fill="none" stroke="#5a3e35" stroke-width="2.6" stroke-linecap="round" />
      <path d="M13-4Q22 4 29 5" fill="none" stroke="#c85d74" stroke-width="5" stroke-linecap="round" />
      <path d="M-13 17v13M10 18v13" stroke="#c39874" stroke-width="8" stroke-linecap="round" />
      <path d="M-16 31h9M8 31h10" stroke="#6d5244" stroke-width="5" stroke-linecap="round" />
    </g>
  `;
}

function simoneBoardArt() {
  return `
    <ellipse class="dog-ground-shadow" cx="0" cy="19" rx="34" ry="12" />
    <g class="dog-body dog-body-simone">
      <path d="M-26 12C-32-8-18-23 6-23 29-21 34-4 25 14 11 25-12 25-26 12Z" fill="url(#simone-fur)" />
      <path d="M-23 0C-39-8-43-22-32-28-22-24-17-14-15-5" fill="none" stroke="#74402a" stroke-width="9" stroke-linecap="round" />
      <path d="M17-9C30-24 49-16 45 2 41 13 28 13 21 7" fill="#a95f38" />
      <path d="M21-15L28-33 37-16M35-14L47-29 47-7" fill="#74402a" />
      <circle cx="34" cy="-4" r="2.7" fill="#211f20" />
      <path d="M43 1l7 2-7 4" fill="#352620" />
      <path d="M18 4H36" stroke="#e4c58c" stroke-width="4" stroke-linecap="round" />
      <path d="M-14 18v13M11 18v13" stroke="#7e452e" stroke-width="8" stroke-linecap="round" />
      <path d="M-17 31h10M8 31h11" stroke="#4d332a" stroke-width="5" stroke-linecap="round" />
    </g>
  `;
}

function bernardBoardArt() {
  return `
    <ellipse class="dog-ground-shadow" cx="0" cy="23" rx="45" ry="15" />
    <g class="dog-body dog-body-bernard">
      <path d="M-37 16C-43-12-25-31 9-32 40-29 51-6 38 20 20 34-20 35-37 16Z" fill="url(#bernard-fur)" />
      <path d="M-33 1C-51-8-58-25-46-34-32-31-26-18-24-7" fill="none" stroke="#24484d" stroke-width="13" stroke-linecap="round" />
      <path d="M23-15C38-34 61-24 60-3 57 14 41 18 30 10" fill="#f0dec3" />
      <path d="M26-20C35-39 53-37 58-22 47-26 38-22 26-20Z" fill="#254b50" />
      <path d="M48-7C59-10 66-3 61 7 54 14 43 9 40 4Z" fill="#c58a68" />
      <circle cx="43" cy="-10" r="3.1" fill="#1d2324" />
      <path d="M58 2l8 4-8 5" fill="#232526" />
      <path d="M13-2Q28 8 39 9" fill="none" stroke="#d4a154" stroke-width="6" stroke-linecap="round" />
      <circle cx="22" cy="3" r="4" fill="#f2d38d" />
      <path d="M-20 23v15M18 23v15" stroke="#24474c" stroke-width="11" stroke-linecap="round" />
      <path d="M-24 39h14M14 39h15" stroke="#1f3437" stroke-width="7" stroke-linecap="round" />
    </g>
  `;
}

export function dogBoardMarkup(id) {
  const start = BOARD.dogStarts[id];
  const art = id === 'lola' ? lolaBoardArt() : id === 'simone' ? simoneBoardArt() : bernardBoardArt();
  return `
    <g class="dog dog-${id}" data-dog="${id}" style="transform:translate(${start.x}px, ${start.y}px)">
      <title>${DOGS[id].name}, ${DOGS[id].role}</title>
      ${art}
      <g class="dog-order-badge" transform="translate(0 -55)">
        <circle r="15" fill="${DOGS[id].accent}" />
        <text x="0" y="5" text-anchor="middle" fill="#fff" font-size="13" font-weight="900">1</text>
      </g>
    </g>
  `;
}

export function leashMarkup(id) {
  const start = BOARD.dogStarts[id];
  return `
    <path
      class="leash leash-${id}"
      data-leash="${id}"
      d="M${BOARD.walker.x} ${BOARD.walker.y - 10} Q${(BOARD.walker.x + start.x) / 2} ${BOARD.walker.y - 52} ${start.x} ${start.y + 5}"
      fill="none"
      stroke="${DOGS[id].accent}"
      stroke-width="5"
      stroke-linecap="round"
    />
  `;
}

function lolaPortrait() {
  return `
    <svg class="dog-portrait-svg" viewBox="0 0 120 100" aria-hidden="true">
      <ellipse cx="60" cy="85" rx="40" ry="10" fill="#4a362c" opacity="0.12" />
      <path d="M28 72C18 42 34 17 65 15 94 18 107 43 94 74 75 92 43 91 28 72Z" fill="url(#lola-fur)" />
      <path d="M34 42C12 30 9 6 26 4 43 9 45 29 43 42" fill="#c89b76" />
      <path d="M81 37C92 13 117 15 114 39 111 58 92 58 82 51" fill="#efd6b5" />
      <path d="M86 33C96 12 116 17 114 37 104 30 95 30 86 33Z" fill="#b98261" />
      <circle cx="99" cy="40" r="4" fill="#292527" />
      <path d="M108 48q6 4 10-1" fill="none" stroke="#5b3b31" stroke-width="4" stroke-linecap="round" />
      <path d="M72 49Q84 58 95 57" fill="none" stroke="#c85d74" stroke-width="8" stroke-linecap="round" />
      <path d="M35 73Q58 84 84 70" fill="none" stroke="#fff7e7" stroke-opacity="0.45" stroke-width="7" stroke-linecap="round" />
    </svg>
  `;
}

function simonePortrait() {
  return `
    <svg class="dog-portrait-svg" viewBox="0 0 120 100" aria-hidden="true">
      <ellipse cx="59" cy="86" rx="42" ry="10" fill="#4a362c" opacity="0.12" />
      <path d="M24 73C17 41 36 18 67 18 98 20 109 48 92 76 71 91 40 90 24 73Z" fill="url(#simone-fur)" />
      <path d="M27 38L34 5 51 33M75 32L98 7 99 46" fill="#6c3a28" />
      <path d="M73 38C89 20 114 29 111 53 106 70 86 72 74 61" fill="#a95e38" />
      <circle cx="92" cy="45" r="4" fill="#202022" />
      <path d="M106 51l11 5-10 6" fill="#33251f" />
      <path d="M76 58H99" stroke="#e4c58c" stroke-width="6" stroke-linecap="round" />
      <path d="M30 72Q55 84 83 72" fill="none" stroke="#d38b5a" stroke-opacity="0.6" stroke-width="6" stroke-linecap="round" />
    </svg>
  `;
}

function bernardPortrait() {
  return `
    <svg class="dog-portrait-svg" viewBox="0 0 120 100" aria-hidden="true">
      <ellipse cx="59" cy="88" rx="46" ry="10" fill="#4a362c" opacity="0.12" />
      <path d="M15 75C10 37 31 13 68 14 105 17 119 47 101 79 77 96 36 95 15 75Z" fill="url(#bernard-fur)" />
      <path d="M20 40C2 25 5 3 22 4 41 10 43 31 38 44" fill="#203f44" />
      <path d="M70 36C86 13 115 22 115 50 112 73 87 75 73 61" fill="#f0dec3" />
      <path d="M75 31C85 9 108 14 114 33 99 27 88 30 75 31Z" fill="#23494f" />
      <path d="M92 48C108 42 119 54 113 66 103 78 87 69 86 60Z" fill="#c58a68" />
      <circle cx="91" cy="42" r="4" fill="#1e2324" />
      <path d="M108 57l10 5-9 7" fill="#232526" />
      <path d="M56 54Q72 65 85 64" fill="none" stroke="#d4a154" stroke-width="8" stroke-linecap="round" />
      <circle cx="67" cy="59" r="5" fill="#f2d38d" />
    </svg>
  `;
}

export function dogPortraitMarkup(id) {
  if (id === 'lola') return lolaPortrait();
  if (id === 'simone') return simonePortrait();
  return bernardPortrait();
}

export function actionBadgeMarkup(id, index, x, y) {
  const dog = DOGS[id];
  return `
    <g class="action-badge action-badge-${id}" transform="translate(${x} ${y})">
      <circle r="18" fill="${dog.accent}" />
      <text x="0" y="5" text-anchor="middle" fill="#fff" font-size="13" font-weight="900">${index + 1}</text>
    </g>
  `;
}
