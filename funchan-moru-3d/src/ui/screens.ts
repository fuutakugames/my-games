import type { SaveData } from '../data/gameData';

export function renderTitleScreen(
  overlay: HTMLElement,
  save: SaveData,
  isMuted: boolean,
  handlers: {
    onStart: () => void;
    onOpenNakayoshi: () => void;
    onToggleMute: () => boolean;
  }
): void {
  const rankStars =
    save.bestRank > 0
      ? '★'.repeat(save.bestRank) + '☆'.repeat(3 - save.bestRank)
      : '☆☆☆';

  overlay.innerHTML = `
    <div class="pointer-events-auto fixed inset-0 flex flex-col justify-between p-4 safe-top safe-bottom bg-gradient-to-b from-sky-300/20 via-transparent to-pink-200/55">
      <div class="flex items-start justify-between gap-2">
        <div class="glass-card rounded-2xl px-3 py-1.5 border-2 border-white flex items-center gap-2">
          <img src="./assets/funchan-ref.jpg" alt="フンちゃん" class="w-9 h-9 rounded-full object-cover border-2 border-pink-300 shadow-xs" />
          <div>
            <div class="text-[10px] font-black text-pink-600">小学3年生 しゃかい</div>
            <div class="text-xs font-black text-slate-700">⭐ ${save.stars} / ${rankStars}</div>
          </div>
        </div>
        <button id="title-mute-btn" type="button" class="toy-btn w-11 h-11 rounded-full bg-white/95 border-2 border-sky-200 text-xl flex items-center justify-center cursor-pointer">
          ${isMuted ? '🔇' : '🔊'}
        </button>
      </div>

      <div class="flex flex-col items-center text-center mt-auto mb-2 space-y-3">
        <div class="glass-card animate-pop-in rounded-3xl px-5 py-3.5 border-4 border-white max-w-md w-full">
          <div class="text-xs font-black text-pink-500 tracking-wider">3D まちたんけん ＆ がくしゅうゲーム</div>
          <h1 class="text-xl sm:text-2xl font-black text-slate-800 leading-snug mt-0.5">
            フンちゃんと モルちゃんの<br />
            <span class="text-pink-600">3Dまちたんけん</span><ruby>大作戦<rt>だいさくせん</rt></ruby>！
          </h1>
          <p class="text-xs font-bold text-slate-600 mt-1.5">
            まちの 6つの エリアで クイズを といて、<br />
            ワルワルだんから モルちゃんを たすけだそう！
          </p>
        </div>

        <div class="flex flex-col sm:flex-row gap-2.5 w-full max-w-md">
          <button id="start-game-btn" type="button" class="toy-btn animate-pulse-soft flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-b from-pink-400 to-rose-500 text-white font-black text-lg tracking-wide cursor-pointer">
            🚀 ぼうけん スタート！
          </button>
          ${
            save.cleared
              ? `<button id="open-nakayoshi-btn" type="button" class="toy-btn py-3.5 px-5 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-400 text-white font-black text-base cursor-pointer">
                  🐹 なかよしひろば
                </button>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  overlay.querySelector('#start-game-btn')!.addEventListener('click', handlers.onStart);
  overlay.querySelector('#open-nakayoshi-btn')?.addEventListener('click', handlers.onOpenNakayoshi);
  overlay.querySelector('#title-mute-btn')!.addEventListener('click', () => {
    const m = handlers.onToggleMute();
    renderTitleScreen(overlay, save, m, handlers);
  });
}

export function renderOpeningStory(
  overlay: HTMLElement,
  onDone: () => void
): void {
  const slides = [
    {
      emoji: '😈🐹',
      title: 'たいへん！モルちゃんが さらわれた！',
      body: 'いたずらずきの「ワルワルだん」が、だいじな モルモットの モルちゃんを <ruby>北<rt>きた</rt></ruby>の おかの アジトに とじこめちゃった！',
      bg: 'from-purple-500 to-indigo-500',
    },
    {
      emoji: '🗺️✨',
      title: 'まちの 6つの いたずらを なおそう！',
      body: 'ワルワルだんは まちじゅうに いたずらを しかけたみたい。6つの エリアで しゃかいの クイズに こたえて「てがかり」を あつめよう！',
      bg: 'from-sky-400 to-cyan-500',
    },
    {
      emoji: '👆🏃‍♀️',
      title: 'かんたん タップで ぼうけんしよう！',
      body: 'いきたい ばしょや ひかる「！」マークを タップすると フンちゃんが はしるよ。みぎしたの ボタンで カメラも くるくる まわせるよ！',
      bg: 'from-pink-400 to-rose-500',
    },
  ];

  let idx = 0;

  const draw = () => {
    const s = slides[idx];
    overlay.innerHTML = `
      <div class="pointer-events-auto fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="glass-card animate-pop-in w-full max-w-md rounded-3xl border-4 border-white overflow-hidden">
          <div class="bg-gradient-to-r ${s.bg} py-5 text-center text-white">
            <div class="text-5xl animate-float-slow">${s.emoji}</div>
            <div class="text-xs font-black text-white/85 mt-1">ストーリー ${idx + 1} / ${slides.length}</div>
          </div>
          <div class="p-5 text-center space-y-3">
            <h2 class="text-lg font-black text-slate-800">${s.title}</h2>
            <p class="text-sm font-bold text-slate-600 leading-relaxed">${s.body}</p>
            <div class="flex gap-2.5 pt-2">
              <button id="op-skip-btn" type="button" class="px-4 py-3 rounded-2xl bg-slate-100 text-slate-600 font-black text-sm cursor-pointer">
                スキップ
              </button>
              <button id="op-next-btn" type="button" class="toy-btn flex-1 py-3 rounded-2xl bg-gradient-to-b from-pink-400 to-pink-500 text-white font-black text-base cursor-pointer">
                ${idx < slides.length - 1 ? 'つぎへ ▶' : 'さあ、しゅっぱつ！ 🌟'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    overlay.querySelector('#op-skip-btn')!.addEventListener('click', () => {
      overlay.innerHTML = '';
      onDone();
    });
    overlay.querySelector('#op-next-btn')!.addEventListener('click', () => {
      if (idx < slides.length - 1) {
        idx += 1;
        draw();
      } else {
        overlay.innerHTML = '';
        onDone();
      }
    });
  };

  draw();
}

export function renderClearScreen(
  overlay: HTMLElement,
  earnedStars: number,
  rank: number,
  firstTryCount: number,
  handlers: {
    onGoNakayoshi: () => void;
    onReplay: () => void;
  }
): void {
  const starStr = '⭐'.repeat(rank) + '☆'.repeat(3 - rank);
  overlay.innerHTML = `
    <div class="pointer-events-auto fixed inset-0 flex flex-col justify-end sm:justify-center items-center p-4 bg-gradient-to-t from-pink-200/75 via-transparent to-transparent">
      <div class="glass-card animate-pop-in w-full max-w-md rounded-3xl border-4 border-white p-5 text-center space-y-3">
        <div class="text-xs font-black text-pink-500">🎉 モルちゃん 救出だいせいこう！ 🎉</div>
        <h2 class="text-2xl font-black text-slate-800">おめでとう！フンちゃん！</h2>
        <div class="text-3xl tracking-widest">${starStr}</div>
        <div class="grid grid-cols-2 gap-2 bg-amber-50 rounded-2xl p-3 border border-amber-200">
          <div>
            <div class="text-[11px] font-bold text-slate-500">ゲットした スター</div>
            <div class="text-xl font-black text-amber-600">+${earnedStars} ⭐</div>
          </div>
          <div>
            <div class="text-[11px] font-bold text-slate-500">いっぱつ 正解</div>
            <div class="text-xl font-black text-emerald-600">${firstTryCount} もん</div>
          </div>
        </div>
        <p class="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed">
          モルちゃんが よろこんで「ぷいぷい♪」って ないているよ！<br />
          「なかよしひろば」で おやつや きせかえを たのしもう！
        </p>
        <div class="flex flex-col gap-2 pt-1">
          <button id="clear-nakayoshi-btn" type="button" class="toy-btn w-full py-3.5 rounded-2xl bg-gradient-to-b from-pink-400 to-rose-500 text-white font-black text-base cursor-pointer">
            🐹 モルちゃんの なかよしひろばへ！
          </button>
          <button id="clear-replay-btn" type="button" class="toy-btn w-full py-2.5 rounded-2xl bg-white border-2 border-sky-200 text-sky-700 font-black text-sm cursor-pointer">
            🔄 もういっかい まちたんけんする
          </button>
        </div>
      </div>
    </div>
  `;

  overlay.querySelector('#clear-nakayoshi-btn')!.addEventListener('click', handlers.onGoNakayoshi);
  overlay.querySelector('#clear-replay-btn')!.addEventListener('click', handlers.onReplay);
}
