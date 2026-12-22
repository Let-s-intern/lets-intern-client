import type { Client } from '@libsql/client';
import { type BioDoc, createDoc, docSchema, newId } from '@/common/doc/schema';

export interface PageRow {
  id: string;
  slug: string;
  doc: BioDoc;
  version: number;
}

export interface PageSummary {
  id: string;
  slug: string;
  title: string;
  image: string;
}

function toPage(row: Record<string, unknown> | undefined): PageRow | null {
  if (!row) return null;
  return {
    id: String(row.id),
    slug: String(row.slug),
    doc: docSchema.parse(JSON.parse(String(row.doc))),
    version: Number(row.version),
  };
}

const isUnique = (error: unknown) =>
  error instanceof Error && /UNIQUE constraint/i.test(error.message);

export async function listPages(db: Client): Promise<PageSummary[]> {
  const { rows } = await db.execute(
    `SELECT id, slug, json_extract(doc, '$.profile.title') AS title,
            COALESCE(NULLIF(json_extract(doc, '$.profile.image'), ''),
                     json_extract(doc, '$.profile.cover')) AS image
     FROM pages ORDER BY created_at`,
  );
  return rows.map((row) => ({
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title ?? ''),
    image: String(row.image ?? ''),
  }));
}

export async function getPage(db: Client, id: string) {
  const { rows } = await db.execute({
    sql: 'SELECT * FROM pages WHERE id = ?',
    args: [id],
  });
  return toPage(rows[0]);
}

export async function getPageBySlug(db: Client, slug: string) {
  const { rows } = await db.execute({
    sql: 'SELECT * FROM pages WHERE slug = ?',
    args: [slug],
  });
  return toPage(rows[0]);
}

/** 이미 쓰는 주소면 null. */
export async function createPage(
  db: Client,
  slug: string,
  settings: Partial<BioDoc['settings']> = {},
) {
  const id = newId();
  const now = Date.now();
  const doc = createDoc();
  Object.assign(doc.settings, settings);
  try {
    await db.execute({
      sql: 'INSERT INTO pages (id, slug, doc, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      args: [id, slug, JSON.stringify(doc), now, now],
    });
    return id;
  } catch (error) {
    if (isUnique(error)) return null;
    throw error;
  }
}

/** 읽은 뒤 다른 사람이 저장했으면 null. 덮어쓰지 않는다. */
export async function saveDoc(
  db: Client,
  id: string,
  doc: BioDoc,
  version: number,
): Promise<number | null> {
  const { rowsAffected } = await db.execute({
    sql: 'UPDATE pages SET doc = ?, version = version + 1, updated_at = ? WHERE id = ? AND version = ?',
    args: [JSON.stringify(doc), Date.now(), id, version],
  });
  return rowsAffected ? version + 1 : null;
}

export async function renamePage(db: Client, id: string, slug: string) {
  try {
    await db.execute({
      sql: 'UPDATE pages SET slug = ? WHERE id = ?',
      args: [slug, id],
    });
    return true;
  } catch (error) {
    if (isUnique(error)) return false;
    throw error;
  }
}

export async function deletePage(db: Client, id: string) {
  await db.batch(
    ['submissions WHERE page_id', 'events WHERE page_id', 'pages WHERE id'].map(
      (target) => ({ sql: `DELETE FROM ${target} = ?`, args: [id] }),
    ),
    'write',
  );
}
