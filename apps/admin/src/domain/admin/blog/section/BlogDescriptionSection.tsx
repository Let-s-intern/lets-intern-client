import TextFieldLimit from '@/domain/admin/blog/TextFieldLimit';
import {
  DESCRIPTION_MAX_LENGTH,
  lexicalPlainText,
} from '@/domain/admin/blog/utils/blogDescription';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { ChangeEvent, useState } from 'react';

interface BlogDescriptionSectionProps {
  /** 직접 입력한 값. 비어 있으면 본문 앞부분을 쓴다 */
  description: string;
  lexical: string | undefined;
  onChange: (description: string) => void;
}

/** 저장될 메타 디스크립션을 보여 주고, 수정은 모달에서 한다 */
const BlogDescriptionSection = ({
  description,
  lexical,
  onChange,
}: BlogDescriptionSectionProps) => {
  const [draft, setDraft] = useState<string | null>(null);
  const autoText = lexicalPlainText(lexical, DESCRIPTION_MAX_LENGTH);
  const isAuto = description.trim() === '';
  const shown = isAuto ? autoText : description;

  const save = () => {
    if (draft === null) return;
    onChange(draft);
    setDraft(null);
  };

  return (
    <div className="rounded-md border border-neutral-80 bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-xsmall14 font-semibold text-neutral-0">
          메타 디스크립션
        </span>
        <span className="rounded-xs bg-neutral-95 px-2 py-0.5 text-xxsmall12 text-neutral-30">
          {isAuto ? '본문 앞 100자 자동' : '직접 입력'}
        </span>
        <Button
          size="small"
          sx={{ ml: 'auto', minWidth: 0, px: 1, py: 0 }}
          onClick={() => setDraft(description)}
        >
          수정
        </Button>
      </div>
      <p className="mt-2 text-xsmall14 text-neutral-20">
        {shown || (
          <span className="text-neutral-40">
            본문을 쓰면 앞 100자가 여기 들어갑니다.
          </span>
        )}
      </p>

      <Dialog
        open={draft !== null}
        onClose={() => setDraft(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>메타 디스크립션</DialogTitle>
        <DialogContent>
          <div className="flex flex-col gap-3 pt-2">
            {autoText && (
              <p className="text-xsmall14 text-neutral-40">
                비워 두면 들어갈 값: {autoText}
              </p>
            )}
            <TextFieldLimit
              type="text"
              label="메타 디스크립션"
              placeholder={autoText || '검색 결과·공유 미리보기에 나오는 설명'}
              helperText="비워 두면 본문 앞 100자가 자동으로 들어갑니다."
              name="description"
              value={draft ?? ''}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setDraft(e.target.value)
              }
              multiline
              minRows={3}
              autoComplete="off"
              fullWidth
              maxLength={DESCRIPTION_MAX_LENGTH}
            />
          </div>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setDraft(null)}>
            닫기
          </Button>
          <Button variant="contained" onClick={save}>
            저장
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default BlogDescriptionSection;
