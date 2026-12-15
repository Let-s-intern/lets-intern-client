import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import BlogAdvancedSettings from './BlogAdvancedSettings';

describe('BlogAdvancedSettings', () => {
  it('처음에는 접혀 있고 누르면 펼쳤다 다시 접는다', () => {
    render(
      <BlogAdvancedSettings summary="태그 · 추천">
        <p>안쪽 입력</p>
      </BlogAdvancedSettings>,
    );

    const toggle = screen.getByRole('button', { name: /상세 설정/ });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('안쪽 입력')).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('안쪽 입력')).toBeTruthy();

    fireEvent.click(toggle);
    expect(screen.queryByText('안쪽 입력')).toBeNull();
  });
});
