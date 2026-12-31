import type { PresentedQuiz } from '../data/quizzes';
import { MAP_SYMBOLS } from '../data/mapSymbols';

export interface QuizModalOptions {
  headerTitle: string;
  headerBadge: string;
  headerColor: string;
  subtitle?: string;
  presented: PresentedQuiz;
  combo: number;
  isBoss?: boolean;
  bossStep?: number;
  bossTotal?: number;
  onWrongAttempt: () => void;
  onCorrectSolved: (firstTry: boolean) => void;
  onContinue: () => void;
  onCancel?: () => void;
}

export function showQuizModal(
  container: HTMLElement,
  opts: QuizModalOptions
): () => void {
  const { presented } = opts;
  const q = presented.question;
  let attempts = 0;
  let solved = false;

  const backdrop = document.createElement('div');
  backdrop.id = 'quiz-modal-backdrop';
  backdrop.className =
    'pointer-events-auto fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 z-30';

  const card = document.createElement('div');
  card.className =
    'glass-card animate-pop-in w-full max-w-lg max-h-[92dvh] rounded-3xl border-4 border-white flex flex-col overflow-hidden';

  // Header
  const header = document.createElement('div');
  header.className = 'px-4 py-3 text-white flex items-center justify-between gap-2 shrink-0';
  header.style.background = opts.headerColor;
  header.innerHTML = `
    <div class="flex items-center gap-2 min-w-0">
      <span class="text-xl shrink-0">${opts.headerBadge}</span>
      <div class="min-w-0">
        <div class="text-sm sm:text-base font-black leading-tight truncate">${opts.headerTitle}</div>
        ${
          opts.isBoss && opts.bossStep && opts.bossTotal
            ? `<div class="text-xs font-bold text-amber-200">⚡ ボス<ruby>戦<rt>せん</rt></ruby> ${opts.bossStep} / ${opts.bossTotal} もんめ！</div>`
            : opts.subtitle
              ? `<div class="text-[11px] font-bold text-white/90 truncate">${opts.subtitle}</div>`
              : ''
        }
      </div>
    </div>
    <div class="flex items-center gap-1.5 shrink-0">
      ${
        opts.combo > 0
          ? `<span class="px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 text-xs font-black">🔥 ${opts.combo}コンボ</span>`
          : ''
      }
      ${
        opts.onCancel
          ? `<button id="quiz-close-btn" type="button" class="w-8 h-8 rounded-full bg-white/25 hover:bg-white/35 text-white font-black text-base flex items-center justify-center cursor-pointer">✕</button>`
          : ''
      }
    </div>
  `;
  card.appendChild(header);

  // Scrollable body (touch-action: pan-y enabled!)
  const body = document.createElement('div');
  body.className = 'scrollable-y overflow-y-auto p-3.5 sm:p-4 space-y-3 flex-1';

  // Optional SVG Map Symbol
  if (q.symbol && MAP_SYMBOLS[q.symbol]) {
    const symBox = document.createElement('div');
    symBox.className =
      'flex flex-col items-center justify-center py-1.5 bg-amber-50/70 rounded-2xl border border-amber-200/70';
    symBox.innerHTML = MAP_SYMBOLS[q.symbol].svg;
    body.appendChild(symBox);
  }

  // Question box
  const qBox = document.createElement('div');
  qBox.className =
    'bg-white rounded-2xl p-3.5 border-2 border-amber-200/90 text-slate-800 text-[15px] sm:text-base font-bold leading-relaxed shadow-xs';
  qBox.innerHTML = q.question;
  body.appendChild(qBox);

  // Feedback / Hint banner area
  const feedbackArea = document.createElement('div');
  feedbackArea.className = 'hidden';
  body.appendChild(feedbackArea);

  // 4 Choice buttons
  const choicesWrap = document.createElement('div');
  choicesWrap.className = 'grid grid-cols-1 gap-2.5';
  const labels = ['A', 'B', 'C', 'D'];
  const choiceButtons: HTMLButtonElement[] = [];

  presented.shuffledChoices.forEach((choice, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.choiceIndex = String(idx);
    btn.dataset.correct = choice.isCorrect ? '1' : '0';
    btn.className =
      'toy-btn w-full text-left px-3.5 py-3 rounded-2xl bg-white hover:bg-amber-50 border-2 border-sky-200 text-slate-800 font-bold text-sm sm:text-[15px] leading-snug flex items-start gap-2.5 cursor-pointer';
    btn.innerHTML = `
      <span class="w-7 h-7 rounded-full bg-sky-500 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5">${labels[idx]}</span>
      <span class="flex-1">${choice.text}</span>
    `;

    btn.addEventListener('click', () => {
      if (solved || btn.disabled) return;
      attempts += 1;

      if (choice.isCorrect) {
        solved = true;
        const firstTry = attempts === 1;
        btn.className =
          'w-full text-left px-3.5 py-3 rounded-2xl bg-emerald-100 border-2 border-emerald-500 text-emerald-950 font-black text-sm sm:text-[15px] leading-snug flex items-start gap-2.5 shadow-sm';
        btn.querySelector('span')!.className =
          'w-7 h-7 rounded-full bg-emerald-500 text-white font-black text-sm flex items-center justify-center shrink-0 mt-0.5';
        btn.querySelector('span')!.textContent = '◎';

        choiceButtons.forEach((b) => {
          b.disabled = true;
          if (b !== btn) {
            b.classList.add('opacity-45');
          }
        });

        opts.onCorrectSolved(firstTry);

        feedbackArea.className =
          'animate-pop-in rounded-2xl p-3.5 bg-emerald-50 border-2 border-emerald-400 space-y-2';
        feedbackArea.innerHTML = `
          <div class="flex items-center justify-between gap-2">
            <div class="text-emerald-700 font-black text-base sm:text-lg">
              🌟 だいせいかい！${firstTry ? '（いっぱつクリア！）' : ''}
            </div>
            <span class="px-2.5 py-0.5 rounded-full bg-amber-300 text-amber-950 font-black text-xs">
              +${firstTry ? 30 + opts.combo * 5 : 15} ⭐
            </span>
          </div>
          <div class="text-slate-700 text-xs sm:text-sm font-bold leading-relaxed bg-white/85 rounded-xl p-2.5 border border-emerald-200">
            💡 <span class="text-emerald-800">ひとこと<ruby>解説<rt>かいせつ</rt></ruby>：</span>${q.explanation}
          </div>
        `;

        continueFooter.classList.remove('hidden');
        // Smooth scroll to bottom so continue button/explanation is always visible
        body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
      } else {
        // Gentle retry — never game over!
        btn.disabled = true;
        btn.className =
          'w-full text-left px-3.5 py-3 rounded-2xl bg-rose-50 border-2 border-rose-200 text-slate-400 font-bold text-sm sm:text-[15px] leading-snug flex items-start gap-2.5 opacity-70';
        btn.querySelector('span')!.className =
          'w-7 h-7 rounded-full bg-rose-300 text-white font-black text-xs flex items-center justify-center shrink-0 mt-0.5';
        btn.querySelector('span')!.textContent = '✕';

        opts.onWrongAttempt();

        feedbackArea.className =
          'animate-pop-in rounded-2xl p-3 bg-amber-50 border-2 border-amber-300 space-y-1';
        feedbackArea.innerHTML = `
          <div class="text-amber-800 font-black text-sm">
            💛 おしい！ヒントを 見て もういっかい チャレンジしよう！
          </div>
          <div class="text-slate-700 text-xs sm:text-sm font-bold leading-relaxed">
            🔍 ヒント：${q.hint}
          </div>
        `;
      }
    });

    choiceButtons.push(btn);
    choicesWrap.appendChild(btn);
  });

  body.appendChild(choicesWrap);
  card.appendChild(body);

  // Footer with Continue CTA (appears on correct answer)
  const continueFooter = document.createElement('div');
  continueFooter.className = 'hidden p-3 bg-amber-50/90 border-t border-amber-200 shrink-0';
  continueFooter.innerHTML = `
    <button id="quiz-continue-btn" type="button" class="toy-btn w-full py-3 rounded-2xl bg-gradient-to-b from-pink-400 to-pink-500 text-white font-black text-base sm:text-lg tracking-wide cursor-pointer">
      ${opts.isBoss && opts.bossStep && opts.bossTotal && opts.bossStep < opts.bossTotal ? 'つぎの もんだいへ！ ▶' : 'やったね！つぎへ すすむ ▶'}
    </button>
  `;
  card.appendChild(continueFooter);

  backdrop.appendChild(card);
  container.innerHTML = '';
  container.appendChild(backdrop);

  const cleanup = () => {
    if (backdrop.parentElement) {
      backdrop.parentElement.removeChild(backdrop);
    }
  };

  const closeBtn = card.querySelector('#quiz-close-btn');
  if (closeBtn && opts.onCancel) {
    closeBtn.addEventListener('click', () => {
      cleanup();
      opts.onCancel?.();
    });
  }

  const contBtn = card.querySelector('#quiz-continue-btn')!;
  contBtn.addEventListener('click', () => {
    cleanup();
    opts.onContinue();
  });

  return cleanup;
}
