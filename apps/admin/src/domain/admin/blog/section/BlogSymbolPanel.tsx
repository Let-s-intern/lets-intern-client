import {
  addFavorites,
  readFavorites,
  removeFavorite,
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
 * 오른쪽 고정 패널 맨 위의 기호 카드. 직접 등록한 기호만 보이고, 누르면 커서 위치에 들어간다.
 * 등록한 기호는 이 브라우저에 보관한다
 */
const BlogSymbolPanel = ({ onInsert }: BlogSymbolPanelProps) => {
  const [favorites, setFavorites] = useState(readFavorites);
  const [editing, setEditing] = useState(false);
  const [input, setInput] = useState('');

  const updateFavorites = (next: string[]) => {
    setFavorites(next);
    writeFavorites(next);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    updateFavorites(addFavorites(favorites, input));
    setInput('');
  };

  return (
    <section className="rounded-md border border-neutral-80 bg-white px-4 py-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xsmall14 font-semibold text-neutral-0">기호</span>
        {favorites.length > 0 && (
          <button
            type="button"
            onClick={() => setEditing((prev) => !prev)}
            className="text-xsmall14 text-primary"
          >
            {editing ? '완료' : '편집'}
          </button>
        )}
      </div>

      {favorites.length > 0 ? (
        <div className="flex flex-wrap">
          {favorites.map((symbol) => (
            <button
              key={symbol}
              type="button"
              title={editing ? `${symbol} 지우기` : `${symbol} 넣기`}
              onMouseDown={keepEditorFocus}
              onClick={() =>
                editing
                  ? updateFavorites(removeFavorite(favorites, symbol))
                  : onInsert(symbol)
              }
              className="relative flex h-8 min-w-[2rem] items-center justify-center rounded-xs px-1 text-[20px] leading-none text-neutral-0 hover:bg-neutral-90"
            >
              {symbol}
              {editing && (
                <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-neutral-30 text-[10px] text-white">
                  ×
                </span>
              )}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-xxsmall12 text-neutral-50">
          자주 쓰는 기호를 아래에 등록하세요. 누르면 커서 위치에 들어갑니다.
        </p>
      )}

      <form onSubmit={handleAdd} className="mt-2 flex gap-1">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="➊ ➋ ✅ 띄어 써서 여러 개"
          aria-label="등록할 기호"
          className="min-w-0 flex-1 rounded-xs border border-neutral-80 px-2 py-1 text-xsmall14 outline-none focus:border-primary"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xs bg-primary px-3 text-xsmall14 text-white"
        >
          등록
        </button>
      </form>
    </section>
  );
};

export default BlogSymbolPanel;
