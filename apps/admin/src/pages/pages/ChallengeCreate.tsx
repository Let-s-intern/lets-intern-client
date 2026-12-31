/* eslint-disable no-console */
import { fileType, getUploadErrorMessage, uploadFile } from '@/api/file';
import { usePostChallengeMutation } from '@/api/program';
import ChallengePreviewButton from '@/domain/admin/ChallengePreviewButton';
import ChallengeBasic from '@/domain/admin/program/challenge/ChallengeBasic';
import {
  getNotionUrlError,
  toNotionUrlPayload,
} from '@/domain/admin/program/challenge/notionUrl';
import ChallengeThemeColorField, {
  hasChallengeThemeColor,
} from '@/domain/admin/program/challenge/ChallengeThemeColorField';
import ChallengeCurriculum from '@/domain/admin/program/challenge/ChallengeCurriculum';
import ChallengePoint from '@/domain/admin/program/challenge/ChallengePoint';
import ChallengeOptionSection from '@/domain/admin/program/challenge/ChallengeOptionSection';
import ChallengeDescriptionTabs from '@/domain/admin/program/challenge/ChallengeDescriptionTabs';
import ChallengeGalleryImagesEditor from '@/domain/admin/program/challenge/ChallengeGalleryImagesEditor';
import ChallengeEditorActionBar from '@/domain/admin/program/challenge/ChallengeEditorActionBar';
import { useLeaveGuard } from '@/domain/admin/program/challenge/hooks/useLeaveGuard';
import { getDefaultScheduleInput } from '@/domain/admin/program/challenge/utils/scheduleDefaultTime';
import DefaultThumbnailPreview from '@/domain/admin/program/default-thumbnail/DefaultThumbnailPreview';
import ChallengeVersionSection, {
  ChallengeVersionDraft,
} from '@/domain/admin/program/challenge/ChallengeVersionSection';
import {
  getVersionInfoError,
  toVersionInfoPayload,
} from '@/domain/admin/program/challenge/utils/toVersionInfoPayload';
import ChallengePrice from '@/domain/admin/program/challenge/ChallengePrice';
import ProgramBestReview from '@/domain/admin/program/ProgramBestReview';
import ChallengeBlogReviewSection from '@/domain/admin/program/ChallengeBlogReviewSection';
import ImageUpload from '@/domain/admin/program/ui/form/ImageUpload';
import Header from '@/domain/admin/ui/header/Header';
import Heading from '@/domain/admin/ui/heading/Heading';
import Heading2 from '@/domain/admin/ui/heading/Heading2';
import Heading3 from '@/domain/admin/ui/heading/Heading3';
import FaqSection from '@/domain/faq/FaqSection';
import CurationCardPreview from '@/domain/program-recommend/ui/CurationCardPreview';
import ProgramRecommendEditor from '@/domain/program-recommend/ProgramRecommendEditor';
import useAdminChallenge from '@/hooks/useAdminChallenge';
import useAdminChallengeOption from '@/hooks/useAdminChallengeOption';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import { ApiError } from '@letscareer/api';
import { challengeToCreateInput } from '@/hooks/useDuplicateProgram';
import dayjs from '@/lib/dayjs';
import {
  ChallengePricePlanEnum,
  CreateChallengeReq,
  getChallengeIdSchema,
  ProgramTypeEnum,
} from '@/schema';
import { ChallengeContent } from '@/types/interface';
import {
  Button,
  Checkbox,
  FormControlLabel,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import {
  fetchAutoFillBlogReviews,
  fetchAutoFillChallengeReviews,
} from '@/api/review/review';
import { lazy, Suspense, useCallback, useState } from 'react';
import ChallengeLecture from '../program/challenge/ChallengeLecture';
import ChallengeMentorRegistrationSection from './program/ChallengeMentorRegistrationSection';
import ProgramSchedule from './program/ProgramSchedule';

const EditorApp = lazy(() => import('@/common/lexical/EditorApp'));

const { BASIC, STANDARD, PREMIUM, LIGHT } = ChallengePricePlanEnum.enum;

const initialInput: Omit<CreateChallengeReq, 'desc'> = {
  beginning: dayjs().format('YYYY-MM-DDTHH:mm'),
  challengeType: 'CAREER_START',
  chatLink: '',
  chatPassword: '',
  criticalNotice: '',
  ...getDefaultScheduleInput(),
  faqInfo: [],
  participationCount: 0,
  programTypeInfo: [],
  adminProgramTypeInfo: [],
  priceInfo: [
    {
      priceInfo: {
        price: 10000, // 챌린지 이용료
        discount: 4000, // 챌린지 할인 금액
      },
      charge: 10000, // 챌린지 이용료
      refund: 0, // 챌린지 보증금
      challengePriceType: 'CHARGE',
      challengePricePlanType: BASIC,
      challengeParticipationType: 'LIVE',
      challengeOptionIdList: [],
      title: '',
    },
  ],
  shortDesc: '',
  thumbnail: '',
  desktopThumbnail: '',
  title: '',
};

/**
 * 챌린지 생성 페이지
 */
const ChallengeCreate: React.FC = () => {
  const { snackbar } = useAdminSnackbar();

  /** 챌린지  */
  const { mutateAsync: postChallenge } = usePostChallengeMutation();

  const [content, setContent] = useState<ChallengeContent>({
    curriculum: [],
    challengePoint: { list: [] },
    blogReview: { list: [] },
    challengeReview: [],
    initialized: true,
    faqCategory: [],
    programRecommend: { list: [] },
    curationCard: { visible: true },
  });
  const [isFreeTemplate, setIsFreeTemplate] = useState(false);
  // 생성에 성공하면 같은 화면에 머물되 다시 저장하지 못하게 한다
  const [created, setCreated] = useState(false);
  const [versions, setVersions] = useState<ChallengeVersionDraft[]>([]);

  const [input, setInput] = useState(initialInput);
  const [loading, setLoading] = useState(false);
  const [importJsonString, setImportJsonString] = useState('');
  const [importProcessing, setImportProcessing] = useState(false);

  const { challengePrice } = useAdminChallenge(input);

  /**  옵션  */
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
  } = useAdminChallengeOption();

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

  const { trackInteraction, markSaved } = useLeaveGuard(
    () =>
      JSON.stringify({
        input,
        content,
        versions,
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
    !created,
  );

  const onClickSave = useCallback(async () => {
    const versionInfoError = getVersionInfoError(versions);
    if (versionInfoError) {
      snackbar(versionInfoError);
      return;
    }

    const notionUrlError = getNotionUrlError(input.notionUrl);
    if (notionUrlError) {
      snackbar(notionUrlError);
      return;
    }

    setLoading(true);

    const basicPriceInfo = {
      ...input.priceInfo[0],
      ...basicInfo,
      priceInfo: {
        ...input.priceInfo[0].priceInfo,
      },
      challengeOptionIdList: basicOptIds,
    };

    const newPriceInfo = [basicPriceInfo];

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
          accountNumber: input.priceInfo[0].priceInfo?.accountNumber ?? null,
          accountType: input.priceInfo[0].priceInfo?.accountType ?? null,
          deadline: input.priceInfo[0].priceInfo?.deadline ?? null,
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
      : await fetchAutoFillBlogReviews(input.title ?? '').catch(() => []);
    const contentToSave = { ...content, challengeReview, externalBlogReviews };
    setContent(contentToSave);

    const req: CreateChallengeReq = {
      ...input,
      notionUrl: toNotionUrlPayload(input.notionUrl),
      desc: JSON.stringify(contentToSave),
      priceInfo: newPriceInfo,
      // 버전이 없으면 지금 요청과 같도록 필드를 보내지 않는다
      versionInfo:
        versions.length > 0 ? toVersionInfoPayload(versions) : undefined,
    };
    console.log('req', req);
    try {
      const res = await postChallenge(req);
      console.log('res', res);
    } catch (error) {
      setLoading(false);
      snackbar(
        error instanceof ApiError
          ? error.message
          : '챌린지 생성에 실패했습니다.',
      );
      return;
    }

    setLoading(false);
    // 목록으로 나가지 않고 머문다. 생성 API 가 새 id 를 주지 않아 이어서 저장할 수는 없으므로
    // 중복 생성을 막으려 저장을 잠근다
    markSaved();
    setCreated(true);
    snackbar(
      '챌린지가 생성되었습니다. 이어서 고치려면 프로그램 목록에서 수정 화면을 여세요.',
    );
  }, [
    input,
    content,
    versions,
    postChallenge,
    snackbar,
    markSaved,
    basicInfo,
    basicOptIds,
    isLightEnabled,
    lightInfo,
    premiumOptIds,
    pricePlan,
    premiumInfo,
    standardInfo,
    standardOptIds,
  ]);

  if (importProcessing) {
    return <div>Importing...</div>;
  }

  return (
    <div
      className="mx-3 mb-40 mt-3"
      onPointerDownCapture={trackInteraction}
      onKeyDownCapture={trackInteraction}
    >
      <Header>
        <div className="flex items-center gap-4">
          <Heading>챌린지 생성</Heading>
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
          <TextField
            size="small"
            label="Export시 복사한 데이터 붙여넣기"
            variant="outlined"
            value={importJsonString}
            onChange={(e) => setImportJsonString(e.target.value)}
          />
          <Button
            variant="outlined"
            onClick={() => {
              try {
                const challenge = getChallengeIdSchema.parse(
                  JSON.parse(importJsonString),
                );
                const parsedContent = JSON.parse(challenge?.desc ?? '{}');
                setImportProcessing(true);
                const importedInput = challengeToCreateInput(challenge);
                setInput(importedInput);
                setVersions(importedInput.versionInfo ?? []);
                setContent(parsedContent);
                setIsFreeTemplate(Boolean(parsedContent.isFreeTemplate));
                setTimeout(() => {
                  snackbar('Import 성공!');
                  setImportJsonString('');
                  setImportProcessing(false);
                }, 200);
              } catch (e) {
                console.error(e);
              }
            }}
          >
            Import
          </Button>
        </div>
      </Header>

      <span id="challenge-section-basic" className="block scroll-mt-4" />
      <Heading2>기본 정보</Heading2>
      <section className="mb-6 mt-3">
        <div className="mb-6 grid w-full grid-cols-3 gap-3">
          <ChallengeBasic
            defaultValue={{
              ...input,
              classificationInfo: input.programTypeInfo.map((info) => ({
                programClassification:
                  info.classificationInfo.programClassification,
              })),
              adminClassificationInfo: input.adminProgramTypeInfo.map(
                (info) => ({
                  programAdminClassification:
                    info.classificationInfo.programAdminClassification,
                }),
              ),
              priceInfo: input.priceInfo.map((info) => ({
                ...info,
                // 타입 맞추는 용도
                priceId: 0,
                deadline: null,
                challengeOptionList: [],
              })),
            }}
            setInput={setInput}
            hasVersions={versions.length > 0}
            notionUrl={input.notionUrl ?? null}
            learningProductCode={input.learningProductCode ?? null}
          />
          <ImageUpload
            label="썸네일 이미지 업로드"
            id="thumbnail"
            name="thumbnail"
            image={input.thumbnail}
            onChange={onChangeImage}
          />
          {!input.thumbnail && (
            <DefaultThumbnailPreview challengeType={input.challengeType} />
          )}
        </div>
        {hasChallengeThemeColor(input.challengeType) && (
          <div className="mb-6">
            <ChallengeThemeColorField
              value={content.themeColor}
              onChange={(themeColor) =>
                setContent((prev) => ({ ...prev, themeColor }))
              }
            />
          </div>
        )}
        <span id="challenge-section-price" className="block scroll-mt-4" />
        <div className="grid w-full grid-cols-2 gap-3">
          <ChallengePrice
            challengePrice={challengePrice}
            defaultValue={[
              {
                deadline: dayjs.tz(input.deadline, 'Asia/Seoul'),
                priceId: 0,
                challengeParticipationType:
                  input.priceInfo[0].challengeParticipationType,
                challengePricePlanType:
                  input.priceInfo[0].challengePricePlanType,
                challengePriceType: input.priceInfo[0].challengePriceType,
                price: input.priceInfo[0].priceInfo.price,
                discount: input.priceInfo[0].priceInfo.discount,
                title: '',
                description: '',
                challengeOptionList: [],
              },
            ]}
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
            {/* 챌린지 일정 */}
            <ProgramSchedule
              defaultValue={{
                beginning: dayjs.tz(input.beginning, 'Asia/Seoul'),
                deadline: dayjs.tz(input.deadline, 'Asia/Seoul'),
                endDate: dayjs.tz(input.endDate, 'Asia/Seoul'),
                startDate: dayjs.tz(input.startDate, 'Asia/Seoul'),
              }}
              setInput={setInput}
              onDeadlineChange={(value) => {
                if (!value) return;

                setInput((prev) => ({
                  ...prev,
                  priceInfo: prev.priceInfo.map((priceInfo) => ({
                    ...priceInfo,
                    priceInfo: {
                      ...priceInfo.priceInfo,
                      deadline: value.format('YYYY-MM-DDTHH:mm'),
                    },
                  })),
                }));
              }}
            />
            {/* 멘토 등록 */}
            <ChallengeMentorRegistrationSection />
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
          versions={versions}
          onChange={setVersions}
          challengeTitle={input.title ?? ''}
          challengeShortDesc={input.shortDesc}
          challengeType={input.challengeType}
        />
      </section>
      <span id="challenge-section-description" className="block scroll-mt-4" />
      <ChallengeDescriptionTabs
        versions={versions}
        onChangeVersionDescription={(index, description) =>
          setVersions((prev) =>
            prev.map((version, i) =>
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
              <Suspense fallback={null}>
                <EditorApp
                  onChangeSerializedEditorState={(json) =>
                    setContent((prev) => ({
                      ...prev,
                      isFreeTemplate: true,
                      freeContent: json,
                    }))
                  }
                />
              </Suspense>
            </section>
          </>
        ) : (
          <>
            <Heading2>프로그램 소개</Heading2>

            <section className="mt-6">
              <Heading3>인트로</Heading3>
              <Suspense fallback={null}>
                <EditorApp
                  onChangeSerializedEditorState={(json) =>
                    setContent((prev) => ({
                      ...prev,
                      intro: json,
                    }))
                  }
                />
              </Suspense>

              <ChallengePoint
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

              <Heading3>상세 설명</Heading3>
              <Suspense fallback={null}>
                <EditorApp
                  onChangeSerializedEditorState={(json) =>
                    setContent((prev) => ({
                      ...prev,
                      mainDescription: json,
                    }))
                  }
                />
              </Suspense>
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

            <ChallengeCurriculum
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
              isCreate
              externalBlogReviews={content.externalBlogReviews ?? []}
              onExternalChange={(externalBlogReviews) =>
                setContent((prev) => ({ ...prev, externalBlogReviews }))
              }
              blogReview={content.blogReview || { list: [] }}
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
        <section className="my-6">
          <FaqSection
            programType={ProgramTypeEnum.enum.CHALLENGE}
            faqInfo={input.faqInfo}
            setFaqInfo={(faqInfo) =>
              setInput((prev) => ({ ...prev, faqInfo: faqInfo ?? [] }))
            }
            isCreate
          />
        </section>
      )}

      <ChallengeEditorActionBar
        onSave={onClickSave}
        saving={loading}
        saveDisabled={created}
        saveLabel={created ? '생성 완료' : '저장'}
        extra={
          <ChallengePreviewButton
            input={input}
            content={content}
            existing={null}
          />
        }
      />
    </div>
  );
};

export default ChallengeCreate;
