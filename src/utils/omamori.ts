import { BUDGET_OPTIONS } from '../data/spots';
import { OmamoriSpec, TagName } from '../types/travel';

const TAG_BIT: Record<TagName, number> = {
  '神社・お寺': 1,
  カフェ: 2,
  雑貨屋: 4,
  景色: 8,
  静かな場所: 16,
};

const TAG_CHAR: Record<TagName, string> = {
  '神社・お寺': '詣',
  カフェ: '憩',
  雑貨屋: '宝',
  景色: '望',
  静かな場所: '静',
};

const COLOR_NAMES = [
  '紅色', '柿色', '山吹色', '若草色', '萌黄色', '千歳緑',
  '浅葱色', '縹色', '藍色', '藤色', '躑躅色', '茜色',
];

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createOmamori(
  tags: TagName[],
  budget: number,
  timeIndex: number
): OmamoriSpec {
  const sortedTags = [...tags].sort((a, b) => TAG_BIT[a] - TAG_BIT[b]);
  const budIdx = Math.max(0, BUDGET_OPTIONS.indexOf(budget as (typeof BUDGET_OPTIONS)[number]));
  const seed =
    sortedTags.reduce((acc, t) => acc + TAG_BIT[t], 0) * 12 +
    budIdx * 3 +
    timeIndex +
    1;

  const rand = mulberry32(Math.imul(seed, 2654435761) >>> 0);
  const hue = rand() * 360;
  const hue2 = (hue + 40 + rand() * 120) % 360;

  const chars = sortedTags.map((t) => TAG_CHAR[t]).slice(0, 2);
  while (chars.length < 2) chars.push('旅');

  return {
    name: COLOR_NAMES[Math.floor(hue / 30)],
    base: `hsl(${hue | 0} ${(40 + rand() * 25) | 0}% ${(30 + rand() * 10) | 0}%)`,
    dark: `hsl(${hue | 0} 45% 18%)`,
    accent: `hsl(${hue2 | 0} 62% 60%)`,
    rim: `hsl(${hue | 0} 45% 85%)`,
    shapeIndex: Math.floor(rand() * 5),
    patternIndex: Math.floor(rand() * 5),
    chars: [chars[0], chars[1]],
    serialNo: String((seed * 97) % 10000).padStart(4, '0'),
  };
}
