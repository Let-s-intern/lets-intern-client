/** 레이아웃 선택 카드에 넣는 그림. 54 x 54 칸 안에 그린다. */
type Rect = [x: number, y: number, w: number, h: number, r?: number];

interface Shape {
  /** 테두리만 있는 카드 */
  frame?: Rect;
  boxes: Rect[];
}

const grid = (count: number, size: number, gap: number): Rect[] =>
  Array.from({ length: count * count }, (_, i) => [
    (54 - count * size - (count - 1) * gap) / 2 + (i % count) * (size + gap),
    (54 - count * size - (count - 1) * gap) / 2 +
      Math.floor(i / count) * (size + gap),
    size,
    size,
    2.5,
  ]);

const SHAPES = {
  row: {
    frame: [2, 13, 50, 28, 4],
    boxes: [
      [9, 20, 14, 14, 1],
      [28, 20, 17, 5, 2],
      [28, 29, 17, 5, 2],
    ],
  },
  rowLarge: {
    frame: [2, 9, 50, 36, 4],
    boxes: [
      [8, 15, 21, 24, 1],
      [34, 20, 12, 5, 2],
      [34, 29, 12, 5, 2],
    ],
  },
  card: {
    frame: [3, 7, 48, 40, 4],
    boxes: [
      [9, 13, 36, 17, 1],
      [18, 35, 18, 5, 2.5],
    ],
  },
  list: {
    boxes: [
      [0, 1, 54, 14, 4],
      [0, 20, 54, 14, 4],
      [0, 39, 54, 14, 4],
    ],
  },
  grid2: { boxes: grid(2, 25, 4) },
  grid3: { boxes: grid(3, 16, 3) },
  carousel1: {
    boxes: [
      [0, 10, 35, 34, 4],
      [39, 10, 15, 34, 3],
    ],
  },
  carousel2: {
    boxes: [
      [0, 17, 20, 20, 2],
      [23, 17, 20, 20, 2],
      [46, 17, 8, 20, 2],
    ],
  },
  thumb: {
    boxes: [
      [4, 6, 46, 30, 3],
      [4, 40, 9, 9, 1.5],
      [16.3, 40, 9, 9, 1.5],
      [28.6, 40, 9, 9, 1.5],
      [41, 40, 9, 9, 1.5],
    ],
  },
  free: {
    boxes: [
      [3, 4, 22, 22, 3],
      [3, 30, 22, 20, 3],
      [29, 4, 22, 13, 3],
      [29, 21, 22, 29, 3],
    ],
  },
  photo: {
    frame: [5, 8, 44, 38, 4],
    boxes: [
      [13, 17, 9, 9, 4.5],
      [13, 32, 28, 6, 2],
    ],
  },
  featured: {
    boxes: [
      [9, 6, 36, 16, 2],
      [9, 27, 36, 4, 2],
      [9, 36, 36, 4, 2],
      [9, 45, 24, 4, 2],
    ],
  },
  bullets: {
    boxes: [
      [6, 10, 7, 7, 3.5],
      [18, 11, 30, 5, 2.5],
      [6, 24, 7, 7, 3.5],
      [18, 25, 30, 5, 2.5],
      [6, 38, 7, 7, 3.5],
      [18, 39, 30, 5, 2.5],
    ],
  },
  calendar: {
    boxes: [
      ...Array.from({ length: 28 }, (_, i): Rect => [
        6 + (i % 7) * 6.2,
        8 + Math.floor(i / 7) * 11,
        4,
        4,
        2,
      ]),
      [18, 18, 17, 6, 3],
      [30, 40, 17, 6, 3],
    ],
  },
  single: { boxes: [[14, 14, 26, 26, 4]] },
  lines: {
    boxes: [
      [8, 11, 38, 6, 3],
      [8, 24, 38, 6, 3],
      [8, 37, 38, 6, 3],
    ],
  },
  toggle: {
    frame: [6, 6, 42, 42, 6],
    boxes: [
      [6, 8, 42, 12, 0],
      [14, 26, 26, 5, 2.5],
      [14, 36, 26, 5, 2.5],
    ],
  },
  bar: {
    frame: [3, 17, 48, 20, 5],
    boxes: [[11, 24, 32, 6, 2]],
  },
  popup: {
    frame: [3, 11, 48, 32, 5],
    boxes: [
      [10, 19, 14, 16, 2],
      [28, 20, 16, 5, 2],
      [28, 29, 16, 5, 2],
    ],
  },
} satisfies Record<string, Shape>;

export type LayoutKind = keyof typeof SHAPES;

export function LayoutIcon({ kind }: { kind: LayoutKind }) {
  const { frame, boxes } = SHAPES[kind] as Shape;
  return (
    <svg viewBox="0 0 54 54" width="54" height="54" aria-hidden>
      {frame && (
        <rect
          x={frame[0] + 2}
          y={frame[1] + 2}
          width={frame[2] - 4}
          height={frame[3] - 4}
          rx={frame[4]}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />
      )}
      {boxes.map(([x, y, width, height, rx], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width={width}
          height={height}
          rx={rx}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

/** 프로필 레이아웃 카드 한 칸을 채우는 그림. */
export function ProfileLayoutArt({
  kind,
  active,
}: {
  kind: 'backdrop' | 'center' | 'banner' | 'cover';
  active: boolean;
}) {
  const fade = `fade-${kind}`;
  const tone = '#CDCED9';
  const cover = active ? '#4A4B57' : tone;
  const y = kind === 'center' ? 40 : kind === 'cover' ? 28 : 40;
  const person = (color: string) => (
    <g fill={color}>
      <circle cx="64" cy={y - 5} r="6.5" />
      <path
        d={`M53 ${y + 11}c0-7 4-9 7-9 2 1.2 6 1.2 8 0 3 0 7 2 7 9 0 1-1 1-2 1H55c-1 0-2 0-2-1z`}
      />
    </g>
  );
  return (
    <svg
      viewBox="0 0 128 100"
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
      aria-hidden
    >
      {(kind === 'backdrop' || kind === 'cover') && (
        <>
          <defs>
            <linearGradient id={fade} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.72" stopColor={cover} />
              <stop offset="1" stopColor={cover} stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect
            width="128"
            height={kind === 'cover' ? 52 : 68}
            fill={`url(#${fade})`}
          />
          {kind === 'backdrop' && person('#fff')}
        </>
      )}
      {kind === 'banner' && <rect width="128" height="49" fill={cover} />}
      {(kind === 'center' || kind === 'banner') && (
        <>
          <circle
            cx="64"
            cy="41"
            r="17.5"
            fill={tone}
            stroke="#fff"
            strokeWidth={kind === 'banner' ? 1.5 : 0}
          />
          {person('#fff')}
        </>
      )}
      {kind === 'cover' && (
        <path
          d="M48 38l11-15 8 10 5-5 9 10zM72 17a3 3 0 1 1 0 .1z"
          fill="#fff"
        />
      )}
      <rect
        x={kind === 'cover' ? 41 : 42}
        y={kind === 'cover' ? 54 : 65}
        width="45"
        height="4"
        fill={active ? '#fff' : tone}
      />
      <rect
        x="50"
        y={kind === 'cover' ? 62 : 73}
        width="29"
        height="4"
        fill={active ? '#fff' : tone}
      />
    </svg>
  );
}
