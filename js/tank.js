class Tank {
  constructor(x, y, direction, type, game = null) {
    this.x = x;
    this.y = y;
    this.direction = direction; // 0:up, 1:right, 2:down, 3:left
    this.type = type;
    this.game = game;
    this.width = TILE_SIZE;
    this.height = TILE_SIZE;
    this.speed = this.getSpeed();
    this.hp = this.getHP();
    this.maxHp = this.hp;
    this.alive = true;
    this.cooldown = 0;
    this.invincible = 0;
    this.isPlayer = type === 'player';
    this.moveTimer = 0;
    this.animFrame = 0;
    this.deathHandled = false;
  }

  getSpeed() {
    switch (this.type) {
      case 'player': return 2.5;
      case 'fast': return 2.8;
      case 'heavy': return 1.3;
      default: return 2.0;
    }
  }

  getHP() {
    if (this.type === 'heavy') return 4;
    return 1;
  }

  getScore() {
    switch (this.type) {
      case 'basic': return 100;
      case 'fast': return 200;
      case 'heavy': return 400;
      default: return 100;
    }
  }

  canMove(newX, newY, gameMap) {
    const points = [
      { x: newX, y: newY },
      { x: newX + this.width - 1, y: newY },
      { x: newX, y: newY + this.height - 1 },
      { x: newX + this.width - 1, y: newY + this.height - 1 }
    ];
    for (const p of points) {
      const tx = Math.floor(p.x / TILE_SIZE);
      const ty = Math.floor(p.y / TILE_SIZE);
      if (gameMap.isSolid(tx, ty)) return false;
    }

    if (this.game) {
      const allTanks = [this.game.player, ...this.game.enemies];
      for (const tank of allTanks) {
        if (tank === this || !tank.alive) continue;
        if (newX < tank.x + tank.width && newX + this.width > tank.x &&
            newY < tank.y + tank.height && newY + this.height > tank.y) {
          return false;
        }
      }
    }
    return true;
  }

  move(dir, gameMap) {
    if (!this.alive) return;
    if (dir !== undefined) this.direction = dir;

    let nx = this.x;
    let ny = this.y;
    switch (this.direction) {
      case 0: ny -= this.speed; break;
      case 1: nx += this.speed; break;
      case 2: ny += this.speed; break;
      case 3: nx -= this.speed; break;
    }

    if (this.canMove(nx, ny, gameMap)) {
      this.x = nx;
      this.y = ny;
      this.animFrame++;
    }
  }

  shoot() {
    if (!this.alive || this.cooldown > 0) return null;
    this.cooldown = 22;
    let bx = this.x + this.width / 2 - 2;
    let by = this.y + this.height / 2 - 2;
    const offset = TILE_SIZE / 2 + 4;
    switch (this.direction) {
      case 0: by -= offset; break;
      case 1: bx += offset; break;
      case 2: by += offset; break;
      case 3: bx -= offset; break;
    }
    return new Bullet(bx, by, this.direction, this.isPlayer);
  }

  hit() {
    this.hp--;
    if (this.hp <= 0) {
      this.alive = false;
    }
  }

  update() {
    if (this.cooldown > 0) this.cooldown--;
    if (this.invincible > 0) this.invincible--;
    this.moveTimer++;
  }

  render(ctx) {
    if (!this.alive) return;

    if (this.invincible > 0 && Math.floor(this.invincible / 4) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
    ctx.rotate(this.direction * Math.PI / 2);

    const w = this.width;
    const h = this.height;

    // Body color
    if (this.isPlayer) {
      ctx.fillStyle = '#ffcc00';
    } else {
      switch (this.type) {
        case 'fast': ctx.fillStyle = '#66ccff'; break;
        case 'heavy': ctx.fillStyle = '#cc4444'; break;
        default: ctx.fillStyle = '#aaaaaa'; break;
      }
    }

    // Main body
    ctx.fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);

    // Treads
    ctx.fillStyle = '#222';
    ctx.fillRect(-w / 2, -h / 2 + 3, 4, h - 6);
    ctx.fillRect(w / 2 - 4, -h / 2 + 3, 4, h - 6);

    // Tread detail animation
    const treadOffset = (this.animFrame % 8 < 4) ? 0 : 3;
    ctx.fillStyle = '#444';
    ctx.fillRect(-w / 2 + 1, -h / 2 + 5 + treadOffset, 2, 4);
    ctx.fillRect(-w / 2 + 1, h / 2 - 9 - treadOffset, 2, 4);
    ctx.fillRect(w / 2 - 3, -h / 2 + 5 + treadOffset, 2, 4);
    ctx.fillRect(w / 2 - 3, h / 2 - 9 - treadOffset, 2, 4);

    // Barrel
    ctx.fillStyle = '#111';
    ctx.fillRect(-2.5, -h / 2 - 2, 5, h / 2 + 5);

    // Heavy tank armor stripes
    if (!this.isPlayer && this.type === 'heavy') {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-w / 2 + 6, -h / 2 + 6, w - 12, 3);
      ctx.fillRect(-w / 2 + 6, h / 2 - 9, w - 12, 3);
    }

    ctx.restore();

    // Health bar for heavy tanks
    if (!this.isPlayer && this.type === 'heavy' && this.hp > 0 && this.hp < this.maxHp) {
      ctx.fillStyle = '#f00';
      ctx.fillRect(this.x, this.y - 7, this.width, 5);
      ctx.fillStyle = '#0f0';
      ctx.fillRect(this.x, this.y - 7, this.width * (this.hp / this.maxHp), 5);
    }
  }
}
