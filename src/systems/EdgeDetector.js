// Turns "is this control held?" into "was it just pressed?", with one wrinkle
// that matters more than the edge detection itself.
//
// Screens are entered by pressing a button, and that button is usually still
// held down when the next screen's first frame runs. A detector that assumes
// everything starts released reads that leftover hold as a brand new press —
// so one tap of A would fall through the character picker, the room picker and
// into the level. Here, the first time a control is seen its state is only
// recorded; it can't fire until it has actually been released and pressed
// again.
export class EdgeDetector {
  constructor() {
    this.previous = new Map();
  }

  rose(key, isDown) {
    const was = this.previous.get(key);
    this.previous.set(key, isDown);
    return was !== undefined && isDown && !was;
  }
}
