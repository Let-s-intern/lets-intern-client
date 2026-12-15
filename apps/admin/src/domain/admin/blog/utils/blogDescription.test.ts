import { describe, expect, it } from 'vitest';

import { lexicalPlainText, resolveBlogDescription } from './blogDescription';

const paragraph = (...texts: string[]) => ({
  type: 'paragraph',
  children: texts.map((text) => ({ type: 'text', text })),
});

const lexicalOf = (...children: object[]) =>
  JSON.stringify({ root: { type: 'root', children } });

describe('lexicalPlainText', () => {
  it('비었거나 JSON 이 아니면 빈 문자열', () => {
    expect(lexicalPlainText(undefined, 100)).toBe('');
    expect(lexicalPlainText('', 100)).toBe('');
    expect(lexicalPlainText('<p>html</p>', 100)).toBe('');
    expect(lexicalPlainText('{}', 100)).toBe('');
  });

  it('문단 사이를 한 칸 띄워 이어 붙인다', () => {
    const lexical = lexicalOf(
      paragraph('첫 ', '문단'),
      paragraph(),
      paragraph('둘째 문단'),
    );
    expect(lexicalPlainText(lexical, 100)).toBe('첫 문단 둘째 문단');
  });

  it('목록처럼 깊이 들어간 글자도 뽑는다', () => {
    const lexical = lexicalOf({
      type: 'list',
      children: [{ type: 'listitem', children: [{ text: '항목' }] }],
    });
    expect(lexicalPlainText(lexical, 100)).toBe('항목');
  });

  it('maxLength 에서 자르고 끝 공백을 지운다', () => {
    const lexical = lexicalOf(paragraph('가'.repeat(99) + ' 나다'));
    const result = lexicalPlainText(lexical, 100);
    expect(result).toBe('가'.repeat(99));
  });
});

describe('resolveBlogDescription', () => {
  const lexical = lexicalOf(paragraph('본문 첫 줄'));

  it('입력한 디스크립션이 있으면 그대로 쓴다', () => {
    expect(resolveBlogDescription('직접 쓴 설명', lexical)).toBe(
      '직접 쓴 설명',
    );
  });

  it('비었거나 공백뿐이면 본문 앞부분을 쓴다', () => {
    expect(resolveBlogDescription('', lexical)).toBe('본문 첫 줄');
    expect(resolveBlogDescription('   ', lexical)).toBe('본문 첫 줄');
  });
});
