export type QuizCategory =
  | 'map'
  | 'town'
  | 'supermarket'
  | 'farm'
  | 'factory'
  | 'safety'
  | 'boss';

export interface AreaDefinition {
  id: string;
  category: Exclude<QuizCategory, 'boss'>;
  name: string;
  nameHtml: string;
  shortName: string;
  x: number;
  z: number;
  spotX: number;
  spotZ: number;
  color: string;
  icon: string;
  clueId: string;
  clueName: string;
  clueIcon: string;
  clueDesc: string;
  mischiefText: string;
  solvedText: string;
  treatRewardId?: string;
}

export interface TreatItem {
  id: string;
  name: string;
  icon: string;
  price: number; // 0 = obtained as clue reward in town
  friendshipGain: number;
  desc: string;
  color: string;
}

export type AccessoryId =
  | 'pink_ribbon'
  | 'flower_crown'
  | 'mini_tiara'
  | 'star_glasses';

export interface AccessoryItem {
  id: AccessoryId;
  name: string;
  icon: string;
  price: number;
  desc: string;
}

export interface SaveData {
  bestStars: number;
  bestRank: number; // 0..3
  cleared: boolean;
  stars: number;
  friendshipPoints: number;
  ownedAccessories: AccessoryId[];
  equippedAccessories: AccessoryId[];
  treatsInventory: Record<string, number>;
  seenClues: string[];
  muted: boolean;
}

export const AREAS: AreaDefinition[] = [
  {
    id: 'school',
    category: 'map',
    name: '小学校とこうえん',
    nameHtml: '<ruby>小学校<rt>しょうがっこう</rt></ruby>とこうえん',
    shortName: '小学校',
    x: -22,
    z: 18,
    spotX: -16,
    spotZ: 15,
    color: '#F59E0B',
    icon: '🏫',
    clueId: 'clue_footprint',
    clueName: 'あしあとメモ',
    clueIcon: '🐾',
    clueDesc: 'ワルワルだんが きたの おかへ むかった <ruby>方位<rt>ほうい</rt></ruby>と あしあとが かかれた メモ！',
    mischiefText: 'こうていの <ruby>方位<rt>ほうい</rt></ruby>かんばんが くるくる まわされちゃった！',
    solvedText: 'かんばんが もとに もどったよ！あしあとメモを ゲット！',
  },
  {
    id: 'station',
    category: 'town',
    name: 'えきまえ広場',
    nameHtml: 'えきまえ<ruby>広場<rt>ひろば</rt></ruby>',
    shortName: 'えきまえ',
    x: 22,
    z: 18,
    spotX: 16,
    spotZ: 15,
    color: '#3B82F6',
    icon: '🚉',
    clueId: 'clue_compass',
    clueName: 'コンパスバッジ',
    clueIcon: '🧭',
    clueDesc: 'えきいんさんから もらった きらきら バッジ。まちの ようすが よくわかるよ！',
    mischiefText: 'えきまえの あんないばんが らくがき されて みんな こまっているよ！',
    solvedText: 'あんないばんが ピカピカに なったよ！コンパスバッジを ゲット！',
  },
  {
    id: 'supermarket',
    category: 'supermarket',
    name: 'ニコニコスーパー',
    nameHtml: 'ニコニコスーパー',
    shortName: 'スーパー',
    x: -24,
    z: -2,
    spotX: -17,
    spotZ: -2,
    color: '#EC4899',
    icon: '🛒',
    clueId: 'clue_carrot',
    clueName: 'あまいにんじん',
    clueIcon: '🥕',
    clueDesc: 'モルちゃんの だいこうぶつ！しんせんで あまい にんじんを てにいれたよ。',
    mischiefText: 'うりばの ねふだが バラバラに まぜられちゃったみたい！',
    solvedText: 'うりばが きれいに ならんだよ！あまいにんじんを ゲット！',
    treatRewardId: 'carrot',
  },
  {
    id: 'farm',
    category: 'farm',
    name: 'みどりの畑',
    nameHtml: 'みどりの<ruby>畑<rt>はたけ</rt></ruby>',
    shortName: '畑',
    x: 24,
    z: -2,
    spotX: 17,
    spotZ: -2,
    color: '#22C55E',
    icon: '🥬',
    clueId: 'clue_cabbage',
    clueName: 'しゃきしゃきキャベツ',
    clueIcon: '🥬',
    clueDesc: '<ruby>農家<rt>のうか</rt></ruby>の ひとが たいせつに そだてた みずみずしい キャベツ！',
    mischiefText: 'ビニールハウスの じょうろが かくされちゃったみたい！',
    solvedText: 'おやさいが げんきに なったよ！しゃきしゃきキャベツを ゲット！',
    treatRewardId: 'cabbage',
  },
  {
    id: 'factory',
    category: 'factory',
    name: 'ピカピカこうじょう',
    nameHtml: 'ピカピカ<ruby>工場<rt>こうじょう</rt></ruby>',
    shortName: 'こうじょう',
    x: -22,
    z: -20,
    spotX: -15,
    spotZ: -17,
    color: '#8B5CF6',
    icon: '🏭',
    clueId: 'clue_hay',
    clueName: 'ほしくさベッド',
    clueIcon: '🌾',
    clueDesc: 'ふわふわに <ruby>加工<rt>かこう</rt></ruby>された、モルちゃん せんようの いいかおりの ほしくさ！',
    mischiefText: '<ruby>工場<rt>こうじょう</rt></ruby>の ベルトコンベアの スイッチが いたずら されちゃった！',
    solvedText: 'きかいが げんきに うごきだしたよ！ほしくさベッドを ゲット！',
    treatRewardId: 'hay',
  },
  {
    id: 'safety',
    category: 'safety',
    name: 'しょうぼうしょ＆けいさつしょ',
    nameHtml: '<ruby>消防署<rt>しょうぼうしょ</rt></ruby>＆<ruby>警察署<rt>けいさつしょ</rt></ruby>',
    shortName: 'しょうぼう',
    x: 22,
    z: -20,
    spotX: 15,
    spotZ: -17,
    color: '#EF4444',
    icon: '🚒',
    clueId: 'clue_rescue',
    clueName: 'レスキューバッジ',
    clueIcon: '🛡️',
    clueDesc: 'まちを まもる ゆうきの あかし！アジトの バリアを とく さいごの カギに なるよ！',
    mischiefText: 'きんきゅう れんらくの ベルが ふういん されちゃった！',
    solvedText: 'まちの まもりが 復活したよ！レスキューバッジを ゲット！',
  },
];

export const BOSS_HIDEOUT = {
  x: 0,
  z: -29,
  spotX: 0,
  spotZ: -23,
  name: 'ワルワルだんのアジト',
  icon: '🏰',
};

export const TREATS: TreatItem[] = [
  {
    id: 'carrot',
    name: 'あまいにんじん',
    icon: '🥕',
    price: 0,
    friendshipGain: 18,
    desc: 'ニコニコスーパーで もらった、しゃきしゃき あまい にんじん！',
    color: '#FB923C',
  },
  {
    id: 'cabbage',
    name: 'しゃきしゃきキャベツ',
    icon: '🥬',
    price: 0,
    friendshipGain: 18,
    desc: 'みどりの畑で とれた、みずみずしい だいこうぶつ！',
    color: '#4ADE80',
  },
  {
    id: 'hay',
    name: 'ほしくさおやつ',
    icon: '🌾',
    price: 0,
    friendshipGain: 18,
    desc: 'ピカピカ工場の いいにおいの ほしくさ。もぐもぐ とまらない！',
    color: '#EAB308',
  },
  {
    id: 'strawberry',
    name: 'まっかないちご',
    icon: '🍓',
    price: 30,
    friendshipGain: 28,
    desc: 'あまずっぱくて とくべつな ごほうび いちご！',
    color: '#F43F5E',
  },
  {
    id: 'apple',
    name: 'シャキシャキりんご',
    icon: '🍎',
    price: 40,
    friendshipGain: 32,
    desc: 'みつが たっぷりの まっかな りんご！',
    color: '#EF4444',
  },
  {
    id: 'broccoli',
    name: 'もこもこブロッコリー',
    icon: '🥦',
    price: 50,
    friendshipGain: 38,
    desc: 'えいよう まんてん！モルちゃんが だいすきな ブロッコリー！',
    color: '#16A34A',
  },
];

export const ACCESSORIES: AccessoryItem[] = [
  {
    id: 'pink_ribbon',
    name: 'ピンクリボン',
    icon: '🎀',
    price: 40,
    desc: 'あたまの うえに つける かわいい おおきな ピンクリボン！',
  },
  {
    id: 'flower_crown',
    name: 'はなかんむり',
    icon: '🌸',
    price: 70,
    desc: 'カラフルな おはなが いっぱいの すてきな かんむり！',
  },
  {
    id: 'mini_tiara',
    name: 'ミニティアラ',
    icon: '👑',
    price: 110,
    desc: 'きらきら ほうせきが かがやく おひめさま ティアラ！',
  },
  {
    id: 'star_glasses',
    name: 'お星さまメガネ',
    icon: '👓',
    price: 90,
    desc: 'ほしのかたちの おしゃれな メガネ！とっても にあうよ！',
  },
];

export function getFriendshipLevel(points: number): {
  level: number;
  maxLevel: number;
  title: string;
  currentInLevel: number;
  neededForNext: number;
  isMax: boolean;
} {
  const thresholds = [0, 40, 100, 180, 280, 400];
  const titles = [
    'はじめまして',
    'なかよし',
    'とってもなかよし',
    '大のなかよし',
    'ずっとともだち',
    'さいこうのパートナー！',
  ];
  let level = 1;
  for (let i = 1; i < thresholds.length; i++) {
    if (points >= thresholds[i]) {
      level = i + 1;
    }
  }
  const maxLevel = thresholds.length;
  const isMax = level >= maxLevel;
  const prev = thresholds[level - 1];
  const next = isMax ? thresholds[maxLevel - 1] : thresholds[level];
  return {
    level,
    maxLevel,
    title: titles[level - 1],
    currentInLevel: isMax ? 100 : points - prev,
    neededForNext: isMax ? 100 : next - prev,
    isMax,
  };
}

const STORAGE_KEY = 'funchan_moru_3d_save_v1';

export function createDefaultSave(): SaveData {
  return {
    bestStars: 0,
    bestRank: 0,
    cleared: false,
    stars: 0,
    friendshipPoints: 0,
    ownedAccessories: [],
    equippedAccessories: [],
    treatsInventory: {
      carrot: 2,
      cabbage: 2,
      hay: 2,
    },
    seenClues: [],
    muted: false,
  };
}

export function loadSaveData(): SaveData {
  const fallback = createDefaultSave();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    return {
      ...fallback,
      ...parsed,
      ownedAccessories: Array.isArray(parsed.ownedAccessories)
        ? parsed.ownedAccessories
        : fallback.ownedAccessories,
      equippedAccessories: Array.isArray(parsed.equippedAccessories)
        ? parsed.equippedAccessories
        : fallback.equippedAccessories,
      treatsInventory:
        parsed.treatsInventory && typeof parsed.treatsInventory === 'object'
          ? { ...fallback.treatsInventory, ...parsed.treatsInventory }
          : fallback.treatsInventory,
      seenClues: Array.isArray(parsed.seenClues) ? parsed.seenClues : [],
    };
  } catch {
    return fallback;
  }
}

export function saveSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private mode errors safely
  }
}
