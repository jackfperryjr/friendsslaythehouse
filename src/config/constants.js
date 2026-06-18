// The room fills the actual browser window (no letterboxing), and the window
// size varies per device, so layout is expressed as fractions of the room
// rather than fixed pixels. KitchenScene converts these to real pixel values
// once it knows the room's actual width/height.
//
// Room height = the browser viewport height (fills the window top to bottom).
// Room width = height * (background image's native aspect ratio), which is
// much wider than the viewport on a normal (non-banner-shaped) window — that
// excess width is exactly the scrollable space the camera pans through, and
// where the bathroom/bedroom will eventually attach on either side.

export const PLAYER_SPEED_FRACTION = 0.55; // room-heights per second
export const PLAYER_HEIGHT_FRACTION = 0.42; // of room height
export const PARENT_HEIGHT_FRACTION = 0.45;

// y1 is the floor line right at the front of the counter/cabinets — the
// player can walk anywhere below it but not up into the counter. y2 is how
// close to the bottom of the window the player can walk. Nudged down twice
// (0.70 -> 0.80 -> 0.856) since the player could still walk into the
// cabinets; click in the game (see the pointerdown logger in KitchenScene) at
// the exact lowest cabinet edge if this still needs tightening.
export const WALK_BOUNDS_FRACTION = { x1: 0.04, x2: 0.96, y1: 0.856, y2: 0.97 };

// Generous enough to bridge the gap between the walkable floor and the
// counter-height stations; with multiple stations close together along the
// same counter, KitchenScene resolves overlaps by picking the nearest one
// rather than relying on radius alone.
export const INTERACT_RADIUS_FRACTION = 0.34; // of room height

// The oven cubby next to the fridge, measured directly off the art.
export const OVEN_FRACTION = { x: 0.591, y: 0.73 };

// Celery doesn't need the oven — it's grabbed prepped/ready to serve.
export const FOOD_TYPES = [
  { key: 'pizza', emoji: '🍕', needsCooking: true },
  { key: 'hotdog', emoji: '🌭', needsCooking: true },
  { key: 'mac', emoji: '🧀', needsCooking: true },
  { key: 'celery', emoji: '🥬', needsCooking: false },
  { key: 'hamburger', emoji: '🍔', needsCooking: true },
];

// Food option icons laid out on the small counter to the right of the
// fridge — one per FOOD_TYPES entry, evenly spaced across that counter.
// Shifted +~20px and sized up from the first pass.
export const FOOD_OPTIONS_FRACTION = {
  y: 0.62,
  xs: [0.718, 0.734, 0.749, 0.765, 0.78],
};
export const FOOD_OPTION_ICON_SIZE = '36px';

// Rough estimate, nudged up/left from the previous values — click in the game
// (see the pointerdown logger in KitchenScene) to get exact fractions and
// replace these.
export const CHAIRS_FRACTION = {
  mom: { x: 0.381, y: 0.855, label: 'Mom', facing: 'right' },
  dad: { x: 0.524, y: 0.855, label: 'Dad', facing: 'left' },
};

export const PLAYER_START_FRACTION = { x: 0.49, y: 0.9 };

// Depth-sorting line for the table/chairs/parents group: above this y (closer
// to the counter), the player renders behind all of them; at or below it,
// the player renders in front of all of them.
export const TABLE_DEPTH_Y_FRACTION = 0.95;
export const TABLE_OVERLAY_DEPTH = 5;

export const COOK_DURATION_MS = 1400;

export const HUNGER_DELAY_MIN_MS = 9000;
export const HUNGER_DELAY_MAX_MS = 16000;

export const POINTS_FEED_MATCH = 20; // delivered exactly what they were thinking about
export const POINTS_FEED_HUNGRY = 15;
export const POINTS_FEED_CONTENT = 5;

export const GAMEPAD_DEADZONE = 0.25;
