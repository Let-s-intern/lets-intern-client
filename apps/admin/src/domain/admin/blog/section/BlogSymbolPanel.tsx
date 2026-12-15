import {
  FAVORITE_MAX_LENGTH,
  SYMBOL_GROUPS,
  addFavorite,
  readFavorites,
  toggleFavorite,
  writeFavorites,
} from '@/domain/admin/blog/utils/symbolFavorites';
import { FormEvent, MouseEvent, useState } from 'react';

interface BlogSymbolPanelProps {
  /** 커서 위치에 글자를 넣는다 */
  onInsert: (text: string) => void;
}

/** 누를 때 에디터의 커서·선택이 풀리지 않게 한다 */
const keepEditorFocus = (e: MouseEvent) => e.preventDefault();

/**
 * 에디터 왼쪽의 기호 넣기 패널. 누르면 커서 위치에 들어간다.
 * 편집 중에는 기호를 눌러 즐겨찾기에 넣고 빼며, 직접 입력해 등록할 수도 있다.
 * 즐겨찾기는 이 브라우저에 보관한다
 */
const BlogSymbolPanel = ({ onInsert }: BlogSymbolPanelProps) => {
  const [favorites, setFavorites] = useState(readFavorites);
  const [editing, setEditing] = useState(false);
  const [custom, setCustom] = useState('');

  const updateFavorites = (next: string[]) => {
    setFavorites(next);
    writeFavorites(next);
  };

  const handleSymbol = (symbol: string) => {
    if (editing) updateFavorites(toggleFavorite(favorites, symbol));
    else onInsert(symbol);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    updateFavorites(addFavorite(favorites, custom));
    setCustom('');
  };

  const symbolButton = (symbol: string, key: string) => {
    const isFavorite = favorites.includes(symbol);
    return (
      <button
        key={key}
        type="button"
        title={
          editing
            ? isFavorite
              ? '즐겨찾기에서 빼기'
              : '즐겨찾기에 넣기'
            : `${symbol} 넣기`
        }
        onMouseDown={keepEditorFocus}
        onClick={() => handleSymbol(symbol)}
        className={`flex h-8 min-w-[2rem] items-center justify-center rounded-xs px-1 text-[20px] leading-none text-neutral-0 hover:bg-neutral-90 ${
          editing && isFavorite ? 'bg-primary-10 ring-1 ring-primary' : ''
        }`}
      >
        {symbol}
      </button>
    );
  };

  return (
    <aside className="sticky top-4 flex max-h-[calc(100vh-2rem)] w-36 shrink-0 flex-col overflow-y-auto rounded-md border border-neutral-80 bg-white px-2 py-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xsmall14 font-semibold text-neutral-0">
          기호 넣기
        </span>
        <button
          type="button"
          onClick={() => setEditing((prev) => !prev)}
          className="text-xsmall14 text-primary"
        >
          {editing ? '완료' : '편집'}
        </button>
      </div>

      <section className="mb-3">
        <p className="mb-1 text-xxsmall12 text-neutral-40">즐겨찾기</p>
        {favorites.length > 0 ? (
          <div className="flex flex-wrap">
            {favorites.map((symbol) => symbolButton(symbol, `fav-${symbol}`))}
          </div>
        ) : (
          <p className="text-xxsmall12 text-neutral-50">
            편집을 눌러 기호를 고르세요
          </p>
        )}
        {editing && (
          <form onSubmit={handleAdd} className="mt-2 flex gap-1">
            <input
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              maxLength={FAVORITE_MAX_LENGTH}
              placeholder="직접 등록"
              aria-label="즐겨찾기에 직접 등록할 기호"
              className="min-w-0 flex-1 rounded-xs border border-neutral-80 px-2 py-1 text-xsmall14 outline-none focus:border-primary"
            />
            <button
              type="submit"
              className="shrink-0 rounded-xs bg-primary px-2 text-xsmall14 text-white"
            >
              추가
            </button>
          </form>
        )}
        {editing && (
          <p className="mt-1 text-xxsmall12 text-neutral-50">
            아래 기호를 누르면 즐겨찾기에 넣고 뺍니다
          </p>
        )}
      </section>

      {SYMBOL_GROUPS.map((group) => (
        <section key={group.title} className="mb-3 last:mb-0">
          <p className="mb-1 text-xxsmall12 text-neutral-40">{group.title}</p>
          <div className="flex flex-wrap">
            {group.symbols.map((symbol) =>
              symbolButton(symbol, `${group.title}-${symbol}`),
            )}
          </div>
        </section>
      ))}
    </aside>
  );
};

export default BlogSymbolPanel;
