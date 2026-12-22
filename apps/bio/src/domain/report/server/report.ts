import type { Client } from '@libsql/client';
import { fillDays } from '../utils/period';
import { SCROLL_STEPS } from '../utils/scroll';

export interface EventInput {
  pageId: string;
  type: 'view' | 'click' | 'leave' | 'scroll';
  visitor: string;
  session: string;
  blockId?: string;
  item?: string;
  channel: string;
  country: string;
  city: string;
  device: string;
  dwell?: number;
}

export async function recordEvent(
  db: Client,
  event: EventInput,
  now = Date.now(),
) {
  await db.execute({
    sql: `INSERT INTO events
      (page_id, type, visitor, session, block_id, item, channel, country, city, device, dwell, ts, returning_visit)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
        EXISTS (SELECT 1 FROM events WHERE page_id = ? AND visitor = ? AND session <> ?)`,
    args: [
      event.pageId,
      event.type,
      event.visitor,
      event.session,
      event.blockId ?? null,
      event.item ?? null,
      event.channel,
      event.country,
      event.city,
      event.device,
      event.dwell ?? 0,
      now,
      event.pageId,
      event.visitor,
      event.session,
    ],
  });
}

export interface DimensionRow {
  name: string;
  views: number;
  clicks: number;
  returning: number;
  dwell: number;
}

export interface Report {
  totals: { views: number; visitors: number; clicks: number };
  days: { day: string; views: number; clicks: number }[];
  blocks: { blockId: string; clicks: number }[];
  items: { blockId: string; item: string; clicks: number }[];
  /** 구간마다 그 깊이까지 본 방문 수. 0 은 측정한 전체 방문이다 */
  scroll: { depth: number; views: number }[];
  channel: DimensionRow[];
  country: DimensionRow[];
  city: DimensionRow[];
  device: DimensionRow[];
}

export async function getReport(
  db: Client,
  pageId: string,
  from: number,
  to: number,
): Promise<Report> {
  const where = 'WHERE page_id = ? AND ts >= ? AND ts < ?';
  const args = [pageId, from, to];
  const dimension = (column: 'channel' | 'country' | 'city' | 'device') => ({
    sql: `SELECT ${column} AS name,
        SUM(type = 'view') AS views,
        SUM(type = 'click') AS clicks,
        SUM(type = 'view' AND returning_visit = 1) AS revisits,
        SUM(dwell) AS dwell
      FROM events ${where}
      GROUP BY ${column} ORDER BY views DESC, clicks DESC`,
    args,
  });
  const results = await db.batch(
    [
      {
        sql: `SELECT SUM(type = 'view') AS views, SUM(type = 'click') AS clicks,
            COUNT(DISTINCT visitor) AS visitors FROM events ${where}`,
        args,
      },
      {
        sql: `SELECT date(ts / 1000, 'unixepoch', '+9 hours') AS day,
            SUM(type = 'view') AS views, SUM(type = 'click') AS clicks
          FROM events ${where} GROUP BY day ORDER BY day`,
        args,
      },
      {
        sql: `SELECT block_id, COALESCE(item, '') AS item, COUNT(*) AS clicks
          FROM events ${where} AND type = 'click' AND block_id IS NOT NULL
          GROUP BY block_id, item ORDER BY clicks DESC`,
        args,
      },
      {
        sql: `SELECT item, COUNT(*) AS views
          FROM events ${where} AND type = 'scroll' GROUP BY item`,
        args,
      },
      dimension('channel'),
      dimension('country'),
      dimension('city'),
      dimension('device'),
    ],
    'read',
  );
  const [total, days, clicks, scroll, ...dimensions] = results.map(
    (r) => r.rows,
  );

  const items = clicks.map((r) => ({
    blockId: String(r.block_id),
    item: String(r.item),
    clicks: Number(r.clicks),
  }));
  const perBlock = new Map<string, number>();
  for (const row of items) {
    perBlock.set(row.blockId, (perBlock.get(row.blockId) ?? 0) + row.clicks);
  }
  const [channel, country, city, device] = dimensions.map((rows) =>
    rows.map((r) => ({
      name: String(r.name),
      views: Number(r.views),
      clicks: Number(r.clicks),
      returning: Number(r.revisits),
      dwell: Number(r.views)
        ? Math.round(Number(r.dwell) / Number(r.views))
        : 0,
    })),
  );

  return {
    totals: {
      views: Number(total[0].views ?? 0),
      visitors: Number(total[0].visitors ?? 0),
      clicks: Number(total[0].clicks ?? 0),
    },
    days: fillDays(
      days.map((r) => ({
        day: String(r.day),
        views: Number(r.views),
        clicks: Number(r.clicks),
      })),
      from,
      to,
    ),
    blocks: [...perBlock]
      .map(([blockId, count]) => ({ blockId, clicks: count }))
      .sort((a, b) => b.clicks - a.clicks),
    items: items.filter((i) => i.item),
    scroll: SCROLL_STEPS.map((depth) => ({
      depth,
      views: Number(
        scroll.find((r) => String(r.item) === String(depth))?.views ?? 0,
      ),
    })),
    channel,
    country,
    city,
    device,
  };
}
