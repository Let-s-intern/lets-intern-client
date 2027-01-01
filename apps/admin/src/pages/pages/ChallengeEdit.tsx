/* eslint-disable no-console */
import { fileType, getUploadErrorMessage, uploadFile } from '@/api/file';
import {
  useAdminChallengeMentorListQuery,
  useDeleteChallengeMentor,
  usePostAdminChallengeMentor,
} from '@/api/mentor/mentor';
import { ChallengeMentorList } from '@/api/mentor/mentorSchema';
import {
  useGetChallengeQuery,
  getChallengeNotionUrlQueryKey,
  useChallengeNotionUrlQuery,
  useGetChallengeQueryKey,
  usePatchChallengeMutation,
} from '@/api/program';
import ChallengePreviewButton from '@/domain/admin/ChallengePreviewButton';
import EditorApp from '@/common/lexical/EditorApp';
import ChallengeBasic from '@/domain/admin/program/challenge/ChallengeBasic';
import {
  getNotionUrlError,
  toNotionUrlPayload,
} from '@/domain/admin/program/challenge/notionUrl';
import ChallengeThemeColorField, {
  hasChallengeThemeColor,
} from '@/domain/admin/program/challenge/ChallengeThemeColorField';
import ChallengeCurriculumEditor from '@/domain/admin/program/challenge/ChallengeCurriculum';
import ChallengePointEditor from '@/domain/admin/program/challenge/ChallengePoint';
import ChallengeOptionSection from '@/domain/admin/program/challenge/ChallengeOptionSection';
import ChallengeDescriptionTabs from '@/domain/admin/program/challenge/ChallengeDescriptionTabs';
import ChallengeGalleryImagesEditor from '@/domain/admin/program/challenge/ChallengeGalleryImagesEditor';
import ChallengeEditorActionBar from '@/domain/admin/program/challenge/ChallengeEditorActionBar';
import { useLeaveGuard } from '@/domain/admin/program/challenge/hooks/useLeaveGuard';
import ChallengeVersionSection, {
  ChallengeVersionDraft,
} from '@/domain/admin/program/challenge/ChallengeVersionSection';
import {
  getVersionInfoError,
  toVersionInfoPayload,
} from '@/domain/admin/program/challenge/utils/toVersionInfoPayload';
import { toVersionDrafts } from '@/domain/admin/program/challenge/utils/toVersionDrafts';
import ChallengePrice from '@/domain/admin/program/challenge/ChallengePrice';
import ProgramBestReview from '@/domain/admin/program/ProgramBestReview';
import ChallengeBlogReviewSection from '@/domain/admin/program/ChallengeBlogReviewSection';
import ImageUpload from '@/domain/admin/program/ui/form/ImageUpload';
import Header from '@/domain/admin/ui/header/Header';
import Heading from '@/domain/admin/ui/heading/Heading';
import Heading2 from '@/domain/admin/ui/heading/Heading2';
import ProgramCategoryField from '@/domain/admin/program/category/ProgramCategoryField';
import Heading3 from '@/domain/admin/ui/heading/Heading3';
import FaqSection from '@/domain/faq/FaqSection';
import CurationCardPreview from '@/domain/program-recommend/ui/CurationCardPreview';
import ProgramRecommendEditor from '@/domain/program-recommend/ProgramRecommendEditor';
import useAdminChallenge from '@/hooks/useAdminChallenge';
import useAdminChallengeOption from '@/hooks/useAdminChallengeOption';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import { ApiError } from '@letscareer/api';
import { isDeprecatedProgram } from '@/lib/isDeprecatedProgram';
import {
  ChallengePricePlanEnum,
  ChallengePriceReq,
  ProgramTypeEnum,
  UpdateChallengeReq,
} from '@/schema';
import { ChallengeContent } from '@/types/interface';
import {
  Button,
  Checkbox,
  FormControlLabel,
  Switch,
  Typography,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import {
  fetchAutoFillBlogReviews,
  fetchAutoFillChallengeReviews,
} from '@/api/review/review';
import { useParams, useNavigate } from 'react-router-dom';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ChallengeLecture from '../program/challenge/ChallengeLecture';
import ChallengeMentorRegistrationSection from './program/ChallengeMentorRegistrationSection';
import ProgramSchedule from './program/ProgramSchedule';

const { BASIC, STANDARD, PREMIUM, LIGHT } = ChallengePricePlanEnum.enum;

/** 선택 해제된 멘토와 챌린지 연결 삭제 */
const useDeleteDifferMentors = () => {
  const deleteMentorMutation = useDeleteChallengeMentor();

  const getDifferMentorIds = (
    prevMentors: ChallengeMentorList['mentorList'],
    updatedMentorUserIds: number[],
  ) => {
    const result: number[] = [];
    prevMentors.forEach((item) => {
      if (!updatedMentorUserIds.includes(item.userId)) {
        result.push(item.challengeMentorId);
      }
    });
    return result;
  };

  const deleteDifferMentors = useCallback(
    (
      prevMentors: ChallengeMentorList['mentorList'],
      updatedMentorUserIds: number[],
    ) => {
      const differMentors = getDifferMentorIds(
        prevMentors,
        updatedMentorUserIds,
      );
      return differMentors.map((id) => deleteMentorMutation.mutateAsync(id));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return deleteDifferMentors;
};

const defaultEmptyContent: Omit<ChallengeContent, 'initialized'> = {
  curriculum: [],
  challengePoint: {
    weekText: '2주',
    list: [],
  },
  blogReview: { list: [] },
  challengeReview: [],
  faqCategory: [],
};

const ChallengeEdit: React.FC = () => {
  const navigate = useNavigate();
  const client = useQueryClient();
  const { snackbar } = useAdminSnackbar();

  /** 챌린지 관련 상태 */
  const { challengeId: challengeIdString } = useParams<{
    challengeId: string;
  }>();
  const { mutateAsync: patchChallenge } = usePatchChallengeMutation();
  const { data: challenge } = useGetChallengeQuery({
    challengeId: Number(challengeIdString),
    enabled: Boolean(challengeIdString),
    refetchOnWindowFocus: false,
  });
  const { data: savedEntry } = useChallengeNotionUrlQuery(challengeIdString);
  const savedNotionUrl = savedEntry?.notionUrl;
  const { data: challengeMentorData } =
    useAdminChallengeMentorListQuery(challengeIdString);
  const postMentorMutation = usePostAdminChallengeMentor();

  // 멘토 리스트
  const mentorRef = useRef<number[]>([]);

  const deleteDifferMentors = useDeleteDifferMentors();

  const [input, setInput] = useState<Omit<UpdateChallengeReq, 'desc'>>({});
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<ChallengeContent>({
    ...defaultEmptyContent,
    initialized: false,
  });
  const [isFreeTemplate, setIsFreeTemplate] = useState(false);
  // null 이면 버전을 편집하지 않은 상태. 상세의 versionList 를 보여주고 요청에는 싣지 않는다
  const [versionDrafts, setVersionDrafts] = useState<
    ChallengeVersionDraft[] | null
  >(null);

  const defaultBasicPriceInfo = useMemo(() => {
    const basic: ChallengePriceReq = {
      priceInfo: {
        price: challenge?.priceInfo[0].price ?? 0,
        discount: challenge?.priceInfo[0].discount ?? 0,
        accountNumber: challenge?.priceInfo[0].accountNumber,
        accountType: challenge?.priceInfo[0].accountType,
      },
      title: challenge?.priceInfo[0].title ?? '',
      description: challenge?.priceInfo[0].description ?? '',
      charge: challenge?.priceInfo[0].price ?? 0,
      refund: challenge?.priceInfo[0].refund ?? 0,
      challengePriceType:
        challenge?.priceInfo[0].challengePriceType ?? 'CHARGE',
      challengePricePlanType: BASIC,
      challengeParticipationType:
        challenge?.priceInfo[0].challengeParticipationType ?? 'LIVE',
      challengeOptionIdList: [],
    };

    return basic;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [challenge?.priceInfo[0]]);

  const receivedContent = useMemo<ChallengeContent | null>(() => {
    if (!challenge?.desc) {
      return null;
    }

    try {
      return JSON.parse(challenge.desc);
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [challenge?.desc]);

  const { challengePrice } = useAdminChallenge(input);

  /** 챌린지 옵션  */
  const {
    pricePlan,
    data: challengeOptions,
    basicOptIds,
    standardOptIds,
    premiumOptIds,
    basicInfo,
    standardInfo,
    premiumInfo,
    isLightEnabled,
    lightInfo,
    handleChangeInfo,
    handleChangePricePlan,
    handleChangeLightInfo,
    setBasicOptIds,
    setStandardOptIds,
    setPremiumOptIds,
    setIsLightEnabled,
  } = useAdminChallengeOption(challenge);

  /** 챌린지 관련 함수 */
  const onChangeImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    let url: string;
    try {
      url = await uploadFile({
        file: e.target.files[0],
        type: fileType.enum.CHALLENGE,
      });
    } catch (error) {
      snackbar(getUploadErrorMessage(error));
      return;
    }
    // 웹은 썸네일 한 장만 쓴다. 두 값에 같은 이미지를 저장한다
    setInput((prev) => ({ ...prev, thumbnail: url, desktopThumbnail: url }));
  };

  const handleChangeIsFreeTemplate = useCallback((checked: boolean) => {
    setIsFreeTemplate(checked);
    setContent((prev) => ({
      ...prev,
      isFreeTemplate: checked,
    }));
  }, []);

  const { trackInteraction, markSaved } = useLeaveGuard(() =>
    JSON.stringify({
      input,
      content,
      versionDrafts,
      isFreeTemplate,
      basicInfo,
      standardInfo,
      premiumInfo,
      basicOptIds,
      standardOptIds,
      premiumOptIds,
      isLightEnabled,
      lightInfo,
    }),
  );

  const onClickSave = useCallback(async () => {
    if (!challengeIdString) {
      throw new Error('challengeId is required');
    }

    if (versionDrafts) {
      const versionInfoError = getVersionInfoError(versionDrafts);
      if (versionInfoError) {
        snackbar(versionInfoError);
        return;
      }
    }

    const notionUrlError = getNotionUrlError(input.notionUrl);
    if (notionUrlError) {
      snackbar(notionUrlError);
      return;
    }

    setLoading(true);

    let basicPriceInfo = defaultBasicPriceInfo;

    if (input.priceInfo) {
      basicPriceInfo = {
        ...basicPriceInfo,
        ...input.priceInfo[0],
        priceInfo: {
          ...basicPriceInfo.priceInfo,
          ...input.priceInfo[0].priceInfo,
        },
      };
    }

    const newPriceInfo = [
      {
        ...basicPriceInfo,
        ...basicInfo,
        challengeOptionIdList: basicOptIds,
      },
    ];

    if (pricePlan.current !== BASIC) {
      newPriceInfo.push({
        ...basicPriceInfo,
        ...standardInfo,
        challengePricePlanType: STANDARD,
        challengeOptionIdList: standardOptIds,
      });
    }

    if (pricePlan.current === PREMIUM) {
      newPriceInfo.push({
        ...basicPriceInfo,
        ...premiumInfo,
        challengePricePlanType: PREMIUM,
        challengeOptionIdList: [
          ...new Set(standardOptIds.concat(premiumOptIds)),
        ],
      });
    }

    if (isLightEnabled) {
      newPriceInfo.push({
        priceInfo: {
          price: lightInfo.price,
          discount: lightInfo.discount,
          accountNumber: basicPriceInfo.priceInfo?.accountNumber ?? null,
          accountType: basicPriceInfo.priceInfo?.accountType ?? null,
          deadline: basicPriceInfo.priceInfo?.deadline ?? null,
        },
        title: lightInfo.title,
        description: lightInfo.description,
        charge: lightInfo.price,
        refund: 0,
        challengePriceType: 'CHARGE',
        challengeParticipationType: 'LIVE',
        challengePricePlanType: LIGHT,
        challengeOptionIdList: [],
      });
    }

    const challengeReview = content.challengeReview?.length
      ? content.challengeReview
      : await fetchAutoFillChallengeReviews(input.challengeType).catch(
          () => [],
        );
    const hasAnyBlogReview =
      (content.externalBlogReviews?.length ?? 0) > 0 ||
      (content.blogReview?.list?.length ?? 0) > 0;
    const externalBlogReviews = hasAnyBlogReview
      ? (content.externalBlogReviews ?? [])
      : await fetchAutoFillBlogReviews(
          input.title ?? challenge?.title ?? '',
        ).catch(() => []);
    const contentToSave = { ...content, challengeReview, externalBlogReviews };
    setContent(contentToSave);

    const req: Parameters<typeof patchChallenge>[0] = {
      ...input,
      challengeId: Number(challengeIdString),
      notionUrl: toNotionUrlPayload(input.notionUrl),
      desc: JSON.stringify(contentToSave),
      priceInfo: newPriceInfo,
      versionInfo: versionDrafts
        ? toVersionInfoPayload(versionDrafts)
        : undefined,
    };

    console.log('req', req);
    try {
      const [res] = await Promise.all([
        patchChallenge(req),
        postMentorMutation.mutateAsync({
          mentorIdList: mentorRef.current,
          challengeId: parseInt(challengeIdString),
        }),
        ...deleteDifferMentors(
          challengeMentorData?.mentorList ?? [],
          mentorRef.current,
        ),
      ]);
      console.log('res', res);
    } catch (error) {
      setLoading(false);
      // 사용 중인 버전 삭제(409) 같은 거절 사유는 서버 문구에만 있다
      snackbar(
        error instanceof ApiError ? error.message : '저장에 실패했습니다.',
      );
      return;
    }
    await client.invalidateQueries({
      queryKey: [useGetChallengeQueryKey, Number(challengeIdString)],
    });
    await client.invalidateQueries({
      queryKey: getChallengeNotionUrlQueryKey(challengeIdString),
    });
    // 새로 추가한 버전의 id 는 다시 받은 상세에만 있다. 편집본을 버리고 상세를 보여준다
    setVersionDrafts(null);
    markSaved();

    setLoading(false);
    snackbar('저장되었습니다.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    challengeIdString,
    challenge?.title,
    client,
    content,
    input,
    basicInfo,
    basicOptIds,
    isLightEnabled,
    lightInfo,
    premiumInfo,
    standardInfo,
    standardOptIds,
    premiumOptIds,
    pricePlan,
    defaultBasicPriceInfo,
    challengeMentorData,
    versionDrafts,
  ]);

  useEffect(() => {
    // receivedContent가 없거나 파싱 실패해도 challenge만 있으면 빈 콘텐츠로 초기화
    if (!challenge) return;

    setContent((prev) =>
      prev.initialized
        ? prev
        : { ...(receivedContent ?? defaultEmptyContent), initialized: true },
    );
    setIsFreeTemplate(Boolean(receivedContent?.isFreeTemplate));
  }, [challenge, receivedContent]);

  useEffect(() => {
    // 구 버전 프로그램인지 판단
    if (challenge && isDeprecatedProgram(challenge)) {
      navigate(`/programs/${challengeIdString}/edit?programType=CHALLENGE`, {
        replace: true,
      });
    }
  }, [challenge, challengeIdString, navigate]);

  useEffect(() => {
    // 챌린지 금액 초기 값 설정
    setInput((prev) => ({
      ...prev,
      priceInfo: [defaultBasicPriceInfo],
    }));
  }, [defaultBasicPriceInfo]);

  useEffect(() => {
    // 멘토 초기값 설정
    mentorRef.current =
      challengeMentorData?.mentorList.map((item) => item.userId) ?? [];
  }, [challengeMentorData]);

  useEffect(() => {
    // challengeType 초기값 설정
    if (challenge?.challengeType && !input.challengeType) {
      setInput((prev) => ({
        ...prev,
        challengeType: challenge.challengeType,
      }));
    }
  }, [challenge?.challengeType]);

  if (!challenge || !content.initialized) {
    return <div>loading...</div>;
  }

  return (
    <div
      className="mx-3 mb-40 mt-3"
      onPointerDownCapture={trackInteraction}
      onKeyDownCapture={trackInteraction}
    >
      <Header>
        <div className="flex items-center gap-4">
          <Heading>챌린지 수정</Heading>
          <FormControlLabel
            control={
              <Switch
                color="primary"
                checked={isFreeTemplate}
                onChange={(event) =>
                  handleChangeIsFreeTemplate(event.target.checked)
                }
              />
            }
            label="자유 템플릿"
          />
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outlined"
            onClick={async () => {
              await window.navigator.clipboard.writeText(
                JSON.stringify(challenge),
              );
              alert('복사되었습니다.');
            }}
          >
            Export (복사)
          </Button>
        </div>
      </Header>

      <span id="challenge-section-basic" className="block scroll-mt-4" />
      <Heading2>기본 정보</Heading2>
      <section className="mb-6 mt-3">
        <div className="mb-6 grid w-full grid-cols-3 gap-3">
          <ChallengeBasic
            className="row-start-1 row-end-3"
            defaultValue={challenge}
            setInput={setInput}
            hasVersions={(versionDrafts ?? challenge.versionList).length > 0}
            notionUrl={
              input.notionUrl === undefined ? savedNotionUrl : input.notionUrl
            }
            savedNotionUrl={savedNotionUrl}
            learningProductCode={
              input.learningProductCode ??
              (savedEntry && (savedEntry.learningProductCode ?? null))
            }
          />
          <ImageUpload
            label="썸네일 이미지 업로드"
            id="thumbnail"
            name="thumbnail"
            image={input.thumbnail ?? challenge.thumbnail}
            onChange={onChangeImage}
          />
        </div>

        {hasChallengeThemeColor(
          input.challengeType ?? challenge.challengeType,
        ) && (
          <div className="mb-6">
            <ChallengeThemeColorField
              value={content.themeColor}
              onChange={(themeColor) =>
                setContent((prev) => ({ ...prev, themeColor }))
              }
            />
          </div>
        )}

        <div className="mb-6">
          <ProgramCategoryField
            targetType="CHALLENGE"
            targetId={Number(challengeIdString)}
            autoTagInput={{
              title: input.title ?? challenge?.title ?? '',
              challengeType: input.challengeType ?? challenge?.challengeType,
              description: input.shortDesc ?? challenge?.shortDesc,
            }}
          />
        </div>

        <span id="challenge-section-price" className="block scroll-mt-4" />
        <Heading2>가격 정보 & 일정</Heading2>
        <div className="mt-5 grid w-full grid-cols-2 gap-3">
          {/* 가격 정보 */}
          <ChallengePrice
            challengePrice={challengePrice}
            defaultValue={challenge.priceInfo}
            setInput={setInput}
            options={challengeOptions?.challengeOptionList ?? []}
            basicOptIds={basicOptIds}
            standardOptIds={standardOptIds}
            premiumOptIds={premiumOptIds}
            basicInfo={basicInfo}
            standardInfo={standardInfo}
            premiumInfo={premiumInfo}
            pricePlan={pricePlan.current}
            onChangePricePlanInfo={handleChangeInfo}
            onChangeBasicOptIds={(ids) => setBasicOptIds(ids)}
            onChangePremiumOptIds={(ids) => setPremiumOptIds(ids)}
            onChangeStandardOptIds={(ids) => setStandardOptIds(ids)}
            onChangePricePlan={handleChangePricePlan}
            isLightEnabled={isLightEnabled}
            lightInfo={lightInfo}
            onLightEnabledChange={setIsLightEnabled}
            onChangeLightInfo={handleChangeLightInfo}
          />
          <div className="flex flex-col gap-4">
            {/* 일정 */}
            <ProgramSchedule
              defaultValue={challenge}
              setInput={setInput}
              onDeadlineChange={(value) => {
                if (!value) {
                  return;
                }

                // TODO: 코드 정리
                setInput((prev) => ({
                  ...prev,
                  priceInfo: prev.priceInfo
                    ? prev.priceInfo.map((priceInfo, index) => ({
                        ...challenge.priceInfo[index],
                        ...priceInfo,
                        priceInfo: {
                          discount:
                            challenge.priceInfo[index]?.discount ??
                            priceInfo.priceInfo.discount,
                          price:
                            challenge.priceInfo[index]?.price ??
                            priceInfo.priceInfo.price,
                          accountNumber:
                            challenge.priceInfo[index]?.accountNumber ??
                            priceInfo.priceInfo.accountNumber,
                          accountType:
                            challenge.priceInfo[index]?.accountType ??
                            priceInfo.priceInfo.accountType,
                          deadline: value.format('YYYY-MM-DDTHH:mm'),
                        },
                      }))
                    : [
                        {
                          challengeParticipationType:
                            challenge.priceInfo[0].challengeParticipationType ??
                            'LIVE',
                          challengePriceType:
                            challenge.priceInfo[0].challengePriceType ??
                            'CHARGE',
                          challengePricePlanType:
                            challenge.priceInfo[0].challengePricePlanType ??
                            'BASIC',
                          charge: challenge.priceInfo[0].price ?? 0,
                          priceInfo: {
                            discount: challenge.priceInfo[0].discount ?? 0,
                            price: challenge.priceInfo[0].price ?? 0,
                            deadline: value.format('YYYY-MM-DDTHH:mm'),
                            accountNumber:
                              challenge.priceInfo[0].accountNumber ?? '',
                            accountType:
                              challenge.priceInfo[0].accountType ?? 'HANA',
                          },
                          refund: challenge.priceInfo[0].refund ?? 0,
                          title: challenge.priceInfo[0].title ?? '',
                        },
                      ],
                }));
              }}
            />
            {/* 멘토 등록 */}
            <ChallengeMentorRegistrationSection
              onChange={(value) => (mentorRef.current = value)}
            />
          </div>
        </div>
      </section>

      <span id="challenge-section-option" className="block scroll-mt-4" />
      <section className="pb-8 pt-4">
        <ChallengeOptionSection
          options={challengeOptions?.challengeOptionList ?? []}
        />
      </section>

      <span id="challenge-section-version" className="block scroll-mt-4" />
      <section className="pb-8 pt-4">
        <ChallengeVersionSection
          versions={
            versionDrafts ??
            toVersionDrafts(challenge.versionList, challenge.desc)
          }
          onChange={setVersionDrafts}
          challengeTitle={input.title ?? challenge.title ?? ''}
          challengeShortDesc={input.shortDesc ?? challenge.shortDesc}
          challengeType={input.challengeType}
        />
      </section>

      <span id="challenge-section-description" className="block scroll-mt-4" />
      <ChallengeDescriptionTabs
        versions={
          versionDrafts ??
          toVersionDrafts(challenge.versionList, challenge.desc)
        }
        onChangeVersionDescription={(index, description) =>
          setVersionDrafts((prev) =>
            (
              prev ?? toVersionDrafts(challenge.versionList, challenge.desc)
            ).map((version, i) =>
              i === index ? { ...version, description } : version,
            ),
          )
        }
        challengeContent={content}
        challengeType={input.challengeType}
      >
        <ChallengeGalleryImagesEditor
          images={content.galleryImages}
          setContent={setContent}
        />
        {isFreeTemplate ? (
          <>
            <Heading2>프로그램 설명 (자유 템플릿 전용)</Heading2>
            <section className="mt-6">
              <EditorApp
                initialEditorStateJsonString={
                  content.freeContent
                    ? JSON.stringify(content.freeContent)
                    : undefined
                }
                onChangeSerializedEditorState={(json) =>
                  setContent((prev) => ({
                    ...prev,
                    isFreeTemplate: true,
                    freeContent: json,
                  }))
                }
              />
            </section>
          </>
        ) : (
          <>
            <Heading2>프로그램 소개</Heading2>
            <section className="mt-6">
              <Heading3>인트로</Heading3>
              <EditorApp
                initialEditorStateJsonString={JSON.stringify(content.intro)}
                onChangeSerializedEditorState={(json) =>
                  setContent((prev) => ({
                    ...prev,
                    intro: json,
                  }))
                }
              />

              <ChallengePointEditor
                challengePoint={content.challengePoint}
                setContent={setContent}
              />

              {input.challengeType && (
                <ChallengeLecture
                  challengeType={input.challengeType}
                  content={content}
                  setContent={setContent}
                />
              )}

              <Heading3>상세 설명 (특별 챌린지 및 합격자 후기)</Heading3>
              <EditorApp
                initialEditorStateJsonString={JSON.stringify(
                  content.mainDescription,
                )}
                onChangeSerializedEditorState={(json) =>
                  setContent((prev) => ({
                    ...prev,
                    mainDescription: json,
                  }))
                }
              />
            </section>

            {/* 프로그램 추천 */}
            <section className="mb-6">
              <ProgramRecommendEditor
                programRecommend={content.programRecommend ?? { list: [] }}
                setProgramRecommend={(programRecommend) =>
                  setContent((prev) => ({ ...prev, programRecommend }))
                }
                maxCount={
                  (content.curationCard?.visible ?? true) ? 2 : undefined
                }
              />
              {(content.programRecommend?.list?.length ?? 0) > 0 && (
                <div className="mt-2">
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={content.curationCard?.visible ?? true}
                        onChange={(e) => {
                          const nextVisible = e.target.checked;
                          setContent((prev) => {
                            const next = {
                              ...prev,
                              curationCard: { visible: nextVisible },
                            };
                            // OFF → ON 토글 시 추천이 3개 이상이면 즉시 2개로 잘라냄
                            // (로드 시점에는 발동하지 않음; onChange 액션에만 작동)
                            const list = prev.programRecommend?.list ?? [];
                            if (nextVisible && list.length > 2) {
                              next.programRecommend = {
                                ...prev.programRecommend,
                                list: list.slice(0, 2),
                              };
                            }
                            return next;
                          });
                        }}
                      />
                    }
                    label="큐레이션 카드 노출 (기본 켜짐)"
                  />
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    component="p"
                  >
                    추천 프로그램 슬라이더 마지막 슬롯에 &lsquo;맞춤 챌린지 탐색
                    큐레이션&rsquo; 카드를 노출합니다. 추천 프로그램을 3개 모두
                    채우려면 이 옵션을 꺼주세요.
                  </Typography>
                  {(content.curationCard?.visible ?? true) &&
                    (content.programRecommend?.list?.length ?? 0) > 2 && (
                      <Typography
                        variant="caption"
                        color="warning.main"
                        component="p"
                      >
                        ⚠ 현재 추천이{' '}
                        {content.programRecommend?.list?.length ?? 0}개입니다.
                        사용자 페이지에는 처음 2개만 노출됩니다.
                      </Typography>
                    )}
                  {(content.curationCard?.visible ?? true) && (
                    <div className="mt-3">
                      <CurationCardPreview />
                    </div>
                  )}
                </div>
              )}
            </section>

            <ChallengeCurriculumEditor
              curriculum={content.curriculum}
              setContent={setContent}
              curriculumImage={content.curriculumImage}
              weekText={content.challengePoint?.weekText}
              content={content}
            />

            <ProgramBestReview
              reviewFields={content.challengeReview ?? []}
              setReviewFields={(reviewFields) =>
                setContent((prev) => ({
                  ...prev,
                  challengeReview: reviewFields,
                }))
              }
            />
            <ChallengeBlogReviewSection
              externalBlogReviews={content.externalBlogReviews ?? []}
              onExternalChange={(externalBlogReviews) =>
                setContent((prev) => ({ ...prev, externalBlogReviews }))
              }
              blogReview={content.blogReview ?? { list: [] }}
              onBlogReviewChange={(blogReview) =>
                setContent((prev) => ({ ...prev, blogReview }))
              }
            />
          </>
        )}
      </ChallengeDescriptionTabs>

      <span id="challenge-section-faq" className="block scroll-mt-4" />
      {/* FAQ 는 챌린지 단위라 버전 탭 밖에 둔다 */}
      {!isFreeTemplate && (
        <div className="my-6">
          <FaqSection
            programType={ProgramTypeEnum.enum.CHALLENGE}
            faqInfo={
              input.faqInfo ??
              challenge.faqInfo.map((info) => ({ faqId: info.id }))
            }
            setFaqInfo={(faqInfo) =>
              setInput((prev) => ({ ...prev, faqInfo: faqInfo ?? [] }))
            }
          />
        </div>
      )}

      <ChallengeEditorActionBar
        onSave={onClickSave}
        saving={loading}
        extra={
          <ChallengePreviewButton
            input={input}
            content={content}
            existing={challenge}
          />
        }
      />
    </div>
  );
};

export default ChallengeEdit;
