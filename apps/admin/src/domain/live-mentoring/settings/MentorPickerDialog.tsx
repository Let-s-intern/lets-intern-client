import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useState } from 'react';

import { useAdminLiveMentoringListQuery } from '@/api/live-mentoring/liveMentoring';
import { useAdminUserMentorListQuery } from '@/api/mentor/mentor';

/** 상품 보유 여부를 한 번에 보려고 상품 목록을 크게 받는다. 멘토당 상품은 하나다. */
const PRODUCT_LOOKUP_SIZE = 1000;

interface MentorPickerDialogProps {
  onClose: () => void;
  onPick: (mentorId: number) => void;
}

/**
 * 새 상품 만들기 — 상품이 아직 없는 멘토도 고를 수 있게 멘토 전체 목록에서 고른다.
 * 고르면 상품 설정 다이얼로그가 그 멘토로 열린다.
 *
 * 서버는 멘토당 상품을 하나만 둔다. 이미 상품이 있는 멘토를 고르면 새로 만들지 않고 기존 상품을
 * 덮어쓰므로, 표시를 붙이고 고를 때 한 번 알린다.
 */
const MentorPickerDialog = ({ onClose, onPick }: MentorPickerDialogProps) => {
  const [keyword, setKeyword] = useState('');
  const [confirmMentorId, setConfirmMentorId] = useState<number | null>(null);
  const { data, isLoading } = useAdminUserMentorListQuery();
  const { data: productData } = useAdminLiveMentoringListQuery({
    size: PRODUCT_LOOKUP_SIZE,
  });
  const productMentorIds = new Set(
    (productData?.liveMentoringList ?? []).map((item) => item.mentorId),
  );

  const kw = keyword.trim();
  const mentors = (data?.mentorList ?? []).filter(
    (mentor) =>
      !kw || mentor.name.includes(kw) || mentor.nickname?.includes(kw),
  );

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle className="text-base font-semibold">
        새 상품 만들기 · 멘토 선택
      </DialogTitle>
      <DialogContent className="flex flex-col gap-3 pt-2 text-sm">
        {confirmMentorId !== null ? (
          <div className="flex flex-col gap-3 py-2">
            <p>
              이미 상품이 있는 멘토입니다. 계속하면 새 상품을 만들지 않고 기존
              상품을 수정합니다.
            </p>
            <div className="flex justify-end gap-2">
              <Button color="inherit" onClick={() => setConfirmMentorId(null)}>
                돌아가기
              </Button>
              <Button
                variant="contained"
                onClick={() => onPick(confirmMentorId)}
              >
                기존 상품 수정
              </Button>
            </div>
          </div>
        ) : (
          <>
            <TextField
              label="멘토 이름·닉네임 검색"
              size="small"
              fullWidth
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <ul className="flex max-h-80 flex-col overflow-y-auto">
              {isLoading ? (
                <li className="py-4 text-center text-neutral-40">
                  불러오는 중...
                </li>
              ) : mentors.length === 0 ? (
                <li className="py-4 text-center text-neutral-40">
                  해당하는 멘토가 없습니다.
                </li>
              ) : (
                mentors.map((mentor) => (
                  <li key={mentor.id}>
                    <button
                      type="button"
                      onClick={() =>
                        productMentorIds.has(mentor.id)
                          ? setConfirmMentorId(mentor.id)
                          : onPick(mentor.id)
                      }
                      className="rounded w-full px-2 py-2 text-left hover:bg-neutral-95"
                    >
                      {mentor.name}
                      {mentor.nickname && (
                        <span className="ml-1 text-neutral-40">
                          ({mentor.nickname})
                        </span>
                      )}
                      {productMentorIds.has(mentor.id) && (
                        <span className="rounded ml-2 bg-neutral-90 px-1.5 py-0.5 text-xs text-neutral-30">
                          상품 있음
                        </span>
                      )}
                    </button>
                  </li>
                ))
              )}
            </ul>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          취소
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default MentorPickerDialog;
