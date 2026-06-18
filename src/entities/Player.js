import Phaser from 'phaser';

export class Player {
  constructor(scene, x, y, spriteKey, { scale, speed, bounds }) {
    this.scene = scene;
    this.spriteKey = spriteKey;
    this.heldFood = null;
    this.speed = speed;
    this.bounds = bounds;

    this.sprite = scene.add.sprite(x, y, `${spriteKey}-idle-0`);
    this.sprite.setScale(scale);
    this.sprite.setOrigin(0.5, 1);
    this.sprite.play(`${spriteKey}-idle`);

    this.heldIcon = scene.add.text(x, y, '', { fontSize: '34px' }).setOrigin(0.5, 0.5);
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  setHeldFood(food) {
    this.heldFood = food;
    this.heldIcon.setText(food ? food.emoji : '');
  }

  update(delta, input) {
    const { left, right, up, down } = input;
    let dx = 0;
    let dy = 0;
    if (left) dx -= 1;
    if (right) dx += 1;
    if (up) dy -= 1;
    if (down) dy += 1;

    const moving = dx !== 0 || dy !== 0;

    if (moving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      const moveDist = (this.speed * delta) / 1000;
      let nextX = this.sprite.x + dx * moveDist;
      let nextY = this.sprite.y + dy * moveDist;
      nextX = Phaser.Math.Clamp(nextX, this.bounds.x1, this.bounds.x2);
      nextY = Phaser.Math.Clamp(nextY, this.bounds.y1, this.bounds.y2);
      this.sprite.setPosition(nextX, nextY);

      if (dx !== 0) this.sprite.setFlipX(dx < 0);

      const currentAnim = this.sprite.anims.currentAnim?.key;
      if (currentAnim !== `${this.spriteKey}-walk`) {
        this.sprite.play(`${this.spriteKey}-walk`);
      }
    } else {
      const currentAnim = this.sprite.anims.currentAnim?.key;
      if (currentAnim !== `${this.spriteKey}-idle`) {
        this.sprite.play(`${this.spriteKey}-idle`);
      }
    }

    // Between the hands, roughly chest height.
    this.heldIcon.setPosition(this.sprite.x, this.sprite.y - this.sprite.displayHeight * 0.45);
  }
}
