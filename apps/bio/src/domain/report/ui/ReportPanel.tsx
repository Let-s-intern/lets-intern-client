'use client';

import { Eye, MousePointer2, Percent, Search } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import type { Report } from '../server/report';
import { countryName } from '../utils/country';
import { percent } from '../utils/format';
import { PERIODS } from '../utils/period';
import { Dimension } from './Dimension';
import { TrendChart } from './TrendChart';

const WorldMap = dynamic(() => import('./WorldMap'), { ssr: false });

export interface BlockLabel {
  id: string;
  type: string;
  label: string;
}

function BlockClicks({
  report,
  labels,
}: {
  report: Report;
  labels: BlockLabel[];
}) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'clicks' | 'page'>('clicks');
  const rows = useMemo(() => {
    const clicks = new Map(report.blocks.map((b) => [b.blockId, b.clicks]));
    const known = labels.map((l) => ({ ...l, clicks: clicks.get(l.id) ?? 0 }));
    const removed = report.blocks
      .filter((b) => !labels.some((l) => l.id === b.blockId))
      .map((b) => ({
        id: b.blockId,
        type: '삭제된 블럭',
        label: '',
        clicks: b.clicks,
      }));
    const all = [...known, ...removed];
    return sort === 'clicks' ? all.sort((a, b) => b.clicks - a.clicks) : all;
  }, [report, labels, sort]);
  const shown = rows.filter((r) =>
    `${r.type} ${r.label}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="rounded-[10px] bg-white p-4">
      <h2 className="mb-4 text-base font-bold">블럭별 클릭</h2>
      <div className="mb-3 flex gap-2">
        <label className="flex h-11 flex-1 items-center gap-2 rounded-[5px] border border-sub px-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="블럭 검색"
            aria-label="블럭 검색"
            className="min-w-0 flex-1 outline-none"
          />
          <Search size={17} className="text-sub" />
        </label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          aria-label="정렬"
          className="rounded-[5px] border border-sub bg-white px-2 text-sm font-semibold"
        >
          <option value="clicks">클릭순</option>
          <option value="page">페이지 순서</option>
        </select>
      </div>
      <ul className="divide-y divide-[#ECECF0] text-sm">
        {shown.map((row) => (
          <li key={row.id} className="py-3">
            <p className="flex justify-between gap-3">
              <span className="min-w-0 truncate">
                <b>{row.type}</b> <span className="text-sub">{row.label}</span>
              </span>
              <span className="shrink-0">
                <b>{row.clicks.toLocaleString()}</b>{' '}
                <span className="text-sub">
                  ({percent(row.clicks, report.totals.clicks)}%)
                </span>
              </span>
            </p>
            {report.items
              .filter((i) => i.blockId === row.id)
              .map((i) => (
                <p
                  key={i.item}
                  className="mt-1.5 flex justify-between gap-3 pl-4 text-[13px] text-[#4A4B57]"
                >
                  <span className="truncate">{i.item}</span>
                  <span>{i.clicks.toLocaleString()}</span>
                </p>
              ))}
          </li>
        ))}
      </ul>
      {!shown.length && (
        <p className="py-6 text-center text-sm text-sub">
          찾는 블럭이 없습니다
        </p>
      )}
    </section>
  );
}

export function ReportPanel({
  pageId,
  labels,
}: {
  pageId: string;
  labels: BlockLabel[];
}) {
  const [period, setPeriod] = useState('week');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [report, setReport] = useState<Report | null>(null);
  const [failed, setFailed] = useState(false);
  const ready = period !== 'custom' || Boolean(start && end && start <= end);
  const query = new URLSearchParams({ period, start, end }).toString();

  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    setFailed(false);
    fetch(`/api/pages/${pageId}/report?${query}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then(setReport)
      .catch(() => !controller.signal.aborted && setFailed(true));
    return () => controller.abort();
  }, [pageId, query, ready]);

  const countries = useMemo(
    () =>
      report?.country.map((r) => ({ ...r, name: countryName(r.name) })) ?? [],
    [report],
  );
  const names = new Map(labels.map((l) => [l.id, l.label || l.type]));
  const totals = report?.totals;
  const stats = [
    {
      name: '페이지 뷰',
      icon: Eye,
      value: `${totals?.views.toLocaleString() ?? '-'}회`,
    },
    {
      name: '클릭 수',
      icon: MousePointer2,
      value: `${totals?.clicks.toLocaleString() ?? '-'}회`,
    },
    {
      name: '클릭율',
      icon: Percent,
      value: totals ? `${percent(totals.clicks, totals.views)}%` : '-',
    },
  ];
  const dateClass =
    'h-[46px] rounded-[5px] border border-sub bg-white px-2 text-sm';
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          aria-label="조회 기간"
          className="h-[46px] min-w-[110px] rounded-[5px] border border-sub bg-white px-2 text-base font-semibold"
        >
          {PERIODS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        {period === 'custom' && (
          <>
            <input
              type="date"
              aria-label="시작일"
              value={start}
              max={end || undefined}
              onChange={(e) => setStart(e.target.value)}
              className={dateClass}
            />
            <input
              type="date"
              aria-label="종료일"
              value={end}
              min={start || undefined}
              onChange={(e) => setEnd(e.target.value)}
              className={dateClass}
            />
          </>
        )}
        {ready && (
          <a
            href={`/api/pages/${pageId}/report?${query}&format=csv`}
            className="flex h-[46px] items-center rounded-[5px] border border-sub bg-white px-4 font-semibold"
          >
            다운로드
          </a>
        )}
      </div>
      {failed && (
        <p
          role="alert"
          className="rounded-[10px] bg-white p-4 text-sm text-danger"
        >
          통계를 불러오지 못했습니다. 기간을 다시 선택해 주세요
        </p>
      )}
      <div className="grid grid-cols-3 divide-x divide-white/50 rounded-[10px] bg-black py-3 text-center text-white">
        {stats.map(({ name, icon: Icon, value }) => (
          <div key={name}>
            <p className="flex items-center justify-center gap-1 text-sm">
              <Icon size={15} /> {name}
            </p>
            <p className="mt-1 text-xl font-bold">{value}</p>
          </div>
        ))}
      </div>
      {report && (
        <>
          <p className="text-right text-xs text-sub">
            방문자 {report.totals.visitors.toLocaleString()}명. 로그인한 직원과
            검색 봇은 세지 않습니다
          </p>
          <TrendChart days={report.days} />
          <section className="rounded-[10px] bg-white p-4">
            <h2 className="mb-3 text-base font-bold">BEST 클릭</h2>
            <ol className="flex flex-col gap-3 text-sm">
              {report.blocks.slice(0, 5).map((b, i) => (
                <li key={b.blockId} className="flex items-center gap-3">
                  <b className="flex size-6 items-center justify-center rounded-[4px] bg-black text-xs text-white">
                    {i + 1}
                  </b>
                  <span className="min-w-0 flex-1 truncate">
                    {names.get(b.blockId) ?? '삭제된 블럭'}
                  </span>
                  <b>{b.clicks.toLocaleString()}회</b>
                </li>
              ))}
            </ol>
            {!report.blocks.length && (
              <p className="py-4 text-center text-sm text-sub">
                아직 클릭이 없습니다
              </p>
            )}
          </section>
          <Dimension
            title="유입 채널"
            column="채널"
            rows={report.channel}
            chart="bars"
          />
          <Dimension title="유입 국가" column="국가" rows={countries}>
            <WorldMap rows={report.country} />
          </Dimension>
          <Dimension
            title="유입 도시"
            column="도시"
            rows={report.city}
            chart="stack"
          />
          <Dimension
            title="유입 기기"
            column="기기"
            rows={report.device}
            chart="donut"
          />
          <BlockClicks report={report} labels={labels} />
        </>
      )}
    </div>
  );
}
