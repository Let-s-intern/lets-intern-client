import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { useState } from 'react';

interface BlogFloatingActionsProps {
  onCancel: () => void;
  onSaveTemp: () => void;
  onPublish: () => void;
}

/**
 * 블로그 등록·수정 화면 하단 가운데에 떠 있는 바.
 * 챌린지 개설 화면의 ChallengeEditorActionBar 와 같은 모양으로, 왼쪽 사이드바(w-48)를 뺀 본문 가운데에 둔다.
 * 발행은 사용자에게 바로 보이므로 한 번 더 확인한다
 */
const BlogFloatingActions = ({
  onCancel,
  onSaveTemp,
  onPublish,
}: BlogFloatingActionsProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const publish = () => {
    setConfirmOpen(false);
    onPublish();
  };

  return (
    <>
      <div className="fixed bottom-6 left-[calc(50%+6rem)] z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl border border-gray-200 bg-white/95 px-3 py-2 shadow-xl backdrop-blur">
        <button
          type="button"
          className="rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          onClick={onCancel}
        >
          취소 (리스트로)
        </button>
        <span className="h-6 w-px bg-gray-200" aria-hidden />
        <Button
          variant="outlined"
          color="primary"
          onClick={onSaveTemp}
          sx={{ borderRadius: '8px', px: 3, boxShadow: 'none' }}
        >
          임시 저장
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={() => setConfirmOpen(true)}
          sx={{ borderRadius: '8px', px: 3, boxShadow: 'none' }}
        >
          발행
        </Button>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>블로그를 발행할까요?</DialogTitle>
        <DialogContent className="text-xsmall14 text-neutral-30">
          발행하면 사용자에게 바로 노출됩니다.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>뒤로가기</Button>
          <Button variant="contained" onClick={publish}>
            발행
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BlogFloatingActions;
