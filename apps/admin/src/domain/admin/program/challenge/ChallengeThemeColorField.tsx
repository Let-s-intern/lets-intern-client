import { Button, TextField } from '@mui/material';
import { useState } from 'react';

import type { ChallengeType } from '@/schema';

/** 기타 유형 상세의 기본 포인트 컬러. 웹의 challengeColors.F26646 과 같다 */
const DEFAULT_COLOR = '#F26646';
const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;

/** 기타와 기타에서 갈라져 나온 구분. 웹의 toDetailViewType 과 같은 목록이다 */
const THEME_COLOR_TYPES: ChallengeType[] = [
  'ETC',
  'INDUSTRY_ANALYSIS',
  'LETS_RUN',
  'RETROSPECTIVE',
];

/** 상세 페이지 포인트 컬러를 지정할 수 있는 구분인지 */
export const hasChallengeThemeColor = (type?: ChallengeType | null) =>
  !!type && THEME_COLOR_TYPES.includes(type);

interface Props {
  value?: string;
  /** 비우면 undefined 로 넘겨 기본 색으로 되돌린다 */
  onChange: (value: string | undefined) => void;
}

/** 기타(ETC) 계열 챌린지 상세 페이지의 포인트 컬러. desc.themeColor 에 저장된다 */
const ChallengeThemeColorField = ({ value, onChange }: Props) => {
  const [text, setText] = useState(value ?? '');
  const isInvalid = text !== '' && !HEX_COLOR.test(text);

  const handleText = (next: string) => {
    setText(next);
    if (next === '') onChange(undefined);
    else if (HEX_COLOR.test(next)) onChange(next.toUpperCase());
  };

  return (
    <div className="flex items-center gap-3">
      <input
        type="color"
        aria-label="포인트 컬러 선택"
        className="h-10 w-14 cursor-pointer"
        value={HEX_COLOR.test(text) ? text : DEFAULT_COLOR}
        onChange={(e) => handleText(e.target.value.toUpperCase())}
      />
      <TextField
        size="small"
        label="상세 페이지 포인트 컬러"
        placeholder={DEFAULT_COLOR}
        value={text}
        error={isInvalid}
        helperText={
          isInvalid
            ? '#RRGGBB 형식으로 입력해 주세요'
            : `비워 두면 기본 색(${DEFAULT_COLOR})을 씁니다`
        }
        onChange={(e) => handleText(e.target.value.trim())}
      />
      <Button
        variant="outlined"
        disabled={text === ''}
        onClick={() => handleText('')}
      >
        기본 색으로
      </Button>
    </div>
  );
};

export default ChallengeThemeColorField;
