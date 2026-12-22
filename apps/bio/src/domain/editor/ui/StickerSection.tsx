'use client';

import { useState } from 'react';
import { FaTrash } from 'react-icons/fa6';
import { type Design, newId } from '@/common/doc/schema';
import { Field, Range, UploadButton } from '@/common/ui/form';
import { STICKER_SHAPES, StickerShape } from '@/common/viewer/Sticker';
import { Card, Chips } from './designParts';

type Sticker = Design['stickers'][number];

const VISIBLE = 11;

export function StickerSection({
  stickers,
  onChange,
}: {
  stickers: Sticker[];
  onChange: (stickers: Sticker[]) => void;
}) {
  const [group, setGroup] = useState('전체');
  const [all, setAll] = useState(false);
  const add = (kind: Sticker['kind'], value: string) =>
    onChange(
      [
        ...stickers,
        { id: newId(), kind, value, x: 50, y: 120, size: 60, rotate: 0 },
      ].slice(0, 20),
    );
  const patch = (id: string, value: Partial<Sticker>) =>
    onChange(stickers.map((s) => (s.id === id ? { ...s, ...value } : s)));
  const shapes = Object.entries(STICKER_SHAPES).filter(
    ([, shape]) => group === '전체' || shape.group === group,
  );
  const folded = !all && shapes.length > VISIBLE;
  return (
    <Card title="스티커">
      <div className="flex flex-col gap-4">
        <Chips
          value={group}
          options={['전체', '도형', '자연', '표시']}
          onChange={setGroup}
        />
        <div className="grid grid-cols-6 gap-2">
          {(folded ? shapes.slice(0, VISIBLE) : shapes).map(([id, shape]) => (
            <button
              key={id}
              type="button"
              aria-label={`${shape.name} 스티커 추가`}
              onClick={() => add('shape', id)}
              className="flex aspect-square items-center justify-center rounded-[8px] border border-line hover:border-black"
            >
              <StickerShape shape={id} size="58%" />
            </button>
          ))}
          {folded && (
            <button
              type="button"
              onClick={() => setAll(true)}
              className="flex aspect-square flex-col items-center justify-center rounded-[8px] border border-line text-xs font-semibold"
            >
              <span className="text-lg leading-none">+</span>
              전체 보기
            </button>
          )}
        </div>
        <UploadButton
          label="내 스티커 올리기"
          className="flex w-full items-center justify-between rounded-[8px] border border-dashed border-sub px-4 py-3 text-left"
          onUpload={([file]) => add('image', file.src)}
        >
          <span>
            <b className="block text-sm font-semibold">내 스티커 올리기</b>
            <span className="text-xs text-sub">
              배경이 투명한 PNG가 잘 어울립니다
            </span>
          </span>
          <span className="flex size-9 items-center justify-center rounded-full bg-black text-lg text-white">
            +
          </span>
        </UploadButton>
        {stickers.length > 0 && (
          <Field label="붙인 스티커" hint="미리보기에서 끌어서 옮깁니다">
            <ul className="flex flex-col gap-2">
              {stickers.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center gap-3 rounded-[8px] border border-line p-3"
                >
                  {s.kind === 'shape' ? (
                    <StickerShape shape={s.value} size={32} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.value}
                      alt=""
                      className="size-8 object-contain"
                    />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Range
                      label="크기"
                      min={20}
                      max={200}
                      value={s.size}
                      onChange={(size) => patch(s.id, { size })}
                    />
                    <Range
                      label="회전"
                      min={-180}
                      max={180}
                      value={s.rotate}
                      onChange={(rotate) => patch(s.id, { rotate })}
                    />
                  </div>
                  <button
                    type="button"
                    aria-label="스티커 삭제"
                    onClick={() =>
                      onChange(stickers.filter((x) => x.id !== s.id))
                    }
                  >
                    <FaTrash size={15} />
                  </button>
                </li>
              ))}
            </ul>
          </Field>
        )}
      </div>
    </Card>
  );
}
