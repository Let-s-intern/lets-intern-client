'use client';

import LexicalContent from '@/common/lexical/LexicalContent';
import { parseLexicalRoot } from './landingContent';

interface Props {
  content: string;
}

/** 자유 템플릿 본문 — 어드민이 렉시컬 하나로 작성한 랜딩 본문. 비어 있으면 미노출. */
export default function FreeTemplateSection({ content }: Props) {
  const root = parseLexicalRoot(content);
  if (!root) return null;

  return (
    <section className="bg-white">
      <div className="mx-auto w-full max-w-[1040px] break-words px-5 py-12 md:px-0 md:py-[100px]">
        <LexicalContent node={root} />
      </div>
    </section>
  );
}
