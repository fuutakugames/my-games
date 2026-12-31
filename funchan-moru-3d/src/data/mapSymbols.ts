export type MapSymbolKey =
  | 'school'
  | 'post'
  | 'fire'
  | 'police'
  | 'hospital'
  | 'cityhall'
  | 'ricefield'
  | 'field'
  | 'orchard'
  | 'factory'
  | 'shrine'
  | 'temple'
  | 'compass';

export interface MapSymbolInfo {
  key: MapSymbolKey;
  label: string;
  svg: string;
}

const wrapSvg = (inner: string, bg = '#FFFDF7') =>
  `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" class="w-24 h-24 mx-auto drop-shadow-sm" role="img" aria-label="地図記号">
    <rect x="4" y="4" width="92" height="92" rx="18" fill="${bg}" stroke="#E7D8C9" stroke-width="3"/>
    ${inner}
  </svg>`;

export const MAP_SYMBOLS: Record<MapSymbolKey, MapSymbolInfo> = {
  // 小学校・中学校: 「文」
  school: {
    key: 'school',
    label: '小学校・中学校',
    svg: wrapSvg(`
      <g stroke="#1E293B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <line x1="50" y1="18" x2="50" y2="32"/>
        <line x1="24" y1="32" x2="76" y2="32"/>
        <path d="M34 32 C38 56 52 70 74 80"/>
        <path d="M66 32 C62 56 48 70 26 80"/>
      </g>
    `),
  },
  // 郵便局: 〒
  post: {
    key: 'post',
    label: '郵便局',
    svg: wrapSvg(`
      <g stroke="#DC2626" stroke-width="8" stroke-linecap="round" fill="none">
        <line x1="24" y1="26" x2="76" y2="26"/>
        <line x1="24" y1="43" x2="76" y2="43"/>
        <line x1="50" y1="43" x2="50" y2="80"/>
      </g>
    `),
  },
  // 消防署: さすまた（Y字の上が丸く開いた形）
  fire: {
    key: 'fire',
    label: '消防署',
    svg: wrapSvg(`
      <g stroke="#DC2626" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <path d="M28 24 C28 45 72 45 72 24"/>
        <line x1="50" y1="41" x2="50" y2="82"/>
      </g>
    `),
  },
  // 警察署: 丸の中に×
  police: {
    key: 'police',
    label: '警察署',
    svg: wrapSvg(`
      <g stroke="#1E293B" stroke-width="6.5" stroke-linecap="round" fill="none">
        <circle cx="50" cy="50" r="28"/>
        <line x1="30" y1="30" x2="70" y2="70"/>
        <line x1="70" y1="30" x2="30" y2="70"/>
      </g>
    `),
  },
  // 病院: 盾型の中に十字
  hospital: {
    key: 'hospital',
    label: '病院',
    svg: wrapSvg(`
      <g stroke="#1E293B" stroke-width="5.5" stroke-linejoin="round" fill="none">
        <path d="M26 22 H74 V54 L50 82 L26 54 Z"/>
      </g>
      <g stroke="#DC2626" stroke-width="7" stroke-linecap="round">
        <line x1="50" y1="34" x2="50" y2="64"/>
        <line x1="35" y1="49" x2="65" y2="49"/>
      </g>
    `),
  },
  // 市役所: 二重丸
  cityhall: {
    key: 'cityhall',
    label: '市役所',
    svg: wrapSvg(`
      <g stroke="#1E293B" stroke-width="6.5" fill="none">
        <circle cx="50" cy="50" r="28"/>
        <circle cx="50" cy="50" r="14"/>
      </g>
    `),
  },
  // 田: 短い縦線2本
  ricefield: {
    key: 'ricefield',
    label: '田',
    svg: wrapSvg(`
      <g stroke="#15803D" stroke-width="8" stroke-linecap="round">
        <line x1="39" y1="28" x2="39" y2="72"/>
        <line x1="61" y1="28" x2="61" y2="72"/>
      </g>
    `),
  },
  // 畑: V字形（くわの刃・二葉）
  field: {
    key: 'field',
    label: '畑',
    svg: wrapSvg(`
      <g stroke="#15803D" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <polyline points="26,32 50,74 74,32"/>
      </g>
    `),
  },
  // 果樹園: 丸の上に小さな軸
  orchard: {
    key: 'orchard',
    label: '果樹園',
    svg: wrapSvg(`
      <g stroke="#15803D" stroke-width="6.5" stroke-linecap="round" fill="none">
        <circle cx="50" cy="58" r="22"/>
        <path d="M50 36 C50 26 57 20 64 19"/>
      </g>
    `),
  },
  // 工場: 歯車型
  factory: {
    key: 'factory',
    label: '工場',
    svg: wrapSvg(`
      <g stroke="#1E293B" stroke-width="6" stroke-linecap="round" fill="none">
        <circle cx="50" cy="50" r="16"/>
        <line x1="50" y1="18" x2="50" y2="31"/>
        <line x1="50" y1="69" x2="50" y2="82"/>
        <line x1="18" y1="50" x2="31" y2="50"/>
        <line x1="69" y1="50" x2="82" y2="50"/>
        <line x1="27" y1="27" x2="37" y2="37"/>
        <line x1="63" y1="63" x2="73" y2="73"/>
        <line x1="73" y1="27" x2="63" y2="37"/>
        <line x1="37" y1="63" x2="27" y2="73"/>
      </g>
    `),
  },
  // 神社: 鳥居
  shrine: {
    key: 'shrine',
    label: '神社',
    svg: wrapSvg(`
      <g stroke="#B91C1C" stroke-width="6.5" stroke-linecap="round" fill="none">
        <path d="M20 28 Q50 34 80 28"/>
        <line x1="25" y1="43" x2="75" y2="43"/>
        <line x1="35" y1="31" x2="35" y2="80"/>
        <line x1="65" y1="31" x2="65" y2="80"/>
      </g>
    `),
  },
  // 寺院: 卍
  temple: {
    key: 'temple',
    label: '寺院',
    svg: wrapSvg(`
      <g stroke="#1E293B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none">
        <polyline points="24,26 50,26 50,74 76,74"/>
        <polyline points="74,24 74,50 26,50 26,76"/>
      </g>
    `),
  },
  // 方位磁針（北・東・南・西）
  compass: {
    key: 'compass',
    label: '方位じしん',
    svg: wrapSvg(
      `
      <g>
        <circle cx="50" cy="50" r="32" fill="#FFFFFF" stroke="#94A3B8" stroke-width="3"/>
        <polygon points="50,18 57,50 43,50" fill="#EF4444"/>
        <polygon points="50,82 57,50 43,50" fill="#CBD5E1"/>
        <circle cx="50" cy="50" r="4.5" fill="#1E293B"/>
        <text x="50" y="15" text-anchor="middle" font-size="13" font-weight="bold" fill="#DC2626">北</text>
        <text x="50" y="95" text-anchor="middle" font-size="12" font-weight="bold" fill="#475569">南</text>
        <text x="89" y="54" text-anchor="middle" font-size="12" font-weight="bold" fill="#475569">東</text>
        <text x="11" y="54" text-anchor="middle" font-size="12" font-weight="bold" fill="#475569">西</text>
      </g>
    `,
      '#F0F9FF'
    ),
  },
};
