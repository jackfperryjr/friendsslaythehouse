# Friends Slay the House

A browser kitchen game built with [Phaser 3](https://phaser.io/) + [Vite](https://vitejs.dev/). Cook, prep, and feed Mom and Dad to earn allowance.

## Running it

```bash
npm install
npm run dev
```

Open the printed localhost URL. The window fills the browser; the kitchen scrolls left/right as you walk.

## Controls

| Action | Keyboard | Gamepad | Touch |
| --- | --- | --- | --- |
| Move | Arrow keys / WASD | Left stick / D-pad | On-screen joystick |
| Interact (grab / cook / collect / feed) | Space | Button 0 (A / Cross) | ✓ button |
| Drop held item | X | Button 1 (B / Circle) | ✕ button |

## How it plays

1. Pick up a food icon from the counter to the right of the fridge.
2. Most foods need cooking — carry them to the oven, start it, then come back once it shows "Food's ready!" to collect.
3. Deliver the food to Mom or Dad. Matching what their thought bubble shows pays the most; feeding them late or with the wrong food still pays something.
4. Wrong item? Press the drop button to toss it on the floor.

## Project layout

```
src/
  main.js              Phaser.Game config (scenes, scale, gamepad)
  scenes/               TitleScene -> CharacterSelectScene -> KitchenScene
  entities/             Player, Parent
  systems/               Oven, Allowance, TouchControls
  config/constants.js   All tunable layout/gameplay numbers, as fractions of the room
scripts/
  slice-sprites.mjs     One-off tool: extracts animation frames from the raw character sheets
public/assets/          Backgrounds and character sprite sheets/frames
```

## Adjusting layout

Most positions (chairs, oven, food counter, walk bounds) are defined as fractions of the room in `src/config/constants.js`, so they scale to any window size. Click anywhere in the running game to log that spot's exact fraction to the browser console — handy for nudging a position without guessing.

## Re-slicing character frames

If new sprite sheets are added under `public/assets/characters/`, run:

```bash
npm run slice-sprites
```

This extracts each animation row into individual frame PNGs plus a `manifest.json` per character.

## Deploying

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`. One-time setup: in the repo's **Settings → Pages**, set "Build and deployment" source to **GitHub Actions**. The site will be served from `/friendsslaythehouse/` (see `base` in `vite.config.js`) — update both if the repo is ever renamed.
