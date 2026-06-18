import Phaser from 'phaser';

const DEPTH = 1000;
const DEADZONE = 0.3;

// A simple on-screen joystick (bottom-left) plus action/drop buttons
// (bottom-right), shown only on touch-capable devices. Mirrors the same
// {left,right,up,down} shape the keyboard/gamepad input already produces,
// plus actionDown/dropDown booleans the scene edge-detects itself.
export class TouchControls {
  constructor(scene) {
    this.scene = scene;
    this.enabled = !!scene.sys.game.device.input.touch;
    this.dx = 0;
    this.dy = 0;
    this.actionDown = false;
    this.dropDown = false;
    this.joystickPointerId = null;

    if (!this.enabled) return;

    const width = scene.scale.width;
    const height = scene.scale.height;
    const baseRadius = Math.max(50, Math.min(width, height) * 0.11);
    this.baseRadius = baseRadius;
    this.baseX = baseRadius + 32;
    this.baseY = height - baseRadius - 32;

    this.base = scene.add.circle(this.baseX, this.baseY, baseRadius, 0xffffff, 0.25).setScrollFactor(0).setDepth(DEPTH);
    this.knob = scene.add
      .circle(this.baseX, this.baseY, baseRadius * 0.45, 0xffffff, 0.55)
      .setScrollFactor(0)
      .setDepth(DEPTH + 1);

    scene.input.on('pointerdown', (p) => this.onPointerDown(p));
    scene.input.on('pointermove', (p) => this.onPointerMove(p));
    scene.input.on('pointerup', (p) => this.onPointerUp(p));
    scene.input.on('pointerupoutside', (p) => this.onPointerUp(p));

    const btnRadius = baseRadius * 0.6;
    this.actionBtn = this.makeButton(width - btnRadius - 32, height - btnRadius * 2 - 56, btnRadius, 0x6fdc6f, '✓', (down) => {
      this.actionDown = down;
    });
    this.dropBtn = this.makeButton(width - btnRadius * 2 - 76, height - btnRadius - 32, btnRadius, 0xdc6f6f, '✕', (down) => {
      this.dropDown = down;
    });
  }

  makeButton(x, y, radius, color, label, onChange) {
    const circle = this.scene.add
      .circle(x, y, radius, color, 0.45)
      .setScrollFactor(0)
      .setDepth(DEPTH)
      .setInteractive({ useHandCursor: false });
    circle.on('pointerdown', () => onChange(true));
    circle.on('pointerup', () => onChange(false));
    circle.on('pointerout', () => onChange(false));
    this.scene.add
      .text(x, y, label, { fontSize: `${Math.round(radius)}px`, color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH + 1);
    return circle;
  }

  onPointerDown(pointer) {
    if (this.joystickPointerId !== null) return;
    const d = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.baseX, this.baseY);
    if (d <= this.baseRadius * 2) {
      this.joystickPointerId = pointer.id;
      this.updateKnob(pointer);
    }
  }

  onPointerMove(pointer) {
    if (pointer.id === this.joystickPointerId) this.updateKnob(pointer);
  }

  onPointerUp(pointer) {
    if (pointer.id === this.joystickPointerId) {
      this.joystickPointerId = null;
      this.dx = 0;
      this.dy = 0;
      this.knob.setPosition(this.baseX, this.baseY);
    }
  }

  updateKnob(pointer) {
    const dx = pointer.x - this.baseX;
    const dy = pointer.y - this.baseY;
    const dist = Math.min(Math.hypot(dx, dy), this.baseRadius);
    const angle = Math.atan2(dy, dx);
    this.knob.setPosition(this.baseX + Math.cos(angle) * dist, this.baseY + Math.sin(angle) * dist);
    const norm = dist / this.baseRadius;
    this.dx = norm > DEADZONE ? Math.cos(angle) : 0;
    this.dy = norm > DEADZONE ? Math.sin(angle) : 0;
  }

  getMovement() {
    return {
      left: this.dx < -DEADZONE,
      right: this.dx > DEADZONE,
      up: this.dy < -DEADZONE,
      down: this.dy > DEADZONE,
    };
  }
}
