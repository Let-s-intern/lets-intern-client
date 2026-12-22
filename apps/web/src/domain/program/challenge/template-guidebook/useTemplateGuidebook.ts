'use client';

import { fetchPublicGuidebookData } from '@/api/program';
import { mapPublicGuidebook } from '@/domain/program/guidebook/utils/publicGuidebookMapping';
import { ChallengeType } from '@/schema';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useChallengeApplySheetStore } from '../store/useChallengeApplySheetStore';
import {
  getTemplateGuidebookOptions,
  pickTemplateGuidebookId,
} from './templateGuidebook';

/**
 * 챌린지 타입에 연결된 가이드북 중 지금 보일 것. 연결이 없으면 guidebook 이 null 이다.
 * 가이드북 버전이 둘 이상이면 options 로 고를 수 있고, 고르기 전에는 지금 챌린지 버전과 이름이 같은 것을 보인다
 */
export const useTemplateGuidebook = (challenge: {
  challengeType: ChallengeType;
  versionList?: { challengeVersionId: number; title: string }[] | null;
}) => {
  const versionParam = useSearchParams().get('version');
  const versionTitle =
    challenge.versionList?.find(
      (version) => String(version.challengeVersionId) === versionParam,
    )?.title ?? null;

  const options = getTemplateGuidebookOptions(challenge.challengeType);
  const selectedId = useChallengeApplySheetStore(
    (state) => state.templateGuidebookId,
  );
  const selectGuidebook = useChallengeApplySheetStore(
    (state) => state.setTemplateGuidebookId,
  );
  const guidebookId = pickTemplateGuidebookId(
    options,
    selectedId,
    versionTitle,
  );

  const { data: guidebook } = useQuery({
    queryKey: ['templateGuidebook', guidebookId],
    queryFn: async () =>
      mapPublicGuidebook(await fetchPublicGuidebookData(String(guidebookId))),
    enabled: guidebookId !== null,
    refetchOnWindowFocus: false,
  });
  return {
    guidebookId,
    guidebook: guidebook ?? null,
    options,
    selectGuidebook,
  };
};
