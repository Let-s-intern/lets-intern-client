import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import BlogSharePreview from './BlogSharePreview';

describe('BlogSharePreview', () => {
  it('제목·설명·썸네일을 카드에 그대로 보여 준다', () => {
    render(
      <BlogSharePreview
        title="자소서 첫 문장 쓰는 법"
        description="본문 앞부분"
        thumbnail="https://example.com/a.png"
      />,
    );

    expect(screen.getByText('자소서 첫 문장 쓰는 법')).toBeTruthy();
    expect(screen.getByText('본문 앞부분')).toBeTruthy();
    expect(screen.getByAltText('공유 썸네일').getAttribute('src')).toBe(
      'https://example.com/a.png',
    );
  });

  it('비어 있으면 무엇이 빠지는지 안내한다', () => {
    render(<BlogSharePreview title="" description="" thumbnail="" />);

    expect(screen.getByText('제목을 입력하세요')).toBeTruthy();
    expect(
      screen.getByText('썸네일이 없으면 이미지 없이 보입니다'),
    ).toBeTruthy();
    expect(screen.queryByAltText('공유 썸네일')).toBeNull();
  });
});
