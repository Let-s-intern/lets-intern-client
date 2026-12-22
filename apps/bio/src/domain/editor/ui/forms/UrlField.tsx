'use client';

import { useRef, useState } from 'react';
import { metaOf } from '@/common/doc/blockMeta';
import { TextInput, Toggle } from '@/common/ui/form';
import { useEditor } from '../../hooks/useEditor';
import { requestShortUrl } from '../requestShortUrl';

/** 주소 입력 칸. 토글을 켜면 단축 URL 로 바뀌고, 끄면 원래 주소로 돌아온다. */
export function UrlField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { doc, slug, activeId, update } = useEditor();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // 만드는 동안 다른 칸을 고쳐도 그 내용을 덮어쓰지 않게 한다
  const latest = useRef(onChange);
  latest.current = onChange;
  const links = doc.settings.shortLinks;
  const made = value ? links.find((link) => link.to === value) : undefined;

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
      update((draft) => {
        const { settings } = draft;
        settings.shortLinks = [
          ...settings.shortLinks.filter((link) => link.to !== to),
          { from: value, to },
        ].slice(-500);
      });
      latest.current(to);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const toggle = () => {
    if (busy) return;
    if (made) onChange(made.from);
    else if (value.trim()) shorten();
    else setError('주소를 먼저 넣어 주세요');
  };
  return (
    <div className="min-w-0 flex-1">
      <TextInput
        label={label}
        type="url"
        placeholder="https://"
        disabled={busy}
        value={value}
        onChange={(next) => {
          setError('');
          onChange(next);
        }}
      />
      <div className="mt-2 flex items-center gap-2 text-[13px] font-medium">
        <Toggle
          label={`${label} 단축 링크`}
          checked={busy || Boolean(made)}
          onChange={toggle}
        />
        {busy ? '단축 링크 만드는 중' : '단축 링크'}
        {made && (
          <span
            title={made.from}
            className="min-w-0 flex-1 truncate text-xs font-normal text-sub"
          >
            원래 주소 {made.from.replace(/^https?:\/\//, '')}
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
