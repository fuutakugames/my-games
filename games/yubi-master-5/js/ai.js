/**
 * ゆびマスター！5（ファイブ）道場
 * Lv.1〜Lv.10 AI 探索エンジン（アルファベータ枝刈り＋置換表＋性格付け＋千日手回避）
 */

import {
  applyMove,
  calcAttack,
  checkRoundWinner,
  getLegalMoves,
  getStateKey,
} from './rules.js';

const INF = 100000;
const WIN_SCORE = 10000;

/**
 * 盤面評価関数（enemy＝AI視点でのスコア）
 */
function evaluateState(playerHands, enemyHands, turn, profile) {
  const winner = checkRoundWinner(playerHands, enemyHands);
  if (winner === 'enemy') return WIN_SCORE;
  if (winner === 'player') return -WIN_SCORE;

  const aiAlive = (enemyHands[0] > 0 ? 1 : 0) + (enemyHands[1] > 0 ? 1 : 0);
  const plAlive = (playerHands[0] > 0 ? 1 : 0) + (playerHands[1] > 0 ? 1 : 0);

  let score = (aiAlive - plAlive) * 210;

  // 次手で相手の手をぴったり5にできるチャンス数
  let aiExact5Chances = 0;
  let plExact5Chances = 0;
  for (let i = 0; i < 2; i++) {
    if (enemyHands[i] === 0) continue;
    for (let j = 0; j < 2; j++) {
      if (playerHands[j] === 0) continue;
      if (enemyHands[i] + playerHands[j] === 5) {
        aiExact5Chances++;
        plExact5Chances++;
      }
    }
  }

  // 手番を持っている側は「5にできるチャンス」を強く評価
  const attackW = profile.attackWeight || 1.0;
  const defenseW = profile.defenseWeight || 1.0;

  if (turn === 'enemy') {
    score += aiExact5Chances * 55 * attackW;
    score -= plExact5Chances * 25 * defenseW;
  } else {
    score += aiExact5Chances * 25 * attackW;
    score -= plExact5Chances * 55 * defenseW;
  }

  // 自分の両手が同じ数だと柔軟性が落ちるので微調整
  if (aiAlive === 2 && enemyHands[0] !== enemyHands[1]) {
    score += 12;
  }
  if (plAlive === 2 && playerHands[0] !== playerHands[1]) {
    score -= 10;
  }

  // 4本は1を足されると消えやすいので軽いリスク
  for (let i = 0; i < 2; i++) {
    if (enemyHands[i] === 4) score -= 12 * defenseW;
    if (playerHands[i] === 4) score += 10 * attackW;
  }

  return score;
}

/**
 * レベル別の探索設定と性格パラメータ
 */
function getLevelProfile(level) {
  switch (level) {
    case 1:
      return { depth: 1, randomRate: 0.75, useTT: false, splitBonus: 0, attackWeight: 0.8, defenseWeight: 0.6 };
    case 2:
      return { depth: 1, randomRate: 0.45, useTT: false, splitBonus: 5, attackWeight: 0.9, defenseWeight: 0.8 };
    case 3:
      return { depth: 1, randomRate: 0.12, useTT: false, splitBonus: 0, attackWeight: 1.4, defenseWeight: 0.8 };
    case 4:
      return { depth: 2, randomRate: 0.08, useTT: false, splitBonus: 48, attackWeight: 1.0, defenseWeight: 1.0 };
    case 5:
      return { depth: 3, randomRate: 0.05, useTT: false, splitBonus: 10, attackWeight: 0.9, defenseWeight: 1.5 };
    case 6:
      return { depth: 3, randomRate: 0.0, useTT: false, splitBonus: 0, attackWeight: 1.1, defenseWeight: 1.1 };
    case 7:
      return { depth: 4, randomRate: 0.0, useTT: true, splitBonus: 5, attackWeight: 1.15, defenseWeight: 1.15 };
    case 8:
      return { depth: 5, randomRate: 0.0, useTT: true, splitBonus: 0, attackWeight: 1.35, defenseWeight: 1.05 };
    case 9:
      return { depth: 6, randomRate: 0.0, useTT: true, splitBonus: 0, attackWeight: 1.1, defenseWeight: 1.2 };
    case 10:
    default:
      return { depth: 8, randomRate: 0.0, useTT: true, splitBonus: 0, attackWeight: 1.15, defenseWeight: 1.15 };
  }
}

/**
 * 手の並び替え（枝刈り高速化）
 * ぴったり5攻撃 → ふっかつ分割 → 通常攻撃 → 通常分割
 */
function orderMoves(moves, playerHands, enemyHands, turn) {
  const actor = turn === 'player' ? playerHands : enemyHands;
  const target = turn === 'player' ? enemyHands : playerHands;
  return moves.slice().sort((a, b) => {
    const scoreOf = (m) => {
      if (m.type === 'attack') {
        const res = calcAttack(actor[m.from], target[m.to]);
        if (res.isOut) return 100;
        if (res.isRollover) return 40;
        return 30;
      }
      return m.isRevive ? 65 : 15;
    };
    return scoreOf(b) - scoreOf(a);
  });
}

/**
 * アルファベータ探索（enemy最大化、player最小化）
 */
function alphabeta(
  playerHands,
  enemyHands,
  turn,
  depth,
  ply,
  alpha,
  beta,
  splitEnabled,
  profile,
  tt,
  pathSet
) {
  const winner = checkRoundWinner(playerHands, enemyHands);
  if (winner === 'enemy') return WIN_SCORE - ply * 10;
  if (winner === 'player') return -WIN_SCORE + ply * 10;

  if (depth <= 0) {
    return evaluateState(playerHands, enemyHands, turn, profile);
  }

  const stateKey = getStateKey(playerHands, enemyHands, turn);
  if (pathSet.has(stateKey)) {
    // 探索パス上の循環は引き分け相当（0）
    return 0;
  }

  const ttKey = `${stateKey}|${depth}`;
  if (profile.useTT && tt.has(ttKey)) {
    const entry = tt.get(ttKey);
    if (entry.flag === 'EXACT') return entry.value;
    if (entry.flag === 'LOWER' && entry.value > alpha) alpha = entry.value;
    else if (entry.flag === 'UPPER' && entry.value < beta) beta = entry.value;
    if (alpha >= beta) return entry.value;
  }

  const moves = orderMoves(
    getLegalMoves(playerHands, enemyHands, turn, splitEnabled),
    playerHands,
    enemyHands,
    turn
  );
  if (moves.length === 0) return 0;

  pathSet.add(stateKey);
  const origAlpha = alpha;
  const origBeta = beta;
  let bestVal;

  if (turn === 'enemy') {
    bestVal = -INF;
    for (const move of moves) {
      const next = applyMove(playerHands, enemyHands, turn, move);
      const val = alphabeta(
        next.playerHands,
        next.enemyHands,
        next.turn,
        depth - 1,
        ply + 1,
        alpha,
        beta,
        splitEnabled,
        profile,
        tt,
        pathSet
      );
      if (val > bestVal) bestVal = val;
      if (bestVal > alpha) alpha = bestVal;
      if (alpha >= beta) break;
    }
  } else {
    bestVal = INF;
    for (const move of moves) {
      const next = applyMove(playerHands, enemyHands, turn, move);
      const val = alphabeta(
        next.playerHands,
        next.enemyHands,
        next.turn,
        depth - 1,
        ply + 1,
        alpha,
        beta,
        splitEnabled,
        profile,
        tt,
        pathSet
      );
      if (val < bestVal) bestVal = val;
      if (bestVal < beta) beta = bestVal;
      if (alpha >= beta) break;
    }
  }

  pathSet.delete(stateKey);

  if (profile.useTT) {
    let flag = 'EXACT';
    if (bestVal <= origAlpha) flag = 'UPPER';
    else if (bestVal >= origBeta) flag = 'LOWER';
    tt.set(ttKey, { value: bestVal, flag });
  }

  return bestVal;
}

/**
 * 対称な攻撃手（自分の同じ本数の手から相手の同じ本数の手への重複）を整理しつつ、
 * すべての合法手から最善手を選ぶ
 *
 * @param {{
 *   playerHands: [number, number],
 *   enemyHands: [number, number],
 *   level: number,
 *   splitEnabled: boolean,
 *   historyCounts?: Record<string, number>,
 *   turn?: 'enemy' | 'player'
 * }} params
 */
export function chooseAIMove({
  playerHands,
  enemyHands,
  level = 5,
  splitEnabled = true,
  historyCounts = {},
  turn = 'enemy',
}) {
  // 汎用性のため player 側として AI を呼ぶ場合（自動対戦テスト用）は盤面を反転して解決する
  if (turn === 'player') {
    const swappedHistory = {};
    for (const [k, v] of Object.entries(historyCounts)) {
      const [pPart, ePart, tPart] = k.split('|');
      swappedHistory[`${ePart}|${pPart}|${tPart === 'P' ? 'E' : 'P'}`] = v;
    }
    return chooseAIMove({
      playerHands: enemyHands,
      enemyHands: playerHands,
      level,
      splitEnabled,
      historyCounts: swappedHistory,
      turn: 'enemy',
    });
  }

  const moves = getLegalMoves(playerHands, enemyHands, 'enemy', splitEnabled);
  if (moves.length === 0) return null;
  if (moves.length === 1) return moves[0];

  const profile = getLevelProfile(level);

  // 千日手になりそうな手（次状態で3回目の出現）を検出
  const nonRepMoves = moves.filter((m) => {
    const next = applyMove(playerHands, enemyHands, 'enemy', m);
    const key = getStateKey(next.playerHands, next.enemyHands, next.turn);
    return (historyCounts[key] || 0) < 2;
  });
  const candidateMoves = nonRepMoves.length > 0 ? nonRepMoves : moves;

  // 低レベル帯のランダム性（Lv.1〜Lv.5）
  if (profile.randomRate > 0 && Math.random() < profile.randomRate) {
    // Lv.3以上なら即勝ち手があれば見逃さない
    if (level >= 3) {
      for (const m of candidateMoves) {
        const next = applyMove(playerHands, enemyHands, 'enemy', m);
        if (checkRoundWinner(next.playerHands, next.enemyHands) === 'enemy') {
          return m;
        }
      }
    }
    return candidateMoves[Math.floor(Math.random() * candidateMoves.length)];
  }

  const tt = new Map();
  const rootKey = getStateKey(playerHands, enemyHands, 'enemy');
  const scored = [];

  for (const move of candidateMoves) {
    const next = applyMove(playerHands, enemyHands, 'enemy', move);
    const pathSet = new Set([rootKey]);
    let val = alphabeta(
      next.playerHands,
      next.enemyHands,
      next.turn,
      profile.depth - 1,
      1,
      -INF,
      INF,
      splitEnabled,
      profile,
      tt,
      pathSet
    );

    // 性格ボーナス（例：ぽんたの分割好き）
    if (move.type === 'split' && profile.splitBonus) {
      val += profile.splitBonus;
    }

    // 既に1回出た盤面に戻る手には軽いペナルティ（千日手予防）
    const nextKey = getStateKey(next.playerHands, next.enemyHands, next.turn);
    const seen = historyCounts[nextKey] || 0;
    if (seen >= 1 && val < WIN_SCORE - 500) {
      val -= seen * 60;
    }

    scored.push({ move, val });
  }

  scored.sort((a, b) => b.val - a.val);
  const bestVal = scored[0].val;

  // 同点最善手（またはほぼ同点）からランダム選択して毎回変化をつける
  const tolerance = level >= 8 ? 0 : level >= 5 ? 8 : 20;
  const topMoves = scored.filter((s) => s.val >= bestVal - tolerance);
  return topMoves[Math.floor(Math.random() * topMoves.length)].move;
}
