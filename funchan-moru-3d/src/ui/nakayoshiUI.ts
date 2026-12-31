import {
  ACCESSORIES,
  TREATS,
  getFriendshipLevel,
  type AccessoryId,
  type SaveData,
  type TreatItem,
} from '../data/gameData';

export interface NakayoshiUIHandlers {
  onPet: () => void;
  onGiveTreat: (treat: TreatItem) => boolean;
  onBuyOrToggleAccessory: (id: AccessoryId) => void;
  onToggleDance: () => void;
  onBackTitle: () => void;
  onToggleMute: () => boolean;
  onCamRotateStep: (deltaRad: number) => void;
  onCamHoldStart: (dir: -1 | 1) => void;
  onCamHoldEnd: () => void;
  onCamReset: () => void;
}

export class NakayoshiUI {
  private root: HTMLElement;
  private modalLayer: HTMLElement;
  private handlers: NakayoshiUIHandlers;
  private dancing = false;
  private drawerOpen = false;
  private activeTab: 'treats' | 'dressup' = 'treats';

  constructor(
    uiLayer: HTMLElement,
    modalLayer: HTMLElement,
    handlers: NakayoshiUIHandlers
  ) {
    this.root = uiLayer;
    this.modalLayer = modalLayer;
    this.handlers = handlers;
  }

  public render(save: SaveData, isMuted: boolean, dancing: boolean): void {
    this.dancing = dancing;
    const fl = getFriendshipLevel(save.friendshipPoints);
    const pct = fl.isMax
      ? 100
      : Math.min(100, Math.round((fl.currentInLevel / fl.neededForNext) * 100));

    this.root.innerHTML = `
      <div class="safe-top safe-x flex items-start justify-between gap-1.5 pointer-events-none">
        <div class="pointer-events-auto glass-card rounded-2xl px-2.5 py-2 border-2 border-pink-200 max-w-[54vw] min-w-0">
          <div class="flex items-center gap-1 min-w-0">
            <span class="text-sm shrink-0">🐹</span>
            <span class="text-xs font-black text-pink-700 whitespace-nowrap">なかよし Lv.${
              fl.isMax ? 'MAX' : fl.level
            }</span>
            <span class="text-[10px] font-bold text-slate-600 truncate">(${fl.title})</span>
          </div>
          <div class="w-full h-2.5 bg-pink-100 rounded-full overflow-hidden mt-1 border border-pink-200">
            <div class="h-full bg-gradient-to-r from-pink-400 to-rose-500 transition-all duration-300" style="width:${pct}%"></div>
          </div>
          <div class="text-[10px] font-bold text-slate-500 mt-0.5 leading-tight">
            モルちゃんを 直接なでなで しても OK！
          </div>
        </div>

        <div class="pointer-events-auto flex items-center gap-1 shrink-0">
          <div class="glass-card rounded-full px-2.5 py-1.5 border-2 border-amber-300 font-black text-amber-700 text-xs whitespace-nowrap">
            ⭐ ${save.stars}
          </div>
          <button id="nk-mute-btn" type="button" class="toy-btn w-9 h-9 rounded-full bg-white border-2 border-sky-200 text-base flex items-center justify-center shrink-0 cursor-pointer" title="おと">
            ${isMuted ? '🔇' : '🔊'}
          </button>
          <button id="nk-title-btn" type="button" class="toy-btn px-2.5 h-9 rounded-full bg-white border-2 border-pink-200 text-pink-700 font-black text-xs whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer">
            <span>🏠</span><span>もどる</span>
          </button>
        </div>
      </div>

      <div class="safe-bottom safe-x flex items-end justify-between gap-2 pointer-events-none">
        <div class="pointer-events-auto flex flex-wrap gap-2">
          <button id="nk-pet-btn" type="button" class="toy-btn px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-pink-400 to-pink-500 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer">
            <span>✋</span><span>よしよし</span>
          </button>
          <button id="nk-gift-btn" type="button" class="toy-btn px-3.5 py-2.5 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-400 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer">
            <span>🎁</span><span>おやつ・きせかえ</span>
          </button>
          <button id="nk-dance-btn" type="button" class="toy-btn px-3.5 py-2.5 rounded-2xl ${
            this.dancing
              ? 'bg-gradient-to-b from-purple-500 to-indigo-500'
              : 'bg-gradient-to-b from-sky-400 to-blue-500'
          } text-white font-black text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer">
            <span>🎵</span><span>${this.dancing ? 'ダンスとめる' : 'ごきげんダンス'}</span>
          </button>
        </div>

        <div class="pointer-events-auto flex items-center gap-1.5 shrink-0">
          <button id="nk-cam-left" type="button" class="toy-btn w-11 h-11 rounded-2xl bg-white/95 border-2 border-sky-200 text-sky-700 font-black text-lg flex items-center justify-center cursor-pointer">↺</button>
          <button id="nk-cam-reset" type="button" class="toy-btn w-11 h-11 rounded-2xl bg-white/95 border-2 border-amber-200 text-amber-700 font-black text-lg flex items-center justify-center cursor-pointer">🧭</button>
          <button id="nk-cam-right" type="button" class="toy-btn w-11 h-11 rounded-2xl bg-white/95 border-2 border-sky-200 text-sky-700 font-black text-lg flex items-center justify-center cursor-pointer">↻</button>
        </div>
      </div>
    `;

    this.root.querySelector('#nk-mute-btn')!.addEventListener('click', () => {
      const m = this.handlers.onToggleMute();
      this.render(save, m, this.dancing);
    });
    this.root.querySelector('#nk-title-btn')!.addEventListener('click', () => {
      this.closeDrawer();
      this.handlers.onBackTitle();
    });
    this.root.querySelector('#nk-pet-btn')!.addEventListener('click', () => {
      this.handlers.onPet();
    });
    this.root.querySelector('#nk-gift-btn')!.addEventListener('click', () => {
      this.drawerOpen = true;
      this.renderDrawer(save);
    });
    this.root.querySelector('#nk-dance-btn')!.addEventListener('click', () => {
      this.handlers.onToggleDance();
    });

    this.wireCamButton(this.root.querySelector('#nk-cam-left')!, -1);
    this.wireCamButton(this.root.querySelector('#nk-cam-right')!, 1);
    this.root.querySelector('#nk-cam-reset')!.addEventListener('click', () => {
      this.handlers.onCamReset();
    });

    if (this.drawerOpen) {
      this.renderDrawer(save);
    }
  }

  private wireCamButton(el: Element, dir: -1 | 1): void {
    let holdTimer: number | null = null;
    let holding = false;

    const start = (e: Event) => {
      e.preventDefault();
      holding = false;
      holdTimer = window.setTimeout(() => {
        holding = true;
        this.handlers.onCamHoldStart(dir);
      }, 170);
    };
    const end = () => {
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
        holdTimer = null;
      }
      if (holding) {
        this.handlers.onCamHoldEnd();
      } else {
        this.handlers.onCamRotateStep(dir * (Math.PI / 6));
      }
      holding = false;
    };

    el.addEventListener('pointerdown', start);
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', () => {
      if (holdTimer !== null) window.clearTimeout(holdTimer);
      this.handlers.onCamHoldEnd();
    });
    el.addEventListener('pointerleave', () => {
      if (holding) {
        this.handlers.onCamHoldEnd();
        holding = false;
      }
    });
  }

  public closeDrawer(): void {
    this.drawerOpen = false;
    this.modalLayer.innerHTML = '';
  }

  private renderDrawer(save: SaveData): void {
    const backdrop = document.createElement('div');
    backdrop.id = 'nk-drawer-backdrop';
    backdrop.className =
      'pointer-events-auto fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-2.5 z-30';

    const card = document.createElement('div');
    card.className =
      'glass-card animate-pop-in w-full max-w-lg max-h-[78dvh] rounded-3xl border-4 border-white flex flex-col overflow-hidden';

    card.innerHTML = `
      <div class="px-4 py-3 bg-gradient-to-r from-pink-400 to-amber-400 text-white flex items-center justify-between shrink-0">
        <div class="font-black text-base flex items-center gap-2">
          <span>🎁</span><span>プレゼント ＆ きせかえ</span>
          <span class="px-2 py-0.5 rounded-full bg-white/25 text-xs">⭐ ${save.stars}</span>
        </div>
        <button id="nk-drawer-close" type="button" class="w-8 h-8 rounded-full bg-white/25 font-black flex items-center justify-center cursor-pointer">✕</button>
      </div>
      <div class="flex gap-2 px-4 pt-3 shrink-0">
        <button id="tab-treats" type="button" class="flex-1 py-2 rounded-2xl font-black text-xs sm:text-sm cursor-pointer ${
          this.activeTab === 'treats'
            ? 'bg-pink-500 text-white shadow-sm'
            : 'bg-pink-50 text-pink-700 border border-pink-200'
        }">🥕 おやつを あげる</button>
        <button id="tab-dressup" type="button" class="flex-1 py-2 rounded-2xl font-black text-xs sm:text-sm cursor-pointer ${
          this.activeTab === 'dressup'
            ? 'bg-purple-500 text-white shadow-sm'
            : 'bg-purple-50 text-purple-700 border border-purple-200'
        }">🎀 きせかえ</button>
      </div>
      <div class="scrollable-y overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
        ${
          this.activeTab === 'treats'
            ? TREATS.map((t) => {
                const count = save.treatsInventory[t.id] ?? 0;
                const canUse = count > 0 || (t.price > 0 && save.stars >= t.price);
                return `
                  <button type="button" data-treat-id="${t.id}" class="toy-btn text-left rounded-2xl p-3 border-2 ${
                    canUse
                      ? 'bg-white border-amber-200 hover:bg-amber-50 cursor-pointer'
                      : 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
                  } flex items-center gap-3">
                    <span class="text-3xl shrink-0">${t.icon}</span>
                    <div class="min-w-0 flex-1">
                      <div class="text-sm font-black text-slate-800">${t.name}</div>
                      <div class="text-[11px] font-bold text-slate-500 leading-snug">${t.desc}</div>
                      <div class="mt-1 text-xs font-black ${
                        count > 0 ? 'text-emerald-600' : 'text-amber-600'
                      }">
                        ${
                          count > 0
                            ? `もっている：${count}こ（あげる！）`
                            : t.price === 0
                              ? 'まちのクイズで ゲットしよう！'
                              : `⭐${t.price} で かって あげる！`
                        }
                      </div>
                    </div>
                  </button>
                `;
              }).join('')
            : ACCESSORIES.map((acc) => {
                const owned = save.ownedAccessories.includes(acc.id);
                const equipped = save.equippedAccessories.includes(acc.id);
                const canBuy = owned || save.stars >= acc.price;
                return `
                  <button type="button" data-acc-id="${acc.id}" class="toy-btn text-left rounded-2xl p-3 border-2 ${
                    equipped
                      ? 'bg-purple-100 border-purple-400 cursor-pointer'
                      : canBuy
                        ? 'bg-white border-purple-200 hover:bg-purple-50 cursor-pointer'
                        : 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed'
                  } flex items-center gap-3">
                    <span class="text-3xl shrink-0">${acc.icon}</span>
                    <div class="min-w-0 flex-1">
                      <div class="text-sm font-black text-slate-800">${acc.name}</div>
                      <div class="text-[11px] font-bold text-slate-500 leading-snug">${acc.desc}</div>
                      <div class="mt-1 text-xs font-black ${
                        equipped
                          ? 'text-purple-700'
                          : owned
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                      }">
                        ${
                          equipped
                            ? '✨ そうびちゅう！（タップではずす）'
                            : owned
                              ? 'もっているよ！（タップでつける）'
                              : `⭐${acc.price} で こうかん`
                        }
                      </div>
                    </div>
                  </button>
                `;
              }).join('')
        }
      </div>
    `;

    backdrop.appendChild(card);
    this.modalLayer.innerHTML = '';
    this.modalLayer.appendChild(backdrop);

    card.querySelector('#nk-drawer-close')!.addEventListener('click', () => this.closeDrawer());
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) this.closeDrawer();
    });

    card.querySelector('#tab-treats')!.addEventListener('click', () => {
      this.activeTab = 'treats';
      this.renderDrawer(save);
    });
    card.querySelector('#tab-dressup')!.addEventListener('click', () => {
      this.activeTab = 'dressup';
      this.renderDrawer(save);
    });

    card.querySelectorAll('[data-treat-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.treatId!;
        const treat = TREATS.find((t) => t.id === id);
        if (!treat) return;
        const ok = this.handlers.onGiveTreat(treat);
        if (ok) {
          this.closeDrawer();
        }
      });
    });

    card.querySelectorAll('[data-acc-id]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.accId as AccessoryId;
        this.handlers.onBuyOrToggleAccessory(id);
      });
    });
  }
}
