/** 직접 등록한 기호. 이 브라우저에 보관한다 */
export const SYMBOL_FAVORITES_KEY = 'admin-blog-symbol-favorites';
/** 기호 하나의 최대 글자 수. 기호·짧은 문구용이다 */
export const FAVORITE_MAX_LENGTH = 10;

/**
 * 입력한 기호를 등록한다. 띄어쓰기나 쉼표로 나누면 여러 개를 한 번에 등록한다.
 * 비었거나 이미 있는 것은 건너뛴다
 */
export const addFavorites = (favorites: string[], text: string) => {
  const next = [...favorites];
  for (const item of text.split(/[\s,]+/)) {
    const symbol = item.slice(0, FAVORITE_MAX_LENGTH);
    if (symbol && !next.includes(symbol)) next.push(symbol);
  }
  return next;
};

export const removeFavorite = (favorites: string[], symbol: string) =>
  favorites.filter((item) => item !== symbol);

export const readFavorites = (): string[] => {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(SYMBOL_FAVORITES_KEY) ?? '[]',
    );
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
};

export const writeFavorites = (favorites: string[]) => {
  try {
    localStorage.setItem(SYMBOL_FAVORITES_KEY, JSON.stringify(favorites));
  } catch {
    // 저장소가 꽉 찼거나 막혀 있으면 이번 화면에서만 쓴다
  }
};
