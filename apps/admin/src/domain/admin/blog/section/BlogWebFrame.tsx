import { ReactNode } from 'react';

interface BlogWebFrameProps {
  /** 주소창에 보일 경로. 새 글은 아직 주소가 없다 */
  path: string;
  children: ReactNode;
}

/** 편집 영역을 브라우저 창처럼 감싸, 이 안이 실제 웹 블로그 화면이라는 걸 보여 준다 */
const BlogWebFrame = ({ path, children }: BlogWebFrameProps) => (
  <div className="shrink-0 overflow-hidden rounded-md border border-neutral-80 bg-white shadow-sm">
    <div className="flex items-center gap-3 border-b border-neutral-80 bg-neutral-95 px-4 py-2.5">
      <div className="flex gap-1.5" aria-hidden>
        <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
        <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
        <span className="h-3 w-3 rounded-full bg-[#28C840]" />
      </div>
      <div className="flex-1 truncate rounded-full bg-white px-4 py-1 text-xxsmall12 text-neutral-40">
        www.letscareer.co.kr{path}
      </div>
      <span className="shrink-0 text-xxsmall12 text-neutral-50">
        웹 미리보기
      </span>
    </div>
    <div className="px-6 pb-10 pt-8">{children}</div>
  </div>
);

export default BlogWebFrame;
