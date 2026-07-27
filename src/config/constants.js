// Every room is drawn at "fit height": the background's height is stretched to
// the viewport height and its width follows from the art's own aspect ratio.
// That keeps the ceiling and the floor on screen at all times — important,
// since items hide up on ceilings and light fixtures — and leaves only the
// horizontal axis to pan through. When a room ends up narrower than the
// window (very wide displays) it is centred and there is nothing to pan.
//
// Because of that, every position in levels.js is a *fraction of the room*,
// not a pixel value, and the distances/sizes below are in room-heights.

export const PLAYER_SPEED_FRACTION = 0.5; // room-heights per second
export const PLAYER_ARRIVE_EPSILON_FRACTION = 0.02;

// The character trails along after whatever you're pointing at rather than
// being steered directly — see LevelScene. This is how far short of the
// cursor they stop, so they don't stand on top of the thing you're looking at.
export const PLAYER_FOLLOW_SLACK_FRACTION = 0.06;

export const ITEM_SIZE_FRACTION = 0.055; // of room height, unless the item overrides it
export const ITEM_HIT_PADDING_FRACTION = 0.028; // slop around an item so fat fingers still land

// A drag this far (in screen px) stops counting as a tap and starts panning
// the camera instead.
export const DRAG_THRESHOLD_PX = 12;

export const CAMERA_LERP = 0.08;
export const CAMERA_EDGE_PAN_FRACTION = 0.18; // cursor this close to a screen edge pans the view
export const CAMERA_EDGE_PAN_SPEED = 900; // px/sec

// Cursor driven by the left stick / arrow keys. Speed is in screen-heights
// per second so it feels the same on a phone and on a monitor.
export const CURSOR_SPEED_FRACTION = 0.75;

export const HINTS_PER_LEVEL = 3;
export const HINT_RING_MS = 1600;

export const GAMEPAD_DEADZONE = 0.25;

export const HUD_DEPTH = 1000;
export const CURSOR_DEPTH = 900;
export const PLAYER_DEPTH = 20;
export const FOREGROUND_DEPTH = 15;
export const ITEM_DEPTH = 10;
