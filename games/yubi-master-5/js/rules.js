/**
 * ゆびマスター！5（ファイブ）道場
 * コアルール（割り箸ゲーム mod 5）・分割・千日手・マッチ進行ロジック
 */

export const MAX_FINGERS = 5;
export const MAX_TURNS_PER_ROUND = 80;

/**
 * こうげき結果（mod 5）を計算する
 * @param {number} attackerFingers 1..4
 * @param {number} targetFingers 1..4
 * @returns {{ sum: number, result: number, isOut: boolean, isRollover: boolean }}
 */
export function calcAttack(attackerFingers, targetFingers) {
  const sum = attackerFingers + targetFingers;
  if (sum === MAX_FINGERS) {
    return { sum, result: 0, isOut: true, isRollover: false };
  }
  if (sum > MAX_FINGERS) {
    return { sum, result: sum - MAX_FINGERS, isOut: false, isRollover: true };
  }
  return { sum, result: sum, isOut: false, isRollover: false };
}

/**
 * 合法な「わける」候補をすべて返す
 * - 合計本数を変えない
 * - 新しい左右はどちらも 1..4 本（自分から片手を0にしない）
 * - 元と同一の組み合わせ・左右入れ替え（ミラー）を除外
 * - 同じマルチセットの重複候補を除外し、元の手の大小バランスに自然に合わせた配置を返す
 *
 * @param {[number, number]} hands [left, right]
 * @returns {Array<{ left: number, right: number, isRevive: boolean }>}
 */
export function getValidSplits(hands) {
  const [a, b] = hands;
  const total = a + b;
  if (total < 2 || total > 8) return [];

  const curLow = Math.min(a, b);
  const curHigh = Math.max(a, b);
  const isRevive = a === 0 || b === 0;
  const preferRightLarger = b >= a;

  const results = [];
  for (let low = 1; low <= 4; low++) {
    const high = total - low;
    if (high < low) break;
    if (high > 4) continue;
    // 元の配置と同じ・またはミラー（左右入れ替え）を除外
    if (low === curLow && high === curHigh) continue;

    // 元の多い側が引き続き多い側になるように配置（自然な移動感）
    const left = preferRightLarger ? low : high;
    const right = preferRightLarger ? high : low;
    results.push({ left, right, isRevive });
  }
  return results;
}

/**
 * 盤面の正規化キー（千日手判定・置換表用）
 * 左右の手は対称なので昇順ソートして正規化する
 */
export function getStateKey(playerHands, enemyHands, turn) {
  const p0 = Math.min(playerHands[0], playerHands[1]);
  const p1 = Math.max(playerHands[0], playerHands[1]);
  const e0 = Math.min(enemyHands[0], enemyHands[1]);
  const e1 = Math.max(enemyHands[0], enemyHands[1]);
  return `${p0},${p1}|${e0},${e1}|${turn === 'player' ? 'P' : 'E'}`;
}

/**
 * 勝敗チェック
 * @returns {'player' | 'enemy' | null}
 */
export function checkRoundWinner(playerHands, enemyHands) {
  if (enemyHands[0] === 0 && enemyHands[1] === 0) return 'player';
  if (playerHands[0] === 0 && playerHands[1] === 0) return 'enemy';
  return null;
}

/**
 * 合法手リストを生成する
 * @param {[number, number]} playerHands
 * @param {[number, number]} enemyHands
 * @param {'player' | 'enemy'} turn
 * @param {boolean} splitEnabled
 * @returns {Array<
 *   | { type: 'attack', from: 0|1, to: 0|1 }
 *   | { type: 'split', left: number, right: number, isRevive: boolean }
 * >}
 */
export function getLegalMoves(playerHands, enemyHands, turn, splitEnabled) {
  const actor = turn === 'player' ? playerHands : enemyHands;
  const target = turn === 'player' ? enemyHands : playerHands;
  const moves = [];

  for (let from = 0; from < 2; from++) {
    if (actor[from] <= 0) continue;
    for (let to = 0; to < 2; to++) {
      if (target[to] <= 0) continue;
      moves.push({ type: 'attack', from, to });
    }
  }

  if (splitEnabled) {
    const splits = getValidSplits(actor);
    for (const sp of splits) {
      moves.push({
        type: 'split',
        left: sp.left,
        right: sp.right,
        isRevive: sp.isRevive,
      });
    }
  }

  return moves;
}

/**
 * 盤面に1手を適用し、新しい状態を返す（純粋関数）
 */
export function applyMove(playerHands, enemyHands, turn, move) {
  const nextP = [playerHands[0], playerHands[1]];
  const nextE = [enemyHands[0], enemyHands[1]];
  let meta = {};

  if (move.type === 'attack') {
    if (turn === 'player') {
      const calc = calcAttack(nextP[move.from], nextE[move.to]);
      nextE[move.to] = calc.result;
      meta = calc;
    } else {
      const calc = calcAttack(nextE[move.from], nextP[move.to]);
      nextP[move.to] = calc.result;
      meta = calc;
    }
  } else if (move.type === 'split') {
    if (turn === 'player') {
      nextP[0] = move.left;
      nextP[1] = move.right;
    } else {
      nextE[0] = move.left;
      nextE[1] = move.right;
    }
    meta = { isRevive: !!move.isRevive };
  }

  const nextTurn = turn === 'player' ? 'enemy' : 'player';
  return {
    playerHands: nextP,
    enemyHands: nextE,
    turn: nextTurn,
    meta,
  };
}

/**
 * 1〜5回戦のルール仕様を返す
 * - 1回戦: 1本勝負 (1勝で勝ち)
 * - 2回戦: 2本勝負、1勝1敗でサドンデス延長 (計2勝で勝ち)
 * - 3回戦: 2本先取 (最大3戦)
 * - 4回戦: 4本勝負、2勝2敗でサドンデス延長 (計3勝で勝ち)
 * - 5回戦: 3本先取 (最大5戦)
 */
export function getMatchRule(totalRounds) {
  switch (totalRounds) {
    case 1:
      return {
        totalRounds: 1,
        targetWins: 1,
        hasSuddenDeath: false,
        suddenDeathScore: -1,
        label: '1かいせん',
        shortRule: '1本 勝負！',
      };
    case 2:
      return {
        totalRounds: 2,
        targetWins: 2,
        hasSuddenDeath: true,
        suddenDeathScore: 1,
        label: '2かいせん',
        shortRule: '2回勝負（1-1で ラスト1本！）',
      };
    case 3:
      return {
        totalRounds: 3,
        targetWins: 2,
        hasSuddenDeath: false,
        suddenDeathScore: -1,
        label: '3かいせん',
        shortRule: 'さきに 2勝で 勝ち！',
      };
    case 4:
      return {
        totalRounds: 4,
        targetWins: 3,
        hasSuddenDeath: true,
        suddenDeathScore: 2,
        label: '4かいせん',
        shortRule: '4回勝負（2-2で ラスト1本！）',
      };
    case 5:
    default:
      return {
        totalRounds: 5,
        targetWins: 3,
        hasSuddenDeath: false,
        suddenDeathScore: -1,
        label: '5かいせん',
        shortRule: 'さきに 3勝で 勝ち！',
      };
  }
}

/**
 * マッチの決着・サドンデス判定
 */
export function evaluateMatchStatus(totalRounds, playerWins, enemyWins) {
  const rule = getMatchRule(totalRounds);
  if (playerWins >= rule.targetWins) {
    return { finished: true, winner: 'player', isSuddenDeathNext: false };
  }
  if (enemyWins >= rule.targetWins) {
    return { finished: true, winner: 'enemy', isSuddenDeathNext: false };
  }
  const isSuddenDeathNext =
    rule.hasSuddenDeath &&
    playerWins === rule.suddenDeathScore &&
    enemyWins === rule.suddenDeathScore;
  return { finished: false, winner: null, isSuddenDeathNext };
}

/**
 * ラウンド開始時の先手を決める
 * 奇数ラウンド(1,3,5): プレイヤー先手
 * 偶数ラウンド(2,4): 相手先手
 * サドンデス延長: プレイヤー先手
 */
export function getRoundFirstTurn(roundNumber, isSuddenDeath = false) {
  if (isSuddenDeath) return 'player';
  return roundNumber % 2 === 1 ? 'player' : 'enemy';
}
