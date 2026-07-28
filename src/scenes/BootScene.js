import Phaser from 'phaser';
import { CHARACTERS, FRAME_SIZE, WALK_FRAME_RATE, idleAnim, sheetKey, walkAnim } from '../config/characters.js';

// Loads only the small stuff — sprite sheets, portraits, the title art — and
// builds the walk/idle animations once for every scene that follows. The room
// backgrounds are several megabytes each, so LevelScene loads its own when
// you actually enter it (with a progress bar) rather than stalling the title
// screen behind all three.
export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    for (const { key } of CHARACTERS) {
      this.load.spritesheet(sheetKey(key), `assets/characters/${key}.png`, {
        frameWidth: FRAME_SIZE,
        frameHeight: FRAME_SIZE,
      });
    }
    this.load.image('game-title', 'assets/game_title.png');
  }

  // Phaser draws text into a canvas once, so a webfont that arrives after the
  // credits are laid out would never show. Wait for it — but never let a slow
  // or blocked font request hold the game up.
  async waitForIntroFont() {
    if (!document.fonts?.load) return;
    try {
      await Promise.race([
        document.fonts.load('16px "Press Start 2P"'),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ]);
    } catch {
      /* fall back to monospace */
    }
  }

  create() {
    for (const { key, walk, idle } of CHARACTERS) {
      this.anims.create({
        key: walkAnim(key),
        frames: this.anims.generateFrameNumbers(sheetKey(key), walk),
        frameRate: WALK_FRAME_RATE,
        repeat: -1,
      });
      this.anims.create({
        key: idleAnim(key),
        frames: this.anims.generateFrameNumbers(sheetKey(key), { start: idle, end: idle }),
        frameRate: 1,
        repeat: -1,
      });
    }

    this.waitForIntroFont().then(() => this.scene.start('IntroScene'));
  }
}
