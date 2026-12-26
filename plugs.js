'use strict';

// Precision architectural SVG socket diagrams for all 15 IEC world plug types (A-O).
// Pure geometric data — zero external assets, zero user-input interpolation.
const SOCKET_SHAPES = {
  // Two parallel vertical flat slots (left slightly taller = polarized neutral)
  A: [
    ['rect', { x: 24.5, y: 27, width: 5.5, height: 26, rx: 1.5, class: 'pin-hole' }],
    ['rect', { x: 50,   y: 29, width: 5.5, height: 22, rx: 1.5, class: 'pin-hole' }]
  ],
  // Parallel flat slots + round/U bottom ground hole
  B: [
    ['rect', { x: 24.5, y: 21, width: 5.5, height: 23, rx: 1.5, class: 'pin-hole' }],
    ['rect', { x: 50,   y: 23, width: 5.5, height: 19, rx: 1.5, class: 'pin-hole' }],
    ['path', { d: 'M34,54 v4 a6,6 0 0 0 12,0 v-4 a6,6 0 0 0 -12,0 z', class: 'pin-earth' }]
  ],
  // Two horizontal round 4mm holes (Europlug)
  C: [
    ['circle', { cx: 26, cy: 40, r: 5, class: 'pin-hole' }],
    ['circle', { cx: 54, cy: 40, r: 5, class: 'pin-hole' }]
  ],
  // Three round holes in triangle (top larger earth)
  D: [
    ['circle', { cx: 40, cy: 23, r: 6.5, class: 'pin-earth' }],
    ['circle', { cx: 25, cy: 52, r: 4.8, class: 'pin-hole' }],
    ['circle', { cx: 55, cy: 52, r: 4.8, class: 'pin-hole' }]
  ],
  // French: two round holes + protruding brass earth pin
  E: [
    ['circle', { cx: 40, cy: 22, r: 5.8, class: 'pin-earth-protrude' }],
    ['circle', { cx: 40, cy: 22, r: 2.2, class: 'pin-earth-core' }],
    ['circle', { cx: 25, cy: 45, r: 5.2, class: 'pin-hole' }],
    ['circle', { cx: 55, cy: 45, r: 5.2, class: 'pin-hole' }]
  ],
  // Schuko: two round holes + top/bottom grounding clips
  F: [
    ['rect', { x: 34, y: 12.5, width: 12, height: 6, rx: 1.2, class: 'pin-clip' }],
    ['rect', { x: 34, y: 61.5, width: 12, height: 6, rx: 1.2, class: 'pin-clip' }],
    ['circle', { cx: 25, cy: 40, r: 5.2, class: 'pin-hole' }],
    ['circle', { cx: 55, cy: 40, r: 5.2, class: 'pin-hole' }],
    ['line', { x1: 14, y1: 35, x2: 14, y2: 45, class: 'pin-notch' }],
    ['line', { x1: 66, y1: 35, x2: 66, y2: 45, class: 'pin-notch' }]
  ],
  // UK BS 1363: three rectangular blade slots
  G: [
    ['rect', { x: 36, y: 16, width: 8, height: 15, rx: 1, class: 'pin-earth' }],
    ['rect', { x: 16, y: 47, width: 16, height: 7.5, rx: 1, class: 'pin-hole' }],
    ['rect', { x: 48, y: 47, width: 16, height: 7.5, rx: 1, class: 'pin-hole' }]
  ],
  // Israel SI 32: Y-shaped / angled combo slots
  H: [
    ['rect', { x: 20, y: 27, width: 12, height: 6, rx: 2.5, transform: 'rotate(24 26 30)', class: 'pin-hole' }],
    ['rect', { x: 48, y: 27, width: 12, height: 6, rx: 2.5, transform: 'rotate(-24 54 30)', class: 'pin-hole' }],
    ['rect', { x: 37, y: 48, width: 6, height: 13, rx: 2.5, class: 'pin-earth' }]
  ],
  // Australia / NZ / China: inverted V flat blades + bottom vertical earth
  I: [
    ['rect', { x: 21, y: 25, width: 14, height: 5, rx: 1, transform: 'rotate(-55 28 27.5)', class: 'pin-hole' }],
    ['rect', { x: 45, y: 25, width: 14, height: 5, rx: 1, transform: 'rotate(55 52 27.5)', class: 'pin-hole' }],
    ['rect', { x: 37.3, y: 48, width: 5.4, height: 15, rx: 1, class: 'pin-earth' }]
  ],
  // Switzerland: hexagonal recess + shallow triangle (bottom offset earth)
  J: [
    ['polygon', { points: '17,40 27,21 53,21 63,40 53,59 27,59', class: 'pin-recess' }],
    ['circle', { cx: 26, cy: 36, r: 4.5, class: 'pin-hole' }],
    ['circle', { cx: 54, cy: 36, r: 4.5, class: 'pin-hole' }],
    ['circle', { cx: 40, cy: 50, r: 4.5, class: 'pin-earth' }]
  ],
  // Denmark: two round holes + smiling U-shaped earth hole below
  K: [
    ['circle', { cx: 26, cy: 32, r: 5, class: 'pin-hole' }],
    ['circle', { cx: 54, cy: 32, r: 5, class: 'pin-hole' }],
    ['path', { d: 'M33,49 h14 v3 a7,7 0 0 1 -14,0 z', class: 'pin-earth' }]
  ],
  // Italy: three round holes inline horizontally
  L: [
    ['circle', { cx: 20, cy: 40, r: 5, class: 'pin-hole' }],
    ['circle', { cx: 40, cy: 40, r: 4.8, class: 'pin-earth' }],
    ['circle', { cx: 60, cy: 40, r: 5, class: 'pin-hole' }]
  ],
  // South Africa BS 546 (15A): three large round holes in wide triangle
  M: [
    ['circle', { cx: 40, cy: 20, r: 8.2, class: 'pin-earth' }],
    ['circle', { cx: 22, cy: 53, r: 6.4, class: 'pin-hole' }],
    ['circle', { cx: 58, cy: 53, r: 6.4, class: 'pin-hole' }]
  ],
  // Brazil / IEC 60906-1: shallow triangle in compact hex recess
  N: [
    ['polygon', { points: '17,40 28,23 52,23 63,40 52,57 28,57', class: 'pin-recess' }],
    ['circle', { cx: 27, cy: 41, r: 4.6, class: 'pin-hole' }],
    ['circle', { cx: 53, cy: 41, r: 4.6, class: 'pin-hole' }],
    ['circle', { cx: 40, cy: 32, r: 4.6, class: 'pin-earth' }]
  ],
  // Thailand TIS 166: two round holes + centered top earth hole
  O: [
    ['circle', { cx: 40, cy: 25, r: 4.8, class: 'pin-earth' }],
    ['circle', { cx: 25, cy: 47, r: 5.2, class: 'pin-hole' }],
    ['circle', { cx: 55, cy: 47, r: 5.2, class: 'pin-hole' }]
  ]
};

function createSocketSVG(type, size = 64) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 80 80');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'socket-svg');

  const plate = document.createElementNS(ns, 'rect');
  plate.setAttribute('x', '5');
  plate.setAttribute('y', '5');
  plate.setAttribute('width', '70');
  plate.setAttribute('height', '70');
  plate.setAttribute('rx', '16');
  plate.setAttribute('class', 'plate-outer');
  svg.appendChild(plate);

  const isCircle = ['C', 'D', 'E', 'F', 'K', 'M', 'O'].includes(type);
  const well = document.createElementNS(ns, isCircle ? 'circle' : 'rect');
  if (isCircle) {
    well.setAttribute('cx', '40');
    well.setAttribute('cy', '40');
    well.setAttribute('r', '28.5');
  } else {
    well.setAttribute('x', '11');
    well.setAttribute('y', '11');
    well.setAttribute('width', '58');
    well.setAttribute('height', '58');
    well.setAttribute('rx', '11');
  }
  well.setAttribute('class', 'plate-well');
  svg.appendChild(well);

  const shapes = SOCKET_SHAPES[type] || SOCKET_SHAPES.C;
  for (const [tag, attrs] of shapes) {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    svg.appendChild(node);
  }
  return svg;
}

if (typeof module !== 'undefined') {
  module.exports = { SOCKET_SHAPES };
}
