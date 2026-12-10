import '@testing-library/jest-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

const get = vi.fn();

vi.mock('@/utils/axiosV2', () => ({
  default: {
    get: (...args: unknown[]) => get(...args),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

import ChallengeInquiryPage from './ChallengeInquiryPage';

const baseQuestion = {
  title: '문의 제목',
  content: '내용',
  isVisible: true,
  challengeId: 3,
  challengeTitle: '챌린지',
  userId: 1,
  userName: '홍길동',
  email: 'a@b.c',
  createDate: '2026-11-27T10:00:00',
};

const questions = [
  {
    ...baseQuestion,
    id: 1,
    answerStatus: 'COMPLETED',
    answer: 'AI 가 남긴 답변',
    answeredByAi: true,
    answeredAt: '2026-11-30T09:30:00',
  },
  {
    ...baseQuestion,
    id: 2,
    answerStatus: 'COMPLETED',
    answer: '사람이 남긴 답변',
    answeredByAi: false,
    answeredAt: '2026-11-30T10:00:00',
  },
  {
    ...baseQuestion,
    id: 3,
    answerStatus: 'WAITING',
    answer: null,
    answeredByAi: false,
    answeredAt: null,
  },
  // 서버 배포 전 응답: 새 필드가 없다
  { ...baseQuestion, id: 4, answerStatus: 'COMPLETED', answer: '이전 답변' },
];

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 0 } },
});

const renderPage = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <ChallengeInquiryPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );

afterEach(() => {
  queryClient.clear();
  get.mockReset();
});

const rowOf = (id: number) =>
  screen.getByRole('row', { name: new RegExp(`^${id}\\b`) });

describe('ChallengeInquiryPage 답변 상태 표시', () => {
  it('AI 답변에는 표시가 붙고, 사람 답변과 답변 대기에는 붙지 않는다', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          questionList: questions,
          pageInfo: {
            totalElements: 4,
            totalPages: 1,
            pageNum: 0,
            pageSize: 20,
          },
        },
      },
    });

    renderPage();

    expect(await screen.findAllByText('AI 답변')).toHaveLength(1);

    expect(within(rowOf(1)).getByText('AI 답변')).toBeInTheDocument();
    expect(within(rowOf(2)).queryByText('AI 답변')).not.toBeInTheDocument();
    expect(within(rowOf(3)).queryByText('AI 답변')).not.toBeInTheDocument();
    expect(within(rowOf(4)).queryByText('AI 답변')).not.toBeInTheDocument();
  });

  it('상단에 AI 답변 설정 화면으로 가는 링크가 새 탭으로 열린다', async () => {
    get.mockResolvedValue({
      data: {
        data: {
          questionList: [],
          pageInfo: {
            totalElements: 0,
            totalPages: 0,
            pageNum: 0,
            pageSize: 20,
          },
        },
      },
    });

    renderPage();

    const link = await screen.findByRole('link', { name: 'AI 답변 설정' });
    expect(link).toHaveAttribute(
      'href',
      'https://lets-cs-mcp.vercel.app/settings',
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
    expect(link.getAttribute('rel')).toContain('noreferrer');
  });
});
