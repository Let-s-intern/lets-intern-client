import { describe, expect, it } from 'vitest';

import { freeContentLabel } from './freeContents';

const image = { type: 'image', src: 'https://cdn.test/a.png' };
const lexical = (...children: object[]) =>
  JSON.stringify({
    root: { type: 'root', children: [{ type: 'paragraph', children }] },
  });

describe('freeContentLabel', () => {
  it('글이 있으면 앞부분을 쓴다', () => {
    expect(
      freeContentLabel(
        lexical(image, { type: 'text', text: '연말 할인 안내' }),
      ),
    ).toBe('연말 할인 안내');
  });

  it('글이 없으면 링크 안에 든 것까지 이미지 수를 쓴다', () => {
    expect(
      freeContentLabel(lexical(image, { type: 'link', children: [image] })),
    ).toBe('이미지 2장');
  });

  it.each([null, '{깨진', lexical()])('비었으면 글 없음 (%s)', (content) => {
    expect(freeContentLabel(content)).toBe('글 없음');
  });
});
