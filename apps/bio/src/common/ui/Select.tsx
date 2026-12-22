'use client';

import clsx from 'clsx';
import { Check, ChevronDown } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Popover } from './Popover';

/** 브라우저 기본 드롭다운 대신 쓰는 선택 칸. */
export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
  className,
}: {
  label: string;
  value: T;
  options: readonly { id: T; name: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = options.findIndex((o) => o.id === value);
  const close = useCallback(() => setOpen(false), []);

  const show = () => {
    setActive(Math.max(0, selected));
    setOpen(true);
  };
  const pick = (index: number) => {
    const option = options[index];
    if (option) onChange(option.id);
    setOpen(false);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') return close();
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      Home: 0,
      End: last,
    };
    if (!open) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      return show();
    }
    if (e.key in moves) {
      e.preventDefault();
      setActive(moves[e.key]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pick(active);
    } else if (e.key === 'Escape') {
      // 바깥 창까지 함께 닫히지 않게 한다
      e.nativeEvent.stopImmediatePropagation();
      close();
    }
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : show())}
        onKeyDown={onKeyDown}
        className={clsx(
          'flex items-center justify-between gap-2 rounded-[5px] border bg-white px-3 text-left font-semibold text-black',
          open ? 'border-black' : 'border-[#8B8D9C]',
          className,
        )}
      >
        <span className="truncate">{options[selected]?.name}</span>
        <ChevronDown
          size={17}
          className={clsx(
            'shrink-0 text-sub transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>
      {open && (
        <Popover anchor={button} height={300} onClose={close}>
          <ul id={listId} role="listbox" aria-label={label} className="p-1.5">
            {options.map((option, index) => (
              <Option
                key={option.id}
                id={`${listId}-${index}`}
                name={option.name}
                selected={index === selected}
                active={index === active}
                onHover={() => setActive(index)}
                onPick={() => pick(index)}
              />
            ))}
          </ul>
        </Popover>
      )}
    </>
  );
}

function Option({
  id,
  name,
  selected,
  active,
  onHover,
  onPick,
}: {
  id: string;
  name: string;
  selected: boolean;
  active: boolean;
  onHover: () => void;
  onPick: () => void;
}) {
  const item = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (active) item.current?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  return (
    <li
      ref={item}
      id={id}
      role="option"
      aria-selected={selected}
      // 버튼이 초점을 잃지 않게 한다
      onMouseDown={(e) => e.preventDefault()}
      onMouseMove={onHover}
      onClick={onPick}
      className={clsx(
        'flex min-h-10 cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 py-2 text-[15px]',
        active && 'bg-[#F3F4F7]',
        selected ? 'font-bold' : 'font-medium',
      )}
    >
      <span className="min-w-0 break-words">{name}</span>
      {selected && <Check size={16} strokeWidth={2.6} className="shrink-0" />}
    </li>
  );
}
