import Phaser from 'phaser';

export default class Bullet extends Phaser.Physics.Arcade.Image {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, '');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCircle(4);
    this.setTint(0xffff00);
    this.setDepth(1);
  }

  fire(x: number, y: number, angle: number) {
    this.setPosition(x, y);
    this.setRotation(angle);
    this.setVelocity(
      Math.cos(angle) * 800,
      Math.sin(angle) * 800
    );
  }

  update() {
    // Destroy if out of bounds
    if (
      this.x < -50 ||
      this.x > this.scene.scale.width + 50 ||
      this.y < -50 ||
      this.y > this.scene.scale.height + 50
    ) {
      this.destroy();
    }
  }
}
