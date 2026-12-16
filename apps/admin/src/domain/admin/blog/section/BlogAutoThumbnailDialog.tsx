import { AutoThumbnailSettings } from '@/api/blog/blogSchema';
import { useAutoThumbnailPreview } from '@/domain/admin/blog/hooks/useAutoThumbnailPreview';
import {
  AUTO_THUMBNAIL_PALETTE,
  AutoThumbnailSpec,
  randomAutoThumbnailColor,
  toAutoThumbnailSettings,
} from '@/domain/admin/blog/utils/autoThumbnail';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useState } from 'react';

interface BlogAutoThumbnailDialogProps {
  /** 지금 그려지는 값 */
  spec: AutoThumbnailSpec;
  /** 고치지 않았을 때 제목·카테고리로 만들어지는 값 */
  fromTitle: AutoThumbnailSpec;
  onClose: () => void;
  onSave: (settings: AutoThumbnailSettings) => void;
}

/** 자동 썸네일의 자막·라벨·배경색을 고치는 창. 열 때마다 새로 마운트한다 */
const BlogAutoThumbnailDialog = ({
  spec,
  fromTitle,
  onClose,
  onSave,
}: BlogAutoThumbnailDialogProps) => {
  const [first, setFirst] = useState(spec.lines[0] ?? '');
  const [second, setSecond] = useState(spec.lines[1] ?? '');
  const [label, setLabel] = useState(spec.label);
  const [color, setColor] = useState(spec.color);

  const edited: AutoThumbnailSpec = {
    color,
    lines: [first, second].filter((line) => line.trim() !== ''),
    label,
  };
  const previewUrl = useAutoThumbnailPreview(edited);

  const resetToTitle = () => {
    setFirst(fromTitle.lines[0] ?? '');
    setSecond(fromTitle.lines[1] ?? '');
    setLabel(fromTitle.label);
  };

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>자동 썸네일 수정</DialogTitle>
      <DialogContent>
        <div className="flex gap-6 pt-2">
          <div className="flex aspect-[4/3] w-80 shrink-0 items-center justify-center overflow-hidden rounded-md bg-neutral-95">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="자동 썸네일 미리보기"
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="px-4 text-center text-xsmall14 text-neutral-40">
                첫째 줄을 입력하면 미리보기가 나옵니다
              </span>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <TextField
              size="small"
              label="첫째 줄 (검정 상자)"
              value={first}
              onChange={(e) => setFirst(e.target.value)}
              autoComplete="off"
            />
            <TextField
              size="small"
              label="둘째 줄 (흰 상자)"
              value={second}
              onChange={(e) => setSecond(e.target.value)}
              helperText="비우면 한 줄로 나옵니다"
              autoComplete="off"
            />
            <TextField
              size="small"
              label="라벨 ([ ] 상자)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              helperText="비우면 라벨 상자를 그리지 않습니다"
              autoComplete="off"
            />
            <div>
              <div className="mb-1.5 flex items-center gap-2">
                <p className="text-xsmall14 text-neutral-30">배경색</p>
                <button
                  type="button"
                  onClick={() => setColor(randomAutoThumbnailColor(color))}
                  className="text-xsmall14 text-primary underline"
                >
                  무작위
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {AUTO_THUMBNAIL_PALETTE.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    aria-label={`배경색 ${swatch}`}
                    aria-pressed={swatch === color}
                    onClick={() => setColor(swatch)}
                    className={`h-8 w-8 rounded-full border ${
                      swatch === color
                        ? 'border-neutral-0 ring-2 ring-neutral-0 ring-offset-2'
                        : 'border-neutral-80'
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={resetToTitle}
              className="self-start text-xsmall14 text-neutral-30 underline"
            >
              제목에서 다시 가져오기
            </button>
          </div>
        </div>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={onClose}>
          닫기
        </Button>
        <Button
          variant="contained"
          onClick={() => {
            onSave(toAutoThumbnailSettings(edited, fromTitle));
            onClose();
          }}
        >
          저장
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BlogAutoThumbnailDialog;
