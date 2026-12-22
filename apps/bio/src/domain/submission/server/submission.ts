import type { Client } from '@libsql/client';
import { z } from 'zod';
import { type BioDoc, newId } from '@/common/doc/schema';
import type { GuestbookEntry } from '@/common/viewer/context';
import type { Submission, SubmissionKind } from '../kinds';

export const submitSchema = z.object({
  pageId: z.string().max(64),
  blockId: z.string().max(64).default(''),
  kind: z.enum([
    'proposal',
    'inquiry',
    'file',
    'customer',
    'guestbook',
    'subscribe',
  ]),
  item: z.string().trim().max(200).default(''),
  name: z.string().trim().max(50).default(''),
  email: z.string().trim().max(200).default(''),
  phone: z.string().trim().max(30).default(''),
  message: z.string().trim().max(3000).default(''),
  consent: z.boolean().default(false),
  marketing: z.boolean().default(false),
});
export type SubmitInput = z.infer<typeof submitSchema>;

type Field = 'name' | 'email' | 'phone' | 'message';
const LABEL: Record<Field, string> = {
  name: '이름을',
  email: '이메일을',
  phone: '휴대폰번호를',
  message: '내용을',
};

/** 페이지 설정이 요구하는 항목. 받을 수 없는 접수면 null. */
export function requiredFields(
  doc: BioDoc,
  input: Pick<SubmitInput, 'kind' | 'blockId'>,
): Field[] | null {
  if (input.kind === 'proposal') {
    return doc.profile.visible && doc.profile.proposal
      ? ['name', 'email', 'message']
      : null;
  }
  if (input.kind === 'subscribe') {
    return ['both', 'subscribe'].includes(doc.design.share) ? ['email'] : null;
  }
  const block = doc.blocks.find((b) => b.id === input.blockId);
  if (!block || block.type !== input.kind) return null;
  if (block.type === 'guestbook') return ['name', 'message'];
  if (
    block.type === 'inquiry' ||
    block.type === 'file' ||
    block.type === 'customer'
  ) {
    const { collect } = block.data;
    const fields = (['name', 'email', 'phone'] as const).filter(
      (f) => collect[f],
    );
    return block.type === 'inquiry' ? [...fields, 'message'] : fields;
  }
  return null;
}

/** doc 은 방문자에게 공개된 문서여야 한다. 문제가 없으면 빈 문자열. */
export function validateSubmission(doc: BioDoc, input: SubmitInput): string {
  const fields = requiredFields(doc, input);
  if (!fields) return '접수할 수 없는 항목입니다';
  for (const field of fields) {
    if (!input[field]) return `${LABEL[field]} 입력해 주세요`;
  }
  if (input.email && !z.string().email().safeParse(input.email).success) {
    return '이메일 형식을 확인해 주세요';
  }
  if (input.phone && !/^\+?[\d\s-]{8,20}$/.test(input.phone)) {
    return '휴대폰번호 형식을 확인해 주세요';
  }
  if (!input.consent && input.kind !== 'guestbook') {
    return '개인정보 수집 및 이용에 동의해 주세요';
  }
  if (input.kind === 'subscribe' && !input.marketing) {
    return '광고성 정보 수신에 동의해 주세요';
  }
  return '';
}

export async function insertSubmission(db: Client, input: SubmitInput) {
  await db.execute({
    sql: `INSERT INTO submissions
      (id, page_id, block_id, kind, item, name, email, phone, message, marketing, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      newId(),
      input.pageId,
      input.blockId || null,
      input.kind,
      input.item,
      input.name,
      input.email,
      input.phone,
      input.message,
      input.marketing ? 1 : 0,
      Date.now(),
    ],
  });
}

export async function countSubmissions(
  db: Client,
  pageId: string,
): Promise<Record<string, number>> {
  const { rows } = await db.execute({
    sql: 'SELECT kind, COUNT(*) AS n FROM submissions WHERE page_id = ? GROUP BY kind',
    args: [pageId],
  });
  return Object.fromEntries(rows.map((r) => [String(r.kind), Number(r.n)]));
}

/** kind 가 'marketing' 이면 광고 수신에 동의한 사람만 이메일별로 하나씩 돌려준다. */
export async function listSubmissions(
  db: Client,
  pageId: string,
  kind: SubmissionKind | 'marketing',
  limit = 500,
): Promise<Submission[]> {
  const filter =
    kind === 'marketing'
      ? `marketing = 1 AND email <> '' AND ? = 'marketing' GROUP BY lower(email)`
      : 'kind = ?';
  const { rows } = await db.execute({
    sql: `SELECT * FROM submissions WHERE page_id = ? AND ${filter} ORDER BY created_at DESC LIMIT ?`,
    args: [pageId, kind, limit],
  });
  return rows.map((r) => ({
    id: String(r.id),
    kind: String(r.kind) as SubmissionKind,
    item: String(r.item),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone),
    message: String(r.message),
    marketing: Boolean(r.marketing),
    reply: String(r.reply),
    createdAt: Number(r.created_at),
  }));
}

export async function listGuestbook(
  db: Client,
  pageId: string,
): Promise<GuestbookEntry[]> {
  const { rows } = await db.execute({
    sql: `SELECT id, block_id, name, message, reply, created_at FROM submissions
      WHERE page_id = ? AND kind = 'guestbook' ORDER BY created_at DESC LIMIT 100`,
    args: [pageId],
  });
  return rows.map((r) => ({
    id: String(r.id),
    blockId: String(r.block_id),
    name: String(r.name),
    message: String(r.message),
    reply: String(r.reply),
    createdAt: Number(r.created_at),
  }));
}
