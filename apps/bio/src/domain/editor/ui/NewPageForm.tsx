'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { slugSchema } from '@/common/doc/schema';
import { Field, TextInput } from '@/common/ui/form';

export function NewPageForm() {
  const router = useRouter();
  const [slug, setSlug] = useState('');
  const [message, setMessage] = useState('');
  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = slugSchema.safeParse(slug);
    if (!parsed.success) {
      setMessage(parsed.error.issues[0].message);
      return;
    }
    const response = await fetch('/api/pages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
    });
    const result = await response.json();
    if (response.ok) router.push(`/admin/${result.id}/edit`);
    else setMessage(result.message);
  };
  return (
    <form onSubmit={create} className="flex flex-col gap-4">
      <Field
        label="페이지 주소"
        required
        hint="영문 소문자, 숫자, 점, 밑줄, 하이픈으로 2~39자"
      >
        <TextInput
          label="페이지 주소"
          maxLength={39}
          placeholder="letscareer"
          value={slug}
          onChange={(value) => {
            setSlug(value.toLowerCase());
            setMessage('');
          }}
        />
      </Field>
      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
      <button
        type="submit"
        className="rounded-[8px] bg-black py-3 font-semibold text-white"
      >
        페이지 만들기
      </button>
    </form>
  );
}
