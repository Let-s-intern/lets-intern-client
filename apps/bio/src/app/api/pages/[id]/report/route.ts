import { toCsv } from '@/common/utils/csv';
import { denyGuest } from '@/domain/auth/server/session';
import { getReport } from '@/domain/report/server/report';
import { toRange } from '@/domain/report/utils/period';
import { getDb } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const denied = await denyGuest();
  if (denied) return denied;
  const query = new URL(request.url).searchParams;
  const { from, to } = toRange(
    query.get('period') ?? 'week',
    query.get('start') ?? '',
    query.get('end') ?? '',
  );
  const report = await getReport(await getDb(), (await params).id, from, to);
  if (query.get('format') !== 'csv') return Response.json(report);

  const dimension = (
    label: string,
    key: 'channel' | 'country' | 'city' | 'device',
  ) =>
    report[key].map((r) => [
      label,
      r.name,
      r.views,
      r.clicks,
      r.returning,
      r.dwell,
    ]);
  const csv = toCsv(
    ['구분', '항목', '방문', '클릭', '재방문', '평균 체류(초)'],
    [
      ...report.days.map((d) => ['날짜', d.day, d.views, d.clicks, '', '']),
      ...report.scroll
        .slice(1)
        .map((r) => ['스크롤', `${r.depth}%`, r.views, '', '', '']),
      ...dimension('채널', 'channel'),
      ...dimension('국가', 'country'),
      ...dimension('도시', 'city'),
      ...dimension('기기', 'device'),
    ],
  );
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="report.csv"',
    },
  });
}
