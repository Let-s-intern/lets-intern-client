import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useState } from 'react';

import { useMentorFeedbackSlotsQuery } from '@/api/feedback/feedback';
import type {
  FeedbackSlotStatus,
  FeedbackSlotVo,
} from '@/api/feedback/feedbackSchema';
import {
  useCreateAdminLiveMentoringSlotsMutation,
  useDeleteAdminLiveMentoringSlotsMutation,
} from '@/api/live-mentoring/liveMentoring';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import dayjs from '@/lib/dayjs';
import { errorMessage } from '../utils/errorMessage';
import { toSlotInputs } from './utils/slotRange';

/** 앞으로 보여 줄 기간. */
const RANGE_DAYS = 28;
const LOCAL_DATE_TIME = 'YYYY-MM-DDTHH:mm:ss';

const STATUS_LABELS: Record<FeedbackSlotStatus, string> = {
  OPEN: '열림',
  RESERVED: '예약됨',
  HELD: '결제 대기',
};

/** 슬롯을 날짜(`YYYY-MM-DD`)별로 묶는다. 날짜·시각 오름차순. */
const groupByDate = (slots: FeedbackSlotVo[]) => {
  const groups = new Map<string, FeedbackSlotVo[]>();
  [...slots]
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .forEach((slot) => {
      const date = slot.startDate.slice(0, 10);
      groups.set(date, [...(groups.get(date) ?? []), slot]);
    });
  return [...groups.entries()];
};

const timeRange = (slot: FeedbackSlotVo) =>
  `${slot.startDate.slice(11, 16)} ~ ${slot.endDate.slice(11, 16)}`;

interface AdminLiveMentoringSlotDialogProps {
  mentorId: number;
  mentorLabel: string;
  onClose: () => void;
}

/**
 * 멘토 대신 일정(30분 슬롯)을 열고 지우는 다이얼로그.
 *
 * 슬롯은 챌린지 라이브 피드백과 같은 목록이라 둘을 구분하지 않는다. 열린(OPEN) 슬롯만 지울 수 있고,
 * 예약·결제 대기 슬롯은 상태만 보여 준다. 예약 이동은 기존 「예약 일정 변경」을 쓴다.
 */
const AdminLiveMentoringSlotDialog = ({
  mentorId,
  mentorLabel,
  onClose,
}: AdminLiveMentoringSlotDialogProps) => {
  const { snackbar } = useAdminSnackbar();
  // 열 때 한 번 정한다. 렌더마다 바뀌면 조회 키가 바뀌어 다시 불러온다.
  const [range] = useState(() => {
    const today = dayjs().startOf('day');
    return {
      startDate: today.format(LOCAL_DATE_TIME),
      endDate: today.add(RANGE_DAYS, 'day').format(LOCAL_DATE_TIME),
    };
  });
  const [date, setDate] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number[]>([]);

  const { data: slots, isLoading } = useMentorFeedbackSlotsQuery(
    mentorId,
    range,
  );
  const { mutate: createSlots, isPending: isCreating } =
    useCreateAdminLiveMentoringSlotsMutation();
  const { mutate: deleteSlots, isPending: isDeleting } =
    useDeleteAdminLiveMentoringSlotsMutation();
  const busy = isCreating || isDeleting;

  const handleAdd = () => {
    const result = toSlotInputs(date, start, end);
    if ('error' in result) {
      setFormError(result.error);
      return;
    }
    setFormError(null);
    createSlots(
      { mentorId, slots: result.slots },
      {
        onSuccess: () => {
          snackbar(`일정 ${result.slots.length}개를 열었습니다.`);
          setStart('');
          setEnd('');
        },
        onError: (e) => snackbar(errorMessage(e)),
      },
    );
  };

  const handleDelete = () => {
    deleteSlots(
      { mentorId, slotIds: selected },
      {
        onSuccess: () => {
          snackbar(`일정 ${selected.length}개를 삭제했습니다.`);
          setSelected([]);
        },
        onError: (e) => snackbar(errorMessage(e)),
      },
    );
  };

  const toggleSelected = (slotId: number) =>
    setSelected((prev) =>
      prev.includes(slotId)
        ? prev.filter((id) => id !== slotId)
        : [...prev, slotId],
    );

  const groups = groupByDate(slots ?? []);

  return (
    <Dialog open onClose={busy ? undefined : onClose} maxWidth="sm" fullWidth>
      <DialogTitle className="text-base font-semibold">
        {mentorLabel} · 일정 관리
      </DialogTitle>
      <DialogContent className="flex flex-col gap-4 pt-2 text-sm">
        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-neutral-40">일정 열기</h3>
          <div className="flex flex-wrap items-start gap-2">
            <TextField
              label="날짜"
              type="date"
              size="small"
              value={date}
              disabled={busy}
              onChange={(e) => setDate(e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: range.startDate.slice(0, 10) },
              }}
            />
            <TextField
              label="시작"
              type="time"
              size="small"
              value={start}
              disabled={busy}
              onChange={(e) => setStart(e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { step: 1800 },
              }}
            />
            <TextField
              label="종료"
              type="time"
              size="small"
              value={end}
              disabled={busy}
              onChange={(e) => setEnd(e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { step: 1800 },
              }}
            />
            <Button variant="contained" disabled={busy} onClick={handleAdd}>
              추가
            </Button>
          </div>
          <p className="text-xs text-neutral-40">
            30분 단위로 나눠 엽니다. 챌린지 라이브 피드백과 같은 일정이라 겹치는
            시간은 열 수 없습니다.
          </p>
          {formError && <p className="text-xs text-red-500">{formError}</p>}
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-neutral-40">
            앞으로 {RANGE_DAYS}일 일정
          </h3>
          {isLoading ? (
            <p className="text-neutral-40">불러오는 중...</p>
          ) : groups.length === 0 ? (
            <p className="text-neutral-40">열린 일정이 없습니다.</p>
          ) : (
            <ul className="flex max-h-80 flex-col gap-3 overflow-y-auto">
              {groups.map(([day, daySlots]) => (
                <li key={day}>
                  <p className="mb-1 font-medium">
                    {dayjs(day).format('YYYY.MM.DD (dd)')}
                  </p>
                  <ul className="flex flex-col">
                    {daySlots.map((slot) => {
                      const isOpen = slot.status === 'OPEN';
                      return (
                        <li
                          key={slot.feedbackSlotId}
                          className="flex items-center gap-2"
                        >
                          <Checkbox
                            size="small"
                            disabled={!isOpen || busy}
                            checked={selected.includes(slot.feedbackSlotId)}
                            onChange={() => toggleSelected(slot.feedbackSlotId)}
                            inputProps={{ 'aria-label': timeRange(slot) }}
                          />
                          <span>{timeRange(slot)}</span>
                          <span
                            className={
                              isOpen ? 'text-primary' : 'text-neutral-40'
                            }
                          >
                            {STATUS_LABELS[slot.status]}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>
      </DialogContent>
      <DialogActions>
        <Button
          color="error"
          disabled={busy || selected.length === 0}
          onClick={handleDelete}
        >
          선택 삭제 ({selected.length})
        </Button>
        <Button onClick={onClose} disabled={busy} color="inherit">
          닫기
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AdminLiveMentoringSlotDialog;
