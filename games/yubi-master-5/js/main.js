/**
 * ゆびマスター！5（ファイブ）道場
 * メインエントリーポイント・ステートマシン・バトル進行制御
 */

import {
  MAX_TURNS_PER_ROUND,
  applyMove,
  calcAttack,
  checkRoundWinner,
  evaluateMatchStatus,
  getMatchRule,
  getRoundFirstTurn,
  getStateKey,
  getValidSplits,
} from './rules.js';
import { RIVALS, SHOP_ITEMS, calculateReward } from './data.js';
import { evaluateNewTrophies, loadSave, saveData } from './storage.js';
import { chooseAIMove } from './ai.js';
import { SoundEngine } from './audio.js';
import { BattleRenderer, drawRivalAvatar } from './renderer.js';
import {
  HOWTO_PAGES,
  SVG_ICONS,
  drawHowToDiagram,
  drawTitleHero,
  launchFlyingCoins,
  renderDojoList,
  renderFreeSetup,
  renderShopGrid,
  renderSplitOptions,
  renderTrophyList,
} from './ui.js';

const $ = (id) => document.getElementById(id);

class YubiMasterGame {
  constructor() {
    this.save = loadSave();
    this.sound = new SoundEngine();
    this.sound.setMuted(this.save.settings.muted);
    this.sound.setBgmTrack(this.save.equipped.bgm);

    this.screen = 'TITLE';
    this.prevScreen = 'TITLE';
    this.shopCat = 'hands';
    this.howtoPage = 0;

    this.battleCanvas = $('battle-canvas');
    this.renderer = new BattleRenderer(this.battleCanvas);

    // タイマー管理（画面遷移時にすべて安全キャンセル）
    this.pendingTimers = new Set();
    this.toastTimer = null;
    this.audioUnlocked = false;
    this.titleTime = 0;
    this.lastFrameTime = performance.now();

    // バトルステート
    this.match = null;

    this._initIcons();
    this._bindEvents();
    this.showScreen('TITLE');
    this._startLoop();
  }

  _schedule(fn, ms) {
    const id = window.setTimeout(() => {
      this.pendingTimers.delete(id);
      fn();
    }, ms);
    this.pendingTimers.add(id);
    return id;
  }

  _clearTimers() {
    for (const id of this.pendingTimers) {
      clearTimeout(id);
    }
    this.pendingTimers.clear();
  }

  _unlockAudioOnce() {
    if (!this.audioUnlocked) {
      this.audioUnlocked = true;
      this.sound.unlock();
      this.sound.startBgm();
    } else {
      this.sound.ensureContext();
    }
  }

  _initIcons() {
    document.querySelectorAll('.back-btn').forEach((btn) => {
      if (btn.id === 'btn-battle-menu') {
        btn.innerHTML = SVG_ICONS.menu;
      } else {
        btn.innerHTML = SVG_ICONS.back;
      }
    });
    $('btn-title-settings').innerHTML = SVG_ICONS.gear;
    this._refreshMuteIcons();
  }

  _refreshMuteIcons() {
    const icon = this.save.settings.muted ? SVG_ICONS.soundOff : SVG_ICONS.soundOn;
    $('btn-title-mute').innerHTML = icon;
    $('btn-battle-mute').innerHTML = icon;
    $('modal-mute-state').textContent = this.save.settings.muted ? 'オフ' : 'オン';
    $('modal-mute-state').classList.toggle('off', this.save.settings.muted);
  }

  _showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      el.classList.add('hidden');
    }, 2000);
  }

  _bindEvents() {
    // 初回タップで必ず AudioContext.resume()
    const unlockHandler = () => this._unlockAudioOnce();
    window.addEventListener('pointerdown', unlockHandler, { passive: true });
    window.addEventListener('keydown', unlockHandler, { passive: true });

    // 共通「もどる」ボタン
    document.querySelectorAll('[data-back]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.sound.playTap();
        const dest = btn.getAttribute('data-back') || 'TITLE';
        this.showScreen(dest);
      });
    });

    // タイトル画面ボタン
    $('btn-title-mute').addEventListener('click', () => this._toggleMute());
    $('btn-battle-mute').addEventListener('click', () => this._toggleMute());
    $('btn-title-settings').addEventListener('click', () => {
      this.sound.playTap();
      this._openSettingsModal();
    });
    $('btn-battle-menu').addEventListener('click', () => {
      this.sound.playTap();
      this._openSettingsModal();
    });

    $('btn-title-split-toggle').addEventListener('click', () => this._toggleSplitSetting());
    $('btn-title-guide-toggle').addEventListener('click', () => this._toggleGuideSetting());
    $('btn-dojo-split').addEventListener('click', () => this._toggleSplitSetting());
    $('btn-dojo-guide').addEventListener('click', () => this._toggleGuideSetting());
    $('btn-free-split').addEventListener('click', () => this._toggleSplitSetting());
    $('btn-free-guide').addEventListener('click', () => this._toggleGuideSetting());

    $('btn-go-dojo').addEventListener('click', () => {
      this.sound.playTap();
      this.showScreen('DOJO_MAP');
    });
    $('btn-go-free').addEventListener('click', () => {
      this.sound.playTap();
      this.showScreen('FREE_SETUP');
    });
    $('btn-go-shop').addEventListener('click', () => {
      this.sound.playTap();
      this.showScreen('SHOP');
    });
    $('btn-go-trophy').addEventListener('click', () => {
      this.sound.playTap();
      this.showScreen('TROPHY');
    });
    $('btn-go-howto').addEventListener('click', () => {
      this.sound.playTap();
      this.howtoPage = 0;
      this.showScreen('HOW_TO_PLAY');
    });

    // フリー勝負セットアップ
    $('btn-free-lv-prev').addEventListener('click', () => {
      this.sound.playTap();
      this.save.freeConfig.level = this.save.freeConfig.level <= 1 ? 10 : this.save.freeConfig.level - 1;
      saveData(this.save);
      this._refreshFreeSetup();
    });
    $('btn-free-lv-next').addEventListener('click', () => {
      this.sound.playTap();
      this.save.freeConfig.level = this.save.freeConfig.level >= 10 ? 1 : this.save.freeConfig.level + 1;
      saveData(this.save);
      this._refreshFreeSetup();
    });
    $('btn-free-start').addEventListener('click', () => {
      this.sound.playSelect();
      const rival = RIVALS.find((r) => r.level === this.save.freeConfig.level) || RIVALS[0];
      this.startMatch({
        mode: 'free',
        rival,
        totalRounds: this.save.freeConfig.rounds,
      });
    });

    // ショップタブ
    document.querySelectorAll('.shop-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        this.sound.playTap();
        this.shopCat = tab.getAttribute('data-cat');
        document.querySelectorAll('.shop-tab').forEach((t) => t.classList.toggle('active', t === tab));
        this._refreshShop();
      });
    });

    // あそびかたスライド
    $('btn-howto-prev').addEventListener('click', () => {
      this.sound.playTap();
      if (this.howtoPage > 0) {
        this.howtoPage--;
        this._refreshHowTo();
      }
    });
    $('btn-howto-next').addEventListener('click', () => {
      this.sound.playTap();
      if (this.howtoPage < HOWTO_PAGES.length - 1) {
        this.howtoPage++;
        this._refreshHowTo();
      } else {
        this.showScreen('TITLE');
      }
    });

    // せっていモーダル
    $('btn-modal-split').addEventListener('click', () => {
      if (this.screen === 'BATTLE') {
        this._showToast('勝負中は かえられないよ');
        return;
      }
      this._toggleSplitSetting();
    });
    $('btn-modal-guide').addEventListener('click', () => this._toggleGuideSetting());
    $('btn-modal-mute').addEventListener('click', () => this._toggleMute());
    $('btn-modal-close').addEventListener('click', () => {
      this.sound.playTap();
      $('modal-settings').classList.add('hidden');
    });
    $('btn-modal-quit-battle').addEventListener('click', () => {
      this.sound.playCancel();
      $('modal-settings').classList.add('hidden');
      this._clearTimers();
      this.renderer.clearAnimations();
      const dest = this.match?.mode === 'dojo' ? 'DOJO_MAP' : 'TITLE';
      this.match = null;
      this.showScreen(dest);
    });

    // バトル Canvas タップ
    this.battleCanvas.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      this._onBattlePointer(ev);
    });

    // わけるボタン & キャンセル
    $('btn-open-split').addEventListener('click', () => this._openSplitOverlay());
    $('btn-split-cancel').addEventListener('click', () => {
      this.sound.playCancel();
      $('split-overlay').classList.add('hidden');
    });

    // ラウンドバナー（タップで早送り可）
    $('round-banner').addEventListener('click', () => {
      if (this.match && this.match.bannerCallback) {
        const cb = this.match.bannerCallback;
        this.match.bannerCallback = null;
        this._clearTimers();
        $('round-banner').classList.add('hidden');
        cb();
      }
    });

    // リザルト画面ボタン
    $('btn-res-next').addEventListener('click', () => {
      this.sound.playSelect();
      if (!this.match) return;
      const nextLv = Math.min(10, this.match.rival.level + 1);
      const nextRival = RIVALS.find((r) => r.level === nextLv) || RIVALS[0];
      this.startMatch({
        mode: 'dojo',
        rival: nextRival,
        totalRounds: nextRival.rounds,
      });
    });
    $('btn-res-retry').addEventListener('click', () => {
      this.sound.playSelect();
      if (!this.match) return;
      this.startMatch({
        mode: this.match.mode,
        rival: this.match.rival,
        totalRounds: this.match.totalRounds,
      });
    });
    $('btn-res-shop').addEventListener('click', () => {
      this.sound.playTap();
      this.showScreen('SHOP');
    });
    $('btn-res-home').addEventListener('click', () => {
      this.sound.playTap();
      this.showScreen(this.match?.mode === 'dojo' ? 'DOJO_MAP' : 'TITLE');
    });

    // PCキーボードショートカット（1/2: 自分の左/右手, Q/E: 相手の左/右手, S: わける, Escape: キャンセル）
    window.addEventListener('keydown', (ev) => this._onKeyDown(ev));
  }

  _toggleMute() {
    this._unlockAudioOnce();
    this.save.settings.muted = !this.save.settings.muted;
    this.sound.setMuted(this.save.settings.muted);
    saveData(this.save);
    this._refreshMuteIcons();
    if (!this.save.settings.muted) {
      this.sound.playTap();
    }
  }

  _toggleSplitSetting() {
    this.sound.playTap();
    this.save.settings.splitEnabled = !this.save.settings.splitEnabled;
    saveData(this.save);
    this._refreshAllToggles();
    if (this.screen === 'FREE_SETUP') this._refreshFreeSetup();
  }

  _toggleGuideSetting() {
    this.sound.playTap();
    this.save.settings.guideEnabled = !this.save.settings.guideEnabled;
    saveData(this.save);
    this._refreshAllToggles();
    if (this.screen === 'FREE_SETUP') this._refreshFreeSetup();
    if (this.match) {
      this.match.guideEnabled = this.save.settings.guideEnabled;
    }
  }

  _refreshAllToggles() {
    const spOn = this.save.settings.splitEnabled;
    const gdOn = this.save.settings.guideEnabled;
    [
      ['title-split-state', spOn],
      ['dojo-split-state', spOn],
      ['free-split-state', spOn],
      ['modal-split-state', spOn],
      ['title-guide-state', gdOn],
      ['dojo-guide-state', gdOn],
      ['free-guide-state', gdOn],
      ['modal-guide-state', gdOn],
    ].forEach(([id, val]) => {
      const el = $(id);
      if (!el) return;
      el.textContent = val ? 'オン' : 'オフ';
      el.classList.toggle('off', !val);
    });
  }

  _openSettingsModal() {
    this._refreshAllToggles();
    this._refreshMuteIcons();
    const inBattle = this.screen === 'BATTLE';
    $('btn-modal-quit-battle').classList.toggle('hidden', !inBattle);
    $('btn-modal-split').disabled = inBattle;
    $('modal-battle-note').textContent = inBattle
      ? '※わけるルールは 勝負の まえに かえてね'
      : '';
    $('modal-settings').classList.remove('hidden');
  }

  showScreen(name) {
    this.prevScreen = this.screen;
    this.screen = name;
    this._clearTimers();
    $('split-overlay').classList.add('hidden');
    $('round-banner').classList.add('hidden');
    $('modal-settings').classList.add('hidden');

    const map = {
      TITLE: 'screen-title',
      DOJO_MAP: 'screen-dojo',
      FREE_SETUP: 'screen-free',
      BATTLE: 'screen-battle',
      MATCH_RESULT: 'screen-result',
      SHOP: 'screen-shop',
      TROPHY: 'screen-trophy',
      HOW_TO_PLAY: 'screen-howto',
    };
    Object.values(map).forEach((id) => $(id).classList.remove('screen-active'));
    const targetId = map[name] || 'screen-title';
    $(targetId).classList.add('screen-active');

    // 共通コイン＆トグル更新
    this._refreshCoins();
    this._refreshAllToggles();

    if (name === 'TITLE') {
      $('title-equipped-badge').textContent = this.save.equipped.title;
      $('title-trophy-count').textContent = `${this.save.trophies.length} / 16`;
      this.sound.setBgmTrack(this.save.equipped.bgm);
    } else if (name === 'DOJO_MAP') {
      renderDojoList($('dojo-list'), this.save, (rival) => {
        this.sound.playSelect();
        this.startMatch({
          mode: 'dojo',
          rival,
          totalRounds: rival.rounds,
        });
      });
    } else if (name === 'FREE_SETUP') {
      this._refreshFreeSetup();
    } else if (name === 'SHOP') {
      this._refreshShop();
    } else if (name === 'TROPHY') {
      this._refreshTrophies();
    } else if (name === 'HOW_TO_PLAY') {
      this._refreshHowTo();
    } else if (name === 'BATTLE') {
      this.renderer.resize();
    }
  }

  _refreshCoins() {
    const c = String(this.save.coins);
    $('title-coins').textContent = c;
    $('dojo-coins').textContent = c;
    $('free-coins').textContent = c;
    $('shop-coins').textContent = c;
  }

  _refreshFreeSetup() {
    renderFreeSetup(
      {
        lvPill: $('free-lv-pill'),
        stars: $('free-stars'),
        rivalName: $('free-rival-name'),
        rivalHint: $('free-rival-hint'),
        rivalCanvas: $('free-rival-canvas'),
        lvDots: $('free-lv-dots'),
        roundChips: $('free-round-chips'),
        roundNote: $('free-round-note'),
        splitState: $('free-split-state'),
        guideState: $('free-guide-state'),
        rewardCoins: $('free-reward-coins'),
        rewardMult: $('free-reward-mult'),
        rewardCard: $('free-reward-card'),
      },
      this.save,
      (lv) => {
        this.sound.playTap();
        this.save.freeConfig.level = lv;
        saveData(this.save);
        this._refreshFreeSetup();
      },
      (r) => {
        this.sound.playTap();
        this.save.freeConfig.rounds = r;
        saveData(this.save);
        this._refreshFreeSetup();
      }
    );
  }

  _refreshShop() {
    this._refreshCoins();
    renderShopGrid($('shop-grid'), this.shopCat, this.save, {
      onPreviewBgm: (bgmId) => {
        this._unlockAudioOnce();
        this.sound.setBgmTrack(bgmId);
        this.sound.startBgm();
        this._showToast('BGMを ためし聞き しているよ！');
      },
      onBuy: (cat, item) => {
        if (this.save.coins < item.price) return;
        this.save.coins -= item.price;
        if (!this.save.owned[cat].includes(item.id)) {
          this.save.owned[cat].push(item.id);
        }
        this.save.stats.purchasedCount += 1;
        this._equipItem(cat, item.id);
        const newTrophies = evaluateNewTrophies(this.save);
        saveData(this.save);
        this.sound.playBuy();
        this._showToast(
          newTrophies.length > 0
            ? `「${item.name}」ゲット！ ★トロフィーたっせい！`
            : `「${item.name}」を 買って そうびしたよ！`
        );
        this._refreshShop();
      },
      onEquip: (cat, item) => {
        this._equipItem(cat, item.id);
        saveData(this.save);
        this.sound.playSelect();
        this._showToast(`「${item.name}」に きせかえたよ！`);
        this._refreshShop();
      },
    });
  }

  _equipItem(cat, itemId) {
    if (cat === 'hands') this.save.equipped.hand = itemId;
    else if (cat === 'themes') this.save.equipped.theme = itemId;
    else if (cat === 'effects') this.save.equipped.effect = itemId;
    else if (cat === 'bgms') {
      this.save.equipped.bgm = itemId;
      this.sound.setBgmTrack(itemId);
    }
  }

  _refreshTrophies() {
    $('trophy-progress-pill').textContent = `${this.save.trophies.length} / 16`;
    $('trophy-current-title').textContent = this.save.equipped.title;
    renderTrophyList($('trophy-list'), this.save, (title) => {
      this.save.equipped.title = title;
      saveData(this.save);
      this.sound.playSelect();
      this._showToast(`しょうごうを「${title}」に したよ！`);
      this._refreshTrophies();
    });
  }

  _refreshHowTo() {
    const page = HOWTO_PAGES[this.howtoPage];
    $('howto-page-num').textContent = `${this.howtoPage + 1} / ${HOWTO_PAGES.length}`;
    $('howto-heading').textContent = page.heading;
    $('howto-text').innerHTML = page.text.replace(/\n/g, '<br>');
    $('btn-howto-prev').disabled = this.howtoPage === 0;
    $('btn-howto-next').textContent = this.howtoPage === HOWTO_PAGES.length - 1 ? 'わかった！' : 'つぎへ';

    const dots = $('howto-dots');
    dots.innerHTML = '';
    HOWTO_PAGES.forEach((_, i) => {
      const d = document.createElement('span');
      d.className = `howto-dot ${i === this.howtoPage ? 'active' : ''}`;
      dots.appendChild(d);
    });

    drawHowToDiagram($('howto-canvas'), this.howtoPage, this.save.equipped.hand);
  }

  /* ==================== バトル進行ロジック ==================== */

  startMatch({ mode, rival, totalRounds }) {
    this._unlockAudioOnce();
    this.sound.setBgmTrack(this.save.equipped.bgm);
    this.sound.startBgm();
    this.renderer.clearAnimations();

    this.match = {
      mode,
      rival,
      totalRounds,
      splitEnabled: this.save.settings.splitEnabled,
      guideEnabled: this.save.settings.guideEnabled,
      roundNumber: 1,
      isSuddenDeath: false,
      playerWins: 0,
      enemyWins: 0,
      playerHands: [1, 1],
      enemyHands: [1, 1],
      turn: 'player',
      selectedHand: null,
      inputLocked: true,
      rivalMood: 'normal',
      rivalSpeech: rival.lines.start,
      historyCounts: {},
      turnCount: 0,
      revivedThisRound: false,
      everOutThisRound: false,
      bannerCallback: null,
    };

    this.showScreen('BATTLE');
    this._updateBattleHud();
    this._beginRound();
  }

  _beginRound() {
    const m = this.match;
    if (!m) return;
    m.playerHands = [1, 1];
    m.enemyHands = [1, 1];
    m.selectedHand = null;
    m.inputLocked = true;
    m.turn = getRoundFirstTurn(m.roundNumber, m.isSuddenDeath);
    m.historyCounts = {};
    m.turnCount = 0;
    m.revivedThisRound = false;
    m.everOutThisRound = false;
    m.rivalMood = 'normal';
    m.rivalSpeech = m.rival.lines.start;

    const initKey = getStateKey(m.playerHands, m.enemyHands, m.turn);
    m.historyCounts[initKey] = 1;

    this._updateBattleHud();

    const title = m.isSuddenDeath
      ? 'ラスト 1本勝負！！'
      : m.totalRounds === 1
      ? '勝負 スタート！'
      : `${m.roundNumber}ほん目 スタート！`;
    const sub = m.turn === 'player' ? 'じぶんから スタート！' : `${m.rival.name}から スタート！`;

    if (m.isSuddenDeath) {
      this.sound.playSuddenDeath();
    }

    this._showRoundBanner(title, sub, 1150, () => {
      if (!this.match) return;
      if (this.match.turn === 'player') {
        this.match.inputLocked = false;
        this._updateBattleHud();
      } else {
        this._runEnemyTurn();
      }
    });
  }

  _showRoundBanner(title, sub, durationMs, onDone) {
    if (!this.match) return;
    $('round-banner-title').textContent = title;
    $('round-banner-sub').textContent = sub;
    $('round-banner').classList.remove('hidden');
    this.match.bannerCallback = onDone;

    this._schedule(() => {
      if (!this.match || !this.match.bannerCallback) return;
      const cb = this.match.bannerCallback;
      this.match.bannerCallback = null;
      $('round-banner').classList.add('hidden');
      cb();
    }, durationMs);
  }

  _updateBattleHud() {
    const m = this.match;
    if (!m) return;

    $('battle-lv-pill').textContent = `Lv.${m.rival.level}`;
    $('battle-rival-name').textContent = m.rival.name;
    $('battle-round-pill').textContent = m.isSuddenDeath
      ? 'ラスト1本!'
      : m.totalRounds === 1
      ? '1本勝負'
      : `${m.roundNumber}ほん目`;
    $('battle-speech').textContent = m.rivalSpeech;

    // 勝利数ピップ表示
    const rule = getMatchRule(m.totalRounds);
    const pPips = $('battle-player-pips');
    const ePips = $('battle-enemy-pips');
    pPips.innerHTML = '';
    ePips.innerHTML = '';
    for (let i = 0; i < rule.targetWins; i++) {
      const sp = document.createElement('span');
      sp.className = `pip ${i < m.playerWins ? 'win-p' : ''}`;
      pPips.appendChild(sp);

      const se = document.createElement('span');
      se.className = `pip ${i < m.enemyWins ? 'win-e' : ''}`;
      ePips.appendChild(se);
    }

    const turnPill = $('battle-turn-pill');
    if (m.turn === 'player') {
      turnPill.textContent = 'じぶんの 番';
      turnPill.classList.remove('enemy');
    } else {
      turnPill.textContent = 'あいての 番';
      turnPill.classList.add('enemy');
    }

    // 下部プロンプト＆わけるボタン制御
    const splitBtn = $('btn-open-split');
    if (!m.splitEnabled) {
      splitBtn.classList.add('hidden');
    } else {
      splitBtn.classList.remove('hidden');
      const splits = getValidSplits(m.playerHands);
      splitBtn.disabled = m.inputLocked || m.turn !== 'player' || splits.length === 0;
    }

    const prompt = $('battle-prompt');
    if (m.turn === 'enemy') {
      prompt.textContent = `${m.rival.name}が 考え中…`;
    } else if (m.inputLocked) {
      prompt.textContent = 'ナイス わざ！';
    } else if (m.selectedHand !== null) {
      prompt.textContent = '相手の 手を タッチ して こうげき！';
    } else {
      prompt.textContent = 'じぶんの 手を タッチ してね！';
    }
  }

  _onBattlePointer(ev) {
    const m = this.match;
    if (!m || this.screen !== 'BATTLE') return;
    if (m.inputLocked || m.turn !== 'player') return;
    if (!$('split-overlay').classList.contains('hidden')) return;

    const rect = this.battleCanvas.getBoundingClientRect();
    const x = ev.clientX - rect.left;
    const y = ev.clientY - rect.top;
    const hit = this.renderer.hitTest(x, y);

    if (!hit) {
      if (m.selectedHand !== null) {
        m.selectedHand = null;
        this.sound.playCancel();
        this._updateBattleHud();
      }
      return;
    }

    if (hit.side === 'player') {
      if (m.playerHands[hit.index] <= 0) return;
      if (m.selectedHand === hit.index) {
        m.selectedHand = null;
        this.sound.playCancel();
      } else {
        m.selectedHand = hit.index;
        this.sound.playSelect();
      }
      this._updateBattleHud();
      return;
    }

    if (hit.side === 'enemy') {
      if (m.enemyHands[hit.index] <= 0) return;
      if (m.selectedHand === null) {
        // 生きている自分の手が1つだけなら自動でその手から攻撃して親切にする
        const aliveIdx = [0, 1].filter((i) => m.playerHands[i] > 0);
        if (aliveIdx.length === 1) {
          this._executeMove({ type: 'attack', from: aliveIdx[0], to: hit.index });
        } else {
          this._showToast('さきに じぶんの 手を えらんでね！');
        }
        return;
      }
      const from = m.selectedHand;
      m.selectedHand = null;
      this._executeMove({ type: 'attack', from, to: hit.index });
    }
  }

  _onKeyDown(ev) {
    if (this.screen !== 'BATTLE' || !this.match) return;
    const m = this.match;
    if (ev.key === 'Escape') {
      if (!$('split-overlay').classList.contains('hidden')) {
        $('split-overlay').classList.add('hidden');
        this.sound.playCancel();
      } else if (m.selectedHand !== null && !m.inputLocked) {
        m.selectedHand = null;
        this.sound.playCancel();
        this._updateBattleHud();
      }
      return;
    }
    if (m.inputLocked || m.turn !== 'player') return;

    const k = ev.key.toLowerCase();
    if (k === '1' && m.playerHands[0] > 0) {
      m.selectedHand = m.selectedHand === 0 ? null : 0;
      this.sound.playSelect();
      this._updateBattleHud();
    } else if (k === '2' && m.playerHands[1] > 0) {
      m.selectedHand = m.selectedHand === 1 ? null : 1;
      this.sound.playSelect();
      this._updateBattleHud();
    } else if (k === 'q' && m.selectedHand !== null && m.enemyHands[0] > 0) {
      const from = m.selectedHand;
      m.selectedHand = null;
      this._executeMove({ type: 'attack', from, to: 0 });
    } else if (k === 'e' && m.selectedHand !== null && m.enemyHands[1] > 0) {
      const from = m.selectedHand;
      m.selectedHand = null;
      this._executeMove({ type: 'attack', from, to: 1 });
    } else if (k === 's' && m.splitEnabled) {
      this._openSplitOverlay();
    }
  }

  _openSplitOverlay() {
    const m = this.match;
    if (!m || m.inputLocked || m.turn !== 'player' || !m.splitEnabled) return;
    const splits = getValidSplits(m.playerHands);
    if (splits.length === 0) return;

    this.sound.playTap();
    m.selectedHand = null;
    this._updateBattleHud();
    renderSplitOptions($('split-options'), splits, (sp) => {
      $('split-overlay').classList.add('hidden');
      this._executeMove({ type: 'split', left: sp.left, right: sp.right, isRevive: sp.isRevive });
    });
    $('split-overlay').classList.remove('hidden');
  }

  _executeMove(move) {
    const m = this.match;
    if (!m) return;
    m.inputLocked = true;
    const actorSide = m.turn;
    const layout = this.renderer.getLayout();
    this._updateBattleHud();

    if (move.type === 'attack') {
      const attackerVal = actorSide === 'player' ? m.playerHands[move.from] : m.enemyHands[move.from];
      const targetVal = actorSide === 'player' ? m.enemyHands[move.to] : m.playerHands[move.to];
      const calc = calcAttack(attackerVal, targetVal);
      const targetPos = actorSide === 'player' ? layout.enemyHands[move.to] : layout.playerHands[move.to];

      if (actorSide === 'enemy') {
        m.rivalMood = 'attack';
      }

      this.renderer.startAttackAnim({
        attackerSide: actorSide,
        fromIndex: move.from,
        toIndex: move.to,
        onImpact: () => {
          if (!this.match) return;
          const next = applyMove(m.playerHands, m.enemyHands, actorSide, move);
          m.playerHands = next.playerHands;
          m.enemyHands = next.enemyHands;

          if (actorSide === 'enemy' && calc.isOut) {
            m.everOutThisRound = true;
          }

          if (calc.isOut) {
            // ぴったり5消滅の超気持ちいい演出！
            this.sound.playExact5();
            this.renderer.triggerHitStop(0.08);
            this.renderer.triggerShake(8, 0.28);
            this.renderer.spawnEffectBurst(this.save.equipped.effect, targetPos.x, targetPos.y, true);
            this.renderer.addShockwave(targetPos.x, targetPos.y, '#FFB703', 95);
            this.renderer.addFloatingText('ピタッと5！アウト！', targetPos.x, targetPos.y - 24, '#FF4D79', 23, 1.25);

            if (actorSide === 'player') {
              this.save.stats.exact5Count += 1;
              m.rivalMood = 'shock';
              m.rivalSpeech = m.rival.lines.shock;
            }
          } else if (calc.isRollover) {
            // 6以上 → 5引き算のくるりん演出！
            this.sound.playRollover();
            this.renderer.spawnEffectBurst(this.save.equipped.effect, targetPos.x, targetPos.y, false);
            this.renderer.startRolloverAnim({
              x: targetPos.x,
              y: targetPos.y + (actorSide === 'player' ? 40 : -45),
              a: attackerVal,
              b: targetVal,
              sum: calc.sum,
              result: calc.result,
            });
            if (actorSide === 'player') {
              this.save.stats.rolloverCount += 1;
            }
          } else {
            this.sound.playAttackHit();
            this.renderer.spawnEffectBurst(this.save.equipped.effect, targetPos.x, targetPos.y, false);
            this.renderer.addFloatingText(`+${attackerVal}`, targetPos.x, targetPos.y - 20, '#2EC4B6', 22, 0.85);
          }

          this._updateBattleHud();
        },
        onComplete: () => {
          this._afterMoveComplete(actorSide === 'player' ? 'enemy' : 'player');
        },
      });
    } else if (move.type === 'split') {
      this.sound.playSplit(move.isRevive);
      const handsPos = actorSide === 'player' ? layout.playerHands : layout.enemyHands;
      const midX = (handsPos[0].x + handsPos[1].x) / 2;
      const midY = handsPos[0].y;

      this.renderer.startSplitAnim({
        side: actorSide,
        isRevive: move.isRevive,
        onComplete: () => {
          if (!this.match) return;
          const next = applyMove(m.playerHands, m.enemyHands, actorSide, move);
          m.playerHands = next.playerHands;
          m.enemyHands = next.enemyHands;

          if (actorSide === 'player') {
            this.save.stats.splitCount += 1;
            if (move.isRevive) m.revivedThisRound = true;
          }

          if (move.isRevive) {
            this.renderer.addShockwave(handsPos[0].x, midY, '#FFB703', 82);
            this.renderer.addShockwave(handsPos[1].x, midY, '#FFB703', 82);
            this.renderer.spawnEffectBurst(this.save.equipped.effect, midX, midY, false);
            this.renderer.addFloatingText('★ ふっかつ！ ★', midX, midY - 38, '#FFB703', 24, 1.15);
          } else {
            this.renderer.addFloatingText('わける！', midX, midY - 34, '#8E7DBE', 22, 0.95);
          }

          this._afterMoveComplete(actorSide === 'player' ? 'enemy' : 'player');
        },
      });
    }
  }

  _afterMoveComplete(nextTurn) {
    const m = this.match;
    if (!m) return;

    // 勝敗チェック
    const roundWinner = checkRoundWinner(m.playerHands, m.enemyHands);
    if (roundWinner) {
      this._finishRound(roundWinner);
      return;
    }

    m.turn = nextTurn;
    m.turnCount += 1;

    // 千日手（同一盤面3回目）または上限手数チェック
    const key = getStateKey(m.playerHands, m.enemyHands, m.turn);
    m.historyCounts[key] = (m.historyCounts[key] || 0) + 1;
    if (m.historyCounts[key] >= 3 || m.turnCount >= MAX_TURNS_PER_ROUND) {
      this._showRoundBanner('おたがい いい勝負！', 'ひきわけ！ もう1回 やりなおし', 1550, () => {
        this._beginRound();
      });
      return;
    }

    this._updateBattleHud();

    if (m.turn === 'enemy') {
      this._runEnemyTurn();
    } else {
      m.inputLocked = false;
      this._updateBattleHud();
    }
  }

  _runEnemyTurn() {
    const m = this.match;
    if (!m) return;
    m.inputLocked = true;
    m.rivalMood = 'thinking';
    this._updateBattleHud();

    // 450ms〜700ms の自然な思考演出
    const thinkMs = 460 + Math.floor(Math.random() * 240);
    this._schedule(() => {
      if (!this.match) return;
      const move = chooseAIMove({
        playerHands: this.match.playerHands,
        enemyHands: this.match.enemyHands,
        level: this.match.rival.level,
        splitEnabled: this.match.splitEnabled,
        historyCounts: this.match.historyCounts,
        turn: 'enemy',
      });
      if (!move) {
        this._finishRound('player');
        return;
      }
      this._executeMove(move);
    }, thinkMs);
  }

  _finishRound(winner) {
    const m = this.match;
    if (!m) return;
    m.inputLocked = true;

    if (winner === 'player') {
      m.playerWins += 1;
      m.rivalMood = 'sad';
      if (m.revivedThisRound) this.save.stats.reviveWins += 1;
      if (!m.everOutThisRound) this.save.stats.noOutRoundWins += 1;
      this.sound.playRoundWin();
    } else {
      m.enemyWins += 1;
      m.rivalMood = 'happy';
      this.sound.playRoundLose();
    }

    this._updateBattleHud();

    const status = evaluateMatchStatus(m.totalRounds, m.playerWins, m.enemyWins);
    const title = winner === 'player' ? 'この 1本 勝ち！！' : 'この 1本 まけ…';
    const sub = status.finished
      ? '勝負 けっちゃく！'
      : status.isSuddenDeathNext
      ? '同点！ ラスト 1本勝負へ！'
      : `いま ${m.playerWins} － ${m.enemyWins}`;

    this._showRoundBanner(title, sub, 1450, () => {
      if (!this.match) return;
      if (status.finished) {
        this._finishMatch(status.winner === 'player');
      } else {
        this.match.roundNumber += 1;
        this.match.isSuddenDeath = status.isSuddenDeathNext;
        this._beginRound();
      }
    });
  }

  _finishMatch(playerWon) {
    const m = this.match;
    if (!m) return;

    this.save.stats.totalMatches += 1;
    let isFirstDojoClear = false;

    if (playerWon) {
      this.save.stats.totalWins += 1;
      this.save.stats.currentStreak += 1;
      if (this.save.stats.currentStreak > this.save.stats.bestStreak) {
        this.save.stats.bestStreak = this.save.stats.currentStreak;
      }
      if (!this.save.stats.clearedLevels.includes(m.rival.level)) {
        this.save.stats.clearedLevels.push(m.rival.level);
      }
      if (m.totalRounds >= 2 && m.enemyWins === 0) {
        this.save.stats.perfectMatchWins += 1;
      }
      if (m.totalRounds === 5) {
        this.save.stats.fiveRoundWins += 1;
      }
      if (!m.guideEnabled) {
        this.save.stats.noGuideWins += 1;
      }

      if (m.mode === 'dojo') {
        if (!this.save.clearedDojoLevels.includes(m.rival.level)) {
          this.save.clearedDojoLevels.push(m.rival.level);
          isFirstDojoClear = true;
        }
        if (m.rival.level >= this.save.unlockedDojoLevel && m.rival.level < 10) {
          this.save.unlockedDojoLevel = m.rival.level + 1;
        }
      }
      this.sound.playMatchWin();
    } else {
      this.save.stats.currentStreak = 0;
      this.sound.playMatchLose();
    }

    const reward = calculateReward({
      level: m.rival.level,
      totalRounds: m.totalRounds,
      splitEnabled: m.splitEnabled,
      guideEnabled: m.guideEnabled,
      won: playerWon,
      playerWins: m.playerWins,
      enemyWins: m.enemyWins,
      isFirstDojoClear,
    });

    const prevCoins = this.save.coins;
    this.save.coins += reward.totalCoins;
    const newTrophies = evaluateNewTrophies(this.save);
    saveData(this.save);

    this.showScreen('MATCH_RESULT');

    // リザルト表示セットアップ
    const banner = $('result-banner');
    banner.textContent = playerWon ? 'やったね！ 大しょうり！！' : 'おしい！ つぎ がんばろう！';
    banner.classList.toggle('lose', !playerWon);

    const rCtx = $('result-rival-canvas').getContext('2d');
    rCtx.clearRect(0, 0, 96, 96);
    drawRivalAvatar(rCtx, m.rival.id, 48, 48, 42, playerWon ? 'sad' : 'happy', 0);

    $('result-rival-line').textContent = playerWon ? m.rival.lines.lose : m.rival.lines.win;
    $('result-score-line').textContent = `じぶん ${m.playerWins} － ${m.enemyWins} ${m.rival.name}`;

    // 獲得コイン内訳チップ
    const lines = $('result-reward-lines');
    lines.innerHTML = '';
    const chips = [];
    if (playerWon) {
      chips.push(`きほん ${reward.baseCoins}`);
      if (reward.roundMult > 1) chips.push(`${m.totalRounds}かいせん ×${reward.roundMult}`);
      if (reward.splitMult > 1) chips.push(`わける ×${reward.splitMult}`);
      if (reward.noGuideMult > 1) chips.push(`ガイドなし ×${reward.noGuideMult}`);
      if (reward.perfectMult > 1) chips.push(`パーフェクト ×${reward.perfectMult}`);
      if (reward.firstClearBonus > 0) chips.push(`はつクリア +${reward.firstClearBonus}`);
    } else {
      chips.push(`がんばったコイン +${reward.totalCoins}`);
    }
    chips.forEach((txt) => {
      const span = document.createElement('span');
      span.className = 'reward-chip';
      span.textContent = txt;
      lines.appendChild(span);
    });

    // トロフィー通知
    const trophyBox = $('result-new-trophies');
    if (newTrophies.length > 0) {
      const names = newTrophies.map((t) => `「${t.name}」(+${t.bonus})`).join(' ');
      trophyBox.textContent = `★ 新しい トロフィー ゲット！ ${names}`;
      trophyBox.classList.remove('hidden');
      this._schedule(() => this.sound.playTrophy(), 520);
    } else {
      trophyBox.classList.add('hidden');
    }

    // 「つぎの相手へ」ボタン表示制御
    const showNext = playerWon && m.mode === 'dojo' && m.rival.level < 10;
    $('btn-res-next').classList.toggle('hidden', !showNext);

    // コイン数え上げ＆飛行アニメーション
    this._animateCoinCounter(prevCoins, this.save.coins, reward.totalCoins);
  }

  _animateCoinCounter(fromTotal, toTotal, earned) {
    const earnedEl = $('result-earned-coins');
    const totalEl = $('result-total-coins');
    earnedEl.textContent = '0';
    totalEl.textContent = String(fromTotal);

    const steps = 16;
    let cur = 0;
    const stepMs = 42;

    launchFlyingCoins($('fx-layer'), $('result-coin-pill'), Math.min(10, Math.max(4, Math.ceil(earned / 40))));

    const tick = () => {
      cur++;
      const p = cur / steps;
      earnedEl.textContent = String(Math.round(earned * p));
      totalEl.textContent = String(Math.round(fromTotal + (toTotal - fromTotal) * p));
      if (cur % 3 === 1) this.sound.playCoin();
      if (cur < steps) {
        this._schedule(tick, stepMs);
      }
    };
    this._schedule(tick, 180);
  }

  /* ==================== メイン描画ループ ==================== */

  _startLoop() {
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;
      this.titleTime += dt;

      if (this.screen === 'TITLE') {
        drawTitleHero($('title-hero-canvas'), this.save.equipped.hand, this.titleTime);
      } else if (this.screen === 'BATTLE' && this.match) {
        this.renderer.update(dt);
        this.renderer.render({
          playerHands: this.match.playerHands,
          enemyHands: this.match.enemyHands,
          turn: this.match.turn,
          selectedHand: this.match.selectedHand,
          inputLocked: this.match.inputLocked,
          guideEnabled: this.match.guideEnabled,
          handSkinId: this.save.equipped.hand,
          themeId: this.save.equipped.theme,
        });

        // HUDのライバルアバター表情アニメーション
        const avCvs = $('battle-rival-canvas');
        const avCtx = avCvs.getContext('2d');
        avCtx.clearRect(0, 0, avCvs.width, avCvs.height);
        drawRivalAvatar(avCtx, this.match.rival.id, 27, 27, 24, this.match.rivalMood, this.titleTime);
      }

      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__yubiMaster = new YubiMasterGame();
});
