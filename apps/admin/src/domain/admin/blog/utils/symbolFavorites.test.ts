import { beforeEach, describe, expect, it } from 'vitest';

import {
  SYMBOL_FAVORITES_KEY,
  addFavorites,
  readFavorites,
  removeFavorite,
  writeFavorites,
} from './symbolFavorites';

describe('addFavorites', () => {
  it('띄어쓰기·쉼표로 나눠 여러 개를 등록한다', () => {
    expect(addFavorites([], '➊ ➋, ➌')).toEqual(['➊', '➋', '➌']);
  });

  it('비었거나 이미 있으면 건너뛴다', () => {
    expect(addFavorites(['➊'], '  ')).toEqual(['➊']);
    expect(addFavorites(['➊'], '➊ ✅')).toEqual(['➊', '✅']);
  });

  it('하나가 길면 10자까지만 쓴다', () => {
    expect(addFavorites([], '가나다라마바사아자차카')).toEqual([
      '가나다라마바사아자차',
    ]);
  });
});

describe('removeFavorite', () => {
  it('고른 기호만 뺀다', () => {
    expect(removeFavorite(['➊', '➋'], '➊')).toEqual(['➋']);
  });
});

describe('readFavorites / writeFavorites', () => {
  beforeEach(() => localStorage.clear());

  it('등록한 적이 없으면 비어 있다', () => {
    expect(readFavorites()).toEqual([]);
  });

  it('저장한 목록을 다시 읽는다', () => {
    writeFavorites(['※', '▶ 핵심']);
    expect(readFavorites()).toEqual(['※', '▶ 핵심']);
  });

  it('깨진 값이면 비어 있다', () => {
    localStorage.setItem(SYMBOL_FAVORITES_KEY, '{not json');
    expect(readFavorites()).toEqual([]);
  });
});
