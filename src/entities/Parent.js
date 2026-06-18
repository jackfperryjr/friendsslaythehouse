import Phaser from 'phaser';
import { HUNGER_DELAY_MIN_MS, HUNGER_DELAY_MAX_MS, FOOD_TYPES } from '../config/constants.js';

// Comfortably above the table-overlay/player depth band (see KitchenScene),
// so the bubble always reads clearly regardless of where the player is.
const BUBBLE_DEPTH = 50;

// The sit sprite sheets face right by default, so a parent seated on the
// right side of the table is flipped to face left, toward the table/the
// other parent, instead of away from the scene.
export class Parent {
  constructor(scene, key, x, y, label, facing, scale) {
    this.scene = scene;
    this.key = key;
    this.x = x;
    this.y = y;
    this.label = label;
    this.hungry = false;
    this.wantedFood = null;

    this.sprite = scene.add.sprite(x, y, `${key}-sit-0`);
    this.sprite.setScale(scale);
    this.sprite.setOrigin(0.5, 1);
    this.sprite.setFlipX(facing === 'left');
    this.sprite.play(`${key}-sit`);

    const bubbleY = y - this.sprite.displayHeight - 26;

    // A simple thought-bubble: a rounded body plus two small trailing
    // circles back toward the head, with the wanted food emoji centered.
    this.bubbleContainer = scene.add.container(x, bubbleY).setDepth(BUBBLE_DEPTH).setVisible(false);
    const bubbleBg = scene.add.ellipse(0, 0, 68, 56, 0xffffff).setStrokeStyle(3, 0x333333);
    const trail1 = scene.add.circle(-22, 34, 10, 0xffffff).setStrokeStyle(3, 0x333333);
    const trail2 = scene.add.circle(-10, 50, 6, 0xffffff).setStrokeStyle(3, 0x333333);
    this.bubbleFoodText = scene.add.text(0, 0, '', { fontSize: '32px' }).setOrigin(0.5);
    this.bubbleContainer.add([bubbleBg, trail1, trail2, this.bubbleFoodText]);

    this.happyText = scene.add.text(x, bubbleY, '', { fontSize: '22px' }).setOrigin(0.5, 1).setDepth(BUBBLE_DEPTH);

    this.scheduleNextHunger();
  }

  scheduleNextHunger() {
    const delay = Phaser.Math.Between(HUNGER_DELAY_MIN_MS, HUNGER_DELAY_MAX_MS);
    this.scene.time.delayedCall(delay, () => this.becomeHungry());
  }

  becomeHungry() {
    this.hungry = true;
    this.wantedFood = Phaser.Utils.Array.GetRandom(FOOD_TYPES);
    this.bubbleFoodText.setText(this.wantedFood.emoji);
    this.bubbleContainer.setVisible(true);
  }

  feed() {
    const wasHungry = this.hungry;
    this.hungry = false;
    this.bubbleContainer.setVisible(false);
    this.happyText.setText('😊');
    this.scene.time.delayedCall(1200, () => {
      if (!this.hungry) this.happyText.setText('');
    });
    this.scheduleNextHunger();
    return wasHungry;
  }
}
