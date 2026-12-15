import { EtcPalette } from './etcPalette';

/**
 * public/icons/*-experience-summary.svg 는 코랄색이 파일에 박혀 있다.
 * 기타 유형에서 포인트 컬러를 지정했을 때만 같은 모양을 그 색으로 그린 data URL 을 쓴다.
 */
const toDataUrl = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/** 원본: result-arrow-icon-experience-summary.svg */
export const etcResultArrowIconSrc = (p: EtcPalette) =>
  toDataUrl(
    `<svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M27.7215 28.1505C28.9549 29.261 30.9262 28.4728 31.0538 26.818L32.5677 7.19273C32.6686 5.88414 31.5031 4.83466 30.2122 5.07184L10.8527 8.62878C9.22032 8.9287 8.64244 10.9716 9.87582 12.0821L12.1425 14.123C12.9633 14.8621 13.0296 16.1267 12.2905 16.9476L4.09979 26.0443C3.36069 26.8651 3.42697 28.1297 4.24782 28.8688L11.6179 35.5049C12.4387 36.244 13.7033 36.1777 14.4424 35.3568L22.6331 26.2601C23.3722 25.4393 24.6368 25.373 25.4577 26.1121L27.7215 28.1505Z" fill="url(#g)"/><defs><linearGradient id="g" x1="31.9119" y1="5.55262" x2="7.93144" y2="32.1856" gradientUnits="userSpaceOnUse"><stop stop-color="${p.primary}"/><stop offset="1" stop-color="${p.border}"/></linearGradient></defs></svg>`,
  );

/** 원본: different-icon-experience-summary.svg */
export const etcDifferentIconSrc = (p: EtcPalette) => {
  const circle = (cx: number, cy: number, id: string) =>
    `<circle cx="${cx}" cy="${cy}" r="6" fill="url(#${id})"/><linearGradient id="${id}" x1="${cx}" y1="${cy - 6}" x2="${cx}" y2="${cy + 6}" gradientUnits="userSpaceOnUse"><stop stop-color="${p.soft}"/><stop offset="1" stop-color="${p.lightStrong}"/></linearGradient>`;
  return toDataUrl(
    `<svg width="41" height="40" viewBox="0 0 41 40" fill="none" xmlns="http://www.w3.org/2000/svg">${circle(24.5, 17, 'a')}${circle(13.5, 9, 'b')}${circle(13.8359, 25, 'c')}<path fill-rule="evenodd" clip-rule="evenodd" d="M2.60391 24.9504C2.63447 25.0434 2.66587 25.1365 2.69812 25.2294C2.73036 25.3223 2.76333 25.4147 2.79701 25.5067L2.60391 24.9504ZM3.49673 27.1503C7.24484 34.8238 16.2201 38.6629 24.4908 35.7924C32.7616 32.9218 37.4286 24.3479 35.6169 16.0023L3.49673 27.1503Z" fill="${p.primary}"/></svg>`,
  );
};

/** 원본: folder-icon-experience-summary.svg */
export const etcFolderIconSrc = (p: EtcPalette) =>
  toDataUrl(
    `<svg width="31" height="30" viewBox="0 0 31 30" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4.41406" y="6.26562" width="20" height="12" rx="1" transform="rotate(-12.4305 4.41406 6.26562)" fill="${p.light}"/><path d="M10.3805 10.7806L11.3468 11.502C11.8125 11.8496 12.4063 11.9775 12.9738 11.8524L24.7108 9.26534C25.7895 9.02757 26.8567 9.70927 27.0944 10.7879L29.2687 20.6523C29.5065 21.7309 28.8248 22.7981 27.7461 23.0359L8.57672 27.2612C7.49805 27.499 6.43086 26.8173 6.1931 25.7386L3.52426 13.6309C3.2865 12.5522 3.96819 11.485 5.04687 11.2472L8.75359 10.4302C9.32106 10.3051 9.91487 10.433 10.3805 10.7806Z" fill="${p.primary}"/></svg>`,
  );
