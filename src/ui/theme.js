// Emoji are doing the work of item art here, so anything that draws one has to
// ask for an emoji-capable family explicitly — the canvas default falls back
// to tofu boxes on some Linux/Android builds.
export const EMOJI_FONT =
  '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';

export const UI_FONT = '"Segoe UI",Roboto,system-ui,sans-serif';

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
