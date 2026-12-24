import { Button } from '@mui/material';
import { ReactNode, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import RankControl from '@/domain/mentor/ui/RankControl';
import { moveToRank, swap } from '@/domain/mentor/utils/reorder';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import DisplayOrderAddDialog from './DisplayOrderAddDialog';
import {
  useDisplayOrderQuery,
  usePutDisplayOrder,
  type DisplayOrderCard,
  type DisplayOrderType,
} from './displayOrderApi';
import { getCardKey, getCardName, getCardStatus } from './displayOrderCard';

const toKeys = (cards: DisplayOrderCard[]) => cards.map(getCardKey).join(',');

const CardRow = ({
  card,
  left,
  right,
}: {
  card: DisplayOrderCard;
  left: ReactNode;
  right?: ReactNode;
}) => {
  const { name, detail } = getCardName(card);
  const status = getCardStatus(card);
  return (
    <li
      aria-label={name}
      className="flex items-center gap-4 border-b border-neutral-90 px-4 py-2 last:border-b-0"
    >
      <div className="w-36 shrink-0">{left}</div>
      {card.thumbnail ? (
        <img
          src={card.thumbnail}
          alt=""
          className="rounded h-9 w-12 shrink-0 object-cover"
        />
      ) : (
        <div className="rounded h-9 w-12 shrink-0 bg-neutral-90" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-neutral-10">
          {name}
          {status ? (
            <span className="ml-2 text-xs text-neutral-40">{status}</span>
          ) : null}
        </p>
        {detail ? (
          <p className="truncate text-xs text-neutral-40">{detail}</p>
        ) : null}
      </div>
      {right}
    </li>
  );
};

interface Props {
  type: DisplayOrderType;
  onDirtyChange: (isDirty: boolean) => void;
}

/** 유형 하나의 노출 순서. 「순서 저장」 을 눌러야 웹에 반영된다 */
export default function DisplayOrderEditor({ type, onDirtyChange }: Props) {
  const { snackbar } = useAdminSnackbar();
  const { data, isLoading, isError } = useDisplayOrderQuery(type);
  const { mutate: save, isPending: isSaving } = usePutDisplayOrder(type);

  const [cards, setCards] = useState<DisplayOrderCard[]>(
    data?.orderedList ?? [],
  );
  const [loadedData, setLoadedData] = useState(data);
  const [isAddOpen, setIsAddOpen] = useState(false);

  // 불러오거나 저장 뒤 다시 불러오면 서버 순서로 맞춘다
  if (data !== loadedData) {
    setLoadedData(data);
    setCards(data?.orderedList ?? []);
  }

  const isDirty = toKeys(cards) !== toKeys(data?.orderedList ?? []);
  useEffect(() => {
    onDirtyChange(isDirty);
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, onDirtyChange]);

  if (!data) {
    return (
      <p className="py-16 text-center text-xsmall14 text-neutral-40">
        {isLoading
          ? '불러오는 중...'
          : isError
            ? '목록을 불러오지 못했습니다.'
            : null}
      </p>
    );
  }

  const cardKeys = new Set(cards.map(getCardKey));
  const candidates = [...data.orderedList, ...data.restList].filter(
    (card) => !cardKeys.has(getCardKey(card)),
  );

  const handleSave = () =>
    save(cards, {
      onSuccess: () => snackbar('노출 순서를 저장했습니다.'),
      onError: (error) =>
        snackbar(
          (error as { message?: string }).message ??
            '노출 순서 저장에 실패했습니다.',
        ),
    });

  return (
    <div className="max-w-3xl">
      <div className="mb-3 flex justify-end gap-2">
        <Button variant="outlined" onClick={() => setIsAddOpen(true)}>
          카드 추가
        </Button>
        <Button
          variant="contained"
          disabled={!isDirty || isSaving}
          onClick={handleSave}
        >
          {isSaving ? '저장 중...' : '순서 저장'}
        </Button>
      </div>

      {data.pickList.length > 0 ? (
        <section className="mb-5">
          <p className="mb-2 text-xsmall14 text-neutral-40">
            렛커 픽은 늘 맨 앞에 나옵니다. 순서는{' '}
            <Link to="/mentors/pick" className="underline">
              렛커 픽 메뉴
            </Link>
            에서 바꿉니다.
          </p>
          <ul
            aria-label="렛커 픽"
            className="rounded-lg border border-neutral-80 bg-neutral-95"
          >
            {data.pickList.map((card, index) => (
              <CardRow
                key={getCardKey(card)}
                card={card}
                left={
                  <span className="text-xsmall14 text-neutral-40">
                    렛커 픽 {index + 1}
                  </span>
                }
              />
            ))}
          </ul>
        </section>
      ) : null}

      {cards.length === 0 ? (
        <p className="rounded-lg border border-neutral-80 py-16 text-center text-xsmall14 text-neutral-40">
          정한 순서가 없습니다. 카드 추가를 눌러 앞에 둘 카드를 골라 주세요.
        </p>
      ) : (
        <ul
          aria-label="정한 순서"
          className="rounded-lg border border-neutral-80"
        >
          {cards.map((card, index) => (
            <CardRow
              key={getCardKey(card)}
              card={card}
              left={
                <RankControl
                  rank={index + 1}
                  total={cards.length}
                  onRankChange={(rank) =>
                    setCards((prev) => moveToRank(prev, index, rank))
                  }
                  onMoveUp={() =>
                    setCards((prev) => swap(prev, index, index - 1))
                  }
                  onMoveDown={() =>
                    setCards((prev) => swap(prev, index, index + 1))
                  }
                />
              }
              right={
                <Button
                  size="small"
                  color="inherit"
                  onClick={() =>
                    setCards((prev) => prev.filter((_, i) => i !== index))
                  }
                >
                  빼기
                </Button>
              }
            />
          ))}
        </ul>
      )}

      {isAddOpen ? (
        <DisplayOrderAddDialog
          candidates={candidates}
          onClose={() => setIsAddOpen(false)}
          onAdd={(added) => {
            setCards((prev) => [...prev, ...added]);
            setIsAddOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
