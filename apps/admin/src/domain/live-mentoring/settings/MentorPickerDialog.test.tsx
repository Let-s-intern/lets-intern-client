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
});
