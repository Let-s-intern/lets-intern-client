import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import AdminUsersPage from '../AdminUsersPage';

const userAdminQuery = vi.fn();

vi.mock('@/api/user/user', () => ({
  useUserAdminQuery: (params: unknown) => userAdminQuery(params),
}));

// 표 자체는 이 테스트의 관심사가 아니다
vi.mock('@/domain/admin/user/users/table-content/UserAdminTable', () => ({
  default: () => null,
}));

const renderPage = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AdminUsersPage />
    </MemoryRouter>,
  );

beforeEach(() => {
  userAdminQuery.mockReset();
  userAdminQuery.mockReturnValue({ data: undefined, isLoading: false });
});

/** 참여자 보기에서 이름·이메일을 눌러 들어온다 */
describe('AdminUsersPage 주소로 받은 검색 조건', () => {
  it('email 이 있으면 그 이메일로 검색하고 입력칸에 채운다', () => {
    renderPage('/users?email=seohyun%40example.com');

    expect(userAdminQuery).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'seohyun@example.com', name: '' }),
    );
    expect(screen.getByDisplayValue('seohyun@example.com')).toBeInTheDocument();
  });

  it('name 이 있으면 그 이름으로 검색한다', () => {
    renderPage(`/users?name=${encodeURIComponent('박서현')}`);

    expect(userAdminQuery).toHaveBeenCalledWith(
      expect.objectContaining({ name: '박서현', email: '' }),
    );
    expect(screen.getByDisplayValue('박서현')).toBeInTheDocument();
  });

  it('조건이 없으면 전체 목록이다', () => {
    renderPage('/users');

    expect(userAdminQuery).toHaveBeenCalledWith(
      expect.objectContaining({ name: '', email: '' }),
    );
  });
});
