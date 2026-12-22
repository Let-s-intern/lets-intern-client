import {
  getTemplateGuidebookOptions,
  pickTemplateGuidebookId,
} from './templateGuidebook';

const options = [
  { label: '대학생·무경력자 Ver.', guidebookId: 6 },
  { label: '인턴·실무 경험자 Ver.', guidebookId: 28 },
];

describe('pickTemplateGuidebookId', () => {
  it('고른 가이드북이 목록에 있으면 그것을 쓴다', () => {
    expect(pickTemplateGuidebookId(options, 28, '대학생·무경력자 Ver.')).toBe(
      28,
    );
  });

  it('고른 것이 없으면 챌린지 버전명과 같은 가이드북을 쓴다', () => {
    expect(
      pickTemplateGuidebookId(options, null, '인턴·실무 경험자 Ver.'),
    ).toBe(28);
  });

  it('다른 챌린지에서 고른 id 가 남아 있으면 무시한다', () => {
    expect(pickTemplateGuidebookId(options, 999, '인턴·실무 경험자 Ver.')).toBe(
      28,
    );
  });

  it('버전이 없거나 이름이 다르면 첫 번째 가이드북을 쓴다', () => {
    expect(pickTemplateGuidebookId(options, null, null)).toBe(6);
    expect(pickTemplateGuidebookId(options, null, '대기업 Ver.')).toBe(6);
  });

  it('연결된 가이드북이 없으면 null 이다', () => {
    expect(pickTemplateGuidebookId([], null, null)).toBeNull();
  });
});

describe('getTemplateGuidebookOptions', () => {
  it('버전별 가이드북이 있는 타입은 둘을 준다', () => {
    expect(
      getTemplateGuidebookOptions('CAREER_START').map((o) => o.guidebookId),
    ).toEqual([6, 28]);
  });

  it('연결이 없는 타입은 빈 목록이다', () => {
    expect(getTemplateGuidebookOptions('ETC')).toEqual([]);
  });
});
