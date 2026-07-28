// The pointer-side twin of EdgeDetector.
//
// Phaser delivers a scene change on the next frame, so the finger that started
// a tap on one screen is still down when the next screen appears — and the
// release lands on whatever happens to be underneath it there. That made the
// character picker unusable: tapping to leave the title screen picked whoever
// was behind the spot you tapped.
//
// A guarded handler only fires if the press *and* the release both happened
// after this screen was built.
export function createTapGuard(scene) {
  let armed = false;
  const onDown = () => {
    armed = true;
  };

  scene.input.on('pointerdown', onDown);
  scene.events.once('shutdown', () => scene.input.off('pointerdown', onDown));

  return {
    // True only for a release whose press this screen also saw. Consumes the
    // press, so one tap can't activate two things.
    releaseIsOurs() {
      if (!armed) return false;
      armed = false;
      return true;
    },
  };
}
