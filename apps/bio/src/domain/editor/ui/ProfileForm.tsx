'use client';

import clsx from 'clsx';
import { FaCamera } from 'react-icons/fa6';
import { PersonShape } from '@/common/doc/icons';
import type { Profile } from '@/common/doc/schema';
import {
  Field,
  ImageField,
  SwitchRow,
  TextArea,
  TextInput,
  UploadButton,
} from '@/common/ui/form';
import { useEditor } from '../hooks/useEditor';
import { SizeField } from './forms/content';
import { ProfileLayoutArt } from './LayoutIcon';

const LAYOUTS = [
  { id: 'backdrop', name: '흐린 배경' },
  { id: 'center', name: '기본' },
  { id: 'banner', name: '배너와 사진' },
  { id: 'cover', name: '배너만' },
] as const;

export function ProfileForm() {
  const { doc, update } = useEditor();
  const { profile } = doc;
  const set = (patch: Partial<Profile>) =>
    update((draft) => {
      Object.assign(draft.profile, patch);
    });
  return (
    <div className="flex flex-col gap-4 border-t border-[#ECECF0] p-3 pt-4">
      <Field label="레이아웃">
        <div
          role="radiogroup"
          aria-label="레이아웃"
          className="grid grid-cols-4 gap-[5px]"
        >
          {LAYOUTS.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={profile.layout === id}
              aria-label={name}
              onClick={() => set({ layout: id })}
              className={clsx(
                'h-[100px] overflow-hidden rounded-[7px] border',
                profile.layout === id
                  ? 'border-black bg-black'
                  : 'border-line bg-white',
              )}
            >
              <ProfileLayoutArt kind={id} active={profile.layout === id} />
            </button>
          ))}
        </div>
      </Field>
      <Field label="이미지" hint="정사각형에 가까운 사진이 알맞습니다">
        <div className="relative mx-auto w-[120px]">
          <span className="block size-[120px] overflow-hidden rounded-[45px] bg-[#CDCED9] text-white">
            {profile.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.image}
                alt=""
                className="size-full object-cover"
              />
            ) : (
              <PersonShape className="size-full" />
            )}
          </span>
          <UploadButton
            label="프로필 올리기"
            className="absolute -right-3.5 top-[74px] flex size-[45px] items-center justify-center rounded-full bg-black text-white"
            onUpload={([file]) => set({ image: file.src })}
          >
            <FaCamera size={22} />
          </UploadButton>
          {profile.image && (
            <button
              type="button"
              onClick={() => set({ image: '' })}
              className="mt-1 w-full text-xs text-sub underline"
            >
              사진 지우기
            </button>
          )}
        </div>
        {profile.layout !== 'center' && (
          <div className="mt-3 flex items-center gap-3 text-sm text-sub">
            배경 이미지
            <ImageField
              label="배경"
              value={profile.cover}
              onChange={(cover) => set({ cover })}
            />
          </div>
        )}
      </Field>
      <Field label="대표문구">
        <TextInput
          label="대표문구"
          maxLength={100}
          placeholder="이름이나 상호를 적어 주세요"
          value={profile.title}
          onChange={(title) => set({ title })}
        />
      </Field>
      <Field label="상세문구">
        <TextArea
          label="상세문구"
          maxLength={1000}
          placeholder="짧은 소개를 적어 주세요"
          value={profile.description}
          onChange={(description) => set({ description })}
        />
      </Field>
      <SizeField value={profile.size} onChange={(size) => set({ size })} />
      <SwitchRow
        label="협업 제안 버튼"
        hint="켜면 프로필 아래에 제안을 받는 버튼이 생깁니다"
        checked={profile.proposal}
        onChange={(proposal) => set({ proposal })}
      />
      {profile.proposal && (
        <>
          <Field label="버튼 이름">
            <TextInput
              label="협업 제안 버튼 이름"
              maxLength={30}
              placeholder="협업 제안"
              value={profile.proposalButton}
              onChange={(proposalButton) => set({ proposalButton })}
            />
          </Field>
          <Field label="안내 문구" hint="버튼을 누르면 열리는 창에 보입니다">
            <TextArea
              label="협업 제안 안내 문구"
              maxLength={300}
              placeholder="비워 두면 표시하지 않습니다"
              value={profile.proposalText}
              onChange={(proposalText) => set({ proposalText })}
            />
          </Field>
        </>
      )}
    </div>
  );
}
