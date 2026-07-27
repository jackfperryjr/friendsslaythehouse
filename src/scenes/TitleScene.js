import Phaser from 'phaser';
import { getCharacter } from '../systems/Progress.js';
import { restartOnResize } from '../systems/relayout.js';
import { COLORS, textStyle } from '../ui/theme.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    const { width, height } = this.scale;

    const backdrop = this.add.image(width / 2, height / 2, 'game-title');
    const cover = Math.max(width / backdrop.width, height / backdrop.height);
    backdrop.setDisplaySize(backdrop.width * cover, backdrop.height * cover);

    this.add
      .text(
        width / 2,
        height - 110,
        'Seek and find — 12 things hidden in every room',
        textStyle(Phaser.Math.Clamp(height * 0.032, 14, 22), {
          color: COLORS.accent,
          backgroundColor: '#000000aa',
          padding: { x: 12, y: 8 },
        })
      )
      .setOrigin(0.5);

    const prompt = this.add
      .text(
        width / 2,
        height - 56,
        'Tap, click, or press Space to start',
        textStyle(Phaser.Math.Clamp(height * 0.036, 16, 24), {
          fontStyle: 'bold',
          backgroundColor: '#000000aa',
          padding: { x: 12, y: 8 },
        })
      )
      .setOrigin(0.5);

    this.tweens.add({ targets: prompt, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    // Returning players skip past the character picker straight to the rooms,
    // keeping whoever they chose last time.
    const start = () => {
      const characterKey = getCharacter();
      if (characterKey) this.scene.start('LevelSelectScene', { characterKey });
      else this.scene.start('CharacterSelectScene');
    };

    restartOnResize(this);

    this.input.keyboard.once('keydown-SPACE', start);
    this.input.keyboard.once('keydown-ENTER', start);
    this.input.once('pointerdown', start);
    this.input.gamepad?.once('down', start);
  }
}
