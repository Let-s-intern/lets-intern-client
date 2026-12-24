'use client';

import clsx from 'clsx';
import { Plus, SquarePen } from 'lucide-react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { MAX_TABS, newId, type Tab } from '@/common/doc/schema';
import { tabName, tabOf } from '@/common/doc/tabs';
import { PersonShape } from '@/common/doc/icons';
import { Field, TextInput } from '@/common/ui/form';
import { ConfirmModal, Modal } from '@/common/ui/Modal';
import { useEditor } from '../hooks/useEditor';

/** 서브 페이지를 더하고 그 페이지로 옮겨 간다. 처음이면 지금 화면이 홈화면이 된다. */
export function useAddSubPage() {
  const { doc, update, setTab } = useEditor();
  const add = () => {
    const page: Tab = { id: newId(), name: '' };
    update((d) => {
      if (!d.tabs.length) d.tabs.push({ id: newId(), name: '' });
      d.tabs.push(page);
    });
    setTab(page.id);
  };
  return { add, full: doc.tabs.length >= MAX_TABS };
}

function SubPageModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { doc, update, setTab } = useEditor();
  const [deleting, setDeleting] = useState(false);
  const index = doc.tabs.findIndex((t) => t.id === id);
  if (index < 0) return null;
  const name = tabName(doc.tabs, id);
  const count = doc.blocks.filter(
    (b) => b.type !== 'notice' && tabOf(b, doc.tabs) === id,
  ).length;
  if (deleting) {
    return (
      <ConfirmModal
        title="서브 페이지 삭제"
        message={`'${name}' 페이지와 그 안의 블럭 ${count}개를 지웁니다. 되돌릴 수 없습니다`}
        action="삭제"
        onClose={() => setDeleting(false)}
        onConfirm={() => {
          onClose();
          setTab(doc.tabs[0].id);
          update((d) => {
            d.blocks = d.blocks.filter(
              (b) => b.type === 'notice' || tabOf(b, d.tabs) !== id,
            );
            d.tabs = d.tabs.filter((t) => t.id !== id);
            // 홈화면만 남으면 탭을 보여줄 필요가 없다
            if (d.tabs.length === 1) d.tabs = [];
          });
        }}
      />
    );
  }
  return (
    <Modal title="페이지 이름" onClose={onClose}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          onClose();
        }}
      >
        <Field label="탭에 보이는 이름">
          <TextInput
            label="탭에 보이는 이름"
            maxLength={20}
            placeholder={name}
            value={doc.tabs[index].name}
            onChange={(value) =>
              update((d) => {
                d.tabs[index].name = value;
              })
            }
          />
        </Field>
        <button
          type="submit"
          className="h-[46px] rounded-[5px] bg-black font-semibold text-white"
        >
          완료
        </button>
        {index > 0 && (
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="self-start text-sm font-semibold text-danger"
          >
            페이지 삭제
          </button>
        )}
      </form>
    </Modal>
  );
}

/** 휴대폰 옆에 세로로 놓는 서브 페이지 목록. row 는 좁은 화면에서 블럭 목록 위에 놓는다. */
export function SubPages({ row }: { row?: boolean }) {
  const { doc, tab, setTab } = useEditor();
  const { add, full } = useAddSubPage();
  const [editing, setEditing] = useState<string | null>(null);
  if (!doc.tabs.length) return null;
  return (
    <div
      className={clsx(
        'no-scrollbar',
        row
          ? 'mb-2 flex gap-3 overflow-x-auto rounded-[10px] bg-white p-3 xl:hidden'
          : 'mt-[46px] hidden max-h-[calc(100vh-240px)] w-[78px] shrink-0 flex-col items-center gap-4 overflow-y-auto px-1 pt-1 xl:flex',
      )}
    >
      {doc.tabs.map(({ id }) => {
        const name = tabName(doc.tabs, id);
        return (
          <div key={id} className="w-[68px] shrink-0 text-center">
            <button
              type="button"
              aria-label={`${name} 편집`}
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className={clsx(
                'flex h-[94px] w-full flex-col items-center gap-[5px] rounded-[10px] border-2 pt-3',
                row ? 'bg-[#F3F4F7]' : 'bg-white/70',
                tab === id ? 'border-black' : 'border-transparent',
              )}
            >
              <PersonShape className="mb-1 size-8 rounded-[11px] bg-[#CDCED9] text-white" />
              {[0, 1, 2].map((line) => (
                <span
                  key={line}
                  className="h-1.5 w-10 rounded-full bg-[#E1E2EA]"
                />
              ))}
            </button>
            <button
              type="button"
              aria-label={`${name} 이름 바꾸기`}
              onClick={() => setEditing(id)}
              className="mt-1 flex w-full items-center justify-center gap-1 text-xs font-semibold text-sub hover:text-black"
            >
              <span className="min-w-0 truncate">{name}</span>
              <SquarePen size={12} className="shrink-0" />
            </button>
          </div>
        );
      })}
      {!full && (
        <button
          type="button"
          aria-label="서브 페이지 추가"
          title="서브 페이지 추가"
          onClick={add}
          className={clsx(
            'flex w-[68px] shrink-0 items-center justify-center rounded-[8px] border border-dashed border-black',
            row ? 'h-[94px]' : 'h-11',
          )}
        >
          <Plus size={20} />
        </button>
      )}
      {editing &&
        // 왼쪽 고정 영역 안에 두면 오른쪽 블럭 버튼이 창 위로 비친다
        createPortal(
          <SubPageModal id={editing} onClose={() => setEditing(null)} />,
          document.body,
        )}
    </div>
  );
}

function TypeCard({
  name,
  description,
  sample,
  disabled,
  onClick,
}: {
  name: string;
  description: string;
  sample: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex flex-col items-center rounded-[14px] bg-[#F0F0F2] px-4 py-7 enabled:hover:bg-[#E6E7EC] disabled:opacity-50"
    >
      <span className="mb-5 flex gap-1.5" aria-hidden>
        {sample}
      </span>
      <span className="text-left">
        <b className="block text-[15px] font-semibold">{name}</b>
        <span className="mt-1.5 block whitespace-pre-line text-[13px] leading-snug">
          {description}
        </span>
      </span>
    </button>
  );
}

const PERSON = 'flex h-[60px] w-10 items-center justify-center rounded-[4px]';

/** 페이지 추가를 누르면 새 주소를 만들지, 이 페이지 안에 탭을 만들지 고른다. */
export function PageTypes({
  onMulti,
  onSub,
}: {
  onMulti: () => void;
  onSub: () => void;
}) {
  const { full } = useAddSubPage();
  return (
    <div className="grid gap-3.5 sm:grid-cols-2">
      <TypeCard
        name="멀티 페이지"
        description={'주소가 다른 새 페이지를 만들어\n따로 관리합니다'}
        sample={['#000000', '#4D55F5', '#F5B94F', '#3DBB72'].map((color) => (
          <span key={color} className={PERSON} style={{ background: color }}>
            <PersonShape className="size-7 text-white" />
          </span>
        ))}
        onClick={onMulti}
      />
      <TypeCard
        name="서브 페이지"
        description={
          full
            ? `한 페이지에 ${MAX_TABS}개까지\n만들 수 있습니다`
            : '지금 페이지 안에 탭을 더해\n홈페이지처럼 보여줍니다'
        }
        disabled={full}
        sample={
          <>
            <span className={clsx(PERSON, 'bg-black')}>
              <PersonShape className="size-7 text-white" />
            </span>
            {[0, 1, 2].map((n) => (
              <span
                key={n}
                className={clsx(PERSON, 'flex-col gap-2 bg-[#858B99]')}
              >
                <span className="h-1.5 w-5 rounded-full bg-white/50" />
                <span className="h-1.5 w-5 rounded-full bg-white/50" />
              </span>
            ))}
          </>
        }
        onClick={onSub}
      />
    </div>
  );
}
