import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { ChevronRight } from 'lucide-react';
import { ReactNode, useState } from 'react';

interface BlogAdvancedSettingsProps {
  /** 버튼 제목 옆에 보이는 안내. 안에 무엇이 있는지 적는다 */
  summary: string;
  children: ReactNode;
}

/** 자주 안 쓰는 입력을 모달로 뺀다. 값은 폼 상태에 바로 들어가므로 닫아도 남는다 */
const BlogAdvancedSettings = ({
  summary,
  children,
}: BlogAdvancedSettingsProps) => {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        className="flex w-full items-center gap-2 rounded-xs border border-neutral-80 px-3 py-2 text-left"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <span className="text-xsmall14 font-semibold text-neutral-0">
          상세 설정
        </span>
        <span className="text-xsmall14 text-neutral-40">{summary}</span>
        <ChevronRight size={16} className="ml-auto text-neutral-40" />
      </button>

      <Dialog open={open} onClose={close} maxWidth="lg" fullWidth>
        <DialogTitle>상세 설정</DialogTitle>
        <DialogContent dividers>
          <div className="flex flex-col gap-6">{children}</div>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={close}>
            완료
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BlogAdvancedSettings;
