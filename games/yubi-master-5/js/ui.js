/**
 * ゆびマスター！5（ファイブ）道場
 * オーバーレイUI・ショップ・図鑑・あそびかた図解・アイコン描画
 */

import {
  RIVALS,
  ROUND_MULTIPLIERS,
  SHOP_ITEMS,
  TROPHIES,
  calculateReward,
} from './data.js';
import { getMatchRule } from './rules.js';
import { drawHandIllustration, drawRivalAvatar } from './renderer.js';

export const SVG_ICONS = {
  back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
  soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.8a9 9 0 0 1 0 12.4"/></svg>`,
  soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  menu: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`,
};

export const HOWTO_PAGES = [
  {
    heading: 'きほんの ルール',
    text: 'おたがい 両手の 指を 1本ずつ たてて スタート！\n自分の 手を えらんで 相手の 手に タッチすると、その本数を たすよ。\n相手の 両手を どちらも 0（アウト）に したら 勝ち！',
  },
  {
    heading: '5本ぴったり ＆ くりさがり',
    text: 'たして ちょうど「5」に なると その手は アウト！\n6いじょうに なったら 5を ひいた 数に なるよ。\n（たとえば 3 ＋ 4 ＝ 7 → 7 − 5 ＝ 2 になるよ！）',
  },
  {
    heading: 'わける ＆ ふっかつ！',
    text: '「わける」ルールが オンのときは、両手の 合計を かえずに 分けなおせるよ！\nかた手が アウトでも、もうかた手が 2〜4本なら 分けて ふっかつ できるよ！',
  },
];

/**
 * タイトル画面のヒーローCanvas（キラキラの手2つと5メダル）を描画
 */
export function drawTitleHero(canvas, skinId, time) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // やわらかい光の輪
  const grad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 120);
  grad.addColorStop(0, 'rgba(255, 209, 102, 0.35)');
  grad.addColorStop(1, 'rgba(255, 209, 102, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 120, 0, Math.PI * 2);
  ctx.fill();

  drawHandIllustration(ctx, {
    x: w * 0.27,
    y: h * 0.54,
    scale: 0.92,
    fingers: 2,
    isRightHand: false,
    isEnemy: false,
    skinId,
    time,
    showBadge: false,
  });

  drawHandIllustration(ctx, {
    x: w * 0.73,
    y: h * 0.54,
    scale: 0.92,
    fingers: 3,
    isRightHand: true,
    isEnemy: false,
    skinId,
    time: time + 0.9,
    showBadge: false,
  });

  // 中央に 2 + 3 = 5 ピカッとバッジ
  const pulse = 1 + Math.sin(time * 4) * 0.06;
  ctx.save();
  ctx.translate(w / 2, h * 0.46);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#FFB703';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FF6B9D';
  ctx.font = '900 22px "Hiragino Maru Gothic ProN", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('5!', 0, 1);
  ctx.restore();
}

/**
 * あそびかた図解Canvas（全3ページ）
 */
export function drawHowToDiagram(canvas, pageIndex, skinId) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = '#FFF8EE';
  ctx.fillRect(0, 0, w, h);

  if (pageIndex === 0) {
    // 1本 + 1本 → 2本
    drawHandIllustration(ctx, {
      x: 74,
      y: 108,
      scale: 0.78,
      fingers: 1,
      isRightHand: false,
      isEnemy: false,
      skinId,
      selected: true,
      showBadge: true,
    });
    drawHandIllustration(ctx, {
      x: 244,
      y: 102,
      scale: 0.78,
      fingers: 2,
      isRightHand: true,
      isEnemy: true,
      skinId: 'normal',
      showBadge: true,
    });
    ctx.fillStyle = '#FF6B9D';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('タッチ！', w / 2, 74);
    ctx.fillStyle = '#2EC4B6';
    ctx.font = '900 20px sans-serif';
    ctx.fillText('1 ＋ 1 ＝ 2', w / 2, 112);
    ctx.fillStyle = '#646982';
    ctx.font = '800 13px sans-serif';
    ctx.fillText('相手の両手を OUT で 勝ち！', w / 2, 192);
  } else if (pageIndex === 1) {
    // 上段：2 + 3 = 5 OUT! / 下段：3 + 4 = 7 -> 2
    ctx.fillStyle = '#FFF3B0';
    ctx.strokeStyle = '#FF6B9D';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(16, 16, w - 32, 76, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#D90429';
    ctx.font = '900 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('2 ＋ 3 ＝ 5  ★アウト！', w / 2, 46);
    ctx.fillStyle = '#2B2D42';
    ctx.font = '800 13px sans-serif';
    ctx.fillText('ちょうど 5 で その手は きえるよ！', w / 2, 74);

    ctx.fillStyle = '#E8FAF8';
    ctx.strokeStyle = '#2EC4B6';
    ctx.beginPath();
    ctx.roundRect(16, 110, w - 32, 82, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F766E';
    ctx.font = '900 18px sans-serif';
    ctx.fillText('3 ＋ 4 ＝ 7  →  2！', w / 2, 142);
    ctx.fillStyle = '#2B2D42';
    ctx.font = '800 13px sans-serif';
    ctx.fillText('6いじょうは 5を ひくよ（7 − 5 ＝ 2）', w / 2, 172);
  } else {
    // 0 と 4 → 2 と 2 でふっかつ！
    drawHandIllustration(ctx, {
      x: 56,
      y: 96,
      scale: 0.62,
      fingers: 0,
      isRightHand: false,
      isEnemy: false,
      skinId,
      showBadge: true,
    });
    drawHandIllustration(ctx, {
      x: 118,
      y: 96,
      scale: 0.62,
      fingers: 4,
      isRightHand: true,
      isEnemy: false,
      skinId,
      showBadge: true,
    });

    ctx.fillStyle = '#8E7DBE';
    ctx.font = '900 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('→', 160, 100);

    drawHandIllustration(ctx, {
      x: 204,
      y: 96,
      scale: 0.62,
      fingers: 2,
      isRightHand: false,
      isEnemy: false,
      skinId,
      selected: true,
      showBadge: true,
    });
    drawHandIllustration(ctx, {
      x: 266,
      y: 96,
      scale: 0.62,
      fingers: 2,
      isRightHand: true,
      isEnemy: false,
      skinId,
      selected: true,
      showBadge: true,
    });

    ctx.fillStyle = '#D98A00';
    ctx.font = '900 15px sans-serif';
    ctx.fillText('0 と 4 → 2 と 2 で ふっかつ！', w / 2, 186);
  }
}

/**
 * ショップのアイテムプレビューミニCanvasを描画
 */
function drawShopPreview(canvas, cat, item) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (cat === 'hands') {
    ctx.fillStyle = '#FFF8EE';
    ctx.fillRect(0, 0, w, h);
    drawHandIllustration(ctx, {
      x: w / 2,
      y: h * 0.56,
      scale: 0.64,
      fingers: 3,
      isRightHand: true,
      isEnemy: false,
      skinId: item.id,
      showBadge: false,
    });
  } else if (cat === 'themes') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, item.colors[0]);
    g.addColorStop(0.55, item.colors[1]);
    g.addColorStop(1, item.colors[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, h / 2);
    ctx.lineTo(w - 8, h / 2);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF6B9D';
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('5', w / 2, h / 2 + 1);
  } else if (cat === 'effects') {
    ctx.fillStyle = '#2B2D42';
    ctx.fillRect(0, 0, w, h);
    item.colors.forEach((col, i) => {
      const a = (i * Math.PI * 2) / item.colors.length;
      const px = w / 2 + Math.cos(a) * 20;
      const py = h / 2 + Math.sin(a) * 16;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px, py, 10 - i, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', w / 2, h / 2);
  } else {
    // BGM
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, item.colors[0]);
    g.addColorStop(1, item.colors[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♪', w / 2, h / 2 + 2);
  }
}

/**
 * 道場めぐり一覧の描画
 */
export function renderDojoList(container, save, onSelectStage) {
  container.innerHTML = '';
  for (const rival of RIVALS) {
    const isCleared = save.clearedDojoLevels.includes(rival.level);
    const isUnlocked = rival.level <= save.unlockedDojoLevel;
    const isCurrent = rival.level === save.unlockedDojoLevel && !isCleared;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `dojo-card ${isCleared ? 'cleared' : isCurrent ? 'current' : isUnlocked ? '' : 'locked'}`;
    btn.disabled = !isUnlocked;

    const avCanvas = document.createElement('canvas');
    avCanvas.className = 'dojo-avatar';
    avCanvas.width = 116;
    avCanvas.height = 116;
    drawRivalAvatar(avCanvas.getContext('2d'), rival.id, 58, 58, 50, isCleared ? 'happy' : 'normal', 0);

    const rule = getMatchRule(rival.rounds);
    const info = document.createElement('div');
    info.className = 'dojo-info';
    info.innerHTML = `
      <div class="dojo-top-row">
        <span class="lv-pill">Lv.${rival.level}</span>
        <span class="dojo-name">${rival.name}</span>
      </div>
      <div class="dojo-sub">${rival.title}・${rival.styleHint}</div>
      <div class="dojo-meta-row">
        <span class="meta-tag">${rule.label}</span>
        ${!isCleared ? `<span class="meta-tag bonus">はつクリア +${rival.firstClearBonus}</span>` : `<span class="meta-tag">クリアずみ</span>`}
      </div>
    `;

    const right = document.createElement('div');
    right.className = 'dojo-badge-right';
    if (isCleared) {
      right.innerHTML = `<span class="crown-badge">★クリア</span>`;
    } else if (isUnlocked) {
      right.innerHTML = `<span class="go-badge">勝負!</span>`;
    } else {
      right.innerHTML = `<span class="lock-badge">まだ</span>`;
    }

    btn.appendChild(avCanvas);
    btn.appendChild(info);
    btn.appendChild(right);

    if (isUnlocked) {
      btn.addEventListener('click', () => onSelectStage(rival));
    }
    container.appendChild(btn);
  }
}

/**
 * フリー勝負セットアップ画面の更新
 */
export function renderFreeSetup(dom, save, onChangeLevel, onChangeRounds) {
  const lv = save.freeConfig.level;
  const rounds = save.freeConfig.rounds;
  const rival = RIVALS.find((r) => r.level === lv) || RIVALS[0];

  dom.lvPill.textContent = `Lv.${rival.level}`;
  dom.stars.textContent = '★'.repeat(rival.level);
  dom.rivalName.textContent = rival.name;
  dom.rivalHint.textContent = `${rival.title}（${rival.styleHint}）`;

  const ctx = dom.rivalCanvas.getContext('2d');
  ctx.clearRect(0, 0, dom.rivalCanvas.width, dom.rivalCanvas.height);
  drawRivalAvatar(ctx, rival.id, 38, 38, 33, 'normal', 0);

  // レベルクイックボタン
  dom.lvDots.innerHTML = '';
  for (let i = 1; i <= 10; i++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `lv-dot-btn ${i === lv ? 'active' : ''}`;
    b.textContent = String(i);
    b.addEventListener('click', () => onChangeLevel(i));
    dom.lvDots.appendChild(b);
  }

  // 試合数チップ
  dom.roundChips.innerHTML = '';
  for (let r = 1; r <= 5; r++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `round-chip ${r === rounds ? 'active' : ''}`;
    b.innerHTML = `<span>${r}かい</span><span class="chip-mult">×${ROUND_MULTIPLIERS[r].toFixed(1)}</span>`;
    b.addEventListener('click', () => onChangeRounds(r));
    dom.roundChips.appendChild(b);
  }

  const rule = getMatchRule(rounds);
  dom.roundNote.textContent = rule.shortRule;

  // トグル表示
  dom.splitState.textContent = save.settings.splitEnabled ? 'オン' : 'オフ';
  dom.splitState.classList.toggle('off', !save.settings.splitEnabled);
  dom.guideState.textContent = save.settings.guideEnabled ? 'オン' : 'オフ';
  dom.guideState.classList.toggle('off', !save.settings.guideEnabled);

  // ごほうびコインリアルタイム更新
  const preview = calculateReward({
    level: lv,
    totalRounds: rounds,
    splitEnabled: save.settings.splitEnabled,
    guideEnabled: save.settings.guideEnabled,
    won: true,
    enemyWins: 1, // 通常勝ち予想
  });
  dom.rewardCoins.textContent = String(preview.battleCoins);
  dom.rewardMult.textContent = `ばいりつ ×${preview.previewMult}`;
  dom.rewardCard.classList.remove('pop');
  void dom.rewardCard.offsetWidth;
  dom.rewardCard.classList.add('pop');
}

/**
 * ショップグリッド描画
 */
export function renderShopGrid(container, cat, save, callbacks) {
  container.innerHTML = '';
  const items = SHOP_ITEMS[cat] || [];
  const ownedList = save.owned[cat] || [];
  const eqKey = cat === 'hands' ? 'hand' : cat === 'themes' ? 'theme' : cat === 'effects' ? 'effect' : 'bgm';
  const equippedId = save.equipped[eqKey];

  for (const item of items) {
    const owned = ownedList.includes(item.id);
    const equipped = equippedId === item.id;

    const card = document.createElement('div');
    card.className = `shop-item-card ${equipped ? 'equipped' : ''}`;

    const cvs = document.createElement('canvas');
    cvs.className = 'shop-preview-canvas';
    cvs.width = 96;
    cvs.height = 82;
    drawShopPreview(cvs, cat, item);

    const nameEl = document.createElement('div');
    nameEl.className = 'shop-item-name';
    nameEl.textContent = item.name;

    const descEl = document.createElement('div');
    descEl.className = 'shop-item-desc';
    descEl.textContent = item.desc;

    card.appendChild(cvs);
    card.appendChild(nameEl);
    card.appendChild(descEl);

    if (cat === 'bgms') {
      const previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'shop-preview-bgm-btn';
      previewBtn.textContent = '♪ ためし聞き';
      previewBtn.addEventListener('click', () => callbacks.onPreviewBgm(item.id));
      card.appendChild(previewBtn);
    }

    const actBtn = document.createElement('button');
    actBtn.type = 'button';
    if (equipped) {
      actBtn.className = 'shop-action-btn equipped';
      actBtn.textContent = 'そうび中';
      actBtn.disabled = true;
    } else if (owned) {
      actBtn.className = 'shop-action-btn equip';
      actBtn.textContent = 'そうびする';
      actBtn.addEventListener('click', () => callbacks.onEquip(cat, item));
    } else {
      const canBuy = save.coins >= item.price;
      actBtn.className = 'shop-action-btn buy';
      actBtn.disabled = !canBuy;
      actBtn.innerHTML = `<span class="coin-dot" aria-hidden="true"></span><span>${item.price} で 買う</span>`;
      actBtn.addEventListener('click', () => callbacks.onBuy(cat, item));
    }

    card.appendChild(actBtn);
    container.appendChild(card);
  }
}

/**
 * トロフィー図鑑の描画
 */
export function renderTrophyList(container, save, onEquipTitle) {
  container.innerHTML = '';
  for (const t of TROPHIES) {
    const unlocked = save.trophies.includes(t.id);
    const isEquipped = save.equipped.title === t.badgeTitle;
    const [cur, max] = t.progress(save.stats);
    const pct = Math.round((cur / max) * 100);

    const card = document.createElement('div');
    card.className = `trophy-card ${unlocked ? 'unlocked' : ''}`;

    const medal = document.createElement('div');
    medal.className = 'trophy-medal';
    if (unlocked) medal.style.background = t.color;
    medal.textContent = unlocked ? '★' : '?';

    const info = document.createElement('div');
    info.className = 'trophy-info';
    info.innerHTML = `
      <div class="trophy-name">${t.name}</div>
      <div class="trophy-desc">${t.desc}（+${t.bonus}まい）</div>
      <div class="trophy-bar-wrap"><div class="trophy-bar-fill" style="width:${pct}%"></div></div>
    `;

    const eqBtn = document.createElement('button');
    eqBtn.type = 'button';
    if (!unlocked) {
      eqBtn.className = 'trophy-equip-btn locked';
      eqBtn.textContent = `${cur}/${max}`;
      eqBtn.disabled = true;
    } else if (isEquipped) {
      eqBtn.className = 'trophy-equip-btn active';
      eqBtn.textContent = 'そうび中';
      eqBtn.disabled = true;
    } else {
      eqBtn.className = 'trophy-equip-btn can';
      eqBtn.textContent = 'つける';
      eqBtn.addEventListener('click', () => onEquipTitle(t.badgeTitle));
    }

    card.appendChild(medal);
    card.appendChild(info);
    card.appendChild(eqBtn);
    container.appendChild(card);
  }
}

/**
 * わける候補オーバーレイを描画
 */
export function renderSplitOptions(container, splits, onPick) {
  container.innerHTML = '';
  for (const sp of splits) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `split-option-card ${sp.isRevive ? 'revive' : ''}`;
    btn.innerHTML = `
      <div class="split-option-hands">
        <span class="split-hand-pill">左 ${sp.left}本</span>
        <span>と</span>
        <span class="split-hand-pill">右 ${sp.right}本</span>
      </div>
      ${sp.isRevive ? `<span class="revive-tag">★ ふっかつ！</span>` : `<span>これにする</span>`}
    `;
    btn.addEventListener('click', () => onPick(sp));
    container.appendChild(btn);
  }
}

/**
 * コインが右上カウンターへ飛ぶ演出
 */
export function launchFlyingCoins(fxLayer, targetEl, count = 8) {
  if (!fxLayer || !targetEl) return;
  const layerRect = fxLayer.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();
  const tx = targetRect.left - layerRect.left + targetRect.width * 0.3;
  const ty = targetRect.top - layerRect.top + targetRect.height * 0.5;
  const sx = layerRect.width * 0.5;
  const sy = layerRect.height * 0.52;

  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    dot.className = 'flying-coin';
    const ox = (Math.random() - 0.5) * 90;
    const oy = (Math.random() - 0.5) * 40;
    dot.style.left = `${sx + ox}px`;
    dot.style.top = `${sy + oy}px`;
    fxLayer.appendChild(dot);

    window.setTimeout(() => {
      dot.style.transform = `translate(${tx - (sx + ox)}px, ${ty - (sy + oy)}px) scale(0.65)`;
      dot.style.opacity = '0.15';
    }, 30 + i * 55);

    window.setTimeout(() => {
      dot.remove();
    }, 760 + i * 55);
  }
}
