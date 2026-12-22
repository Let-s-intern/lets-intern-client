'use client';

import { BLOCK_META } from '@/common/doc/blockMeta';
import type { Block, BlockType } from '@/common/doc/schema';
import { CheckBox, Field, Segmented, TextInput } from '@/common/ui/form';
import { Modal } from '@/common/ui/Modal';

export function BlockIcon({
  type,
  size = 26,
}: {
  type: BlockType;
  size?: number;
}) {
  const { icon: Icon, bg, fg } = BLOCK_META.find((m) => m.type === type)!;
  return (
    <span
      className="flex shrink-0 items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.2,
        background: bg,
        color: fg,
      }}
    >
      <Icon size={size * 0.6} />
    </span>
  );
}

export function BlockPicker({
  onPick,
  onClose,
}: {
  onPick: (type: BlockType) => void;
  onClose: () => void;
}) {
  return (
    <Modal title="블럭 추가" wide onClose={onClose}>
      {(['콘텐츠', '커뮤니케이션'] as const).map((category) => (
        <section key={category} className="mb-6">
          <h3 className="mb-3 px-2 text-[15px]">{category}</h3>
          <div className="grid grid-cols-2 gap-y-2 md:grid-cols-4">
            {BLOCK_META.filter((m) => m.category === category).map(
              ({ type, name, description }) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onPick(type)}
                  className="flex items-center gap-3 rounded-[10px] p-2 text-left hover:bg-[#F3F4F7]"
                >
                  <BlockIcon type={type} size={42} />
                  <span>
                    <b className="block text-[15px] font-semibold">{name}</b>
                    <span className="text-[13px]">{description}</span>
                  </span>
                </button>
              ),
            )}
          </div>
        </section>
      ))}
    </Modal>
  );
}

export function ScheduleModal({
  value,
  onChange,
  onClose,
}: {
  value: Block['schedule'];
  onChange: (value: Block['schedule']) => void;
  onClose: () => void;
}) {
  const { enabled, mode, start, end } = value;
  return (
    <Modal title="블럭 공개 예약" onClose={onClose}>
      <div className="flex flex-col gap-5">
        <CheckBox
          checked={enabled}
          onChange={(next) => onChange({ ...value, enabled: next })}
        >
          예약 사용
        </CheckBox>
        {enabled && (
          <>
            <Segmented
              label="예약 방식"
              value={mode}
              onChange={(next) => onChange({ ...value, mode: next })}
              choices={[
                { id: 'show', name: '공개' },
                { id: 'hide', name: '숨김' },
                { id: 'range', name: '공개 ~ 숨김' },
              ]}
            />
            {mode !== 'hide' && (
              <Field label="공개 일시">
                <TextInput
                  label="공개 일시"
                  type="datetime-local"
                  value={start}
                  onChange={(next) => onChange({ ...value, start: next })}
                />
              </Field>
            )}
            {mode !== 'show' && (
              <Field label="숨김 일시">
                <TextInput
                  label="숨김 일시"
                  type="datetime-local"
                  value={end}
                  onChange={(next) => onChange({ ...value, end: next })}
                />
              </Field>
            )}
            <p className="text-xs text-sub">
              한국 시간 기준입니다. 미리보기에는 항상 보입니다
            </p>
          </>
        )}
        <button
          type="button"
          onClick={onClose}
          className="rounded-[8px] bg-black py-3 font-semibold text-white"
        >
          확인
        </button>
      </div>
    </Modal>
  );
}
