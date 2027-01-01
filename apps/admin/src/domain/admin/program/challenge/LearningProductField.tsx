import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';

interface Props {
  /** undefined 면 저장된 값을 아직 받지 못한 상태라 고를 수 없다. null·빈 문자열은 사용 안 함 */
  value: string | null | undefined;
  /** 사용 안 함이면 빈 문자열. 서버는 빈 문자열을 받으면 값을 지운다 */
  onChange: (value: string) => void;
}

/** 이 챌린지를 산 사람에게 열어 줄 인적성 플랫폼 상품 */
const LearningProductField = ({ value, onChange }: Props) => (
  <FormControl size="small" disabled={value === undefined}>
    <InputLabel id="learningProductCode">인적성 플랫폼 상품</InputLabel>
    <Select
      labelId="learningProductCode"
      label="인적성 플랫폼 상품"
      value={value || 'NONE'}
      onChange={(e) =>
        onChange(e.target.value === 'NONE' ? '' : e.target.value)
      }
    >
      <MenuItem value="NONE">사용 안 함</MenuItem>
      <MenuItem value="gsat">GSAT</MenuItem>
    </Select>
  </FormControl>
);

export default LearningProductField;
