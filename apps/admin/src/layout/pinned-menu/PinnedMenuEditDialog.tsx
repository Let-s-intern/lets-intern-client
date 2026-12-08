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

export interface PinnableMenu {
  name: string;
  url: string;
}

export interface PinnableSection {
  title: string;
  itemList: PinnableMenu[];
}

interface Props {
  /** 고를 수 있는 메뉴. 사이드바 그룹 그대로 */
  sections: PinnableSection[];
  /** 지금 고정된 주소. 보이는 순서대로 */
  pinnedUrls: string[];
  isSaving: boolean;
  onClose: () => void;
  onSave: (urls: string[]) => void;
}

/** 고정 메뉴 고르기와 순서 바꾸기. 새로 고른 메뉴는 맨 뒤에 붙는다 */
export default function PinnedMenuEditDialog({
  sections,
  pinnedUrls,
  isSaving,
  onClose,
  onSave,
}: Props) {
  const [urls, setUrls] = useState(pinnedUrls);

  const nameOf = new Map(
    sections.flatMap((section) =>
      section.itemList.map((item) => [item.url, item.name] as const),
    ),
  );

  const toggle = (url: string) =>
    setUrls((prev) =>
      prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url],
    );

  const move = (index: number, offset: -1 | 1) =>
    setUrls((prev) => {
      const next = [...prev];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>고정 메뉴 편집</DialogTitle>
      <DialogContent dividers>
        <h4 className="mb-2 font-semibold">고정 순서</h4>
        {urls.length === 0 ? (
          <p className="mb-4 text-sm text-neutral-500">
            고정된 메뉴가 없습니다. 아래에서 고르세요.
          </p>
        ) : (
          <ol className="mb-4 flex flex-col gap-1" aria-label="고정 순서">
            {urls.map((url, index) => (
              <li
                key={url}
                className="rounded flex items-center justify-between border px-3 py-1"
              >
                <span>{nameOf.get(url) ?? url}</span>
                <span className="flex gap-1">
                  <Button
                    size="small"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                    aria-label={`${nameOf.get(url) ?? url} 위로`}
                  >
                    위로
                  </Button>
                  <Button
                    size="small"
                    disabled={index === urls.length - 1}
                    onClick={() => move(index, 1)}
                    aria-label={`${nameOf.get(url) ?? url} 아래로`}
                  >
                    아래로
                  </Button>
                </span>
              </li>
            ))}
          </ol>
        )}

        <h4 className="mb-2 font-semibold">전체 메뉴</h4>
        {sections.map((section) => (
          <div key={section.title} className="mb-2">
            <p className="text-sm text-neutral-500">{section.title}</p>
            <div className="flex flex-wrap">
              {section.itemList.map((item) => (
                <FormControlLabel
                  key={item.url}
                  label={item.name}
                  control={
                    <Checkbox
                      size="small"
                      checked={urls.includes(item.url)}
                      onChange={() => toggle(item.url)}
                    />
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>취소</Button>
        <Button
          variant="contained"
          disabled={isSaving}
          onClick={() => onSave(urls)}
        >
          저장
        </Button>
      </DialogActions>
    </Dialog>
  );
}
