import { Checkbox, FormControlLabel } from '@mui/material';

import type { AdminLiveMentoringDetailPageUpdate } from '@/api/live-mentoring/liveMentoringDetailPageSchema';

type MentoringIntro = AdminLiveMentoringDetailPageUpdate['mentoringIntro'];

interface Props {
  value: MentoringIntro;
  onChange: (next: MentoringIntro) => void;
}

/** 모든 멘토에게 같은 문구로 나가는 고정 소개 영역의 노출. 문구는 고칠 수 없다 */
export default function MentoringIntroField({ value, onChange }: Props) {
  return (
    <div className="flex flex-col gap-2">
      <FormControlLabel
        control={
          <Checkbox
            checked={value.visible}
            onChange={(e) => onChange({ visible: e.target.checked })}
          />
        }
        label="상세페이지에 멘토링 소개 표시"
      />
      <p className="text-xsmall14 text-neutral-40">
        「취업 준비, 혼자 하기 막막하셨나요?」부터 「혼자 막힌 취업 준비, 1:1
        LIVE 멘토링으로 빠르게 정리해요」까지 함께 켜고 끕니다.
      </p>
    </div>
  );
}
