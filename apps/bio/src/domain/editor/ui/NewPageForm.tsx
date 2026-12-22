'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { slugSchema } from '@/common/doc/schema';
import { utmOf } from '@/common/doc/url';
import { Field, TextInput } from '@/common/ui/form';

export function NewPageForm() {
  const router = useRouter();
  const [slug, setSlug] = useState('');
  const [utm, setUtm] = useState({
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
  });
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
      body: JSON.stringify({ slug, utm }),
    });
    const result = await response.json();
    if (response.ok) router.push(`/admin/${result.id}/edit`);
    else setMessage(result.message);
  };
  const applied = utmOf(utm, slug || '페이지 주소');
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
      <fieldset className="flex flex-col gap-3 rounded-[12px] bg-[#F4F5F9] p-4">
        <legend className="contents text-[15px] font-semibold">UTM 설정</legend>
        <p className="text-xs text-sub">
          이 페이지의 모든 링크에 자동으로 붙습니다. 비워 두면 회색 글씨의
          기본값이 들어가고, 나중에 페이지 설정에서 바꿀 수 있습니다
        </p>
        {(
          [
            ['utmSource', '출처 (utm_source)', applied.source],
            ['utmMedium', '매체 (utm_medium)', applied.medium],
            ['utmCampaign', '캠페인 (utm_campaign)', applied.campaign],
          ] as const
        ).map(([key, label, fallback]) => (
          <Field key={key} label={label}>
            <TextInput
              label={label}
              maxLength={100}
              placeholder={fallback}
              value={utm[key]}
              onChange={(value) => setUtm({ ...utm, [key]: value })}
            />
          </Field>
        ))}
      </fieldset>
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
