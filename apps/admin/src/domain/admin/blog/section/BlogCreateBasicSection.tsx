import { uploadFile } from '@/api/file';
import TextFieldLimit from '@/domain/admin/blog/TextFieldLimit';
import ImageUpload from '@/domain/admin/program/ui/form/ImageUpload';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import { blogCategory } from '@/utils/convert';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { Dayjs } from 'dayjs';
import { ChangeEvent, ReactNode } from 'react';

const MAX_TITLE_LENGTH = 49;

interface BlogCreateBasicSectionProps {
  category: string;
  title: string;
  thumbnail: string;
  dateTime: Dayjs | null;
  onChangeCategory: (category: string) => void;
  onChangeField: (e: ChangeEvent<HTMLInputElement>) => void;
  onChangeThumbnail: (url: string) => void;
  onChangeDateTime: (value: Dayjs | null) => void;
  /** 게시 일자 옆 안내 */
  dateHint?: string;
  /** 게시 일자 밑에 붙는 입력 (프로그램 분류) */
  children?: ReactNode;
}

/** 등록·수정 화면 상단. 썸네일 왼쪽, 카테고리·제목·게시 일자를 오른쪽에 모은다 */
const BlogCreateBasicSection = ({
  category,
  title,
  thumbnail,
  dateTime,
  onChangeCategory,
  onChangeField,
  onChangeThumbnail,
  onChangeDateTime,
  dateHint = "기본은 지금 시각. 미래로 두면 그때까지 '공개 예정'으로 보입니다.",
  children,
}: BlogCreateBasicSectionProps) => {
  const { snackbar: setSnackbar } = useAdminSnackbar();

  const handleChangeThumbnail = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.item(0);
    if (!file) {
      setSnackbar('파일이 없습니다.');
      return;
    }
    const url = await uploadFile({ file, type: 'BLOG' });
    onChangeThumbnail(url);
  };

  return (
    <section className="flex gap-4">
      <div className="flex w-96 shrink-0 flex-col gap-1">
        <div className="aspect-video w-full overflow-hidden rounded-xs">
          <ImageUpload
            label="블로그 썸네일"
            id="file"
            image={thumbnail}
            onChange={handleChangeThumbnail}
            simpleMode
          />
        </div>
        <span className="text-xxsmall12 text-neutral-40">
          썸네일 · 누르면 이미지를 올립니다
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div className="flex gap-3">
          <FormControl size="small" className="w-44 shrink-0">
            <InputLabel id="category-label">카테고리</InputLabel>
            <Select
              labelId="category-label"
              id="category"
              size="small"
              label="카테고리"
              name="category"
              value={category}
              onChange={(e) => onChangeCategory(e.target.value)}
            >
              {Object.entries(blogCategory).map(([key, value]) => (
                <MenuItem key={key} value={key}>
                  {value}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <div className="min-w-0 flex-1">
            <TextFieldLimit
              type="text"
              label="제목"
              placeholder="제목"
              name="title"
              required
              value={title}
              onChange={onChangeField}
              autoComplete="off"
              fullWidth
              maxLength={MAX_TITLE_LENGTH}
              autoFocus={true}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <DateTimePicker
            label="게시 일자"
            value={dateTime}
            onChange={onChangeDateTime}
            slotProps={{ textField: { size: 'small', className: 'w-60' } }}
          />
          <span className="text-xsmall14 text-neutral-40">{dateHint}</span>
        </div>

        {children}
      </div>
    </section>
  );
};

export default BlogCreateBasicSection;
