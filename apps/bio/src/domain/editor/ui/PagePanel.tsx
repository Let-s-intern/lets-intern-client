'use client';

import clsx from 'clsx';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import {
  FaClock,
  FaArrowRight,
  FaClone,
  FaEllipsis,
  FaPerson,
  FaStar,
  FaTrash,
} from 'react-icons/fa6';
import { metaOf } from '@/common/doc/blockMeta';
import { FEED_INFO } from '@/common/doc/feed';
import { blockLabel } from '@/common/doc/label';
import {
  type Block,
  type BlockType,
  createBlock,
  type FeedType,
  newId,
} from '@/common/doc/schema';
import { reorderIn, tabName, tabOf } from '@/common/doc/tabs';
import { Toggle } from '@/common/ui/form';
import { SortableList } from '@/common/ui/SortableList';
import { useEditor } from '../hooks/useEditor';
import { BlockForm } from './BlockForm';
import { BlockIcon, BlockPicker, ScheduleModal } from './BlockModals';
import { ProfileForm } from './ProfileForm';
import { TabPicker, TabsForm } from './TabsForm';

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
  const { doc, update, updateBlock, activeId, setActiveId, tab } = useEditor();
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
          <div className="relative flex h-[54px] items-center gap-3 border-b border-[#ECECF0] pl-4 pr-3">
            <Toggle
              label={`${name} 노출`}
              checked={block.visible}
              onChange={(visible) =>
                updateBlock(block.id, (b) => {
                  b.visible = visible;
                })
              }
            />
            <b className="flex-1 text-base font-semibold">{name}</b>
            {['link', 'inquiry', 'customer'].includes(block.type) && (
              <button
                type="button"
                aria-pressed={block.highlight}
                className={clsx(
                  'flex items-center gap-1 text-sm',
                  block.highlight && 'font-semibold text-accent',
                )}
                onClick={() =>
                  updateBlock(block.id, (b) => {
                    b.highlight = !b.highlight;
                  })
                }
              >
                강조 <FaStar size={20} />
              </button>
            )}
            <button
              type="button"
              className={clsx(
                'flex items-center gap-1 text-sm',
                block.schedule.enabled && 'font-semibold text-accent',
              )}
              onClick={() => setScheduling(true)}
            >
              예약 <FaClock size={18} />
            </button>
            <button
              type="button"
              aria-label="더보기"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <FaEllipsis size={18} />
            </button>
            <button
              type="button"
              aria-label="접기"
              onClick={() => setActiveId(null)}
            >
              <ChevronUp size={20} strokeWidth={2.2} />
            </button>
            {menu && (
              <div className="absolute right-3 top-[53px] z-20 w-[150px] rounded-[5px] bg-white py-1 text-sm font-semibold shadow-[0_2px_10px_rgb(0_0_0/20%)]">
                <button
                  type="button"
                  className="flex h-[52px] w-full items-center gap-4 px-3.5 hover:bg-[#F3F4F7]"
                  onClick={duplicate}
                >
                  <FaClone size={15} /> 블럭 복사
                </button>
                {block.type !== 'notice' &&
                  doc.tabs
                    .filter(({ id }) => id !== tab)
                    .map(({ id }) => (
                      <button
                        key={id}
                        type="button"
                        className="flex min-h-[52px] w-full items-center gap-4 px-3.5 text-left hover:bg-[#F3F4F7]"
                        onClick={() => {
                          setActiveId(null);
                          updateBlock(block.id, (b) => {
                            b.tab = id;
                          });
                        }}
                      >
                        <FaArrowRight size={15} className="shrink-0" />
                        {tabName(doc.tabs, id)} 탭으로
                      </button>
                    ))}
                <button
                  type="button"
                  className="flex h-[52px] w-full items-center gap-4 px-3.5 hover:bg-[#F3F4F7]"
                  onClick={remove}
                >
                  <FaTrash size={15} /> 블럭 삭제
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-[54px] items-center gap-[5px] rounded-[10px] px-3 hover:bg-[#F3F4F4]">
            {block.type !== 'notice' && handle}
            <button
              type="button"
              aria-expanded={false}
              className={clsx(
                'flex h-full min-w-0 flex-1 items-center gap-[5px] text-left',
                !block.visible && 'opacity-40',
              )}
              onClick={() => setActiveId(block.id)}
            >
              <BlockIcon type={block.type} />
              <b className="shrink-0 text-base font-semibold">{name}</b>
              <span className="ml-1 min-w-0 flex-1 truncate text-sm text-sub">
                {label}
              </span>
              {block.schedule.enabled && (
                <FaClock
                  size={15}
                  className="shrink-0 text-accent"
                  aria-label="예약됨"
                />
              )}
              <ChevronDown size={18} className="shrink-0 text-sub" />
            </button>
          </div>
        )}
        {open && (
          <div className="flex flex-col gap-4 p-3 pb-3 pt-4">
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
        className="absolute -bottom-1 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#111] px-2.5 py-[3px] text-xs font-semibold text-white opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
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
  const { doc, update, activeId, setActiveId, tab } = useEditor();
  /** 새 블럭을 넣을 위치. null 이면 창이 닫혀 있다 */
  const [insertAt, setInsertAt] = useState<number | null>(null);

  const add = (type: BlockType) => {
    const block = createBlock(
      type,
      type in FEED_INFO
        ? { title: FEED_INFO[type as FeedType].title, pick: true }
        : undefined,
    );
    block.tab = tab;
    // 공지는 늘 맨 위에 보이므로 목록에서도 맨 앞에 둔다
    const index = type === 'notice' ? 0 : (insertAt ?? doc.blocks.length);
    update((draft) => {
      // 목록에 보이는 순서(공지 먼저)와 맞춘 뒤에 끼워 넣는다
      draft.blocks.sort(
        (a, b) => Number(b.type === 'notice') - Number(a.type === 'notice'),
      );
      draft.blocks.splice(index, 0, block);
    });
    setActiveId(block.id);
    setInsertAt(null);
  };
  const profileOpen = activeId === PROFILE;
  const notices = doc.blocks.filter((b) => b.type === 'notice');
  const others = doc.blocks.filter((b) => b.type !== 'notice');
  const shown = others.filter((b) => tabOf(b, doc.tabs) === tab);
  return (
    <div>
      {notices.map((block) => (
        <BlockCard
          key={block.id}
          block={block}
          handle={null}
          onInsert={() => setInsertAt(notices.length)}
        />
      ))}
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
            className="flex h-full flex-1 items-center gap-[5px] text-left"
            onClick={() => setActiveId(profileOpen ? null : PROFILE)}
          >
            {!profileOpen && (
              <span className="flex size-[25px] items-center justify-center rounded-[5px] bg-[#8CFFF6]">
                <FaPerson size={15} />
              </span>
            )}
            <b className="flex-1 text-base font-semibold">프로필</b>
            <ChevronDown
              size={18}
              className={clsx('text-sub', profileOpen && 'rotate-180')}
            />
          </button>
        </div>
        {profileOpen && <ProfileForm />}
      </div>
      <TabsForm />
      <TabPicker />
      <SortableList
        items={shown}
        onChange={(blocks) =>
          update((draft) => {
            draft.blocks = [...notices, ...reorderIn(others, blocks)];
          })
        }
      >
        {(block, handle) => (
          <BlockCard
            block={block}
            handle={handle}
            onInsert={() =>
              setInsertAt(notices.length + others.indexOf(block) + 1)
            }
          />
        )}
      </SortableList>
      <button
        type="button"
        onClick={() => setInsertAt(doc.blocks.length)}
        className="h-[54px] w-full rounded-[10px] bg-black text-lg font-semibold text-white"
      >
        +블럭 추가
      </button>
      {insertAt !== null && (
        <BlockPicker onPick={add} onClose={() => setInsertAt(null)} />
      )}
    </div>
  );
}
