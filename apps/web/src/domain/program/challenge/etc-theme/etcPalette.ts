/**
 * 기타(ETC) 유형 챌린지 상세의 포인트 컬러.
 * 어드민에서 desc.themeColor 를 지정하면 그 색 하나로 나머지 색을 계산한다.
 * 지정하지 않았으면 null 을 돌려주고, 각 컴포넌트는 기존 고정 색을 그대로 쓴다.
 */
export interface EtcPalette {
  /** 포인트 컬러 (기본 #F26646) */
  primary: string;
  /** 아주 옅은 배경 (기본 #FFF6F4) */
  light: string;
  /** 조금 더 진한 옅은 배경 (기본 #FFF0ED) */
  lightStrong: string;
  /** 테두리 (기본 #FFC8BC) */
  border: string;
  /** 그라데이션 끝·보조 강조 (기본 #FF8E36, #FF9C34 계열) */
  soft: string;
  /** 진행 방식 섹션처럼 어두운 배경 (기본 #261F1E) */
  dark: string;
  /** 옅은 배경 위 강조 글자 (기본 #EB7900 계열) */
  deep: string;
}

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

export const isHexColor = (value: unknown): value is string =>
  typeof value === 'string' && HEX_COLOR.test(value);

/** hex 를 target(흰색 255, 검은색 0) 쪽으로 ratio 만큼 섞는다 */
const mix = (hex: string, target: 0 | 255, ratio: number) =>
  `#${[1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16))
    .map((c) =>
      Math.round(c + (target - c) * ratio)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
    .toUpperCase()}`;

export const getEtcPalette = (
  themeColor: string | null | undefined,
): EtcPalette | null => {
  if (!isHexColor(themeColor)) return null;
  const primary = themeColor.toUpperCase();
  return {
    primary,
    light: mix(primary, 255, 0.94),
    lightStrong: mix(primary, 255, 0.9),
    border: mix(primary, 255, 0.65),
    soft: mix(primary, 255, 0.35),
    dark: mix(primary, 0, 0.85),
    deep: mix(primary, 0, 0.15),
  };
};
