import { FaLink } from 'react-icons/fa6';

export interface IconProps {
  size?: number | string;
}

export function GroupLinkIcon({ size = 16 }: IconProps) {
  return (
    <span className="flex items-center justify-center" aria-hidden>
      <FaLink size={size} style={{ marginRight: '-32%' }} />
      <FaLink size={size} />
    </span>
  );
}

export function CalendarIcon({ size = 16 }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden>
      <rect x="1" y="2" width="18" height="17" rx="2.5" fill="#fff" />
      <path
        d="M1 4.5A2.5 2.5 0 0 1 3.5 2h13A2.5 2.5 0 0 1 19 4.5V7H1z"
        fill="#FBC433"
      />
      <text
        x="10"
        y="16.2"
        textAnchor="middle"
        fontSize="8.6"
        fontWeight="800"
        fill="#1F2A44"
        letterSpacing="-0.3"
      >
        31
      </text>
    </svg>
  );
}

/** 사진이 없을 때의 사람 모양 */
export function PersonShape({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <circle cx="50" cy="37" r="18.5" />
      <path d="M22 76c0-13 8-20 17-20 4 2.6 18 2.6 22 0 9 0 17 7 17 20 0 0-1 1-3 1H25c-2 0-3-1-3-1z" />
    </svg>
  );
}

const nav = {
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export function PageNavIcon({ size = 20 }: IconProps) {
  return (
    <svg {...nav} width={size} height={size}>
      <rect x="4" y="1.8" width="12.5" height="16.4" rx="2" />
      <path d="M7 6h6.5M7 10h6.5M7 14h4" />
    </svg>
  );
}

export function BrushNavIcon({ size = 20 }: IconProps) {
  return (
    <svg {...nav} width={size} height={size}>
      <path d="M4 2h12.5v7.5a2.4 2.4 0 0 1-2.4 2.4h-1.8v4.3a2 2 0 0 1-4 0v-4.3H6.4A2.4 2.4 0 0 1 4 9.5zM4 8h12.5M9 2v3M12.5 2v2" />
    </svg>
  );
}

export function BarsNavIcon({ size = 20 }: IconProps) {
  return (
    <svg {...nav} width={size} height={size}>
      <rect x="1.6" y="10" width="4" height="8" rx="1.8" />
      <rect x="8" y="5.5" width="4" height="12.5" rx="1.8" />
      <rect x="14.4" y="2" width="4" height="16" rx="1.8" />
    </svg>
  );
}
