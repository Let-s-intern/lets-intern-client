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
  href: 'https://ogonggo.co.kr/?q=%EB%84%A5%EC%8A%A8',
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
    expect(card).toHaveTextContent('톡방 들어가기');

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

    expect(screen.queryByText('톡방 들어가기')).not.toBeInTheDocument();
  });

  it('jobLink 가 있으면 오공고 채용공고 링크를 보여 주고 누르면 클릭을 알린다', () => {
    const turns = [turn(1, LARGE_CORP, NEXON_LINK)];
    const { onJobLinkClick } = renderPanel(turns);

    const link = screen.getByRole('link', {
      name: '오공고에서 넥슨 채용공고 보기',
    });
    expect(link).toHaveAttribute('href', NEXON_LINK.href);
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    fireEvent.click(link);
    expect(onJobLinkClick).toHaveBeenCalledWith(turns[0], NEXON_LINK);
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
