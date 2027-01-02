import { render, screen } from '@testing-library/react';
import { useEffect } from 'react';

let mockPathname = '/';
jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

jest.mock('@/common/layout/header/NavBar', () => ({
  __esModule: true,
  default: () => <div data-testid="navbar" />,
}));
jest.mock('@/common/layout/footer/Footer', () => ({
  __esModule: true,
  default: () => <div data-testid="footer" />,
}));
jest.mock('@/common/layout/channel/ChannelTalkBtn', () => ({
  __esModule: true,
  default: () => <div data-testid="channel-talk" />,
}));
jest.mock('@/common/layout/BottomNavBarWithPathname', () => ({
  __esModule: true,
  default: () => <div data-testid="bottom-nav" />,
}));

let mockAuth = { isInitialized: true, isLoggedIn: false };
jest.mock('@/store/useAuthStore', () => ({
  __esModule: true,
  default: (selector: (s: typeof mockAuth) => unknown) => selector(mockAuth),
}));

import { savePurchaseWindow } from '@/domain/challenge-purchase/utils/purchaseWindow';
import {
  initProgramApplicationForm,
  setProgramApplicationForm,
} from '@/store/useProgramStore';
import ConditionalLayout from './ConditionalLayout';

describe('ConditionalLayout — /sso/login (LC-3208)', () => {
  it('NavBar·Footer·채널톡·바텀바 없이 children만 렌더한다 — 렛츠커리어 사이트 티가 나면 안 된다', () => {
    mockPathname = '/sso/login';

    render(
      <ConditionalLayout>
        <div data-testid="sso-content">SSO 로그인</div>
      </ConditionalLayout>,
    );

    expect(screen.getByTestId('sso-content')).toBeInTheDocument();
    expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
    expect(screen.queryByTestId('footer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('channel-talk')).not.toBeInTheDocument();
    expect(screen.queryByTestId('bottom-nav')).not.toBeInTheDocument();
  });

  it('다른 경로는 회귀 없이 NavBar를 그대로 렌더한다', () => {
    mockPathname = '/';

    render(
      <ConditionalLayout>
        <div>홈</div>
      </ConditionalLayout>,
    );

    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });
});

describe('ConditionalLayout — 멘토 모집 화면 (LC-3529)', () => {
  const renderAt = (pathname: string) => {
    mockPathname = pathname;
    render(
      <ConditionalLayout>
        <div data-testid="mentor-content">본문</div>
      </ConditionalLayout>,
    );
  };

  it.each(['/mentor-join', '/mentor-apply', '/mentor-apply/status'])(
    '%s 에서 비회원에게는 렛츠커리어 헤더 대신 시안 헤더를 보인다',
    (pathname) => {
      mockAuth = { isInitialized: true, isLoggedIn: false };
      renderAt(pathname);

      expect(screen.getByTestId('mentor-content')).toBeInTheDocument();
      expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: '렛츠커리어' })).toHaveAttribute(
        'href',
        '/mentor-join',
      );
      expect(screen.queryByTestId('footer')).not.toBeInTheDocument();
      expect(screen.queryByTestId('channel-talk')).not.toBeInTheDocument();
      expect(screen.queryByTestId('bottom-nav')).not.toBeInTheDocument();
    },
  );

  it('회원에게는 렛츠커리어 헤더를 보인다', () => {
    mockAuth = { isInitialized: true, isLoggedIn: true };
    renderAt('/mentor-join');

    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: '렛츠커리어' }),
    ).not.toBeInTheDocument();
  });

  it('로그인 상태를 복원하기 전에는 어느 헤더도 그리지 않는다', () => {
    mockAuth = { isInitialized: false, isLoggedIn: false };
    renderAt('/mentor-join');

    expect(screen.getByTestId('mentor-content')).toBeInTheDocument();
    expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: '렛츠커리어' }),
    ).not.toBeInTheDocument();
  });

  it('신청서 주소에서는 시안 헤더의 버튼을 숨긴다', () => {
    mockAuth = { isInitialized: true, isLoggedIn: false };
    renderAt('/mentor-apply');
    expect(
      screen.queryByRole('button', { name: '1월에 다시 오픈될 예정이에요' }),
    ).not.toBeInTheDocument();
  });

  it('신청 현황 조회에서는 시안 헤더에 재오픈 안내를 보인다', () => {
    mockAuth = { isInitialized: true, isLoggedIn: false };
    renderAt('/mentor-apply/status');
    expect(
      screen.getByRole('button', { name: '1월에 다시 오픈될 예정이에요' }),
    ).toBeDisabled();
    expect(
      screen.queryByRole('link', { name: '신청하기' }),
    ).not.toBeInTheDocument();
  });
});

describe('ConditionalLayout — 가이드북 구매 팝업 (LC-3677)', () => {
  it.each([
    '/guidebook/purchase/12',
    '/guidebook/purchase/12/result',
    '/guidebook/purchase/12/fail',
  ])(
    '%s 에서 NavBar·Footer·채널톡·바텀바 없이 children만 렌더한다',
    (pathname) => {
      mockPathname = pathname;

      render(
        <ConditionalLayout>
          <div data-testid="purchase-content">구매</div>
        </ConditionalLayout>,
      );

      expect(screen.getByTestId('purchase-content')).toBeInTheDocument();
      expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
      expect(screen.queryByTestId('footer')).not.toBeInTheDocument();
      expect(screen.queryByTestId('channel-talk')).not.toBeInTheDocument();
      expect(screen.queryByTestId('bottom-nav')).not.toBeInTheDocument();
    },
  );
});

describe('ConditionalLayout — 구매한 가이드북 목록 임베드 (LC-3677)', () => {
  it('/guidebook/my 에서 NavBar·Footer·채널톡·바텀바 없이 children만 렌더한다', () => {
    mockPathname = '/guidebook/my';

    render(
      <ConditionalLayout>
        <div data-testid="list-content">목록</div>
      </ConditionalLayout>,
    );

    expect(screen.getByTestId('list-content')).toBeInTheDocument();
    expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
    expect(screen.queryByTestId('footer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('channel-talk')).not.toBeInTheDocument();
    expect(screen.queryByTestId('bottom-nav')).not.toBeInTheDocument();
  });

  it('/guidebook/my 아래의 다른 경로는 렛츠커리어 헤더를 그대로 쓴다', () => {
    mockPathname = '/guidebook/my/other';

    render(
      <ConditionalLayout>
        <div>다른 화면</div>
      </ConditionalLayout>,
    );

    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });
});

describe('ConditionalLayout — 시즌 이벤트 (LC-3767)', () => {
  it('/mentoring-event 에서는 헤더만 두고 푸터·채널톡·바텀바는 띄우지 않는다', () => {
    mockPathname = '/mentoring-event';
    render(
      <ConditionalLayout>
        <div data-testid="event-content" />
      </ConditionalLayout>,
    );

    expect(screen.getByTestId('event-content')).toBeInTheDocument();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.queryByTestId('footer')).not.toBeInTheDocument();
    expect(screen.queryByTestId('channel-talk')).not.toBeInTheDocument();
    expect(screen.queryByTestId('bottom-nav')).not.toBeInTheDocument();
  });

  it('렛츠콘 랜딩은 그대로 푸터를 둔다', () => {
    mockPathname = '/letscon';
    render(
      <ConditionalLayout>
        <div />
      </ConditionalLayout>,
    );

    expect(screen.getByTestId('footer')).toBeInTheDocument();
  });
});

describe('ConditionalLayout — 챌린지 구매 창 (LC-3800)', () => {
  const onMount = jest.fn();
  const Child = () => {
    useEffect(() => {
      onMount();
    }, []);
    return <div data-testid="step" />;
  };
  const renderLayout = () =>
    render(
      <ConditionalLayout>
        <Child />
      </ConditionalLayout>,
    );
  const openWindow = () =>
    savePurchaseWindow({
      productCode: 'gsat',
      redirectUri: 'https://gongchae.letscareer.co.kr/auth/callback',
      challengeId: 505,
    });

  beforeEach(() => {
    onMount.mockClear();
    window.sessionStorage.clear();
    initProgramApplicationForm();
  });

  it('구매 창 첫 화면은 둘레 없이 그린다', () => {
    mockPathname = '/purchase/challenge/gsat';
    renderLayout();
    expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
  });

  it.each(['/payment-input', '/payment', '/order/result', '/order/fail'])(
    '고른 챌린지를 결제하는 %s 에서는 둘레를 뺀다',
    (path) => {
      mockPathname = path;
      openWindow();
      setProgramApplicationForm({ programType: 'challenge', programId: 505 });
      renderLayout();
      expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
      expect(screen.queryByTestId('footer')).not.toBeInTheDocument();
      expect(screen.queryByTestId('bottom-nav')).not.toBeInTheDocument();
    },
  );

  it('같은 탭에서 다른 프로그램을 결제하면 평소 화면이다', () => {
    mockPathname = '/payment-input';
    openWindow();
    setProgramApplicationForm({ programType: 'challenge', programId: 999 });
    renderLayout();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();
  });

  it('둘레가 빠질 때 결제 화면을 다시 마운트하지 않는다 — 신청이 두 번 나가지 않아야 한다', () => {
    mockPathname = '/order/result';
    setProgramApplicationForm({ programType: 'challenge', programId: 505 });
    const view = renderLayout();
    expect(screen.getByTestId('navbar')).toBeInTheDocument();

    openWindow();
    view.rerender(
      <ConditionalLayout>
        <Child />
      </ConditionalLayout>,
    );
    expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
    expect(onMount).toHaveBeenCalledTimes(1);
  });
});
