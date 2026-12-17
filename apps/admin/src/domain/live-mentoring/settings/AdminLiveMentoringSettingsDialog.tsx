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

import {
  useAdminLiveMentoringSettingsQuery,
  useSaveAdminLiveMentoringSettingsMutation,
} from '@/api/live-mentoring/liveMentoring';
import {
  liveMentoringCategorySchema,
  type AdminLiveMentoringSettings,
  type LiveMentoringCategory,
} from '@/api/live-mentoring/liveMentoringSchema';
import { CATEGORY_LABELS, PRICE_DURATIONS } from '../constants';
import { errorMessage } from '../utils/errorMessage';

/** 멘토 앱 오픈 설정 화면과 같은 순서·라벨. */
const CATEGORIES = liveMentoringCategorySchema.options;

const toggle = <T,>(list: T[], value: T): T[] =>
  list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];

interface AdminLiveMentoringSettingsDialogProps {
  mentorId: number;
  onClose: () => void;
  onSaved: () => void;
}

/**
 * 멘토 대신 상품 설정(상품명·카테고리·진행시간·썸네일 주소)을 고치는 다이얼로그.
 *
 * 상품이 없는 멘토도 열 수 있고, 저장하면 서버가 상품을 만든다(새 상품 만들기).
 */
const AdminLiveMentoringSettingsDialog = ({
  mentorId,
  onClose,
  onSaved,
}: AdminLiveMentoringSettingsDialogProps) => {
  const { data, isLoading, isError } =
    useAdminLiveMentoringSettingsQuery(mentorId);

  if (data) {
    return (
      <SettingsForm
        mentorId={mentorId}
        initial={data}
        onClose={onClose}
        onSaved={onSaved}
      />
    );
  }

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle className="text-base font-semibold">상품 설정</DialogTitle>
      <DialogContent className="text-sm text-neutral-40">
        {isLoading
          ? '불러오는 중...'
          : isError && '설정을 불러오지 못했습니다.'}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          닫기
        </Button>
      </DialogActions>
    </Dialog>
  );
};

interface SettingsFormProps extends AdminLiveMentoringSettingsDialogProps {
  initial: AdminLiveMentoringSettings;
}

const SettingsForm = ({
  mentorId,
  initial,
  onClose,
  onSaved,
}: SettingsFormProps) => {
  const [title, setTitle] = useState(initial.title ?? '');
  const [categories, setCategories] = useState<LiveMentoringCategory[]>(
    initial.categories,
  );
  const [durations, setDurations] = useState<number[]>(initial.durations);
  const [thumbnail, setThumbnail] = useState(initial.thumbnail ?? '');
  const [error, setError] = useState<string | null>(null);
  const { mutate: saveSettings, isPending } =
    useSaveAdminLiveMentoringSettingsMutation();

  const missing = !title.trim()
    ? '상품명을 입력해 주세요.'
    : categories.length === 0
      ? '카테고리를 1개 이상 골라 주세요.'
      : durations.length === 0
        ? '진행시간을 1개 이상 골라 주세요.'
        : null;

  const handleSave = () => {
    setError(null);
    saveSettings(
      {
        mentorId,
        settings: {
          title: title.trim(),
          categories,
          durations: [...durations].sort((a, b) => a - b),
          thumbnail: thumbnail.trim() || null,
        },
      },
      { onSuccess: onSaved, onError: (e) => setError(errorMessage(e)) },
    );
  };

  const mentorLabel = initial.nickname ?? `멘토 #${mentorId}`;

  return (
    <Dialog
      open
      onClose={isPending ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle className="text-base font-semibold">
        {mentorLabel} ·{' '}
        {initial.liveMentoringId ? '상품 설정' : '새 상품 만들기'}
      </DialogTitle>
      <DialogContent className="flex flex-col gap-4 pt-2 text-sm">
        <TextField
          label="상품명"
          size="small"
          fullWidth
          value={title}
          disabled={isPending}
          onChange={(e) => setTitle(e.target.value)}
          slotProps={{ htmlInput: { maxLength: 255 } }}
        />

        <fieldset className="flex flex-col gap-1" disabled={isPending}>
          <legend className="mb-1 text-xs text-neutral-40">
            카테고리 (복수 선택)
          </legend>
          <div className="flex flex-wrap">
            {CATEGORIES.map((category) => (
              <FormControlLabel
                key={category}
                label={CATEGORY_LABELS[category]}
                control={
                  <Checkbox
                    size="small"
                    checked={categories.includes(category)}
                    onChange={() =>
                      setCategories((prev) => toggle(prev, category))
                    }
                  />
                }
              />
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-1" disabled={isPending}>
          <legend className="mb-1 text-xs text-neutral-40">
            진행시간 (복수 선택)
          </legend>
          <div className="flex flex-wrap">
            {PRICE_DURATIONS.map((duration) => (
              <FormControlLabel
                key={duration}
                label={`${duration}분`}
                control={
                  <Checkbox
                    size="small"
                    checked={durations.includes(duration)}
                    onChange={() =>
                      setDurations((prev) => toggle(prev, duration))
                    }
                  />
                }
              />
            ))}
          </div>
        </fieldset>

        <TextField
          label="썸네일 주소 (선택)"
          size="small"
          fullWidth
          value={thumbnail}
          disabled={isPending}
          placeholder="비워 두면 프로필 사진을 씁니다"
          onChange={(e) => setThumbnail(e.target.value)}
        />

        {missing && <p className="text-xs text-neutral-40">{missing}</p>}
        {error && <p className="text-xs text-red-500">{error}</p>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isPending} color="inherit">
          취소
        </Button>
        <Button
          onClick={handleSave}
          disabled={isPending || missing !== null}
          variant="contained"
        >
          저장
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AdminLiveMentoringSettingsDialog;
