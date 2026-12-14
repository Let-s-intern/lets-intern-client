import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { PassLandingConfig } from '@/domain/all-in-one-pass/types';
import { createEmptyLandingConfig } from '@/domain/all-in-one-pass/util/landingDescriptionMapper';

vi.mock('@/common/lexical/EditorApp', () => ({
  default: ({
    initialEditorStateJsonString,
  }: {
    initialEditorStateJsonString?: string;
  }) => <div data-testid="editor">{initialEditorStateJsonString ?? ''}</div>,
}));
vi.mock('@/domain/all-in-one-pass/ui/VodExposureModal', () => ({
  default: () => null,
}));
vi.mock('./LandingBenefitEditor', () => ({ default: () => null }));
vi.mock('./LandingReviewEditor', () => ({ default: () => null }));

import LandingSection from './LandingSection';

const Harness = ({ initial }: { initial: PassLandingConfig }) => {
  const [value, setValue] = useState(initial);
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <LandingSection
        value={value}
        plans={[]}
        externalLinks={[]}
        onChange={setValue}
      />
    </LocalizationProvider>
  );
};

const renderSection = (partial: Partial<PassLandingConfig> = {}) =>
  render(<Harness initial={{ ...createEmptyLandingConfig(), ...partial }} />);

const freeTemplateSwitch = () =>
  screen.getByRole('checkbox', { name: '자유 템플릿' });
const heroTitleField = () => screen.queryByLabelText('헤드라인 (최대 30자)');
const finalCtaTitleField = () =>
  screen.queryByPlaceholderText('예) {패스명}, 지금 바로 시작하세요');
const deadlineHelp = () =>
  screen.queryByText(/랜딩 페이지 노출용 신청 마감일 설정 필드입니다/);

describe('올인원패스 랜딩 구성 자유 템플릿 스위치', () => {
  it('꺼져 있으면 기존 편집 블록이 보이고 본문 에디터는 없다', async () => {
    renderSection();

    expect(freeTemplateSwitch()).not.toBeChecked();
    expect(heroTitleField()).toBeInTheDocument();
    expect(finalCtaTitleField()).toBeInTheDocument();
    expect(screen.getByText('상세 콘텐츠')).toBeInTheDocument();
    expect(screen.queryByText('본문')).not.toBeInTheDocument();
    expect(deadlineHelp()).toBeInTheDocument();
  });

  it('켜면 히어로, 본문 에디터, 노출용 모집 종료일, 최하단 CTA 만 보인다', async () => {
    const user = userEvent.setup();
    renderSection();

    await user.click(freeTemplateSwitch());

    expect(freeTemplateSwitch()).toBeChecked();
    expect(screen.getByText('본문')).toBeInTheDocument();
    expect(await screen.findAllByTestId('editor')).toHaveLength(1);
    expect(deadlineHelp()).toBeInTheDocument();
    expect(heroTitleField()).toBeInTheDocument();
    expect(finalCtaTitleField()).toBeInTheDocument();
    expect(screen.queryByText('혜택 요약')).not.toBeInTheDocument();
    expect(screen.queryByText('노출 VOD')).not.toBeInTheDocument();
    expect(screen.queryByText('후기')).not.toBeInTheDocument();
    expect(screen.queryByText('상세 콘텐츠')).not.toBeInTheDocument();
  });

  it('껐다 켜도 양쪽 입력값이 지워지지 않는다', async () => {
    const user = userEvent.setup();
    renderSection({
      freeContent: '자유 본문',
      hero: { title: '기존 헤드라인', description: '', recruitFootnote: '' },
    });

    await user.click(freeTemplateSwitch());
    expect(await screen.findByTestId('editor')).toHaveTextContent('자유 본문');

    await user.click(freeTemplateSwitch());
    expect(heroTitleField()).toHaveValue('기존 헤드라인');

    await user.click(freeTemplateSwitch());
    expect(await screen.findByTestId('editor')).toHaveTextContent('자유 본문');
  });
});
