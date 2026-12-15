import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import BlogFloatingActions from './BlogFloatingActions';

const setup = () => {
  const onPublish = vi.fn();
  const onCancel = vi.fn();
  render(
    <BlogFloatingActions
      onCancel={onCancel}
      onSaveTemp={vi.fn()}
      onPublish={onPublish}
    />,
  );
  return { onPublish, onCancel };
};

describe('BlogFloatingActions', () => {
  it('발행을 누르면 바로 발행하지 않고 노출 안내를 띄운다', () => {
    const { onPublish } = setup();

    fireEvent.click(screen.getByRole('button', { name: '발행' }));

    expect(
      screen.getByText('발행하면 사용자에게 바로 노출됩니다.'),
    ).toBeTruthy();
    expect(onPublish).not.toHaveBeenCalled();
  });

  it('안내에서 발행을 누르면 발행한다', () => {
    const { onPublish } = setup();

    fireEvent.click(screen.getByRole('button', { name: '발행' }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(
      [...dialog.querySelectorAll('button')].find(
        (b) => b.textContent === '발행',
      )!,
    );

    expect(onPublish).toHaveBeenCalledTimes(1);
  });

  it('뒤로가기를 누르면 발행하지 않는다', () => {
    const { onPublish } = setup();

    fireEvent.click(screen.getByRole('button', { name: '발행' }));
    fireEvent.click(screen.getByRole('button', { name: '뒤로가기' }));

    expect(onPublish).not.toHaveBeenCalled();
  });

  it('취소는 확인을 받은 뒤에만 목록으로 보낸다', () => {
    const { onCancel } = setup();

    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(
      screen.getByText(
        '저장하지 않은 내용은 사라지고 블로그 목록으로 돌아갑니다.',
      ),
    ).toBeTruthy();
    expect(onCancel).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '취소하고 나가기' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('계속 작성을 누르면 머문다', () => {
    const { onCancel } = setup();

    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    fireEvent.click(screen.getByRole('button', { name: '계속 작성' }));

    expect(onCancel).not.toHaveBeenCalled();
  });
});
