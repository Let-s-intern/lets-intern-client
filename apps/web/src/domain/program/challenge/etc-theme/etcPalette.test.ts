import { getEtcPalette, isHexColor } from './etcPalette';

describe('getEtcPalette', () => {
  it('색을 지정하지 않았거나 형식이 틀리면 null 이다', () => {
    expect(getEtcPalette(undefined)).toBeNull();
    expect(getEtcPalette(null)).toBeNull();
    expect(getEtcPalette('')).toBeNull();
    expect(getEtcPalette('#FFF')).toBeNull();
    expect(getEtcPalette('green')).toBeNull();
    expect(getEtcPalette('F26646')).toBeNull();
  });

  it('기본 코랄색을 넣으면 기존 고정 색과 거의 같은 값이 나온다', () => {
    const palette = getEtcPalette('#f26646');
    expect(palette).toEqual({
      primary: '#F26646',
      light: '#FEF6F4',
      lightStrong: '#FEF0ED',
      border: '#FAC9BE',
      soft: '#F79C87',
      dark: '#240F0B',
      deep: '#CE573C',
    });
  });

  it('연두색을 넣으면 연두 계열로 계산한다', () => {
    const palette = getEtcPalette('#7ED321');
    expect(palette?.primary).toBe('#7ED321');
    expect(palette?.light).toBe('#F7FCF2');
    expect(palette?.dark).toBe('#132005');
  });
});

describe('isHexColor', () => {
  it('#RRGGBB 형식만 허용한다', () => {
    expect(isHexColor('#7ED321')).toBe(true);
    expect(isHexColor('#7ed321')).toBe(true);
    expect(isHexColor('#7ED32')).toBe(false);
    expect(isHexColor(123)).toBe(false);
  });
});
