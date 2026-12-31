import { AREAS, TREATS, ACCESSORIES, type SaveData } from '../data/gameData';

export function showZukanModal(
  container: HTMLElement,
  solvedAreaIds: Set<string>,
  save: SaveData,
  onClose: () => void
): () => void {
  const backdrop = document.createElement('div');
  backdrop.id = 'zukan-modal-backdrop';
  backdrop.className =
    'pointer-events-auto fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-3 z-30';

  const card = document.createElement('div');
  card.className =
    'glass-card animate-pop-in w-full max-w-lg max-h-[88dvh] rounded-3xl border-4 border-white flex flex-col overflow-hidden';

  card.innerHTML = `
    <div class="px-4 py-3 bg-gradient-to-r from-amber-400 to-orange-400 text-white flex items-center justify-between shrink-0">
      <div class="font-black text-base sm:text-lg flex items-center gap-2">
        <span>📖</span>
        <span>てがかり ＆ おやつずかん</span>
      </div>
      <button id="zukan-close-btn" type="button" class="w-8 h-8 rounded-full bg-white/25 hover:bg-white/40 font-black text-base flex items-center justify-center cursor-pointer">✕</button>
    </div>
    <div class="scrollable-y overflow-y-auto p-4 space-y-4 flex-1">
      <div>
        <div class="text-xs font-black text-amber-700 mb-2 flex items-center justify-between">
          <span>🔍 あつめた てがかり（${solvedAreaIds.size} / ${AREAS.length}）</span>
          <span class="text-[11px] text-slate-500">6つ そろうと アジトへ いけるよ！</span>
        </div>
        <div class="grid grid-cols-2 gap-2.5">
          ${AREAS.map((area) => {
            const got = solvedAreaIds.has(area.id) || save.seenClues.includes(area.clueId);
            const activeThisRun = solvedAreaIds.has(area.id);
            return `
              <div class="rounded-2xl p-2.5 border-2 ${
                activeThisRun
                  ? 'bg-amber-50 border-amber-300'
                  : got
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-100/80 border-slate-200/80'
              }">
                <div class="flex items-center gap-2">
                  <span class="text-2xl ${got ? '' : 'grayscale opacity-35'}">${area.clueIcon}</span>
                  <div class="min-w-0">
                    <div class="text-xs font-black text-slate-800 truncate">${
                      got ? area.clueName : '？？？'
                    }</div>
                    <div class="text-[10px] font-bold text-slate-500 truncate">${area.icon} ${area.shortName}</div>
                  </div>
                </div>
                <p class="mt-1.5 text-[11px] font-bold text-slate-600 leading-snug">
                  ${got ? area.clueDesc : `${area.shortName}の いたずらを なおそう！`}
                </p>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div>
        <div class="text-xs font-black text-pink-700 mb-2">🥕 モルちゃんの おやつ（もっている かず）</div>
        <div class="grid grid-cols-3 gap-2">
          ${TREATS.map((t) => {
            const count = save.treatsInventory[t.id] ?? 0;
            return `
              <div class="rounded-2xl p-2 bg-white border-2 border-pink-100 text-center">
                <div class="text-2xl">${t.icon}</div>
                <div class="text-[11px] font-black text-slate-800 leading-tight mt-0.5">${t.name}</div>
                <div class="text-[11px] font-black text-pink-600 mt-0.5">${
                  t.price === 0 ? `${count}こ` : `⭐${t.price} / ${count}こ`
                }</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div>
        <div class="text-xs font-black text-purple-700 mb-2">🎀 きせかえ アイテム</div>
        <div class="grid grid-cols-2 gap-2">
          ${ACCESSORIES.map((acc) => {
            const owned = save.ownedAccessories.includes(acc.id);
            return `
              <div class="rounded-2xl p-2.5 border-2 ${
                owned ? 'bg-purple-50 border-purple-300' : 'bg-white border-slate-200'
              } flex items-center gap-2">
                <span class="text-2xl">${acc.icon}</span>
                <div class="min-w-0">
                  <div class="text-xs font-black text-slate-800 truncate">${acc.name}</div>
                  <div class="text-[10px] font-bold ${
                    owned ? 'text-purple-700' : 'text-amber-600'
                  }">${owned ? 'もっているよ！' : `⭐${acc.price} で こうかん`}</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  backdrop.appendChild(card);
  container.innerHTML = '';
  container.appendChild(backdrop);

  const cleanup = () => {
    if (backdrop.parentElement) backdrop.parentElement.removeChild(backdrop);
  };

  card.querySelector('#zukan-close-btn')!.addEventListener('click', () => {
    cleanup();
    onClose();
  });
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      cleanup();
      onClose();
    }
  });

  return cleanup;
}
