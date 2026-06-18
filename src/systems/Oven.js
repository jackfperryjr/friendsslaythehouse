import { TABLE_OVERLAY_DEPTH } from '../config/constants.js';

// The hint/ready bubble reads as part of the room (like a sign on the oven),
// so it sits behind the player's depth band and can be walked in front of.
// The progress bar is active feedback while interacting, so it always stays
// in front of the player even when the player is in the "behind" depth band.
const BUBBLE_DEPTH = TABLE_OVERLAY_DEPTH - 2;
const BAR_DEPTH = TABLE_OVERLAY_DEPTH + 10;

// The oven holds the food while it cooks (not the player) so it can't get
// visually lost on the player sprite. States: idle (shows a "Cook food here"
// hint) -> cooking -> ready (shows a "Food's ready!" bubble and waits to be
// collected) -> idle again.
export class Oven {
  constructor(scene, x, y, { icon, duration, iconSize = '52px', barWidth = 110, barHeight = 18 }) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.duration = duration;
    this.state = 'idle';
    this.pendingFood = null;
    this.barWidth = barWidth;

    this.marker = scene.add.text(x, y, icon, { fontSize: iconSize }).setOrigin(0.5);

    this.barBg = scene.add.rectangle(x, y - 42, barWidth, barHeight, 0x000000, 0.6).setOrigin(0.5).setVisible(false).setDepth(BAR_DEPTH);
    this.barFill = scene.add
      .rectangle(x - barWidth / 2, y - 42, 0, barHeight, 0x6fdc6f)
      .setOrigin(0, 0.5)
      .setVisible(false)
      .setDepth(BAR_DEPTH);

    this.bubble = scene.add.container(x, y - 64).setDepth(BUBBLE_DEPTH);
    const bubbleBg = scene.add.rectangle(0, 0, 168, 42, 0xffffff).setStrokeStyle(3, 0x333333);
    this.bubbleText = scene.add.text(0, 0, '', { fontSize: '16px', color: '#333333', fontStyle: 'bold' }).setOrigin(0.5);
    this.bubble.add([bubbleBg, this.bubbleText]);

    this.showIdleHint();
  }

  showIdleHint() {
    this.bubbleText.setText('Cook food here');
    this.bubble.setVisible(true);
  }

  startCooking(food) {
    if (this.state !== 'idle') return false;
    this.state = 'cooking';
    this.pendingFood = food;
    this.bubble.setVisible(false);
    this.barBg.setVisible(true);
    this.barFill.setVisible(true);
    this.barFill.width = 0;

    this.scene.tweens.add({
      targets: this.barFill,
      width: this.barWidth,
      duration: this.duration,
      onUpdate: () => {
        this.barFill.x = this.x - this.barWidth / 2;
      },
      onComplete: () => {
        this.barBg.setVisible(false);
        this.barFill.setVisible(false);
        this.pendingFood.cooked = true;
        this.state = 'ready';
        this.bubbleText.setText("Food's ready!");
        this.bubble.setVisible(true);
      },
    });
    return true;
  }

  collect() {
    if (this.state !== 'ready') return null;
    const food = this.pendingFood;
    this.pendingFood = null;
    this.state = 'idle';
    this.showIdleHint();
    return food;
  }
}
