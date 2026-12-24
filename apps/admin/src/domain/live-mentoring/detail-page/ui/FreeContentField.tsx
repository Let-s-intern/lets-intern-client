import {
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
} from '@mui/material';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

import type { FreeContentPosition } from '@/api/live-mentoring/liveMentoringDetailPageSchema';
import EditorApp, { emptyEditorState } from '@/common/lexical/EditorApp';
import { twMerge } from '@/lib/twMerge';

import {
  DEFAULT_FREE_CONTENT_POSITION,
  type FreeContentItem,
  freeContentExcerpt,
  moveFreeContent,
  sortFreeContents,
} from '../utils/freeContents';

/** 공개 상세페이지의 섹션 순서. 자유 입력란은 고른 섹션 바로 뒤에 들어간다 */
const SECTIONS: { label: string; position: FreeContentPosition | null }[] = [
  { label: '핵심 소개', position: null },
  { label: '멘토링 소개', position: null },
  { label: '멘토 소개', position: 'AFTER_INTRO' },
  { label: '멘토링 유형', position: 'AFTER_MENTORING_TYPES' },
  { label: '취업 성공 전략', position: 'AFTER_STRATEGY' },
  { label: '소개 영상', position: 'AFTER_VIDEO' },
  { label: '결과 사례', position: 'AFTER_RESULTS' },
  { label: '후기', position: 'AFTER_REVIEWS' },
  { label: '플랜', position: 'AFTER_PLAN' },
  { label: '진행 프로세스 · FAQ', position: null },
];

const POSITION_OPTIONS = SECTIONS.flatMap(({ label, position }) =>
  position ? [{ position, label: `${label} 뒤` }] : [],
);

/** 탭을 오가도 겹치지 않게 모듈에서 센다 */
let newItemCount = 0;

interface Props {
  /** 공개 페이지에 보이는 순서(`sortFreeContents`)로 정렬된 목록 */
  value: FreeContentItem[];
  onChange: (next: FreeContentItem[]) => void;
  /** 폼을 통째로 바꿀 때(불러오기·취소) 바뀌는 값. 비제어인 에디터를 다시 마운트한다 */
  formVersion: number;
}

/**
 * 자유 입력란 — 운영이 상세페이지에 직접 넣는 글·이미지 여러 건. 멘토 앱에는 이 탭이 없다.
 *
 * 위쪽 배치 목록에서 고른 한 건만 아래에서 편집한다. 이미지는 에디터의 이미지 버튼이
 * `POST /file` 로 올린다.
 */
export default function FreeContentField({
  value,
  onChange,
  formVersion,
}: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  // 되돌리거나 지워서 목록이 짧아지면 마지막 항목을 고른 것으로 본다
  const index = Math.min(selectedIndex, value.length - 1);
  const selected = value[index];

  const patch = (partial: Partial<FreeContentItem>) => {
    const next = sortFreeContents(
      value.map((item, i) => (i === index ? { ...item, ...partial } : item)),
    );
    setSelectedIndex(next.findIndex((item) => item.uid === selected.uid));
    onChange(next);
  };

  const handleAdd = () => {
    newItemCount += 1;
    const uid = `new-${newItemCount}`;
    const next = sortFreeContents([
      ...value,
      {
        uid,
        visible: true,
        content: null,
        position: DEFAULT_FREE_CONTENT_POSITION,
      },
    ]);
    setSelectedIndex(next.findIndex((item) => item.uid === uid));
    onChange(next);
  };

  const handleMove = (step: -1 | 1) => {
    const moved = moveFreeContent(value, index, step);
    if (!moved) return;
    setSelectedIndex(moved.index);
    onChange(moved.items);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xsmall14 text-neutral-40">
          상세페이지에 나오는 순서입니다. 고칠 자유 입력란을 고르세요.
        </p>
        <Button variant="outlined" size="small" onClick={handleAdd}>
          자유 입력란 추가
        </Button>
      </div>

      <ol className="flex flex-col gap-1 text-xsmall14 text-neutral-40">
        {SECTIONS.map(({ label, position }) => (
          <li key={label} className="flex flex-col gap-1">
            <span>{label}</span>
            {value.map((item, i) =>
              item.position === position ? (
                <div key={item.uid} className="flex items-center gap-1 pl-4">
                  <button
                    type="button"
                    aria-pressed={i === index}
                    onClick={() => setSelectedIndex(i)}
                    className={twMerge(
                      'min-w-0 flex-1 truncate rounded-md border px-3 py-2 text-left',
                      i === index
                        ? 'border-primary font-semibold text-primary'
                        : 'border-neutral-80 text-neutral-20',
                    )}
                  >
                    {freeContentExcerpt(item.content) || '글 없음'}
                    {item.visible ? '' : ' (숨김)'}
                  </button>
                  {i === index ? (
                    <>
                      <IconButton
                        size="small"
                        aria-label="위로"
                        disabled={!moveFreeContent(value, i, -1)}
                        onClick={() => handleMove(-1)}
                      >
                        <ChevronUp size={16} />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label="아래로"
                        disabled={!moveFreeContent(value, i, 1)}
                        onClick={() => handleMove(1)}
                      >
                        <ChevronDown size={16} />
                      </IconButton>
                    </>
                  ) : null}
                </div>
              ) : null,
            )}
          </li>
        ))}
      </ol>

      {selected ? (
        <div className="flex flex-col gap-4 border-t border-neutral-80 pt-4">
          <div className="flex items-center justify-between gap-4">
            <FormControlLabel
              control={
                <Checkbox
                  checked={selected.visible}
                  onChange={(e) => patch({ visible: e.target.checked })}
                />
              }
              label="상세페이지에 표시"
            />
            <Button
              size="small"
              color="error"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              삭제
            </Button>
          </div>

          <FormControl size="small" className="max-w-sm">
            <InputLabel id="free-content-position">배치 위치</InputLabel>
            <Select
              labelId="free-content-position"
              label="배치 위치"
              value={selected.position}
              onChange={(e) =>
                patch({ position: e.target.value as FreeContentPosition })
              }
            >
              {POSITION_OPTIONS.map((option) => (
                <MenuItem key={option.position} value={option.position}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <div>
            <span className="mb-1 block text-xsmall14 font-medium text-neutral-30">
              본문
            </span>
            {/* 초기값만 읽는 비제어 컴포넌트라 항목이나 폼이 바뀌면 다시 마운트한다 */}
            <EditorApp
              key={`${formVersion}-${selected.uid}`}
              initialEditorStateJsonString={
                selected.content || emptyEditorState
              }
              onChange={(content) => patch({ content })}
            />
          </div>
        </div>
      ) : null}

      <p className="text-xxsmall12 text-neutral-40">
        기준 섹션을 꺼도 자리는 그대로입니다. 멘토가 멘토 앱에서 저장해도 자유
        입력란은 유지됩니다.
      </p>
    </div>
  );
}
