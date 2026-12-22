'use client';

import { useState } from 'react';
import type { DimensionRow } from '../server/report';
import { percent, toSlices } from '../utils/format';

function seconds(value: number): string {
  return value < 60
    ? `${value}초`
    : `${Math.floor(value / 60)}분 ${value % 60}초`;
}

type Slices = ReturnType<typeof toSlices>;

function Bars({ slices }: { slices: Slices }) {
  const max = Math.max(...slices.map((s) => s.views));
  return (
    <div className="mb-5 flex flex-col gap-2">
      {slices.map((s) => (
        <div
          key={s.name}
          className="flex items-center gap-3 text-[13px]"
          title={`${s.name} ${s.views.toLocaleString()}회`}
        >
          <span className="w-24 shrink-0 truncate font-semibold">{s.name}</span>
          <span className="flex-1">
            <i
              className="block h-4 rounded-r-[4px] bg-[#257de0]"
              style={{ width: `${(s.views / max) * 100}%` }}
            />
          </span>
          <span className="w-12 text-right">{s.share}%</span>
        </div>
      ))}
    </div>
  );
}

function Stack({ slices }: { slices: Slices }) {
  return (
    <div className="mb-5 flex h-12 gap-0.5 overflow-hidden rounded-[6px]">
      {slices.map((s) => (
        <i
          key={s.name}
          title={`${s.name} ${s.share}%`}
          style={{ width: `${s.share}%`, background: s.color }}
        />
      ))}
    </div>
  );
}

function Donut({ slices }: { slices: Slices }) {
  const length = 2 * Math.PI * 60;
  let offset = 0;
  return (
    <svg
      viewBox="0 0 160 160"
      className="mx-auto mb-5 size-[180px]"
      role="img"
      aria-label="기기별 방문 비율"
    >
      {slices.map((s) => {
        const part = (s.share / 100) * length;
        const start = offset;
        offset += part;
        return (
          <circle
            key={s.name}
            cx="80"
            cy="80"
            r="60"
            fill="none"
            stroke={s.color}
            strokeWidth="28"
            strokeDasharray={`${Math.max(0.5, part - (slices.length > 1 ? 2 : 0))} ${length}`}
            strokeDashoffset={-start}
            transform="rotate(-90 80 80)"
          >
            <title>{`${s.name} ${s.share}%`}</title>
          </circle>
        );
      })}
      <text x="80" y="78" textAnchor="middle" fontSize="13" fill="#6B6C7A">
        {slices[0].name}
      </text>
      <text x="80" y="98" textAnchor="middle" fontSize="18" fontWeight="700">
        {slices[0].share}%
      </text>
    </svg>
  );
}

const CHARTS = { bars: Bars, stack: Stack, donut: Donut };

export function Dimension({
  title,
  column,
  rows,
  chart,
  children,
}: {
  title: string;
  column: string;
  rows: DimensionRow[];
  chart?: keyof typeof CHARTS;
  children?: React.ReactNode;
}) {
  const [all, setAll] = useState(false);
  const slices = toSlices(rows);
  const Chart = chart && CHARTS[chart];
  const colored = chart === 'stack' || chart === 'donut';
  return (
    <section className="rounded-[10px] bg-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold">{title}</h2>
        {rows.length > 5 && (
          <button
            type="button"
            className="rounded-[4px] bg-black px-2.5 py-1.5 text-xs font-semibold text-white"
            onClick={() => setAll(!all)}
          >
            {all ? '접기' : `전체보기 ${rows.length}`}
          </button>
        )}
      </div>
      {children}
      {Chart && slices.length > 0 && <Chart slices={slices} />}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-right text-[13px]">
          <thead>
            <tr className="[&>th]:pb-2 [&>th]:font-semibold">
              <th className="text-left">{column}</th>
              <th>방문</th>
              <th>클릭</th>
              <th>재방문</th>
              <th>평균 체류</th>
            </tr>
          </thead>
          <tbody>
            {(all ? rows : rows.slice(0, 5)).map((row, i) => (
              <tr key={row.name} className="[&>td]:py-1.5 [&>td]:align-top">
                <td className="text-left font-semibold">
                  {colored && (
                    <i
                      className="mr-1.5 inline-block size-2.5 rounded-[2px]"
                      style={{ background: slices[i]?.color ?? '#B9BAC6' }}
                    />
                  )}
                  {row.name}
                </td>
                <td>{row.views.toLocaleString()}</td>
                <td>
                  {row.clicks.toLocaleString()}{' '}
                  <span className="text-sub">
                    ({percent(row.clicks, row.views)}%)
                  </span>
                </td>
                <td>
                  {row.returning.toLocaleString()}{' '}
                  <span className="text-sub">
                    ({percent(row.returning, row.views)}%)
                  </span>
                </td>
                <td>{seconds(row.dwell)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="py-6 text-center text-sm text-sub">
            이 기간에는 기록이 없습니다
          </p>
        )}
      </div>
    </section>
  );
}
