import { useAdminProgramCategoryGroupsQuery } from '@/domain/admin/program/category/programCategoryApi';
import {
  filterRowsOf,
  tagsOf,
} from '@/domain/admin/program/category/utils/tagUtils';
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
} from '@mui/material';
import { useState } from 'react';

interface BlogProgramCategoryFieldProps {
  selectedIds: number[];
  /** 아직 직접 고르지 않아 제목·태그 추천을 그대로 쓰는 중 */
  isAuto: boolean;
  onChange: (ids: number[]) => void;
  /** 저장된 값을 아직 못 받았다. 빈 목록으로 덮어쓰지 않게 수정을 막는다 */
  disabled?: boolean;
}

/** 고른 프로그램 분류를 태그처럼 보여 주고, 수정은 모달에서 한다 */
const BlogProgramCategoryField = ({
  selectedIds,
  isAuto,
  onChange,
  disabled = false,
}: BlogProgramCategoryFieldProps) => {
  const { data: groups = [] } = useAdminProgramCategoryGroupsQuery();
  const [draft, setDraft] = useState<number[] | null>(null);

  const selected = tagsOf(groups).filter(({ tag }) =>
    selectedIds.includes(tag.id),
  );
  // 숨긴 줄은 맨 뒤로
  const rows = [...filterRowsOf(groups)].sort(
    (a, b) => Number(!a.isVisible) - Number(!b.isVisible),
  );

  const toggle = (id: number) =>
    setDraft((prev) =>
      prev === null
        ? prev
        : prev.includes(id)
          ? prev.filter((v) => v !== id)
          : [...prev, id],
    );

  const save = () => {
    if (draft === null) return;
    onChange(draft);
    setDraft(null);
  };

  return (
    <div className="rounded-md border border-neutral-80 bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-xsmall14 font-semibold text-neutral-0">
          프로그램 분류
        </span>
        {isAuto && selected.length > 0 && (
          <span className="rounded-xs bg-neutral-95 px-2 py-0.5 text-xxsmall12 text-neutral-30">
            제목으로 자동 선택
          </span>
        )}
        <Button
          size="small"
          sx={{ ml: 'auto', minWidth: 0, px: 1, py: 0 }}
          disabled={disabled}
          onClick={() => setDraft(selectedIds)}
        >
          수정
        </Button>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {selected.length === 0 ? (
          <span className="text-xsmall14 text-neutral-40">
            {isAuto ? '제목을 입력하면 자동으로 골라집니다' : '지정 안 됨'}
          </span>
        ) : (
          selected.map(({ tag, row }) => (
            <span
              key={tag.id}
              title={`${row.title} > ${tag.title}`}
              className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xsmall14 text-primary"
            >
              #{tag.title}
            </span>
          ))
        )}
      </div>

      <Dialog
        open={draft !== null}
        onClose={() => setDraft(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>프로그램 분류</DialogTitle>
        <DialogContent dividers>
          {rows.length === 0 ? (
            <p className="text-xsmall14 text-neutral-40">
              프로그램 분류가 없습니다. 사이드바 프로그램 관리의 &quot;프로그램
              분류&quot;에서 먼저 추가하세요.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-xsmall14 text-neutral-40">
                고른 분류의 페이지와 /program 필터에 이 블로그가 나옵니다.
              </p>
              {rows.map((row) => (
                <div key={row.id}>
                  <p className="text-xxsmall12 font-semibold text-neutral-40">
                    {row.title}
                    {!row.isVisible && ' · 숨김 · 사이트 필터에 안 보임'}
                  </p>
                  <div className="flex flex-wrap">
                    {row.categoryList.map((tag) => (
                      <FormControlLabel
                        key={tag.id}
                        control={
                          <Checkbox
                            size="small"
                            checked={draft?.includes(tag.id) ?? false}
                            onChange={() => toggle(tag.id)}
                          />
                        }
                        label={tag.title}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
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

export default BlogProgramCategoryField;
