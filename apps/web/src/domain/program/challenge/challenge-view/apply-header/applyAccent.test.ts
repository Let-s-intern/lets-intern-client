import { getEtcPalette } from '../../etc-theme/etcPalette';
import { getApplyAccentStyle } from './applyAccent';

describe('getApplyAccentStyle', () => {
  it('기타 유형은 색을 지정하지 않으면 상세의 기본 코랄을 쓴다', () => {
    expect(getApplyAccentStyle('ETC')).toEqual({
      '--apply-accent': '#F26646',
      '--apply-tint': '#FFF6F3',
    });
  });

  it('포인트 컬러를 지정하면 그 색과 옅은 배경을 쓴다', () => {
    const palette = getEtcPalette('#1BC47D');
    expect(getApplyAccentStyle('ETC', palette)).toEqual({
      '--apply-accent': palette?.primary,
      '--apply-tint': palette?.light,
    });
  });

  it('팔레트가 없으면 유형별 색을 그대로 쓴다', () => {
    expect(getApplyAccentStyle('PORTFOLIO', null)).toEqual({
      '--apply-accent': '#F8AE00',
      '--apply-tint': '#FFF9EC',
    });
  });
});
