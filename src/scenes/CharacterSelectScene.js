import Phaser from 'phaser';
import { CHARACTERS, sheetKey, walkAnim } from '../config/characters.js';
import { setCharacter } from '../systems/Progress.js';
import { restartOnResize } from '../systems/relayout.js';
import { CardMenu } from '../ui/CardMenu.js';
import { COLORS, textStyle } from '../ui/theme.js';

export class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super('CharacterSelectScene');
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#2b2230');
    restartOnResize(this);

    this.add
      .text(
        width / 2,
        height * 0.16,
        'Who is doing the searching?',
        textStyle(Phaser.Math.Clamp(height * 0.055, 22, 36), { fontStyle: 'bold' })
      )
      .setOrigin(0.5);

    this.add
      .text(
        width / 2,
        height * 0.87,
        'Tap a friend — or use the arrows / D-pad and press Space / A',
        textStyle(Phaser.Math.Clamp(height * 0.028, 13, 17), { color: COLORS.muted })
      )
      .setOrigin(0.5);

    const cardWidth = Math.min(width * 0.26, 240);
    const cardHeight = cardWidth * 1.25;

    this.menu = new CardMenu(this, {
      count: CHARACTERS.length,
      y: height * 0.52,
      cardWidth,
      cardHeight,
      decorate: (i, x, y) => {
        const { key, label } = CHARACTERS[i];
        // Shown mid-walk rather than as a static portrait, so you can see the
        // animation you're picking.
        const preview = this.add.sprite(x, y - cardHeight * 0.06, sheetKey(key));
        preview.setScale((cardWidth * 0.62) / preview.height);
        preview.play(walkAnim(key));

        this.add
          .text(x, y + cardHeight * 0.33, label, textStyle(cardWidth * 0.16, { fontStyle: 'bold' }))
          .setOrigin(0.5);
      },
      onConfirm: (i) => {
        const characterKey = CHARACTERS[i].key;
        setCharacter(characterKey);
        this.scene.start('LevelSelectScene', { characterKey });
      },
    });
  }

  update() {
    this.menu.update();
  }
}
