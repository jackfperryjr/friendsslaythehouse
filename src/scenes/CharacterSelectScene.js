import Phaser from 'phaser';

const CHARACTERS = [
  { key: 'callum', label: 'Callum' },
  { key: 'carter', label: 'Carter' },
  { key: 'conrad', label: 'Conrad' },
];

const GAMEPAD_DEADZONE = 0.5;

export class CharacterSelectScene extends Phaser.Scene {
  constructor() {
    super('CharacterSelectScene');
  }

  preload() {
    for (const { key } of CHARACTERS) {
      this.load.image(`select-${key}`, `assets/characters/${key}/row3_col0.png`);
    }
  }

  create() {
    const width = this.scale.width;
    const height = this.scale.height;

    this.cameras.main.setBackgroundColor('#2b2230');
    this.selectedIndex = 0;
    this.cards = [];
    this.padLeftPrev = false;
    this.padRightPrev = false;
    this.padConfirmPrev = false;

    this.add
      .text(width / 2, height * 0.14, 'Who are you playing as?', {
        fontSize: '32px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.86, 'Arrows/D-pad to choose, Space/A to confirm — or click/tap a character', {
        fontSize: '15px',
        color: '#ffffffaa',
      })
      .setOrigin(0.5);

    const cardWidth = Math.min(width * 0.24, 260);
    const spacing = cardWidth * 1.25;
    const startX = width / 2 - spacing;
    const cardY = height * 0.55;

    CHARACTERS.forEach(({ key, label }, i) => {
      const x = startX + spacing * i;

      const card = this.add
        .rectangle(x, cardY, cardWidth, cardWidth * 1.3, 0xffffff, 0.08)
        .setStrokeStyle(3, 0xffffff, 0.6)
        .setInteractive({ useHandCursor: true });

      const portrait = this.add.image(x, cardY - cardWidth * 0.12, `select-${key}`);
      portrait.setScale((cardWidth * 0.7) / portrait.width);

      this.add
        .text(x, cardY + cardWidth * 0.5, label, {
          fontSize: '24px',
          color: '#ffffff',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);

      this.cards.push({ card, key });

      card.on('pointerover', () => this.setSelectedIndex(i));
      card.on('pointerdown', () => this.confirm(i));
    });

    this.setSelectedIndex(0);

    this.input.keyboard.on('keydown-LEFT', () => this.moveSelection(-1));
    this.input.keyboard.on('keydown-A', () => this.moveSelection(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.moveSelection(1));
    this.input.keyboard.on('keydown-D', () => this.moveSelection(1));
    this.input.keyboard.on('keydown-SPACE', () => this.confirm(this.selectedIndex));
    this.input.keyboard.on('keydown-ENTER', () => this.confirm(this.selectedIndex));
  }

  setSelectedIndex(i) {
    this.selectedIndex = i;
    this.cards.forEach(({ card }, idx) => {
      const selected = idx === i;
      card.setStrokeStyle(selected ? 5 : 3, selected ? 0xffe066 : 0xffffff, selected ? 1 : 0.6);
      card.setFillStyle(0xffffff, selected ? 0.18 : 0.08);
    });
  }

  moveSelection(delta) {
    this.setSelectedIndex(Phaser.Math.Wrap(this.selectedIndex + delta, 0, this.cards.length));
  }

  confirm(i) {
    this.scene.start('KitchenScene', { characterKey: this.cards[i].key });
  }

  update() {
    const pad = this.input.gamepad && this.input.gamepad.getPad(0);
    if (!pad) return;

    const leftNow = pad.leftStick.x < -GAMEPAD_DEADZONE || pad.left;
    const rightNow = pad.leftStick.x > GAMEPAD_DEADZONE || pad.right;
    if (leftNow && !this.padLeftPrev) this.moveSelection(-1);
    if (rightNow && !this.padRightPrev) this.moveSelection(1);
    this.padLeftPrev = leftNow;
    this.padRightPrev = rightNow;

    const confirmNow = pad.buttons[0]?.pressed ?? false;
    if (confirmNow && !this.padConfirmPrev) this.confirm(this.selectedIndex);
    this.padConfirmPrev = confirmNow;
  }
}
