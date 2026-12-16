import {
  addFavorites,
  readFavorites,
  removeFavorite,
  writeFavorites,
} from '@/domain/admin/blog/utils/symbolFavorites';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import {
  FormEvent,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

/** 넘칠 때 목록을 몇 벌 이어 붙여 끝과 처음이 이어지게 할지. 가운데 벌에 머물게 한다 */
const LOOP_COPIES = 3;

/** 첫 벌과 둘째 벌의 시작 위치 차이가 한 벌의 높이다 */
const oneCopyHeight = (list: HTMLDivElement) => {
  const first = list.children[0] as HTMLElement;
  const second = list.children[1] as HTMLElement;
  return second.offsetTop - first.offsetTop;
};

/**
 * 에디터 왼쪽의 기호 카드. 화면 아래쪽에 붙어 있고, 등록한 기호를 두 줄로 보여 준다.
 * 목록이 카드보다 길면 끝과 처음이 이어지게 반복해서 끝없이 스크롤된다.
 * 누르면 클립보드에 복사된다. 등록·삭제는 편집 모달에서 하고, 이 브라우저에 보관한다
 */
const BlogSymbolPanel = () => {
  const { snackbar: setSnackbar } = useAdminSnackbar();
  const [favorites, setFavorites] = useState(readFavorites);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const listRef = useRef<HTMLDivElement>(null);
  // 목록이 카드보다 길 때만 반복한다. 기호가 바뀌거나 창 크기가 바뀌면 다시 잰다
  const [looping, setLooping] = useState(false);

  useLayoutEffect(() => {
    setLooping(false);
    const onResize = () => setLooping(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [favorites]);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (!looping) {
      if (list.scrollHeight > list.clientHeight) setLooping(true);
      return;
    }
    // 가운데 벌에서 시작한다
    list.scrollTop = oneCopyHeight(list);
  }, [looping, favorites]);

  // 앞이나 뒤 벌로 넘어가면 한 벌만큼 되돌려, 보이는 내용은 그대로 두고 계속 이어지게 한다
  const handleScroll = useCallback(() => {
    const list = listRef.current;
    if (!list || !looping) return;
    const height = oneCopyHeight(list);
    if (list.scrollTop < height * 0.5) list.scrollTop += height;
    else if (list.scrollTop > height * 1.5) list.scrollTop -= height;
  }, [looping]);

  const updateFavorites = (next: string[]) => {
    setFavorites(next);
    writeFavorites(next);
  };

  const copy = async (symbol: string) => {
    try {
      await navigator.clipboard.writeText(symbol);
      setSnackbar(`${symbol} 복사됐습니다`);
    } catch {
      setSnackbar('복사하지 못했습니다. 다시 눌러 주세요.');
    }
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    updateFavorites(addFavorites(favorites, input));
    setInput('');
  };

  return (
    <section className="sticky bottom-4 flex max-h-[60vh] flex-col rounded-md border border-neutral-80 bg-white px-2 py-3">
      <span className="mb-2 px-1 text-xsmall14 font-semibold text-neutral-0">
        기호
      </span>

      {favorites.length > 0 ? (
        <div
          ref={listRef}
          onScroll={handleScroll}
          className="min-h-0 overflow-y-auto scrollbar-hide"
        >
          {Array.from({ length: looping ? LOOP_COPIES : 1 }, (_, index) => (
            <div key={index} className="grid grid-cols-2 gap-1 pb-1">
              {favorites.map((symbol) => (
                <button
                  key={symbol}
                  type="button"
                  title={`${symbol} 복사`}
                  onClick={() => copy(symbol)}
                  className="flex h-9 items-center justify-center truncate rounded-xs px-1 text-[20px] leading-none text-neutral-0 hover:bg-neutral-90"
                >
                  {symbol}
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <p className="px-1 text-xxsmall12 text-neutral-50">
          편집을 눌러 자주 쓰는 기호를 등록하세요. 누르면 복사됩니다.
        </p>
      )}

      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 rounded-xs border border-neutral-80 py-1 text-xsmall14 text-neutral-20 hover:bg-neutral-95"
      >
        편집
      </button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>기호 편집</DialogTitle>
        <DialogContent>
          <form onSubmit={handleAdd} className="flex gap-2 pt-1">
            <input
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="➊ ➋ ✅"
              aria-label="등록할 기호"
              className="min-w-0 flex-1 rounded-xs border border-neutral-80 px-3 py-2 text-xsmall16 outline-none focus:border-primary"
            />
            <Button type="submit" variant="contained">
              등록
            </Button>
          </form>
          <p className="mt-1 text-xxsmall12 text-neutral-50">
            띄어 쓰면 여러 개를 한 번에 등록합니다. 하나에 10자까지.
          </p>

          {favorites.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {favorites.map((symbol) => (
                <span
                  key={symbol}
                  className="flex items-center gap-1 rounded-xs border border-neutral-80 py-1 pl-2 pr-1 text-xsmall16 text-neutral-0"
                >
                  {symbol}
                  <button
                    type="button"
                    aria-label={`${symbol} 지우기`}
                    onClick={() =>
                      updateFavorites(removeFavorite(favorites, symbol))
                    }
                    className="flex h-5 w-5 items-center justify-center rounded-full text-xsmall14 text-neutral-40 hover:bg-neutral-90"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-xsmall14 text-neutral-50">
              아직 등록한 기호가 없습니다.
            </p>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setOpen(false)}>
            닫기
          </Button>
        </DialogActions>
      </Dialog>
    </section>
  );
};

export default BlogSymbolPanel;
