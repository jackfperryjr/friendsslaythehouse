import Phaser from 'phaser';
import {
  CAMERA_EDGE_PAN_FRACTION,
  CAMERA_EDGE_PAN_SPEED,
  CAMERA_LERP,
  DRAG_THRESHOLD_PX,
  FOREGROUND_DEPTH,
  GAMEPAD_DEADZONE,
  HUD_DEPTH,
  ITEM_DEPTH,
  ITEM_HIT_PADDING_FRACTION,
  ITEM_SIZE_FRACTION,
  PLAYER_FOLLOW_SLACK_FRACTION,
} from '../config/constants.js';
import { LEVELS } from '../config/levels.js';
import { Player } from '../entities/Player.js';
import { RoomLayout } from '../systems/RoomLayout.js';
import { SeekCursor } from '../systems/SeekCursor.js';
import { FindList } from '../ui/FindList.js';
import { formatTime } from '../systems/Progress.js';
import { restartOnResize } from '../systems/relayout.js';
import { EdgeDetector } from '../systems/EdgeDetector.js';
import { createTapGuard } from '../systems/tapGuard.js';
import { COLORS, emojiStyle, textStyle } from '../ui/theme.js';

// One level of the seek-and-find. Everything the player does funnels through a
// single verb — "look here" at a point in the room — which every input device
// can produce:
//
//   touch / mouse  tap or click the spot (drag instead to pan the room)
//   gamepad        left stick moves a reticle, A looks where it is
//   keyboard       arrows/WASD move the reticle, Space/Enter looks
//
// Wherever you last looked is also where the character walks to, so they trail
// around the room after you instead of needing to be driven separately.
export class LevelScene extends Phaser.Scene {
  constructor() {
    super('LevelScene');
  }

  init(data) {
    this.levelIndex = data.levelIndex ?? 0;
    this.level = LEVELS[this.levelIndex];
    this.characterKey = data.characterKey ?? 'conrad';
    // Set when the scene is rebuilding itself after a resize — see
    // restartOnResize. Carries the run so far across the rebuild.
    this.resume = data.resume ?? null;
    this.debug = new URLSearchParams(window.location.search).has('debug');
    this.loadingUi = [];
  }

  get bgKey() {
    return `bg-${this.level.id}`;
  }

  get fgKey() {
    return `fg-${this.level.id}`;
  }

  preload() {
    // Backgrounds are megabytes each, so they're fetched per level rather than
    // up front — which means this scene needs its own progress bar.
    this.showLoadingBar();
    this.load.image(this.bgKey, this.level.background);
    if (this.level.foreground) this.load.image(this.fgKey, this.level.foreground);
  }

  showLoadingBar() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(COLORS.ink);

    const barWidth = Math.min(width * 0.6, 420);
    const label = this.add
      .text(width / 2, height / 2 - 40, `Loading ${this.level.name}…`, textStyle(20))
      .setOrigin(0.5);
    const track = this.add.rectangle(width / 2, height / 2 + 10, barWidth, 12, 0xffffff, 0.15);
    const fill = this.add
      .rectangle(track.x - barWidth / 2, track.y, 0, 12, COLORS.accentHex)
      .setOrigin(0, 0.5);

    this.loadingUi = [label, track, fill];
    this.load.on('progress', (value) => fill.setSize(barWidth * value, 12));
  }

  create() {
    // Cleared here rather than on the loader's 'complete' event: coming back to
    // a level the player has already visited, everything is cached and the
    // loader never runs at all.
    for (const object of this.loadingUi) object.destroy();
    this.loadingUi = [];

    const layout = new RoomLayout(this, this.bgKey);
    this.layout = layout;

    const bounds = layout.cameraBounds;
    this.cameras.main.setBackgroundColor('#0b080e');
    this.cameras.main.setBounds(bounds.x, bounds.y, bounds.width, bounds.height);

    this.add.image(layout.offsetX, 0, this.bgKey).setOrigin(0, 0).setDisplaySize(layout.width, layout.height);

    this.spawnItems();

    if (this.level.foreground) {
      // Above the items — so things tucked behind furniture are genuinely
      // half-hidden — but below the character, who should never vanish.
      this.add
        .image(layout.offsetX, 0, this.fgKey)
        .setOrigin(0, 0)
        .setDisplaySize(layout.width, layout.height)
        .setDepth(FOREGROUND_DEPTH);
    }

    this.player = new Player(this, this.characterKey, layout, this.level);
    this.followPlayer({ snap: true });

    this.findList = new FindList(this, this.level.items);
    this.cursor = new SeekCursor(this, this.findList.height);

    this.foundCount = 0;
    this.looks = this.resume?.looks ?? 0;
    this.startedAt = this.time.now - (this.resume?.elapsedMs ?? 0);
    this.finished = false;

    this.buildStatusBar();
    this.bindPointer();
    this.bindKeyboard();
    this.pad = new EdgeDetector();

    if (this.resume) this.restoreFound(this.resume.found);
    else {
      const lookAlikes = this.level.decoys?.length
        ? 'Watch out for look-alikes!'
        : `Find all ${this.level.items.length}!`;
      this.showBanner(this.level.name, lookAlikes);
    }

    restartOnResize(this, () => ({
      levelIndex: this.levelIndex,
      characterKey: this.characterKey,
      resume: this.finished
        ? null
        : {
            found: this.itemStates.filter((state) => state.found).map((state) => state.item.id),
            looks: this.looks,
            elapsedMs: this.time.now - this.startedAt,
          },
    }));

    this.warnIfPortrait();

    // ?debug=1 also hands the live scene to the console, so item fractions can
    // be checked against the camera without guessing where it has scrolled to.
    if (this.debug) window.__level = this;
  }

  // Re-applies a rebuilt scene's already-found items, silently — no pop, no
  // fly-to-the-checklist, since the player found these before the resize.
  restoreFound(foundIds) {
    for (const id of foundIds) {
      const state = this.itemStates.find((candidate) => candidate.item.id === id);
      if (!state) continue;
      state.found = true;
      state.sprite.destroy();
      this.foundCount += 1;
      this.findList.markFound(id);
    }
    this.updateStatus();
    if (this.foundCount === this.level.items.length) this.finish();
  }

  // A tall, narrow screen shows a sliver of a room this wide. The game still
  // works — you just drag a lot — so this is a nudge, not a wall.
  warnIfPortrait() {
    if (this.scale.height <= this.scale.width) return;
    const { width, height } = this.scale;
    const hint = this.add
      .text(width / 2, height - 40, '↻  Turn sideways to see more of the room', {
        ...textStyle(Phaser.Math.Clamp(height * 0.02, 13, 18)),
        backgroundColor: COLORS.panel,
        padding: { x: 14, y: 10 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(HUD_DEPTH + 2);
    this.tweens.add({
      targets: hint,
      alpha: 0,
      delay: 3500,
      duration: 600,
      onComplete: () => hint.destroy(),
    });
  }

  // ── items ─────────────────────────────────────────────────────────────────

  spawnItems() {
    this.itemStates = this.level.items.map((item) => this.placeEmoji(item));
    // Look-alikes. Drawn identically and mixed in among the real thing, but
    // they aren't on the checklist and can't be picked up.
    this.decoyStates = (this.level.decoys ?? []).map((decoy) => this.placeEmoji(decoy));
  }

  placeEmoji(item) {
    const position = this.layout.point(item.x, item.y);
    const size = this.layout.scale(item.size ?? ITEM_SIZE_FRACTION);
    const sprite = this.add
      .text(position.x, position.y, item.emoji, emojiStyle(size))
      .setOrigin(0.5)
      .setDepth(ITEM_DEPTH);
    if (item.angle) sprite.setAngle(item.angle);

    return {
      item,
      sprite,
      found: false,
      // A little slop on top of the drawn size, so the small ones are still
      // reachable with a fingertip.
      hitRadius: size / 2 + this.layout.scale(ITEM_HIT_PADDING_FRACTION),
    };
  }

  nearest(states, worldX, worldY) {
    let best = null;
    let bestDistance = Infinity;
    for (const state of states) {
      if (state.found) continue;
      const distance = Phaser.Math.Distance.Between(worldX, worldY, state.sprite.x, state.sprite.y);
      if (distance <= state.hitRadius && distance < bestDistance) {
        best = state;
        bestDistance = distance;
      }
    }
    return best;
  }

  itemAt(worldX, worldY) {
    return this.nearest(this.itemStates, worldX, worldY);
  }

  // ── the one verb: look at a point in the room ─────────────────────────────

  lookAt(worldX, worldY) {
    if (this.finished) return;

    // The character heads for the spot either way, stopping a little short so
    // they don't end up standing on top of whatever you're looking at.
    const slack = this.layout.scale(PLAYER_FOLLOW_SLACK_FRACTION);
    this.player.walkTo(worldX + (worldX > this.player.x ? -slack : slack), worldY);

    this.looks += 1;
    // Real items win ties against a look-alike sitting nearby, so the near
    // misses stay forgiving rather than turning into a coin flip.
    const hit = this.itemAt(worldX, worldY);
    if (hit) {
      this.collect(hit);
    } else {
      const decoy = this.nearest(this.decoyStates, worldX, worldY);
      if (decoy) this.rejectDecoy(decoy);
      else this.rippleAt(worldX, worldY);
    }
    this.updateStatus();
  }

  collect(state) {
    state.found = true;
    this.foundCount += 1;
    this.findList.markFound(state.item.id);

    const hand = this.player.handPoint;
    const target = this.findList.chipPosition(state.item.id);
    state.sprite.setDepth(HUD_DEPTH + 1);

    // Pop, hop into the character's hands, then fly up into the checklist.
    this.tweens.chain({
      targets: state.sprite,
      tweens: [
        { scale: 1.6, angle: 0, duration: 160, ease: 'Back.easeOut' },
        { x: hand.x, y: hand.y, scale: 1, duration: 260, ease: 'Quad.easeInOut' },
        {
          // The checklist is screen-fixed, so aim at the camera-relative point.
          x: target.x + this.cameras.main.scrollX,
          y: target.y + this.cameras.main.scrollY,
          scale: 0.3,
          alpha: 0,
          duration: 380,
          ease: 'Quad.easeIn',
          onComplete: () => state.sprite.destroy(),
        },
      ],
    });

    if (this.foundCount === this.level.items.length) this.finish();
  }

  // Poking a look-alike: shake it off and flash a cross, so it reads as "close,
  // but that's not the one" rather than as a tap that simply missed.
  rejectDecoy(state) {
    const { sprite } = state;
    if (this.tweens.isTweening(sprite)) return;

    const home = sprite.x;
    const nudge = sprite.displayWidth * 0.22;
    this.tweens.chain({
      targets: sprite,
      tweens: [
        { x: home - nudge, duration: 55 },
        { x: home + nudge, duration: 70, yoyo: true, repeat: 1 },
        { x: home, duration: 55 },
      ],
    });

    const cross = this.add
      .text(sprite.x, sprite.y - sprite.displayHeight * 0.7, '✕', {
        ...textStyle(this.layout.scale(0.04), { fontStyle: 'bold' }),
        color: '#ff8080',
      })
      .setOrigin(0.5)
      .setDepth(ITEM_DEPTH + 1);
    this.tweens.add({
      targets: cross,
      y: cross.y - this.layout.scale(0.04),
      alpha: 0,
      duration: 520,
      ease: 'Quad.easeOut',
      onComplete: () => cross.destroy(),
    });
  }

  rippleAt(worldX, worldY) {
    const ripple = this.add
      .circle(worldX, worldY, this.layout.scale(0.02), 0xffffff, 0)
      .setStrokeStyle(3, 0xffffff, 0.7)
      .setDepth(ITEM_DEPTH + 1);
    this.tweens.add({
      targets: ripple,
      scale: 2.4,
      alpha: 0,
      duration: 320,
      ease: 'Quad.easeOut',
      onComplete: () => ripple.destroy(),
    });
  }

  finish() {
    this.finished = true;
    const timeMs = this.time.now - this.startedAt;
    this.showBanner('Found them all!', formatTime(timeMs));
    this.time.delayedCall(1500, () =>
      this.scene.start('LevelCompleteScene', {
        levelIndex: this.levelIndex,
        characterKey: this.characterKey,
        timeMs,
        looks: this.looks,
      })
    );
  }

  // ── HUD ───────────────────────────────────────────────────────────────────

  buildStatusBar() {
    const y = this.findList.height + 20;
    const size = Phaser.Math.Clamp(this.scale.height * 0.03, 14, 22);

    this.statusText = this.add
      .text(14, y, '', textStyle(size, { fontStyle: 'bold' }))
      .setOrigin(0, 0.5)
      .setScrollFactor(0)
      .setDepth(HUD_DEPTH)
      .setShadow(0, 2, '#000000', 4);

    this.menuButton = this.makeHudButton(this.scale.width - 14, y, '☰ Rooms', () => this.leave());

    // Taps that land on these must not also count as looking at the room
    // behind them.
    this.hudButtons = [this.menuButton];

    this.updateStatus();
  }

  makeHudButton(x, y, label, onClick) {
    const size = Phaser.Math.Clamp(this.scale.height * 0.028, 13, 20);
    const button = this.add
      .text(x, y, label, {
        ...textStyle(size),
        fontFamily: emojiStyle(size).fontFamily,
        backgroundColor: '#000000aa',
        // Generous enough to be a comfortable touch target on a phone.
        padding: { x: 14, y: 12 },
      })
      .setOrigin(1, 0.5)
      .setScrollFactor(0)
      .setDepth(HUD_DEPTH)
      .setInteractive({ useHandCursor: true });
    button.on('pointerup', onClick);
    return button;
  }

  overHud(pointer) {
    if (this.findList.containsPoint(pointer.x, pointer.y)) return true;
    return this.hudButtons.some((button) => button.getBounds().contains(pointer.x, pointer.y));
  }

  updateStatus() {
    this.statusText.setText(`${this.foundCount} / ${this.level.items.length} found   🔍 ${this.looks}`);
  }

  showBanner(title, subtitle) {
    const { width, height } = this.scale;
    const banner = this.add
      .text(width / 2, height * 0.42, `${title}\n${subtitle}`, {
        ...textStyle(Phaser.Math.Clamp(height * 0.055, 22, 46), { fontStyle: 'bold' }),
        align: 'center',
        backgroundColor: COLORS.panel,
        padding: { x: 26, y: 18 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(HUD_DEPTH + 5);
    this.tweens.add({
      targets: banner,
      alpha: 0,
      delay: 900,
      duration: 500,
      onComplete: () => banner.destroy(),
    });
  }

  leave() {
    this.scene.start('LevelSelectScene', { characterKey: this.characterKey });
  }

  // ── input ─────────────────────────────────────────────────────────────────

  bindPointer() {
    this.dragStart = null;
    this.dragging = false;
    const guard = createTapGuard(this);

    this.input.on('pointerdown', (pointer) => {
      if (this.overHud(pointer)) return;
      this.dragStart = { x: pointer.x, scrollX: this.cameras.main.scrollX };
      this.dragging = false;
    });

    this.input.on('pointermove', (pointer) => {
      // A mouse being moved means the reticle is redundant; get it out of the
      // way until a stick or a key asks for it again.
      if (!pointer.wasTouch && (pointer.movementX || pointer.movementY)) this.cursor.setVisible(false);
      if (!pointer.isDown || !this.dragStart) return;

      const dx = pointer.x - this.dragStart.x;
      if (!this.dragging && Math.abs(dx) > DRAG_THRESHOLD_PX) {
        this.dragging = true;
        this.cameras.main.stopFollow();
      }
      if (this.dragging) this.cameras.main.setScroll(this.dragStart.scrollX - dx, 0);
    });

    const release = (pointer) => {
      // Ignore the tail of the tap that opened the level — otherwise entering
      // a room spends a look, or toggles the checklist, straight away.
      if (!guard.releaseIsOurs()) return;

      if (this.findList.containsPoint(pointer.x, pointer.y)) {
        this.findList.toggleLabels();
        return;
      }
      if (!this.dragStart) return;

      const wasDragging = this.dragging;
      this.dragStart = null;
      this.dragging = false;
      if (wasDragging) return;

      // Resolve the tap against the camera as it is *now*, before handing it
      // back to the character — re-following moves the camera.
      const world = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.followPlayer();
      if (this.debug) {
        const fx = this.layout.toFractionX(world.x).toFixed(3);
        const fy = this.layout.toFractionY(world.y).toFixed(3);
        console.log(`${this.level.id}  x: ${fx}, y: ${fy}`);
      }
      this.lookAt(world.x, world.y);
    };

    this.input.on('pointerup', release);
    this.input.on('pointerupoutside', () => {
      this.dragStart = null;
      this.dragging = false;
    });
  }

  bindKeyboard() {
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.input.keyboard.on('keydown-SPACE', () => this.lookAtCursor());
    this.input.keyboard.on('keydown-ENTER', () => this.lookAtCursor());
    this.input.keyboard.on('keydown-ESC', () => this.leave());
  }

  lookAtCursor() {
    if (!this.cursor.visible) {
      // First press with no reticle on screen: show it rather than firing off a
      // blind look at the middle of the room.
      this.cursor.setVisible(true);
      return;
    }
    const world = this.cursor.worldPoint(this.cameras.main);
    this.lookAt(world.x, world.y);
  }

  followPlayer({ snap = false } = {}) {
    const camera = this.cameras.main;
    const { scrollX, scrollY } = camera;
    camera.startFollow(this.player.sprite, true, CAMERA_LERP, CAMERA_LERP);
    // startFollow snaps the camera straight onto its target — wanted on the
    // first frame of the level, jarring afterwards. Everywhere else, put the
    // scroll back and let the lerp ease across, so picking up again after
    // panning the room doesn't jump the view out from under you.
    if (!snap) camera.setScroll(scrollX, scrollY);
  }

  readAimInput() {
    let dx = 0;
    let dy = 0;
    const k = this.keys;
    if (k.LEFT.isDown || k.A.isDown) dx -= 1;
    if (k.RIGHT.isDown || k.D.isDown) dx += 1;
    if (k.UP.isDown || k.W.isDown) dy -= 1;
    if (k.DOWN.isDown || k.S.isDown) dy += 1;

    const pad = this.input.gamepad?.getPad(0);
    if (pad) {
      if (Math.abs(pad.leftStick.x) > GAMEPAD_DEADZONE) dx += pad.leftStick.x;
      if (Math.abs(pad.leftStick.y) > GAMEPAD_DEADZONE) dy += pad.leftStick.y;
      if (pad.left) dx -= 1;
      if (pad.right) dx += 1;
      if (pad.up) dy -= 1;
      if (pad.down) dy += 1;

      if (this.pad.rose('look', pad.buttons[0]?.pressed ?? false)) this.lookAtCursor(); // A / cross
      if (this.pad.rose('back', pad.buttons[1]?.pressed ?? false)) this.leave(); // B / circle
    }

    const length = Math.hypot(dx, dy);
    return length > 1 ? { dx: dx / length, dy: dy / length } : { dx, dy };
  }

  update(time, delta) {
    const { dx, dy } = this.readAimInput();
    this.cursor.move(delta, dx, dy);

    // Nudging the reticle against a screen edge scrolls the room — the
    // reticle's equivalent of dragging it with a finger.
    const pan = this.cursor.edgePan(delta, CAMERA_EDGE_PAN_FRACTION, CAMERA_EDGE_PAN_SPEED);
    if (pan !== 0) {
      this.cameras.main.stopFollow();
      this.cameras.main.setScroll(this.cameras.main.scrollX + pan, 0);
    }

    // With the reticle up, the character keeps trailing after it, so walking
    // never has to be steered separately.
    if (this.cursor.visible && (dx !== 0 || dy !== 0)) {
      const world = this.cursor.worldPoint(this.cameras.main);
      const slack = this.layout.scale(PLAYER_FOLLOW_SLACK_FRACTION);
      this.player.walkTo(world.x + (world.x > this.player.x ? -slack : slack), world.y);
    }

    this.player.update(delta);
  }
}
