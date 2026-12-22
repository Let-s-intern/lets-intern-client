'use client';

import { useState } from 'react';
import { niceMax } from '../utils/format';

interface Day {
  day: string;
  views: number;
  clicks: number;
}

const SERIES = [
  { key: 'clicks', name: '클릭 수', color: '#4880EE' },
  { key: 'views', name: '페이지 뷰', color: '#EF4B2F' },
] as const;

const W = 520;
const H = 230;
const LEFT = 34;
const BOTTOM = 24;
const TOP = 10;

export function TrendChart({ days }: { days: Day[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(
    Math.max(...days.map((d) => Math.max(d.views, d.clicks))),
  );
  const x = (i: number) =>
    days.length === 1
      ? (LEFT + W) / 2
      : LEFT + 8 + (i / (days.length - 1)) * (W - LEFT - 16);
  const y = (v: number) => TOP + (1 - v / max) * (H - TOP - BOTTOM);
  const labels = [
    ...new Set([0, Math.floor((days.length - 1) / 2), days.length - 1]),
  ];
  const current = hover === null ? null : days[hover];

  const move = (event: React.PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * W;
    const ratio = (px - LEFT - 8) / (W - LEFT - 16);
    setHover(
      Math.min(
        days.length - 1,
        Math.max(0, Math.round(ratio * (days.length - 1))),
      ),
    );
  };
  return (
    <section className="rounded-[10px] bg-white p-4">
      <div className="mb-3 flex gap-4 text-sm font-semibold">
        {SERIES.map(({ key, name, color }) => (
          <span key={key} className="flex items-center gap-1.5">
            <i
              className="h-2.5 w-8 rounded-[2px]"
              style={{ background: color }}
            />{' '}
            {name}
          </span>
        ))}
      </div>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          role="img"
          aria-label="날짜별 페이지 뷰와 클릭 수"
          onPointerMove={move}
          onPointerLeave={() => setHover(null)}
        >
          {[0, 0.5, 1].map((r) => (
            <g key={r}>
              <line
                x1={LEFT}
                x2={W}
                y1={y(max * r)}
                y2={y(max * r)}
                stroke="#E7E8EE"
              />
              <text
                x={LEFT - 6}
                y={y(max * r) + 4}
                textAnchor="end"
                fontSize="11"
                fill="#6B6C7A"
              >
                {(max * r).toLocaleString()}
              </text>
            </g>
          ))}
          {labels.map((i) => (
            <text
              key={i}
              x={x(i)}
              y={H - 6}
              fontSize="11"
              fill="#6B6C7A"
              textAnchor={
                days.length === 1
                  ? 'middle'
                  : i === 0
                    ? 'start'
                    : i === days.length - 1
                      ? 'end'
                      : 'middle'
              }
            >
              {days[i].day.slice(5).replace('-', '.')}
            </text>
          ))}
          {hover !== null && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={TOP}
              y2={H - BOTTOM}
              stroke="#8B8D9C"
              strokeDasharray="3 3"
            />
          )}
          {SERIES.map(({ key, color }) => (
            <g key={key}>
              <polyline
                points={days.map((d, i) => `${x(i)},${y(d[key])}`).join(' ')}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {days.map((d, i) =>
                i === hover || days.length <= 7 ? (
                  <circle
                    key={d.day}
                    cx={x(i)}
                    cy={y(d[key])}
                    r="4"
                    fill={color}
                    stroke="#FFF"
                    strokeWidth="2"
                  />
                ) : null,
              )}
            </g>
          ))}
        </svg>
        {current && hover !== null && (
          <div
            className="pointer-events-none absolute top-2 rounded-[8px] bg-black px-3 py-2 text-xs text-white"
            style={
              hover > days.length / 2
                ? { right: `${(1 - x(hover) / W) * 100 + 2}%` }
                : { left: `${(x(hover) / W) * 100 + 2}%` }
            }
          >
            <b>{current.day}</b>
            <br />
            클릭 수 {current.clicks.toLocaleString()} / 페이지 뷰{' '}
            {current.views.toLocaleString()}
          </div>
        )}
      </div>
    </section>
  );
}
