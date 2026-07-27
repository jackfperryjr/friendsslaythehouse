// Every scene here works out its layout once, in create(), from the viewport
// size — which is the simplest thing that works right up until the window is
// resized or a phone is rotated, at which point nothing moves and the room no
// longer matches the screen.
//
// Rather than making every scene reflow itself, they just rebuild: restart the
// scene with whatever state has to survive. Restarts are cheap because the
// textures are already cached.
const SETTLE_MS = 250;

export function restartOnResize(scene, buildData = () => ({})) {
  let pending = null;

  const onResize = () => {
    pending?.remove();
    // Dragging a window edge fires this continuously — wait for it to settle.
    pending = scene.time.delayedCall(SETTLE_MS, () => scene.scene.restart(buildData()));
  };

  scene.scale.on('resize', onResize);
  scene.events.once('shutdown', () => {
    pending?.remove();
    scene.scale.off('resize', onResize);
  });
}
