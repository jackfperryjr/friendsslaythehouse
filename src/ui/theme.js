// Emoji are doing the work of item art here, so anything that draws one has to
// ask for an emoji-capable family explicitly — the canvas default falls back
// to tofu boxes on some Linux/Android builds.
export const EMOJI_FONT =
  '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';

export const UI_FONT = '"Segoe UI",Roboto,system-ui,sans-serif';

// Arcade face for the opening credits only, matching Friends Slay the Dragon.
// Pulled from Google Fonts in index.html; BootScene waits for it to arrive,
// since Phaser bakes text into a canvas and won't redraw when a webfont lands
// late.
export const INTRO_FONT = '"Press Start 2P",monospace';

export const COLORS = {
  ink: '#140f18',
  panel: '#140f18cc',
  accent: '#ffe066',
  accentHex: 0xffe066,
  good: '#7ef58a',
  goodHex: 0x7ef58a,
  text: '#ffffff',
  muted: '#ffffffaa',
};

export const emojiStyle = (size, extra = {}) => ({
  fontFamily: EMOJI_FONT,
  fontSize: `${Math.round(size)}px`,
  ...extra,
});

export const textStyle = (size, extra = {}) => ({
  fontFamily: UI_FONT,
  fontSize: `${Math.round(size)}px`,
  color: COLORS.text,
  ...extra,
});
