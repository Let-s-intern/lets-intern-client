import Input from '@/common/input/v1/Input';
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import { NotionUrlValue } from './notionUrl';

interface Props {
  /** undefined 면 저장된 값을 아직 받지 못한 상태라 고를 수 없다 */
  value: NotionUrlValue;
  /** 이미 저장된 링크. 대시보드로 바꿨다가 다시 노션을 고르면 되살린다 */
  savedUrl?: string | null;
  onChange: (value: string | null) => void;
}

/** 대시보드 입장 방식 — 대시보드를 쓸지, 노션으로 보낼지 */
const ChallengeDashboardEntryField = ({ value, savedUrl, onChange }: Props) => {
  const isNotion = typeof value === 'string';

  return (
    <>
      <FormControl size="small" disabled={value === undefined}>
        <InputLabel id="dashboardEntry">대시보드 입장 방식</InputLabel>
        <Select
          labelId="dashboardEntry"
          label="대시보드 입장 방식"
          value={isNotion ? 'NOTION' : 'DASHBOARD'}
          onChange={(e) =>
            onChange(e.target.value === 'NOTION' ? (savedUrl ?? '') : null)
          }
        >
          <MenuItem value="DASHBOARD">대시보드 사용</MenuItem>
          <MenuItem value="NOTION">노션으로 이동</MenuItem>
        </Select>
      </FormControl>
      {isNotion && (
        <Input
          label="노션 링크"
          name="notionUrl"
          size="small"
          placeholder="웹에 게시한 노션 링크를 입력하세요"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </>
  );
};

export default ChallengeDashboardEntryField;
