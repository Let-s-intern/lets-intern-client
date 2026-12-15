import { AutoThumbnailSettings } from '@/api/blog/blogSchema';
import { uploadFile } from '@/api/file';
import BlogAutoThumbnailDialog from '@/domain/admin/blog/section/BlogAutoThumbnailDialog';
import {
  isAutoThumbnail,
  resolveAutoThumbnail,
} from '@/domain/admin/blog/utils/autoThumbnail';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import dayjs from '@/lib/dayjs';
import { blogCategory } from '@/utils/convert';
import { MenuItem, Select } from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { Dayjs } from 'dayjs';
import { ChangeEvent, useRef, useState } from 'react';

const MAX_TITLE_LENGTH = 49;

interface BlogArticleHeaderProps {
  category: string;
  title: string;
  thumbnail: string;
  /** 자동 썸네일 설정과 미리보기 이미지 주소 */
  autoThumbnail: AutoThumbnailSettings;
  autoThumbnailUrl: string | null;
  dateTime: Dayjs | null;
  onChangeCategory: (category: string) => void;
  onChangeField: (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onChangeThumbnail: (url: string) => void;
  onChangeAutoThumbnail: (settings: AutoThumbnailSettings) => void;
  onChangeDateTime: (value: Dayjs | null) => void;
}

/**
 * 블로그 상세(web BlogArticle) 상단과 같은 모양으로 바로 고치는 머리 부분.
 * 썸네일 4:3 contain, 카테고리(20px primary), 제목(28px bold), 작성자·게시 일자 줄
 */
const BlogArticleHeader = ({
  category,
  title,
  thumbnail,
  autoThumbnail,
  autoThumbnailUrl,
  dateTime,
  onChangeCategory,
  onChangeField,
  onChangeThumbnail,
  onChangeAutoThumbnail,
  onChangeDateTime,
}: BlogArticleHeaderProps) => {
  const { snackbar: setSnackbar } = useAdminSnackbar();
  const willBePublished = !!dateTime && dateTime.isAfter(dayjs());

  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingAuto, setEditingAuto] = useState(false);

  // 비어 있거나 자동으로 만든 썸네일이면 제목 카드 미리보기를 보여 준다
  const auto = isAutoThumbnail(thumbnail);
  const shownThumbnail = auto ? (autoThumbnailUrl ?? thumbnail) : thumbnail;
  const categoryLabel = blogCategory[category]?.trim() ?? '';
  const autoSpec = resolveAutoThumbnail(autoThumbnail, title, categoryLabel);
  const autoFromTitle = resolveAutoThumbnail(
    { ...autoThumbnail, lines: null, label: null },
    title,
    categoryLabel,
  );
  const openFileChooser = () => fileInputRef.current?.click();

  const handleChangeThumbnail = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.item(0);
    // 같은 파일을 다시 골라도 onChange 가 오도록 비운다
    input.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadFile({ file, type: 'BLOG' });
      onChangeThumbnail(url);
    } catch {
      setSnackbar('썸네일을 올리지 못했습니다. 다시 시도해 주세요.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <header>
      {/* 썸네일: 자동이면 누를 때 문구·색을 고치고, 직접 올린 것이면 다른 이미지로 바꾼다 */}
      <button
        type="button"
        aria-label={auto ? '자동 썸네일 수정' : '썸네일 바꾸기'}
        onClick={auto ? () => setEditingAuto(true) : openFileChooser}
        disabled={uploading}
        className="group relative flex aspect-[4/3] w-full cursor-pointer items-center justify-center overflow-hidden rounded-md bg-neutral-95"
      >
        {shownThumbnail ? (
          <>
            <img
              src={shownThumbnail}
              alt="블로그 썸네일"
              className="h-full w-full object-contain"
            />
            {auto && (
              <span className="absolute left-3 top-3 rounded-xs bg-black/60 px-2 py-1 text-xxsmall12 font-semibold text-white">
                자동 썸네일
              </span>
            )}
            <span className="absolute inset-0 hidden items-center justify-center bg-black/40 text-xsmall16 font-semibold text-white group-hover:flex">
              {auto ? '문구·색 수정' : '썸네일 바꾸기'}
            </span>
          </>
        ) : (
          <span className="text-xsmall16 text-neutral-40">
            제목을 입력하면 썸네일이 자동으로 만들어집니다
          </span>
        )}
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-xsmall16 font-semibold text-neutral-0">
            올리는 중…
          </span>
        )}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={handleChangeThumbnail}
      />
      <div className="mb-8 mt-2 flex justify-end">
        {auto ? (
          <button
            type="button"
            onClick={openFileChooser}
            disabled={uploading}
            className="text-xsmall14 text-neutral-30 underline"
          >
            이미지 직접 올리기
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onChangeThumbnail('')}
            className="text-xsmall14 text-neutral-30 underline"
          >
            자동 썸네일로 되돌리기
          </button>
        )}
      </div>
      {editingAuto && (
        <BlogAutoThumbnailDialog
          spec={autoSpec}
          fromTitle={autoFromTitle}
          onClose={() => setEditingAuto(false)}
          onSave={onChangeAutoThumbnail}
        />
      )}

      <div className="mb-7 flex flex-col gap-y-4">
        <div>
          <Select
            variant="standard"
            disableUnderline
            value={category}
            onChange={(e) => onChangeCategory(e.target.value)}
            displayEmpty
            renderValue={(value) =>
              value ? blogCategory[value].trim() : '카테고리 선택'
            }
            sx={{
              mb: 0.75,
              fontFamily: 'inherit',
              fontSize: 20,
              fontWeight: 600,
              lineHeight: '28px',
              color: '#4D55F5',
              '& .MuiSelect-select': { py: 0 },
            }}
          >
            {Object.entries(blogCategory).map(([key, label]) => (
              <MenuItem key={key} value={key}>
                {label.trim()}
              </MenuItem>
            ))}
          </Select>
          <textarea
            name="title"
            value={title}
            onChange={onChangeField}
            maxLength={MAX_TITLE_LENGTH}
            rows={1}
            placeholder="제목을 입력하세요"
            aria-label="제목"
            autoFocus
            className="block w-full resize-none bg-transparent text-xlarge28 font-bold text-neutral-0 outline-none [field-sizing:content] placeholder:text-neutral-70"
          />
          <p className="text-right text-xxsmall12 text-neutral-50">
            {title.length} / {MAX_TITLE_LENGTH}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 justify-center overflow-hidden rounded-full">
              <img
                className="h-5 w-5"
                src="/logo/logo-gradient.svg"
                alt="렛츠커리어 프로필 사진"
              />
            </div>
            <span className="text-xsmall14 font-semibold text-neutral-0">
              렛츠커리어
            </span>
          </div>
          <div className="flex items-center gap-1 text-xsmall16 text-neutral-35">
            <DateTimePicker
              value={dateTime}
              onChange={onChangeDateTime}
              format="YYYY.MM.DD HH:mm"
              slotProps={{
                textField: {
                  variant: 'standard',
                  size: 'small',
                  InputProps: { disableUnderline: true },
                  sx: {
                    width: 170,
                    '& .MuiInputBase-root': { fontFamily: 'inherit' },
                    '& input': {
                      fontSize: 16,
                      lineHeight: '24px',
                      color: '#5c5f66',
                      p: 0,
                    },
                  },
                },
              }}
            />
            <span>{willBePublished ? '공개 예정' : '작성'}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default BlogArticleHeader;
