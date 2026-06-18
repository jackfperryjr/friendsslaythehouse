import Phaser from 'phaser';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  preload() {
    this.load.image('game-title', 'assets/game_title.png');
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;

    const bg = this.add.image(width / 2, height / 2, 'game-title');
    const scale = Math.max(width / bg.width, height / bg.height);
    bg.setDisplaySize(bg.width * scale, bg.height * scale);

    this.prompt = this.add
      .text(width / 2, height - 48, 'Press Space, click, or tap to start', {
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold',
        backgroundColor: '#000000aa',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: this.prompt,
      alpha: 0.3,
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    const start = () => this.scene.start('CharacterSelectScene');
    this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE).on('down', start);
    this.input.once('pointerdown', start);
    // Any button on an already-connected pad, or one plugged in after load.
    if (this.input.gamepad) {
      this.input.gamepad.once('down', start);
    }
  }
}
