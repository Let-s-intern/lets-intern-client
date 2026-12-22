import type { Design } from '@/common/doc/schema';

type StickerData = Design['stickers'][number];

export const STICKER_SHAPES: Record<
  string,
  { name: string; group: string; color: string; path: string }
> = {
  star: {
    name: '별',
    group: '도형',
    color: '#FFC83D',
    path: 'M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z',
  },
  heart: {
    name: '하트',
    group: '도형',
    color: '#FF5C7C',
    path: 'M50 88C12 60 8 40 14 27c8-17 28-14 36 1 8-15 28-18 36-1 6 13 2 33-36 61z',
  },
  sparkle: {
    name: '반짝',
    group: '도형',
    color: '#7B61FF',
    path: 'M50 4c4 32 14 42 46 46-32 4-42 14-46 46-4-32-14-42-46-46 32-4 42-14 46-46z',
  },
  bolt: {
    name: '번개',
    group: '도형',
    color: '#FF8A3D',
    path: 'M58 4L18 56h26l-8 40 46-56H54z',
  },
  flower: {
    name: '꽃',
    group: '자연',
    color: '#FF9EC4',
    path: 'M50 34a18 18 0 1 1 14 8 18 18 0 1 1 0 20 18 18 0 1 1-28 0 18 18 0 1 1 0-20 18 18 0 1 1 14-8zm0 8a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  },
  leaf: {
    name: '잎',
    group: '자연',
    color: '#4CBF73',
    path: 'M12 88C8 40 34 10 90 10c2 54-26 82-66 70l28-36-34 30z',
  },
  cloud: {
    name: '구름',
    group: '자연',
    color: '#9CCBFF',
    path: 'M26 78a20 20 0 0 1-2-40 28 28 0 0 1 53-4 22 22 0 0 1 1 44z',
  },
  sun: {
    name: '해',
    group: '자연',
    color: '#FFB020',
    path: 'M50 28a22 22 0 1 0 0 44 22 22 0 0 0 0-44zM46 4h8v16h-8zM46 80h8v16h-8zM4 46h16v8H4zM80 46h16v8H80zM15 21l6-6 11 11-6 6zM68 74l6-6 11 11-6 6zM79 15l6 6-11 11-6-6zM26 68l6 6-11 11-6-6z',
  },
  arrow: {
    name: '화살표',
    group: '표시',
    color: '#111111',
    path: 'M42 6h16v54h20L50 94 22 60h20z',
  },
  check: {
    name: '체크',
    group: '표시',
    color: '#2F7CF6',
    path: 'M50 4a46 46 0 1 0 0 92 46 46 0 0 0 0-92zm-7 66L22 50l8-8 13 12 27-27 8 8z',
  },
  ribbon: {
    name: '리본',
    group: '표시',
    color: '#EF4B2F',
    path: 'M20 4h60v92L50 74 20 96z',
  },
  bubble: {
    name: '말풍선',
    group: '표시',
    color: '#46C2B3',
    path: 'M10 10h80v58H52L30 92V68H10z',
  },
};

export function StickerShape({
  shape,
  size,
}: {
  shape: string;
  size: number | string;
}) {
  const data = STICKER_SHAPES[shape];
  if (!data) return null;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      <path d={data.path} fill={data.color} fillRule="evenodd" />
    </svg>
  );
}

export function StickerLayer({
  stickers,
  onMove,
}: {
  stickers: StickerData[];
  /** 편집 중일 때만 넘긴다. 끌어서 옮길 수 있게 된다 */
  onMove?: (id: string, x: number, y: number) => void;
}) {
  const drag = (event: React.PointerEvent<HTMLDivElement>, id: string) => {
    const layer = event.currentTarget.parentElement;
    const box = layer?.getBoundingClientRect();
    if (!onMove || !layer || !box || !event.buttons) return;
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y =
      (event.clientY - box.top) * (layer.offsetHeight / (box.height || 1));
    onMove(id, Math.min(100, Math.max(0, x)), Math.min(4000, Math.max(0, y)));
  };
  return (
    <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {stickers.map((s) => (
        <div
          key={s.id}
          className={
            onMove
              ? 'pointer-events-auto absolute cursor-move touch-none'
              : 'absolute'
          }
          style={{
            left: `${s.x}%`,
            top: s.y,
            width: s.size,
            transform: `translate(-50%, -50%) rotate(${s.rotate}deg)`,
          }}
          onPointerDown={(e) =>
            onMove && e.currentTarget.setPointerCapture(e.pointerId)
          }
          onPointerMove={(e) => drag(e, s.id)}
        >
          {s.kind === 'shape' ? (
            <StickerShape shape={s.value} size={s.size} />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.value} alt="" draggable={false} className="w-full" />
          )}
        </div>
      ))}
    </div>
  );
}
