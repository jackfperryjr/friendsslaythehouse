import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { CharacterSelectScene } from './scenes/CharacterSelectScene.js';
import { LevelSelectScene } from './scenes/LevelSelectScene.js';
import { LevelScene } from './scenes/LevelScene.js';
import { LevelCompleteScene } from './scenes/LevelCompleteScene.js';

new Phaser.Game({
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
    TitleScene,
    CharacterSelectScene,
    LevelSelectScene,
    LevelScene,
    LevelCompleteScene,
  ],
});
