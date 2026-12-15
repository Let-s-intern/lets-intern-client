import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
} from '@mui/material';
import { useState } from 'react';
import { FaArrowLeft } from 'react-icons/fa';

/** 확인 창 종류. 발행은 바로 노출, 나가기는 작성 내용이 사라진다 */
const CONFIRM = {
  publish: {
    title: '블로그를 발행할까요?',
    body: '발행하면 사용자에게 바로 노출됩니다.',
    back: '뒤로가기',
    ok: '발행',
  },
  leave: {
    title: '리스트로 돌아갈까요?',
    body: '저장하지 않은 내용은 사라집니다.',
    back: '계속 작성',
    ok: '나가기',
  },
} as const;

interface BlogFloatingActionsProps {
  onCancel: () => void;
  onSaveTemp: () => void;
  onPublish: () => void;
}

/**
 * 블로그 등록·수정 화면 하단 가운데에 떠 있는 바.
 * 챌린지 개설 화면의 ChallengeEditorActionBar 와 같은 모양으로, 왼쪽 사이드바(w-48)를 뺀 본문 가운데에 둔다.
 * 발행과 나가기는 되돌리기 어려워 한 번 더 확인한다
 */
const BlogFloatingActions = ({
  onCancel,
  onSaveTemp,
  onPublish,
}: BlogFloatingActionsProps) => {
  const [confirm, setConfirm] = useState<keyof typeof CONFIRM | null>(null);
  const close = () => setConfirm(null);

  const proceed = () => {
    if (confirm === 'publish') onPublish();
    if (confirm === 'leave') onCancel();
    close();
  };

  return (
    <>
      <div className="fixed bottom-6 left-[calc(50%+6rem)] z-50 flex -translate-x-1/2 items-center gap-4 rounded-xl border border-gray-200 bg-white/95 px-3 py-2 shadow-xl backdrop-blur">
        <Tooltip title="리스트로 돌아가기">
          <IconButton
            aria-label="리스트로 돌아가기"
            size="small"
            onClick={() => setConfirm('leave')}
          >
            <FaArrowLeft size={14} />
          </IconButton>
        </Tooltip>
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
          onClick={() => setConfirm('publish')}
          sx={{ borderRadius: '8px', px: 3, boxShadow: 'none' }}
        >
          발행
        </Button>
      </div>

      <Dialog open={confirm !== null} onClose={close} maxWidth="xs" fullWidth>
        {confirm && (
          <>
            <DialogTitle>{CONFIRM[confirm].title}</DialogTitle>
            <DialogContent className="text-xsmall14 text-neutral-30">
              {CONFIRM[confirm].body}
            </DialogContent>
            <DialogActions>
              <Button onClick={close}>{CONFIRM[confirm].back}</Button>
              <Button variant="contained" onClick={proceed}>
                {CONFIRM[confirm].ok}
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
};

export default BlogFloatingActions;
