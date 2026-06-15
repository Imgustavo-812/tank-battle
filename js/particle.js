class Particle {
  constructor(x, y, color, life, speed, size = 3) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.vx = (Math.random() - 0.5) * speed * 2;
    this.vy = (Math.random() - 0.5) * speed * 2;
    this.size = size;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life--;
    this.vx *= 0.94;
    this.vy *= 0.94;
  }

  render(ctx) {
    const alpha = Math.max(0, this.life / this.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    ctx.globalAlpha = 1;
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  explode(x, y, color = '#ffaa00', count = 20) {
    for (let i = 0; i < count; i++) {
      const size = 2 + Math.random() * 4;
      this.particles.push(new Particle(
        x, y,
        color,
        20 + Math.random() * 25,
        2 + Math.random() * 4,
        size
      ));
    }
  }

  spark(x, y, color = '#ffdd44', count = 8) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(
        x, y,
        color,
        10 + Math.random() * 12,
        1.5 + Math.random() * 2,
        2
      ));
    }
  }

  update() {
    this.particles = this.particles.filter(p => {
      p.update();
      return p.life > 0;
    });
  }

  render(ctx) {
    this.particles.forEach(p => p.render(ctx));
  }
}
