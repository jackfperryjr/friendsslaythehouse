import Phaser from 'phaser';
import { HUD_DEPTH } from '../config/constants.js';
import { COLORS, emojiStyle, textStyle } from './theme.js';

const MARGIN = 10;
const GAP = 6;
const LABEL_BREAKPOINT_PX = 820; // below this the strip goes icon-only

// The level's "key": a strip of chips across the top of the screen, one per
// item, that grey out and get a tick as they're found. It's the only thing
// covering the room, so it stays as short as it can — icon-only on a phone,
// icon + name when there's room, and tappable to switch between the two.
export class FindList {
  constructor(scene, items) {
    this.scene = scene;
    this.items = items;
    this.chips = new Map();
    this.showLabels = scene.scale.width >= LABEL_BREAKPOINT_PX;

    this.container = scene.add.container(0, 0).setScrollFactor(0).setDepth(HUD_DEPTH);
    this.panel = scene.add.graphics().setScrollFactor(0).setDepth(HUD_DEPTH - 1);

    this.build();
  }

  get chipHeight() {
    return Phaser.Math.Clamp(this.scene.scale.height * 0.058, 30, 46);
  }

  build() {
    this.container.removeAll(true);
    this.chips.clear();

    const scene = this.scene;
    const chipH = this.chipHeight;
    const iconSize = Math.round(chipH * 0.6);
    const labelSize = Math.round(chipH * 0.34);
    const maxWidth = scene.scale.width - MARGIN * 2;

    // Measure every chip first so rows can be packed and then centred.
    const measured = this.items.map((item) => {
      let width = chipH;
      let labelText = null;
      if (this.showLabels) {
        labelText = scene.add.text(0, 0, item.label, textStyle(labelSize)).setOrigin(0, 0.5);
        width = chipH * 0.9 + labelText.width + chipH * 0.3;
      }
      return { item, width, labelText };
    });

    const rows = [];
    let row = [];
    let rowWidth = 0;
    for (const entry of measured) {
      const next = rowWidth === 0 ? entry.width : rowWidth + GAP + entry.width;
      if (row.length && next > maxWidth) {
        rows.push({ entries: row, width: rowWidth });
        row = [];
        rowWidth = 0;
      }
      row.push(entry);
      rowWidth = rowWidth === 0 ? entry.width : rowWidth + GAP + entry.width;
    }
    if (row.length) rows.push({ entries: row, width: rowWidth });

    let y = MARGIN + chipH / 2;
    for (const { entries, width } of rows) {
      let x = (scene.scale.width - width) / 2;
      for (const { item, width: chipW, labelText } of entries) {
        this.chips.set(item.id, this.makeChip(item, x, y, chipW, chipH, iconSize, labelText));
        x += chipW + GAP;
      }
      y += chipH + GAP;
    }

    this.height = y - chipH / 2 - GAP + MARGIN;
    this.panel
      .clear()
      .fillStyle(0x140f18, 0.55)
      .fillRoundedRect(MARGIN / 2, 0, scene.scale.width - MARGIN, this.height, 12);

    // Tapping the strip itself toggles the names on and off rather than
    // reaching the room behind it.
    this.hitArea = new Phaser.Geom.Rectangle(MARGIN / 2, 0, scene.scale.width - MARGIN, this.height);
  }

  makeChip(item, x, y, width, height, iconSize, labelText) {
    const scene = this.scene;
    const background = scene.add
      .rectangle(x + width / 2, y, width, height, 0xffffff, 0.12)
      .setStrokeStyle(2, 0xffffff, 0.25);
    const icon = scene.add.text(x + height * 0.45, y, item.emoji, emojiStyle(iconSize)).setOrigin(0.5);
    // Badged over the icon's corner rather than set beside the label: a tick
    // in its own column would cost twelve chips' worth of width and push the
    // whole strip onto a second row.
    const tick = scene.add
      .text(
        x + height * 0.72,
        y - height * 0.24,
        '✓',
        textStyle(iconSize * 0.7, { color: COLORS.good, fontStyle: 'bold' })
      )
      .setOrigin(0.5)
      .setVisible(false)
      .setShadow(0, 0, '#000000', 4);

    this.container.add([background, icon, tick]);
    if (labelText) {
      labelText.setPosition(x + height * 0.9, y);
      this.container.add(labelText);
    }

    return { background, icon, tick, labelText };
  }

  markFound(itemId) {
    const chip = this.chips.get(itemId);
    if (!chip) return;
    chip.background.setFillStyle(COLORS.goodHex, 0.18);
    chip.icon.setAlpha(0.4);
    chip.labelText?.setAlpha(0.4);
    chip.tick.setVisible(true);
    this.scene.tweens.add({
      targets: [chip.background, chip.icon, chip.tick],
      scale: 1.18,
      duration: 140,
      yoyo: true,
      ease: 'Back.easeOut',
    });
  }

  // Where a collected item should fly to on the way into the list.
  chipPosition(itemId) {
    const chip = this.chips.get(itemId);
    return chip ? { x: chip.icon.x, y: chip.icon.y } : { x: this.scene.scale.width / 2, y: MARGIN };
  }

  // LevelScene checks this before treating a tap as a look at the room.
  containsPoint(screenX, screenY) {
    return this.hitArea.contains(screenX, screenY);
  }

  toggleLabels() {
    this.showLabels = !this.showLabels;
    const found = [...this.chips.entries()]
      .filter(([, chip]) => chip.tick.visible)
      .map(([id]) => id);
    this.build();
    for (const id of found) this.markFound(id);
  }

  destroy() {
    this.container.destroy(true);
    this.panel.destroy();
  }
}
