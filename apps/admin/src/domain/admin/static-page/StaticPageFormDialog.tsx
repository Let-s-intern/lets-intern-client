import { getUploadErrorMessage, uploadFile } from '@/api/file';
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import {
  StaticPage,
  usePatchAdminStaticPage,
  usePostAdminStaticPage,
} from './staticPageApi';
import {
  DEDICATED_PAGES,
  dedicatedPageOf,
  randomSlug,
  SLUG_PATTERN,
  webPathOf,
} from './staticPagePaths';

const WEB_URL = import.meta.env.VITE_WEB_URL ?? 'http://localhost:3000';
const EVENT = 'event';

interface Props {
  open: boolean;
  onClose: () => void;
  /** 있으면 수정, 없으면 등록 */
  page?: StaticPage;
}

/**
 * 정적 페이지 등록·수정. 노출 위치는 기존 페이지(대기업 멘토관 등)를 바꾸거나 /event/{하위주소} 새 페이지다.
 * HTML 은 등록 때는 필수, 수정 때는 새로 고를 때만 바꾼다.
 */
export default function StaticPageFormDialog({ open, onClose, page }: Props) {
  const post = usePostAdminStaticPage();
  const patch = usePatchAdminStaticPage();
  const isEdit = !!page;

  const [target, setTarget] = useState<string>(
    page && dedicatedPageOf(page.slug) ? page.slug : EVENT,
  );
  const [eventSlug, setEventSlug] = useState(
    page && !dedicatedPageOf(page.slug) ? page.slug : '',
  );
  const [title, setTitle] = useState(page?.title ?? '');
  const [description, setDescription] = useState(page?.description ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [isVisible, setIsVisible] = useState(page?.isVisible ?? true);
  const [submitting, setSubmitting] = useState(false);

  const slug = target === EVENT ? eventSlug : target;
  const slugValid = SLUG_PATTERN.test(slug);
  const canSubmit = slugValid && (isEdit || !!file) && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const htmlUrl = file
        ? await uploadFile({ file, type: 'STATIC_PAGE' })
        : undefined;
      const body = { slug, title, description, htmlUrl, isVisible };
      if (page) await patch.mutateAsync({ id: page.id, ...body });
      else await post.mutateAsync(body);
      onClose();
    } catch (e) {
      alert(getUploadErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isEdit ? '정적 페이지 수정' : '정적 페이지 등록'}
      </DialogTitle>
      <DialogContent className="flex flex-col gap-4 !pt-2">
        <RadioGroup
          aria-label="노출 위치"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        >
          {DEDICATED_PAGES.map((dedicated) => (
            <FormControlLabel
              key={dedicated.slug}
              value={dedicated.slug}
              control={<Radio size="small" />}
              label={`${dedicated.label} 페이지를 바꾼다 (${dedicated.path})`}
            />
          ))}
          <FormControlLabel
            value={EVENT}
            control={<Radio size="small" />}
            label="새 이벤트 페이지 (/event/하위주소)"
          />
        </RadioGroup>
        {target === EVENT && (
          <div className="flex items-start gap-2">
            <TextField
              className="flex-1"
              label="하위주소"
              placeholder="예: winter-k7x2p9qm"
              error={eventSlug !== '' && !slugValid}
              helperText={
                eventSlug && slugValid
                  ? `${WEB_URL}${webPathOf(eventSlug)}`
                  : '영문 소문자, 숫자, 하이픈. 추측하기 어렵게 무작위 꼬리를 붙이세요'
              }
              value={eventSlug}
              onChange={(e) => setEventSlug(e.target.value.trim())}
              size="small"
            />
            <Button
              className="!mt-1 shrink-0"
              onClick={() =>
                setEventSlug(randomSlug(eventSlug.split('-')[0] || undefined))
              }
            >
              무작위로 만들기
            </Button>
          </div>
        )}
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
        <label className="flex flex-col gap-1 text-sm">
          {isEdit
            ? 'HTML 파일 (고르면 교체, 비우면 기존 파일 유지)'
            : 'HTML 파일'}
          <input
            type="file"
            accept=".html,text/html"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        {page && !file && (
          <a
            className="text-sm"
            href={page.htmlUrl}
            target="_blank"
            rel="noreferrer"
          >
            지금 HTML 보기
          </a>
        )}
        <FormControlLabel
          control={
            <Checkbox
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
            />
          }
          label="노출 (같은 위치의 다른 페이지는 노출이 꺼진다)"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>취소</Button>
        <Button
          variant="contained"
          disabled={!canSubmit}
          onClick={handleSubmit}
        >
          {submitting ? '저장 중' : isEdit ? '저장' : '등록'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
