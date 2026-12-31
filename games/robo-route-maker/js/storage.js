const STORAGE_KEY = 'gacchan_robo_route_maker_v1';

const DEFAULT_SAVE = {
  clearedStages: {}, // { [stageId]: { stars: number } }
  unlockedParts: ['normal'],
  equippedPart: 'normal',
  muted: false,
  lastStageId: 1,
};

export function loadSaveData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredCloneSafe(DEFAULT_SAVE);
    }
    const parsed = JSON.parse(raw);
    const unlocked = Array.isArray(parsed.unlockedParts)
      ? Array.from(new Set(['normal', ...parsed.unlockedParts]))
      : ['normal'];
    const equipped = unlocked.includes(parsed.equippedPart)
      ? parsed.equippedPart
      : 'normal';

    return {
      clearedStages:
        parsed.clearedStages && typeof parsed.clearedStages === 'object'
          ? parsed.clearedStages
          : {},
      unlockedParts: unlocked,
      equippedPart: equipped,
      muted: Boolean(parsed.muted),
      lastStageId:
        typeof parsed.lastStageId === 'number' &&
        parsed.lastStageId >= 1 &&
        parsed.lastStageId <= 10
          ? parsed.lastStageId
          : 1,
    };
  } catch {
    return structuredCloneSafe(DEFAULT_SAVE);
  }
}

export function persistSaveData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

function structuredCloneSafe(obj) {
  return JSON.parse(JSON.stringify(obj));
}
