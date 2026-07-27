// The three sheets are lifted straight from friendsslaythedragon: 256×256 with
// 16 poses in a 4×4 grid, so 64×64 frames numbered left→right, top→bottom.
// The frame ranges are the ones that repo already uses for each character —
// they don't share a layout, so each one is listed explicitly.
//
// Every pose faces the camera; left/right is done with flipX.

export const CHARACTERS = [
  { key: 'conrad', label: 'Conrad', walk: { start: 0, end: 3 }, idle: 14 },
  { key: 'carter', label: 'Carter', walk: { start: 0, end: 7 }, idle: 15 },
  { key: 'callum', label: 'Callum', walk: { start: 1, end: 6 }, idle: 0 },
];

export const FRAME_SIZE = 64;
export const WALK_FRAME_RATE = 8;

export const sheetKey = (key) => `sheet-${key}`;
export const walkAnim = (key) => `${key}-walk`;
export const idleAnim = (key) => `${key}-idle`;
