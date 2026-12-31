import { DIRS, PART_META } from './constants.js';
import { cellKey, getFixedPart } from './simulation.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws a five-point glossy star centered at (cx, cy).
 */
export function drawStarShape(ctx, cx, cy, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/**
 * Renders the animated background canvas with sky gradient, drifting clouds, and gentle pastel gears.
 */
export function drawSkyBackground(ctx, w, h, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#E8F4FD');
  grad.addColorStop(1, '#D0EBFF');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle decorative turning gears in background corners
  drawGear(ctx, w * 0.1, h * 0.16, 46, 8, time * 0.22, 'rgba(144, 202, 249, 0.26)');
  drawGear(ctx, w * 0.22, h * 0.24, 26, 7, -time * 0.35, 'rgba(129, 212, 250, 0.24)');
  drawGear(ctx, w * 0.9, h * 0.78, 54, 9, -time * 0.18, 'rgba(144, 202, 249, 0.24)');
  drawGear(ctx, w * 0.76, h * 0.87, 30, 7, time * 0.3, 'rgba(255, 213, 79, 0.22)');

  // Slowly drifting fluffy clouds
  const clouds = [
    { baseX: 0.15, y: 0.1, scale: 1.0, speed: 12 },
    { baseX: 0.7, y: 0.22, scale: 0.82, speed: 9 },
    { baseX: 0.4, y: 0.82, scale: 1.1, speed: 7 },
  ];
  for (const c of clouds) {
    const cx = ((c.baseX * w + time * c.speed) % (w + 180)) - 90;
    const cy = c.y * h;
    drawCloud(ctx, cx, cy, 32 * c.scale);
  }
}

function drawCloud(ctx, x, y, r) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
  ctx.arc(x + r * 0.75, y - r * 0.2, r * 0.95, 0, Math.PI * 2);
  ctx.arc(x + r * 1.55, y, r * 0.78, 0, Math.PI * 2);
  ctx.arc(x + r * 0.75, y + r * 0.35, r * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGear(ctx, cx, cy, radius, teeth, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  const outer = radius;
  const inner = radius * 0.76;
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
    ctx.lineTo(Math.cos(a0 + step * 0.18) * outer, Math.sin(a0 + step * 0.18) * outer);
    ctx.lineTo(Math.cos(a0 + step * 0.5) * outer, Math.sin(a0 + step * 0.5) * outer);
    ctx.lineTo(Math.cos(a0 + step * 0.68) * inner, Math.sin(a0 + step * 0.68) * inner);
  }
  ctx.closePath();
  ctx.fill();

  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Reusable high-detail Canvas 2D vector Robot with expressions and 5 animated custom parts.
 */
export function drawRobot(ctx, opts) {
  const {
    x,
    y,
    size,
    dir = 'right',
    customPart = 'normal',
    expression = 'idle', // 'idle' | 'happy' | 'dizzy' | 'clear'
    time = 0,
    lift = 0,
    scaleX = 1,
    scaleY = 1,
    tilt = 0,
    isMoving = false,
    batteryRatio = 0.25,
    showDirectionArrow = false,
  } = opts;

  ctx.save();

  // Ground shadow (shrinks and softens when jumping)
  const shadowScale = Math.max(0.45, 1 - lift / (size * 1.4));
  const shadowAlpha = Math.max(0.1, 0.26 - lift / (size * 2.2));
  ctx.save();
  ctx.translate(x, y + size * 0.35);
  ctx.scale(shadowScale, shadowScale * 0.42);
  ctx.fillStyle = `rgba(30, 58, 95, ${shadowAlpha.toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Optional clear directional chevron badge on the floor when idle in PLAYING
  if (showDirectionArrow && DIRS[dir]) {
    const vec = DIRS[dir];
    const pulse = 0.5 + 0.5 * Math.sin(time * 5.2);
    const ax = x + vec.dx * size * (0.48 + pulse * 0.06);
    const ay = y + vec.dy * size * (0.48 + pulse * 0.06);
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(vec.angle);
    ctx.fillStyle = '#FF9800';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(2, size * 0.04);
    ctx.beginPath();
    ctx.moveTo(size * 0.14, 0);
    ctx.lineTo(-size * 0.07, -size * 0.12);
    ctx.lineTo(-size * 0.02, 0);
    ctx.lineTo(-size * 0.07, size * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Subtle idle breathing / bounce
  const idleBob = isMoving ? 0 : Math.sin(time * 3.8) * size * 0.025;
  ctx.translate(x, y - lift + idleBob);
  ctx.rotate(tilt);
  ctx.scale(scaleX, scaleY);

  const bw = size * 0.62;
  const bh = size * 0.54;

  // --- ROCKET BOOSTERS (behind/sides of body) ---
  if (customPart === 'rocket') {
    const flameAmp = isMoving || lift > 2 ? 1.45 : 0.85;
    const flicker = 0.85 + Math.sin(time * 28) * 0.2;
    [-1, 1].forEach((side) => {
      const rx = side * bw * 0.56;
      const ry = bh * 0.02;
      // Thruster pod
      ctx.fillStyle = '#EF5350';
      ctx.strokeStyle = '#B71C1C';
      ctx.lineWidth = Math.max(1.5, size * 0.028);
      roundRectPath(ctx, rx - size * 0.085, ry - size * 0.12, size * 0.17, size * 0.28, size * 0.07);
      ctx.fill();
      ctx.stroke();

      // White stripe
      ctx.fillStyle = '#FFF59D';
      ctx.fillRect(rx - size * 0.07, ry - size * 0.03, size * 0.14, size * 0.055);

      // Flame
      const fl = size * 0.22 * flameAmp * flicker;
      ctx.beginPath();
      ctx.moveTo(rx - size * 0.055, ry + size * 0.15);
      ctx.quadraticCurveTo(rx, ry + size * 0.15 + fl, rx + size * 0.055, ry + size * 0.15);
      ctx.closePath();
      ctx.fillStyle = '#FF9800';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(rx - size * 0.03, ry + size * 0.15);
      ctx.quadraticCurveTo(rx, ry + size * 0.15 + fl * 0.62, rx + size * 0.03, ry + size * 0.15);
      ctx.closePath();
      ctx.fillStyle = '#FFF176';
      ctx.fill();
    });
  }

  // --- FEET OR CATERPILLAR TREADS ---
  if (customPart === 'caterpillar') {
    const ty = bh * 0.36;
    const tw = bw * 1.12;
    const th = size * 0.2;
    ctx.fillStyle = '#37474F';
    ctx.strokeStyle = '#263238';
    ctx.lineWidth = Math.max(1.8, size * 0.03);
    roundRectPath(ctx, -tw / 2, ty, tw, th, th / 2);
    ctx.fill();
    ctx.stroke();

    // Moving tread notches
    const shift = ((time * (isMoving ? 40 : 10)) % 12) / 12;
    ctx.fillStyle = '#607D8B';
    for (let i = -2; i <= 2; i++) {
      const nx = (i + shift - 0.5) * (tw * 0.18);
      if (Math.abs(nx) < tw * 0.42) {
        ctx.fillRect(nx - 2, ty + 1, 4, th * 0.24);
        ctx.fillRect(nx - 2, ty + th * 0.74, 4, th * 0.24);
      }
    }

    // Yellow drive wheels
    [-0.32, 0, 0.32].forEach((offset) => {
      const wx = offset * tw;
      const wy = ty + th / 2;
      const wr = th * 0.32;
      ctx.fillStyle = '#FFD54F';
      ctx.strokeStyle = '#F57C00';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(wx, wy, wr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#37474F';
      ctx.beginPath();
      ctx.arc(wx, wy, wr * 0.34, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Cute rounded robot feet
    const walkSwing = isMoving ? Math.sin(time * 16) * size * 0.05 : 0;
    [-1, 1].forEach((side) => {
      const fx = side * bw * 0.25;
      const fy = bh * 0.42 + side * walkSwing;
      ctx.fillStyle = '#FF9800';
      ctx.strokeStyle = '#E65100';
      ctx.lineWidth = Math.max(1.5, size * 0.028);
      roundRectPath(ctx, fx - size * 0.095, fy - size * 0.05, size * 0.19, size * 0.13, size * 0.06);
      ctx.fill();
      ctx.stroke();
    });
  }

  // --- LITTLE SIDE EARS / BOLTS ---
  [-1, 1].forEach((side) => {
    ctx.fillStyle = '#FF9800';
    ctx.strokeStyle = '#E65100';
    ctx.lineWidth = Math.max(1.5, size * 0.026);
    roundRectPath(
      ctx,
      side > 0 ? bw * 0.46 : -bw * 0.46 - size * 0.08,
      -bh * 0.16,
      size * 0.08,
      bh * 0.3,
      size * 0.04
    );
    ctx.fill();
    ctx.stroke();
  });

  // --- MAIN ROUNDED ROBOT BODY ---
  const bodyGrad = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
  bodyGrad.addColorStop(0, '#4FC3F7');
  bodyGrad.addColorStop(0.5, '#2196F3');
  bodyGrad.addColorStop(1, '#1565C0');

  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = '#0D47A1';
  ctx.lineWidth = Math.max(2, size * 0.036);
  roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, size * 0.15);
  ctx.fill();
  ctx.stroke();

  // Top glossy specular reflection
  ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
  roundRectPath(ctx, -bw * 0.39, -bh * 0.44, bw * 0.78, bh * 0.16, size * 0.07);
  ctx.fill();

  // --- FACE VISOR ---
  const vw = bw * 0.78;
  const vh = bh * 0.54;
  const vx = -vw / 2;
  const vy = -bh * 0.32;
  ctx.fillStyle = '#1A2B49';
  roundRectPath(ctx, vx, vy, vw, vh, size * 0.095);
  ctx.fill();

  // Subtle gaze offset toward facing direction
  const gazeX = DIRS[dir] ? DIRS[dir].dx * size * 0.028 : 0;
  const gazeY = DIRS[dir] ? DIRS[dir].dy * size * 0.02 : 0;
  const eyeY = vy + vh * 0.5 + gazeY;
  const eyeSep = vw * 0.24;

  // Draw eyes based on expression
  if (expression === 'dizzy') {
    [-1, 1].forEach((side) => {
      const ex = side * eyeSep;
      ctx.strokeStyle = '#FFD54F';
      ctx.lineWidth = Math.max(2, size * 0.038);
      ctx.lineCap = 'round';
      ctx.beginPath();
      // Cute > < eyes
      if (side < 0) {
        ctx.moveTo(ex - size * 0.055, eyeY - size * 0.045);
        ctx.lineTo(ex + size * 0.035, eyeY);
        ctx.lineTo(ex - size * 0.055, eyeY + size * 0.045);
      } else {
        ctx.moveTo(ex + size * 0.055, eyeY - size * 0.045);
        ctx.lineTo(ex - size * 0.035, eyeY);
        ctx.lineTo(ex + size * 0.055, eyeY + size * 0.045);
      }
      ctx.stroke();
    });
    // Little wavy 'o' mouth
    ctx.strokeStyle = '#FFAB91';
    ctx.lineWidth = Math.max(1.8, size * 0.028);
    ctx.beginPath();
    ctx.arc(0, vy + vh * 0.78, size * 0.035, 0, Math.PI * 2);
    ctx.stroke();
  } else if (expression === 'clear') {
    // Super joyful ^ ^ eyes
    [-1, 1].forEach((side) => {
      const ex = side * eyeSep;
      ctx.strokeStyle = '#80DEEA';
      ctx.lineWidth = Math.max(2.2, size * 0.044);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, eyeY + size * 0.02, size * 0.06, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    });
    // Rosy cheeks
    ctx.fillStyle = 'rgba(255, 138, 101, 0.7)';
    ctx.beginPath();
    ctx.arc(-vw * 0.34, vy + vh * 0.72, size * 0.042, 0, Math.PI * 2);
    ctx.arc(vw * 0.34, vy + vh * 0.72, size * 0.042, 0, Math.PI * 2);
    ctx.fill();
    // Big glowing smile
    ctx.strokeStyle = '#FFD54F';
    ctx.lineWidth = Math.max(2, size * 0.036);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, vy + vh * 0.63, size * 0.075, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    // Periodic natural blink in idle
    const blinkCycle = time % 3.4;
    const isBlinking = expression === 'idle' && blinkCycle > 3.24;

    [-1, 1].forEach((side) => {
      const ex = side * eyeSep + gazeX;
      if (isBlinking) {
        ctx.strokeStyle = '#80DEEA';
        ctx.lineWidth = Math.max(2, size * 0.038);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - size * 0.055, eyeY);
        ctx.lineTo(ex + size * 0.055, eyeY);
        ctx.stroke();
      } else {
        const er = size * (expression === 'happy' ? 0.068 : 0.062);
        ctx.fillStyle = expression === 'happy' ? '#FFD54F' : '#4DD0E1';
        ctx.beginPath();
        ctx.arc(ex, eyeY, er, 0, Math.PI * 2);
        ctx.fill();

        // Sparkle highlight
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - er * 0.32, eyeY - er * 0.32, er * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    if (expression === 'happy') {
      ctx.strokeStyle = '#FFD54F';
      ctx.lineWidth = Math.max(1.8, size * 0.03);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(gazeX * 0.5, vy + vh * 0.72, size * 0.052, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  // --- MINI CHEST BATTERY INDICATOR ---
  const batW = bw * 0.44;
  const batH = bh * 0.15;
  const batX = -batW / 2;
  const batY = bh * 0.28;
  ctx.fillStyle = '#0D47A1';
  roundRectPath(ctx, batX, batY, batW, batH, batH * 0.4);
  ctx.fill();

  const fillW = Math.max(batH * 0.5, (batW - 4) * Math.min(1, Math.max(0.12, batteryRatio)));
  const lowPulse = batteryRatio < 0.35 ? 0.55 + 0.45 * Math.sin(time * 7) : 1;
  ctx.fillStyle =
    batteryRatio >= 0.85
      ? '#69F0AE'
      : batteryRatio >= 0.4
      ? '#FFD54F'
      : `rgba(255, 112, 67, ${lowPulse.toFixed(2)})`;
  roundRectPath(ctx, batX + 2, batY + 2, fillW, Math.max(2, batH - 4), batH * 0.3);
  ctx.fill();

  // --- HEAD TOP CUSTOM PARTS ---
  if (customPart === 'drill') {
    // Gleaming spinning golden-orange spiral drill on top of head!
    const baseY = -bh * 0.5;
    const drillH = size * 0.34;
    const drillW = size * 0.24;

    // Collar
    ctx.fillStyle = '#455A64';
    roundRectPath(ctx, -drillW * 0.56, baseY - size * 0.05, drillW * 1.12, size * 0.08, size * 0.03);
    ctx.fill();

    // Cone
    const dGrad = ctx.createLinearGradient(-drillW / 2, baseY, drillW / 2, baseY);
    dGrad.addColorStop(0, '#FFA000');
    dGrad.addColorStop(0.45, '#FFF176');
    dGrad.addColorStop(1, '#E65100');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-drillW / 2, baseY - size * 0.04);
    ctx.lineTo(0, baseY - drillH);
    ctx.lineTo(drillW / 2, baseY - size * 0.04);
    ctx.closePath();
    ctx.fillStyle = dGrad;
    ctx.fill();
    ctx.clip();

    // Animated spiral grooves moving upward
    const phase = (time * (isMoving ? 9 : 4.5)) % 1;
    ctx.strokeStyle = '#BF360C';
    ctx.lineWidth = Math.max(2, size * 0.032);
    for (let i = -1; i <= 4; i++) {
      const sy = baseY - (i + phase) * (drillH * 0.26);
      ctx.beginPath();
      ctx.moveTo(-drillW * 0.7, sy + size * 0.04);
      ctx.lineTo(drillW * 0.7, sy - size * 0.06);
      ctx.stroke();
    }
    ctx.restore();

    ctx.strokeStyle = '#BF360C';
    ctx.lineWidth = Math.max(1.5, size * 0.025);
    ctx.beginPath();
    ctx.moveTo(-drillW / 2, baseY - size * 0.04);
    ctx.lineTo(0, baseY - drillH);
    ctx.lineTo(drillW / 2, baseY - size * 0.04);
    ctx.closePath();
    ctx.stroke();
  } else if (customPart === 'propeller') {
    const stemTop = -bh * 0.5 - size * 0.14;
    // Cap + stem
    ctx.fillStyle = '#FF9800';
    ctx.beginPath();
    ctx.arc(0, -bh * 0.5, size * 0.08, Math.PI, 0);
    ctx.fill();

    ctx.strokeStyle = '#37474F';
    ctx.lineWidth = Math.max(2.2, size * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, -bh * 0.5);
    ctx.lineTo(0, stemTop);
    ctx.stroke();

    // Spinning blades
    const spinSpeed = isMoving || lift > 2 ? 26 : 13;
    const bladeScale = Math.cos(time * spinSpeed);
    const bladeHalf = size * 0.34;

    // Motion blur halo
    ctx.fillStyle = 'rgba(128, 222, 234, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, stemTop, bladeHalf, size * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left/right blades
    ctx.save();
    ctx.translate(0, stemTop);
    ctx.fillStyle = '#26C6DA';
    ctx.strokeStyle = '#00838F';
    ctx.lineWidth = Math.max(1.4, size * 0.022);
    ctx.beginPath();
    ctx.ellipse(-bladeHalf * 0.48 * Math.abs(bladeScale), 0, Math.max(3, bladeHalf * 0.5 * Math.abs(bladeScale)), size * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFD54F';
    ctx.beginPath();
    ctx.ellipse(bladeHalf * 0.48 * Math.abs(bladeScale), 0, Math.max(3, bladeHalf * 0.5 * Math.abs(bladeScale)), size * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Center hub
    ctx.fillStyle = '#EF5350';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.052, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    // Classic glowing spring antenna (used for normal, caterpillar, rocket)
    const antSway = Math.sin(time * 5.2) * size * 0.04;
    ctx.strokeStyle = '#0D47A1';
    ctx.lineWidth = Math.max(2, size * 0.036);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -bh * 0.5);
    ctx.quadraticCurveTo(antSway * 0.5, -bh * 0.64, antSway, -bh * 0.76);
    ctx.stroke();

    // Glowing orb
    const orbX = antSway;
    const orbY = -bh * 0.78;
    const orbR = size * 0.078;
    ctx.fillStyle = '#FFD54F';
    ctx.strokeStyle = '#F57C00';
    ctx.lineWidth = Math.max(1.5, size * 0.025);
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(orbX - orbR * 0.3, orbY - orbR * 0.3, orbR * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * High-DPI board renderer.
 */
export class BoardRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cssSize = 320;
    this.dpr = 1;
    this.padding = 14;
    this.tileGap = 6;
    this.gridSize = 4;
    this.tileSize = 68;
  }

  resize(availableWidth, availableHeight, gridSize) {
    this.gridSize = gridSize;
    const size = Math.max(220, Math.floor(Math.min(availableWidth, availableHeight)));
    this.cssSize = size;
    this.dpr = Math.min(window.devicePixelRatio || 1, 3);

    this.canvas.style.width = `${size}px`;
    this.canvas.style.height = `${size}px`;
    this.canvas.width = Math.round(size * this.dpr);
    this.canvas.height = Math.round(size * this.dpr);

    this.padding = Math.max(10, Math.round(size * 0.038));
    this.tileGap = gridSize >= 5 ? Math.max(4, Math.round(size * 0.015)) : Math.max(6, Math.round(size * 0.02));
    const inner = size - this.padding * 2 - this.tileGap * (gridSize - 1);
    this.tileSize = inner / gridSize;
  }

  cellCenter(gx, gy) {
    const x = this.padding + gx * (this.tileSize + this.tileGap) + this.tileSize / 2;
    const y = this.padding + gy * (this.tileSize + this.tileGap) + this.tileSize / 2;
    return { x, y };
  }

  cellRect(gx, gy) {
    const x = this.padding + gx * (this.tileSize + this.tileGap);
    const y = this.padding + gy * (this.tileSize + this.tileGap);
    return { x, y, size: this.tileSize };
  }

  screenToCell(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;

    for (let gy = 0; gy < this.gridSize; gy++) {
      for (let gx = 0; gx < this.gridSize; gx++) {
        const cr = this.cellRect(gx, gy);
        if (
          localX >= cr.x - this.tileGap * 0.45 &&
          localX <= cr.x + cr.size + this.tileGap * 0.45 &&
          localY >= cr.y - this.tileGap * 0.45 &&
          localY <= cr.y + cr.size + this.tileGap * 0.45
        ) {
          return { x: gx, y: gy };
        }
      }
    }
    return null;
  }

  render(scene) {
    const {
      stage,
      placedParts,
      placeAnims,
      collectedStars,
      robot,
      customPart,
      hintCell,
      time,
      shakeOffset,
      particles,
      isPlaying,
      goalChargePulse,
    } = scene;

    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);
    ctx.clearRect(0, 0, this.cssSize, this.cssSize);

    // Apply subtle screen shake
    if (shakeOffset && (shakeOffset.x || shakeOffset.y)) {
      ctx.translate(shakeOffset.x, shakeOffset.y);
    }

    // Outer toy board frame with chunky 3D lip
    const boardR = Math.round(this.cssSize * 0.06);
    ctx.fillStyle = '#7EC4F8';
    roundRectPath(ctx, 2, 6, this.cssSize - 4, this.cssSize - 6, boardR);
    ctx.fill();

    const frameGrad = ctx.createLinearGradient(0, 0, 0, this.cssSize);
    frameGrad.addColorStop(0, '#F5FBFF');
    frameGrad.addColorStop(1, '#DCEFFE');
    ctx.fillStyle = frameGrad;
    ctx.strokeStyle = '#90CAF9';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, 2, 2, this.cssSize - 4, this.cssSize - 8, boardR);
    ctx.fill();
    ctx.stroke();

    // Draw all tiles
    for (let gy = 0; gy < stage.size; gy++) {
      for (let gx = 0; gx < stage.size; gx++) {
        this.drawTile(ctx, gx, gy);
      }
    }

    // Draw start pad markers
    this.drawStartPad(ctx, stage.start, time);

    // Draw obstacles (rocks and holes)
    for (const hole of stage.holes) {
      this.drawHole(ctx, hole.x, hole.y);
    }
    for (const rock of stage.rocks) {
      this.drawRock(ctx, rock.x, rock.y);
    }

    // Draw Goal Charging Base
    this.drawGoalBase(ctx, stage.goal.x, stage.goal.y, time, goalChargePulse);

    // Draw gentle hint ring / initial guide if active
    if (hintCell && isPlaying) {
      this.drawHint(ctx, hintCell, time);
    }

    // Draw fixed parts
    for (const fp of stage.fixedParts || []) {
      this.drawPartTile(ctx, fp.x, fp.y, fp.type, true, 1, 1, time);
    }

    // Draw player-placed parts (with squash & stretch animation)
    for (const [key, partType] of placedParts.entries()) {
      const [gx, gy] = key.split(',').map(Number);
      const anim = placeAnims.get(key);
      let sx = 1;
      let sy = 1;
      if (anim) {
        const p = Math.min(1, anim.age / anim.duration);
        if (anim.mode === 'spring') {
          const wave = Math.sin(p * Math.PI * 2.5) * (1 - p);
          sx = 1 - wave * 0.2;
          sy = 1 + wave * 0.26;
        } else {
          // Bouncy squash-and-stretch on place
          const wave = Math.sin(p * Math.PI * 2.2) * (1 - p);
          sx = 1 + wave * 0.24;
          sy = 1 - wave * 0.2;
        }
      }
      this.drawPartTile(ctx, gx, gy, partType, false, sx, sy, time);
    }

    // Draw collectible stars (not yet collected)
    stage.stars.forEach((star, idx) => {
      if (collectedStars.has(idx)) return;
      const key = cellKey(star.x, star.y);
      const hasPart = placedParts.has(key) || Boolean(getFixedPart(stage, star.x, star.y));
      this.drawStarCollectible(ctx, star.x, star.y, time, idx, hasPart);
    });

    // Draw Robot
    const robotCenter = this.cellCenter(robot.x, robot.y);
    drawRobot(ctx, {
      x: robotCenter.x,
      y: robotCenter.y,
      size: this.tileSize * 0.94,
      dir: robot.dir,
      customPart,
      expression: robot.expression,
      time,
      lift: robot.lift * this.tileSize,
      scaleX: robot.scaleX,
      scaleY: robot.scaleY,
      tilt: robot.tilt,
      isMoving: robot.isMoving,
      batteryRatio: robot.batteryRatio,
      showDirectionArrow: isPlaying,
    });

    // Draw board particles on top
    particles.draw(ctx);

    ctx.restore();
  }

  drawTile(ctx, gx, gy) {
    const { x, y, size } = this.cellRect(gx, gy);
    const r = Math.max(8, size * 0.17);
    const isAlt = (gx + gy) % 2 === 1;

    // Soft drop shadow
    ctx.fillStyle = 'rgba(100, 165, 225, 0.24)';
    roundRectPath(ctx, x, y + 3.5, size, size, r);
    ctx.fill();

    // Tile face
    ctx.fillStyle = isAlt ? '#E1F2FE' : '#FFFFFF';
    ctx.strokeStyle = '#90CAF9';
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, x, y, size, size, r);
    ctx.fill();
    ctx.stroke();

    // Subtle top bevel shine
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    roundRectPath(ctx, x + 3, y + 2, size - 6, size * 0.18, r * 0.5);
    ctx.fill();
  }

  drawStartPad(ctx, start, time) {
    const { x, y, size } = this.cellRect(start.x, start.y);
    const cx = x + size / 2;
    const cy = y + size / 2;
    const pulse = 0.5 + 0.5 * Math.sin(time * 3);

    ctx.save();
    ctx.fillStyle = `rgba(33, 150, 243, ${(0.1 + pulse * 0.06).toFixed(3)})`;
    roundRectPath(ctx, x + 4, y + 4, size - 8, size - 8, size * 0.14);
    ctx.fill();

    ctx.strokeStyle = 'rgba(33, 150, 243, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    roundRectPath(ctx, x + 6, y + 6, size - 12, size - 12, size * 0.12);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small glowing dot at center
    ctx.fillStyle = 'rgba(33, 150, 243, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawRock(ctx, gx, gy) {
    const { x, y, size } = this.cellRect(gx, gy);
    const cx = x + size / 2;
    const cy = y + size / 2;

    ctx.save();
    // Base shadow
    ctx.fillStyle = 'rgba(55, 71, 79, 0.26)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + size * 0.26, size * 0.37, size * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main cute rounded boulder
    const grad = ctx.createRadialGradient(
      cx - size * 0.12,
      cy - size * 0.14,
      size * 0.05,
      cx,
      cy,
      size * 0.42
    );
    grad.addColorStop(0, '#B0BEC5');
    grad.addColorStop(0.55, '#78909C');
    grad.addColorStop(1, '#546E7A');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#455A64';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.34, cy + size * 0.18);
    ctx.quadraticCurveTo(cx - size * 0.38, cy - size * 0.14, cx - size * 0.14, cy - size * 0.28);
    ctx.quadraticCurveTo(cx + size * 0.08, cy - size * 0.36, cx + size * 0.28, cy - size * 0.16);
    ctx.quadraticCurveTo(cx + size * 0.4, cy + size * 0.05, cx + size * 0.3, cy + size * 0.24);
    ctx.quadraticCurveTo(cx, cy + size * 0.32, cx - size * 0.34, cy + size * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Highlight patch
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.beginPath();
    ctx.ellipse(cx - size * 0.1, cy - size * 0.12, size * 0.13, size * 0.07, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Small companion pebble
    ctx.fillStyle = '#90A4AE';
    ctx.strokeStyle = '#455A64';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx + size * 0.24, cy + size * 0.22, size * 0.1, size * 0.07, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawHole(ctx, gx, gy) {
    const { x, y, size } = this.cellRect(gx, gy);
    const cx = x + size / 2;
    const cy = y + size / 2;
    const r = size * 0.37;

    ctx.save();
    // Outer warning rim
    ctx.fillStyle = '#FFCC80';
    ctx.strokeStyle = '#FB8C00';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + size * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Deep hole gradient
    const grad = ctx.createRadialGradient(cx, cy + size * 0.06, r * 0.15, cx, cy, r);
    grad.addColorStop(0, '#102027');
    grad.addColorStop(0.65, '#263238');
    grad.addColorStop(1, '#37474F');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Inner depth rim arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.86, 0.2 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Deeper core shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + size * 0.04, r * 0.62, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawGoalBase(ctx, gx, gy, time, chargePulse = 0) {
    const { x, y, size } = this.cellRect(gx, gy);
    const cx = x + size / 2;
    const cy = y + size / 2;
    const pad = size * 0.08;
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.2);

    ctx.save();
    // Glowing aura ring
    ctx.fillStyle = `rgba(76, 175, 80, ${(0.18 + pulse * 0.14 + chargePulse * 0.28).toFixed(3)})`;
    roundRectPath(ctx, x + 2, y + 2, size - 4, size - 4, size * 0.18);
    ctx.fill();

    // Charging base pad
    const grad = ctx.createLinearGradient(x, y, x, y + size);
    grad.addColorStop(0, '#66BB6A');
    grad.addColorStop(1, '#2E7D32');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#1B5E20';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, x + pad, y + pad, size - pad * 2, size - pad * 2, size * 0.16);
    ctx.fill();
    ctx.stroke();

    // Battery body inside goal
    const bw = size * 0.42;
    const bh = size * 0.48;
    const bx = cx - bw / 2;
    const by = cy - bh / 2 + size * 0.04;

    // Battery cap
    ctx.fillStyle = '#E8F5E9';
    roundRectPath(ctx, cx - bw * 0.24, by - size * 0.075, bw * 0.48, size * 0.08, 3);
    ctx.fill();

    // Battery shell
    ctx.fillStyle = '#1B5E20';
    ctx.strokeStyle = '#E8F5E9';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, bx, by, bw, bh, size * 0.07);
    ctx.fill();
    ctx.stroke();

    // Animated rising green-yellow bars
    const litBars = chargePulse > 0.2 ? 3 : 1 + (Math.floor(time * 2.4) % 3);
    const barGap = 3;
    const barH = (bh - 10 - barGap * 2) / 3;
    for (let i = 0; i < 3; i++) {
      const idxFromBottom = 2 - i;
      const lit = idxFromBottom < litBars;
      ctx.fillStyle = lit ? (idxFromBottom === 2 ? '#FFF176' : '#69F0AE') : 'rgba(255,255,255,0.16)';
      roundRectPath(
        ctx,
        bx + 4,
        by + 5 + i * (barH + barGap),
        bw - 8,
        Math.max(2, barH),
        2.5
      );
      ctx.fill();
    }

    // Small glowing lightning accent at top right
    ctx.fillStyle = '#FFD54F';
    ctx.beginPath();
    ctx.moveTo(x + size - pad - 5, y + pad + 2);
    ctx.lineTo(x + size - pad - 12, y + pad + 11);
    ctx.lineTo(x + size - pad - 7, y + pad + 11);
    ctx.lineTo(x + size - pad - 10, y + pad + 19);
    ctx.lineTo(x + size - pad - 2, y + pad + 9);
    ctx.lineTo(x + size - pad - 7, y + pad + 9);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  drawStarCollectible(ctx, gx, gy, time, index, hasPart) {
    const { x, y, size } = this.cellRect(gx, gy);
    const bob = Math.sin(time * 4.2 + index * 1.4) * size * 0.045;
    const cx = hasPart ? x + size * 0.74 : x + size * 0.5;
    const cy = (hasPart ? y + size * 0.28 : y + size * 0.5) + bob;
    const outerR = hasPart ? size * 0.2 : size * 0.3;
    const innerR = outerR * 0.48;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(time * 2.5 + index) * 0.14);

    // Warm golden glow
    ctx.fillStyle = 'rgba(255, 213, 79, 0.34)';
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 1.22, 0, Math.PI * 2);
    ctx.fill();

    // Glossy star body
    const grad = ctx.createRadialGradient(-outerR * 0.2, -outerR * 0.25, outerR * 0.1, 0, 0, outerR);
    grad.addColorStop(0, '#FFF9C4');
    grad.addColorStop(0.55, '#FFD54F');
    grad.addColorStop(1, '#FB8C00');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#E65100';
    ctx.lineWidth = Math.max(1.8, size * 0.03);
    ctx.lineJoin = 'round';
    drawStarShape(ctx, 0, 0, outerR, innerR);
    ctx.fill();
    ctx.stroke();

    // White specular gleam
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(-outerR * 0.18, -outerR * 0.22, outerR * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPartTile(ctx, gx, gy, partType, isFixed, scaleX, scaleY, time) {
    const { x, y, size } = this.cellRect(gx, gy);
    const meta = PART_META[partType];
    if (!meta) return;

    const cx = x + size / 2;
    const cy = y + size / 2;
    const pw = size * 0.84;
    const ph = size * 0.84;
    const r = size * 0.17;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);

    // 3D bottom lip
    ctx.fillStyle = isFixed ? '#B28704' : meta.darkColor;
    roundRectPath(ctx, -pw / 2, -ph / 2 + 4, pw, ph, r);
    ctx.fill();

    // Main face
    const grad = ctx.createLinearGradient(0, -ph / 2, 0, ph / 2);
    if (isFixed) {
      grad.addColorStop(0, '#FFE082');
      grad.addColorStop(1, '#FFB300');
    } else {
      grad.addColorStop(0, meta.lightColor);
      grad.addColorStop(0.24, meta.color);
      grad.addColorStop(1, meta.darkColor);
    }
    ctx.fillStyle = grad;
    ctx.strokeStyle = isFixed ? '#8D6E00' : meta.darkColor;
    ctx.lineWidth = 2;
    roundRectPath(ctx, -pw / 2, -ph / 2, pw, ph, r);
    ctx.fill();
    ctx.stroke();

    // Gloss highlight bar
    ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
    roundRectPath(ctx, -pw * 0.4, -ph * 0.42, pw * 0.8, ph * 0.16, r * 0.5);
    ctx.fill();

    // Corner rivets on fixed parts
    if (isFixed) {
      const off = pw * 0.35;
      ctx.fillStyle = '#8D6E00';
      [
        [-off, -off],
        [off, -off],
        [-off, off],
        [off, off],
      ].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, Math.max(2, size * 0.036), 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (partType === 'jump') {
      // Bouncy spring jump pad icon
      const springBounce = Math.sin(time * 6) * size * 0.025;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(2.6, size * 0.052);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Spring zig-zag base
      ctx.beginPath();
      ctx.moveTo(-pw * 0.22, ph * 0.26);
      ctx.lineTo(pw * 0.22, ph * 0.18);
      ctx.lineTo(-pw * 0.22, ph * 0.08);
      ctx.lineTo(pw * 0.22, ph * 0.0);
      ctx.stroke();

      // Upward double chevron / jump cap
      ctx.fillStyle = '#FFF176';
      ctx.strokeStyle = '#4A148C';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -ph * 0.34 + springBounce);
      ctx.lineTo(pw * 0.28, -ph * 0.06 + springBounce);
      ctx.lineTo(pw * 0.12, -ph * 0.06 + springBounce);
      ctx.lineTo(pw * 0.12, ph * 0.02 + springBounce);
      ctx.lineTo(-pw * 0.12, ph * 0.02 + springBounce);
      ctx.lineTo(-pw * 0.12, -ph * 0.06 + springBounce);
      ctx.lineTo(-pw * 0.28, -ph * 0.06 + springBounce);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (DIRS[partType]) {
      // Bold glossy direction arrow
      ctx.rotate(DIRS[partType].angle);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = isFixed ? '#6D4C00' : 'rgba(0, 0, 0, 0.22)';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(pw * 0.3, 0);
      ctx.lineTo(0, -ph * 0.28);
      ctx.lineTo(0, -ph * 0.12);
      ctx.lineTo(-pw * 0.28, -ph * 0.12);
      ctx.lineTo(-pw * 0.28, ph * 0.12);
      ctx.lineTo(0, ph * 0.12);
      ctx.lineTo(0, ph * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  drawHint(ctx, hintCell, time) {
    const { x, y, size } = this.cellRect(hintCell.x, hintCell.y);
    const cx = x + size / 2;
    const cy = y + size / 2;
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);

    ctx.save();
    // Soft glowing golden highlight ring
    ctx.fillStyle = `rgba(255, 213, 79, ${(0.16 + pulse * 0.2).toFixed(3)})`;
    roundRectPath(ctx, x + 3, y + 3, size - 6, size - 6, size * 0.16);
    ctx.fill();

    ctx.strokeStyle = `rgba(255, 152, 0, ${(0.55 + pulse * 0.4).toFixed(3)})`;
    ctx.lineWidth = 3 + pulse * 1.5;
    roundRectPath(ctx, x + 4, y + 4, size - 8, size - 8, size * 0.16);
    ctx.stroke();

    // Gentle translucent silhouette of suggested part
    ctx.globalAlpha = 0.32 + pulse * 0.2;
    ctx.translate(cx, cy);
    if (hintCell.type === 'jump') {
      ctx.fillStyle = '#AB47BC';
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.22);
      ctx.lineTo(size * 0.2, 0);
      ctx.lineTo(size * 0.08, 0);
      ctx.lineTo(size * 0.08, size * 0.18);
      ctx.lineTo(-size * 0.08, size * 0.18);
      ctx.lineTo(-size * 0.08, 0);
      ctx.lineTo(-size * 0.2, 0);
      ctx.closePath();
      ctx.fill();
    } else if (DIRS[hintCell.type]) {
      ctx.rotate(DIRS[hintCell.type].angle);
      ctx.fillStyle = '#FF9800';
      ctx.beginPath();
      ctx.moveTo(size * 0.24, 0);
      ctx.lineTo(0, -size * 0.2);
      ctx.lineTo(0, -size * 0.09);
      ctx.lineTo(-size * 0.22, -size * 0.09);
      ctx.lineTo(-size * 0.22, size * 0.09);
      ctx.lineTo(0, size * 0.09);
      ctx.lineTo(0, size * 0.2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}
