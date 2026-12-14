'use client';

import { createContext, ReactNode, useContext, useMemo } from 'react';
import { EtcPalette, getEtcPalette } from './etcPalette';

const EtcPaletteContext = createContext<EtcPalette | null>(null);

/** 기타 유형 챌린지 상세에서만 감싼다. 색을 지정하지 않았으면 null 을 내려준다 */
export function EtcPaletteProvider({
  themeColor,
  children,
}: {
  themeColor: string | null | undefined;
  children: ReactNode;
}) {
  const palette = useMemo(() => getEtcPalette(themeColor), [themeColor]);
  return (
    <EtcPaletteContext.Provider value={palette}>
      {children}
    </EtcPaletteContext.Provider>
  );
}

/** 지정한 포인트 컬러로 계산한 팔레트. 지정하지 않았으면 null 이고 기존 고정 색을 쓴다 */
export const useEtcPalette = () => useContext(EtcPaletteContext);
