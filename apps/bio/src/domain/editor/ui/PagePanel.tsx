'use client';

import clsx from 'clsx';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Ellipsis,
  PersonStanding,
  Star,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { metaOf } from '@/common/doc/blockMeta';
import { blockLabel } from '@/common/doc/label';
import {
  type Block,
  type BlockType,
  createBlock,
  newId,
} from '@/common/doc/schema';
import { Toggle } from '@/common/ui/form';
import { SortableList } from '@/common/ui/SortableList';
import { useEditor } from '../hooks/useEditor';
import { BlockForm } from './BlockForm';
import { BlockIcon, BlockPicker, ScheduleModal } from './BlockModals';
import { ProfileForm } from './ProfileForm';

const PROFILE = 'profile';

function BlockCard({
  block,
  handle,
  onInsert,
}: {
  block: Block;
  handle: React.ReactNode;
  onInsert: () => void;
}) {
  const { update, updateBlock, activeId, setActiveId } = useEditor();
  const [menu, setMenu] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const open = activeId === block.id;
  const { name } = metaOf(block.type);
  const label = blockLabel(block);

  const duplicate = () => {
    setMenu(false);
    update((draft) => {
      const index = draft.blocks.findIndex((b) => b.id === block.id);
      draft.blocks.splice(index + 1, 0, {
        ...structuredClone(block),
        id: newId(),
      });
    });
  };
  const remove = () => {
    setActiveId(null);
    update((draft) => {
      draft.blocks = draft.blocks.filter((b) => b.id !== block.id);
    });
  };

  return (
    <div className="group relative pb-2">
      <div className="rounded-[10px] bg-white" data-card={block.id}>
        {open ? (
          <div className="relative flex h-[54px] items-center gap-3 border-b border-[#ECECF0] px-4">
            <Toggle
              label={`${name} 노출`}
              checked={block.visible}
              onChange={(visible) =>
                updateBlock(block.id, (b) => {
                  b.visible = visible;
                })
              }
            />
            <b className="flex-1 text-base">{name}</b>
            {['link', 'inquiry', 'customer'].includes(block.type) && (
              <button
                type="button"
                aria-pressed={block.highlight}
                className={clsx(
                  'flex items-center gap-1 text-[13px]',
                  block.highlight && 'font-bold text-accent',
                )}
                onClick={() =>
                  updateBlock(block.id, (b) => {
                    b.highlight = !b.highlight;
                  })
                }
              >
                강조 <Star size={18} fill="currentColor" />
              </button>
            )}
            <button
              type="button"
              className={clsx(
                'flex items-center gap-1 text-[13px]',
                block.schedule.enabled && 'font-bold text-accent',
              )}
              onClick={() => setScheduling(true)}
            >
              예약 <Clock size={18} />
            </button>
            <button
              type="button"
              aria-label="더보기"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Ellipsis size={22} />
            </button>
            <button
              type="button"
              aria-label="접기"
              onClick={() => setActiveId(null)}
            >
              <ChevronUp size={20} />
            </button>
            {menu && (
              <div className="absolute right-3 top-12 z-20 w-32 rounded-[8px] border border-line bg-white p-1 text-sm shadow-lg">
                <button
                  type="button"
                  className="rounded flex w-full items-center gap-2 p-2 hover:bg-[#F3F4F7]"
                  onClick={duplicate}
                >
                  <Copy size={16} /> 복사
                </button>
                <button
                  type="button"
                  className="rounded flex w-full items-center gap-2 p-2 text-danger hover:bg-[#F3F4F7]"
                  onClick={remove}
                >
                  <Trash2 size={16} /> 삭제
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-[54px] items-center gap-2 px-3">
            {handle}
            <button
              type="button"
              aria-expanded={false}
              className={clsx(
                'flex h-full min-w-0 flex-1 items-center gap-2 text-left',
                !block.visible && 'opacity-40',
              )}
              onClick={() => setActiveId(block.id)}
            >
              <BlockIcon type={block.type} />
              <b className="shrink-0 text-base">{name}</b>
              <span className="min-w-0 flex-1 truncate text-sm text-sub">
                {label}
              </span>
              {block.schedule.enabled && (
                <Clock
                  size={16}
                  className="shrink-0 text-accent"
                  aria-label="예약됨"
                />
              )}
              <ChevronDown size={18} className="shrink-0 text-sub" />
            </button>
          </div>
        )}
        {open && (
          <div className="flex flex-col gap-5 p-3 pb-5 pt-4">
            <BlockForm
              block={block}
              set={(patch) =>
                updateBlock(block.id, (b) => {
                  Object.assign(b.data, patch);
                })
              }
            />
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onInsert}
        className="absolute -bottom-1 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black px-3 py-1 text-[11px] font-bold text-white opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
      >
        + 추가
      </button>
      {scheduling && (
        <ScheduleModal
          value={block.schedule}
          onChange={(schedule) =>
            updateBlock(block.id, (b) => {
              b.schedule = schedule;
            })
          }
          onClose={() => setScheduling(false)}
        />
      )}
    </div>
  );
}

export function PagePanel() {
  const { doc, update, activeId, setActiveId } = useEditor();
  /** 새 블럭을 넣을 위치. null 이면 창이 닫혀 있다 */
  const [insertAt, setInsertAt] = useState<number | null>(null);

  const add = (type: BlockType) => {
    const block = createBlock(type);
    // 공지는 늘 맨 위에 보이므로 목록에서도 맨 앞에 둔다
    const index = type === 'notice' ? 0 : (insertAt ?? doc.blocks.length);
    update((draft) => {
      draft.blocks.splice(index, 0, block);
    });
    setActiveId(block.id);
    setInsertAt(null);
  };
  const profileOpen = activeId === PROFILE;
  return (
    <div>
      <div className="mb-2 rounded-[10px] bg-white">
        <div className="flex h-[54px] items-center gap-3 px-3">
          {profileOpen && (
            <Toggle
              label="프로필 노출"
              checked={doc.profile.visible}
              onChange={(visible) =>
                update((d) => {
                  d.profile.visible = visible;
                })
              }
            />
          )}
          <button
            type="button"
            aria-expanded={profileOpen}
            className="flex h-full flex-1 items-center gap-2 text-left"
            onClick={() => setActiveId(profileOpen ? null : PROFILE)}
          >
            {!profileOpen && (
              <span className="flex size-[26px] items-center justify-center rounded-[5px] bg-[#92FBF3]">
                <PersonStanding size={17} />
              </span>
            )}
            <b className="flex-1 text-base">프로필</b>
            <ChevronDown
              size={18}
              className={clsx('text-sub', profileOpen && 'rotate-180')}
            />
          </button>
        </div>
        {profileOpen && <ProfileForm />}
      </div>
      <SortableList
        items={doc.blocks}
        onChange={(blocks) =>
          update((draft) => {
            draft.blocks = blocks;
          })
        }
      >
        {(block, handle, index) => (
          <BlockCard
            block={block}
            handle={handle}
            onInsert={() => setInsertAt(index + 1)}
          />
        )}
      </SortableList>
      <button
        type="button"
        onClick={() => setInsertAt(doc.blocks.length)}
        className="h-[54px] w-full rounded-[10px] bg-black text-lg font-bold text-white"
      >
        +블럭 추가
      </button>
      {insertAt !== null && (
        <BlockPicker onPick={add} onClose={() => setInsertAt(null)} />
      )}
    </div>
  );
}
