'use client';

import { useState } from 'react';
import { metaOf } from '@/common/doc/blockMeta';
import { TextInput } from '@/common/ui/form';
import { useEditor } from '../../hooks/useEditor';
import { requestShortUrl } from '../requestShortUrl';

/** 주소 입력 칸. 단축 버튼을 누르면 단축 URL 로 바꾸고, 원래 주소로 되돌릴 수 있다. */
export function UrlField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { doc, slug, activeId } = useEditor();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [made, setMade] = useState<{ from: string; to: string } | null>(null);
  const shortened = made !== null && made.to === value;

  const shorten = async () => {
    setBusy(true);
    setError('');
    try {
      const block = doc.blocks.find((b) => b.id === activeId);
      const to = await requestShortUrl(value, [
        doc.profile.title,
        slug,
        block ? metaOf(block.type).name : '',
      ]);
      setMade({ from: value, to });
      onChange(to);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="min-w-0 flex-1">
      <div className="relative">
        <TextInput
          label={label}
          type="url"
          placeholder="https://"
          className="pr-[98px]"
          disabled={busy}
          value={value}
          onChange={(next) => {
            setError('');
            onChange(next);
          }}
        />
        <button
          type="button"
          disabled={busy || !value.trim()}
          onClick={shortened ? () => onChange(made.from) : shorten}
          className="absolute right-[5px] top-[5px] h-9 w-[86px] rounded-[4px] bg-accent text-sm font-semibold text-white disabled:bg-[#C4C5D0]"
        >
          {busy ? '만드는 중' : shortened ? '되돌리기' : '단축 URL'}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
