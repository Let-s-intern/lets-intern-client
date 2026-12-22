'use client';

import type { Profile } from '@/common/doc/schema';
import {
  CheckBox,
  ChoiceCards,
  Field,
  ImageField,
  Segmented,
  TextArea,
  TextInput,
} from '@/common/ui/form';
import { useEditor } from '../hooks/useEditor';
import { SizeField } from './forms/content';
import { LayoutIcon } from './LayoutIcon';

export function ProfileForm() {
  const { doc, update } = useEditor();
  const { profile } = doc;
  const set = (patch: Partial<Profile>) =>
    update((draft) => {
      Object.assign(draft.profile, patch);
    });
  return (
    <div className="flex flex-col gap-5 border-t border-[#ECECF0] p-3 pb-5 pt-4">
      <Field label="레이아웃">
        <ChoiceCards
          label="레이아웃"
          value={profile.layout}
          onChange={(layout) => set({ layout })}
          choices={[
            { id: 'center', name: '기본', icon: <LayoutIcon kind="center" /> },
            {
              id: 'backdrop',
              name: '흐린 배경',
              icon: <LayoutIcon kind="backdrop" />,
            },
            { id: 'cover', name: '큰 사진', icon: <LayoutIcon kind="cover" /> },
            { id: 'banner', name: '배너', icon: <LayoutIcon kind="banner" /> },
          ]}
        />
      </Field>
      <Field label="이미지">
        <div className="flex gap-5">
          <ImageField
            label="프로필"
            value={profile.image}
            onChange={(image) => set({ image })}
          />
          {profile.layout !== 'center' && (
            <ImageField
              label="배경"
              value={profile.cover}
              onChange={(cover) => set({ cover })}
            />
          )}
        </div>
      </Field>
      <Field label="대표문구">
        <TextInput
          label="대표문구"
          maxLength={100}
          placeholder="이름"
          value={profile.title}
          onChange={(title) => set({ title })}
        />
      </Field>
      <Field label="상세문구">
        <TextArea
          label="상세문구"
          maxLength={1000}
          placeholder="소개"
          value={profile.description}
          onChange={(description) => set({ description })}
        />
      </Field>
      <SizeField value={profile.size} onChange={(size) => set({ size })} />
      <Field label="협업 제안">
        <CheckBox
          checked={profile.proposal}
          onChange={(proposal) => set({ proposal })}
        >
          협업 제안 받기
        </CheckBox>
        {profile.proposal && (
          <div className="mt-3">
            <Segmented
              label="제안 대상"
              value={profile.proposalTarget}
              onChange={(proposalTarget) => set({ proposalTarget })}
              choices={[
                { id: 'brand', name: '브랜드에게만' },
                { id: 'anyone', name: '상관없이' },
              ]}
            />
          </div>
        )}
      </Field>
    </div>
  );
}
