import Phaser from 'phaser';

export default class Enemy extends Phaser.Physics.Arcade.Image {
  private speed: number;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, '');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCircle(16);
    this.setTint(0xff0000);
    this.setDepth(0);

    this.speed = 100;
  }

  spawn(x: number, y: number) {
    this.setPosition(x, y);
    this.setActive(true);
    this.setVisible(true);
  }

  update(player: Phaser.GameObjects.Rectangle) {
    if (!this.active) return;

    // Move towards player
    const angle = Phaser.Math.Angle.Between(
      this.x,
      this.y,
      player.x,
      player.y
    );

    this.setVelocity(
      Math.cos(angle) * this.speed,
      Math.sin(angle) * this.speed
    );

    this.rotation = angle;
  }

  destroy() {
    super.destroy();
  }
}
