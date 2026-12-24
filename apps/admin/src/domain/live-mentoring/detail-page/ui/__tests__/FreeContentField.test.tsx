import { fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/common/lexical/EditorApp', () => ({
  emptyEditorState: 'EMPTY',
  default: ({
    initialEditorStateJsonString,
    onChange,
  }: {
    initialEditorStateJsonString: string;
    onChange: (json: string) => void;
  }) => (
    <div>
      <span data-testid="editor-initial">{initialEditorStateJsonString}</span>
      <button type="button" onClick={() => onChange('NEW_CONTENT')}>
        본문 입력
      </button>
    </div>
  ),
}));

import type { FreeContentItem } from '../../utils/freeContents';
import FreeContentField from '../FreeContentField';

const lexical = (text: string) =>
  JSON.stringify({ root: { children: [{ children: [{ text }] }] } });

const item = (
  uid: string,
  position: FreeContentItem['position'],
): FreeContentItem => ({ uid, visible: true, content: lexical(uid), position });

/** 부모 폼처럼 값을 들고 있고, 마지막 값을 돌려준다 */
const renderField = (initial: FreeContentItem[]) => {
  const latest = { value: initial };
  const Wrapper = () => {
    const [value, setValue] = useState(initial);
    return (
      <FreeContentField
        formVersion={1}
        value={value}
        onChange={(next) => {
          latest.value = next;
          setValue(next);
        }}
      />
    );
  };
  render(<Wrapper />);
  return latest;
};

const order = (items: FreeContentItem[]) =>
  items.map(({ uid, position }) => [uid, position]);

describe('FreeContentField', () => {
  it('없으면 추가 버튼만 있고, 추가하면 켜진 채 기본 위치로 생겨 바로 편집한다', () => {
    const latest = renderField([]);
    expect(screen.queryByTestId('editor-initial')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '자유 입력란 추가' }));
    expect(screen.getByTestId('editor-initial')).toHaveTextContent('EMPTY');
    fireEvent.click(screen.getByRole('button', { name: '본문 입력' }));
    expect(latest.value).toMatchObject([
      {
        visible: true,
        content: 'NEW_CONTENT',
        position: 'AFTER_MENTORING_TYPES',
      },
    ]);
  });

  it('고른 항목만 고친다', () => {
    const latest = renderField([
      item('가', 'AFTER_INTRO'),
      item('나', 'AFTER_PLAN'),
    ]);
    fireEvent.click(screen.getByRole('button', { name: '나' }));
    expect(screen.getByTestId('editor-initial')).toHaveTextContent('나');
    fireEvent.click(screen.getByLabelText('상세페이지에 표시'));
    expect(latest.value.map(({ visible }) => visible)).toEqual([true, false]);
    expect(
      screen.getByRole('button', { name: '나 (숨김)' }),
    ).toBeInTheDocument();
  });

  it('위치를 한글 이름으로 고르면 그 자리로 옮기고 계속 그 항목을 편집한다', () => {
    const latest = renderField([
      item('가', 'AFTER_INTRO'),
      item('나', 'AFTER_VIDEO'),
    ]);
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(within(screen.getByRole('listbox')).getByText('플랜 뒤'));
    expect(order(latest.value)).toEqual([
      ['나', 'AFTER_VIDEO'],
      ['가', 'AFTER_PLAN'],
    ]);
    expect(screen.getByTestId('editor-initial')).toHaveTextContent('가');
  });

  it('아래로 옮기면 같은 위치에서는 순서를 바꾸고, 끝이면 다음 위치로 넘어간다', () => {
    const latest = renderField([
      item('가', 'AFTER_REVIEWS'),
      item('나', 'AFTER_REVIEWS'),
    ]);
    const down = () =>
      fireEvent.click(screen.getByRole('button', { name: '아래로' }));
    down();
    expect(order(latest.value)).toEqual([
      ['나', 'AFTER_REVIEWS'],
      ['가', 'AFTER_REVIEWS'],
    ]);
    down();
    expect(order(latest.value)).toEqual([
      ['나', 'AFTER_REVIEWS'],
      ['가', 'AFTER_PLAN'],
    ]);
    expect(screen.getByRole('button', { name: '아래로' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '위로' }));
    expect(order(latest.value)[1]).toEqual(['가', 'AFTER_REVIEWS']);
  });

  it('삭제하면 그 항목만 빠진다', () => {
    const latest = renderField([
      item('가', 'AFTER_INTRO'),
      item('나', 'AFTER_PLAN'),
    ]);
    fireEvent.click(screen.getByRole('button', { name: '나' }));
    fireEvent.click(screen.getByRole('button', { name: '삭제' }));
    expect(order(latest.value)).toEqual([['가', 'AFTER_INTRO']]);
    expect(screen.getByTestId('editor-initial')).toHaveTextContent('가');
  });

  it('배치 목록에서 기준 섹션 바로 뒤에 보인다', () => {
    renderField([item('안내', 'AFTER_VIDEO')]);
    const videoItem = screen
      .getAllByRole('listitem')
      .find((each) => each.textContent?.startsWith('소개 영상'));
    expect(videoItem).toHaveTextContent('소개 영상안내');
  });
});
