import {
  CUSTOM_PARTS,
  FAIL_RESET_DELAY,
  GAME_STATES,
  HINT_FAIL_THRESHOLD,
  MAX_STEPS,
  PART_META,
  PART_ORDER,
  STEP_DURATION,
} from './constants.js';
import { STAGES } from './stages.js';
import { canPlacePartOnCell, cellKey, computeNextStep } from './simulation.js';
import { sound } from './audio.js';
import { loadSaveData, persistSaveData } from './storage.js';
import { ParticleSystem } from './particles.js';
import { BoardRenderer, drawRobot, drawSkyBackground } from './renderer.js';

// ==================== SVG ICONS ====================
const SVG_SOUND_ON = `
<svg viewBox="0 0 24 24" width="20" height="20">
  <path d="M4 9.5H8.5L14 5V19L8.5 14.5H4Z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M17.2 8.5C18.8 10.2 18.8 13.8 17.2 15.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M19.8 6C22.4 9.2 22.4 14.8 19.8 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
</svg>`;

const SVG_SOUND_OFF = `
<svg viewBox="0 0 24 24" width="20" height="20">
  <path d="M4 9.5H8.5L14 5V19L8.5 14.5H4Z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
  <line x1="17" y1="9" x2="21.5" y2="15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
  <line x1="21.5" y1="9" x2="17" y2="15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;

const SVG_PLAY = `
<svg viewBox="0 0 24 24" width="26" height="26">
  <path d="M7 4.5L20 12L7 19.5Z" fill="currentColor" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
</svg>`;

const SVG_STOP = `
<svg viewBox="0 0 24 24" width="24" height="24">
  <rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>
</svg>`;

function starSvg(filled, size = 18) {
  const fill = filled ? '#FFD54F' : '#ECEFF1';
  const stroke = filled ? '#F57C00' : '#B0BEC5';
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">
    <path d="M12 2.4L14.9 8.3L21.4 9.2L16.7 13.8L17.8 20.3L12 17.2L6.2 20.3L7.3 13.8L2.6 9.2L9.1 8.3Z"
      fill="${fill}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>
  </svg>`;
}

function partIconSvg(partType) {
  if (partType === 'jump') {
    return `<svg viewBox="0 0 36 32" width="32" height="28" aria-hidden="true">
      <path d="M10 27L26 23L10 19L26 15" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M18 2L28 12H22V16H14V12H8Z" fill="#FFF176" stroke="#4A148C" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>`;
  }
  const rotMap = { up: -90, right: 0, down: 90, left: 180 };
  const rot = rotMap[partType] ?? 0;
  return `<svg viewBox="0 0 32 32" width="30" height="28" aria-hidden="true">
    <g transform="rotate(${rot} 16 16)">
      <path d="M26 16L15 6V12H6V20H15V26Z" fill="#FFFFFF" stroke="rgba(0,0,0,0.22)" stroke-width="1.6" stroke-linejoin="round"/>
    </g>
  </svg>`;
}

function customPartIconSvg(partId, locked) {
  if (locked) {
    return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect x="5" y="10" width="14" height="10" rx="3" fill="#90A4AE"/>
      <path d="M8 10V7A4 4 0 0 1 16 7V10" fill="none" stroke="#607D8B" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="12" cy="15" r="1.7" fill="#ECEFF1"/>
    </svg>`;
  }
  switch (partId) {
    case 'drill':
      return `<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
        <path d="M14 3L22 22H6Z" fill="#FFB300" stroke="#BF360C" stroke-width="2" stroke-linejoin="round"/>
        <line x1="9" y1="16" x2="19" y2="14" stroke="#BF360C" stroke-width="2" stroke-linecap="round"/>
        <line x1="11" y1="11" x2="17" y2="9.5" stroke="#BF360C" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    case 'propeller':
      return `<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
        <line x1="14" y1="11" x2="14" y2="23" stroke="#455A64" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="8" cy="11" rx="6" ry="3.2" fill="#26C6DA" stroke="#00838F" stroke-width="1.5"/>
        <ellipse cx="20" cy="11" rx="6" ry="3.2" fill="#FFD54F" stroke="#F57C00" stroke-width="1.5"/>
        <circle cx="14" cy="11" r="3" fill="#EF5350"/>
      </svg>`;
    case 'caterpillar':
      return `<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
        <rect x="3" y="9" width="22" height="10" rx="5" fill="#37474F" stroke="#263238" stroke-width="1.8"/>
        <circle cx="8" cy="14" r="3" fill="#FFD54F"/>
        <circle cx="14" cy="14" r="3" fill="#FFD54F"/>
        <circle cx="20" cy="14" r="3" fill="#FFD54F"/>
      </svg>`;
    case 'rocket':
      return `<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
        <path d="M14 3C18 7 19 13 18 19H10C9 13 10 7 14 3Z" fill="#EF5350" stroke="#B71C1C" stroke-width="1.8" stroke-linejoin="round"/>
        <circle cx="14" cy="11" r="2.6" fill="#FFF59D"/>
        <path d="M11 19L14 25L17 19Z" fill="#FF9800"/>
      </svg>`;
    default:
      return `<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
        <line x1="14" y1="6" x2="14" y2="12" stroke="#1565C0" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="14" cy="5.5" r="3" fill="#FFD54F" stroke="#F57C00" stroke-width="1.5"/>
        <rect x="6" y="11" width="16" height="12" rx="4" fill="#2196F3" stroke="#0D47A1" stroke-width="1.8"/>
        <circle cx="11" cy="17" r="1.8" fill="#FFFFFF"/>
        <circle cx="17" cy="17" r="1.8" fill="#FFFFFF"/>
      </svg>`;
  }
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// ==================== GAME CONTROLLER ====================
class RoboRouteMakerApp {
  constructor() {
    // DOM references
    this.bgCanvas = document.getElementById('bg-canvas');
    this.bgCtx = this.bgCanvas.getContext('2d');
    this.confettiCanvas = document.getElementById('confetti-canvas');
    this.confettiCtx = this.confettiCanvas.getContext('2d');

    this.boardStage = document.getElementById('board-stage');
    this.boardCanvas = document.getElementById('board-canvas');
    this.boardRenderer = new BoardRenderer(this.boardCanvas);

    this.titleRoboCanvas = document.getElementById('title-robo-canvas');
    this.clearRoboCanvas = document.getElementById('clear-robo-canvas');
    this.customRoboCanvas = document.getElementById('custom-robo-canvas');

    this.hudStageText = document.getElementById('hud-stage-text');
    this.hudStars = document.getElementById('hud-stars');
    this.hudSoundIcon = document.getElementById('hud-sound-icon');
    this.titleSoundIcon = document.getElementById('title-sound-icon');
    this.btnHudMute = document.getElementById('btn-hud-mute');
    this.btnTitleMute = document.getElementById('btn-title-mute');

    this.speechBubble = document.getElementById('speech-bubble');
    this.speechText = document.getElementById('speech-text');
    this.paletteEl = document.getElementById('part-palette');

    this.btnReset = document.getElementById('btn-reset');
    this.btnGo = document.getElementById('btn-go');
    this.btnGoIcon = document.getElementById('btn-go-icon');
    this.btnGoLabel = document.getElementById('btn-go-label');

    this.screenTitle = document.getElementById('screen-title');
    this.screenStages = document.getElementById('screen-stages');
    this.screenClear = document.getElementById('screen-clear');
    this.screenCustom = document.getElementById('screen-custom');

    this.stageGridEl = document.getElementById('stage-grid');
    this.customGridEl = document.getElementById('custom-grid');
    this.customPreviewName = document.getElementById('custom-preview-name');

    this.clearRibbon = document.getElementById('clear-ribbon');
    this.clearChargePct = document.getElementById('clear-charge-pct');
    this.clearChargeFill = document.getElementById('clear-charge-fill');
    this.clearStarsEl = document.getElementById('clear-stars');
    this.clearUnlockBanner = document.getElementById('clear-unlock-banner');
    this.clearUnlockName = document.getElementById('clear-unlock-name');
    this.btnClearNextLabel = document.getElementById('btn-clear-next-label');
    this.btnClearCustom = document.getElementById('btn-clear-custom');

    // Persistent save
    this.save = loadSaveData();
    sound.setMuted(this.save.muted);

    // State machine
    this.state = GAME_STATES.TITLE;
    this.returnState = GAME_STATES.PLAYING;
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, (this.save.lastStageId || 1) - 1));

    // Current stage play data
    this.placedParts = new Map();
    this.placeAnims = new Map();
    this.selectedPart = null;
    this.failCount = 0;
    this.collectedStars = new Set();

    // Robot animated state
    this.robot = {
      x: 0,
      y: 0,
      dir: 'right',
      lift: 0,
      scaleX: 1,
      scaleY: 1,
      tilt: 0,
      expression: 'idle',
      isMoving: false,
      batteryRatio: 0.22,
    };

    // Run execution state
    this.runId = 0;
    this.runPhase = 'idle'; // 'idle' | 'step' | 'fail_wait' | 'goal_charge'
    this.activeStep = null;
    this.stepElapsed = 0;
    this.stepCount = 0;
    this.failTimer = 0;
    this.smokeTimer = 0;
    this.goalChargeTimer = 0;
    this.goalChargePulse = 0;

    // Clear overlay charge animation
    this.clearChargeProgress = 0;
    this.clearLastBeepBucket = -1;
    this.clearNewUnlockPart = null;

    // Customize bounce reaction
    this.customReactionTimer = 0;
    this.customParticles = new ParticleSystem();

    // Shake & particles
    this.shakeTimer = 0;
    this.shakeMagnitude = 0;
    this.boardParticles = new ParticleSystem();
    this.confettiParticles = new ParticleSystem();

    // Time tracking
    this.time = 0;
    this.lastFrameTs = 0;
    this.rafId = null;

    this.init();
  }

  get currentStage() {
    return STAGES[this.stageIndex];
  }

  init() {
    this.bindEvents();
    this.updateSoundButtons();
    this.loadStage(this.stageIndex, { speakIntro: false });
    this.setState(GAME_STATES.TITLE);
    this.handleResize();

    this.lastFrameTs = performance.now();
    this.rafId = window.requestAnimationFrame((ts) => this.loop(ts));
  }

  bindEvents() {
    // Resize
    window.addEventListener('resize', () => this.handleResize());
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => this.resizeBoardCanvas());
      ro.observe(this.boardStage);
    }

    // Board pointer input (2-tap placement)
    this.boardCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.unlockAudioOnce();
      this.handleBoardTap(e.clientX, e.clientY);
    });

    // Title buttons
    document.getElementById('btn-title-play').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playGo();
      sound.startBgm();
      // Start at first uncleared stage, or last played stage
      const firstUncleared = STAGES.findIndex((s) => !this.save.clearedStages[s.id]);
      const targetIdx = firstUncleared >= 0 ? firstUncleared : this.stageIndex;
      this.loadStage(targetIdx, { speakIntro: true });
      this.setState(GAME_STATES.PLAYING);
    });

    document.getElementById('btn-title-stages').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      this.returnState = GAME_STATES.TITLE;
      this.openStageSelect();
    });

    document.getElementById('btn-title-custom').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      this.returnState = GAME_STATES.TITLE;
      this.openCustomize();
    });

    this.btnTitleMute.addEventListener('click', () => this.handleMuteToggle());
    this.btnHudMute.addEventListener('click', () => this.handleMuteToggle());

    // HUD buttons
    document.getElementById('btn-hud-stages').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      this.stopRunIfNeeded();
      this.returnState = GAME_STATES.PLAYING;
      this.openStageSelect();
    });

    document.getElementById('btn-hud-custom').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      this.stopRunIfNeeded();
      this.returnState = GAME_STATES.PLAYING;
      this.openCustomize();
    });

    // Action buttons
    this.btnGo.addEventListener('click', () => {
      this.unlockAudioOnce();
      if (this.state === GAME_STATES.PLAYING) {
        this.startRun();
      } else if (this.state === GAME_STATES.RUNNING) {
        sound.playRemove();
        this.abortRunToPlaying('とめたよ！ かんがえてみよう！');
      }
    });

    this.btnReset.addEventListener('click', () => {
      this.unlockAudioOnce();
      if (this.state === GAME_STATES.RUNNING) {
        sound.playRemove();
        this.abortRunToPlaying('すたーとに もどったよ！');
      } else if (this.state === GAME_STATES.PLAYING) {
        sound.playRemove();
        this.clearPlacedParts();
      }
    });

    // Stage select close
    document.getElementById('btn-stages-close').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      this.setState(this.returnState);
    });

    // Customize close
    document.getElementById('btn-custom-close').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      this.setState(this.returnState);
    });

    // Clear overlay buttons
    document.getElementById('btn-clear-next').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      const nextIdx = this.stageIndex + 1 < STAGES.length ? this.stageIndex + 1 : 0;
      this.loadStage(nextIdx, { speakIntro: true });
      this.setState(GAME_STATES.PLAYING);
    });

    document.getElementById('btn-clear-retry').addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      this.loadStage(this.stageIndex, { speakIntro: false });
      this.setState(GAME_STATES.PLAYING);
    });

    this.btnClearCustom.addEventListener('click', () => {
      this.unlockAudioOnce();
      sound.playButton();
      this.returnState = GAME_STATES.CLEAR;
      this.openCustomize();
    });

    // PC Keyboard controls (Space / Enter = Go/Stop, R = Reset)
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.RUNNING) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.unlockAudioOnce();
          if (this.state === GAME_STATES.PLAYING) {
            this.startRun();
          } else {
            sound.playRemove();
            this.abortRunToPlaying('とめたよ！ かんがえてみよう！');
          }
        } else if (e.code === 'KeyR') {
          e.preventDefault();
          this.unlockAudioOnce();
          sound.playRemove();
          if (this.state === GAME_STATES.RUNNING) {
            this.abortRunToPlaying('すたーとに もどったよ！');
          } else {
            this.clearPlacedParts();
          }
        }
      }
    });
  }

  unlockAudioOnce() {
    sound.unlock();
    if (!this.save.muted) {
      sound.startBgm();
    }
  }

  handleMuteToggle() {
    sound.unlock();
    const muted = sound.toggleMute();
    this.save.muted = muted;
    persistSaveData(this.save);
    this.updateSoundButtons();
    if (!muted) {
      sound.playButton();
      sound.startBgm();
    }
  }

  updateSoundButtons() {
    const html = this.save.muted ? SVG_SOUND_OFF : SVG_SOUND_ON;
    this.hudSoundIcon.innerHTML = html;
    this.titleSoundIcon.innerHTML = html;
    this.btnHudMute.classList.toggle('is-muted', this.save.muted);
    this.btnTitleMute.classList.toggle('is-muted', this.save.muted);
  }

  // ==================== STATE MACHINE ====================
  setState(nextState) {
    this.state = nextState;

    this.screenTitle.classList.toggle('is-visible', nextState === GAME_STATES.TITLE);
    this.screenStages.classList.toggle('is-visible', nextState === GAME_STATES.PAUSED);
    this.screenClear.classList.toggle('is-visible', nextState === GAME_STATES.CLEAR);
    this.screenCustom.classList.toggle('is-visible', nextState === GAME_STATES.CUSTOMIZE);

    const isRunning = nextState === GAME_STATES.RUNNING;
    this.btnGo.classList.toggle('is-running', isRunning);
    this.btnGoIcon.innerHTML = isRunning ? SVG_STOP : SVG_PLAY;
    this.btnGoLabel.textContent = isRunning ? 'とめる' : 'ごー！';

    if (nextState === GAME_STATES.PLAYING) {
      this.resizeBoardCanvas();
    }
  }

  // ==================== STAGE LOADING & PALETTE ====================
  loadStage(index, { speakIntro = false } = {}) {
    this.runId += 1;
    this.stageIndex = index;
    const stage = this.currentStage;
    this.save.lastStageId = stage.id;
    persistSaveData(this.save);

    this.placedParts.clear();
    this.placeAnims.clear();
    this.collectedStars.clear();
    this.boardParticles.clear();
    this.failCount = 0;

    this.resetRobotToStart();
    this.selectedPart = this.findFirstAvailablePart();

    this.hudStageText.textContent = `すてーじ ${stage.id}`;
    this.renderHudStars();
    this.renderPalette();
    this.resizeBoardCanvas();

    const defaultBanner = stage.id <= 2
      ? 'ひかる ますに ぱーつを おいてみよう！'
      : 'ぱーつを えらんで ますを たっぷ！';
    this.setBanner(defaultBanner, 'normal');

    if (speakIntro) {
      sound.speak(stage.introVoice);
    }
  }

  resetRobotToStart() {
    const stage = this.currentStage;
    this.runPhase = 'idle';
    this.activeStep = null;
    this.stepElapsed = 0;
    this.stepCount = 0;
    this.failTimer = 0;
    this.goalChargeTimer = 0;
    this.goalChargePulse = 0;
    this.collectedStars.clear();

    this.robot.x = stage.start.x;
    this.robot.y = stage.start.y;
    this.robot.dir = stage.start.dir;
    this.robot.lift = 0;
    this.robot.scaleX = 1;
    this.robot.scaleY = 1;
    this.robot.tilt = 0;
    this.robot.expression = 'idle';
    this.robot.isMoving = false;
    this.robot.batteryRatio = 0.22;
    this.renderHudStars();
  }

  getRemainingCount(partType) {
    const total = this.currentStage.parts[partType] || 0;
    let used = 0;
    for (const val of this.placedParts.values()) {
      if (val === partType) used += 1;
    }
    return Math.max(0, total - used);
  }

  findFirstAvailablePart() {
    for (const type of PART_ORDER) {
      if (this.getRemainingCount(type) > 0) return type;
    }
    return null;
  }

  renderPalette() {
    const stage = this.currentStage;
    this.paletteEl.innerHTML = '';

    for (const type of PART_ORDER) {
      const total = stage.parts[type] || 0;
      if (total <= 0) continue;

      const remaining = this.getRemainingCount(type);
      const meta = PART_META[type];

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'part-btn';
      btn.style.setProperty('--part-color', meta.color);
      btn.style.setProperty('--part-dark', meta.darkColor);
      btn.style.setProperty('--part-light', meta.lightColor);
      btn.setAttribute('aria-label', meta.label);

      if (this.selectedPart === type && remaining > 0) {
        btn.classList.add('is-selected');
      }
      if (remaining === 0) {
        btn.classList.add('is-empty');
      }

      btn.innerHTML = `
        ${partIconSvg(type)}
        <span class="part-btn-label">${meta.label}</span>
        <span class="part-count-badge">${remaining}</span>
      `;

      btn.addEventListener('click', () => {
        this.unlockAudioOnce();
        if (this.state !== GAME_STATES.PLAYING) return;
        if (this.getRemainingCount(type) <= 0) {
          this.setBanner('もう ぜんぶ おいたよ！ けすときは ますを たっぷ！', 'normal');
          return;
        }
        this.selectedPart = type;
        sound.playSelect();
        this.renderPalette();
      });

      this.paletteEl.appendChild(btn);
    }
  }

  renderHudStars() {
    const total = this.currentStage.stars.length;
    const count = this.collectedStars.size;
    let html = '';
    for (let i = 0; i < total; i++) {
      html += starSvg(i < count, 18);
    }
    this.hudStars.innerHTML = html;
  }

  setBanner(text, tone = 'normal') {
    this.speechText.textContent = text;
    this.speechBubble.classList.remove('is-warn', 'is-happy');
    if (tone === 'warn') {
      // Force reflow so shake replays on repeated warnings
      void this.speechBubble.offsetWidth;
      this.speechBubble.classList.add('is-warn');
    } else if (tone === 'happy') {
      this.speechBubble.classList.add('is-happy');
    }
  }

  clearPlacedParts() {
    if (this.placedParts.size === 0) return;
    this.placedParts.clear();
    this.placeAnims.clear();
    this.selectedPart = this.findFirstAvailablePart();
    this.renderPalette();
    this.setBanner('ぱーつを かたづけたよ！ もういちど おいてみよう！', 'normal');
  }

  // ==================== 2-TAP BOARD PLACEMENT ====================
  handleBoardTap(clientX, clientY) {
    if (this.state !== GAME_STATES.PLAYING) return;
    const cell = this.boardRenderer.screenToCell(clientX, clientY);
    if (!cell) return;

    const stage = this.currentStage;
    const key = cellKey(cell.x, cell.y);

    // Tap placed part -> remove back to palette
    if (this.placedParts.has(key)) {
      const removedType = this.placedParts.get(key);
      this.placedParts.delete(key);
      this.placeAnims.delete(key);
      this.selectedPart = removedType;
      sound.playRemove();

      const center = this.boardRenderer.cellCenter(cell.x, cell.y);
      this.boardParticles.spawnSmoke(center.x, center.y, 4);
      this.renderPalette();
      return;
    }

    if (!canPlacePartOnCell(stage, cell.x, cell.y)) {
      // Gentle feedback when tapping start/goal/rock/hole/fixed
      if (cell.x === stage.start.x && cell.y === stage.start.y) {
        this.setBanner('ここは すたーと！ すすむ さきの ますに おこう！', 'normal');
      }
      return;
    }

    // Ensure a valid part is selected
    if (!this.selectedPart || this.getRemainingCount(this.selectedPart) <= 0) {
      this.selectedPart = this.findFirstAvailablePart();
    }
    if (!this.selectedPart) {
      this.setBanner('ぱーつは ぜんぶ つかったよ！ ごーを おしてみよう！', 'normal');
      return;
    }

    const partToPlace = this.selectedPart;
    this.placedParts.set(key, partToPlace);
    this.placeAnims.set(key, { age: 0, duration: 0.34, mode: 'place' });
    sound.playPlace();

    const center = this.boardRenderer.cellCenter(cell.x, cell.y);
    const meta = PART_META[partToPlace];
    this.boardParticles.spawnSparkles(center.x, center.y, [meta.color, '#FFD54F', '#FFFFFF'], 9);
    this.boardParticles.spawnRing(center.x, center.y, meta.color, this.boardRenderer.tileSize * 0.55);

    // Friendly auto-advance to next remaining part when current type hits 0
    if (this.getRemainingCount(partToPlace) <= 0) {
      this.selectedPart = this.findFirstAvailablePart();
    }

    this.renderPalette();

    if (!this.findFirstAvailablePart()) {
      this.setBanner('じゅんび かんりょう！ ごーを おしてね！', 'happy');
    }
  }

  getActiveHintCell() {
    const stage = this.currentStage;

    // Stage 1-2 initial guide (until that cell is filled with the suggested part)
    if (stage.initialGuide) {
      const g = stage.initialGuide;
      if (this.placedParts.get(cellKey(g.x, g.y)) !== g.type) {
        return g;
      }
    }

    // Gentle hint after 3 consecutive failures: first missing/mismatched solution cell
    if (this.failCount >= HINT_FAIL_THRESHOLD) {
      for (const sol of stage.solution) {
        if (this.placedParts.get(cellKey(sol.x, sol.y)) !== sol.type) {
          return sol;
        }
      }
    }

    return null;
  }

  // ==================== RUN SIMULATION & ANIMATION ====================
  startRun() {
    if (this.state !== GAME_STATES.PLAYING) return;
    this.runId += 1;
    this.resetRobotToStart();
    this.setState(GAME_STATES.RUNNING);

    sound.playGo();
    this.setBanner('しゅっぱつ しんこう！', 'happy');
    this.robot.expression = 'happy';
    this.robot.isMoving = true;

    this.beginNextStep();
  }

  stopRunIfNeeded() {
    if (this.state === GAME_STATES.RUNNING) {
      this.runId += 1;
      this.resetRobotToStart();
    }
  }

  abortRunToPlaying(message) {
    this.runId += 1;
    this.resetRobotToStart();
    this.setState(GAME_STATES.PLAYING);
    if (message) {
      this.setBanner(message, 'normal');
    }
  }

  beginNextStep() {
    if (this.stepCount >= MAX_STEPS) {
      this.triggerFail('loop');
      return;
    }

    const stage = this.currentStage;
    const step = computeNextStep(stage, this.placedParts, {
      x: Math.round(this.robot.x),
      y: Math.round(this.robot.y),
      dir: this.robot.dir,
    });

    this.activeStep = step;
    this.stepElapsed = 0;
    this.stepCount += 1;
    this.runPhase = 'step';
    this.robot.dir = step.dir;

    const fromCenter = this.boardRenderer.cellCenter(step.fromX, step.fromY);
    if (step.isJump) {
      sound.playJump();
      this.placeAnims.set(cellKey(step.fromX, step.fromY), {
        age: 0,
        duration: 0.42,
        mode: 'spring',
      });
      this.boardParticles.spawnRing(fromCenter.x, fromCenter.y, '#AB47BC', this.boardRenderer.tileSize * 0.65);
      this.boardParticles.spawnSmoke(fromCenter.x, fromCenter.y + 8, 6);
    } else {
      sound.playStep(this.stepCount);
      this.boardParticles.spawnSmoke(fromCenter.x, fromCenter.y + 10, 3);
    }
  }

  updateRunning(dt) {
    if (this.runPhase === 'step' && this.activeStep) {
      const step = this.activeStep;
      const duration = step.isJump ? STEP_DURATION * 1.18 : STEP_DURATION;
      this.stepElapsed += dt;
      const rawT = Math.min(1, this.stepElapsed / duration);

      // Periodic walking smoke puffs
      this.smokeTimer += dt;
      if (!step.isJump && this.smokeTimer >= 0.17) {
        this.smokeTimer = 0;
        const c = this.boardRenderer.cellCenter(this.robot.x, this.robot.y);
        this.boardParticles.spawnSmoke(c.x, c.y + this.boardRenderer.tileSize * 0.25, 2);
      }

      if (step.outcome === 'fail') {
        // Animate partway toward obstacle/edge, then bump comically!
        const impactAt = step.isJump ? 0.78 : 0.48;
        if (rawT < impactAt) {
          const moveT = rawT / impactAt;
          const reach = step.isJump ? 0.92 : 0.42;
          const easeT = easeInOutQuad(moveT);
          this.robot.x = step.fromX + (step.toX - step.fromX) * easeT * reach;
          this.robot.y = step.fromY + (step.toY - step.fromY) * easeT * reach;
          this.robot.lift = step.isJump
            ? Math.sin(moveT * Math.PI) * 0.85
            : Math.sin(moveT * Math.PI) * 0.12;
          this.robot.tilt = (step.toX - step.fromX) * 0.08 * Math.sin(moveT * Math.PI);
        } else {
          this.triggerFail(step.failReason);
        }
        return;
      }

      // Smooth eased movement with lively toy bounce or parabolic jump arc
      const easeT = easeInOutQuad(rawT);
      this.robot.x = step.fromX + (step.toX - step.fromX) * easeT;
      this.robot.y = step.fromY + (step.toY - step.fromY) * easeT;

      if (step.isJump) {
        this.robot.lift = Math.sin(rawT * Math.PI) * 0.95;
        const stretch = Math.sin(rawT * Math.PI);
        this.robot.scaleX = 1 - stretch * 0.12;
        this.robot.scaleY = 1 + stretch * 0.16;
        this.robot.tilt = (step.toX - step.fromX) * 0.12 * Math.sin(rawT * Math.PI);
      } else {
        this.robot.lift = Math.sin(rawT * Math.PI) * 0.14;
        const bounce = Math.sin(rawT * Math.PI);
        this.robot.scaleX = 1 + (1 - bounce) * 0.05;
        this.robot.scaleY = 1 - (1 - bounce) * 0.05;
        this.robot.tilt = Math.sin(rawT * Math.PI * 2) * 0.06;
      }

      if (rawT >= 1) {
        this.robot.x = step.toX;
        this.robot.y = step.toY;
        this.robot.lift = 0;
        this.robot.scaleX = 1;
        this.robot.scaleY = 1;
        this.robot.tilt = 0;

        const landCenter = this.boardRenderer.cellCenter(step.toX, step.toY);
        if (step.isJump) {
          sound.playLand();
          this.triggerShake(0.18, 4.5);
          this.boardParticles.spawnSmoke(landCenter.x, landCenter.y + 10, 6);
          this.boardParticles.spawnRing(landCenter.x, landCenter.y, '#90CAF9', this.boardRenderer.tileSize * 0.5);
        }

        // Collect star if present on landing tile
        const starIdx = this.currentStage.stars.findIndex(
          (s) => s.x === step.toX && s.y === step.toY
        );
        if (starIdx !== -1 && !this.collectedStars.has(starIdx)) {
          this.collectedStars.add(starIdx);
          sound.playStar();
          this.renderHudStars();
          this.boardParticles.spawnSparkles(
            landCenter.x,
            landCenter.y,
            ['#FFD54F', '#FFF176', '#FF9800'],
            14
          );
          this.boardParticles.spawnRing(
            landCenter.x,
            landCenter.y,
            '#FFD54F',
            this.boardRenderer.tileSize * 0.65
          );
        }

        if (step.outcome === 'goal') {
          this.beginGoalCharge();
        } else {
          this.beginNextStep();
        }
      }
    } else if (this.runPhase === 'fail_wait') {
      this.failTimer += dt;
      // Comical wobble
      this.robot.tilt = Math.sin(this.failTimer * 28) * 0.22 * (1 - this.failTimer / FAIL_RESET_DELAY);
      this.robot.scaleX = 1 + Math.sin(this.failTimer * 20) * 0.08;
      this.robot.scaleY = 1 - Math.sin(this.failTimer * 20) * 0.08;

      if (this.failTimer >= FAIL_RESET_DELAY) {
        // Return to start while preserving all placed parts!
        this.resetRobotToStart();
        this.setState(GAME_STATES.PLAYING);
        if (this.failCount >= HINT_FAIL_THRESHOLD && this.getActiveHintCell()) {
          this.setBanner('ひかる ますが ひんとだよ！', 'normal');
        }
      }
    } else if (this.runPhase === 'goal_charge') {
      this.goalChargeTimer += dt;
      const p = Math.min(1, this.goalChargeTimer / 0.72);
      this.goalChargePulse = p;
      this.robot.batteryRatio = 0.25 + p * 0.75;
      this.robot.lift = Math.abs(Math.sin(p * Math.PI * 2)) * 0.22;

      if (Math.random() < dt * 18) {
        const gc = this.boardRenderer.cellCenter(this.robot.x, this.robot.y);
        this.boardParticles.spawnChargeBolts(gc.x, gc.y, 2);
      }

      if (p >= 1) {
        this.finishStageClear();
      }
    }
  }

  triggerFail(reason) {
    this.runPhase = 'fail_wait';
    this.failTimer = 0;
    this.failCount += 1;
    this.robot.expression = 'dizzy';
    this.robot.isMoving = false;
    this.robot.lift = 0;

    sound.playBump();
    this.triggerShake(0.26, 6);

    const c = this.boardRenderer.cellCenter(this.robot.x, this.robot.y);
    this.boardParticles.spawnBumpStars(c.x, c.y - 6);

    let msg = 'おっとっと！もういっかい かんがえてみよう！';
    if (reason === 'hole') {
      msg = 'おっとっと！あなに おちちゃった！もういっかい！';
    } else if (reason === 'loop') {
      msg = 'ぐるぐる まわっちゃった！ もういっかい！';
    }

    this.setBanner(msg, 'warn');
    sound.speak(msg);
  }

  beginGoalCharge() {
    this.runPhase = 'goal_charge';
    this.goalChargeTimer = 0;
    this.robot.expression = 'clear';
    this.robot.isMoving = false;

    const gc = this.boardRenderer.cellCenter(this.robot.x, this.robot.y);
    this.boardParticles.spawnChargeBolts(gc.x, gc.y, 12);
    this.boardParticles.spawnRing(gc.x, gc.y, '#69F0AE', this.boardRenderer.tileSize * 0.8);
    this.setBanner('やったー！ じゅうでん かんりょう！', 'happy');
    sound.playChargeBeep(0.5);
  }

  finishStageClear() {
    const stage = this.currentStage;
    const earnedStars = this.collectedStars.size;
    const prev = this.save.clearedStages[stage.id];
    const bestStars = prev ? Math.max(prev.stars || 0, earnedStars) : earnedStars;
    this.save.clearedStages[stage.id] = { stars: bestStars };

    // Check custom part unlock
    let newlyUnlocked = null;
    for (const part of CUSTOM_PARTS) {
      if (part.unlockStage > 0 && stage.id >= part.unlockStage && !this.save.unlockedParts.includes(part.id)) {
        this.save.unlockedParts.push(part.id);
        newlyUnlocked = part;
      }
    }
    persistSaveData(this.save);

    this.clearNewUnlockPart = newlyUnlocked;
    this.clearChargeProgress = 0;
    this.clearLastBeepBucket = -1;

    // Populate Clear overlay
    const isFinal = stage.id === STAGES.length;
    this.clearRibbon.textContent = isFinal ? 'ぜんぶ くりあ！' : `すてーじ ${stage.id} くりあ！`;
    this.clearChargePct.textContent = '0%';
    this.clearChargeFill.style.width = '0%';

    let starsHtml = '';
    for (let i = 0; i < stage.stars.length; i++) {
      const lit = i < earnedStars;
      starsHtml += `<span class="clear-star-item ${lit ? 'is-lit' : ''}">${starSvg(lit, 34)}</span>`;
    }
    this.clearStarsEl.innerHTML = starsHtml;

    if (newlyUnlocked) {
      this.clearUnlockBanner.classList.remove('is-hidden');
      this.clearUnlockName.textContent = `「${newlyUnlocked.name}」ぱーつ！`;
      this.btnClearCustom.classList.add('is-highlighted');
    } else {
      this.clearUnlockBanner.classList.add('is-hidden');
      this.btnClearCustom.classList.remove('is-highlighted');
    }

    this.btnClearNextLabel.textContent = isFinal ? 'はじめから' : 'つぎへ';

    this.setState(GAME_STATES.CLEAR);
    sound.playClear();
    if (newlyUnlocked) {
      window.setTimeout(() => {
        if (this.state === GAME_STATES.CLEAR) {
          sound.playUnlock();
        }
      }, 460);
    }

    // Spawn celebration confetti
    this.confettiParticles.clear();
    this.confettiParticles.spawnConfetti(window.innerWidth, window.innerHeight, 75);

    const voiceText = newlyUnlocked
      ? `やったー！ じゅうでん ひゃくぱーせんと！ あたらしい ${newlyUnlocked.name} ぱーつを げっとしたよ！`
      : isFinal
      ? 'やったー！ ぜんぶの すてーじを くりあしたよ！ すごいぞ！'
      : 'やったー！ じゅうでん ひゃくぱーせんと！ すごいね！';
    sound.speak(voiceText);
  }

  // ==================== STAGE SELECT & CUSTOMIZE ====================
  openStageSelect() {
    this.stageGridEl.innerHTML = '';
    STAGES.forEach((stage, idx) => {
      const record = this.save.clearedStages[stage.id];
      const cleared = Boolean(record);
      const earned = record ? record.stars || 0 : 0;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'stage-card';
      if (cleared) card.classList.add('is-cleared');
      if (idx === this.stageIndex) card.classList.add('is-current');

      let starsHtml = '';
      for (let i = 0; i < stage.stars.length; i++) {
        starsHtml += starSvg(i < earned, 16);
      }

      const modeHint = stage.parts.jump ? 'じゃんぷあり' : `${stage.size}×${stage.size}`;

      card.innerHTML = `
        <span class="stage-card-num">${stage.id}</span>
        <span class="stage-card-info">
          <span class="stage-card-stars">${starsHtml}</span>
          <span class="stage-card-meta">${modeHint}</span>
        </span>
        ${cleared ? '<span class="stage-card-badge">くりあ！</span>' : ''}
      `;

      card.addEventListener('click', () => {
        this.unlockAudioOnce();
        sound.playButton();
        this.loadStage(idx, { speakIntro: true });
        this.setState(GAME_STATES.PLAYING);
      });

      this.stageGridEl.appendChild(card);
    });

    this.setState(GAME_STATES.PAUSED);
  }

  openCustomize() {
    this.renderCustomizeGrid();
    this.setState(GAME_STATES.CUSTOMIZE);
  }

  renderCustomizeGrid() {
    const equipped = this.save.equippedPart;
    const eqMeta = CUSTOM_PARTS.find((p) => p.id === equipped) || CUSTOM_PARTS[0];
    this.customPreviewName.textContent = eqMeta.name;

    this.customGridEl.innerHTML = '';
    for (const part of CUSTOM_PARTS) {
      const unlocked = this.save.unlockedParts.includes(part.id);
      const isEquipped = equipped === part.id;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'custom-card';
      if (isEquipped) card.classList.add('is-equipped');
      if (!unlocked) {
        card.classList.add('is-locked');
        card.disabled = true;
      }

      const subText = isEquipped
        ? 'そうびちゅう'
        : unlocked
        ? 'たっぷで へんしん'
        : part.unlockText;

      card.innerHTML = `
        <span class="custom-card-icon">${customPartIconSvg(part.id, !unlocked)}</span>
        <span class="custom-card-text">
          <span class="custom-card-name">${part.name}</span>
          <span class="custom-card-sub">${subText}</span>
        </span>
      `;

      card.addEventListener('click', () => {
        if (!unlocked) return;
        this.unlockAudioOnce();
        this.save.equippedPart = part.id;
        persistSaveData(this.save);

        this.customReactionTimer = 0.65;
        this.customParticles.spawnSparkles(90, 75, ['#FFD54F', '#FF9800', '#4FC3F7', '#69F0AE'], 14);
        sound.playStar();
        sound.speak(part.voiceText);
        this.renderCustomizeGrid();
      });

      this.customGridEl.appendChild(card);
    }
  }

  // ==================== SHAKE & RESIZE ====================
  triggerShake(duration, magnitude) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeMagnitude = Math.max(this.shakeMagnitude, magnitude);
  }

  handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;

    [this.bgCanvas, this.confettiCanvas].forEach((cv) => {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    });

    this.resizeBoardCanvas();
    this.resizePreviewCanvas(this.titleRoboCanvas);
    this.resizePreviewCanvas(this.clearRoboCanvas);
    this.resizePreviewCanvas(this.customRoboCanvas);
  }

  resizeBoardCanvas() {
    const rect = this.boardStage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    this.boardRenderer.resize(rect.width - 4, rect.height - 4, this.currentStage.size);
  }

  resizePreviewCanvas(canvas) {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth || Number(canvas.getAttribute('width')) || 180;
    const cssH = canvas.clientHeight || Number(canvas.getAttribute('height')) || 160;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
  }

  // ==================== MAIN 60FPS LOOP ====================
  loop(ts) {
    const dt = Math.min(0.1, Math.max(0.001, (ts - this.lastFrameTs) / 1000));
    this.lastFrameTs = ts;
    this.time += dt;

    this.update(dt);
    this.render();

    this.rafId = window.requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  update(dt) {
    // Placement squash-and-stretch animations
    for (const [key, anim] of this.placeAnims.entries()) {
      anim.age += dt;
      if (anim.age >= anim.duration) {
        this.placeAnims.delete(key);
      }
    }

    // Screen shake decay
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer === 0) this.shakeMagnitude = 0;
    }

    // Running simulation step update
    if (this.state === GAME_STATES.RUNNING) {
      this.updateRunning(dt);
    }

    // Clear screen battery charge animation (0% -> 100%)
    if (this.state === GAME_STATES.CLEAR && this.clearChargeProgress < 1) {
      this.clearChargeProgress = Math.min(1, this.clearChargeProgress + dt * 1.15);
      const pct = Math.round(this.clearChargeProgress * 100);
      this.clearChargePct.textContent = `${pct}%`;
      this.clearChargeFill.style.width = `${pct}%`;

      const bucket = Math.floor(pct / 20);
      if (bucket > this.clearLastBeepBucket && pct < 100) {
        this.clearLastBeepBucket = bucket;
        sound.playChargeBeep(this.clearChargeProgress);
      }
    }

    // Customize joyful bounce reaction
    if (this.customReactionTimer > 0) {
      this.customReactionTimer = Math.max(0, this.customReactionTimer - dt);
    }

    this.boardParticles.update(dt);
    this.confettiParticles.update(dt);
    this.customParticles.update(dt);
  }

  render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // 1. Background sky + clouds + gears
    this.bgCtx.save();
    this.bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSkyBackground(this.bgCtx, vw, vh, this.time);
    this.bgCtx.restore();

    // 2. Main game board
    const shakeOffset =
      this.shakeTimer > 0
        ? {
            x: (Math.random() - 0.5) * 2 * this.shakeMagnitude,
            y: (Math.random() - 0.5) * 2 * this.shakeMagnitude,
          }
        : null;

    this.boardRenderer.render({
      stage: this.currentStage,
      placedParts: this.placedParts,
      placeAnims: this.placeAnims,
      collectedStars: this.collectedStars,
      robot: this.robot,
      customPart: this.save.equippedPart,
      hintCell: this.getActiveHintCell(),
      time: this.time,
      shakeOffset,
      particles: this.boardParticles,
      isPlaying: this.state === GAME_STATES.PLAYING,
      goalChargePulse: this.goalChargePulse,
    });

    // 3. Overlay Robo preview canvases (only draw when visible)
    if (this.state === GAME_STATES.TITLE) {
      this.renderPreviewRobo(this.titleRoboCanvas, {
        expression: 'idle',
        lift: Math.abs(Math.sin(this.time * 2.6)) * 10,
        tilt: Math.sin(this.time * 2.2) * 0.08,
        batteryRatio: 0.75,
        isMoving: true,
      });
    } else if (this.state === GAME_STATES.CLEAR) {
      this.renderPreviewRobo(this.clearRoboCanvas, {
        expression: 'clear',
        lift: Math.abs(Math.sin(this.time * 6.5)) * 18,
        tilt: Math.sin(this.time * 6.5) * 0.12,
        batteryRatio: Math.max(0.2, this.clearChargeProgress),
        isMoving: true,
      });
    } else if (this.state === GAME_STATES.CUSTOMIZE) {
      const react = this.customReactionTimer > 0;
      const reactP = react ? 1 - this.customReactionTimer / 0.65 : 0;
      this.renderPreviewRobo(
        this.customRoboCanvas,
        {
          expression: react ? 'clear' : 'happy',
          lift: react ? Math.sin(reactP * Math.PI) * 26 : Math.abs(Math.sin(this.time * 2.8)) * 6,
          tilt: react ? Math.sin(reactP * Math.PI * 2) * 0.16 : Math.sin(this.time * 2.1) * 0.05,
          scaleX: react ? 1 - Math.sin(reactP * Math.PI) * 0.1 : 1,
          scaleY: react ? 1 + Math.sin(reactP * Math.PI) * 0.14 : 1,
          batteryRatio: 1,
          isMoving: true,
        },
        this.customParticles
      );
    }

    // 4. Confetti overlay
    this.confettiCtx.save();
    this.confettiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.confettiCtx.clearRect(0, 0, vw, vh);
    this.confettiParticles.draw(this.confettiCtx);
    this.confettiCtx.restore();
  }

  renderPreviewRobo(canvas, opts, extraParticles = null) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    drawRobot(ctx, {
      x: w / 2,
      y: h * 0.58,
      size: Math.min(w, h) * 0.66,
      dir: 'right',
      customPart: this.save.equippedPart,
      expression: opts.expression || 'idle',
      time: this.time,
      lift: opts.lift || 0,
      scaleX: opts.scaleX || 1,
      scaleY: opts.scaleY || 1,
      tilt: opts.tilt || 0,
      isMoving: Boolean(opts.isMoving),
      batteryRatio: opts.batteryRatio ?? 1,
      showDirectionArrow: false,
    });

    if (extraParticles) {
      extraParticles.draw(ctx);
    }

    ctx.restore();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new RoboRouteMakerApp();
});
