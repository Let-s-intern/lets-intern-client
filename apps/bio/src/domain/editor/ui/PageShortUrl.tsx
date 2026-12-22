import { useState } from 'react';
import { useEditor } from '../hooks/useEditor';
import { requestShortUrl } from './requestShortUrl';

/** 페이지 주소의 단축 URL. 만든 주소는 페이지에 저장해 두고 다시 보여준다. */
export function PageShortUrl({ url }: { url: string }) {
  const { doc, slug, update } = useEditor();
  const { from, to } = doc.settings.shortUrl;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const current = to !== '' && from === url;

  const make = async () => {
    setBusy(true);
    setError('');
    try {
      const made = await requestShortUrl(url, [
        doc.profile.title,
        slug,
        '페이지',
      ]);
      update((draft) => {
        draft.settings.shortUrl = { from: url, to: made };
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    await navigator.clipboard.writeText(to);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="break-all text-sm text-sub">{url}</p>
      {current ? (
        <a
          href={to}
          target="_blank"
          rel="noreferrer"
          className="truncate rounded-[5px] bg-[#F3F4F7] px-4 py-3 text-lg font-semibold text-accent underline"
        >
          {to.replace(/^https?:\/\//, '')}
        </a>
      ) : (
        <p className="text-sm">
          {to
            ? '페이지 주소가 바뀌었습니다. 새 주소로 단축 링크를 다시 만들어 주세요'
            : '이 페이지로 연결되는 짧은 주소를 만듭니다. 만든 주소는 저장되어 언제든 다시 복사할 수 있습니다'}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={current ? copy : make}
        className="h-[46px] rounded-[5px] bg-black font-semibold text-white disabled:opacity-40"
      >
        {current
          ? copied
            ? '복사했습니다'
            : '단축 링크 복사'
          : busy
            ? '만드는 중'
            : '단축 링크 만들기'}
      </button>
    </div>
  );
}
