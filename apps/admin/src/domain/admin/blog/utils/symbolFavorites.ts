/** 블로그 본문에 자주 넣는 기호. 누르면 커서 위치에 들어간다 */
export const SYMBOL_GROUPS: { title: string; symbols: string[] }[] = [
  {
    title: '번호',
    symbols: [...'➊➋➌➍➎➏➐➑➒➓', ...'①②③④⑤⑥⑦⑧⑨⑩', ...'❶❷❸❹❺❻❼❽❾❿'],
  },
  { title: '화살표', symbols: [...'→←↑↓➜➔▶▷◀⇒↗↘'] },
  { title: '체크·도형', symbols: [...'✓✔☑✗✘●○◆◇■□▪★☆※'] },
  { title: '괄호·부호', symbols: [...'「」『』【】〈〉《》…·―'] },
  {
    title: '이모지',
    symbols: [
      '✅',
      '❌',
      '💡',
      '📌',
      '🔥',
      '✨',
      '⚡',
      '🎯',
      '📝',
      '👉',
      '⭐',
      '❗',
      '❓',
      '🙋',
    ],
  },
];

export const SYMBOL_FAVORITES_KEY = 'admin-blog-symbol-favorites';
export const DEFAULT_SYMBOL_FAVORITES = ['➊', '➋', '➌', '✔', '→', '💡'];
/** 즐겨찾기로 직접 등록할 수 있는 글자 수. 기호·짧은 문구용이다 */
export const FAVORITE_MAX_LENGTH = 10;

/** 있으면 빼고 없으면 끝에 더한다 */
export const toggleFavorite = (favorites: string[], symbol: string) =>
  favorites.includes(symbol)
    ? favorites.filter((item) => item !== symbol)
    : [...favorites, symbol];

/** 직접 입력한 기호·문구를 더한다. 비었거나 이미 있으면 그대로 둔다 */
export const addFavorite = (favorites: string[], text: string) => {
  const trimmed = text.trim().slice(0, FAVORITE_MAX_LENGTH);
  if (!trimmed || favorites.includes(trimmed)) return favorites;
  return [...favorites, trimmed];
};

export const readFavorites = (): string[] => {
  try {
    const raw = localStorage.getItem(SYMBOL_FAVORITES_KEY);
    if (raw === null) return DEFAULT_SYMBOL_FAVORITES;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : DEFAULT_SYMBOL_FAVORITES;
  } catch {
    return DEFAULT_SYMBOL_FAVORITES;
  }
};

export const writeFavorites = (favorites: string[]) => {
  try {
    localStorage.setItem(SYMBOL_FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // 저장소가 꽉 찼거나 막혀 있으면 이번 화면에서만 쓴다
  }
};
