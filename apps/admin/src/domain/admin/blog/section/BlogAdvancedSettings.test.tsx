import {
  fireEvent,
  render,
  screen,
  waitForElementToBeRemoved,
} from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import BlogAdvancedSettings from './BlogAdvancedSettings';

describe('BlogAdvancedSettings', () => {
  it('처음에는 안 보이고, 누르면 모달로 열리고 완료로 닫힌다', async () => {
    render(
      <BlogAdvancedSettings summary="태그 · 추천">
        <p>안쪽 입력</p>
      </BlogAdvancedSettings>,
    );

    expect(screen.queryByText('안쪽 입력')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /상세 설정/ }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('안쪽 입력')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: '완료' }));
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
  });
});
