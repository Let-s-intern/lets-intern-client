'use client';

import { BLOCK_META } from '@/common/doc/blockMeta';
import type { Block, BlockType } from '@/common/doc/schema';
import { DateHour, nowKst } from '@/common/ui/DateHour';
import { Field, Toggle } from '@/common/ui/form';
import { Modal } from '@/common/ui/Modal';

export function BlockIcon({
  type,
  size = 25,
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
      <Icon size={size * 0.56} />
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
        <section key={category} className="mb-9">
          <h3 className="mb-3 px-[10px] text-base">{category}</h3>
          <div className="grid grid-cols-2 gap-y-[10px] md:grid-cols-4">
            {BLOCK_META.filter((m) => m.category === category).map(
              ({ type, name, description }) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => onPick(type)}
                  className="flex items-center gap-3.5 rounded-[10px] p-2 text-left hover:bg-[#F3F4F7]"
                >
                  <BlockIcon type={type} size={42} />
                  <span>
                    <b className="block text-base font-semibold leading-snug">
                      {name}
                    </b>
                    <span className="block text-sm leading-snug">
                      {description}
                    </span>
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
  const set = (patch: Partial<Block['schedule']>) =>
    onChange({ ...value, ...patch });
  return (
    <Modal
      title="예약 설정"
      onClose={onClose}
      lead={
        <Toggle
          label="예약 사용"
          checked={enabled}
          onChange={(next) =>
            set({
              enabled: next,
              start: start || nowKst(1),
              end: end || nowKst(25),
            })
          }
        />
      }
    >
      <fieldset disabled={!enabled} className={enabled ? '' : 'opacity-35'}>
        <div className="flex flex-col gap-5">
          <Field
            label="공개 설정"
            hint="한국 시간 기준입니다. 미리보기에는 예약과 상관없이 보입니다"
          >
            <div className="flex gap-5 font-medium">
              {(
                [
                  ['show', '공개'],
                  ['hide', '숨김'],
                  ['range', '공개~숨김'],
                ] as const
              ).map(([id, name]) => (
                <label key={id} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="schedule-mode"
                    className="size-[18px] accent-black"
                    checked={mode === id}
                    onChange={() => set({ mode: id })}
                  />
                  {name}
                </label>
              ))}
            </div>
          </Field>
          {mode !== 'hide' && (
            <Field label="공개 날짜">
              <DateHour
                label="공개"
                inline={mode === 'show'}
                value={start}
                onChange={(next) => set({ start: next })}
              />
            </Field>
          )}
          {mode !== 'show' && (
            <Field label="숨김 날짜">
              <DateHour
                label="숨김"
                inline={mode === 'hide'}
                value={end}
                onChange={(next) => set({ end: next })}
              />
            </Field>
          )}
        </div>
      </fieldset>
      <button
        type="button"
        onClick={onClose}
        className="mt-5 h-[46px] w-full rounded-[5px] bg-black font-semibold text-white"
      >
        완료
      </button>
    </Modal>
  );
}
