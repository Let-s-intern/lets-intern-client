import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/api/mentor/mentor', () => ({
  useAdminUserMentorListQuery: () => ({
    data: {
      mentorList: [
        { id: 1, name: '김멘토', nickname: '커리어킴' },
        { id: 2, name: '이멘토', nickname: null },
      ],
    },
    isLoading: false,
  }),
}));

// 2번(이멘토)은 상품이 있는 멘토다
vi.mock('@/api/live-mentoring/liveMentoring', () => ({
  useAdminLiveMentoringListQuery: () => ({
    data: { liveMentoringList: [{ mentorId: 2 }] },
  }),
}));

import MentorPickerDialog from './MentorPickerDialog';

describe('MentorPickerDialog', () => {
  it('멘토 전체 목록을 보여 주고 고른 멘토 id 를 넘긴다', () => {
    const onPick = vi.fn();
    render(<MentorPickerDialog onClose={vi.fn()} onPick={onPick} />);

    expect(screen.getByRole('button', { name: /이멘토/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /김멘토/ }));

    expect(onPick).toHaveBeenCalledWith(1);
  });

  it('이름이나 닉네임으로 거른다', () => {
    render(<MentorPickerDialog onClose={vi.fn()} onPick={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('멘토 이름·닉네임 검색'), {
      target: { value: '커리어' },
    });

    expect(screen.getByRole('button', { name: /김멘토/ })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /이멘토/ }),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('멘토 이름·닉네임 검색'), {
      target: { value: '없는사람' },
    });
    expect(screen.getByText('해당하는 멘토가 없습니다.')).toBeInTheDocument();
  });

  it('상품이 있는 멘토에 상품 있음을 표시한다', () => {
    render(<MentorPickerDialog onClose={vi.fn()} onPick={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: /이멘토.*상품 있음/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /김멘토/ }),
    ).not.toHaveTextContent('상품 있음');
  });

  it('상품이 있는 멘토를 고르면 기존 상품 수정 안내를 거쳐 넘긴다', () => {
    const onPick = vi.fn();
    render(<MentorPickerDialog onClose={vi.fn()} onPick={onPick} />);

    fireEvent.click(screen.getByRole('button', { name: /이멘토/ }));

    expect(onPick).not.toHaveBeenCalled();
    expect(
      screen.getByText(/계속하면 새 상품을 만들지 않고 기존 상품을 수정합니다/),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '기존 상품 수정' }));
    expect(onPick).toHaveBeenCalledWith(2);
  });

  it('안내에서 취소하면 넘기지 않고 목록으로 돌아간다', () => {
    const onPick = vi.fn();
    render(<MentorPickerDialog onClose={vi.fn()} onPick={onPick} />);

    fireEvent.click(screen.getByRole('button', { name: /이멘토/ }));
    fireEvent.click(screen.getByRole('button', { name: '돌아가기' }));

    expect(onPick).not.toHaveBeenCalled();
    expect(
      screen.queryByText(/기존 상품을 수정합니다/),
    ).not.toBeInTheDocument();
    expect(screen.getByLabelText('멘토 이름·닉네임 검색')).toBeInTheDocument();
  });
});
