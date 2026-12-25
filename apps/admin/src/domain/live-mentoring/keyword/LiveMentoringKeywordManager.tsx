import { Button, IconButton, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';
import { FaEllipsisVertical } from 'react-icons/fa6';

import RankControl from '@/domain/mentor/ui/RankControl';
import { moveToRank, swap } from '@/domain/mentor/utils/reorder';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';

import {
  useCreateLiveMentoringKeyword,
  useDeleteLiveMentoringKeyword,
  useLiveMentoringKeywordsQuery,
  useUpdateKeywordMentorings,
  useUpdateLiveMentoringKeyword,
  useUpdateLiveMentoringKeywordOrder,
  type LiveMentoringKeyword,
} from './liveMentoringKeywordApi';
import KeywordMentoringDialog from './ui/KeywordMentoringDialog';
import KeywordTitleDialog from './ui/KeywordTitleDialog';

type OpenDialog =
  | { type: 'create' }
  | { type: 'rename'; keyword: LiveMentoringKeyword }
  | { type: 'mentorings'; keyword: LiveMentoringKeyword };

/** 1:1 LIVE 멘토링 목록 왼쪽 필터의 키워드 관리. 바꾸면 바로 저장된다 */
export default function LiveMentoringKeywordManager() {
  const { snackbar } = useAdminSnackbar();
  const { data, isLoading, isError } = useLiveMentoringKeywordsQuery();
  const createKeyword = useCreateLiveMentoringKeyword();
  const updateKeyword = useUpdateLiveMentoringKeyword();
  const deleteKeyword = useDeleteLiveMentoringKeyword();
  const updateOrder = useUpdateLiveMentoringKeywordOrder();
  const updateMentorings = useUpdateKeywordMentorings();

  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [menu, setMenu] = useState<{
    anchor: HTMLElement;
    keyword: LiveMentoringKeyword;
  } | null>(null);

  const keywords = data ?? [];

  const run = async (save: Promise<unknown>, done: string) => {
    try {
      await save;
      snackbar(done);
      setDialog(null);
    } catch (error) {
      snackbar(
        (error as { message?: string }).message ?? '저장에 실패했습니다.',
      );
    }
  };

  const saveOrder = (next: LiveMentoringKeyword[]) =>
    run(
      updateOrder.mutateAsync(next.map((keyword) => keyword.id)),
      '순서를 저장했습니다.',
    );

  const remove = (keyword: LiveMentoringKeyword) => {
    if (
      window.confirm(
        `'${keyword.title}' 키워드를 삭제할까요? 멘토링 ${keyword.liveMentoringIds.length}개와의 연결도 함께 지워집니다.`,
      )
    ) {
      void run(deleteKeyword.mutateAsync(keyword.id), '키워드를 삭제했습니다.');
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="mb-3 flex justify-end">
        <Button
          variant="contained"
          onClick={() => setDialog({ type: 'create' })}
        >
          키워드 추가
        </Button>
      </div>

      {isLoading || isError || keywords.length === 0 ? (
        <p className="rounded-lg border border-neutral-80 py-16 text-center text-xsmall14 text-neutral-40">
          {isLoading
            ? '불러오는 중...'
            : isError
              ? '키워드를 불러오지 못했습니다.'
              : '키워드가 없습니다.'}
        </p>
      ) : (
        <ul className="rounded-lg border border-neutral-80">
          {keywords.map((keyword, index) => (
            <li
              key={keyword.id}
              aria-label={keyword.title}
              className="flex items-center gap-4 border-b border-neutral-90 px-4 py-2 last:border-b-0"
            >
              <RankControl
                rank={index + 1}
                total={keywords.length}
                disabled={updateOrder.isPending}
                onRankChange={(rank) =>
                  saveOrder(moveToRank(keywords, index, rank))
                }
                onMoveUp={() => saveOrder(swap(keywords, index, index - 1))}
                onMoveDown={() => saveOrder(swap(keywords, index, index + 1))}
              />
              <span className="flex-1 text-sm text-neutral-10">
                {keyword.title}
                {keyword.isVisible ? null : (
                  <span className="ml-2 text-xs text-neutral-40">숨김</span>
                )}
              </span>
              <Button
                size="small"
                onClick={() => setDialog({ type: 'mentorings', keyword })}
              >
                멘토링 {keyword.liveMentoringIds.length}개
              </Button>
              <IconButton
                size="small"
                aria-label={`${keyword.title} 메뉴`}
                onClick={(e) => setMenu({ anchor: e.currentTarget, keyword })}
              >
                <FaEllipsisVertical />
              </IconButton>
            </li>
          ))}
        </ul>
      )}

      <Menu
        open={menu !== null}
        anchorEl={menu?.anchor}
        onClose={() => setMenu(null)}
      >
        <MenuItem
          onClick={() => {
            if (menu) setDialog({ type: 'rename', keyword: menu.keyword });
            setMenu(null);
          }}
        >
          이름 변경
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menu) {
              const { id, isVisible } = menu.keyword;
              void run(
                updateKeyword.mutateAsync({ id, isVisible: !isVisible }),
                isVisible ? '키워드를 숨겼습니다.' : '키워드를 노출합니다.',
              );
            }
            setMenu(null);
          }}
        >
          {menu?.keyword.isVisible === false ? '노출하기' : '숨기기'}
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menu) remove(menu.keyword);
            setMenu(null);
          }}
        >
          삭제
        </MenuItem>
      </Menu>

      {dialog?.type === 'create' ? (
        <KeywordTitleDialog
          heading="키워드 추가"
          isSaving={createKeyword.isPending}
          onClose={() => setDialog(null)}
          onSubmit={(title) =>
            run(createKeyword.mutateAsync(title), '키워드를 추가했습니다.')
          }
        />
      ) : null}
      {dialog?.type === 'rename' ? (
        <KeywordTitleDialog
          heading="이름 변경"
          initialTitle={dialog.keyword.title}
          isSaving={updateKeyword.isPending}
          onClose={() => setDialog(null)}
          onSubmit={(title) =>
            run(
              updateKeyword.mutateAsync({ id: dialog.keyword.id, title }),
              '이름을 바꿨습니다.',
            )
          }
        />
      ) : null}
      {dialog?.type === 'mentorings' ? (
        <KeywordMentoringDialog
          keyword={dialog.keyword}
          isSaving={updateMentorings.isPending}
          onClose={() => setDialog(null)}
          onSave={(liveMentoringIds) =>
            run(
              updateMentorings.mutateAsync({
                id: dialog.keyword.id,
                liveMentoringIds,
              }),
              '멘토링을 저장했습니다.',
            )
          }
        />
      ) : null}
    </div>
  );
}
