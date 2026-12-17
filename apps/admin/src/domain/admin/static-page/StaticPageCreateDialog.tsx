import { getUploadErrorMessage, uploadFile } from '@/api/file';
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
import { usePostAdminStaticPage } from './staticPageApi';
import { randomSlug, SLUG_PATTERN, webPathOf } from './staticPagePaths';

const WEB_URL = import.meta.env.VITE_WEB_URL ?? 'http://localhost:3000';

interface Props {
  open: boolean;
  onClose: () => void;
}

/** HTML 파일을 S3 에 올리고, 받은 URL 로 정적 페이지를 만든다. */
export default function StaticPageCreateDialog({ open, onClose }: Props) {
  const post = usePostAdminStaticPage();
  const [slug, setSlug] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isVisible, setIsVisible] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const slugValid = SLUG_PATTERN.test(slug);

  const handleSubmit = async () => {
    if (!slugValid || !file) return;
    setSubmitting(true);
    try {
      const htmlUrl = await uploadFile({ file, type: 'STATIC_PAGE' });
      await post.mutateAsync({ slug, title, description, htmlUrl, isVisible });
      setFile(null);
      onClose();
    } catch (e) {
      alert(getUploadErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>정적 페이지 등록</DialogTitle>
      <DialogContent className="flex flex-col gap-4 !pt-2">
        <div className="flex items-start gap-2">
          <TextField
            className="flex-1"
            label="하위주소"
            placeholder="예: winter-k7x2p9qm"
            error={slug !== '' && !slugValid}
            helperText={
              slug && slugValid
                ? `${WEB_URL}${webPathOf(slug)}`
                : '영문 소문자, 숫자, 하이픈. 추측하기 어렵게 무작위 꼬리를 붙이세요'
            }
            value={slug}
            onChange={(e) => setSlug(e.target.value.trim())}
            size="small"
          />
          <Button
            className="!mt-1 shrink-0"
            onClick={() => setSlug(randomSlug(slug.split('-')[0] || undefined))}
          >
            무작위로 만들기
          </Button>
        </div>
        <TextField
          label="제목 (검색·공유 미리보기)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          size="small"
        />
        <TextField
          label="설명 (검색·공유 미리보기)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          size="small"
        />
        <input
          type="file"
          accept=".html,text/html"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
          }
          label="바로 노출 (같은 경로의 기존 페이지는 노출이 꺼진다)"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>취소</Button>
        <Button
          variant="contained"
          disabled={!slugValid || !file || submitting}
          onClick={handleSubmit}
        >
          {submitting ? '올리는 중' : '등록'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
