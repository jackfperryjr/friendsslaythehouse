// Turns a background texture plus the viewport size into the one thing every
// other bit of LevelScene needs: a mapping between the fractional coordinates
// in levels.js and real world pixels.
//
// The room's height always equals the viewport height, so nothing is ever cut
// off vertically; its width follows the art's aspect ratio. A room wider than
// the window is what you pan through; a room narrower than the window is
// centred, and there's nothing to pan.
export class RoomLayout {
  constructor(scene, textureKey) {
    const source = scene.textures.get(textureKey).getSourceImage();
    const aspect = source.width / source.height;

    this.viewWidth = scene.scale.width;
    this.viewHeight = scene.scale.height;
    this.height = this.viewHeight;
    this.width = this.height * aspect;
    this.offsetX = Math.max(0, (this.viewWidth - this.width) / 2);
    this.scrollable = this.width > this.viewWidth;
  }

  // Fractional room coordinates -> world pixels.
  x(fx) {
    return this.offsetX + fx * this.width;
  }

  y(fy) {
    return fy * this.height;
  }

  point(fx, fy) {
    return { x: this.x(fx), y: this.y(fy) };
  }

  // World pixels -> fractional room coordinates (used by the debug logger and
  // by hit-testing a tap against item positions).
  toFractionX(worldX) {
    return (worldX - this.offsetX) / this.width;
  }

  toFractionY(worldY) {
    return worldY / this.height;
  }

  // Distances in levels.js and constants.js are in room-heights so they scale
  // with the art rather than with the pixel density of the display.
  scale(fraction) {
    return fraction * this.height;
  }

  // Camera bounds: never narrower than the window, or Phaser refuses to
  // centre a pillarboxed room.
  get cameraBounds() {
    return {
      x: 0,
      y: 0,
      width: Math.max(this.width + this.offsetX * 2, this.viewWidth),
      height: this.height,
    };
  }
}
