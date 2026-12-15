import dayjs from '@/lib/dayjs';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';

interface BlogDraftRestoreDialogProps {
  /** 보관한 시각(ISO). 없으면 창을 띄우지 않는다 */
  savedAt: string | null;
  onRestore: () => void;
  onDiscard: () => void;
}

/** 새로고침 전에 쓰던 내용이 브라우저에 남아 있을 때 불러올지 묻는다 */
const BlogDraftRestoreDialog = ({
  savedAt,
  onRestore,
  onDiscard,
}: BlogDraftRestoreDialogProps) => (
  <Dialog open={savedAt !== null} maxWidth="xs" fullWidth>
    <DialogTitle>작성 중이던 내용이 있습니다</DialogTitle>
    <DialogContent className="text-xsmall14 text-neutral-30">
      {savedAt && dayjs(savedAt).format('M월 D일 HH:mm')}에 이 브라우저에 보관된
      내용입니다. 불러올까요?
    </DialogContent>
    <DialogActions>
      <Button onClick={onDiscard}>버리기</Button>
      <Button variant="contained" onClick={onRestore}>
        불러오기
      </Button>
    </DialogActions>
  </Dialog>
);

export default BlogDraftRestoreDialog;
