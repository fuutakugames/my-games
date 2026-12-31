import { AREAS } from '../data/gameData';
import { MinimapWidget } from './minimap';

export interface ExploreHudHandlers {
  onOpenZukan: () => void;
  onToggleMute: () => boolean;
  onBackTitle: () => void;
  onCamRotateStep: (deltaRad: number) => void;
  onCamHoldStart: (dir: -1 | 1) => void;
  onCamHoldEnd: () => void;
  onCamResetNorth: () => void;
}

export class ExploreHUD {
  private readonly uiLayer: HTMLElement;
  private readonly handlers: ExploreHudHandlers;
  public readonly minimap: MinimapWidget;
  private clueCountEl: HTMLElement | null = null;
  private starCountEl: HTMLElement | null = null;
  private clueIconsEl: HTMLElement | null = null;
  private toastEl: HTMLElement | null = null;
  private toastTimer: number | null = null;
  private muteBtn: HTMLButtonElement | null = null;
  private goalBannerEl: HTMLElement | null = null;

  constructor(uiLayer: HTMLElement, handlers: ExploreHudHandlers) {
    this.uiLayer = uiLayer;
    this.handlers = handlers;
    this.minimap = new MinimapWidget();
  }

  public mount(solvedIds: Set<string>, stars: number, isMuted: boolean): void {
    this.uiLayer.innerHTML = '';

    // Top row: Left status card + Right Minimap & Compass
    const topRow = document.createElement('div');
    topRow.className = 'safe-top safe-x flex items-start justify-between gap-2 pointer-events-none';

    const leftStack = document.createElement('div');
    leftStack.className = 'pointer-events-auto flex flex-col gap-1.5 max-w-[58vw]';

    const statCard = document.createElement('div');
    statCard.className = 'glass-card rounded-2xl px-2.5 py-2 border-2 border-white space-y-1';
    statCard.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="text-xs font-black text-pink-600">🔍 てがかり <span id="hud-clue-count">${solvedIds.size}</span> / ${AREAS.length}</span>
        <span class="text-xs font-black text-amber-600">⭐ <span id="hud-star-count">${stars}</span></span>
      </div>
      <div id="hud-clue-icons" class="flex items-center gap-1"></div>
    `;

    const actionRow = document.createElement('div');
    actionRow.className = 'flex items-center gap-1.5';
    actionRow.innerHTML = `
      <button id="hud-zukan-btn" type="button" class="toy-btn px-2.5 py-1.5 rounded-xl bg-amber-400 text-white font-black text-xs flex items-center gap-1 cursor-pointer">
        <span>📖</span><span>ずかん</span>
      </button>
      <button id="hud-mute-btn" type="button" class="toy-btn w-9 h-8 rounded-xl bg-white border border-sky-200 text-base flex items-center justify-center cursor-pointer" title="おと">
        ${isMuted ? '🔇' : '🔊'}
      </button>
      <button id="hud-home-btn" type="button" class="toy-btn w-9 h-8 rounded-xl bg-white border border-pink-200 text-base flex items-center justify-center cursor-pointer" title="タイトル">
        🏠
      </button>
    `;

    leftStack.appendChild(statCard);
    leftStack.appendChild(actionRow);
    topRow.appendChild(leftStack);
    topRow.appendChild(this.minimap.element);

    // Center toast container
    const toastWrap = document.createElement('div');
    toastWrap.className = 'pointer-events-none flex justify-center px-3';
    this.toastEl = document.createElement('div');
    this.toastEl.className =
      'hidden glass-card rounded-2xl px-4 py-2 border-2 border-pink-300 text-slate-800 font-black text-xs sm:text-sm text-center shadow-lg max-w-md';
    toastWrap.appendChild(this.toastEl);

    // Bottom row: Left goal hint pill + Right crisp camera rotation buttons
    const bottomRow = document.createElement('div');
    bottomRow.className = 'safe-bottom safe-x flex items-end justify-between gap-2 pointer-events-none';

    this.goalBannerEl = document.createElement('div');
    this.goalBannerEl.className =
      'pointer-events-none glass-card rounded-2xl px-3 py-2 border-2 border-white/90 text-[11px] sm:text-xs font-black text-slate-700 max-w-[56vw] leading-snug';

    const camPad = document.createElement('div');
    camPad.className = 'pointer-events-auto flex items-center gap-1.5 shrink-0';
    camPad.innerHTML = `
      <button id="cam-left-btn" type="button" aria-label="ひだりかいてん" class="toy-btn w-12 h-12 rounded-2xl bg-white/95 border-2 border-sky-300 text-sky-700 font-black text-xl flex flex-col items-center justify-center leading-none cursor-pointer">
        <span>↺</span>
        <span class="text-[8px] text-sky-500 mt-0.5">ひだり</span>
      </button>
      <button id="cam-north-btn" type="button" aria-label="きたにもどす" class="toy-btn w-12 h-12 rounded-2xl bg-white/95 border-2 border-amber-300 text-amber-700 font-black text-xl flex flex-col items-center justify-center leading-none cursor-pointer">
        <span>🧭</span>
        <span class="text-[8px] text-amber-600 mt-0.5">きたへ</span>
      </button>
      <button id="cam-right-btn" type="button" aria-label="みぎかいてん" class="toy-btn w-12 h-12 rounded-2xl bg-white/95 border-2 border-sky-300 text-sky-700 font-black text-xl flex flex-col items-center justify-center leading-none cursor-pointer">
        <span>↻</span>
        <span class="text-[8px] text-sky-500 mt-0.5">みぎ</span>
      </button>
    `;

    bottomRow.appendChild(this.goalBannerEl);
    bottomRow.appendChild(camPad);

    this.uiLayer.appendChild(topRow);
    this.uiLayer.appendChild(toastWrap);
    this.uiLayer.appendChild(bottomRow);

    this.clueCountEl = statCard.querySelector('#hud-clue-count');
    this.starCountEl = statCard.querySelector('#hud-star-count');
    this.clueIconsEl = statCard.querySelector('#hud-clue-icons');
    this.muteBtn = actionRow.querySelector('#hud-mute-btn');

    actionRow.querySelector('#hud-zukan-btn')!.addEventListener('click', this.handlers.onOpenZukan);
    actionRow.querySelector('#hud-home-btn')!.addEventListener('click', this.handlers.onBackTitle);
    this.muteBtn!.addEventListener('click', () => {
      const m = this.handlers.onToggleMute();
      if (this.muteBtn) this.muteBtn.textContent = m ? '🔇' : '🔊';
    });

    this.wireCamBtn(camPad.querySelector('#cam-left-btn')!, -1);
    this.wireCamBtn(camPad.querySelector('#cam-right-btn')!, 1);
    camPad.querySelector('#cam-north-btn')!.addEventListener('click', () => {
      this.handlers.onCamResetNorth();
    });

    this.syncProgress(solvedIds, stars);
  }

  private wireCamBtn(el: Element, dir: -1 | 1): void {
    let holdTimer: number | null = null;
    let isHolding = false;

    const onDown = (e: Event) => {
      e.preventDefault();
      isHolding = false;
      holdTimer = window.setTimeout(() => {
        isHolding = true;
        this.handlers.onCamHoldStart(dir);
      }, 170);
    };

    const onUp = (e: Event) => {
      e.preventDefault();
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      if (isHolding) {
        this.handlers.onCamHoldEnd();
      } else {
        // Crisp single tap: instant ~30 degree turn!
        this.handlers.onCamRotateStep(dir * (Math.PI / 6));
      }
      isHolding = false;
    };

    const onCancel = () => {
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      if (isHolding) {
        this.handlers.onCamHoldEnd();
      }
      isHolding = false;
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
    el.addEventListener('pointerleave', onCancel);
  }

  public syncProgress(solvedIds: Set<string>, stars: number): void {
    if (this.clueCountEl) this.clueCountEl.textContent = String(solvedIds.size);
    if (this.starCountEl) this.starCountEl.textContent = String(stars);
    if (this.clueIconsEl) {
      this.clueIconsEl.innerHTML = AREAS.map((a) => {
        const got = solvedIds.has(a.id);
        return `<span class="w-6 h-6 rounded-full flex items-center justify-center text-xs ${
          got ? 'bg-amber-100 border border-amber-400' : 'bg-slate-200/80 grayscale opacity-40'
        }" title="${a.clueName}">${a.clueIcon}</span>`;
      }).join('');
    }
    if (this.goalBannerEl) {
      if (solvedIds.size < AREAS.length) {
        this.goalBannerEl.innerHTML = `✨ 光る「！」をタップして <ruby>手<rt>て</rt></ruby>がかりを あつめよう！（のこり ${
          AREAS.length - solvedIds.size
        }つ）`;
      } else {
        this.goalBannerEl.innerHTML = `🔥 バリアが きえた！<ruby>北<rt>きた</rt></ruby>の おかの アジトへ むかおう！`;
      }
    }
  }

  public showToast(html: string, durationMs = 2600): void {
    if (!this.toastEl) return;
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastEl.innerHTML = html;
    this.toastEl.classList.remove('hidden');
    this.toastEl.classList.add('animate-pop-in');
    this.toastTimer = window.setTimeout(() => {
      this.toastEl?.classList.add('hidden');
    }, durationMs);
  }
}
