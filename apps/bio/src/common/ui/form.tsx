'use client';

import clsx from 'clsx';
import { ChevronDown, ImagePlus, Loader2, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { type Uploaded, uploadFile } from './upload';

export function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-sub">
        {label}
        {required && <span className="text-danger">*</span>}
      </p>
      {children}
      {hint && <p className="mt-1 text-xs text-sub">{hint}</p>}
    </div>
  );
}

const inputClass =
  'w-full rounded-[5px] border border-[#8B8D9C] bg-white px-3 text-base text-black placeholder:text-[#B9BAC6]';

export function TextInput({
  value,
  onChange,
  label,
  type = 'text',
  placeholder,
  maxLength,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  type?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <input
      type={type}
      value={value}
      aria-label={label}
      placeholder={placeholder}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      className={clsx(inputClass, 'h-[46px]')}
    />
  );
}

export function TextArea({
  value,
  onChange,
  label,
  placeholder,
  maxLength,
  rows = 3,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      aria-label={label}
      rows={rows}
      placeholder={placeholder}
      maxLength={maxLength}
      onChange={(e) => onChange(e.target.value)}
      className={clsx(inputClass, 'block py-2.5')}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx(
        'relative h-[18px] w-10 shrink-0 rounded-full text-[9px] font-bold text-white transition-colors',
        checked ? 'bg-on' : 'bg-[#C4C5D0]',
      )}
    >
      <span
        className={clsx(
          'absolute top-1/2 -translate-y-1/2',
          checked ? 'left-1.5' : 'right-1',
        )}
      >
        {checked ? 'ON' : 'OFF'}
      </span>
      <span
        className={clsx(
          'absolute top-0.5 size-3.5 rounded-full bg-white transition-all',
          checked ? 'left-6' : 'left-0.5',
        )}
      />
    </button>
  );
}

export function CheckBox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-[18px] accent-black"
      />
      {children}
    </label>
  );
}

export interface Choice<T extends string> {
  id: T;
  name: string;
  icon?: React.ReactNode;
}

/** 그림과 이름이 있는 선택 카드. 고른 카드는 검정으로 채운다. */
export function ChoiceCards<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: Choice<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex flex-wrap justify-center gap-3.5"
    >
      {choices.map(({ id, name, icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          onClick={() => onChange(id)}
          className={clsx(
            'w-[84px] text-center text-[13px] font-semibold',
            value === id ? 'text-black' : 'text-sub',
          )}
        >
          <span
            className={clsx(
              'mb-2 flex h-[84px] items-center justify-center rounded-[5px] border',
              value === id
                ? 'border-black bg-black text-white'
                : 'border-line bg-white text-[#CDCED9]',
            )}
          >
            {icon}
          </span>
          {name}
        </button>
      ))}
    </div>
  );
}

/** 글자만 있는 가로 선택 버튼. */
export function Segmented<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: readonly Choice<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {choices.map(({ id, name, icon }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={value === id}
          onClick={() => onChange(id)}
          className={clsx(
            'flex min-h-[44px] min-w-[72px] flex-1 items-center justify-center gap-2 rounded-[5px] border px-3 text-sm font-semibold',
            value === id
              ? 'border-black bg-black text-white'
              : 'border-line bg-white text-sub',
          )}
        >
          {icon}
          {name}
        </button>
      ))}
    </div>
  );
}

export function Range({
  label,
  value,
  min,
  max,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-sm font-semibold">
      <span className="w-14 shrink-0 text-sub">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="min-w-0 flex-1 accent-black"
      />
      <span className="w-12 text-right">
        {Math.round(value)}
        {unit}
      </span>
    </label>
  );
}

export function Options({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <div className="flex justify-end">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex items-center gap-1 rounded-[4px] bg-[#F8F8FA] px-3 py-2 text-sm font-semibold"
        >
          {open ? '옵션 접기' : '옵션 보기'}
          <ChevronDown size={16} className={clsx(open && 'rotate-180')} />
        </button>
      </div>
      {open && (
        <div className="mt-3 flex flex-col gap-5 border-t border-[#ECECF0] pt-4">
          {children}
        </div>
      )}
    </div>
  );
}

export function UploadButton({
  label,
  image = true,
  multiple,
  className,
  onUpload,
  children,
}: {
  label: string;
  image?: boolean;
  multiple?: boolean;
  className?: string;
  onUpload: (files: Uploaded[]) => void;
  children: React.ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const pick = async (files: File[]) => {
    setBusy(true);
    setError('');
    try {
      onUpload(await Promise.all(files.map((file) => uploadFile(file, image))));
    } catch (e) {
      setError(e instanceof Error ? e.message : '올리지 못했습니다');
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button
        type="button"
        aria-label={label}
        disabled={busy}
        className={className}
        onClick={() => input.current?.click()}
      >
        {busy ? (
          <Loader2 size={20} className="mx-auto animate-spin" />
        ) : (
          children
        )}
      </button>
      <input
        ref={input}
        type="file"
        hidden
        multiple={multiple}
        accept={image ? 'image/png,image/jpeg,image/webp,image/gif' : undefined}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          if (files.length) pick(files);
        }}
      />
      {error && (
        <p role="alert" className="mt-1 basis-full text-xs text-danger">
          {error}
        </p>
      )}
    </>
  );
}

export function ImageField({
  value,
  onChange,
  label = '이미지',
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <UploadButton
        label={`${label} 올리기`}
        className="flex h-[46px] w-[78px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-[5px] bg-sub text-[11px] font-semibold text-white"
        onUpload={([file]) => onChange(file.src)}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="size-full object-cover" />
        ) : (
          <>
            <ImagePlus size={18} />
            {label}
          </>
        )}
      </UploadButton>
      {value && (
        <button
          type="button"
          aria-label={`${label} 지우기`}
          onClick={() => onChange('')}
          className="text-sub"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

export function ColorField({
  value,
  label,
  onChange,
}: {
  value: string;
  label: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className="relative flex h-[49px] w-[49px] cursor-pointer items-end justify-center rounded-[6px] pb-1 text-[9px] font-bold text-white"
      style={{ background: 'linear-gradient(#E8C32E, #46C2B3)' }}
    >
      {label}
      <input
        id={id}
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}
