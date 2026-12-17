import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useState } from 'react';

import { useAdminUserMentorListQuery } from '@/api/mentor/mentor';

interface MentorPickerDialogProps {
  onClose: () => void;
  onPick: (mentorId: number) => void;
}

/**
 * 새 상품 만들기 — 상품이 아직 없는 멘토도 고를 수 있게 멘토 전체 목록에서 고른다.
 * 고르면 상품 설정 다이얼로그가 그 멘토로 열린다.
 */
const MentorPickerDialog = ({ onClose, onPick }: MentorPickerDialogProps) => {
  const [keyword, setKeyword] = useState('');
  const { data, isLoading } = useAdminUserMentorListQuery();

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
        <TextField
          label="멘토 이름·닉네임 검색"
          size="small"
          fullWidth
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <ul className="flex max-h-80 flex-col overflow-y-auto">
          {isLoading ? (
            <li className="py-4 text-center text-neutral-40">불러오는 중...</li>
          ) : mentors.length === 0 ? (
            <li className="py-4 text-center text-neutral-40">
              해당하는 멘토가 없습니다.
            </li>
          ) : (
            mentors.map((mentor) => (
              <li key={mentor.id}>
                <button
                  type="button"
                  onClick={() => onPick(mentor.id)}
                  className="rounded w-full px-2 py-2 text-left hover:bg-neutral-95"
                >
                  {mentor.name}
                  {mentor.nickname && (
                    <span className="ml-1 text-neutral-40">
                      ({mentor.nickname})
                    </span>
                  )}
                </button>
              </li>
            ))
          )}
        </ul>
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
