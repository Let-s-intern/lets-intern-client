import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import BlogFloatingActions from './BlogFloatingActions';

const setup = () => {
  const onPublish = vi.fn();
  render(
    <BlogFloatingActions
      onCancel={vi.fn()}
      onSaveTemp={vi.fn()}
      onPublish={onPublish}
    />,
  );
  return { onPublish };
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
});
