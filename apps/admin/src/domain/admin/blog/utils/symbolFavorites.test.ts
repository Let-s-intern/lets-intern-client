import { beforeEach, describe, expect, it } from 'vitest';

import {
  DEFAULT_SYMBOL_FAVORITES,
  SYMBOL_FAVORITES_KEY,
  addFavorite,
  readFavorites,
  toggleFavorite,
  writeFavorites,
} from './symbolFavorites';

describe('toggleFavorite', () => {
  it('없으면 더하고 있으면 뺀다', () => {
    expect(toggleFavorite(['➊'], '➋')).toEqual(['➊', '➋']);
    expect(toggleFavorite(['➊', '➋'], '➊')).toEqual(['➋']);
  });
});

describe('addFavorite', () => {
  it('다듬어 더하고, 비었거나 이미 있으면 그대로 둔다', () => {
    expect(addFavorite(['➊'], ' ▶ 핵심 ')).toEqual(['➊', '▶ 핵심']);
    expect(addFavorite(['➊'], '  ')).toEqual(['➊']);
    expect(addFavorite(['➊'], '➊')).toEqual(['➊']);
  });

  it('길면 10자까지만 쓴다', () => {
    expect(addFavorite([], '가나다라마바사아자차카')).toEqual([
      '가나다라마바사아자차',
    ]);
  });
});

describe('readFavorites / writeFavorites', () => {
  beforeEach(() => localStorage.clear());

  it('저장한 적이 없으면 기본 즐겨찾기를 준다', () => {
    expect(readFavorites()).toEqual(DEFAULT_SYMBOL_FAVORITES);
  });

  it('저장한 목록을 다시 읽는다. 빈 목록도 그대로 둔다', () => {
    writeFavorites(['※']);
    expect(readFavorites()).toEqual(['※']);
    writeFavorites([]);
    expect(readFavorites()).toEqual([]);
  });

  it('깨진 값이면 기본 즐겨찾기를 준다', () => {
    localStorage.setItem(SYMBOL_FAVORITES_KEY, '{not json');
    expect(readFavorites()).toEqual(DEFAULT_SYMBOL_FAVORITES);
  });
});
