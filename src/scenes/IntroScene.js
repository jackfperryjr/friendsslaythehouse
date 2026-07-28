import Phaser from 'phaser';
import { INTRO_FONT } from '../ui/theme.js';

// The credits that open Friends Slay the Dragon, carried over: produced by
// Jack, inspired by the boys, developed by Claude. Three slides that fade up,
// hold, and fade out, with any input skipping straight to the title.

const FADE_MS = 600;
const HOLD_MS = 1600;
const SLIDE_MS = FADE_MS + HOLD_MS + FADE_MS + 200;

export class IntroScene extends Phaser.Scene {
  constructor() {
    super('IntroScene');
  }

  preload() {
    this.load.image('intro-jack', 'assets/intro/jack.png');
    this.load.image('intro-splat', 'assets/intro/splat.png');
    for (const boy of ['conrad', 'carter', 'callum']) {
      this.load.image(`intro-${boy}`, `assets/intro/${boy}.gif`);
    }
  }

  create() {
    this.cameras.main.setBackgroundColor('#000000');
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.skipped = false;

    // Sitting through the credits every launch gets old fast, so anything at
    // all cuts to the title.
    this.input.once('pointerup', () => this.skip());
    this.input.keyboard?.once('keydown', () => this.skip());
    this.input.gamepad?.once(Phaser.Input.Gamepad.Events.BUTTON_DOWN, () => this.skip());

    let at = 300;
    this.producedBy(at);
    at += SLIDE_MS;
    this.inspiredBy(at);
    at += SLIDE_MS;
    this.developedBy(at);
    at += SLIDE_MS;

    this.time.delayedCall(at + 100, () => this.toTitle());
  }

  skip() {
    if (this.skipped) return;
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.toTitle();
  }

  toTitle() {
    if (this.skipped) return;
    this.skipped = true;
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('TitleScene'));
  }

  // Slides are laid out against the shorter side so they hold together on a
  // phone as well as a monitor.
  get unit() {
    return Math.min(this.scale.width, this.scale.height * 1.4);
  }

  // ── slide 1: produced by jack ─────────────────────────────────────────────

  producedBy(startAt) {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    const size = this.unit * 0.17;

    const label = this.label(cx, cy - size * 0.95, 'PRODUCED BY');
    const portrait = this.add.image(cx, cy, 'intro-jack').setDisplaySize(size, size).setAlpha(0);
    const name = this.add
      .text(cx, cy + size * 0.85, 'JACK', this.nameStyle(this.unit * 0.03, '#c9c6cc'))
      .setOrigin(0.5)
      .setAlpha(0)
      .setScale(0.7);

    this.playSlide(startAt, [label, portrait, name], this.rules(cx, cy - size * 0.95), name);
  }

  // ── slide 2: inspired by the boys ─────────────────────────────────────────

  inspiredBy(startAt) {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    const size = this.unit * 0.13;
    const spacing = size * 1.24;

    const label = this.label(cx, cy - size * 1.25, 'INSPIRED BY');
    const boys = ['carter', 'callum', 'conrad'].map((boy, i) =>
      this.add
        .image(cx + (i - 1) * spacing, cy, `intro-${boy}`)
        .setDisplaySize(size, size)
        .setAlpha(0)
    );
    const name = this.add
      .text(cx, cy + size * 1.2, 'THE BOYS', this.nameStyle(this.unit * 0.036, '#f23906'))
      .setOrigin(0.5)
      .setAlpha(0)
      .setScale(0.7);

    this.playSlide(startAt, [label, ...boys, name], this.rules(cx, cy - size * 1.25), name);
  }

  // ── slide 3: developed by claude ──────────────────────────────────────────

  developedBy(startAt) {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    const nameSize = this.unit * 0.072;

    const label = this.label(cx, cy - nameSize * 1.5, 'DEVELOPED BY');
    const name = this.add
      .text(0, cy, 'CLAUDE', this.nameStyle(nameSize, '#d97757'))
      .setOrigin(0.5)
      .setAlpha(0)
      .setScale(0.7);
    const sub = this.add
      .text(cx, cy + nameSize * 1.5, '( AN ANTHROPIC AI )', this.labelStyle(this.unit * 0.018))
      .setOrigin(0.5)
      .setAlpha(0);

    // Splat and wordmark centred as one group, so the pair reads as a logo
    // rather than as two things that happen to be near each other.
    const splatSize = nameSize * 1.15;
    const gap = nameSize * 0.25;
    const groupWidth = splatSize + gap + name.width;
    const splat = this.add
      .image(cx - groupWidth / 2 + splatSize / 2, cy, 'intro-splat')
      .setDisplaySize(splatSize, splatSize)
      .setAlpha(0);
    name.setX(cx - groupWidth / 2 + splatSize + gap + name.width / 2);

    this.playSlide(startAt, [label, splat, name, sub], this.rules(cx, cy - nameSize * 1.5), name);
  }

  // ── shared bits ───────────────────────────────────────────────────────────

  labelStyle(size) {
    return { fontFamily: INTRO_FONT, fontSize: `${Math.round(size)}px`, color: '#8a8194' };
  }

  nameStyle(size, color) {
    return {
      fontFamily: INTRO_FONT,
      fontSize: `${Math.round(size)}px`,
      color,
      stroke: '#000000',
      strokeThickness: Math.max(4, size * 0.2),
    };
  }

  label(x, y, text) {
    return this.add.text(x, y, text, this.labelStyle(this.unit * 0.022)).setOrigin(0.5).setAlpha(0);
  }

  // Hairlines either side of the label, drawn in from nothing.
  rules(cx, y) {
    const width = this.unit * 0.22;
    const offset = this.unit * 0.3;
    return [
      this.add.rectangle(cx - offset, y, width, 1, 0x6a5f75, 0),
      this.add.rectangle(cx + offset, y, width, 1, 0x6a5f75, 0),
    ];
  }

  playSlide(startAt, objects, rules, popTarget) {
    this.time.delayedCall(startAt, () => {
      if (this.skipped) return;
      this.tweens.add({ targets: objects, alpha: 1, duration: FADE_MS });
      this.tweens.add({ targets: rules, alpha: 0.6, duration: FADE_MS + 200 });
      this.tweens.add({
        targets: popTarget,
        scaleX: 1,
        scaleY: 1,
        duration: FADE_MS + 80,
        ease: 'Back.Out',
      });
      this.time.delayedCall(FADE_MS + HOLD_MS, () => {
        if (this.skipped) return;
        this.tweens.add({ targets: [...objects, ...rules], alpha: 0, duration: FADE_MS });
      });
    });
  }
}
