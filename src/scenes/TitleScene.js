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

    const subtitle = this.add
      .text(
        0,
        0,
        'Seek and find — 12 things hidden in every room',
        textStyle(Phaser.Math.Clamp(height * 0.032, 14, 22), {
          color: COLORS.accent,
          backgroundColor: '#000000cc',
          padding: { x: 12, y: 8 },
        })
      )
      .setOrigin(0.5);

    const prompt = this.add
      .text(
        0,
        0,
        'Tap, click, or press Space to start',
        textStyle(Phaser.Math.Clamp(height * 0.036, 16, 24), {
          fontStyle: 'bold',
          backgroundColor: '#000000cc',
          padding: { x: 12, y: 8 },
        })
      )
      .setOrigin(0.5);

    // On a phone-width window both captions are wider than the screen; shrink
    // whichever overruns rather than letting it run off both edges.
    for (const line of [subtitle, prompt]) {
      const maxWidth = width - 24;
      if (line.width > maxWidth) line.setScale(maxWidth / line.width);
    }

    // Fit the whole picture into what's left once the captions have their
    // room, rather than filling the window with it. Cropping to cover ate the
    // ends of the lettering on anything that wasn't roughly 16:9, and letting
    // the art have the full height pushed the captions on top of it.
    const gap = Math.max(10, height * 0.022);
    const subtitleHeight = subtitle.height * subtitle.scaleY;
    const promptHeight = prompt.height * prompt.scaleY;
    const captions = subtitleHeight + promptHeight + gap * 2;

    const art = this.add.image(0, 0, 'game-title');
    // The extra gap keeps the stack off the top and bottom edges — without it
    // a 16:9 window lands the prompt flush against the bottom of the screen.
    const fit = Math.min(width / art.width, (height - captions - gap * 2) / art.height);
    art.setDisplaySize(art.width * fit, art.height * fit);

    // Art over subtitle over prompt, the whole stack centred in the window.
    let y = (height - (art.displayHeight + captions)) / 2;
    art.setPosition(width / 2, y + art.displayHeight / 2);
    y += art.displayHeight + gap;
    subtitle.setPosition(width / 2, y + subtitleHeight / 2);
    y += subtitleHeight + gap;
    prompt.setPosition(width / 2, y + promptHeight / 2);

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
    // Leave on the release, not the press: the character picker confirms on
    // release too, and moving on mid-tap handed it the other half of this
    // gesture — which picked whoever was behind the spot you tapped.
    this.input.once('pointerup', start);
    this.input.gamepad?.once('down', start);
  }
}
