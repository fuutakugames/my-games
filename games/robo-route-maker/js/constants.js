export const GAME_STATES = {
  TITLE: 'TITLE',
  PLAYING: 'PLAYING',
  RUNNING: 'RUNNING',
  PAUSED: 'PAUSED',
  CLEAR: 'CLEAR',
  CUSTOMIZE: 'CUSTOMIZE',
};

export const DIRS = {
  up: { dx: 0, dy: -1, angle: -Math.PI / 2, label: 'うえ' },
  right: { dx: 1, dy: 0, angle: 0, label: 'みぎ' },
  down: { dx: 0, dy: 1, angle: Math.PI / 2, label: 'した' },
  left: { dx: -1, dy: 0, angle: Math.PI, label: 'ひだり' },
};

export const PART_ORDER = ['up', 'down', 'left', 'right', 'jump'];

export const PART_META = {
  up: {
    id: 'up',
    label: 'うえ',
    color: '#29B6F6',
    darkColor: '#0288D1',
    lightColor: '#B3E5FC',
  },
  down: {
    id: 'down',
    label: 'した',
    color: '#26C6DA',
    darkColor: '#0097A7',
    lightColor: '#B2EBF2',
  },
  left: {
    id: 'left',
    label: 'ひだり',
    color: '#FF7043',
    darkColor: '#D84315',
    lightColor: '#FFCCBC',
  },
  right: {
    id: 'right',
    label: 'みぎ',
    color: '#FFA726',
    darkColor: '#EF6C00',
    lightColor: '#FFE0B2',
  },
  jump: {
    id: 'jump',
    label: 'じゃんぷ',
    color: '#AB47BC',
    darkColor: '#7B1FA2',
    lightColor: '#E1BEE7',
  },
};

export const CUSTOM_PARTS = [
  {
    id: 'normal',
    name: 'のーまる',
    unlockStage: 0,
    unlockText: 'はじめから',
    voiceText: 'のーまる ろぼ！ げんき いっぱい！',
    accent: '#2196F3',
  },
  {
    id: 'drill',
    name: 'どりる',
    unlockStage: 2,
    unlockText: 'すてーじ 2で げっと',
    voiceText: 'どりる ぱーつ！ ぎゅいーん！ かっこいい！',
    accent: '#FF9800',
  },
  {
    id: 'propeller',
    name: 'ぷろぺら',
    unlockStage: 4,
    unlockText: 'すてーじ 4で げっと',
    voiceText: 'ぷろぺら ぱーつ！ ぶーん とべるよ！',
    accent: '#26C6DA',
  },
  {
    id: 'caterpillar',
    name: 'きゃたぴら',
    unlockStage: 6,
    unlockText: 'すてーじ 6で げっと',
    voiceText: 'きゃたぴら ぱーつ！ がっしり つよいぞ！',
    accent: '#66BB6A',
  },
  {
    id: 'rocket',
    name: 'ろけっと',
    unlockStage: 8,
    unlockText: 'すてーじ 8で げっと',
    voiceText: 'ろけっと ぱーつ！ ごーごー びゅーん！',
    accent: '#EF5350',
  },
];

export const STEP_DURATION = 0.55;
export const FAIL_RESET_DELAY = 0.8;
export const MAX_STEPS = 25;
export const HINT_FAIL_THRESHOLD = 3;
