/**
 * ゆびマスター！5（ファイブ）道場
 * Canvas 2D プロシージャル描画エンジン
 * - 絵文字不使用：手と5本の指・全10種スキン・全10体ライバル・全6種ばんめん・全6種エフェクトをベクター描画
 */

import { calcAttack } from './rules.js';

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rot + (i * Math.PI) / spikes;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawHeart(ctx, cx, cy, size) {
  ctx.beginPath();
  const s = size * 0.55;
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.5, cy, cx - s * 1.3, cy - s * 1.1, cx, cy - s * 0.3);
  ctx.bezierCurveTo(cx + s * 1.3, cy - s * 1.1, cx + s * 1.5, cy, cx, cy + s * 0.9);
  ctx.closePath();
}

function drawCrown(ctx, cx, cy, w, h) {
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.5, cy + h * 0.45);
  ctx.lineTo(cx - w * 0.55, cy - h * 0.3);
  ctx.lineTo(cx - w * 0.2, cy + h * 0.05);
  ctx.lineTo(cx, cy - h * 0.5);
  ctx.lineTo(cx + w * 0.2, cy + h * 0.05);
  ctx.lineTo(cx + w * 0.55, cy - h * 0.3);
  ctx.lineTo(cx + w * 0.5, cy + h * 0.45);
  ctx.closePath();
}

function drawSakuraPetal(ctx, cx, cy, r, angle) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, r * 0.85);
  ctx.bezierCurveTo(-r * 0.85, r * 0.2, -r * 0.75, -r * 0.8, -r * 0.12, -r * 0.85);
  ctx.lineTo(0, -r * 0.55);
  ctx.lineTo(r * 0.12, -r * 0.85);
  ctx.bezierCurveTo(r * 0.75, -r * 0.8, r * 0.85, r * 0.2, 0, r * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 10体のライバルアバターを Canvas 2D ベクターで可愛く描き分ける
 * mood: 'normal' | 'thinking' | 'attack' | 'shock' | 'happy' | 'sad'
 */
export function drawRivalAvatar(ctx, rivalId, cx, cy, radius, mood = 'normal', time = 0) {
  ctx.save();
  ctx.translate(cx, cy);

  const bob = Math.sin(time * 3.2) * (radius * 0.04);
  ctx.translate(0, bob);

  // 背景メダル円
  const bgMap = {
    piyoko: ['#FFF4C2', '#FFD166'],
    mochiusa: ['#FFE8E5', '#F8AD9D'],
    mikemaru: ['#FFF1DB', '#F4A261'],
    ponta: ['#EFE5DC', '#C9A27E'],
    luna: ['#ECE4FF', '#9D8DF1'],
    robo5: ['#DFF7FF', '#4CC9F0'],
    sakura: ['#FFE4EE', '#FF8FAB'],
    raiden: ['#FFF2CC', '#F77F00'],
    mira: ['#F7D9F2', '#B5179E'],
    master5: ['#FFF3C4', '#D97706'],
  };
  const bgColors = bgMap[rivalId] || ['#FFF4C2', '#FFB703'];
  const bgGrad = ctx.createRadialGradient(-radius * 0.25, -radius * 0.3, radius * 0.1, 0, 0, radius);
  bgGrad.addColorStop(0, bgColors[0]);
  bgGrad.addColorStop(1, bgColors[1]);

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, radius * 0.075);
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();

  // クリップ用
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.94, 0, Math.PI * 2);
  ctx.clip();

  const r = radius * 0.62;

  // キャラごとの耳・髪・頭ベース
  if (rivalId === 'piyoko') {
    // とさか羽根
    ctx.fillStyle = '#FFD639';
    ctx.beginPath();
    ctx.ellipse(-r * 0.15, -r * 0.95, r * 0.18, r * 0.3, -0.35, 0, Math.PI * 2);
    ctx.ellipse(r * 0.15, -r * 0.92, r * 0.16, r * 0.26, 0.35, 0, Math.PI * 2);
    ctx.fill();
    // 顔
    ctx.fillStyle = '#FFE15D';
    ctx.beginPath();
    ctx.arc(0, r * 0.1, r * 0.95, 0, Math.PI * 2);
    ctx.fill();
    // 鉢巻
    ctx.fillStyle = '#FF6B9D';
    ctx.fillRect(-r, -r * 0.56, r * 2, r * 0.22);
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(0, -r * 0.45, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  } else if (rivalId === 'mochiusa') {
    // うさぎ耳
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-r * 0.48, -r * 0.85, r * 0.24, r * 0.62, -0.2, 0, Math.PI * 2);
    ctx.ellipse(r * 0.48, -r * 0.85, r * 0.24, r * 0.62, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFB5C5';
    ctx.beginPath();
    ctx.ellipse(-r * 0.48, -r * 0.85, r * 0.11, r * 0.42, -0.2, 0, Math.PI * 2);
    ctx.ellipse(r * 0.48, -r * 0.85, r * 0.11, r * 0.42, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // もち顔
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.18, r * 0.96, r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    // リボン
    ctx.fillStyle = '#2EC4B6';
    ctx.beginPath();
    ctx.arc(r * 0.48, -r * 0.45, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
  } else if (rivalId === 'mikemaru') {
    // ねこ耳
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, -r * 0.2);
    ctx.lineTo(-r * 0.66, -r * 1.02);
    ctx.lineTo(-r * 0.12, -r * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F4A261';
    ctx.beginPath();
    ctx.moveTo(r * 0.82, -r * 0.2);
    ctx.lineTo(r * 0.66, -r * 1.02);
    ctx.lineTo(r * 0.12, -r * 0.62);
    ctx.closePath();
    ctx.fill();
    // 顔
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.arc(0, r * 0.15, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    // 三毛模様
    ctx.fillStyle = '#F4A261';
    ctx.beginPath();
    ctx.arc(r * 0.48, -r * 0.36, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3D405B';
    ctx.beginPath();
    ctx.arc(-r * 0.52, -r * 0.32, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    // 剣士バンダナ
    ctx.fillStyle = '#E76F51';
    ctx.fillRect(-r, -r * 0.58, r * 2, r * 0.19);
  } else if (rivalId === 'ponta') {
    // たぬき耳
    ctx.fillStyle = '#7F5539';
    ctx.beginPath();
    ctx.arc(-r * 0.62, -r * 0.65, r * 0.3, 0, Math.PI * 2);
    ctx.arc(r * 0.62, -r * 0.65, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    // 顔
    ctx.fillStyle = '#DDB892';
    ctx.beginPath();
    ctx.ellipse(0, r * 0.15, r * 0.95, r * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    // 目元模様
    ctx.fillStyle = '#7F5539';
    ctx.beginPath();
    ctx.ellipse(-r * 0.38, r * 0.05, r * 0.34, r * 0.25, -0.15, 0, Math.PI * 2);
    ctx.ellipse(r * 0.38, r * 0.05, r * 0.34, r * 0.25, 0.15, 0, Math.PI * 2);
    ctx.fill();
    // 葉っぱ
    ctx.fillStyle = '#2EC4B6';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.72, r * 0.34, r * 0.18, -0.25, 0, Math.PI * 2);
    ctx.fill();
  } else if (rivalId === 'luna') {
    // ロングヘア
    ctx.fillStyle = '#5E548E';
    ctx.beginPath();
    ctx.arc(0, r * 0.02, r * 1.08, 0, Math.PI * 2);
    ctx.fill();
    // 肌
    ctx.fillStyle = '#FFE8D6';
    ctx.beginPath();
    ctx.arc(0, r * 0.16, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    // 前髪
    ctx.fillStyle = '#5E548E';
    ctx.beginPath();
    ctx.arc(0, -r * 0.18, r * 0.86, Math.PI, Math.PI * 2);
    ctx.fill();
    // 星飾り
    ctx.fillStyle = '#FFD166';
    drawStar(ctx, r * 0.45, -r * 0.46, 5, r * 0.24, r * 0.11);
    ctx.fill();
  } else if (rivalId === 'robo5') {
    // アンテナ
    ctx.strokeStyle = '#3A86FF';
    ctx.lineWidth = Math.max(2, r * 0.1);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.7);
    ctx.lineTo(0, -r * 1.02);
    ctx.stroke();
    ctx.fillStyle = '#FFB703';
    ctx.beginPath();
    ctx.arc(0, -r * 1.04, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    // メタルボディ顔
    ctx.fillStyle = '#E0F2FE';
    roundRectPath(ctx, -r * 0.88, -r * 0.65, r * 1.76, r * 1.48, r * 0.42);
    ctx.fill();
    ctx.strokeStyle = '#3A86FF';
    ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.stroke();
    // バイザー
    ctx.fillStyle = '#1D3557';
    roundRectPath(ctx, -r * 0.68, -r * 0.3, r * 1.36, r * 0.62, r * 0.24);
    ctx.fill();
    // 額の5
    ctx.fillStyle = '#FFB703';
    ctx.font = `900 ${Math.round(r * 0.4)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5', 0, -r * 0.46);
  } else if (rivalId === 'sakura') {
    // 黒髪おだんご
    ctx.fillStyle = '#3D2C3E';
    ctx.beginPath();
    ctx.arc(-r * 0.72, -r * 0.56, r * 0.34, 0, Math.PI * 2);
    ctx.arc(r * 0.72, -r * 0.56, r * 0.34, 0, Math.PI * 2);
    ctx.arc(0, r * 0.05, r * 1.02, 0, Math.PI * 2);
    ctx.fill();
    // 肌
    ctx.fillStyle = '#FFE8D6';
    ctx.beginPath();
    ctx.arc(0, r * 0.18, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
    // 前髪
    ctx.fillStyle = '#3D2C3E';
    ctx.beginPath();
    ctx.arc(0, -r * 0.18, r * 0.82, Math.PI, Math.PI * 2);
    ctx.fill();
    // 桜髪飾り
    ctx.fillStyle = '#FF6B9D';
    for (let i = 0; i < 5; i++) {
      drawSakuraPetal(ctx, -r * 0.56, -r * 0.52, r * 0.22, (i * Math.PI * 2) / 5);
    }
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.arc(-r * 0.56, -r * 0.52, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
  } else if (rivalId === 'raiden') {
    // ツンツン金髪
    ctx.fillStyle = '#FFB703';
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, 0);
    ctx.lineTo(-r * 1.0, -r * 0.75);
    ctx.lineTo(-r * 0.45, -r * 0.55);
    ctx.lineTo(-r * 0.15, -r * 1.1);
    ctx.lineTo(r * 0.22, -r * 0.65);
    ctx.lineTo(r * 0.78, -r * 0.95);
    ctx.lineTo(r * 0.96, -r * 0.2);
    ctx.closePath();
    ctx.fill();
    // 顔
    ctx.fillStyle = '#FFE0BD';
    ctx.beginPath();
    ctx.arc(0, r * 0.18, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    // 稲妻マーク
    ctx.fillStyle = '#FF4D79';
    ctx.beginPath();
    ctx.moveTo(r * 0.4, -r * 0.65);
    ctx.lineTo(r * 0.18, -r * 0.35);
    ctx.lineTo(r * 0.38, -r * 0.35);
    ctx.lineTo(r * 0.22, -r * 0.12);
    ctx.lineTo(r * 0.52, -r * 0.44);
    ctx.lineTo(r * 0.34, -r * 0.44);
    ctx.closePath();
    ctx.fill();
  } else if (rivalId === 'mira') {
    // 女王の波髪
    ctx.fillStyle = '#7209B7';
    ctx.beginPath();
    ctx.arc(0, r * 0.1, r * 1.06, 0, Math.PI * 2);
    ctx.fill();
    // 肌
    ctx.fillStyle = '#FFE8D6';
    ctx.beginPath();
    ctx.arc(0, r * 0.2, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    // 前髪
    ctx.fillStyle = '#7209B7';
    ctx.beginPath();
    ctx.arc(0, -r * 0.12, r * 0.8, Math.PI, Math.PI * 2);
    ctx.fill();
    // 金ティアラ
    ctx.fillStyle = '#FFD166';
    drawCrown(ctx, 0, -r * 0.68, r * 0.86, r * 0.42);
    ctx.fill();
    ctx.fillStyle = '#FF4D79';
    ctx.beginPath();
    ctx.arc(0, -r * 0.65, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // マスター・ファイブ（でんせつの道場長）
    ctx.fillStyle = '#F8F9FA';
    ctx.beginPath();
    ctx.arc(0, r * 0.1, r * 0.96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5CBA7';
    ctx.beginPath();
    ctx.arc(0, r * 0.08, r * 0.78, 0, Math.PI * 2);
    ctx.fill();
    // 黄金鉢巻
    ctx.fillStyle = '#D97706';
    ctx.fillRect(-r, -r * 0.56, r * 2, r * 0.26);
    ctx.fillStyle = '#FFF3B0';
    ctx.beginPath();
    ctx.arc(0, -r * 0.43, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#92400E';
    ctx.font = `900 ${Math.round(r * 0.28)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5', 0, -r * 0.43);
    // ふさふさ白ひげ
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(-r * 0.24, r * 0.46, r * 0.34, r * 0.22, -0.2, 0, Math.PI * 2);
    ctx.ellipse(r * 0.24, r * 0.46, r * 0.34, r * 0.22, 0.2, 0, Math.PI * 2);
    ctx.ellipse(0, r * 0.65, r * 0.44, r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 共通の目・ほっぺ・口（表情変化）
  const eyeY = rivalId === 'robo5' ? r * 0.0 : r * 0.12;
  const eyeX = r * 0.34;
  const eyeColor = rivalId === 'robo5' ? '#4CC9F0' : '#2B2D42';

  // ほっぺ
  if (rivalId !== 'robo5') {
    ctx.fillStyle = 'rgba(255, 107, 157, 0.32)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.48, eyeY + r * 0.22, r * 0.17, r * 0.1, 0, 0, Math.PI * 2);
    ctx.ellipse(r * 0.48, eyeY + r * 0.22, r * 0.17, r * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 目
  ctx.strokeStyle = eyeColor;
  ctx.fillStyle = eyeColor;
  ctx.lineWidth = Math.max(2, r * 0.09);
  ctx.lineCap = 'round';

  if (mood === 'happy') {
    // にっこり ^ ^
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.arc(dir * eyeX, eyeY + r * 0.04, r * 0.13, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    });
  } else if (mood === 'shock') {
    // びっくり > < または大きな丸目
    [-1, 1].forEach((dir) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dir * eyeX, eyeY, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.arc(dir * eyeX, eyeY, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    });
    // 汗マーク
    ctx.fillStyle = '#4CC9F0';
    ctx.beginPath();
    ctx.arc(r * 0.62, -r * 0.1, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'sad') {
    // しょんぼり
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(dir * eyeX - r * 0.11, eyeY - dir * r * 0.05);
      ctx.lineTo(dir * eyeX + r * 0.11, eyeY + dir * r * 0.05);
      ctx.stroke();
    });
  } else if (mood === 'attack') {
    // キリッ！
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.arc(dir * eyeX, eyeY + r * 0.02, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dir * eyeX - r * 0.04, eyeY - r * 0.02, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = eyeColor;
      // きりっと眉
      ctx.beginPath();
      ctx.moveTo(dir * eyeX - r * 0.15, eyeY - r * 0.2);
      ctx.lineTo(dir * eyeX + r * 0.15, eyeY - r * 0.12 * (dir === -1 ? 1 : -1) - r * 0.16);
      ctx.stroke();
    });
  } else {
    // 通常 or 考え中（目線を右上に）
    const shiftX = mood === 'thinking' ? r * 0.06 : 0;
    const shiftY = mood === 'thinking' ? -r * 0.05 : 0;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.arc(dir * eyeX + shiftX, eyeY + shiftY, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dir * eyeX + shiftX - r * 0.04, eyeY + shiftY - r * 0.04, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = eyeColor;
    });
  }

  // くちばし・口
  if (rivalId === 'piyoko') {
    ctx.fillStyle = '#FF7B00';
    ctx.beginPath();
    ctx.moveTo(-r * 0.16, eyeY + r * 0.16);
    ctx.lineTo(r * 0.16, eyeY + r * 0.16);
    ctx.lineTo(0, eyeY + r * 0.36);
    ctx.closePath();
    ctx.fill();
  } else if (rivalId !== 'robo5' && rivalId !== 'master5') {
    ctx.strokeStyle = '#6D3B47';
    ctx.lineWidth = Math.max(1.8, r * 0.075);
    ctx.beginPath();
    if (mood === 'shock') {
      ctx.fillStyle = '#FF6B9D';
      ctx.arc(0, eyeY + r * 0.28, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (mood === 'sad') {
      ctx.arc(0, eyeY + r * 0.36, r * 0.13, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else if (mood === 'thinking') {
      ctx.moveTo(-r * 0.1, eyeY + r * 0.28);
      ctx.lineTo(r * 0.1, eyeY + r * 0.26);
      ctx.stroke();
    } else {
      ctx.arc(0, eyeY + r * 0.2, r * 0.14, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }

  ctx.restore();
  ctx.restore();
}

/**
 * スキン定義から描画カラーパレットを返す
 */
function getSkinPalette(skinId) {
  switch (skinId) {
    case 'sakura_nail':
      return {
        palm: ['#FFE6D5', '#F9CBB2'],
        stroke: '#C87D6C',
        nail: '#FF6B9D',
        cuff: '#FF8FAB',
        accent: '#FFFFFF',
        pattern: 'sakura',
      };
    case 'kirakira_star':
      return {
        palm: ['#FFF6CC', '#FFE082'],
        stroke: '#C68B2C',
        nail: '#FFB703',
        cuff: '#FFD166',
        accent: '#FFFFFF',
        pattern: 'star',
      };
    case 'nekomimi':
      return {
        palm: ['#FFFFFF', '#F3ECEF'],
        stroke: '#B59CA8',
        nail: '#FFB3C6',
        cuff: '#FF8FAB',
        accent: '#FFE5EC',
        pattern: 'neko',
      };
    case 'macaron':
      return {
        palm: ['#FFF5F7', '#FFE3EC'],
        stroke: '#B5838D',
        nail: '#FFFFFF',
        cuff: '#A0C4FF',
        accent: '#FFD166',
        fingerColors: ['#FFADAD', '#FFD6A5', '#CAFFBF', '#9BF6FF', '#BDB2FF'],
        pattern: 'macaron',
      };
    case 'rainbow':
      return {
        palm: ['#FFD6E5', '#C7F9CC'],
        stroke: '#7B6D9A',
        nail: '#FFFFFF',
        cuff: '#FF6B9D',
        accent: '#FFD166',
        rainbow: true,
        pattern: 'rainbow',
      };
    case 'yumekawa':
      return {
        palm: ['#F2E6FF', '#DFC5FE'],
        stroke: '#7F68A8',
        nail: '#FF8FAB',
        cuff: '#FF99C8',
        accent: '#FFF0F6',
        pattern: 'ribbon',
      };
    case 'hanabi':
      return {
        palm: ['#2B2D42', '#3F4366'],
        stroke: '#1B1C2B',
        nail: '#FFB703',
        cuff: '#EF233C',
        accent: '#FFD166',
        pattern: 'hanabi',
      };
    case 'galaxy':
      return {
        palm: ['#3C096C', '#10002B'],
        stroke: '#7B2CBF',
        nail: '#4CC9F0',
        cuff: '#5A189A',
        accent: '#E0AAFF',
        pattern: 'galaxy',
      };
    case 'golden':
      return {
        palm: ['#FFF3B0', '#E09F3E'],
        stroke: '#99582A',
        nail: '#FFFFFF',
        cuff: '#FFB703',
        accent: '#FFF8D6',
        pattern: 'golden',
      };
    case 'normal':
    default:
      return {
        palm: ['#FFE3C8', '#F6C29F'],
        stroke: '#C48465',
        nail: '#FFF3EC',
        cuff: '#2EC4B6',
        accent: '#FFFFFF',
        pattern: 'none',
      };
  }
}

/**
 * 可愛いイラスト調の「手と5本の指」を Canvas 2D ベクターで描画
 * @param {CanvasRenderingContext2D} ctx
 * @param {{
 *   x: number, y: number, scale: number,
 *   fingers: number, // 0..4
 *   isRightHand: boolean,
 *   isEnemy: boolean,
 *   skinId: string,
 *   selected?: boolean,
 *   highlightTarget?: boolean,
 *   time?: number,
 *   squashX?: number,
 *   squashY?: number,
 *   showBadge?: boolean,
 * }} opts
 */
export function drawHandIllustration(ctx, opts) {
  const {
    x,
    y,
    scale = 1,
    fingers = 1,
    isRightHand = false,
    isEnemy = false,
    skinId = 'normal',
    selected = false,
    highlightTarget = false,
    time = 0,
    squashX = 1,
    squashY = 1,
    showBadge = true,
  } = opts;

  const isOut = fingers <= 0;
  const pal = isOut
    ? {
        palm: ['#E2E8F0', '#CBD5E1'],
        stroke: '#94A3B8',
        nail: '#F1F5F9',
        cuff: '#94A3B8',
        accent: '#E2E8F0',
        pattern: 'none',
      }
    : getSkinPalette(skinId);

  ctx.save();
  ctx.translate(x, y);

  // 選択リングまたはターゲット可能リング
  if (selected && !isOut) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 7) * 0.06;
    ctx.scale(scale * pulse, scale * pulse);
    ctx.strokeStyle = '#FFB703';
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -time * 28;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // やわらかい光の輪
    const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 62);
    glow.addColorStop(0, 'rgba(255, 183, 3, 0.28)');
    glow.addColorStop(1, 'rgba(255, 183, 3, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (highlightTarget && !isOut) {
    ctx.save();
    const pulse = 1 + Math.sin(time * 6) * 0.05;
    ctx.scale(scale * pulse, scale * pulse);
    ctx.strokeStyle = '#FF6B9D';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = time * 24;
    ctx.beginPath();
    ctx.arc(0, 0, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 敵の手は上下反転、右手/左手は左右反転
  ctx.save();
  const baseScale = scale * (selected ? 1.09 : 1.0);
  const flipX = isRightHand ? 1 : -1;
  const flipY = isEnemy ? -1 : 1;
  ctx.scale(baseScale * flipX * squashX, baseScale * flipY * squashY);

  if (isOut) {
    ctx.globalAlpha = 0.62;
  }

  // 呼吸のような軽い揺れ
  const breathe = isOut ? 0 : Math.sin(time * 2.8 + (isRightHand ? 1.2 : 0)) * 2.0;
  ctx.translate(0, breathe);

  // どの指を立てるか（index=0:人差し, 1:中指, 2:薬指, 3:小指, thumb:親指は常に可愛く丸める/添える）
  // 1本: 人差し指
  // 2本: 人差し指 + 中指（ピース！）
  // 3本: 人差し指 + 中指 + 薬指
  // 4本: 人差し指 + 中指 + 薬指 + 小指
  const extended = [
    fingers >= 1, // 人差し指
    fingers >= 2, // 中指
    fingers >= 3, // 薬指
    fingers >= 4, // 小指
  ];

  const fingerSpecs = [
    { x: -20, baseY: -12, len: 42, w: 14.5, tilt: -0.1 },
    { x: -5, baseY: -16, len: 48, w: 15, tilt: -0.02 },
    { x: 11, baseY: -14, len: 44, w: 14.5, tilt: 0.06 },
    { x: 25, baseY: -8, len: 35, w: 13.5, tilt: 0.14 },
  ];

  // グラデーション作成関数
  const makeHandGrad = () => {
    const g = ctx.createLinearGradient(-34, -55, 34, 42);
    if (pal.rainbow) {
      g.addColorStop(0, '#FF8FAB');
      g.addColorStop(0.28, '#FFD166');
      g.addColorStop(0.55, '#80ED99');
      g.addColorStop(0.8, '#4CC9F0');
      g.addColorStop(1, '#BDB2FF');
    } else {
      g.addColorStop(0, pal.palm[0]);
      g.addColorStop(1, pal.palm[1]);
    }
    return g;
  };
  const palmGrad = makeHandGrad();

  // ドロップシャドウ
  ctx.save();
  ctx.shadowColor = isOut ? 'rgba(100,116,139,0.18)' : 'rgba(43,45,66,0.18)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = isEnemy ? -5 : 6;

  // 1. 立っている指（後ろ側レイヤー）
  for (let i = 0; i < 4; i++) {
    if (!extended[i]) continue;
    const f = fingerSpecs[i];
    const wiggle = Math.sin(time * 4.2 + i * 0.9) * 0.035;
    ctx.save();
    ctx.translate(f.x, f.baseY);
    ctx.rotate(f.tilt + wiggle);

    const fFill = pal.fingerColors ? pal.fingerColors[i + 1] : palmGrad;
    ctx.fillStyle = fFill;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, -f.w / 2, -f.len, f.w, f.len + 12, f.w * 0.5);
    ctx.fill();
    ctx.stroke();

    // ネイル（爪）
    ctx.fillStyle = pal.nail;
    roundRectPath(ctx, -f.w * 0.34, -f.len + 3, f.w * 0.68, f.w * 0.62, f.w * 0.3);
    ctx.fill();

    // ネイルハイライト
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.ellipse(-f.w * 0.1, -f.len + 6, f.w * 0.12, f.w * 0.18, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 2. 手首カフス（袖・ミトン）
  ctx.fillStyle = pal.cuff;
  ctx.strokeStyle = pal.stroke;
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, -23, 28, 46, 18, 8);
  ctx.fill();
  ctx.stroke();

  // ねこみみミトンの耳（カフス横）
  if (pal.pattern === 'neko') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-22, 32);
    ctx.lineTo(-27, 21);
    ctx.lineTo(-13, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 32);
    ctx.lineTo(27, 21);
    ctx.lineTo(13, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3. 手のひら本体
  ctx.fillStyle = palmGrad;
  ctx.strokeStyle = pal.stroke;
  ctx.lineWidth = 2.8;
  roundRectPath(ctx, -32, -16, 64, 50, 22);
  ctx.fill();
  ctx.stroke();

  ctx.restore(); // shadow解除

  // 4. 手のひらスキン装飾
  if (!isOut) {
    if (pal.pattern === 'sakura') {
      ctx.fillStyle = 'rgba(255, 107, 157, 0.45)';
      for (let i = 0; i < 5; i++) {
        drawSakuraPetal(ctx, 2, 12, 7.5, (i * Math.PI * 2) / 5);
      }
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(2, 12, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.pattern === 'star') {
      ctx.fillStyle = '#FFB703';
      drawStar(ctx, 2, 11, 5, 10, 4.8);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      drawStar(ctx, -14, 19, 4, 4.5, 2);
      ctx.fill();
    } else if (pal.pattern === 'neko') {
      // ピンク肉球！
      ctx.fillStyle = '#FFA6C1';
      ctx.beginPath();
      ctx.ellipse(2, 16, 10, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      [-9, -3, 4, 11].forEach((px, idx) => {
        ctx.beginPath();
        ctx.arc(px, 6 - (idx === 1 || idx === 2 ? 2.5 : 0), 3.4, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (pal.pattern === 'ribbon') {
      // ゆめかわリボン
      ctx.fillStyle = '#FF6B9D';
      ctx.beginPath();
      ctx.moveTo(0, 35);
      ctx.lineTo(-14, 27);
      ctx.lineTo(-14, 43);
      ctx.closePath();
      ctx.moveTo(0, 35);
      ctx.lineTo(14, 27);
      ctx.lineTo(14, 43);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath();
      ctx.arc(0, 35, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.pattern === 'hanabi') {
      // 和風花火
      ctx.strokeStyle = '#FFD166';
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(2 + Math.cos(a) * 3, 12 + Math.sin(a) * 3);
        ctx.lineTo(2 + Math.cos(a) * 12, 12 + Math.sin(a) * 12);
        ctx.stroke();
      }
      ctx.fillStyle = '#FF4D79';
      ctx.beginPath();
      ctx.arc(2, 12, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (pal.pattern === 'galaxy') {
      // ぎんがの星々
      ctx.fillStyle = '#FFFFFF';
      [[-10, 6, 2.2], [12, 8, 2.6], [0, 18, 1.8], [16, 20, 1.5], [-14, 20, 1.6]].forEach(([sx, sy, sr]) => {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#4CC9F0';
      drawStar(ctx, 2, 11, 4, 8, 3);
      ctx.fill();
    } else if (pal.pattern === 'golden') {
      // 黄金のキラッと光沢
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      drawStar(ctx, 8, 10, 4, 10, 3.2, time * 1.2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      drawStar(ctx, -12, 18, 4, 5.5, 2, -time * 1.5);
      ctx.fill();
    } else {
      // やわらかい手のひらハイライト
      ctx.fillStyle = 'rgba(255,255,255,0.34)';
      ctx.beginPath();
      ctx.ellipse(2, 14, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 5. 握り込まれている指（丸く可愛いこぶ）
  for (let i = 0; i < 4; i++) {
    if (extended[i]) continue;
    const f = fingerSpecs[i];
    const fFill = pal.fingerColors ? pal.fingerColors[i + 1] : palmGrad;
    ctx.fillStyle = fFill;
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, f.x - f.w * 0.52, -16, f.w * 1.04, 20, 7.5);
    ctx.fill();
    ctx.stroke();
  }

  // 6. 親指（手前に優しく重なる）
  ctx.save();
  const thumbFill = pal.fingerColors ? pal.fingerColors[0] : palmGrad;
  ctx.fillStyle = thumbFill;
  ctx.strokeStyle = pal.stroke;
  ctx.lineWidth = 2.5;
  ctx.translate(-27, 4);
  ctx.rotate(fingers === 0 ? 0.55 : 0.35);
  roundRectPath(ctx, -8, -14, 17, 26, 8.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore(); // 反転・スケール解除

  // 7. くっきり大きな数字バッジ（1〜4 / OUT）
  if (showBadge) {
    const badgeY = (isEnemy ? -54 : 56) * scale;
    const badgeW = isOut ? 58 * scale : 38 * scale;
    const badgeH = 30 * scale;

    ctx.save();
    ctx.translate(0, badgeY);
    ctx.shadowColor = 'rgba(43,45,66,0.16)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    ctx.fillStyle = isOut
      ? '#94A3B8'
      : selected
      ? '#FFB703'
      : isEnemy
      ? '#FF6B9D'
      : '#2EC4B6';
    roundRectPath(ctx, -badgeW / 2, -badgeH / 2, badgeW, badgeH, badgeH / 2);
    ctx.fill();
    ctx.lineWidth = 2.5 * scale;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round((isOut ? 14 : 19) * scale)}px "Hiragino Maru Gothic ProN", "Rounded Mplus 1c", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isOut ? 'OUT' : String(fingers), 0, 1 * scale);
    ctx.restore();
  }

  ctx.restore();
}

/**
 * メインバトル Canvas レンダラー
 */
export class BattleRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 390;
    this.height = 560;
    this.dpr = 1;
    this.time = 0;

    // 演出ステート
    this.particles = [];
    this.ambientParticles = [];
    this.floatingTexts = [];
    this.shockwaves = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.hitStopTimer = 0;

    // 攻撃アニメーション
    this.attackAnim = null;
    // ロールオーバー数値変換アニメーション
    this.rolloverAnim = null;
    // 分割アニメーション
    this.splitAnim = null;

    // 当たり判定キャッシュ
    this.handRects = {
      enemy: [null, null],
      player: [null, null],
    };

    this._initAmbient();
  }

  _initAmbient() {
    this.ambientParticles = [];
    for (let i = 0; i < 18; i++) {
      this.ambientParticles.push({
        x: Math.random(),
        y: Math.random(),
        size: 3 + Math.random() * 5,
        speed: 0.015 + Math.random() * 0.03,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(280, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
  }

  /**
   * 4つの手の基準座標と超大型ヒットエリアを算出
   */
  getLayout() {
    const w = this.width;
    const h = this.height;
    const handScale = Math.max(0.78, Math.min(1.18, Math.min(w / 370, h / 470)));

    const leftX = w * 0.27;
    const rightX = w * 0.73;

    // 敵アバターは上部中央に配置し、敵の手はその少し下
    const enemyY = h * 0.27;
    const centerY = h * 0.51;
    const playerY = h * 0.75;

    // Androidタップしやすい超大型ヒットエリア（幅38%以上・高さ115px以上）
    const hitW = Math.max(120, w * 0.4);
    const hitH = Math.max(115, h * 0.25);

    return {
      handScale,
      enemyHands: [
        { x: leftX, y: enemyY, hit: { x: leftX - hitW / 2, y: enemyY - hitH / 2, w: hitW, h: hitH } },
        { x: rightX, y: enemyY, hit: { x: rightX - hitW / 2, y: enemyY - hitH / 2, w: hitW, h: hitH } },
      ],
      playerHands: [
        { x: leftX, y: playerY, hit: { x: leftX - hitW / 2, y: playerY - hitH / 2, w: hitW, h: hitH } },
        { x: rightX, y: playerY, hit: { x: rightX - hitW / 2, y: playerY - hitH / 2, w: hitW, h: hitH } },
      ],
      centerY,
    };
  }

  /**
   * タップ座標(Canvas CSS座標)からどの手がタップされたか判定
   */
  hitTest(localX, localY) {
    const layout = this.getLayout();
    for (let i = 0; i < 2; i++) {
      const r = layout.playerHands[i].hit;
      if (localX >= r.x && localX <= r.x + r.w && localY >= r.y && localY <= r.y + r.h) {
        return { side: 'player', index: i };
      }
    }
    for (let i = 0; i < 2; i++) {
      const r = layout.enemyHands[i].hit;
      if (localX >= r.x && localX <= r.x + r.w && localY >= r.y && localY <= r.y + r.h) {
        return { side: 'enemy', index: i };
      }
    }
    return null;
  }

  triggerShake(intensity = 7, duration = 0.26) {
    this.shakeIntensity = intensity;
    this.shakeTimer = duration;
  }

  triggerHitStop(duration = 0.08) {
    this.hitStopTimer = duration;
  }

  addFloatingText(text, x, y, color = '#FFB703', size = 24, duration = 1.15) {
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -36,
      color,
      size,
      life: 0,
      duration,
    });
  }

  addShockwave(x, y, color = '#FFB703', maxRadius = 90) {
    this.shockwaves.push({
      x,
      y,
      color,
      maxRadius,
      life: 0,
      duration: 0.55,
    });
  }

  /**
   * 選択中エフェクト（全6種）に応じたパーティクル爆発
   */
  spawnEffectBurst(effectId, x, y, isBig = false) {
    const count = isBig ? 42 : 18;
    const paletteMap = {
      star_pop: ['#FFB703', '#FF6B9D', '#2EC4B6', '#FFFFFF'],
      heart_shower: ['#FF4D79', '#FF8FAB', '#FFD6E5', '#FFFFFF'],
      sakura_fubuki: ['#FF8FAB', '#FFC2D1', '#FFE5EC', '#FFFFFF'],
      rainbow_beam: ['#FF595E', '#FFCA3A', '#8AC926', '#1982C4', '#8338EC'],
      big_hanabi: ['#FFB703', '#FB5607', '#FF006E', '#8338EC', '#3A86FF'],
      crown_finish: ['#FFD166', '#FFF3B0', '#FF6B9D', '#4CC9F0'],
    };
    const colors = paletteMap[effectId] || paletteMap.star_pop;

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = (isBig ? 110 : 75) + Math.random() * (isBig ? 190 : 110);
      let shape = 'star';
      if (effectId === 'heart_shower') shape = 'heart';
      else if (effectId === 'sakura_fubuki') shape = 'petal';
      else if (effectId === 'rainbow_beam') shape = i % 2 === 0 ? 'spark' : 'circle';
      else if (effectId === 'big_hanabi') shape = i % 3 === 0 ? 'star' : 'spark';
      else if (effectId === 'crown_finish') shape = i % 4 === 0 ? 'crown' : 'star';

      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isBig ? 30 : 10),
        size: (isBig ? 7 : 5) + Math.random() * (isBig ? 8 : 5),
        color: colors[i % colors.length],
        shape,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        life: 0,
        duration: (isBig ? 0.85 : 0.52) + Math.random() * 0.35,
        gravity: shape === 'petal' ? 65 : 220,
      });
    }

    // ぴったり5消滅時の白いぽわっと煙も追加
    if (isBig) {
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * 2 * i) / 10;
        const spd = 45 + Math.random() * 55;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          size: 14 + Math.random() * 12,
          color: 'rgba(255,255,255,0.85)',
          shape: 'smoke',
          rot: 0,
          vrot: 0,
          life: 0,
          duration: 0.55 + Math.random() * 0.25,
          gravity: -15,
        });
      }
    }
  }

  /**
   * こうげき飛び出しアニメーション開始
   */
  startAttackAnim({ attackerSide, fromIndex, toIndex, onImpact, onComplete }) {
    this.attackAnim = {
      attackerSide,
      fromIndex,
      toIndex,
      progress: 0,
      duration: 0.48,
      impacted: false,
      onImpact,
      onComplete,
    };
  }

  /**
   * ロールオーバー（6以上→5引き算）くるりん演出開始
   */
  startRolloverAnim({ x, y, a, b, sum, result }) {
    this.rolloverAnim = {
      x,
      y,
      a,
      b,
      sum,
      result,
      life: 0,
      duration: 1.05,
    };
  }

  /**
   * 分割・ふっかつ光の移動アニメーション開始
   */
  startSplitAnim({ side, isRevive, onComplete }) {
    this.splitAnim = {
      side,
      isRevive,
      progress: 0,
      duration: 0.45,
      onComplete,
    };
  }

  clearAnimations() {
    this.attackAnim = null;
    this.rolloverAnim = null;
    this.splitAnim = null;
    this.particles = [];
    this.floatingTexts = [];
    this.shockwaves = [];
    this.shakeTimer = 0;
    this.hitStopTimer = 0;
  }

  update(dt) {
    const safeDt = Math.min(dt, 0.05);
    this.time += safeDt;

    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - safeDt);
      return;
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - safeDt);
    }

    // 攻撃アニメーション進行
    if (this.attackAnim) {
      this.attackAnim.progress += safeDt / this.attackAnim.duration;
      if (!this.attackAnim.impacted && this.attackAnim.progress >= 0.5) {
        this.attackAnim.impacted = true;
        if (this.attackAnim.onImpact) this.attackAnim.onImpact();
      }
      if (this.attackAnim.progress >= 1) {
        const done = this.attackAnim.onComplete;
        this.attackAnim = null;
        if (done) done();
      }
    }

    // 分割アニメーション進行
    if (this.splitAnim) {
      this.splitAnim.progress += safeDt / this.splitAnim.duration;
      if (this.splitAnim.progress >= 1) {
        const done = this.splitAnim.onComplete;
        this.splitAnim = null;
        if (done) done();
      }
    }

    // ロールオーバー演出進行
    if (this.rolloverAnim) {
      this.rolloverAnim.life += safeDt;
      if (this.rolloverAnim.life >= this.rolloverAnim.duration) {
        this.rolloverAnim = null;
      }
    }

    // パーティクル更新
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += safeDt;
      if (p.life >= p.duration) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vx *= 0.97;
      p.rot += p.vrot * safeDt;
    }

    // フローティングテキスト更新
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.floatingTexts[i];
      f.life += safeDt;
      if (f.life >= f.duration) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      f.y += f.vy * safeDt;
      f.vy *= 0.94;
    }

    // 光の輪更新
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.life += safeDt;
      if (s.life >= s.duration) {
        this.shockwaves.splice(i, 1);
      }
    }

    // 環境パーティクル更新
    for (const a of this.ambientParticles) {
      a.y += a.speed * safeDt;
      if (a.y > 1.05) {
        a.y = -0.05;
        a.x = Math.random();
      }
    }
  }

  /**
   * 6種類の道場ばんめんテーマ背景を描画
   */
  _drawBackground(ctx, themeId) {
    const w = this.width;
    const h = this.height;
    const isDark = themeId === 'star_planetarium';

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (themeId === 'sakura_garden') {
      grad.addColorStop(0, '#FFEBF2');
      grad.addColorStop(0.5, '#FFF5F8');
      grad.addColorStop(1, '#FFE1EC');
    } else if (themeId === 'sweets_cafe') {
      grad.addColorStop(0, '#FFF6EB');
      grad.addColorStop(0.5, '#FFFDF9');
      grad.addColorStop(1, '#E8FAF8');
    } else if (themeId === 'star_planetarium') {
      grad.addColorStop(0, '#141733');
      grad.addColorStop(0.5, '#212652');
      grad.addColorStop(1, '#191D3D');
    } else if (themeId === 'ocean_palace') {
      grad.addColorStop(0, '#D8F8FF');
      grad.addColorStop(0.5, '#EDFDFF');
      grad.addColorStop(1, '#C5F4EC');
    } else if (themeId === 'golden_hall') {
      grad.addColorStop(0, '#FFF4C4');
      grad.addColorStop(0.5, '#FFFBF0');
      grad.addColorStop(1, '#FFE599');
    } else {
      // wood_dojo
      grad.addColorStop(0, '#FFF8EE');
      grad.addColorStop(0.5, '#FBF1E1');
      grad.addColorStop(1, '#F5E4CC');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // テーマ別ディテール装飾
    ctx.save();
    if (themeId === 'wood_dojo') {
      // あたたかい道場の畳縁と木目ライン
      ctx.strokeStyle = 'rgba(196, 148, 102, 0.14)';
      ctx.lineWidth = 1;
      for (let y = 24; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(212, 163, 115, 0.35)';
      ctx.lineWidth = 3;
      roundRectPath(ctx, 14, 14, w - 28, h - 28, 22);
      ctx.stroke();
    } else if (themeId === 'sweets_cafe') {
      // パステルチェック模様
      ctx.fillStyle = 'rgba(255, 182, 193, 0.12)';
      const step = 36;
      for (let y = 0; y < h; y += step) {
        for (let x = ((y / step) % 2) * step; x < w; x += step * 2) {
          ctx.fillRect(x, y, step, step);
        }
      }
    } else if (themeId === 'star_planetarium') {
      // 星空のきらめき
      for (let i = 0; i < 36; i++) {
        const sx = ((i * 97) % 100) * 0.01 * w;
        const sy = ((i * 53) % 100) * 0.01 * h;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(this.time * 2 + i));
        ctx.fillStyle = `rgba(255, 232, 140, ${tw})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0 ? 2.4 : 1.4), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (themeId === 'ocean_palace') {
      // 水面のゆらぎ曲線
      ctx.strokeStyle = 'rgba(0, 180, 216, 0.14)';
      ctx.lineWidth = 3;
      for (let r = 0; r < 4; r++) {
        ctx.beginPath();
        const baseY = h * (0.2 + r * 0.22);
        for (let x = 0; x <= w; x += 20) {
          const yy = baseY + Math.sin(x * 0.03 + this.time * 1.6 + r) * 8;
          if (x === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.stroke();
      }
    } else if (themeId === 'golden_hall') {
      // 金屏風の放射ライン
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.12)';
      ctx.lineWidth = 2;
      for (let x = w * 0.25; x < w; x += w * 0.25) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 4;
      roundRectPath(ctx, 14, 14, w - 28, h - 28, 22);
      ctx.stroke();
    }

    // 環境パーティクル（花びら・泡・金箔・星）
    for (const a of this.ambientParticles) {
      const px = a.x * w + Math.sin(this.time * 1.4 + a.phase) * 14;
      const py = a.y * h;
      if (themeId === 'sakura_garden') {
        ctx.fillStyle = 'rgba(255, 143, 171, 0.45)';
        drawSakuraPetal(ctx, px, py, a.size * 1.3, this.time + a.phase);
      } else if (themeId === 'ocean_palace') {
        ctx.strokeStyle = 'rgba(0, 180, 216, 0.32)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px, h - py, a.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (themeId === 'golden_hall') {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
        drawStar(ctx, px, py, 4, a.size, a.size * 0.4, this.time + a.phase);
        ctx.fill();
      } else if (themeId === 'star_planetarium') {
        ctx.fillStyle = 'rgba(160, 196, 255, 0.35)';
        drawStar(ctx, px, py, 4, a.size * 0.9, a.size * 0.35, this.time);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255, 183, 3, 0.16)';
        ctx.beginPath();
        ctx.arc(px, py, a.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 中央の対戦ライン（VS 5 エンブレム）
    const cy = h * 0.51;
    ctx.strokeStyle = isDark ? 'rgba(255, 209, 102, 0.28)' : 'rgba(212, 163, 115, 0.35)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(26, cy);
    ctx.lineTo(w - 26, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // 中央バッジ「5」
    ctx.fillStyle = isDark ? '#2D325A' : '#FFFFFF';
    ctx.strokeStyle = isDark ? '#FFD166' : '#FFB703';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(w / 2, cy, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDark ? '#FFD166' : '#FF6B9D';
    ctx.font = '900 18px "Hiragino Maru Gothic ProN", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5', w / 2, cy + 1);

    ctx.restore();
  }

  /**
   * 計算ガイド吹き出し（ガイドON＆自分の手選択中）
   */
  _drawCalcPreview(ctx, x, y, attackerVal, targetVal, scale) {
    const calc = calcAttack(attackerVal, targetVal);
    let text = '';
    let bg = '#FFFFFF';
    let border = '#2EC4B6';
    let textColor = '#2B2D42';

    if (calc.isOut) {
      text = `${attackerVal} + ${targetVal} = 5 ★アウト!`;
      bg = '#FFF3B0';
      border = '#FF6B9D';
      textColor = '#D90429';
    } else if (calc.isRollover) {
      text = `${attackerVal} + ${targetVal} = ${calc.sum} → ${calc.result}`;
      bg = '#E8FAF8';
      border = '#2EC4B6';
      textColor = '#0F766E';
    } else {
      text = `${attackerVal} + ${targetVal} = ${calc.result}`;
      bg = '#FFFFFF';
      border = '#94A3B8';
      textColor = '#2B2D42';
    }

    ctx.save();
    const pop = 1 + Math.sin(this.time * 7) * 0.035;
    ctx.translate(x, y);
    ctx.scale(pop, pop);

    ctx.font = `900 ${Math.round(14 * scale)}px "Hiragino Maru Gothic ProN", sans-serif`;
    const tw = ctx.measureText(text).width;
    const bw = Math.max(96 * scale, tw + 22 * scale);
    const bh = 30 * scale;

    ctx.shadowColor = 'rgba(43,45,66,0.16)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 14 * scale);
    ctx.fill();
    ctx.stroke();

    // 吹き出し三角
    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    ctx.moveTo(-6, -bh / 2 + 1);
    ctx.lineTo(0, -bh / 2 - 7);
    ctx.lineTo(6, -bh / 2 + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  /**
   * 6以上→5引き算のくるりんアニメーション描画
   */
  _drawRolloverAnim(ctx) {
    if (!this.rolloverAnim) return;
    const r = this.rolloverAnim;
    const t = r.life / r.duration;
    // 0..0.42: "3 + 4 = 7", 0.42..0.58: くるんと反転, 0.58..1.0: "7 - 5 = 2!"
    let scaleX = 1;
    let isSecond = false;
    if (t >= 0.4 && t < 0.58) {
      const local = (t - 0.4) / 0.18;
      scaleX = Math.abs(Math.cos(local * Math.PI));
      isSecond = local >= 0.5;
    } else if (t >= 0.58) {
      isSecond = true;
    }
    const alpha = t > 0.85 ? (1 - t) / 0.15 : 1;
    const lift = -t * 16;

    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(r.x, r.y + lift);
    ctx.scale(Math.max(0.06, scaleX), 1);

    const text = isSecond ? `${r.sum} - 5 = ${r.result} !` : `${r.a} + ${r.b} = ${r.sum}`;
    ctx.font = '900 18px "Hiragino Maru Gothic ProN", sans-serif';
    const tw = ctx.measureText(text).width;
    const bw = tw + 28;
    const bh = 38;

    ctx.fillStyle = isSecond ? '#2EC4B6' : '#FFB703';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1);
    ctx.restore();
  }

  /**
   * 毎フレーム描画
   */
  render(state) {
    this.resize();
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 画面シェイク
    if (this.shakeTimer > 0) {
      const mag = this.shakeIntensity * (this.shakeTimer / 0.26);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    const themeId = state.themeId || 'wood_dojo';
    this._drawBackground(ctx, themeId);

    const layout = this.getLayout();
    const s = layout.handScale;

    // 攻撃アニメーション中の手の位置・スクワッシュ計算
    const getHandOffset = (side, index) => {
      if (!this.attackAnim) return { dx: 0, dy: 0, sx: 1, sy: 1 };
      const anim = this.attackAnim;
      if (anim.attackerSide !== side || anim.fromIndex !== index) {
        // 被弾側がインパクト直後にぷるっと縮む
        if (anim.attackerSide !== side && anim.toIndex === index && anim.progress >= 0.48 && anim.progress < 0.78) {
          const hitP = (anim.progress - 0.48) / 0.3;
          const wobble = Math.sin(hitP * Math.PI) * 0.16;
          return { dx: 0, dy: 0, sx: 1 + wobble, sy: 1 - wobble };
        }
        return { dx: 0, dy: 0, sx: 1, sy: 1 };
      }

      const src = side === 'player' ? layout.playerHands[anim.fromIndex] : layout.enemyHands[anim.fromIndex];
      const dst = side === 'player' ? layout.enemyHands[anim.toIndex] : layout.playerHands[anim.toIndex];
      const vx = dst.x - src.x;
      const vy = dst.y - src.y;
      const p = anim.progress;

      if (p < 0.22) {
        // ぐっと引く（Anticipation）
        const k = p / 0.22;
        const ease = Math.sin(k * Math.PI * 0.5);
        return { dx: -vx * 0.08 * ease, dy: -vy * 0.09 * ease, sx: 1 + 0.1 * ease, sy: 1 - 0.12 * ease };
      } else if (p < 0.52) {
        // ビュンと飛び出す（Lunge + Stretch）
        const k = (p - 0.22) / 0.3;
        const ease = 1 - Math.pow(1 - k, 3);
        const reach = -0.08 + 0.86 * ease;
        return { dx: vx * reach, dy: vy * reach, sx: 0.88 + 0.12 * k, sy: 1.18 - 0.18 * k };
      } else {
        // 元の位置へ弾みながら帰還
        const k = (p - 0.52) / 0.48;
        const ease = 1 - Math.pow(k, 2);
        return { dx: vx * 0.78 * ease, dy: vy * 0.78 * ease, sx: 1, sy: 1 };
      }
    };

    // 分割アニメーションの光の粒（両手の間を行き来）
    if (this.splitAnim) {
      const hands = this.splitAnim.side === 'player' ? layout.playerHands : layout.enemyHands;
      const p = this.splitAnim.progress;
      const gx = hands[0].x + (hands[1].x - hands[0].x) * (0.5 + Math.sin(p * Math.PI * 2) * 0.45);
      const gy = hands[0].y;
      ctx.save();
      ctx.fillStyle = this.splitAnim.isRevive ? '#FFB703' : '#8E7DBE';
      drawStar(ctx, gx, gy, 5, 16 * s, 7 * s, p * 8);
      ctx.fill();
      ctx.restore();
    }

    // 敵の2つの手を描画
    const isPlayerPickingTarget =
      state.turn === 'player' && state.selectedHand !== null && !state.inputLocked;

    for (let i = 0; i < 2; i++) {
      const pos = layout.enemyHands[i];
      const off = getHandOffset('enemy', i);
      const fingers = state.enemyHands[i];
      drawHandIllustration(ctx, {
        x: pos.x + off.dx,
        y: pos.y + off.dy,
        scale: s,
        fingers,
        isRightHand: i === 1,
        isEnemy: true,
        skinId: 'normal',
        highlightTarget: isPlayerPickingTarget && fingers > 0,
        time: this.time,
        squashX: off.sx,
        squashY: off.sy,
      });

      // ガイドONかつ自分の手選択中なら計算プレビュー表示
      if (isPlayerPickingTarget && state.guideEnabled && fingers > 0) {
        const attackerFingers = state.playerHands[state.selectedHand];
        this._drawCalcPreview(ctx, pos.x, pos.y + 66 * s, attackerFingers, fingers, s);
      }
    }

    // 自分の2つの手を描画
    for (let i = 0; i < 2; i++) {
      const pos = layout.playerHands[i];
      const off = getHandOffset('player', i);
      const fingers = state.playerHands[i];
      drawHandIllustration(ctx, {
        x: pos.x + off.dx,
        y: pos.y + off.dy,
        scale: s,
        fingers,
        isRightHand: i === 1,
        isEnemy: false,
        skinId: state.handSkinId || 'normal',
        selected: state.selectedHand === i,
        time: this.time,
        squashX: off.sx,
        squashY: off.sy,
      });
    }

    // 光の輪（ショックウェーブ）
    for (const sw of this.shockwaves) {
      const p = sw.life / sw.duration;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = Math.max(1, 6 * (1 - p));
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, 18 + sw.maxRadius * p, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // パーティクル描画
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.duration);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === 'star') {
        drawStar(ctx, 0, 0, 5, p.size, p.size * 0.45);
        ctx.fill();
      } else if (p.shape === 'heart') {
        drawHeart(ctx, 0, 0, p.size * 1.4);
        ctx.fill();
      } else if (p.shape === 'petal') {
        drawSakuraPetal(ctx, 0, 0, p.size * 1.1, 0);
      } else if (p.shape === 'crown') {
        drawCrown(ctx, 0, 0, p.size * 1.6, p.size * 1.1);
        ctx.fill();
      } else if (p.shape === 'smoke') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (0.7 + (p.life / p.duration) * 0.8), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'spark') {
        drawStar(ctx, 0, 0, 4, p.size * 1.2, p.size * 0.3);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // ロールオーバー変換アニメーション
    this._drawRolloverAnim(ctx);

    // フローティングテキスト
    for (const f of this.floatingTexts) {
      const p = f.life / f.duration;
      const alpha = p > 0.72 ? (1 - p) / 0.28 : 1;
      const popScale = p < 0.16 ? 0.6 + (p / 0.16) * 0.55 : p < 0.26 ? 1.15 - ((p - 0.16) / 0.1) * 0.15 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(f.x, f.y);
      ctx.scale(popScale, popScale);
      ctx.font = `900 ${Math.round(f.size * s)}px "Hiragino Maru Gothic ProN", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }

    ctx.restore();
  }
}
