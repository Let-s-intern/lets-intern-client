'use client';

import { X } from 'lucide-react';
import { useEffect } from 'react';

export function Modal({
  title,
  onClose,
  wide,
  lead,
  divider,
  children,
}: {
  title: string;
  /** 제목 앞에 놓는 것 */
  lead?: React.ReactNode;
  divider?: boolean;
  onClose: () => void;
  wide?: boolean;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(e) => e.stopPropagation()}
        className={`flex max-h-[88vh] w-full flex-col rounded-[16px] bg-white ${wide ? 'max-w-[850px]' : 'max-w-[550px]'}`}
      >
        <div
          className={`relative flex shrink-0 items-center gap-2.5 px-[30px] pb-[18px] pt-[24px] ${wide ? 'justify-center text-base font-medium' : 'text-lg font-semibold'} ${divider ? 'border-b border-[#ECECF0]' : ''}`}
        >
          {lead}
          {title}
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="absolute right-[26px] top-[22px]"
          >
            <X size={28} strokeWidth={1.4} />
          </button>
        </div>
        <div className="overflow-y-auto px-[30px] pb-[30px]">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmModal({
  title,
  message,
  action,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  action: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-center text-sm">{message}</p>
      <div className="mt-6 flex gap-2">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 rounded-[8px] bg-[#F3F4F7] py-3 font-semibold"
        >
          취소
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="flex-1 rounded-[8px] bg-danger py-3 font-semibold text-white"
        >
          {action}
        </button>
      </div>
    </Modal>
  );
}
