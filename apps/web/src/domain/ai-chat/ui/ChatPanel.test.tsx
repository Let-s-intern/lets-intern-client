import { fireEvent, render, screen } from '@testing-library/react';

import type {
  AiChatItem,
  AiChatJobLink,
  AiChatPanel,
  AiChatResponse,
  AiChatRoom,
  AiChatTurn,
} from '../types/aiChat';
import ChatPanel from './ChatPanel';

const JUDY: AiChatRoom = {
  id: 'judy-qna',
  name: '쥬디 취준 QNA방',
  subtitle: '취업 질문 무엇이든',
  link: 'https://open.kakao.com/o/judy',
};

const LARGE_CORP: AiChatRoom = {
  id: 'ogonggo-large-corp',
  name: '대기업 공채 채용공고 방',
  subtitle: '대기업 공채 공고',
  link: 'https://open.kakao.com/o/corp',
};

const NEXON_LINK: AiChatJobLink = {
  company: '넥슨',
  count: 2,
  href: 'https://ogonggo.co.kr/?q=%EB%84%A5%EC%8A%A8',
  logoUrl: null,
  jobs: [
    {
      title: '게임 기획 인턴',
      companyName: '넥슨코리아',
      href: 'https://ogonggo.co.kr/jobs/9',
      deadlineLabel: 'D-3',
    },
  ],
};

const ITEM: AiChatItem = {
  key: 'P1-0',
  kind: 'CHALLENGE',
  title: '이력서 1주 완성 챌린지',
  description: '',
  thumbnail: null,
  href: '/program/challenge/1',
  price: null,
  recruit: null,
  schedule: null,
};

function turn(
  id: number,
  room: AiChatRoom | null,
  jobLink: AiChatJobLink | null = null,
  panel: AiChatPanel | null = null,
): AiChatTurn {
  const result: AiChatResponse = {
    mode: 'ai',
    answer: `답변 ${id}`,
    panel,
    room,
    jobLink,
    ogonggoSite: null,
  };
  return {
    id,
    logId: `log-${id}`,
    query: `질문 ${id}`,
    status: 'done',
    result,
  };
}

function renderPanel(turns: AiChatTurn[]) {
  const handlers = {
    onAsk: jest.fn(),
    onItemClick: jest.fn(),
    onRoomClick: jest.fn(),
    onJobLinkClick: jest.fn(),
    onOgonggoSiteClick: jest.fn(),
  };
  render(<ChatPanel turns={turns} isPending={false} {...handlers} />);
  return handlers;
}

beforeAll(() => {
  // jsdom 에는 요소 scrollTo 가 없다
  Element.prototype.scrollTo = jest.fn();
});

describe('ChatPanel 답변 아래 톡방·오공고 링크', () => {
  it('방이 있으면 답변 아래에 톡방 카드를 보여 주고 누르면 클릭을 알린다', () => {
    const turns = [turn(1, JUDY)];
    const { onRoomClick } = renderPanel(turns);

    const card = screen.getByRole('link', { name: /쥬디 취준 QNA방/ });
    expect(card).toHaveAttribute('href', JUDY.link);
    expect(card).toHaveAttribute('target', '_blank');
    expect(card).toHaveTextContent('참여하기');

    fireEvent.click(card);
    expect(onRoomClick).toHaveBeenCalledWith(turns[0], JUDY);
  });

  it('바로 앞 답변과 같은 방이면 숨기고, 다른 방이면 보여 준다', () => {
    renderPanel([turn(1, JUDY), turn(2, JUDY), turn(3, LARGE_CORP)]);

    expect(
      screen.getAllByRole('link', { name: /쥬디 취준 QNA방/ }),
    ).toHaveLength(1);
    expect(
      screen.getByRole('link', { name: /대기업 공채 채용공고 방/ }),
    ).toBeInTheDocument();
  });

  it('방이 없으면 톡방 카드를 그리지 않는다', () => {
    renderPanel([turn(1, null)]);

    expect(screen.queryByText('참여하기')).not.toBeInTheDocument();
  });

  it('jobLink 가 있으면 오공고 공고 카드를 보여 주고, 머리와 공고 줄 클릭을 각각 알린다', () => {
    const turns = [turn(1, LARGE_CORP, NEXON_LINK)];
    const { onJobLinkClick } = renderPanel(turns);

    const head = screen.getByRole('link', { name: /넥슨 모집 중 2건/ });
    expect(head).toHaveAttribute('href', NEXON_LINK.href);
    expect(head).toHaveAttribute('rel', 'noopener noreferrer');
    expect(head).toHaveTextContent('전체 보기');

    const row = screen.getByRole('link', { name: /게임 기획 인턴/ });
    expect(row).toHaveAttribute('href', 'https://ogonggo.co.kr/jobs/9');
    expect(row).toHaveTextContent('D-3');

    fireEvent.click(head);
    expect(onJobLinkClick).toHaveBeenCalledWith(
      turns[0],
      NEXON_LINK,
      NEXON_LINK.href,
      0,
    );
    fireEvent.click(row);
    expect(onJobLinkClick).toHaveBeenCalledWith(
      turns[0],
      NEXON_LINK,
      'https://ogonggo.co.kr/jobs/9',
      1,
    );
  });

  it('공고를 카드에 다 보여 주면 오공고 검색으로 가는 전체 보기를 두지 않는다', () => {
    renderPanel([turn(1, null, { ...NEXON_LINK, count: 1 })]);

    expect(screen.getByText('넥슨 모집 중 1건')).toBeInTheDocument();
    expect(screen.queryByText('전체 보기')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: /넥슨 모집 중/ }),
    ).not.toBeInTheDocument();
  });

  it('채용공고 질문이면 오늘의 공고 카드를 띄우고, 누른 곳의 주소와 순서로 로그를 남긴다', () => {
    const site = {
      href: 'https://ogonggo.co.kr/?utm_source=letscareer',
      openCount: 4580,
      jobs: [
        {
          title: 'Software Engineer, Frontend',
          companyName: '당근',
          href: 'https://ogonggo.co.kr/jobs/24379',
          deadlineLabel: 'D-16',
          logoUrl: null,
        },
      ],
    };
    const base = turn(1, null);
    const turns = [
      {
        ...base,
        result: { ...base.result!, answer: null, ogonggoSite: site },
      },
    ];
    const { onOgonggoSiteClick } = renderPanel(turns);

    expect(screen.getByText(/에서 매일 모아 볼 수 있어요/)).toBeInTheDocument();
    const head = screen.getByRole('link', { name: /공고 4,580건 모집 중/ });
    expect(head).toHaveAttribute('href', site.href);
    const job = screen.getByRole('link', { name: /당근.*Software Engineer/ });
    expect(job).toHaveTextContent('D-16');
    const more = screen.getByRole('link', { name: /오늘의 공고에서 더 보기/ });

    fireEvent.click(job);
    expect(onOgonggoSiteClick).toHaveBeenCalledWith(
      turns[0],
      site,
      'https://ogonggo.co.kr/jobs/24379',
      1,
    );
    fireEvent.click(more);
    expect(onOgonggoSiteClick).toHaveBeenCalledWith(
      turns[0],
      site,
      site.href,
      0,
    );
  });

  it('추천 패널이 있으면 톡방은 답변 아래가 아니라 추천 목록 맨 아래에 들어간다', () => {
    const turns = [turn(1, JUDY, null, { type: 'recommend', items: [ITEM] })];
    const { onRoomClick } = renderPanel(turns);

    const links = screen.getAllByRole('link');
    const card = screen.getByRole('link', { name: /쥬디 취준 QNA방/ });
    expect(
      screen.getAllByRole('link', { name: /쥬디 취준 QNA방/ }),
    ).toHaveLength(1);
    expect(card).toHaveTextContent('카카오톡 오픈채팅');
    expect(links.indexOf(card)).toBeGreaterThan(
      links.indexOf(
        screen.getByRole('link', { name: /이력서 1주 완성 챌린지/ }),
      ),
    );

    fireEvent.click(card);
    expect(onRoomClick).toHaveBeenCalledWith(turns[0], JUDY);
  });
});
