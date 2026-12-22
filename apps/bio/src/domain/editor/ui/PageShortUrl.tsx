import { useState } from 'react';
import { Toggle } from '@/common/ui/form';
import { useEditor } from '../hooks/useEditor';
import { requestShortUrl } from './requestShortUrl';

/** 주소 줄에 보일 페이지 주소. 단축 링크를 켰고 지금 주소의 것이면 단축 링크다. */
export function usePageAddress(url: string): string {
  const { from, to, shown } = useEditor().doc.settings.shortUrl;
  return shown && to && from === url ? to : url;
}

/** 페이지 주소를 단축 링크로 보이게 하는 토글. */
export function PageShortUrl({ url }: { url: string }) {
  const { doc, slug, update } = useEditor();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const address = usePageAddress(url);
  const on = address !== url;
  const { from, to } = doc.settings.shortUrl;

  const toggle = async () => {
    if (busy) return;
    setError('');
    if (to && from === url) {
      update((draft) => {
        draft.settings.shortUrl.shown = !on;
      });
      return;
    }
    setBusy(true);
    try {
      const made = await requestShortUrl(url, [
        doc.profile.title,
        slug,
        '페이지',
      ]);
      update((draft) => {
        draft.settings.shortUrl = { from: url, to: made, shown: true };
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 font-semibold">
        <Toggle
          label="페이지 주소 단축 링크"
          checked={busy || on}
          onChange={toggle}
        />
        {busy ? '만드는 중' : '단축 링크로 보이기'}
      </div>
      <a
        href={address}
        target="_blank"
        rel="noreferrer"
        className="truncate rounded-[5px] bg-[#F3F4F7] px-4 py-3 text-lg font-semibold text-accent underline"
      >
        {address.replace(/^https?:\/\//, '')}
      </a>
      <p className="text-sm text-sub">
        {to && from !== url
          ? '페이지 주소가 바뀌었습니다. 켜면 새 주소로 단축 링크를 다시 만듭니다'
          : '켜면 휴대폰 아래 주소와 복사 버튼이 단축 링크로 바뀝니다'}
      </p>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
