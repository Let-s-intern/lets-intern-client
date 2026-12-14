import { renderHook } from '@testing-library/react';

import { useMembershipNavEntry } from './useMembershipNavEntry';

let mockOpen: {
  exists: boolean;
  membershipId: number | null;
  openCount: number;
};
let mockLandingTitle: string | undefined;
type DisplayMode = 'LIST' | 'DROPDOWN' | 'SEPARATE';
let mockHeader:
  | {
      displayMode: DisplayMode;
      items: { membershipId: number; title: string }[];
    }
  | undefined;
const mockUseGetMembershipHeader = jest.fn();

jest.mock('@/domain/all-in-one-pass/api/privilege', () => ({
  useGetOpenMembershipPrivilege: () => ({ data: mockOpen }),
}));

jest.mock('@/domain/all-in-one-pass/api/landing', () => ({
  useGetAllInOnePassLanding: (id: number) => ({
    data: id > 0 && mockLandingTitle ? { title: mockLandingTitle } : undefined,
  }),
}));

jest.mock('@/domain/all-in-one-pass/api/header', () => ({
  useGetMembershipHeader: (options: { enabled: boolean }) => {
    mockUseGetMembershipHeader(options);
    return { data: options.enabled ? mockHeader : undefined };
  },
}));

const LIST_ENTRY = {
  title: '올인원패스',
  href: '/program?type=MEMBERSHIP',
  activePath: '/program',
  isOpen: false,
};

const renderEntry = () => renderHook(() => useMembershipNavEntry()).result;

const TWO_PASSES = [
  { membershipId: 6, title: '상반기 패스' },
  { membershipId: 5, title: '하반기 패스' },
];

const PASS_6_ENTRY = {
  title: '상반기 패스',
  href: '/all-in-one-pass/6',
  activePath: '/all-in-one-pass/6',
  isOpen: true,
};

const MULTI_OPEN = { exists: true, membershipId: 5, openCount: 2 };

beforeEach(() => {
  mockLandingTitle = '상반기 패스';
  mockHeader = { displayMode: 'LIST', items: [] };
  mockUseGetMembershipHeader.mockReset();
});

describe('useMembershipNavEntry', () => {
  it('판매 중 패스가 없으면 목록으로 가고 헤더 설정을 부르지 않는다', () => {
    mockOpen = { exists: false, membershipId: null, openCount: 0 };

    expect(renderEntry().current).toEqual(LIST_ENTRY);
    expect(mockUseGetMembershipHeader).toHaveBeenCalledWith({
      enabled: false,
    });
  });

  it('판매 중 패스가 1개면 설정과 무관하게 그 패스로 바로 간다', () => {
    mockOpen = { exists: true, membershipId: 6, openCount: 1 };
    mockHeader = { displayMode: 'SEPARATE', items: TWO_PASSES };

    expect(renderEntry().current).toEqual(PASS_6_ENTRY);
    expect(mockUseGetMembershipHeader).toHaveBeenCalledWith({
      enabled: false,
    });
  });

  it.each<DisplayMode>(['DROPDOWN', 'SEPARATE'])(
    '2개 이상이고 %s 로 2개 이상 골랐으면 그 방식과 항목을 순서대로 준다',
    (displayMode) => {
      mockOpen = MULTI_OPEN;
      mockHeader = { displayMode, items: TWO_PASSES };

      expect(renderEntry().current).toEqual({
        ...LIST_ENTRY,
        displayMode,
        items: [
          { title: '상반기 패스', href: '/all-in-one-pass/6' },
          { title: '하반기 패스', href: '/all-in-one-pass/5' },
        ],
      });
      expect(mockUseGetMembershipHeader).toHaveBeenCalledWith({
        enabled: true,
      });
    },
  );

  it.each<DisplayMode>(['DROPDOWN', 'SEPARATE'])(
    '2개 이상이고 %s 로 1개 골랐으면 그 패스 제목으로 바로 간다',
    (displayMode) => {
      mockOpen = MULTI_OPEN;
      mockHeader = { displayMode, items: [TWO_PASSES[0]] };

      expect(renderEntry().current).toEqual(PASS_6_ENTRY);
    },
  );

  it('2개 이상이고 LIST 면 항목이 와도 목록으로 간다', () => {
    mockOpen = MULTI_OPEN;
    mockHeader = { displayMode: 'LIST', items: TWO_PASSES };

    expect(renderEntry().current).toEqual(LIST_ENTRY);
  });

  it('2개 이상이고 고른 패스가 없으면 목록으로 간다', () => {
    mockOpen = MULTI_OPEN;
    mockHeader = { displayMode: 'DROPDOWN', items: [] };

    expect(renderEntry().current).toEqual(LIST_ENTRY);
  });

  it('2개 이상인데 헤더 설정을 아직 못 받았으면 목록으로 간다', () => {
    mockOpen = MULTI_OPEN;
    mockHeader = undefined;

    expect(renderEntry().current).toEqual(LIST_ENTRY);
  });
});
