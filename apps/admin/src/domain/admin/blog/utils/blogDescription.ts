interface LexicalNode {
  text?: unknown;
  children?: unknown;
}

const collectText = (node: LexicalNode, out: string[]) => {
  if (typeof node.text === 'string') out.push(node.text);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      if (child && typeof child === 'object') {
        collectText(child as LexicalNode, out);
      }
    }
    // 문단이 붙어 버리지 않게 블록 끝마다 띄운다
    out.push(' ');
  }
};

/** 렉시컬 에디터 JSON 에서 글자만 뽑아 앞 maxLength 자를 돌려준다 */
export const lexicalPlainText = (
  lexical: string | undefined,
  maxLength: number,
): string => {
  if (!lexical) return '';
  let parsed: { root?: LexicalNode };
  try {
    parsed = JSON.parse(lexical);
  } catch {
    return '';
  }
  if (!parsed?.root) return '';

  const out: string[] = [];
  collectText(parsed.root, out);
  return out.join('').replace(/\s+/g, ' ').trim().slice(0, maxLength).trim();
};

export const DESCRIPTION_MAX_LENGTH = 100;

/** 메타 디스크립션을 비워 두면 본문 앞부분으로 채운다 */
export const resolveBlogDescription = (
  description: string,
  lexical: string | undefined,
): string =>
  description.trim() || lexicalPlainText(lexical, DESCRIPTION_MAX_LENGTH);
