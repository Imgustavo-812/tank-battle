class EnemyController {
  constructor(game) {
    this.game = game;
    this.spawnTimer = 0;
    this.enemiesKilled = 0;
    this.totalEnemies = 20;
    this.maxOnScreen = 4;
    this.spawnPoints = [
      { x: TILE_SIZE * 4, y: 0 },
      { x: TILE_SIZE * 12, y: 0 },
      { x: TILE_SIZE * 20, y: 0 }
    ];
    this.enemyTypes = ['basic', 'basic', 'basic', 'fast', 'heavy'];
  }

  reset(level) {
    this.spawnTimer = 90;
    this.enemiesKilled = 0;
    this.totalEnemies = 12 + level * 6;
    this.maxOnScreen = Math.min(4, 3 + Math.floor(level / 2));
  }

  update() {
    // Spawning
    const totalSpawned = this.enemiesKilled + this.game.enemies.length;
    if (totalSpawned < this.totalEnemies) {
      this.spawnTimer--;
      if (this.spawnTimer <= 0 && this.game.enemies.length < this.maxOnScreen) {
        this.spawnEnemy();
        this.spawnTimer = 100 + Math.random() * 80;
      }
    }

    // Enemy AI
    for (const enemy of this.game.enemies) {
      if (!enemy.alive) continue;
      enemy.update();

      // Change direction periodically or when blocked
      if (enemy.moveTimer % 50 === 0 || !this.canContinue(enemy)) {
        this.pickDirection(enemy);
      }

      enemy.move(undefined, this.game.map);

      // Shoot
      if (enemy.cooldown <= 0) {
        const aligned = this.isAlignedWithPlayer(enemy);
        if (aligned || Math.random() < 0.015) {
          const bullet = enemy.shoot();
          if (bullet) {
            this.game.bullets.push(bullet);
            this.game.audio.play('shoot');
          }
        }
      }
    }
  }

  canContinue(enemy) {
    let nx = enemy.x;
    let ny = enemy.y;
    switch (enemy.direction) {
      case 0: ny -= enemy.speed; break;
      case 1: nx += enemy.speed; break;
      case 2: ny += enemy.speed; break;
      case 3: nx -= enemy.speed; break;
    }
    return enemy.canMove(nx, ny, this.game.map);
  }

  pickDirection(enemy) {
    const player = this.game.player;
    let preferred = [];
    if (player && player.alive) {
      if (player.y < enemy.y) preferred.push(0);
      if (player.x > enemy.x) preferred.push(1);
      if (player.y > enemy.y) preferred.push(2);
      if (player.x < enemy.x) preferred.push(3);
    }

    const dirs = [0, 1, 2, 3];
    // Shuffle remaining directions
    const remaining = dirs.filter(d => !preferred.includes(d));
    for (let i = remaining.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
    }

    const ordered = [...preferred, ...remaining];
    const valid = ordered.filter(d => {
      let nx = enemy.x;
      let ny = enemy.y;
      switch (d) {
        case 0: ny -= enemy.speed; break;
        case 1: nx += enemy.speed; break;
        case 2: ny += enemy.speed; break;
        case 3: nx -= enemy.speed; break;
      }
      return enemy.canMove(nx, ny, this.game.map);
    });

    if (valid.length > 0) {
      enemy.direction = valid[0];
    }
  }

  isAlignedWithPlayer(enemy) {
    const player = this.game.player;
    if (!player || !player.alive) return false;
    const threshold = TILE_SIZE * 0.6;
    const alignedX = Math.abs(enemy.x - player.x) < threshold;
    const alignedY = Math.abs(enemy.y - player.y) < threshold;
    if (alignedX && enemy.direction === (player.y < enemy.y ? 0 : 2)) return true;
    if (alignedY && enemy.direction === (player.x > enemy.x ? 1 : 3)) return true;
    return false;
  }

  spawnEnemy() {
    const candidates = [...this.spawnPoints];
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }

    for (const spawn of candidates) {
      if (this.isSpawnClear(spawn.x, spawn.y)) {
        const type = this.enemyTypes[Math.floor(Math.random() * this.enemyTypes.length)];
        const enemy = new Tank(spawn.x, spawn.y, 2, type, this.game);
        enemy.invincible = 50;
        this.game.enemies.push(enemy);
        return;
      }
    }
  }

  isSpawnClear(x, y) {
    const all = [this.game.player, ...this.game.enemies];
    for (const tank of all) {
      if (!tank.alive) continue;
      if (Math.abs(tank.x - x) < TILE_SIZE * 2 && Math.abs(tank.y - y) < TILE_SIZE * 2) {
        return false;
      }
    }
    return true;
  }
}
