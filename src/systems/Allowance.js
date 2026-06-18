export class Allowance {
  constructor(scene) {
    this.scene = scene;
    this.points = 0;
    this.text = scene.add
      .text(scene.scale.width - 16, 12, 'Allowance: $0', {
        fontSize: '16px',
        color: '#ffe066',
        fontStyle: 'bold',
        backgroundColor: '#000000aa',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(1, 0)
      .setScrollFactor(0);
  }

  award(amount, atX, atY) {
    this.points += amount;
    this.text.setText(`Allowance: $${this.points}`);

    const floatText = this.scene.add
      .text(atX, atY, `+$${amount}`, { fontSize: '16px', color: '#ffe066', fontStyle: 'bold' })
      .setOrigin(0.5);
    this.scene.tweens.add({
      targets: floatText,
      y: atY - 40,
      alpha: 0,
      duration: 800,
      onComplete: () => floatText.destroy(),
    });
  }
}
