import {
  fireEvent,
  render,
  screen,
  waitForElementToBeRemoved,
} from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import BlogProgramCategoryField from './BlogProgramCategoryField';

vi.mock('@/domain/admin/program/category/programCategoryApi', () => ({
  useAdminProgramCategoryGroupsQuery: () => ({
    data: [
      {
        id: 1,
        title: '서류',
        sortOrder: 0,
        isVisible: true,
        purpose: 'FILTER',
        categoryList: [
          { id: 10, title: '이력서', sortOrder: 0, isVisible: true },
          { id: 11, title: '면접', sortOrder: 1, isVisible: true },
        ],
      },
    ],
  }),
}));

describe('BlogProgramCategoryField', () => {
  it('자동으로 고른 분류를 태그처럼 보여 주고 추천 버튼은 없다', () => {
    render(
      <BlogProgramCategoryField selectedIds={[10]} isAuto onChange={vi.fn()} />,
    );

    expect(screen.getByText('#이력서')).toBeTruthy();
    expect(screen.getByText('제목으로 자동 선택')).toBeTruthy();
    expect(screen.queryByText('태그 자동 추천')).toBeNull();
  });

  it('아무것도 없고 자동이면 제목 입력을 안내한다', () => {
    render(
      <BlogProgramCategoryField selectedIds={[]} isAuto onChange={vi.fn()} />,
    );

    expect(
      screen.getByText('제목을 입력하면 자동으로 골라집니다'),
    ).toBeTruthy();
  });

  it('수정 모달에서 체크를 바꾸고 저장하면 넘기고, 닫으면 넘기지 않는다', async () => {
    const onChange = vi.fn();
    render(
      <BlogProgramCategoryField
        selectedIds={[10]}
        isAuto
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: '수정' }));
    fireEvent.click(screen.getByLabelText('면접'));
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    await waitForElementToBeRemoved(() => screen.queryByRole('dialog'));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: '수정' }));
    fireEvent.click(screen.getByLabelText('면접'));
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    expect(onChange).toHaveBeenCalledWith([10, 11]);
  });
});
