import type { Design } from '@/common/doc/schema';
import { presetOf } from './theme';

/** 자리를 고르게 흩뿌린 별. 서버와 브라우저가 같은 값을 그려야 해서 난수를 쓰지 않는다. */
const STARS = Array.from({ length: 34 }, (_, i) => ({
  left: (i * 37.7) % 100,
  top: (i * 61.3) % 100,
  size: 1.5 + ((i * 7) % 5) * 0.5,
}));

const GLOWS = [
  { left: '-20%', top: '-8%' },
  { left: '45%', top: '34%' },
  { left: '-15%', top: '68%' },
];

export function BackgroundEffect({ design }: { design: Design }) {
  const { kind, preset } = design.background;
  if (kind !== 'preset') return null;
  const { glow, stars } = presetOf(preset);
  return (
    <>
      {glow?.map((color, i) => (
        <span
          key={color}
          className="bio-glow"
          style={{
            ...GLOWS[i],
            background: `radial-gradient(circle, ${color}, transparent 68%)`,
            animationDuration: `${16 + i * 5}s`,
            animationDelay: `${-i * 6}s`,
          }}
        />
      ))}
      {stars &&
        STARS.map(({ left, top, size }, i) => (
          <span
            key={i}
            className="bio-twinkle"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              animationDelay: `${-i * 0.37}s`,
            }}
          />
        ))}
    </>
  );
}
