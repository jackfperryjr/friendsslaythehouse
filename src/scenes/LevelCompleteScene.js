import Phaser from 'phaser';
import { GAMEPAD_DEADZONE } from '../config/constants.js';
import { LEVELS } from '../config/levels.js';
import { idleAnim, sheetKey } from '../config/characters.js';
import { formatTime, recordRun } from '../systems/Progress.js';
import { restartOnResize } from '../systems/relayout.js';
import { COLORS, emojiStyle, textStyle } from '../ui/theme.js';

// Stars are for looking carefully rather than for being quick: a perfect run is
// one look per item, and every level's worth of extra looks costs a star.
function starsFor(level, looks, hintsUsed) {
  const perfect = level.items.length;
  const wasted = Math.max(0, looks - perfect) + hintsUsed * 2;
  if (wasted <= perfect * 0.5) return 3;
  if (wasted <= perfect * 1.5) return 2;
  return 1;
}

export class LevelCompleteScene extends Phaser.Scene {
  constructor() {
    super('LevelCompleteScene');
  }

  init(data) {
    this.levelIndex = data.levelIndex;
    this.characterKey = data.characterKey;
    this.timeMs = data.timeMs;
    this.looks = data.looks;
    this.hintsUsed = data.hintsUsed ?? 0;
    // Set when the scene is rebuilding after a resize: the run is already in
    // the record book, and re-recording it would lose the "new best" badge.
    this.wasBest = data.wasBest ?? null;
  }

  create() {
    const { width, height } = this.scale;
    const level = LEVELS[this.levelIndex];
    const nextIndex = this.levelIndex + 1;
    const hasNext = nextIndex < LEVELS.length;

    this.cameras.main.setBackgroundColor('#2b2230');

    const isBest =
      this.wasBest ?? recordRun(level.id, { timeMs: this.timeMs, looks: this.looks });
    const stars = starsFor(level, this.looks, this.hintsUsed);

    restartOnResize(this, () => ({
      levelIndex: this.levelIndex,
      characterKey: this.characterKey,
      timeMs: this.timeMs,
      looks: this.looks,
      hintsUsed: this.hintsUsed,
      wasBest: isBest,
    }));

    this.add
      .text(width / 2, height * 0.16, `${level.name} — all found!`, textStyle(Phaser.Math.Clamp(height * 0.06, 22, 38), { fontStyle: 'bold' }))
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.3, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), emojiStyle(Phaser.Math.Clamp(height * 0.1, 34, 64), { color: COLORS.accent }))
      .setOrigin(0.5);

    const summary = [
      `Time  ${formatTime(this.timeMs)}${isBest ? '   (new best!)' : ''}`,
      `Looks taken  ${this.looks}   for ${level.items.length} things`,
      this.hintsUsed ? `Hints used  ${this.hintsUsed}` : 'No hints needed',
    ].join('\n');

    this.add
      .text(width / 2, height * 0.47, summary, textStyle(Phaser.Math.Clamp(height * 0.034, 14, 22), { align: 'center' }))
      .setOrigin(0.5)
      .setLineSpacing(8);

    // Idle pose of whoever just cleared the room, cheering along the bottom.
    const cheer = this.add.sprite(width / 2, height * 0.72, sheetKey(this.characterKey));
    cheer.setScale(Phaser.Math.Clamp(height * 0.18, 60, 140) / cheer.height);
    cheer.play(idleAnim(this.characterKey));
    this.tweens.add({ targets: cheer, y: cheer.y - height * 0.03, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    this.buttons = [];
    const buttonY = height * 0.88;
    if (hasNext) {
      this.addButton(width / 2 - width * 0.16, buttonY, `Next: ${LEVELS[nextIndex].name}`, () =>
        this.scene.start('LevelScene', { levelIndex: nextIndex, characterKey: this.characterKey })
      );
      this.addButton(width / 2 + width * 0.16, buttonY, '☰ Rooms', () => this.toRooms(nextIndex));
    } else {
      this.addButton(width / 2, buttonY, '☰ Back to the rooms', () => this.toRooms(0));
    }

    this.selected = 0;
    this.highlight();
    this.padPrev = {};

    this.input.keyboard.on('keydown-LEFT', () => this.moveSelection(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.moveSelection(1));
    this.input.keyboard.on('keydown-SPACE', () => this.buttons[this.selected].action());
    this.input.keyboard.on('keydown-ENTER', () => this.buttons[this.selected].action());
  }

  toRooms(focusIndex) {
    this.scene.start('LevelSelectScene', { characterKey: this.characterKey, focusIndex });
  }

  addButton(x, y, label, action) {
    const size = Phaser.Math.Clamp(this.scale.height * 0.032, 14, 22);
    const text = this.add
      .text(x, y, label, {
        ...textStyle(size, { fontStyle: 'bold' }),
        fontFamily: emojiStyle(size).fontFamily,
        backgroundColor: '#00000066',
        padding: { x: 18, y: 14 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    const index = this.buttons.length;
    text.on('pointerover', () => {
      this.selected = index;
      this.highlight();
    });
    text.on('pointerup', action);

    this.buttons.push({ text, action });
    return text;
  }

  highlight() {
    this.buttons.forEach(({ text }, i) => {
      text.setStyle({ backgroundColor: i === this.selected ? '#ffe06633' : '#00000066' });
      text.setColor(i === this.selected ? COLORS.accent : COLORS.text);
    });
  }

  moveSelection(delta) {
    this.selected = Phaser.Math.Wrap(this.selected + delta, 0, this.buttons.length);
    this.highlight();
  }

  padPressed(pad, index) {
    const down = pad.buttons[index]?.pressed ?? false;
    const fired = down && !this.padPrev[index];
    this.padPrev[index] = down;
    return fired;
  }

  update() {
    const pad = this.input.gamepad?.getPad(0);
    if (!pad) return;

    const left = pad.leftStick.x < -GAMEPAD_DEADZONE || pad.left;
    const right = pad.leftStick.x > GAMEPAD_DEADZONE || pad.right;
    if (left && !this.padPrev.left) this.moveSelection(-1);
    if (right && !this.padPrev.right) this.moveSelection(1);
    this.padPrev.left = left;
    this.padPrev.right = right;

    if (this.padPressed(pad, 0)) this.buttons[this.selected].action();
  }
}
