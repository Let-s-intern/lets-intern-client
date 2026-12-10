import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PassFormInput } from '@/domain/all-in-one-pass/types';
import { createEmptyLandingConfig } from '@/domain/all-in-one-pass/util/landingDescriptionMapper';
import { AdminSnackbarProvider } from '@/hooks/useAdminSnackbar';

import ImportExportBar from './ImportExportBar';

const input: PassFormInput = {
  title: '',
  shortDescription: '',
  purchaseStartDate: null,
  purchaseEndDate: null,
  passDays: null,
  thumbnailUrl: null,
  plans: [],
  calendarEvents: [],
  externalLinks: [],
  extensionOptions: [],
  landing: createEmptyLandingConfig(),
  faqList: [],
  mentoringCouponAutoIssue: true,
};

describe('올인원패스 Import', () => {
  it('자유 템플릿 필드가 없는 예전 Export 도 기본값으로 채운다', async () => {
    const user = userEvent.setup();
    const onImport = vi.fn();
    const {
      isFreeTemplate: _a,
      freeContent: _b,
      ...oldLanding
    } = {
      ...createEmptyLandingConfig(),
      hero: { title: '예전 패스', description: '', recruitFootnote: '' },
    };
    render(
      <AdminSnackbarProvider>
        <ImportExportBar mode="import" input={input} onImport={onImport} />
      </AdminSnackbarProvider>,
    );

    await user.click(screen.getByPlaceholderText('Export한 데이터 붙여넣기'));
    await user.paste(JSON.stringify({ ...input, landing: oldLanding }));
    await user.click(screen.getByRole('button', { name: 'Import' }));

    const imported = onImport.mock.calls[0][0] as PassFormInput;
    expect(imported.landing.isFreeTemplate).toBe(false);
    expect(imported.landing.freeContent).toBe('');
    expect(imported.landing.hero.title).toBe('예전 패스');
  });
});
