import Phaser from 'phaser';
import {
  PLAYER_SPEED_FRACTION,
  PLAYER_HEIGHT_FRACTION,
  PARENT_HEIGHT_FRACTION,
  WALK_BOUNDS_FRACTION,
  INTERACT_RADIUS_FRACTION,
  OVEN_FRACTION,
  COOK_DURATION_MS,
  FOOD_TYPES,
  FOOD_OPTIONS_FRACTION,
  FOOD_OPTION_ICON_SIZE,
  CHAIRS_FRACTION,
  PLAYER_START_FRACTION,
  TABLE_DEPTH_Y_FRACTION,
  TABLE_OVERLAY_DEPTH,
  POINTS_FEED_MATCH,
  POINTS_FEED_HUNGRY,
  POINTS_FEED_CONTENT,
  GAMEPAD_DEADZONE,
} from '../config/constants.js';
import { Player } from '../entities/Player.js';
import { Parent } from '../entities/Parent.js';
import { Oven } from '../systems/Oven.js';
import { Allowance } from '../systems/Allowance.js';
import { TouchControls } from '../systems/TouchControls.js';

const IDLE_ROW = 3;
const IDLE_FRAME_COUNT = 6; // col6/col7 on this row were trimmed (bad transition frames)
const WALK_ROW = 6;
const WALK_FRAME_COUNT = 8;

const SIT_ROW = 6;
const SIT_COLS = [0, 2, 3, 4, 5, 6]; // col1 and col7 were trimmed from both parent sheets

const RESIZE_DEBOUNCE_MS = 250;

export class KitchenScene extends Phaser.Scene {
  constructor() {
    super('KitchenScene');
  }

  init(data) {
    this.characterKey = data?.characterKey || 'callum';
  }

  preload() {
    this.load.image('kitchen-back', 'assets/backgrounds/kitchen_clean_02.png');
    this.load.image('kitchen-table-overlay', 'assets/backgrounds/kitchen_clean_01.png');

    for (let i = 0; i < IDLE_FRAME_COUNT; i++) {
      this.load.image(`${this.characterKey}-idle-${i}`, `assets/characters/${this.characterKey}/row${IDLE_ROW}_col${i}.png`);
    }
    for (let i = 0; i < WALK_FRAME_COUNT; i++) {
      this.load.image(`${this.characterKey}-walk-${i}`, `assets/characters/${this.characterKey}/row${WALK_ROW}_col${i}.png`);
    }

    for (const parentKey of ['mom', 'dad']) {
      for (const col of SIT_COLS) {
        this.load.image(`${parentKey}-sit-${col}`, `assets/characters/${parentKey}/row${SIT_ROW}_col${col}.png`);
      }
    }
  }

  create() {
    const viewportWidth = this.scale.width;
    const viewportHeight = this.scale.height;

    const bg = this.add.image(0, 0, 'kitchen-back').setOrigin(0, 0);

    // "Cover" fit: scale the background so it fills the whole window with no
    // letterboxing. Whichever dimension doesn't need to overflow to do that
    // becomes the scrollable "room" — normally that's the width, since the
    // background is a much wider banner than any browser window's aspect
    // ratio, which is exactly the room-scrolling effect we want.
    const scale = Math.max(viewportWidth / bg.width, viewportHeight / bg.height);
    const worldWidth = bg.width * scale;
    const worldHeight = bg.height * scale;
    bg.setDisplaySize(worldWidth, worldHeight);
    bg.setDepth(-100);

    // The table/chairs/lamp overlay is a same-composition cutout with
    // everything else transparent. It's drawn at a depth between the back
    // layer and the player so the player's depth can be flipped above or
    // below it each frame, depending on which side of the table they're on.
    const tableOverlay = this.add.image(0, 0, 'kitchen-table-overlay').setOrigin(0, 0);
    tableOverlay.setDisplaySize(worldWidth, worldHeight);
    tableOverlay.setDepth(TABLE_OVERLAY_DEPTH);

    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.tableDepthY = TABLE_DEPTH_Y_FRACTION * worldHeight;

    this.anims.create({
      key: `${this.characterKey}-idle`,
      frames: Array.from({ length: IDLE_FRAME_COUNT }, (_, i) => ({ key: `${this.characterKey}-idle-${i}` })),
      frameRate: 4,
      repeat: -1,
    });
    this.anims.create({
      key: `${this.characterKey}-walk`,
      frames: Array.from({ length: WALK_FRAME_COUNT }, (_, i) => ({ key: `${this.characterKey}-walk-${i}` })),
      frameRate: 9,
      repeat: -1,
    });
    for (const parentKey of ['mom', 'dad']) {
      this.anims.create({
        key: `${parentKey}-sit`,
        frames: SIT_COLS.map((col) => ({ key: `${parentKey}-sit-${col}` })),
        frameRate: 3,
        repeat: -1,
        yoyo: true,
      });
    }

    const playerScale = (PLAYER_HEIGHT_FRACTION * worldHeight) / 235; // ~native frame height
    const parentScale = (PARENT_HEIGHT_FRACTION * worldHeight) / 230;

    const bounds = {
      x1: WALK_BOUNDS_FRACTION.x1 * worldWidth,
      x2: WALK_BOUNDS_FRACTION.x2 * worldWidth,
      y1: WALK_BOUNDS_FRACTION.y1 * worldHeight,
      y2: WALK_BOUNDS_FRACTION.y2 * worldHeight,
    };
    this.interactRadius = INTERACT_RADIUS_FRACTION * worldHeight;

    this.player = new Player(
      this,
      PLAYER_START_FRACTION.x * worldWidth,
      PLAYER_START_FRACTION.y * worldHeight,
      this.characterKey,
      { scale: playerScale, speed: PLAYER_SPEED_FRACTION * worldHeight, bounds }
    );

    // Parents sit in the same depth band as the table/chairs overlay (added
    // after it, so they draw on top of the overlay's chair art) — the player
    // then flips above or below that whole band together, so crossing the
    // depth line moves them behind or in front of the table, chairs, and
    // both parents all at once.
    this.parents = Object.entries(CHAIRS_FRACTION).map(([key, chair]) => {
      const parent = new Parent(this, key, chair.x * worldWidth, chair.y * worldHeight, chair.label, chair.facing, parentScale);
      parent.sprite.setDepth(TABLE_OVERLAY_DEPTH);
      return parent;
    });

    this.oven = new Oven(this, OVEN_FRACTION.x * worldWidth, OVEN_FRACTION.y * worldHeight, {
      icon: '🔥',
      duration: COOK_DURATION_MS,
    });

    // One icon per food, laid out on the counter to the right of the fridge —
    // walking up to one and interacting grabs that specific food (no random
    // chance, no timer/progress bar; picking an option is meant to feel
    // instant, like browsing a menu).
    this.foodOptions = FOOD_TYPES.map((food, i) => ({
      food,
      x: FOOD_OPTIONS_FRACTION.xs[i] * worldWidth,
      y: FOOD_OPTIONS_FRACTION.y * worldHeight,
      marker: this.add.text(FOOD_OPTIONS_FRACTION.xs[i] * worldWidth, FOOD_OPTIONS_FRACTION.y * worldHeight, food.emoji, {
        fontSize: FOOD_OPTION_ICON_SIZE,
      }).setOrigin(0.5),
    }));

    this.allowance = new Allowance(this);

    const cam = this.cameras.main;
    cam.scrollY = Phaser.Math.Clamp((worldHeight - viewportHeight) / 2, 0, Math.max(0, worldHeight - viewportHeight));
    this.cameraTargetX = this.player.x;

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');
    this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.dropKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    this.gamepadInteractPrev = false;
    this.gamepadDropPrev = false;
    this.touchInteractPrev = false;
    this.touchDropPrev = false;

    this.touchControls = new TouchControls(this);

    // Phaser's Scale Manager fires its own 'resize' events while settling into
    // its initial size right after boot, not just on real window resizes. Only
    // react once the reported size has actually changed meaningfully, or this
    // restarts the scene in a loop before it ever stabilizes.
    const onResize = (gameSize) => {
      if (Math.abs(gameSize.width - viewportWidth) < 2 && Math.abs(gameSize.height - viewportHeight) < 2) {
        return;
      }
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => this.scene.restart({ characterKey: this.characterKey }), RESIZE_DEBOUNCE_MS);
    };
    this.scale.on('resize', onResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', onResize);
      clearTimeout(this.resizeTimer);
    });

    // Dev tool: click anywhere in the scene to log its position as a fraction
    // of the room (the same units CHAIRS_FRACTION / OVEN_FRACTION /
    // WALK_BOUNDS_FRACTION use in constants.js), so layout spots can be tuned
    // by clicking on the art instead of guessing.
    this.input.on('pointerdown', (pointer) => {
      const fx = (pointer.worldX / this.worldWidth).toFixed(3);
      const fy = (pointer.worldY / this.worldHeight).toFixed(3);
      console.log(`fraction: x=${fx}, y=${fy}  (world px: ${pointer.worldX.toFixed(0)}, ${pointer.worldY.toFixed(0)})`);
    });
  }

  update(time, delta) {
    const input = {
      left: this.cursors.left.isDown || this.wasd.A.isDown,
      right: this.cursors.right.isDown || this.wasd.D.isDown,
      up: this.cursors.up.isDown || this.wasd.W.isDown,
      down: this.cursors.down.isDown || this.wasd.S.isDown,
    };

    let gamepadInteract = false;
    let gamepadDrop = false;
    const pad = this.input.gamepad && this.input.gamepad.getPad(0);
    if (pad) {
      const { x: axisX, y: axisY } = pad.leftStick;
      if (axisX < -GAMEPAD_DEADZONE || pad.left) input.left = true;
      if (axisX > GAMEPAD_DEADZONE || pad.right) input.right = true;
      if (axisY < -GAMEPAD_DEADZONE || pad.up) input.up = true;
      if (axisY > GAMEPAD_DEADZONE || pad.down) input.down = true;
      gamepadInteract = pad.buttons[0]?.pressed ?? false;
      gamepadDrop = pad.buttons[1]?.pressed ?? false;
    }

    let touchInteract = false;
    let touchDrop = false;
    if (this.touchControls.enabled) {
      const touchMove = this.touchControls.getMovement();
      input.left = input.left || touchMove.left;
      input.right = input.right || touchMove.right;
      input.up = input.up || touchMove.up;
      input.down = input.down || touchMove.down;
      touchInteract = this.touchControls.actionDown;
      touchDrop = this.touchControls.dropDown;
    }

    this.player.update(delta, input);
    const playerDepth = this.player.y < this.tableDepthY ? TABLE_OVERLAY_DEPTH - 1 : TABLE_OVERLAY_DEPTH + 1;
    this.player.sprite.setDepth(playerDepth);
    this.player.heldIcon.setDepth(TABLE_OVERLAY_DEPTH + 2);

    const cam = this.cameras.main;
    const targetScrollX = Phaser.Math.Clamp(
      this.player.x - cam.width / 2,
      0,
      Math.max(0, this.worldWidth - cam.width)
    );
    cam.scrollX += (targetScrollX - cam.scrollX) * 0.15;

    const interactJustPressed =
      Phaser.Input.Keyboard.JustDown(this.interactKey) ||
      (gamepadInteract && !this.gamepadInteractPrev) ||
      (touchInteract && !this.touchInteractPrev);
    this.gamepadInteractPrev = gamepadInteract;
    this.touchInteractPrev = touchInteract;
    if (interactJustPressed) {
      this.handleInteract();
    }

    const dropJustPressed =
      Phaser.Input.Keyboard.JustDown(this.dropKey) || (gamepadDrop && !this.gamepadDropPrev) || (touchDrop && !this.touchDropPrev);
    this.gamepadDropPrev = gamepadDrop;
    this.touchDropPrev = touchDrop;
    if (dropJustPressed && this.player.heldFood) {
      this.tossFoodOnFloor(this.player.heldFood);
      this.player.setHeldFood(null);
    }
  }

  // Purely cosmetic: flings the dropped food off to one side with a little
  // hop-and-bounce, lets it sit on the floor for a moment, then fades it out.
  tossFoodOnFloor(food) {
    const startX = this.player.x;
    const startY = this.player.y - this.player.sprite.displayHeight * 0.45;
    const direction = Phaser.Math.RND.pick([-1, 1]);
    const landX = startX + direction * Phaser.Math.Between(50, 90);
    const landY = this.player.y - 4;
    const hopApexY = startY - 50;

    const tossIcon = this.add.text(startX, startY, food.emoji, { fontSize: '34px' }).setOrigin(0.5, 1);
    tossIcon.setDepth(TABLE_OVERLAY_DEPTH + 10);

    this.tweens.add({
      targets: tossIcon,
      x: landX,
      angle: direction * Phaser.Math.Between(180, 360),
      duration: 450,
      ease: 'Cubic.easeOut',
    });
    this.tweens.add({
      targets: tossIcon,
      y: hopApexY,
      duration: 180,
      ease: 'Quad.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: tossIcon,
          y: landY,
          duration: 270,
          ease: 'Bounce.easeOut',
          onComplete: () => {
            this.time.delayedCall(1400, () => {
              this.tweens.add({
                targets: tossIcon,
                alpha: 0,
                duration: 300,
                onComplete: () => tossIcon.destroy(),
              });
            });
          },
        });
      },
    });
  }

  handleInteract() {
    const distTo = (x, y) => Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
    const heldFood = this.player.heldFood;

    // Stations sit close together along the same counter, so rather than a
    // fixed priority order, find every interactable currently in range and
    // act on whichever one the player is actually standing closest to.
    const candidates = [];
    if (!heldFood) {
      if (this.oven.state === 'ready') {
        candidates.push({ type: 'collect', dist: distTo(this.oven.x, this.oven.y) });
      }
      for (const option of this.foodOptions) {
        candidates.push({ type: 'grab', food: option.food, dist: distTo(option.x, option.y) });
      }
    }
    if (heldFood && heldFood.needsCooking && !heldFood.cooked && this.oven.state === 'idle') {
      candidates.push({ type: 'oven', dist: distTo(this.oven.x, this.oven.y) });
    }
    if (heldFood && heldFood.cooked) {
      for (const parent of this.parents) {
        candidates.push({ type: 'feed', parent, dist: distTo(parent.x, parent.y) });
      }
    }

    const inRange = candidates.filter((c) => c.dist <= this.interactRadius);
    if (inRange.length === 0) return;
    inRange.sort((a, b) => a.dist - b.dist);
    const chosen = inRange[0];

    if (chosen.type === 'grab') {
      const food = { ...chosen.food };
      food.cooked = !food.needsCooking;
      this.player.setHeldFood(food);
    } else if (chosen.type === 'oven') {
      // The oven holds the food while it cooks — not the player — so it
      // can't get visually lost on the player sprite.
      this.oven.startCooking(heldFood);
      this.player.setHeldFood(null);
    } else if (chosen.type === 'collect') {
      this.player.setHeldFood(this.oven.collect());
    } else if (chosen.type === 'feed') {
      const matched = chosen.parent.hungry && chosen.parent.wantedFood?.key === heldFood.key;
      const wasHungry = chosen.parent.feed();
      const points = matched ? POINTS_FEED_MATCH : wasHungry ? POINTS_FEED_HUNGRY : POINTS_FEED_CONTENT;
      this.allowance.award(points, chosen.parent.x, chosen.parent.y - 100);
      this.player.setHeldFood(null);
    }
  }
}
