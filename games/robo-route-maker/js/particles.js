const MAX_PARTICLES = 180;

export class ParticleSystem {
  constructor() {
    this.items = [];
  }

  clear() {
    this.items.length = 0;
  }

  push(p) {
    if (this.items.length >= MAX_PARTICLES) {
      this.items.shift();
    }
    this.items.push(p);
  }

  spawnSparkles(x, y, colors = ['#FFD54F', '#FFF176', '#FF9800', '#4FC3F7'], count = 10) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 45 + Math.random() * 85;
      this.push({
        kind: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 15,
        gravity: 90,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.42 + Math.random() * 0.28,
      });
    }
  }

  spawnSmoke(x, y, count = 4) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 12 + Math.random() * 28;
      this.push({
        kind: 'puff',
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        gravity: -15,
        size: 5 + Math.random() * 6,
        color: i % 2 === 0 ? 'rgba(255,255,255,0.92)' : 'rgba(208,235,255,0.85)',
        life: 0,
        maxLife: 0.35 + Math.random() * 0.22,
      });
    }
  }

  spawnRing(x, y, color = '#FFD54F', maxRadius = 38) {
    this.push({
      kind: 'ring',
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      life: 0,
      maxLife: 0.36,
    });
  }

  spawnBumpStars(x, y) {
    const colors = ['#FFD54F', '#FF9800', '#FF7043', '#FFF59D'];
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.2;
      const speed = 55 + Math.random() * 75;
      this.push({
        kind: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        gravity: 170,
        size: 6 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 12,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.55 + Math.random() * 0.25,
      });
    }
  }

  spawnChargeBolts(x, y, count = 8) {
    const colors = ['#66BB6A', '#FFD54F', '#A5D6A7', '#FFF176'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 26 + Math.random() * 24;
      this.push({
        kind: 'star',
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        vx: -Math.cos(angle) * 55,
        vy: -Math.sin(angle) * 55 - 10,
        gravity: 0,
        size: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vrot: 6,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 0.45,
      });
    }
  }

  spawnConfetti(width, height, count = 56) {
    const colors = ['#FF9800', '#2196F3', '#FFD54F', '#4CAF50', '#FF5252', '#AB47BC', '#26C6DA'];
    for (let i = 0; i < count; i++) {
      this.push({
        kind: 'confetti',
        x: Math.random() * width,
        y: -20 - Math.random() * height * 0.35,
        vx: (Math.random() - 0.5) * 80,
        vy: 85 + Math.random() * 140,
        gravity: 65,
        w: 7 + Math.random() * 7,
        h: 10 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        wobblePhase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 2.2 + Math.random() * 1.4,
        wrapWidth: width,
        wrapHeight: height,
      });
    }
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.items.splice(i, 1);
        continue;
      }
      if (p.kind === 'ring') {
        const t = p.life / p.maxLife;
        p.radius = 8 + (p.maxRadius - 8) * (1 - Math.pow(1 - t, 3));
      } else if (p.kind === 'confetti') {
        p.vy += p.gravity * dt;
        p.x += (p.vx + Math.sin(p.life * 6 + p.wobblePhase) * 35) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
      } else {
        p.vy += (p.gravity || 0) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.vrot) p.rot += p.vrot * dt;
      }
    }
  }

  draw(ctx) {
    for (const p of this.items) {
      const t = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.globalAlpha = alpha;

      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1.5, 5 * (1 - t));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'puff') {
        const r = p.size * (0.7 + t * 0.9);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'star') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        const s = p.size * (1 - t * 0.35);
        ctx.fillStyle = p.color;
        drawFourPointStar(ctx, 0, 0, s, s * 0.42);
        ctx.fill();
      } else if (p.kind === 'confetti') {
        ctx.globalAlpha = t > 0.78 ? (1 - t) / 0.22 : 1;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(Math.cos(p.life * 8 + p.wobblePhase), 1);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }

      ctx.restore();
    }
  }
}

function drawFourPointStar(ctx, cx, cy, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 4;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
