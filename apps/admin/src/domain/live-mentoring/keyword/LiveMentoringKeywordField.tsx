import { Checkbox, FormControlLabel } from '@mui/material';

import { useAdminLiveMentoringDetailPageQuery } from '@/api/live-mentoring/liveMentoringDetailPage';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';

import {
  useLiveMentoringKeywordsQuery,
  useUpdateMentoringKeywords,
} from './liveMentoringKeywordApi';

/** 멘토 한 명의 멘토링에 붙일 목록 키워드. 체크하면 바로 저장한다 */
export default function LiveMentoringKeywordField({
  mentorId,
}: {
  mentorId: number;
}) {
  const { snackbar } = useAdminSnackbar();
  const { data: detail } = useAdminLiveMentoringDetailPageQuery(mentorId);
  const liveMentoringId = detail?.mentoring?.liveMentoringId;
  const { data: keywords } = useLiveMentoringKeywordsQuery();
  const { mutate, isPending } = useUpdateMentoringKeywords();

  if (!liveMentoringId || !keywords?.length) return null;

  const selectedIds = keywords
    .filter((keyword) => keyword.liveMentoringIds.includes(liveMentoringId))
    .map((keyword) => keyword.id);

  const toggle = (id: number) =>
    mutate(
      {
        liveMentoringId,
        keywordIds: selectedIds.includes(id)
          ? selectedIds.filter((v) => v !== id)
          : [...selectedIds, id],
      },
      { onError: () => snackbar('목록 키워드 저장에 실패했습니다.') },
    );

  return (
    <fieldset className="rounded-lg border border-neutral-80 px-4 py-3">
      <legend className="px-1 text-xsmall14 font-semibold">목록 키워드</legend>
      <p className="text-xs text-neutral-40">
        1:1 LIVE 멘토링 목록의 왼쪽 필터에 쓰입니다. 체크하면 바로 저장됩니다.
      </p>
      {keywords.map((keyword) => (
        <FormControlLabel
          key={keyword.id}
          disabled={isPending}
          control={
            <Checkbox
              size="small"
              checked={selectedIds.includes(keyword.id)}
              onChange={() => toggle(keyword.id)}
            />
          }
          label={keyword.isVisible ? keyword.title : `${keyword.title} (숨김)`}
        />
      ))}
    </fieldset>
  );
}
