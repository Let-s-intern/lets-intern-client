'use client';

import { Copy } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

function save(href: string, name: string) {
  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  link.click();
}

/** 주소 복사와 QR 저장. 방문자 공유 창과 페이지 설정이 함께 쓴다. */
export function SharePanel({
  url,
  hero,
  cover,
}: {
  url: string;
  /** 주소 위에 놓는 사진 */
  hero?: React.ReactNode;
  /** 위쪽에 흐리게 까는 사진 */
  cover?: string;
}) {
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
    'rounded-full border border-[#E3E4EA] px-4 py-2 text-xs font-semibold';
  return (
    <div className="text-center text-[#111]">
      <div className="relative flex flex-col items-center gap-3 overflow-hidden px-6 pb-7 pt-7">
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            className="absolute inset-0 size-full scale-125 object-cover opacity-70 blur-2xl"
          />
        )}
        {hero && <span className="relative">{hero}</span>}
        <span className="relative max-w-full truncate font-medium">
          {url.replace(/^https?:\/\//, '')}
        </span>
        <button
          type="button"
          onClick={copy}
          className="relative flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold shadow-[0_3px_8px_rgb(0_0_0/25%)]"
        >
          <Copy size={12} /> {copied ? '복사됨' : '복사'}
        </button>
      </div>
      <div className="relative flex flex-col items-center gap-4 bg-white px-6 py-7">
        <span className="size-[110px] rounded-[10px] border border-[#E3E4EA] p-1.5">
          {png && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={png} alt="페이지 QR코드" className="size-full" />
          )}
        </span>
        <div className="flex gap-4">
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
    </div>
  );
}
