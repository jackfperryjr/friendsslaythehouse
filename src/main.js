import Phaser from 'phaser';
import { TitleScene } from './scenes/TitleScene.js';
import { CharacterSelectScene } from './scenes/CharacterSelectScene.js';
import { KitchenScene } from './scenes/KitchenScene.js';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'app',
  backgroundColor: '#000000',
  pixelArt: false,
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  input: {
    gamepad: true,
    activePointers: 4, // joystick + action + drop, with headroom
  },
  scene: [TitleScene, CharacterSelectScene, KitchenScene],
});
