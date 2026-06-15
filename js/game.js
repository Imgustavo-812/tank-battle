class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.map = new GameMap();
    this.player = null;
    this.enemies = [];
    this.bullets = [];
    this.particles = new ParticleSystem();
    this.audio = new AudioManager();
    this.score = 0;
    this.lives = 3;
    this.level = 1;
    this.maxLevels = 3;
    this.state = 'start';
    this.enemyController = new EnemyController(this);
    this.keys = {};
    this.playerRespawnTimer = 0;
    this.playerDeathHandled = false;

    this.initInput();
    this.loadLevel(1);
  }

  initInput() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
      this.keys[e.key] = true;
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
      this.keys[e.key] = false;
    });
  }

  loadLevel(level) {
    this.level = level;
    this.map.loadLevel(level);
    this.player = new Tank(TILE_SIZE * 8, TILE_SIZE * 24, 0, 'player', this);
    this.player.invincible = 150;
    this.enemies = [];
    this.bullets = [];
    this.enemyController.reset(level);
    this.playerRespawnTimer = 0;
    this.playerDeathHandled = false;
  }

  handlePlayerMovement() {
    if (!this.player.alive) return;
    if (this.keys['arrowup'] || this.keys['w']) {
      this.player.move(0, this.map);
    } else if (this.keys['arrowdown'] || this.keys['s']) {
      this.player.move(2, this.map);
    } else if (this.keys['arrowleft'] || this.keys['a']) {
      this.player.move(3, this.map);
    } else if (this.keys['arrowright'] || this.keys['d']) {
      this.player.move(1, this.map);
    }

    if ((this.keys[' '] || this.keys['j']) && this.player.cooldown <= 0) {
      const bullet = this.player.shoot();
      if (bullet) {
        this.bullets.push(bullet);
        this.audio.play('shoot');
      }
    }
  }

  update() {
    if (this.state !== 'playing' && this.state !== 'level_transition') return;

    if (this.state === 'level_transition') {
      this.particles.update();
      return;
    }

    // Player death handling
    if (!this.player.alive && !this.playerDeathHandled) {
      this.playerDeathHandled = true;
      this.lives--;
      this.playerRespawnTimer = 90;
      this.particles.explode(this.player.x + 12, this.player.y + 12, '#ffcc00', 30);
      this.audio.play('explosion');
    }

    // Player respawn
    if (!this.player.alive && this.playerRespawnTimer > 0) {
      this.playerRespawnTimer--;
      if (this.playerRespawnTimer <= 0 && this.lives > 0) {
        this.player = new Tank(TILE_SIZE * 8, TILE_SIZE * 24, 0, 'player', this);
        this.player.invincible = 150;
        this.playerDeathHandled = false;
      }
    }

    // Update player
    if (this.player.alive) {
      this.player.update();
      this.handlePlayerMovement();
    }

    // Update enemies
    this.enemyController.update();

    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.update(this.map, [this.player, ...this.enemies], this.particles, this.audio);
      if (!b.alive) {
        this.bullets.splice(i, 1);
      }
    }

    // Handle enemy deaths and scoring
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (!enemy.alive && !enemy.deathHandled) {
        enemy.deathHandled = true;
        this.score += enemy.getScore();
        this.enemyController.enemiesKilled++;
      }
    }

    // Remove dead enemies from array after a short delay so explosion shows
    this.enemies = this.enemies.filter(e => {
      if (e.alive) return true;
      // Keep for a few frames to show death, then remove
      if (!e.removeTimer) e.removeTimer = 10;
      e.removeTimer--;
      return e.removeTimer > 0;
    });

    // Update particles
    this.particles.update();

    // Check win / lose
    if (!this.map.baseAlive) {
      this.state = 'gameover';
      this.audio.play('gameover');
      this.showOverlay('gameover-screen');
      document.getElementById('final-score').textContent = `得分: ${this.score}`;
      return;
    }

    if (this.enemyController.enemiesKilled >= this.enemyController.totalEnemies && this.enemies.length === 0) {
      if (this.level >= this.maxLevels) {
        this.state = 'victory';
        this.audio.play('start');
        this.showOverlay('victory-screen');
        document.getElementById('victory-score').textContent = `得分: ${this.score}`;
      } else {
        this.state = 'level_transition';
        setTimeout(() => {
          this.loadLevel(this.level + 1);
          this.state = 'playing';
        }, 1800);
      }
      return;
    }

    if (this.lives <= 0 && !this.player.alive && this.playerRespawnTimer <= 0) {
      this.state = 'gameover';
      this.audio.play('gameover');
      this.showOverlay('gameover-screen');
      document.getElementById('final-score').textContent = `得分: ${this.score}`;
    }
  }

  showOverlay(id) {
    document.querySelectorAll('.overlay').forEach(el => el.classList.add('hidden'));
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  hideOverlays() {
    document.querySelectorAll('.overlay').forEach(el => el.classList.add('hidden'));
  }

  start() {
    this.audio.init();
    this.audio.play('start');
    this.hideOverlays();
    this.score = 0;
    this.lives = 3;
    this.loadLevel(1);
    this.state = 'playing';
  }

  restart() {
    this.start();
  }

  render() {
    const ctx = this.ctx;
    const gameW = MAP_COLS * TILE_SIZE;
    const gameH = MAP_ROWS * TILE_SIZE;

    // Background
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Map
    this.map.render(ctx);

    // Base warning
    if (this.map.baseAlive && this.state === 'playing') {
      const pulse = 0.3 + Math.sin(Date.now() / 250) * 0.25;
      ctx.fillStyle = `rgba(255, 204, 0, ${pulse})`;
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ 保护基地! ★', gameW / 2, gameH - 6);
    }

    // Tanks
    if (this.player.alive) this.player.render(ctx);
    for (const enemy of this.enemies) {
      enemy.render(ctx);
    }

    // Bullets
    for (const b of this.bullets) {
      b.render(ctx);
    }

    // Particles
    this.particles.render(ctx);

    // Sidebar background
    const sbX = gameW;
    const sbW = this.canvas.width - gameW;
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(sbX, 0, sbW, this.canvas.height);
    ctx.strokeStyle = '#333';
    ctx.beginPath();
    ctx.moveTo(sbX, 0);
    ctx.lineTo(sbX, this.canvas.height);
    ctx.stroke();

    // Sidebar content
    const pad = 14;
    const cx = sbX + pad;
    let cy = 32;

    ctx.fillStyle = '#ffcc00';
    ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('坦克大战', cx, cy);

    cy += 38;
    ctx.fillStyle = '#fff';
    ctx.font = '15px sans-serif';
    ctx.fillText(`关卡: ${this.level} / ${this.maxLevels}`, cx, cy);

    cy += 26;
    ctx.fillText(`得分: ${this.score}`, cx, cy);

    cy += 26;
    ctx.fillStyle = '#ff6666';
    ctx.fillText(`生命: ${this.lives}`, cx, cy);

    cy += 36;
    ctx.fillStyle = '#aaa';
    ctx.font = '13px sans-serif';
    ctx.fillText(`剩余敌人`, cx, cy);
    cy += 6;

    const remaining = this.enemyController.totalEnemies - this.enemyController.enemiesKilled;
    const iconW = 14;
    const iconH = 10;
    const gapX = 4;
    const gapY = 6;
    const perRow = Math.floor((sbW - pad * 2) / (iconW + gapX));

    for (let i = 0; i < remaining && i < 20; i++) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const ix = cx + col * (iconW + gapX);
      const iy = cy + 14 + row * (iconH + gapY);
      ctx.fillStyle = '#888';
      ctx.fillRect(ix, iy, iconW, iconH);
      ctx.fillStyle = '#aaa';
      ctx.fillRect(ix + 2, iy + 2, iconW - 4, iconH - 4);
    }

    // Controls help
    cy = this.canvas.height - 110;
    ctx.fillStyle = '#666';
    ctx.font = '12px sans-serif';
    ctx.fillText('操作说明', cx, cy);
    cy += 18;
    ctx.fillText('移动: WASD / 方向键', cx, cy);
    cy += 16;
    ctx.fillText('射击: J / 空格', cx, cy);
    cy += 16;
    ctx.fillText('目标: 保护基地', cx, cy);

    // Level transition overlay
    if (this.state === 'level_transition') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(0, 0, gameW, gameH);
      ctx.fillStyle = '#ffcc00';
      ctx.font = 'bold 40px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`第 ${this.level + 1} 关`, gameW / 2, gameH / 2);
      ctx.font = '18px sans-serif';
      ctx.fillStyle = '#ccc';
      ctx.fillText('准备...', gameW / 2, gameH / 2 + 36);
    }
  }

  loop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }
}
