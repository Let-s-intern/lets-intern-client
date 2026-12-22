'use client';

import {
  Bell,
  Contact,
  Download,
  Handshake,
  type LucideIcon,
  MessageCircleMore,
  PenLine,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ConfirmModal, Modal } from '@/common/ui/Modal';
import {
  SUBMISSION_KINDS,
  type Submission,
  type SubmissionKind,
} from '../kinds';

const ICONS: Record<
  SubmissionKind,
  { icon: LucideIcon; bg: string; fg?: string }
> = {
  proposal: { icon: Handshake, bg: '#55FF7F' },
  inquiry: { icon: MessageCircleMore, bg: '#C6E90E' },
  file: { icon: Download, bg: '#92EBFD' },
  customer: { icon: Contact, bg: '#8F109A', fg: '#FFFFFF' },
  guestbook: { icon: PenLine, bg: '#F4B974' },
  subscribe: { icon: Bell, bg: '#F6CB5C' },
};

function Reply({
  row,
  onSave,
}: {
  row: Submission;
  onSave: (reply: string) => void;
}) {
  const [text, setText] = useState(row.reply);
  return (
    <div className="mt-2 flex gap-2">
      <input
        value={text}
        maxLength={1000}
        onChange={(e) => setText(e.target.value)}
        aria-label="답글"
        placeholder="답글"
        className="min-w-0 flex-1 rounded-[5px] border border-line px-3 py-2"
      />
      <button
        type="button"
        disabled={text.trim() === row.reply}
        onClick={() => onSave(text)}
        className="rounded-[5px] bg-black px-4 font-semibold text-white disabled:opacity-30"
      >
        저장
      </button>
    </div>
  );
}

function SubmissionList({
  endpoint,
  kind,
  onClose,
  onChanged,
}: {
  endpoint: string;
  kind: SubmissionKind;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [rows, setRows] = useState<Submission[] | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [error, setError] = useState('');
  const name = SUBMISSION_KINDS.find((k) => k.id === kind)?.name ?? '';

  const load = useCallback(async () => {
    const response = await fetch(`${endpoint}?kind=${kind}`);
    if (response.ok) setRows(await response.json());
    else setError('내역을 불러오지 못했습니다');
  }, [endpoint, kind]);
  useEffect(() => {
    load();
  }, [load]);

  const send = async (url: string, init: RequestInit) => {
    const response = await fetch(url, init);
    setError(response.ok ? '' : '처리하지 못했습니다. 다시 시도해 주세요');
    setRemoving(null);
    await load();
    onChanged();
  };
  if (removing) {
    return (
      <ConfirmModal
        title="접수 내역 삭제"
        message="이 내역을 지우면 되돌릴 수 없습니다"
        action="삭제"
        onClose={() => setRemoving(null)}
        onConfirm={() =>
          send(`${endpoint}?submissionId=${removing}`, { method: 'DELETE' })
        }
      />
    );
  }
  return (
    <Modal title={name} wide onClose={onClose}>
      <div className="mb-3 flex items-center justify-between text-sm">
        <span>최근 {rows?.length ?? 0}건</span>
        <a
          href={`${endpoint}?kind=${kind}&format=csv`}
          className="rounded-[5px] border border-line px-3 py-2 font-semibold"
        >
          전체 다운로드
        </a>
      </div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-danger">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {rows?.map((row) => (
          <li
            key={row.id}
            className="rounded-[8px] border border-line p-4 text-sm"
          >
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {row.item && <b>{row.item}</b>}
              {[row.name, row.email, row.phone].filter(Boolean).map((v) => (
                <span key={v}>{v}</span>
              ))}
              <span className="ml-auto text-xs text-sub">
                {new Date(row.createdAt).toLocaleString('ko-KR', {
                  timeZone: 'Asia/Seoul',
                  dateStyle: 'short',
                  timeStyle: 'short',
                })}
              </span>
              <button
                type="button"
                className="text-xs text-danger"
                onClick={() => setRemoving(row.id)}
              >
                삭제
              </button>
            </p>
            {row.message && (
              <p className="mt-2 whitespace-pre-line">{row.message}</p>
            )}
            {row.marketing && (
              <p className="mt-2 text-xs text-sub">광고 수신 동의</p>
            )}
            {kind === 'guestbook' && (
              <Reply
                row={row}
                onSave={(reply) =>
                  send(endpoint, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ submissionId: row.id, reply }),
                  })
                }
              />
            )}
          </li>
        ))}
      </ul>
      {rows?.length === 0 && (
        <p className="py-10 text-center text-sm text-sub">
          아직 접수된 내역이 없습니다
        </p>
      )}
    </Modal>
  );
}

export function ManagePanel({ pageId }: { pageId: string }) {
  const endpoint = `/api/pages/${pageId}/submissions`;
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  const [kind, setKind] = useState<SubmissionKind | null>(null);
  const load = useCallback(async () => {
    const response = await fetch(endpoint);
    if (response.ok) setCounts(await response.json());
  }, [endpoint]);
  useEffect(() => {
    load();
  }, [load]);
  const total = Object.values(counts ?? {}).reduce((a, b) => a + b, 0);
  return (
    <section className="overflow-hidden rounded-[10px] bg-white">
      <h2 className="flex h-[54px] items-center gap-5 bg-black px-5 font-bold text-white">
        고객 정보{' '}
        <span className="border-l border-white/60 pl-5 font-semibold">
          총 {counts ? total : '-'}건
        </span>
      </h2>
      <ul className="py-2.5">
        {SUBMISSION_KINDS.map(({ id, name }) => {
          const { icon: Icon, bg, fg } = ICONS[id];
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => setKind(id)}
                className="flex h-12 w-full items-center gap-2 px-5 text-lg font-bold hover:bg-[#F8F8FA]"
              >
                <span
                  className="flex size-[23px] items-center justify-center rounded-[5px]"
                  style={{ background: bg, color: fg }}
                >
                  <Icon size={15} />
                </span>
                {name}
                <span className="ml-auto font-semibold text-sub">
                  {counts?.[id] ?? (counts ? 0 : '-')}건
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {kind && (
        <SubmissionList
          endpoint={endpoint}
          kind={kind}
          onClose={() => setKind(null)}
          onChanged={load}
        />
      )}
    </section>
  );
}

/** 광고 수신에 동의한 사람 목록. 발송은 하지 않고 명단만 내려받는다. */
export function MarketingPanel({ pageId }: { pageId: string }) {
  const endpoint = `/api/pages/${pageId}/submissions?kind=marketing`;
  const [rows, setRows] = useState<Submission[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    fetch(endpoint)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then(setRows)
      .catch(() => setFailed(true));
  }, [endpoint]);
  return (
    <section className="overflow-hidden rounded-[10px] bg-white">
      <h2 className="flex h-[54px] items-center gap-5 bg-black px-5 font-bold text-white">
        광고 수신 동의자
        <span className="border-l border-white/60 pl-5 font-semibold">
          {rows
            ? `${rows.length}${rows.length === 500 ? '명 이상' : '명'}`
            : '-'}
        </span>
        <a
          href={`${endpoint}&format=csv`}
          className="ml-auto text-sm underline"
        >
          명단 다운로드
        </a>
      </h2>
      <div className="p-5 text-sm">
        <p className="mb-4 text-sub">
          구독, 고객정보, 파일공유에서 광고 수신에 동의한 이메일입니다. 메일은
          여기서 보내지 않으니 명단을 내려받아 발송 도구에서 사용해 주세요
        </p>
        {failed && (
          <p role="alert" className="text-danger">
            명단을 불러오지 못했습니다
          </p>
        )}
        <ul className="divide-y divide-[#ECECF0]">
          {rows?.map((row) => (
            <li key={row.id} className="flex justify-between gap-3 py-3">
              <span className="truncate font-semibold">{row.email}</span>
              <span className="shrink-0 text-sub">
                {SUBMISSION_KINDS.find((k) => k.id === row.kind)?.name}
              </span>
            </li>
          ))}
        </ul>
        {rows?.length === 0 && (
          <p className="py-8 text-center text-sub">
            아직 동의한 사람이 없습니다
          </p>
        )}
      </div>
    </section>
  );
}
