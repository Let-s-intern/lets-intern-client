import { toDetailViewType } from './detailViewType';

describe('toDetailViewType', () => {
  it.each(['ETC', 'INDUSTRY_ANALYSIS', 'LETS_RUN', 'RETROSPECTIVE'] as const)(
    '%s 는 기타 화면으로 그린다',
    (type) => expect(toDetailViewType(type)).toBe('ETC'),
  );

  it('다른 구분은 그대로 둔다', () => {
    expect(toDetailViewType('SNS_CONTENT')).toBe('SNS_CONTENT');
  });
});
