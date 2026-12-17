import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';

import {
  useAdminLiveMentoringSettingsQuery,
  useCreateAdminLiveMentoringOpeningMutation,
} from '@/api/live-mentoring/liveMentoring';
import type { AdminLiveMentoring } from '@/api/live-mentoring/liveMentoringSchema';
import { CATEGORY_LABELS } from '../constants';
import { errorMessage } from '../utils/errorMessage';

interface ForceOpenDialogProps {
  row: AdminLiveMentoring;
  onClose: () => void;
  onOpened: () => void;
  /** 서버가 거절하면 그 메시지를 넘긴다. 알림은 표가 띄운다. */
  onFailed: (message: string) => void;
}

/**
 * 멘토 대신 개설(강제 개설) 확인 모달.
 *
 * 멘토의 현재 상품 설정 값을 그대로 담아 개설한다. 바꿀 것이 있으면 「상품 설정」에서 먼저 고친다.
 */
const ForceOpenDialog = ({
  row,
  onClose,
  onOpened,
  onFailed,
}: ForceOpenDialogProps) => {
  const { data: settings, isLoading } = useAdminLiveMentoringSettingsQuery(
    row.mentorId,
  );
  const { mutate: createOpening, isPending } =
    useCreateAdminLiveMentoringOpeningMutation();

  const isReady =
    !!settings?.title?.trim() &&
    settings.categories.length > 0 &&
    settings.durations.length > 0;

  const handleConfirm = () => {
    if (!settings || !isReady) return;
    createOpening(
      {
        mentorId: row.mentorId,
        settings: {
          title: settings.title ?? '',
          categories: settings.categories,
          durations: settings.durations,
          thumbnail: settings.thumbnail ?? null,
        },
      },
      { onSuccess: onOpened, onError: (e) => onFailed(errorMessage(e)) },
    );
  };

  const mentorLabel = row.mentorNickname ?? `멘토 #${row.mentorId}`;

  return (
    <Dialog
      open
      onClose={isPending ? undefined : onClose}
      maxWidth="xs"
      fullWidth
    >
      <DialogTitle className="text-base font-semibold">
        {mentorLabel} · 개설하기
      </DialogTitle>
      <DialogContent className="flex flex-col gap-2 text-sm text-neutral-700">
        <p>
          멘토 대신 지금 설정으로 개설합니다. 공개 리스트에 바로 올라갑니다.
        </p>
        {isLoading ? (
          <p className="text-neutral-40">설정을 불러오는 중...</p>
        ) : settings ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
            <dt className="text-neutral-40">상품명</dt>
            <dd>{settings.title ?? '-'}</dd>
            <dt className="text-neutral-40">카테고리</dt>
            <dd>
              {settings.categories
                .map((category) => CATEGORY_LABELS[category])
                .join(' · ') || '-'}
            </dd>
            <dt className="text-neutral-40">진행시간</dt>
            <dd>
              {settings.durations.map((d) => `${d}분`).join(' / ') || '-'}
            </dd>
          </dl>
        ) : null}
        {settings && !isReady && (
          <p className="text-xs text-red-500">
            상품명·카테고리·진행시간이 모두 있어야 개설할 수 있습니다. 「상품
            설정」에서 먼저 채워 주세요.
          </p>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isPending} color="inherit">
          취소
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={isPending || !isReady}
          variant="contained"
        >
          {isPending ? '처리 중...' : '개설하기'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ForceOpenDialog;
