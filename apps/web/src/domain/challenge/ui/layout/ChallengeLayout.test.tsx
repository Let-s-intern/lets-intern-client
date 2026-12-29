/**
 * @jest-environment jsdom
 */
import dayjs from '@/lib/dayjs';
import { render, screen } from '@testing-library/react';

const ROOT = '/challenge/10/566';
const NOTION_URL = 'https://letscareer.notion.site/sns-2';

const mockPush = jest.fn();
const mockRouter = { push: mockPush };
let mockPathname = ROOT;
jest.mock('next/navigation', () => ({
  useParams: () => ({ applicationId: '10', programId: '566' }),
  usePathname: () => mockPathname,
  useRouter: () => mockRouter,
}));
jest.mock('@/store/useAuthStore', () => ({
  __esModule: true,
  default: () => ({ isLoggedIn: true, isInitialized: true }),
}));
jest.mock('@/context/CurrentChallengeProvider', () => ({
  useCurrentChallenge: () => ({ isLoading: false }),
}));
jest.mock('@/api/program', () => ({
  useGetChallengeQuery: () => ({
    data: { startDate: dayjs('2026-12-28T19:00:00') },
    isLoading: false,
  }),
}));

let mockNotionUrl: string | null = NOTION_URL;
let mockPass = true;
jest.mock('@/api/challenge/challenge', () => ({
  useGetChallengeValideUser: () => ({
    data: { isAccessible: true, notionUrl: mockNotionUrl },
    isLoading: false,
  }),
  useGetUserChallengeInfo: () => ({
    data: { pass: mockPass },
    isLoading: false,
  }),
  useGetChallengeGoal: () => ({ data: { goal: 'visit' }, isLoading: false }),
}));
jest.mock('./NavBar', () => ({ __esModule: true, default: () => null }));
jest.mock('./NotionDashboardEntry', () => ({
  __esModule: true,
  default: ({ notionUrl }: { notionUrl: string }) => <p>노션 {notionUrl}</p>,
}));
jest.mock('../../inquiry/floating/ChallengeInquiryLauncher', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock(
  '../../my-challenge/recommended-program/RecommendedProgramSection',
  () => ({ __esModule: true, default: () => null }),
);

import ChallengeLayout from './ChallengeLayout';

const renderLayout = () =>
  render(
    <ChallengeLayout>
      <p>대시보드 내용</p>
    </ChallengeLayout>,
  );

beforeEach(() => {
  mockPush.mockClear();
  mockPathname = ROOT;
  mockNotionUrl = NOTION_URL;
  mockPass = true;
});

describe('ChallengeLayout 노션 이동', () => {
  it('노션 링크가 있으면 대시보드 첫 화면 대신 노션으로 보낸다', () => {
    renderLayout();

    expect(screen.getByText(`노션 ${NOTION_URL}`)).toBeTruthy();
    expect(screen.queryByText('대시보드 내용')).toBeNull();
  });

  it('노션 링크가 없으면 대시보드를 그대로 보여준다', () => {
    mockNotionUrl = null;
    renderLayout();

    expect(screen.getByText('대시보드 내용')).toBeTruthy();
  });

  it('문의 같은 하위 화면은 노션으로 보내지 않는다', () => {
    mockPathname = `${ROOT}/inquiry`;
    renderLayout();

    expect(screen.getByText('대시보드 내용')).toBeTruthy();
  });

  it('추가정보를 넣지 않았으면 노션보다 추가정보 화면이 먼저다', () => {
    mockPass = false;
    renderLayout();

    expect(screen.queryByText(`노션 ${NOTION_URL}`)).toBeNull();
    expect(mockPush).toHaveBeenCalledWith(`${ROOT}/user/info`);
  });
});
