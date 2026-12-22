'use client';

import { useEffect, useState } from 'react';
import { Field, TextInput } from '@/common/ui/form';

const ENDPOINT = '/api/short-url/config';
const DEFAULT_SERVER = 'https://l.letscareer.co.kr';

/** Shlink 서버 연결. 페이지마다가 아니라 서비스 전체에 하나만 둔다. */
export function ShortUrlSettings() {
  const [baseUrl, setBaseUrl] = useState(DEFAULT_SERVER);
  const [apiKey, setApiKey] = useState('');
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: '', bad: false });

  useEffect(() => {
    fetch(ENDPOINT)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((saved) => {
        setConnected(saved.connected);
        if (saved.baseUrl) setBaseUrl(saved.baseUrl);
      })
      .catch(() =>
        setMessage({ text: '설정을 불러오지 못했습니다', bad: true }),
      );
  }, []);

  const send = async (init: RequestInit, done: string) => {
    setBusy(true);
    setMessage({ text: '', bad: false });
    try {
      const response = await fetch(ENDPOINT, init);
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setConnected(result.connected);
      setApiKey('');
      setMessage({ text: done, bad: false });
    } catch (e) {
      setMessage({
        text:
          e instanceof Error && e.message ? e.message : '저장하지 못했습니다',
        bad: true,
      });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        send(
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ baseUrl, apiKey }),
          },
          '연결했습니다',
        );
      }}
    >
      <Field label="Shlink 서버 주소" hint="모든 페이지에 함께 적용됩니다">
        <TextInput
          label="Shlink 서버 주소"
          type="url"
          placeholder={DEFAULT_SERVER}
          value={baseUrl}
          onChange={setBaseUrl}
        />
      </Field>
      <Field
        label="API 키"
        hint="암호화해 저장하며 저장한 뒤에는 다시 볼 수 없습니다"
      >
        <TextInput
          label="Shlink API 키"
          type="password"
          autoComplete="off"
          placeholder={
            connected ? '저장된 키를 쓰는 중입니다' : 'API 키를 붙여넣어 주세요'
          }
          value={apiKey}
          onChange={setApiKey}
        />
      </Field>
      <div className="flex gap-[6px]">
        <button
          type="submit"
          disabled={busy || (!apiKey && !connected)}
          className="h-[46px] flex-1 rounded-[5px] bg-black font-semibold text-white disabled:opacity-30"
        >
          {busy ? '확인 중' : '연결 확인하고 저장'}
        </button>
        {connected && (
          <button
            type="button"
            disabled={busy}
            onClick={() => send({ method: 'DELETE' }, '연결을 해제했습니다')}
            className="h-[46px] rounded-[5px] border border-line px-4 font-semibold"
          >
            연결 해제
          </button>
        )}
      </div>
      {message.text && (
        <p
          role="status"
          className={`text-sm ${message.bad ? 'text-danger' : 'text-sub'}`}
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
