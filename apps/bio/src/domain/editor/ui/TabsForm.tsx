'use client';

import clsx from 'clsx';
import { Plus, X } from 'lucide-react';
import { MAX_TABS, newId } from '@/common/doc/schema';
import { tabName } from '@/common/doc/tabs';
import { TextInput, Toggle } from '@/common/ui/form';
import { useEditor } from '../hooks/useEditor';

/** 탭을 켜고 이름을 정하는 카드. 켜면 두 개로 시작한다. */
export function TabsForm() {
  const { doc, update } = useEditor();
  const { tabs } = doc;
  const on = tabs.length > 0;
  return (
    <div className="mb-2 rounded-[10px] bg-white">
      <div className="flex h-[54px] items-center gap-3 px-3">
        <Toggle
          label="탭 사용"
          checked={on}
          onChange={(next) =>
            update((d) => {
              d.tabs = next
                ? [
                    { id: newId(), name: '' },
                    { id: newId(), name: '' },
                  ]
                : [];
            })
          }
        />
        <b className="text-base font-semibold">탭</b>
        <span className="min-w-0 truncate text-sm text-sub">
          {on
            ? '블럭을 탭마다 나눠 보여줍니다'
            : '켜면 블럭을 탭으로 나눌 수 있습니다'}
        </span>
      </div>
      {on && (
        <div className="flex flex-col gap-2 border-t border-[#ECECF0] p-3">
          {tabs.map(({ id, name }, index) => (
            <div key={id} className="flex items-center gap-2">
              <div className="flex-1">
                <TextInput
                  label={`탭 ${index + 1} 이름`}
                  placeholder={`탭 ${index + 1}`}
                  maxLength={20}
                  value={name}
                  onChange={(value) =>
                    update((d) => {
                      d.tabs[index].name = value;
                    })
                  }
                />
              </div>
              {tabs.length > 2 && (
                <button
                  type="button"
                  aria-label={`${tabName(tabs, id)} 탭 삭제`}
                  title="탭을 지우면 블럭은 첫 탭으로 옮겨집니다"
                  onClick={() =>
                    update((d) => {
                      d.tabs = d.tabs.filter((t) => t.id !== id);
                    })
                  }
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
          {tabs.length < MAX_TABS && (
            <button
              type="button"
              className="flex h-10 items-center justify-center gap-1 rounded-[5px] border border-dashed border-line text-sm font-semibold text-sub"
              onClick={() =>
                update((d) => {
                  d.tabs.push({ id: newId(), name: '' });
                })
              }
            >
              <Plus size={15} /> 탭 추가
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** 블럭 목록 위에서 편집할 탭을 고른다. */
export function TabPicker() {
  const { doc, tab, setTab } = useEditor();
  if (!doc.tabs.length) return null;
  return (
    <div
      role="tablist"
      aria-label="편집할 탭"
      className="mb-2 flex rounded-[10px] bg-white p-1"
    >
      {doc.tabs.map(({ id }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => setTab(id)}
          className={clsx(
            'h-10 min-w-0 flex-1 truncate rounded-[7px] px-2 text-sm font-semibold',
            tab === id ? 'bg-black text-white' : 'text-sub',
          )}
        >
          {tabName(doc.tabs, id)}
        </button>
      ))}
    </div>
  );
}
