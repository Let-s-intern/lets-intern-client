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

import type { DisplayOrderCard } from './displayOrderApi';
import { getCardKey, getCardName, getCardStatus } from './displayOrderCard';

interface Props {
  /** 아직 순서를 정하지 않은 카드 */
  candidates: DisplayOrderCard[];
  onClose: () => void;
  /** 고른 카드. 정한 순서 맨 뒤에 붙는다 */
  onAdd: (cards: DisplayOrderCard[]) => void;
}

export default function DisplayOrderAddDialog({
  candidates,
  onClose,
  onAdd,
}: Props) {
  const [search, setSearch] = useState('');
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const normalized = search.trim().toLowerCase();
  const visible = candidates.filter((card) => {
    const { name, detail } = getCardName(card);
    return `${name} ${detail ?? ''}`.toLowerCase().includes(normalized);
  });

  const toggle = (key: string) =>
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((v) => v !== key) : [...prev, key],
    );

  return (
    <Dialog open onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle className="text-base font-semibold">카드 추가</DialogTitle>
      <DialogContent>
        <TextField
          size="small"
          fullWidth
          className="mt-2"
          placeholder="이름 검색"
          inputProps={{ 'aria-label': '이름 검색' }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {visible.length === 0 ? (
          <p className="py-6 text-xsmall14 text-neutral-40">
            추가할 카드가 없습니다.
          </p>
        ) : (
          <ul className="mt-2 flex max-h-96 flex-col overflow-y-auto">
            {visible.map((card) => {
              const key = getCardKey(card);
              const { name, detail } = getCardName(card);
              const status = getCardStatus(card);
              return (
                <li key={key}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedKeys.includes(key)}
                        onChange={() => toggle(key)}
                      />
                    }
                    label={
                      <span className="text-xsmall14">
                        {name}
                        <span className="ml-2 text-neutral-40">
                          {detail}
                          {status ? ` (${status})` : ''}
                        </span>
                      </span>
                    }
                  />
                </li>
              );
            })}
          </ul>
        )}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>
          취소
        </Button>
        <Button
          variant="contained"
          disabled={selectedKeys.length === 0}
          onClick={() =>
            // 체크한 순서대로 붙인다
            onAdd(
              selectedKeys.flatMap(
                (key) => candidates.find((c) => getCardKey(c) === key) ?? [],
              ),
            )
          }
        >
          추가
        </Button>
      </DialogActions>
    </Dialog>
  );
}
