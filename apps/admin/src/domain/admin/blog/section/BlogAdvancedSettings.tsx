import { ChevronDown } from 'lucide-react';
import { ReactNode, useState } from 'react';

interface BlogAdvancedSettingsProps {
  /** 접혀 있을 때 제목 옆에 보이는 안내. 안에 무엇이 있는지 적는다 */
  summary: string;
  children: ReactNode;
}

/** 자주 안 쓰는 입력을 접어 둔다. 처음에는 닫혀 있다 */
const BlogAdvancedSettings = ({
  summary,
  children,
}: BlogAdvancedSettingsProps) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xs border border-neutral-80">
      <button
        type="button"
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="text-xsmall14 font-semibold text-neutral-0">
          상세 설정
        </span>
        <span className="text-xsmall14 text-neutral-40">{summary}</span>
        <ChevronDown
          size={16}
          className={`ml-auto text-neutral-40 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="flex flex-col gap-6 border-t border-neutral-80 px-3 py-4">
          {children}
        </div>
      )}
    </div>
  );
};

export default BlogAdvancedSettings;
