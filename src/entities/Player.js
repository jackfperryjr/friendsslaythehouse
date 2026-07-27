import Phaser from 'phaser';
import { idleAnim, sheetKey, walkAnim } from '../config/characters.js';
import {
  PLAYER_ARRIVE_EPSILON_FRACTION,
  PLAYER_DEPTH,
  PLAYER_SPEED_FRACTION,
} from '../config/constants.js';

// The character isn't steered directly — they walk towards a target point that
// LevelScene keeps parked near whatever the player is pointing at. All the
// caller has to do is call walkTo() when the pointer moves and update() every
// frame.
export class Player {
  constructor(scene, characterKey, layout, level) {
    this.scene = scene;
    this.characterKey = characterKey;
    this.layout = layout;
    this.floor = level.floor;

    this.speed = layout.scale(PLAYER_SPEED_FRACTION);
    this.epsilon = layout.scale(PLAYER_ARRIVE_EPSILON_FRACTION);

    const startX = layout.x(level.playerStart.x);
    const startY = layout.y((level.floor.y1 + level.floor.y2) / 2);

    this.sprite = scene.add.sprite(startX, startY, sheetKey(characterKey));
    this.sprite.setOrigin(0.5, 1);
    this.sprite.setDepth(PLAYER_DEPTH);
    // The sheets are 64×64 no matter the character, so a single height
    // fraction gives all three the same on-screen size.
    this.sprite.setScale(layout.scale(level.playerHeight) / this.sprite.height);
    this.sprite.play(idleAnim(characterKey));

    this.targetX = startX;
    this.targetY = startY;
  }

  get x() {
    return this.sprite.x;
  }

  get y() {
    return this.sprite.y;
  }

  // Head for a point, snapped into the room's walkable floor strip.
  walkTo(worldX, worldY) {
    this.targetX = Phaser.Math.Clamp(worldX, this.layout.x(this.floor.x1), this.layout.x(this.floor.x2));
    this.targetY = Phaser.Math.Clamp(
      worldY,
      this.layout.y(this.floor.y1),
      this.layout.y(this.floor.y2)
    );
  }

  update(delta) {
    const dx = this.targetX - this.sprite.x;
    const dy = this.targetY - this.sprite.y;
    const distance = Math.hypot(dx, dy);

    if (distance <= this.epsilon) {
      this.setAnim(idleAnim(this.characterKey));
      return;
    }

    const step = Math.min((this.speed * delta) / 1000, distance);
    this.sprite.setPosition(this.sprite.x + (dx / distance) * step, this.sprite.y + (dy / distance) * step);

    // Only commit to a facing on real horizontal movement, so walking almost
    // straight up or down doesn't make them flicker back and forth.
    if (Math.abs(dx) > this.epsilon) this.sprite.setFlipX(dx < 0);
    this.setAnim(walkAnim(this.characterKey));
  }

  setAnim(key) {
    if (this.sprite.anims.currentAnim?.key !== key) this.sprite.play(key);
  }

  // Where a collected item should fly to before heading for the checklist —
  // roughly the character's hands.
  get handPoint() {
    return { x: this.sprite.x, y: this.sprite.y - this.sprite.displayHeight * 0.5 };
  }

  celebrate() {
    this.scene.tweens.add({
      targets: this.sprite,
      scaleY: this.sprite.scaleY * 1.12,
      duration: 120,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }
}
