import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { challengeNotionUrlSchema } from '@/api/program';
import LearningProductField from '../LearningProductField';

const choose = (name: string) => {
  fireEvent.mouseDown(screen.getByRole('combobox'));
  fireEvent.click(screen.getByRole('option', { name }));
};

describe('LearningProductField', () => {
  it.each([
    [null, '사용 안 함'],
    ['', '사용 안 함'],
    ['gsat', 'GSAT'],
  ])('값이 %o 이면 %s 으로 보인다', (value, label) => {
    render(<LearningProductField value={value} onChange={() => {}} />);

    expect(screen.getByRole('combobox')).toHaveTextContent(label);
  });

  it('GSAT 를 고르면 gsat, 사용 안 함을 고르면 빈 문자열로 바뀐다', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <LearningProductField value={null} onChange={onChange} />,
    );
    choose('GSAT');
    expect(onChange).toHaveBeenLastCalledWith('gsat');

    rerender(<LearningProductField value="gsat" onChange={onChange} />);
    choose('사용 안 함');
    expect(onChange).toHaveBeenLastCalledWith('');
  });

  it('저장된 값을 받기 전에는 고를 수 없다', () => {
    render(<LearningProductField value={undefined} onChange={() => {}} />);

    expect(screen.getByRole('combobox')).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});

describe('challengeNotionUrlSchema', () => {
  it.each([
    { notionUrl: null },
    { notionUrl: null, learningProductCode: null },
    { notionUrl: null, learningProductCode: 'gsat' },
  ])('상품 코드가 없거나 null 이어도 받는다 %o', (data) => {
    expect(challengeNotionUrlSchema.parse(data)).toEqual(data);
  });
});
