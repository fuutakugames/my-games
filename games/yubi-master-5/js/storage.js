/**
 * ゆびマスター！5（ファイブ）道場
 * localStorage セーブ／ロード（try-catch 完全保護）
 */

import { DEFAULT_TITLE, TROPHIES } from './data.js';

const STORAGE_KEY = 'yubi_master_5_save_v1';

export function createDefaultSave() {
  return {
    coins: 0,
    unlockedDojoLevel: 1,
    clearedDojoLevels: [],
    settings: {
      splitEnabled: true,
      guideEnabled: true,
      muted: false,
    },
    freeConfig: {
      level: 1,
      rounds: 1,
    },
    owned: {
      hands: ['normal'],
      themes: ['wood_dojo'],
      effects: ['star_pop'],
      bgms: ['wa_pop'],
    },
    equipped: {
      hand: 'normal',
      theme: 'wood_dojo',
      effect: 'star_pop',
      bgm: 'wa_pop',
      title: DEFAULT_TITLE,
    },
    trophies: [],
    stats: {
      totalWins: 0,
      totalMatches: 0,
      currentStreak: 0,
      bestStreak: 0,
      exact5Count: 0,
      rolloverCount: 0,
      splitCount: 0,
      reviveWins: 0,
      noOutRoundWins: 0,
      perfectMatchWins: 0,
      fiveRoundWins: 0,
      noGuideWins: 0,
      clearedLevels: [],
      purchasedCount: 0,
    },
  };
}

export function loadSave() {
  const def = createDefaultSave();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return def;

    return {
      ...def,
      ...parsed,
      settings: { ...def.settings, ...(parsed.settings || {}) },
      freeConfig: { ...def.freeConfig, ...(parsed.freeConfig || {}) },
      owned: {
        hands: Array.isArray(parsed.owned?.hands) ? parsed.owned.hands : def.owned.hands,
        themes: Array.isArray(parsed.owned?.themes) ? parsed.owned.themes : def.owned.themes,
        effects: Array.isArray(parsed.owned?.effects) ? parsed.owned.effects : def.owned.effects,
        bgms: Array.isArray(parsed.owned?.bgms) ? parsed.owned.bgms : def.owned.bgms,
      },
      equipped: { ...def.equipped, ...(parsed.equipped || {}) },
      trophies: Array.isArray(parsed.trophies) ? parsed.trophies : [],
      clearedDojoLevels: Array.isArray(parsed.clearedDojoLevels) ? parsed.clearedDojoLevels : [],
      stats: {
        ...def.stats,
        ...(parsed.stats || {}),
        clearedLevels: Array.isArray(parsed.stats?.clearedLevels)
          ? parsed.stats.clearedLevels
          : [],
      },
    };
  } catch {
    return def;
  }
}

export function saveData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/**
 * 新規トロフィーの達成チェック＆コイン付与
 * @returns {Array<object>} 新たに獲得したトロフィー配列
 */
export function evaluateNewTrophies(save) {
  const newlyUnlocked = [];
  for (const t of TROPHIES) {
    if (save.trophies.includes(t.id)) continue;
    if (t.check(save.stats)) {
      save.trophies.push(t.id);
      save.coins += t.bonus;
      newlyUnlocked.push(t);
    }
  }
  return newlyUnlocked;
}
