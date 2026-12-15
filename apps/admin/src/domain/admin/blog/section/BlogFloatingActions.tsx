import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { useState } from 'react';

/** 확인 창 종류. 발행은 바로 노출, 취소는 작성 내용이 사라진다 */
const CONFIRM = {
  publish: {
    title: '블로그를 발행할까요?',
    body: '발행하면 사용자에게 바로 노출됩니다.',
    back: '뒤로가기',
    ok: '발행',
  },
  leave: {
    title: '작성을 취소할까요?',
    body: '저장하지 않은 내용은 사라지고 블로그 목록으로 돌아갑니다.',
    back: '계속 작성',
    ok: '취소하고 나가기',
  },
} as const;

interface BlogFloatingActionsProps {
  onCancel: () => void;
  onSaveTemp: () => void;
  onPublish: () => void;
  /** 바의 폭·위치. 두 탭 모두 오른쪽 고정 패널 안에 둔다 */
  className?: string;
}

/**
 * 블로그 등록·수정 화면의 임시 저장·발행·취소 버튼. 글 작성 탭에서는 오른쪽 고정 패널 맨 아래에 둔다.
 * 발행과 취소는 되돌리기 어려워 한 번 더 확인한다
 */
const BlogFloatingActions = ({
  onCancel,
  onSaveTemp,
  onPublish,
  className = '',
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
      <div className={`flex items-center gap-2 ${className}`}>
        <button
          type="button"
          onClick={() => setConfirm('leave')}
          className="h-11 shrink-0 rounded-xs px-3 text-xsmall14 font-medium text-neutral-40 hover:bg-neutral-95 hover:text-neutral-0"
        >
          취소
        </button>
        <button
          type="button"
          onClick={onSaveTemp}
          className="h-11 flex-1 rounded-xs border border-neutral-80 bg-white text-xsmall16 font-semibold text-neutral-0 hover:bg-neutral-95"
        >
          임시 저장
        </button>
        <button
          type="button"
          onClick={() => setConfirm('publish')}
          className="h-11 flex-1 rounded-xs bg-primary text-xsmall16 font-semibold text-white hover:bg-primary-hover"
        >
          발행
        </button>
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
