import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useState } from 'react';

interface Props {
  heading: string;
  initialTitle?: string;
  isSaving: boolean;
  onClose: () => void;
  onSubmit: (title: string) => void;
}

/** 키워드 추가·이름 변경 */
export default function KeywordTitleDialog({
  heading,
  initialTitle = '',
  isSaving,
  onClose,
  onSubmit,
}: Props) {
  const [title, setTitle] = useState(initialTitle);
  const trimmed = title.trim();

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (trimmed && !isSaving) onSubmit(trimmed);
        }}
      >
        <DialogTitle className="text-base font-semibold">{heading}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            size="small"
            fullWidth
            className="mt-2"
            placeholder="예: 마케팅"
            inputProps={{ 'aria-label': '키워드 이름', maxLength: 20 }}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button color="inherit" onClick={onClose}>
            취소
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!trimmed || trimmed === initialTitle || isSaving}
          >
            저장
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
