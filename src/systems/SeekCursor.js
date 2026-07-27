import Phaser from 'phaser';
import { CURSOR_DEPTH, CURSOR_SPEED_FRACTION } from '../config/constants.js';

// A magnifying-glass reticle for players without a pointer. Mouse and touch
// aim with the pointer itself, so the reticle stays hidden until a stick or an
// arrow key is used, and hides again the moment the mouse moves.
export class SeekCursor {
  constructor(scene, topInset = 0) {
    this.scene = scene;
    this.topInset = topInset;
    this.speed = scene.scale.height * CURSOR_SPEED_FRACTION;

    this.screenX = scene.scale.width / 2;
    this.screenY = (topInset + scene.scale.height) / 2;

    const radius = Phaser.Math.Clamp(scene.scale.height * 0.045, 22, 44);
    this.radius = radius;

    this.ring = scene.add
      .circle(this.screenX, this.screenY, radius, 0xffffff, 0.06)
      .setStrokeStyle(3, 0xffe066, 0.95)
      .setScrollFactor(0)
      .setDepth(CURSOR_DEPTH);
    this.crosshair = scene.add
      .circle(this.screenX, this.screenY, 3, 0xffe066, 0.95)
      .setScrollFactor(0)
      .setDepth(CURSOR_DEPTH);

    this.setVisible(false);

    scene.tweens.add({
      targets: this.ring,
      scale: 1.12,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  setVisible(visible) {
    this.visible = visible;
    this.ring.setVisible(visible);
    this.crosshair.setVisible(visible);
  }

  move(delta, dx, dy) {
    if (dx === 0 && dy === 0) return;
    if (!this.visible) this.setVisible(true);

    const step = (this.speed * delta) / 1000;
    this.screenX = Phaser.Math.Clamp(this.screenX + dx * step, 0, this.scene.scale.width);
    this.screenY = Phaser.Math.Clamp(this.screenY + dy * step, this.topInset, this.scene.scale.height);
    this.ring.setPosition(this.screenX, this.screenY);
    this.crosshair.setPosition(this.screenX, this.screenY);
  }

  worldPoint(camera) {
    return { x: this.screenX + camera.scrollX, y: this.screenY + camera.scrollY };
  }

  // How far the view should slide because the reticle is pressed up against a
  // screen edge — the reticle's stand-in for dragging the room around.
  edgePan(delta, zoneFraction, panSpeed) {
    if (!this.visible) return 0;
    const zone = this.scene.scale.width * zoneFraction;
    const step = (panSpeed * delta) / 1000;
    if (this.screenX < zone) return -step * (1 - this.screenX / zone);
    if (this.screenX > this.scene.scale.width - zone) {
      return step * (1 - (this.scene.scale.width - this.screenX) / zone);
    }
    return 0;
  }

  destroy() {
    this.ring.destroy();
    this.crosshair.destroy();
  }
}
