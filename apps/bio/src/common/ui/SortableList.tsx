'use client';

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import { useId } from 'react';

function Row({
  id,
  children,
}: {
  id: string;
  children: (handle: React.ReactNode) => React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  const handle = (
    <button
      type="button"
      aria-label="순서 바꾸기"
      className="shrink-0 cursor-grab touch-none text-[#4A4B57]"
      {...attributes}
      {...listeners}
    >
      <GripVertical size={20} />
    </button>
  );
  return (
    <div
      ref={setNodeRef}
      className={isDragging ? 'relative z-10 opacity-80' : undefined}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      {children(handle)}
    </div>
  );
}

export function SortableList<T extends { id: string }>({
  items,
  onChange,
  className,
  children,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  className?: string;
  children: (
    item: T,
    handle: React.ReactNode,
    index: number,
  ) => React.ReactNode;
}) {
  const id = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => {
        if (!over || active.id === over.id) return;
        const index = (key: unknown) =>
          items.findIndex((item) => item.id === key);
        onChange(arrayMove(items, index(active.id), index(over.id)));
      }}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <div className={className}>
          {items.map((item, index) => (
            <Row key={item.id} id={item.id}>
              {(handle) => children(item, handle, index)}
            </Row>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
