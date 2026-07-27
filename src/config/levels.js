// One entry per level, in play order. Every x/y is a fraction of the room —
// 0,0 is the room's top-left corner and 1,1 the bottom-right — so the same
// numbers work at any window size. See constants.js for how a room is sized.
//
// Placing a new item: run the game with ?debug=1 and click anywhere in the
// room; LevelScene logs the fraction under the pointer straight to the
// console, ready to paste in here.
//
// Two things to respect when picking a spot:
//   • Keep y above ~0.20 clear. The checklist strip and the hint/menu buttons
//     are pinned to the top of the *screen*, and an item behind them can't be
//     tapped. Ceilings are off limits; high walls are fine.
//   • Anything sitting on a surface wants its centre a touch below the
//     surface's edge, since the emoji is drawn from its middle.
//
// `floor` is the strip of the room the character may walk on, `playerHeight`
// how tall they stand relative to the room (each room's art is drawn at a
// different scale, so this is per level rather than global).
//
// `foreground` is optional: a transparent PNG of the same aspect ratio drawn
// over the hidden items but *under* the character, so items tucked behind
// furniture are genuinely half-occluded without the character ever vanishing
// behind it.
//
// Labels are kept to one short word wherever possible — the checklist packs
// twelve of them across the top of the screen, and a long one pushes the whole
// strip onto a second row.

export const LEVELS = [
  {
    id: 'kitchen',
    name: 'Kitchen',
    background: 'assets/backgrounds/kitchen_clean.jpg',
    foreground: 'assets/backgrounds/kitchen_clean_01.png',
    floor: { x1: 0.03, x2: 0.97, y1: 0.86, y2: 0.96 },
    playerStart: { x: 0.5 },
    playerHeight: 0.3,
    items: [
      { id: 'banana', emoji: '🍌', label: 'Banana', x: 0.393, y: 0.607, angle: -18 },
      { id: 'spoon', emoji: '🥄', label: 'Spoon', x: 0.76, y: 0.619, angle: 80, size: 0.045 },
      { id: 'sock', emoji: '🧦', label: 'Sock', x: 0.468, y: 0.923, angle: 25 },
      { id: 'mouse', emoji: '🐭', label: 'Mouse', x: 0.3, y: 0.827, size: 0.042 },
      { id: 'keys', emoji: '🔑', label: 'Keys', x: 0.665, y: 0.155, angle: -35, size: 0.045 },
      { id: 'cookie', emoji: '🍪', label: 'Cookie', x: 0.8, y: 0.615, size: 0.045 },
      { id: 'ladybug', emoji: '🐞', label: 'Ladybug', x: 0.15, y: 0.481, size: 0.035 },
      // Just clear of the chair back — the foreground layer would swallow it
      // whole a few hundredths further right.
      { id: 'cap', emoji: '🧢', label: 'Cap', x: 0.635, y: 0.6, angle: -10 },
      { id: 'balloon', emoji: '🎈', label: 'Balloon', x: 0.875, y: 0.185, angle: 12 },
      { id: 'phone', emoji: '📱', label: 'Phone', x: 0.479, y: 0.6, angle: -70, size: 0.045 },
      { id: 'cheese', emoji: '🧀', label: 'Cheese', x: 0.35, y: 0.262, size: 0.045 },
      { id: 'spider', emoji: '🕷️', label: 'Spider', x: 0.953, y: 0.904, size: 0.04 },
    ],
  },
  {
    id: 'bedroom',
    name: 'Bedroom',
    background: 'assets/backgrounds/bedroom_clean.jpg',
    floor: { x1: 0.04, x2: 0.96, y1: 0.91, y2: 0.98 },
    playerStart: { x: 0.2 },
    playerHeight: 0.36,
    items: [
      { id: 'teddy', emoji: '🧸', label: 'Teddy', x: 0.459, y: 0.703, angle: -20, size: 0.05 },
      { id: 'sock', emoji: '🧦', label: 'Sock', x: 0.293, y: 0.952, angle: -30 },
      { id: 'book', emoji: '📕', label: 'Book', x: 0.67, y: 0.716, size: 0.045 },
      { id: 'controller', emoji: '🎮', label: 'Game pad', x: 0.928, y: 0.911, angle: 15, size: 0.045 },
      { id: 'mouse', emoji: '🐭', label: 'Mouse', x: 0.771, y: 0.967, size: 0.04 },
      { id: 'keys', emoji: '🔑', label: 'Keys', x: 0.684, y: 0.591, angle: 40, size: 0.042 },
      { id: 'balloon', emoji: '🎈', label: 'Balloon', x: 0.215, y: 0.235, angle: -14 },
      { id: 'ladybug', emoji: '🐞', label: 'Ladybug', x: 0.146, y: 0.4, size: 0.035 },
      { id: 'cap', emoji: '🧢', label: 'Cap', x: 0.854, y: 0.706, angle: 12 },
      { id: 'phone', emoji: '📱', label: 'Phone', x: 0.908, y: 0.721, angle: 65, size: 0.042 },
      { id: 'cookie', emoji: '🍪', label: 'Cookie', x: 0.369, y: 0.716, size: 0.042 },
      { id: 'spider', emoji: '🕷️', label: 'Spider', x: 0.967, y: 0.23, size: 0.04 },
    ],
  },
  {
    id: 'bathroom',
    name: 'Bathroom',
    background: 'assets/backgrounds/bathroom_clean.png',
    floor: { x1: 0.03, x2: 0.97, y1: 0.93, y2: 0.985 },
    playerStart: { x: 0.5 },
    playerHeight: 0.38,
    items: [
      { id: 'duck', emoji: '🦆', label: 'Duck', x: 0.919, y: 0.862, size: 0.05 },
      { id: 'sock', emoji: '🧦', label: 'Sock', x: 0.055, y: 0.961, angle: 20 },
      { id: 'keys', emoji: '🔑', label: 'Keys', x: 0.15, y: 0.606, angle: -25, size: 0.042 },
      { id: 'ladybug', emoji: '🐞', label: 'Ladybug', x: 0.375, y: 0.24, size: 0.035 },
      { id: 'spider', emoji: '🕷️', label: 'Spider', x: 0.06, y: 0.22, size: 0.04 },
      { id: 'mouse', emoji: '🐭', label: 'Mouse', x: 0.525, y: 0.946, size: 0.04 },
      { id: 'balloon', emoji: '🎈', label: 'Balloon', x: 0.8, y: 0.25, angle: 10 },
      { id: 'cap', emoji: '🧢', label: 'Cap', x: 0.376, y: 0.768, angle: -12 },
      { id: 'phone', emoji: '📱', label: 'Phone', x: 0.88, y: 0.628, angle: 75, size: 0.042 },
      { id: 'cookie', emoji: '🍪', label: 'Cookie', x: 0.653, y: 0.768, size: 0.042 },
      { id: 'soap', emoji: '🧼', label: 'Soap', x: 0.463, y: 0.62, angle: -15, size: 0.042 },
      // Dropped into the cup of toothbrushes already painted on the shelf —
      // the hardest one in the room, and deliberately so.
      { id: 'toothbrush', emoji: '🪥', label: 'Brush', x: 0.265, y: 0.36, angle: 30, size: 0.042 },
    ],
  },
];
