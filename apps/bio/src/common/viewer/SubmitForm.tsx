'use client';

import { useState } from 'react';
import type { Collect } from '@/common/doc/schema';
import { useViewer } from './context';
import { buttonStyle } from './parts';

type Kind =
  | 'proposal'
  | 'inquiry'
  | 'file'
  | 'customer'
  | 'guestbook'
  | 'subscribe';

export interface SubmitResult {
  files?: { id: string; name: string; src: string }[];
}

const input =
  'w-full rounded-[12px] border border-[#D0D0DA] bg-white px-4 py-3 text-base text-[#111] placeholder:text-[#8B8D9C]';

export function SubmitForm({
  kind,
  blockId = '',
  item = '',
  collect,
  message,
  template = '',
  button,
  onDone,
}: {
  kind: Kind;
  blockId?: string;
  item?: string;
  collect: Collect;
  /** 내용 칸의 안내 문구. 없으면 내용 칸을 숨긴다 */
  message?: string;
  template?: string;
  button: string;
  onDone?: (result: SubmitResult) => void;
}) {
  const { pageId, preview } = useViewer();
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const marketing = ['subscribe', 'customer', 'file'].includes(kind);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (preview) {
      setError('미리보기에서는 접수되지 않습니다');
      return;
    }
    const form = new FormData(event.currentTarget);
    setState('sending');
    setError('');
    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageId,
          blockId,
          kind,
          item,
          name: form.get('name') ?? '',
          email: form.get('email') ?? '',
          phone: form.get('phone') ?? '',
          message: form.get('message') ?? '',
          consent: form.has('consent'),
          marketing: form.has('marketing'),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setState('done');
      onDone?.(result);
    } catch (e) {
      setState('idle');
      setError(
        e instanceof Error && e.message
          ? e.message
          : '접수하지 못했습니다. 다시 시도해 주세요',
      );
    }
  };

  if (state === 'done') {
    return (
      <p role="status" className="py-6 text-center font-semibold">
        {kind === 'subscribe' ? '구독했습니다' : '접수했습니다'}
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-3 text-left">
      {collect.name && (
        <input
          name="name"
          required
          maxLength={50}
          placeholder="이름"
          aria-label="이름"
          autoComplete="name"
          className={input}
        />
      )}
      {collect.email && (
        <input
          name="email"
          type="email"
          required
          maxLength={200}
          placeholder="이메일"
          aria-label="이메일"
          autoComplete="email"
          className={input}
        />
      )}
      {collect.phone && (
        <input
          name="phone"
          type="tel"
          required
          maxLength={30}
          placeholder="휴대폰번호"
          aria-label="휴대폰번호"
          autoComplete="tel"
          className={input}
        />
      )}
      {message && (
        <textarea
          name="message"
          required
          maxLength={3000}
          rows={5}
          placeholder={message}
          aria-label="내용"
          defaultValue={template}
          className={input}
        />
      )}
      {kind !== 'guestbook' && (
        <label className="flex items-start gap-2 text-[13px] text-[#4A4B57]">
          <input type="checkbox" name="consent" required className="mt-0.5" />
          <span>
            [필수] 개인정보 수집 및 이용 동의. 입력한 정보를 접수 확인과 회신을
            위해 수집하며, 목적을 이루면 파기합니다
          </span>
        </label>
      )}
      {marketing && (
        <label className="flex items-start gap-2 text-[13px] text-[#4A4B57]">
          <input
            type="checkbox"
            name="marketing"
            required={kind === 'subscribe'}
            className="mt-0.5"
          />
          <span>
            {kind === 'subscribe' ? '[필수]' : '[선택]'} 소식과 광고성 정보 수신
            동의
          </span>
        </label>
      )}
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={state === 'sending'}
        className="bio-button h-[52px] w-full text-base font-semibold disabled:opacity-60"
        style={buttonStyle}
      >
        {state === 'sending' ? '보내는 중' : button}
      </button>
    </form>
  );
}
