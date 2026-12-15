import {
  AutoThumbnailSpec,
  drawAutoThumbnail,
} from '@/domain/admin/blog/utils/autoThumbnail';
import { useEffect, useRef, useState } from 'react';

const DRAW_DELAY_MS = 200;

/**
 * 자동 썸네일 미리보기 이미지 주소(blob URL). spec 이 null 이거나 자막이 없으면 null.
 * 입력이 잦아도 잠깐 멈췄을 때만 다시 그린다
 */
export const useAutoThumbnailPreview = (spec: AutoThumbnailSpec | null) => {
  const [url, setUrl] = useState<string | null>(null);
  const currentRef = useRef<string | null>(null);
  const key = spec && spec.lines.length > 0 ? JSON.stringify(spec) : null;

  useEffect(() => {
    const replace = (next: string | null) => {
      if (currentRef.current) URL.revokeObjectURL(currentRef.current);
      currentRef.current = next;
      setUrl(next);
    };
    if (!key) {
      replace(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      drawAutoThumbnail(JSON.parse(key) as AutoThumbnailSpec)
        .then((blob) => {
          if (!cancelled) replace(URL.createObjectURL(blob));
        })
        .catch(() => {
          if (!cancelled) replace(null);
        });
    }, DRAW_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key]);

  useEffect(
    () => () => {
      if (currentRef.current) URL.revokeObjectURL(currentRef.current);
    },
    [],
  );

  return url;
};
