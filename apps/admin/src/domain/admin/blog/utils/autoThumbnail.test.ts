import { describe, expect, it } from 'vitest';

import {
  AUTO_THUMBNAIL_PALETTE,
  isAutoThumbnail,
  pickAutoThumbnailColor,
  randomAutoThumbnailColor,
  resolveAutoThumbnail,
  splitCaption,
  splitTitleSuffix,
  toAutoThumbnailSettings,
} from './autoThumbnail';

describe('isAutoThumbnail', () => {
  it('비어 있거나 자동으로 올린 주소면 자동 썸네일이다', () => {
    expect(isAutoThumbnail('')).toBe(true);
    expect(
      isAutoThumbnail(
        'https://bucket.s3.amazonaws.com/blog/aB3_auto-thumbnail.png',
      ),
    ).toBe(true);
  });

  it('직접 올린 주소는 자동 썸네일이 아니다', () => {
    expect(
      isAutoThumbnail('https://bucket.s3.amazonaws.com/blog/xY_썸네일.png'),
    ).toBe(false);
  });
});

describe('pickAutoThumbnailColor', () => {
  it('같은 값이면 같은 색, 팔레트 밖으로 나가지 않는다', () => {
    expect(pickAutoThumbnailColor(257)).toBe(pickAutoThumbnailColor(257));
    expect(AUTO_THUMBNAIL_PALETTE).toContain(pickAutoThumbnailColor(-3));
  });
});

describe('splitTitleSuffix', () => {
  it('제목 끝 괄호 문구를 뗀다', () => {
    expect(
      splitTitleSuffix(
        '합격 포트폴리오에서 찾은 4가지 공통점! [포폴 템플릿 무료 다운로드]',
      ),
    ).toEqual({
      main: '합격 포트폴리오에서 찾은 4가지 공통점!',
      suffix: '포폴 템플릿 무료 다운로드',
    });
    expect(splitTitleSuffix('공채 준비 (11~2월 플랜)').suffix).toBe(
      '11~2월 플랜',
    );
  });

  it('괄호가 끝에 없거나 괄호뿐이면 그대로 둔다', () => {
    expect(splitTitleSuffix('면접 (기초) 꿀팁')).toEqual({
      main: '면접 (기초) 꿀팁',
      suffix: null,
    });
    expect(splitTitleSuffix('[공지]')).toEqual({
      main: '[공지]',
      suffix: null,
    });
  });
});

describe('splitCaption', () => {
  it('짧으면 한 줄, 비어 있으면 없다', () => {
    expect(splitCaption('면접 꿀팁')).toEqual(['면접 꿀팁']);
    expect(splitCaption('  ')).toEqual([]);
  });

  it('물음표·쉼표 뒤를 먼저 자른다', () => {
    expect(
      splitCaption('면접 준비 막막하다면? 6년차 면접관의 면접 꿀팁 확인하기!'),
    ).toEqual(['면접 준비 막막하다면?', '6년차 면접관의 면접 꿀팁 확인하기!']);
  });

  it('문장부호가 없으면 가운데 띄어쓰기에서 자른다', () => {
    expect(splitCaption('HR 취준 톡방 최다 빈출 질문 10가지')).toEqual([
      'HR 취준 톡방 최다',
      '빈출 질문 10가지',
    ]);
  });
});

describe('resolveAutoThumbnail', () => {
  const settings = { color: '#FF6B6B', lines: null, label: null };

  it('고치지 않았으면 제목과 카테고리로 채운다', () => {
    expect(resolveAutoThumbnail(settings, '면접 꿀팁', '취준 TIP')).toEqual({
      color: '#FF6B6B',
      lines: ['면접 꿀팁'],
      label: '취준 TIP',
    });
    expect(
      resolveAutoThumbnail(settings, '면접 꿀팁 (무료 특강)', '취준 TIP').label,
    ).toBe('무료 특강');
  });

  it('고친 칸은 제목보다 앞선다', () => {
    expect(
      resolveAutoThumbnail(
        { color: '#8EA5F7', lines: ['직접 쓴 첫 줄', ''], label: '' },
        '면접 꿀팁',
        '취준 TIP',
      ),
    ).toEqual({ color: '#8EA5F7', lines: ['직접 쓴 첫 줄'], label: '' });
  });
});

describe('toAutoThumbnailSettings', () => {
  const fromTitle = {
    color: '#A3A3A3',
    lines: ['첫 줄', '둘째 줄'],
    label: '취준 TIP',
  };

  it('제목에서 만든 값과 같으면 null 로 둔다', () => {
    expect(
      toAutoThumbnailSettings({ ...fromTitle, color: '#C4F08B' }, fromTitle),
    ).toEqual({ color: '#C4F08B', lines: null, label: null });
  });

  it('고친 값은 다듬어 저장한다', () => {
    expect(
      toAutoThumbnailSettings(
        { color: '#A3A3A3', lines: [' 새 첫 줄 ', ''], label: ' 무료 특강 ' },
        fromTitle,
      ),
    ).toEqual({ color: '#A3A3A3', lines: ['새 첫 줄'], label: '무료 특강' });
  });
});

describe('randomAutoThumbnailColor', () => {
  it('팔레트 안에서 고르고, 뺄 색은 고르지 않는다', () => {
    for (let i = 0; i < 50; i++) {
      const color = randomAutoThumbnailColor('#FF6B6B');
      expect(AUTO_THUMBNAIL_PALETTE).toContain(color);
      expect(color).not.toBe('#FF6B6B');
    }
  });
});
