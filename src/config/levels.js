// One entry per level, in play order. Every x/y is a fraction of the room —
// 0,0 is the room's top-left corner and 1,1 the bottom-right — so the same
// numbers work at any window size. See constants.js for how a room is sized.
//
// Placing a new item: run the game with ?debug=1 and click anywhere in the
// room; LevelScene logs the fraction under the pointer straight to the
// console, ready to paste in here.
//
// Two things to respect when picking a spot:
//   • Keep y above ~0.20 clear. The checklist strip and the Rooms button are
//     pinned to the top of the *screen*, and an item behind them can't be
//     tapped. Ceilings are off limits; high walls are fine.
//   • Anything sitting on a surface wants its centre a touch below the
//     surface's edge, since the emoji is drawn from its middle.
//
// `decoys` are look-alikes: they are drawn exactly like the real items but are
// not on the checklist and can't be collected, so a red book is not the red
// book you're after and a hamster is not the mouse. They're what keeps the
// hunt honest now that the icons are big enough to spot easily — the checklist
// shows the exact emoji, so telling them apart is always fair. Keep a decoy a
// little way from its twin: overlapping the real thing turns a test of looking
// into a coin flip. (A real item always wins a tie anyway, so the near misses
// stay forgiving.)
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
      { id: 'spoon', emoji: '🥄', label: 'Spoon', x: 0.76, y: 0.619, angle: 80, size: 0.053 },
      { id: 'sock', emoji: '🧦', label: 'Sock', x: 0.468, y: 0.923, angle: 25 },
      { id: 'mouse', emoji: '🐭', label: 'Mouse', x: 0.3, y: 0.827, size: 0.05 },
      // On the fridge door rather than its top: the old spot cleared the
      // checklist at desktop widths, but the strip wraps to two rows on a
      // narrower window and swallowed it.
      { id: 'keys', emoji: '🔑', label: 'Keys', x: 0.7, y: 0.26, angle: -35, size: 0.053 },
      { id: 'cookie', emoji: '🍪', label: 'Cookie', x: 0.8, y: 0.615, size: 0.053 },
      { id: 'ladybug', emoji: '🐞', label: 'Ladybug', x: 0.15, y: 0.481, size: 0.042 },
      // Just clear of the chair back — the foreground layer would swallow it
      // whole a few hundredths further left.
      { id: 'cap', emoji: '🧢', label: 'Cap', x: 0.635, y: 0.6, angle: -10 },
      { id: 'balloon', emoji: '🎈', label: 'Balloon', x: 0.875, y: 0.235, angle: 12 },
      { id: 'phone', emoji: '📱', label: 'Phone', x: 0.479, y: 0.6, angle: -70, size: 0.053 },
      { id: 'cheese', emoji: '🧀', label: 'Cheese', x: 0.35, y: 0.262, size: 0.053 },
      { id: 'spider', emoji: '🕷️', label: 'Spider', x: 0.953, y: 0.904, size: 0.047 },
    ],
    decoys: [
      { emoji: '🍋', x: 0.315, y: 0.612, angle: 15 }, // not the banana
      { emoji: '🍴', x: 0.72, y: 0.62, angle: -60, size: 0.053 }, // not the spoon
      { emoji: '🧤', x: 0.235, y: 0.9, angle: -20 }, // not the sock
      { emoji: '🐹', x: 0.86, y: 0.905, size: 0.05 }, // not the mouse
      { emoji: '🗝️', x: 0.3, y: 0.263, angle: 25, size: 0.053 }, // not the keys
      { emoji: '🐝', x: 0.09, y: 0.38, size: 0.042 }, // not the ladybug
      { emoji: '🍕', x: 0.565, y: 0.61, size: 0.053 }, // not the cheese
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
      { id: 'teddy', emoji: '🧸', label: 'Teddy', x: 0.459, y: 0.703, angle: -20, size: 0.059 },
      { id: 'sock', emoji: '🧦', label: 'Sock', x: 0.293, y: 0.952, angle: -30 },
      { id: 'book', emoji: '📕', label: 'Book', x: 0.67, y: 0.716, size: 0.053 },
      { id: 'controller', emoji: '🎮', label: 'Game pad', x: 0.928, y: 0.911, angle: 15, size: 0.053 },
      { id: 'mouse', emoji: '🐭', label: 'Mouse', x: 0.771, y: 0.967, size: 0.047 },
      { id: 'keys', emoji: '🔑', label: 'Keys', x: 0.684, y: 0.591, angle: 40, size: 0.05 },
      { id: 'balloon', emoji: '🎈', label: 'Balloon', x: 0.215, y: 0.235, angle: -14 },
      { id: 'ladybug', emoji: '🐞', label: 'Ladybug', x: 0.146, y: 0.4, size: 0.042 },
      { id: 'cap', emoji: '🧢', label: 'Cap', x: 0.854, y: 0.706, angle: 12 },
      { id: 'phone', emoji: '📱', label: 'Phone', x: 0.945, y: 0.725, angle: 65, size: 0.05 },
      { id: 'cookie', emoji: '🍪', label: 'Cookie', x: 0.369, y: 0.716, size: 0.05 },
      { id: 'spider', emoji: '🕷️', label: 'Spider', x: 0.967, y: 0.23, size: 0.047 },
    ],
    decoys: [
      { emoji: '📗', x: 0.545, y: 0.704, size: 0.053 }, // not the red book
      { emoji: '🐻', x: 0.47, y: 0.948, size: 0.053 }, // not the teddy
      { emoji: '🧤', x: 0.2, y: 0.95, angle: 20 }, // not the sock
      { emoji: '🗝️', x: 0.6, y: 0.592, angle: -30, size: 0.05 }, // not the keys
      { emoji: '🐹', x: 0.6, y: 0.962, size: 0.047 }, // not the mouse
      { emoji: '🐝', x: 0.1, y: 0.3, size: 0.042 }, // not the ladybug
      { emoji: '👒', x: 0.76, y: 0.72, angle: -8 }, // not the cap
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
      { id: 'duck', emoji: '🦆', label: 'Duck', x: 0.919, y: 0.862, size: 0.059 },
      { id: 'sock', emoji: '🧦', label: 'Sock', x: 0.055, y: 0.961, angle: 20 },
      { id: 'keys', emoji: '🔑', label: 'Keys', x: 0.15, y: 0.606, angle: -25, size: 0.05 },
      { id: 'ladybug', emoji: '🐞', label: 'Ladybug', x: 0.375, y: 0.24, size: 0.042 },
      { id: 'spider', emoji: '🕷️', label: 'Spider', x: 0.06, y: 0.22, size: 0.047 },
      { id: 'mouse', emoji: '🐭', label: 'Mouse', x: 0.525, y: 0.946, size: 0.047 },
      { id: 'balloon', emoji: '🎈', label: 'Balloon', x: 0.8, y: 0.25, angle: 10 },
      { id: 'cap', emoji: '🧢', label: 'Cap', x: 0.376, y: 0.768, angle: -12 },
      { id: 'phone', emoji: '📱', label: 'Phone', x: 0.88, y: 0.628, angle: 75, size: 0.05 },
      { id: 'cookie', emoji: '🍪', label: 'Cookie', x: 0.653, y: 0.768, size: 0.05 },
      { id: 'soap', emoji: '🧼', label: 'Soap', x: 0.463, y: 0.62, angle: -15, size: 0.05 },
      // Dropped into the cup of toothbrushes already painted on the shelf —
      // the hardest one in the room, and deliberately so.
      { id: 'toothbrush', emoji: '🪥', label: 'Brush', x: 0.265, y: 0.36, angle: 30, size: 0.05 },
    ],
    decoys: [
      { emoji: '🐤', x: 0.72, y: 0.625, size: 0.053 }, // not the duck
      { emoji: '🧽', x: 0.55, y: 0.625, angle: 12, size: 0.05 }, // not the soap
      { emoji: '🖊️', x: 0.115, y: 0.4, angle: -25, size: 0.05 }, // not the toothbrush
      { emoji: '🗝️', x: 0.26, y: 0.6, angle: 20, size: 0.05 }, // not the keys
      { emoji: '🐝', x: 0.47, y: 0.28, size: 0.042 }, // not the ladybug
      { emoji: '🐜', x: 0.155, y: 0.29, size: 0.042 }, // not the spider
      { emoji: '🍩', x: 0.075, y: 0.6, size: 0.05 }, // not the cookie
    ],
  },
];
