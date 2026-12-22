'use client';

import { ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { type Settings, settingsSchema, slugSchema } from '@/common/doc/schema';
import { utmOf, withUtm } from '@/common/doc/url';
import {
  Field,
  ImageField,
  Segmented,
  TextArea,
  TextInput,
} from '@/common/ui/form';
import { ConfirmModal, Modal } from '@/common/ui/Modal';
import { SharePanel } from '@/common/viewer/SharePanel';
import { useEditor } from '../hooks/useEditor';
import { ShortUrlSettings } from './ShortUrlSettings';

function Item({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details className="group rounded-[5px] border border-line">
      <summary className="flex h-12 cursor-pointer list-none items-center justify-between px-3.5 text-base font-medium">
        {title}
        <ChevronDown size={18} className="text-sub group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-4 border-t border-[#ECECF0] p-3.5">
        {children}
      </div>
    </details>
  );
}

/** 형식이 맞을 때만 저장하는 추적 ID 칸. 잘못된 값이 문서 전체 저장을 막지 않게 한다. */
function IdField({
  name,
  label,
  placeholder,
}: {
  name: 'ga4' | 'metaPixel' | 'tiktokPixel';
  label: string;
  placeholder: string;
}) {
  const { doc, update } = useEditor();
  const [text, setText] = useState(doc.settings[name]);
  const valid = settingsSchema.shape[name].safeParse(text).success;
  return (
    <Field label={label}>
      <TextInput
        label={label}
        placeholder={placeholder}
        value={text}
        onChange={(raw) => {
          const value = raw.trim();
          setText(value);
          if (settingsSchema.shape[name].safeParse(value).success) {
            update((draft) => {
              draft.settings[name] = value;
            });
          }
        }}
      />
      {!valid && (
        <p role="alert" className="mt-1 text-xs text-danger">
          형식이 맞지 않아 저장되지 않았습니다. 예: {placeholder}
        </p>
      )}
    </Field>
  );
}

export function SlugField({ onSaved }: { onSaved?: () => void }) {
  const { pageId, slug, setSlug } = useEditor();
  const [text, setText] = useState(slug);
  const [message, setMessage] = useState('');
  const save = async () => {
    const parsed = slugSchema.safeParse(text);
    if (!parsed.success) {
      setMessage(parsed.error.issues[0].message);
      return;
    }
    const response = await fetch(`/api/pages/${pageId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: text }),
    });
    if (!response.ok) {
      setMessage((await response.json()).message);
      return;
    }
    setSlug(text);
    setMessage('저장했습니다');
    onSaved?.();
  };
  return (
    <div>
      <div className="flex gap-2">
        <TextInput
          label="페이지 주소"
          maxLength={39}
          value={text}
          onChange={(value) => {
            setText(value.toLowerCase());
            setMessage('');
          }}
        />
        <button
          type="button"
          onClick={save}
          disabled={text === slug}
          className="shrink-0 rounded-[5px] bg-black px-5 font-semibold text-white disabled:opacity-30"
        >
          저장
        </button>
      </div>
      <p role="status" className="mt-1 text-xs text-sub">
        {message || '주소를 바꾸면 이전 주소로는 열리지 않습니다'}
      </p>
    </div>
  );
}

export function SettingsModal({
  url,
  onClose,
}: {
  url: string;
  onClose: () => void;
}) {
  const { doc, update, pageId, slug } = useEditor();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const { settings } = doc;
  const utm = utmOf(settings, slug);
  const set = (patch: Partial<Settings>) =>
    update((draft) => {
      Object.assign(draft.settings, patch);
    });

  const remove = async () => {
    await fetch(`/api/pages/${pageId}`, { method: 'DELETE' });
    router.push('/admin');
    router.refresh();
  };
  if (deleting) {
    return (
      <ConfirmModal
        title="페이지 삭제"
        message="페이지와 통계, 접수 내역이 모두 지워지고 되돌릴 수 없습니다"
        action="삭제"
        onConfirm={remove}
        onClose={() => setDeleting(false)}
      />
    );
  }
  return (
    <Modal title="페이지 설정" divider onClose={onClose}>
      <div className="flex flex-col gap-2.5 pt-5">
        <Item title="페이지 주소">
          <SlugField />
        </Item>
        <Item title="파비콘">
          <ImageField
            label="파비콘"
            value={settings.favicon}
            onChange={(favicon) => set({ favicon })}
          />
        </Item>
        <Item title="SNS 공유 데이터">
          <Field label="제목">
            <TextInput
              label="공유 제목"
              maxLength={200}
              value={settings.og.title}
              onChange={(title) => set({ og: { ...settings.og, title } })}
            />
          </Field>
          <Field label="설명">
            <TextArea
              label="공유 설명"
              maxLength={500}
              value={settings.og.description}
              onChange={(description) =>
                set({ og: { ...settings.og, description } })
              }
            />
          </Field>
          <Field label="이미지" hint="가로 1200, 세로 630 비율이 알맞습니다">
            <ImageField
              value={settings.og.image}
              onChange={(image) => set({ og: { ...settings.og, image } })}
            />
          </Field>
        </Item>
        <Item title="구독 정보">
          <Field label="구독 창 제목">
            <TextInput
              label="구독 창 제목"
              maxLength={200}
              placeholder="새 소식 받기"
              value={settings.subscribe.title}
              onChange={(title) =>
                set({ subscribe: { ...settings.subscribe, title } })
              }
            />
          </Field>
          <Field label="구독 안내">
            <TextArea
              label="구독 안내"
              maxLength={500}
              value={settings.subscribe.message}
              onChange={(message) =>
                set({ subscribe: { ...settings.subscribe, message } })
              }
            />
          </Field>
        </Item>
        <Item title="공개 / 비공개">
          <Segmented
            label="공개 여부"
            value={settings.published ? 'on' : 'off'}
            onChange={(value) => set({ published: value === 'on' })}
            choices={[
              { id: 'on', name: '공개' },
              { id: 'off', name: '비공개' },
            ]}
          />
        </Item>
        <Item title="QR코드">
          <SharePanel url={url} />
        </Item>
        <Item title="단축 URL 연결 (Shlink)">
          <ShortUrlSettings />
        </Item>
        <Item title="UTM 자동 추가">
          <p className="text-sm text-sub">
            이 페이지에서 나가는 모든 웹 링크에 붙습니다. 비워 두면 기본값이
            들어가고, 링크에 이미 있던 같은 값은 바뀝니다
          </p>
          {(
            [
              ['utmSource', '출처 (utm_source)', utm.source],
              ['utmMedium', '매체 (utm_medium)', utm.medium],
              ['utmCampaign', '캠페인 (utm_campaign)', utm.campaign],
            ] as const
          ).map(([name, label, value]) => (
            <Field key={name} label={label}>
              <TextInput
                label={label}
                maxLength={100}
                placeholder={value}
                value={settings[name]}
                onChange={(next) => set({ [name]: next })}
              />
            </Field>
          ))}
          <p className="break-all rounded-[5px] bg-[#F6F6F8] p-3 text-xs text-sub">
            {withUtm('https://www.letscareer.co.kr', utm)}
          </p>
        </Item>
        <Item title="마케팅 연결">
          <IdField
            name="ga4"
            label="구글 애널리틱스 4"
            placeholder="G-ABCDE12345"
          />
          <IdField
            name="metaPixel"
            label="메타 픽셀"
            placeholder="1234567890"
          />
          <IdField
            name="tiktokPixel"
            label="틱톡 픽셀"
            placeholder="C1ABCDEFG"
          />
          <Field label="메타태그 제목">
            <TextInput
              label="메타태그 제목"
              maxLength={200}
              value={settings.metaTitle}
              onChange={(metaTitle) => set({ metaTitle })}
            />
          </Field>
          <Field label="메타태그 설명">
            <TextArea
              label="메타태그 설명"
              maxLength={500}
              value={settings.metaDescription}
              onChange={(metaDescription) => set({ metaDescription })}
            />
          </Field>
        </Item>
        <Item title="검색 노출">
          <Segmented
            label="검색 노출"
            value={settings.searchable ? 'on' : 'off'}
            onChange={(value) => set({ searchable: value === 'on' })}
            choices={[
              { id: 'on', name: '검색 허용' },
              { id: 'off', name: '검색 차단' },
            ]}
          />
        </Item>
        <Item title="링크 연결 방식">
          <Segmented
            label="링크 연결 방식"
            value={settings.linkTarget}
            onChange={(linkTarget) => set({ linkTarget })}
            choices={[
              { id: 'new', name: '새 창' },
              { id: 'same', name: '현재 창' },
            ]}
          />
        </Item>
        <button
          type="button"
          onClick={() => setDeleting(true)}
          className="mt-2 self-start text-sm font-semibold text-danger"
        >
          페이지 삭제
        </button>
      </div>
    </Modal>
  );
}
