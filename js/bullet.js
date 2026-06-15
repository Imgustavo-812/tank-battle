class Bullet {
  constructor(x, y, direction, isPlayer) {
    this.x = x;
    this.y = y;
    this.direction = direction;
    this.isPlayer = isPlayer;
    this.speed = 7;
    this.size = 4;
    this.alive = true;
  }

  update(gameMap, tanks, particles, audio) {
    switch (this.direction) {
      case 0: this.y -= this.speed; break;
      case 1: this.x += this.speed; break;
      case 2: this.y += this.speed; break;
      case 3: this.x -= this.speed; break;
    }

    // Out of bounds
    if (this.x < 0 || this.x > MAP_COLS * TILE_SIZE ||
        this.y < 0 || this.y > MAP_ROWS * TILE_SIZE) {
      this.alive = false;
      return;
    }

    // Map collision
    const tx = Math.floor((this.x + this.size / 2) / TILE_SIZE);
    const ty = Math.floor((this.y + this.size / 2) / TILE_SIZE);
    if (gameMap.isSolid(tx, ty)) {
      if (gameMap.hitTile(tx, ty)) {
        particles.spark(
          tx * TILE_SIZE + TILE_SIZE / 2,
          ty * TILE_SIZE + TILE_SIZE / 2,
          '#cc8844', 10
        );
        audio.play('hit');
      } else {
        particles.spark(
          tx * TILE_SIZE + TILE_SIZE / 2,
          ty * TILE_SIZE + TILE_SIZE / 2,
          '#aaaaaa', 6
        );
        audio.play('steel');
      }
      this.alive = false;
      return;
    }

    // Tank collision
    for (const tank of tanks) {
      if (!tank.alive) continue;
      if (tank.invincible > 0) continue;
      if (tank.isPlayer === this.isPlayer) continue;
      if (this.x + this.size > tank.x && this.x < tank.x + tank.width &&
          this.y + this.size > tank.y && this.y < tank.y + tank.height) {
        tank.hit();
        this.alive = false;
        particles.explode(
          tank.x + tank.width / 2,
          tank.y + tank.height / 2,
          '#ff8800', 20
        );
        audio.play('explosion');
        return;
      }
    }
  }

  render(ctx) {
    ctx.fillStyle = this.isPlayer ? '#ffff44' : '#ff4444';
    ctx.fillRect(this.x, this.y, this.size, this.size);
  }
}
