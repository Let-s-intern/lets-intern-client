import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { useMemo, useState } from 'react';

import { useMentorFeedbackSlotsQuery } from '@/api/feedback/feedback';
import {
  useCreateAdminLiveMentoringSlotsMutation,
  useDeleteAdminLiveMentoringSlotsMutation,
} from '@/api/live-mentoring/liveMentoring';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import dayjs from '@/lib/dayjs';
import SlotWeekGrid from './ui/SlotWeekGrid';
import {
  indexSlotsByKey,
  reconcileChanges,
  setCellOpen,
  toSaveRequest,
  toWeekDates,
  toWeekRange,
  toWeekStart,
  type CellKey,
  type SlotChanges,
} from './utils/slotGrid';

/** 저장 실패 안내. 서버 `FeedbackErrorCode` 를 키로 쓴다. 공용 axios 가 `code` 를 에러 최상위에 올려 준다. */
const SAVE_ERROR_MESSAGES: Record<string, string> = {
  CONFLICT_FEEDBACK_SLOT:
    '이미 열린 시간이 있습니다. 최신 일정을 다시 불러왔으니 확인 후 다시 저장해 주세요.',
  RESERVED_FEEDBACK_SLOT:
    '예약된 일정은 닫을 수 없습니다. 최신 일정을 다시 불러왔습니다.',
  FEEDBACK_SLOT_NOT_FOUND:
    '이미 삭제된 일정입니다. 최신 일정을 다시 불러왔습니다.',
};

const saveErrorMessage = (error: unknown) => {
  const apiError = error as { code?: string; message?: string } | null;
  const code = apiError?.code;
  return (
    (code && SAVE_ERROR_MESSAGES[code]) ||
    apiError?.message ||
    '일정을 저장하지 못했습니다.'
  );
};

interface AdminLiveMentoringSlotDialogProps {
  mentorId: number;
  mentorLabel: string;
  onClose: () => void;
}

/**
 * 멘토 대신 일정(30분 슬롯)을 주간 표에서 열고 닫는 다이얼로그.
 *
 * 칸을 누르거나 끌어서 고른 뒤 한 번에 저장한다. 추가분은 POST, 해제분은 DELETE 로 보낸다.
 * 슬롯은 챌린지 라이브 피드백과 같은 목록이다. 예약·결제 대기 슬롯은 보여 주기만 한다.
 */
const AdminLiveMentoringSlotDialog = ({
  mentorId,
  mentorLabel,
  onClose,
}: AdminLiveMentoringSlotDialogProps) => {
  const { snackbar } = useAdminSnackbar();
  const [weekStart, setWeekStart] = useState(() => toWeekStart(dayjs()));
  // 주를 옮겨도 남도록 날짜·시각 키로 둔다.
  const [changes, setChanges] = useState<SlotChanges>(() => new Map());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const slotsQuery = useMentorFeedbackSlotsQuery(
    mentorId,
    toWeekRange(weekStart),
  );
  const { mutateAsync: createSlots } =
    useCreateAdminLiveMentoringSlotsMutation();
  const { mutateAsync: deleteSlots } =
    useDeleteAdminLiveMentoringSlotsMutation();

  const slotsByKey = useMemo(
    () => indexSlotsByKey(slotsQuery.data ?? []),
    [slotsQuery.data],
  );
  // 보고 있는 주의 변경은 최신 슬롯에 맞춰 본다. 다시 읽은 뒤 의미 없어진 변경이 저장되지 않게.
  const visibleChanges = slotsQuery.data
    ? reconcileChanges(changes, slotsByKey, toWeekDates(weekStart))
    : changes;
  const changedCount = visibleChanges.size;

  const handlePaint = (key: CellKey, open: boolean) =>
    setChanges((prev) => setCellOpen(prev, key, open, slotsByKey.get(key)));

  const handleSave = async () => {
    const { creates, deletes } = toSaveRequest(visibleChanges);
    setSaveError(null);
    setSaving(true);
    try {
      // 추가를 먼저 보낸다. 순서를 고정해 실패 지점을 한 군데로 좁힌다.
      if (creates.length > 0) await createSlots({ mentorId, slots: creates });
      if (deletes.length > 0) await deleteSlots({ mentorId, slotIds: deletes });
      // 다시 읽은 뒤에 비워야 저장한 칸이 잠깐 원래대로 보이지 않는다.
      await slotsQuery.refetch();
      setChanges(new Map());
      snackbar('일정을 저장했습니다.');
    } catch (error) {
      // 화면의 슬롯이 낡아서 난 실패가 대부분이다. 고른 칸은 두고 최신 상태만 다시 읽는다.
      setSaveError(saveErrorMessage(error));
      slotsQuery.refetch();
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setChanges(new Map());
    setSaveError(null);
  };

  const handleClose = () => {
    if (saving) return;
    if (
      changedCount > 0 &&
      !window.confirm('저장하지 않은 변경사항이 있습니다. 닫을까요?')
    ) {
      return;
    }
    onClose();
  };

  return (
    <Dialog open onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle className="text-base font-semibold">
        {mentorLabel} · 일정 관리
      </DialogTitle>
      <DialogContent className="flex flex-col gap-3 pt-2 text-sm">
        <p className="text-xs text-neutral-40">
          칸을 누르거나 끌어서 30분 일정을 열고 닫은 뒤 저장하세요. 챌린지
          라이브 피드백과 같은 일정입니다.
        </p>
        {saveError && (
          <p
            role="alert"
            className="rounded bg-red-50 px-3 py-2 text-xs text-red-600"
          >
            {saveError}
          </p>
        )}
        {slotsQuery.isError && (
          <p className="text-xs text-red-600">일정을 불러오지 못했습니다.</p>
        )}
        <SlotWeekGrid
          weekStart={weekStart}
          onWeekChange={setWeekStart}
          slotsByKey={slotsByKey}
          changes={visibleChanges}
          disabled={saving || !slotsQuery.data}
          onPaint={handlePaint}
        />
      </DialogContent>
      {/* MUI 스타일이 tailwind 보다 뒤에 들어가 DialogActions 의 정렬을 덮으므로, 배치는 안쪽 div 가 맡는다 */}
      <DialogActions>
        <div className="flex w-full items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-3 text-xs text-neutral-40">
            <span className="flex items-center gap-1">
              <span className="h-3 w-3 bg-primary" />
              열림
            </span>
            <span className="flex items-center gap-1">
              <span className="h-3 w-3 bg-neutral-80" />
              예약·결제 대기
            </span>
            <span className="flex items-center gap-1">
              <span className="h-3 w-3 border border-neutral-80 bg-white opacity-40" />
              지난 시각
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs">변경사항 {changedCount}개</span>
            <Button
              color="inherit"
              disabled={saving || changedCount === 0}
              onClick={handleReset}
            >
              되돌리기
            </Button>
            <Button
              variant="contained"
              disabled={saving || changedCount === 0}
              onClick={handleSave}
            >
              저장
            </Button>
            <Button color="inherit" disabled={saving} onClick={handleClose}>
              닫기
            </Button>
          </div>
        </div>
      </DialogActions>
    </Dialog>
  );
};

export default AdminLiveMentoringSlotDialog;
