'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/common/brand/Logo';

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: form.get('id'),
          password: form.get('password'),
        }),
      });
      if (!response.ok) throw new Error((await response.json()).message);
      router.push('/admin');
      router.refresh();
    } catch (e) {
      setError(
        e instanceof Error && e.message ? e.message : '로그인하지 못했습니다',
      );
      setBusy(false);
    }
  };
  const input =
    'h-[46px] w-full rounded-[5px] border border-sub px-3 text-base';
  return (
    <form
      onSubmit={submit}
      className="flex w-full max-w-[400px] flex-col gap-3 rounded-[16px] bg-white p-8"
    >
      <h1 className="mb-5 flex justify-center">
        <Logo />
      </h1>
      <input
        name="id"
        required
        autoComplete="username"
        placeholder="아이디"
        aria-label="아이디"
        className={input}
      />
      <input
        name="password"
        type="password"
        required
        autoComplete="current-password"
        placeholder="비밀번호"
        aria-label="비밀번호"
        className={input}
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="mt-2 h-[50px] rounded-[8px] bg-black font-bold text-white disabled:opacity-60"
      >
        로그인
      </button>
    </form>
  );
}
