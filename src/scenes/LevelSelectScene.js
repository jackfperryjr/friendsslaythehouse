import Phaser from 'phaser';
import { LEVELS } from '../config/levels.js';
import { formatTime, getBest } from '../systems/Progress.js';
import { restartOnResize } from '../systems/relayout.js';
import { createTapGuard } from '../systems/tapGuard.js';
import { CardMenu } from '../ui/CardMenu.js';
import { COLORS, emojiStyle, textStyle } from '../ui/theme.js';

// Every room is open from the start — this is a picker, not a gate. Rooms that
// have been cleared show the best time so far.
const ROOM_EMOJI = { kitchen: '🍽️', bedroom: '🛏️', bathroom: '🛁' };

export class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  init(data) {
    this.characterKey = data.characterKey ?? 'conrad';
    this.focusIndex = data.focusIndex ?? 0;
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#2b2230');
    restartOnResize(this, () => ({
      characterKey: this.characterKey,
      focusIndex: this.menu?.index ?? this.focusIndex,
    }));

    this.add
      .text(
        width / 2,
        height * 0.16,
        'Pick a room to search',
        textStyle(Phaser.Math.Clamp(height * 0.055, 22, 36), { fontStyle: 'bold' })
      )
      .setOrigin(0.5);

    this.add
      .text(
        width / 2,
        height * 0.87,
        'Tap a room — or use the arrows / D-pad and press Space / A',
        textStyle(Phaser.Math.Clamp(height * 0.028, 13, 17), { color: COLORS.muted })
      )
      .setOrigin(0.5);

    this.addBackButton();

    const cardWidth = Math.min(width * 0.26, 250);
    const cardHeight = cardWidth * 1.2;

    this.menu = new CardMenu(this, {
      count: LEVELS.length,
      y: height * 0.52,
      cardWidth,
      cardHeight,
      decorate: (i, x, y) => {
        const level = LEVELS[i];
        const best = getBest(level.id);

        this.add
          .text(x, y - cardHeight * 0.24, ROOM_EMOJI[level.id] ?? '🏠', emojiStyle(cardWidth * 0.32))
          .setOrigin(0.5);
        this.add
          .text(x, y + cardHeight * 0.02, `Level ${i + 1}`, textStyle(cardWidth * 0.085, { color: COLORS.muted }))
          .setOrigin(0.5);
        this.add
          .text(x, y + cardHeight * 0.15, level.name, textStyle(cardWidth * 0.14, { fontStyle: 'bold' }))
          .setOrigin(0.5);
        this.add
          .text(x, y + cardHeight * 0.28, `${level.items.length} things to find`, textStyle(cardWidth * 0.09, { color: COLORS.muted }))
          .setOrigin(0.5);
        this.add
          .text(
            x,
            y + cardHeight * 0.4,
            best?.cleared ? `★ best ${formatTime(best.timeMs)}` : 'not cleared yet',
            textStyle(cardWidth * 0.09, { color: best?.cleared ? COLORS.good : COLORS.muted })
          )
          .setOrigin(0.5);
      },
      onConfirm: (i) => this.scene.start('LevelScene', { levelIndex: i, characterKey: this.characterKey }),
    });

    this.menu.select(Phaser.Math.Clamp(this.focusIndex, 0, LEVELS.length - 1));

    this.input.keyboard.on('keydown-ESC', () => this.goBack());
    this.input.keyboard.on('keydown-BACKSPACE', () => this.goBack());
  }

  goBack() {
    this.scene.start('CharacterSelectScene');
  }

  addBackButton() {
    const size = Phaser.Math.Clamp(this.scale.height * 0.03, 14, 20);
    const guard = createTapGuard(this);

    const button = this.add
      .text(16, 16, '← Change friend', {
        ...textStyle(size, { fontStyle: 'bold' }),
        backgroundColor: '#00000066',
        // Padded out to a comfortable thumb-sized target.
        padding: { x: 16, y: 12 },
      })
      .setOrigin(0, 0)
      .setInteractive({ useHandCursor: true });

    button.on('pointerover', () => button.setColor(COLORS.accent));
    button.on('pointerout', () => button.setColor(COLORS.text));
    button.on('pointerup', () => {
      if (guard.releaseIsOurs()) this.goBack();
    });
  }

  update() {
    this.menu.update();

    // B / circle backs out, matching the level screen.
    const pad = this.input.gamepad?.getPad(0);
    if (pad && this.menu.pad.rose('back', pad.buttons[1]?.pressed ?? false)) this.goBack();
  }
}
