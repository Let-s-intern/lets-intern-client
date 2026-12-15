import {
  fireEvent,
  render,
  screen,
  waitForElementToBeRemoved,
} from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import BlogDescriptionSection from './BlogDescriptionSection';

const lexical = JSON.stringify({
  root: { children: [{ children: [{ text: '본문 첫 줄입니다' }] }] },
});

describe('BlogDescriptionSection', () => {
  it('비어 있으면 본문 앞부분을 자동으로 보여 준다', () => {
    render(
      <BlogDescriptionSection
        description=""
        lexical={lexical}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText('본문 앞 100자 자동')).toBeTruthy();
    expect(screen.getByText('본문 첫 줄입니다')).toBeTruthy();
  });

  it('직접 입력한 값이 있으면 그 값을 보여 준다', () => {
    render(
      <BlogDescriptionSection
        description="직접 쓴 설명"
        lexical={lexical}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByText('직접 입력')).toBeTruthy();
    expect(screen.getByText('직접 쓴 설명')).toBeTruthy();
  });

  it('모달에서 저장하면 바꾼 값을 넘기고, 닫으면 넘기지 않는다', async () => {
    const onChange = vi.fn();
    render(
      <BlogDescriptionSection
        description=""
        lexical={lexical}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '수정' }));
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '새 설명' },
    });
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '수정' }));
    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '새 설명' },
    });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    expect(onChange).toHaveBeenCalledWith('새 설명');
  });
});
