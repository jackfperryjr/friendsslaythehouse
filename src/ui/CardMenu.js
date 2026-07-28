import Phaser from 'phaser';
import { GAMEPAD_DEADZONE } from '../config/constants.js';
import { EdgeDetector } from '../systems/EdgeDetector.js';
import { createTapGuard } from '../systems/tapGuard.js';
import { COLORS } from './theme.js';

// A single row of pickable cards, shared by the character and room pickers.
// Handles all three input styles in one place: tap/click a card, arrows or
// D-pad to move the highlight plus Space/A to confirm.
export class CardMenu {
  constructor(scene, { count, y, cardWidth, cardHeight, decorate, onConfirm }) {
    this.scene = scene;
    this.onConfirm = onConfirm;
    this.cards = [];
    this.index = 0;
    // Both guard against the press that opened this screen also activating
    // something on it — see the two modules for the whole story.
    this.pad = new EdgeDetector();
    this.tap = createTapGuard(scene);

    const spacing = cardWidth * 1.16;
    const startX = scene.scale.width / 2 - (spacing * (count - 1)) / 2;

    for (let i = 0; i < count; i += 1) {
      const x = startX + spacing * i;
      const card = scene.add
        .rectangle(x, y, cardWidth, cardHeight, 0xffffff, 0.08)
        .setStrokeStyle(3, 0xffffff, 0.5)
        .setInteractive({ useHandCursor: true });
      card.on('pointerover', () => this.select(i));
      card.on('pointerup', () => {
        if (this.tap.releaseIsOurs()) this.confirm(i);
      });
      this.cards.push(card);
      decorate(i, x, y, cardWidth, cardHeight);
    }

    scene.input.keyboard.on('keydown-LEFT', () => this.move(-1));
    scene.input.keyboard.on('keydown-A', () => this.move(-1));
    scene.input.keyboard.on('keydown-RIGHT', () => this.move(1));
    scene.input.keyboard.on('keydown-D', () => this.move(1));
    scene.input.keyboard.on('keydown-SPACE', () => this.confirm(this.index));
    scene.input.keyboard.on('keydown-ENTER', () => this.confirm(this.index));

    this.select(0);
  }

  select(index) {
    this.index = index;
    this.cards.forEach((card, i) => {
      const on = i === index;
      card.setStrokeStyle(on ? 5 : 3, on ? COLORS.accentHex : 0xffffff, on ? 1 : 0.5);
      card.setFillStyle(0xffffff, on ? 0.2 : 0.08);
    });
  }

  move(delta) {
    this.select(Phaser.Math.Wrap(this.index + delta, 0, this.cards.length));
  }

  confirm(index) {
    this.select(index);
    this.onConfirm(index);
  }

  update() {
    const pad = this.scene.input.gamepad?.getPad(0);
    if (!pad) return;

    const left = this.pad.rose('left', pad.leftStick.x < -GAMEPAD_DEADZONE || pad.left);
    const right = this.pad.rose('right', pad.leftStick.x > GAMEPAD_DEADZONE || pad.right);
    const confirm = this.pad.rose('confirm', pad.buttons[0]?.pressed ?? false);

    if (left) this.move(-1);
    if (right) this.move(1);
    if (confirm) this.confirm(this.index);
  }
}
