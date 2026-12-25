import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  TextField,
} from '@mui/material';
import { useState } from 'react';

import { useAdminLiveMentoringListQuery } from '@/api/live-mentoring/liveMentoring';

import type { LiveMentoringKeyword } from '../liveMentoringKeywordApi';

/** 상품 전체를 한 번에 받는다 (서버 최대 2000) */
const ALL_SIZE = 2000;

interface Props {
  keyword: LiveMentoringKeyword;
  isSaving: boolean;
  onClose: () => void;
  onSave: (liveMentoringIds: number[]) => void;
}

/** 키워드 하나에 붙일 멘토링을 한 번에 고른다 */
export default function KeywordMentoringDialog({
  keyword,
  isSaving,
  onClose,
  onSave,
}: Props) {
  const { data, isLoading, isError } = useAdminLiveMentoringListQuery({
    size: ALL_SIZE,
  });
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState(keyword.liveMentoringIds);

  const normalized = search.trim().toLowerCase();
  const mentorings = (data?.liveMentoringList ?? []).filter((mentoring) =>
    [mentoring.mentorNickname, mentoring.title].some((value) =>
      (value ?? '').toLowerCase().includes(normalized),
    ),
  );

  const toggle = (id: number) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id],
    );

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle className="text-base font-semibold">
        {keyword.title} 멘토링 선택
      </DialogTitle>
      <DialogContent>
        <TextField
          size="small"
          fullWidth
          className="mt-2"
          placeholder="멘토 닉네임·제목 검색"
          inputProps={{ 'aria-label': '멘토 닉네임·제목 검색' }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {isLoading || isError || mentorings.length === 0 ? (
          <p className="py-6 text-xsmall14 text-neutral-40">
            {isLoading
              ? '불러오는 중...'
              : isError
                ? '멘토링을 불러오지 못했습니다.'
                : '멘토링이 없습니다.'}
          </p>
        ) : (
          <ul className="mt-2 flex max-h-96 flex-col overflow-y-auto">
            {mentorings.map((mentoring) => (
              <li key={mentoring.liveMentoringId}>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={selectedIds.includes(mentoring.liveMentoringId)}
                      onChange={() => toggle(mentoring.liveMentoringId)}
                    />
                  }
                  label={
                    <span className="text-xsmall14">
                      {mentoring.mentorNickname ?? '닉네임 없음'}
                      <span className="ml-2 text-neutral-40">
                        {mentoring.title}
                        {mentoring.currentOpening ? '' : ' (열린 개설 없음)'}
                      </span>
                    </span>
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
      <DialogActions>
        <span className="mr-auto pl-4 text-xsmall14 text-neutral-40">
          {selectedIds.length}개 선택
        </span>
        <Button color="inherit" onClick={onClose}>
          취소
        </Button>
        <Button
          variant="contained"
          disabled={!data || isSaving}
          onClick={() => onSave(selectedIds)}
        >
          저장
        </Button>
      </DialogActions>
    </Dialog>
  );
}
