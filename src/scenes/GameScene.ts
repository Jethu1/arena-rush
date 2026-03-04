import Phaser from 'phaser';
import Bullet from '../objects/Bullet';
import Enemy from '../objects/Enemy';

export default class GameScene extends Phaser.Scene {
  private player?: Phaser.GameObjects.Rectangle;
  private playerHP: number = 100;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
  };
  private bullets?: Phaser.Physics.Arcade.Group;
  private enemies?: Phaser.Physics.Arcade.Group;
  private lastSpawnTime: number = 0;
  private spawnInterval: number = 2000;
  private wave: number = 1;
  private score: number = 0;
  private kills: number = 0;
  private survivalTime: number = 0;
  private startTime: number = 0;

  // UI Text
  private scoreText?: Phaser.GameObjects.Text;
  private killsText?: Phaser.GameObjects.Text;
  private hpText?: Phaser.GameObjects.Text;
  private timeText?: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // Reset game state
    this.startTime = Date.now();
    this.score = 0;
    this.kills = 0;
    this.playerHP = 100;

    // Initialize groups
    this.bullets = this.physics.add.group({
      classType: Bullet,
      maxSize: 50,
      runChildUpdate: true,
    });
    this.enemies = this.physics.add.group({
      classType: Enemy,
      maxSize: 100,
      runChildUpdate: false,
    });

    // Create player
    this.player = this.add.rectangle(512, 384, 32, 32, 0x00ff00);

    // Create UI
    this.scoreText = this.add.text(16, 16, `Score: ${this.score}`, {
      fontSize: '24px',
      color: '#ffffff',
    });
    this.killsText = this.add.text(16, 48, `Kills: ${this.kills}`, {
      fontSize: '24px',
      color: '#ffffff',
    });
    this.hpText = this.add.text(16, 80, `HP: ${this.playerHP}`, {
      fontSize: '24px',
      color: '#ffffff',
    });
    this.timeText = this.add.text(16, 112, `Time: 0s`, {
      fontSize: '24px',
      color: '#ffffff',
    });

    // Setup keyboard input
    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = {
      w: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
    };

    // Mouse click to shoot
    this.input.on('pointerdown', this.shoot, this);

    // Start spawning enemies
    this.time.addEvent({
      delay: this.spawnInterval,
      callback: this.spawnEnemy,
      callbackScope: this,
      loop: true,
    });

    // Collision: bullets hit enemies
    this.physics.add.overlap(
      this.bullets,
      this.enemies,
      this.bulletHitEnemy,
      undefined,
      this
    );

    // Collision: enemies hit player
    this.physics.add.overlap(
      this.enemies,
      this.player,
      this.enemyHitPlayer,
      undefined,
      this
    );
  }

  shoot() {
    if (!this.player) return;

    const bullet = this.bullets.get(
      this.player.x,
      this.player.y
    ) as Bullet;

    if (bullet) {
      bullet.fire(this.player.x, this.player.y, this.player.rotation);

      // Juice: muzzle flash
      const flash = this.add.circle(
        this.player.x + Math.cos(this.player.rotation) * 20,
        this.player.y + Math.sin(this.player.rotation) * 20,
        8,
        0xffff00,
        0.8
      );
      this.tweens.add({
        targets: flash,
        alpha: 0,
        scale: 0.5,
        duration: 100,
        onComplete: () => flash.destroy(),
      });

      // Juice: slight screen shake
      this.cameras.main.shake(50, 0.002);
    }
  }

  bulletHitEnemy(bullet: Bullet, enemy: Enemy) {
    bullet.destroy();
    enemy.destroy();
    this.score += 10;
    this.kills++;
    this.updateUI();

    // Juice: explosion particles
    const particles = this.add.particles(0, 0, '', {
      lifespan: 300,
      speed: { min: 50, max: 150 },
      scale: { start: 1, end: 0 },
      alpha: { start: 1, end: 0 },
      quantity: 10,
      tint: [0xff0000, 0xff6600, 0xffff00],
    });

    particles.explode(10, enemy.x, enemy.y);
    this.time.delayedCall(300, () => particles.destroy());

    // Juice: screen shake
    this.cameras.main.shake(150, 0.005);
  }

  enemyHitPlayer(enemy: Enemy) {
    enemy.destroy();
    this.playerHP -= 20;
    this.updateUI();

    // Juice: red flash overlay
    const overlay = this.add.rectangle(
      this.scale.width / 2,
      this.scale.height / 2,
      this.scale.width,
      this.scale.height,
      0xff0000,
      0.3
    );
    overlay.setDepth(1000);
    this.tweens.add({
      targets: overlay,
      alpha: 0,
      duration: 200,
      onComplete: () => overlay.destroy(),
    });

    if (this.playerHP <= 0) {
      this.gameOver();
    }
  }

  updateUI() {
    this.scoreText!.setText(`Score: ${this.score}`);
    this.killsText!.setText(`Kills: ${this.kills}`);
    this.hpText!.setText(`HP: ${this.playerHP}`);

    // Change HP text color based on health
    if (this.playerHP > 60) {
      this.hpText!.setColor('#00ff00');
    } else if (this.playerHP > 30) {
      this.hpText!.setColor('#ffff00');
    } else {
      this.hpText!.setColor('#ff0000');
    }
  }

  spawnEnemy() {
    if (!this.player) return;

    const enemy = this.enemies.get(0, 0) as Enemy;
    if (!enemy) return;

    // Spawn from random edge of screen
    const edge = Phaser.Math.Between(0, 3);
    let x = 0;
    let y = 0;

    switch (edge) {
      case 0: // top
        x = Phaser.Math.Between(0, this.scale.width);
        y = -30;
        break;
      case 1: // right
        x = this.scale.width + 30;
        y = Phaser.Math.Between(0, this.scale.height);
        break;
      case 2: // bottom
        x = Phaser.Math.Between(0, this.scale.width);
        y = this.scale.height + 30;
        break;
      case 3: // left
        x = -30;
        y = Phaser.Math.Between(0, this.scale.height);
        break;
    }

    enemy.spawn(x, y);
  }

  gameOver() {
    this.scene.restart();
  }

  update() {
    if (!this.player) return;

    const speed = 300;

    // WASD movement
    if (this.keys!.w.isDown || this.cursors!.up.isDown) {
      this.player.y -= speed * 0.016;
    }
    if (this.keys!.s.isDown || this.cursors!.down.isDown) {
      this.player.y += speed * 0.016;
    }
    if (this.keys!.a.isDown || this.cursors!.left.isDown) {
      this.player.x -= speed * 0.016;
    }
    if (this.keys!.d.isDown || this.cursors!.right.isDown) {
      this.player.x += speed * 0.016;
    }

    // Mouse aiming - rotate player towards mouse
    const pointer = this.input.activePointer;
    const angle = Phaser.Math.Angle.Between(
      this.player.x,
      this.player.y,
      pointer.worldX,
      pointer.worldY
    );
    this.player.rotation = angle;

    // Update all enemies
    this.enemies.getChildren().forEach((enemy) => {
      (enemy as Enemy).update(this.player!);
    });

    // Update survival time
    this.survivalTime = Math.floor((Date.now() - this.startTime) / 1000);
    this.timeText!.setText(`Time: ${this.survivalTime}s`);
  }
}
