'use client';

import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

function save(href: string, name: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  link.click();
}

/** 주소 복사와 QR 저장. 방문자 공유 창과 페이지 설정이 함께 쓴다. */
export function SharePanel({ url }: { url: string }) {
  const [png, setPng] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(url, { width: 800, margin: 2 }).then(setPng);
  }, [url]);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const saveSvg = async () => {
    const svg = await QRCode.toString(url, { type: 'svg', margin: 2 });
    save(
      `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
      'qr.svg',
    );
  };
  const button =
    'flex-1 rounded-[8px] border border-[#D0D0DA] py-2.5 text-sm font-semibold';
  return (
    <div className="flex flex-col items-center gap-4 text-[#111]">
      <div className="flex w-full items-center gap-2 rounded-[10px] bg-[#F3F4F7] p-2 pl-3">
        <span className="min-w-0 flex-1 truncate text-sm">{url}</span>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-[8px] bg-black px-3 py-2 text-sm font-semibold text-white"
        >
          {copied ? '복사됨' : '주소 복사'}
        </button>
      </div>
      {png && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={png} alt="페이지 QR코드" className="size-[180px]" />
      )}
      <div className="flex w-full gap-2">
        <button
          type="button"
          className={button}
          onClick={() => save(png, 'qr.png')}
        >
          PNG 저장
        </button>
        <button type="button" className={button} onClick={saveSvg}>
          SVG 저장
        </button>
      </div>
    </div>
  );
}
