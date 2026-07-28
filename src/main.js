import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { IntroScene } from './scenes/IntroScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { CharacterSelectScene } from './scenes/CharacterSelectScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { LevelScene } from './scenes/LevelScene.js';
import { LevelCompleteScene } from './scenes/LevelCompleteScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',
  backgroundColor: '#140f18',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  input: {
    gamepad: true,
    activePointers: 3, // one finger to look or drag, plus headroom for a stray thumb
  },
  scene: [
    BootScene,
    IntroScene,
    TitleScene,
    CharacterSelectScene,
    LevelSelectScene,
    LevelScene,
    LevelCompleteScene,
  ],
});

// ?debug=1 exposes the game so scene state can be inspected from the console
// (LevelScene hangs window.__level off the same flag).
if (new URLSearchParams(window.location.search).has('debug')) window.__game = game;
