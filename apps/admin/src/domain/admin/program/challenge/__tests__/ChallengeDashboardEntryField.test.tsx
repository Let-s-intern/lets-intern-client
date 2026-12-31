import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import ChallengeDashboardEntryField from '../ChallengeDashboardEntryField';
import { getNotionUrlError, toNotionUrlPayload } from '../notionUrl';

const URL = 'https://letscareer.notion.site/sns-2';

const choose = (name: string) => {
  fireEvent.mouseDown(screen.getByRole('combobox'));
  fireEvent.click(screen.getByRole('option', { name }));
};

describe('ChallengeDashboardEntryField', () => {
  it('대시보드를 쓰면 링크 입력칸이 없다', () => {
    render(<ChallengeDashboardEntryField value={null} onChange={() => {}} />);

    expect(screen.getByText('대시보드 사용')).toBeInTheDocument();
    expect(screen.queryByLabelText('이동 링크')).not.toBeInTheDocument();
  });

  it('외부 페이지로 이동이면 저장된 링크를 보여준다', () => {
    render(<ChallengeDashboardEntryField value={URL} onChange={() => {}} />);

    expect(screen.getByLabelText('이동 링크')).toHaveValue(URL);
  });

  it('외부 페이지를 고르면 저장된 링크로, 대시보드를 고르면 null 로 바뀐다', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <ChallengeDashboardEntryField
        value={null}
        savedUrl={URL}
        onChange={onChange}
      />,
    );
    choose('외부 페이지로 이동');
    expect(onChange).toHaveBeenLastCalledWith(URL);

    rerender(<ChallengeDashboardEntryField value={URL} onChange={onChange} />);
    choose('대시보드 사용');
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it('저장된 값을 받기 전에는 고를 수 없다', () => {
    render(
      <ChallengeDashboardEntryField value={undefined} onChange={() => {}} />,
    );

    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});

describe('notionUrl', () => {
  it.each([
    undefined,
    null,
    URL,
    'https://www.notion.so/page-1',
    ` ${URL} `,
    'https://gongchae.letscareer.co.kr',
    'https://gongchae.letscareer.co.kr/',
    'https://gongchae.letscareer.co.kr/gsat?from=lc',
    'https://gongchae.letscareer.co.kr?from=lc',
  ])('%s 는 저장할 수 있다', (value) =>
    expect(getNotionUrlError(value)).toBeNull(),
  );

  it.each([
    '',
    '  ',
    'http://a.notion.site/x',
    'https://evil.com/notion.site',
    'https://evilnotion.site/x',
    'http://gongchae.letscareer.co.kr',
    'https://www.letscareer.co.kr',
    'https://a.gongchae.letscareer.co.kr',
    'https://gongchae.letscareer.co.kr.evil.com',
    'https://gongchae.letscareer.co.kr@evil.com',
    'https://user@gongchae.letscareer.co.kr',
    'https://gongchae.letscareer.co.kr:8443/gsat',
    'https://evil.com/gongchae.letscareer.co.kr',
  ])('"%s" 는 저장할 수 없다', (value) =>
    expect(getNotionUrlError(value)).not.toBeNull(),
  );

  it('고치지 않았으면 보내지 않고, 대시보드 사용이면 빈 문자열로 지운다', () => {
    expect(toNotionUrlPayload(undefined)).toBeUndefined();
    expect(toNotionUrlPayload(null)).toBe('');
    expect(toNotionUrlPayload(` ${URL} `)).toBe(URL);
  });
});
