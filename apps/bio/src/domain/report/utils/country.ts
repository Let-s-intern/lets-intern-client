const names = new Intl.DisplayNames(['ko'], { type: 'region' });

/** 두 글자 국가 코드를 한국어 이름으로 바꾼다. 코드가 아니면 그대로 둔다. */
export function countryName(code: string): string {
  return /^[A-Z]{2}$/.test(code) ? (names.of(code) ?? code) : code;
}
