import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet } from 'react-router-dom';
import { AdminShell } from './layout/AdminShell';
import NotFound from './pages/NotFound';

// 무거운 페이지는 lazy로 분리하여 초기 번들 최소화
const AdminHome = lazy(() => import('./pages/pages/AdminHome'));
const Stats = lazy(() => import('./pages/pages/Stats'));
const Programs = lazy(() => import('./pages/pages/program/Programs'));
const TestHomePage = lazy(() => import('./domain/admin/dev-test/TestHomePage'));
const ProgramCategoryPreviewPage = lazy(
  () => import('./domain/admin/dev-test/ProgramCategoryPreviewPage'),
);
const DefaultThumbnailPage = lazy(
  () => import('./domain/admin/program/default-thumbnail/DefaultThumbnailPage'),
);
const DisplayOrderPage = lazy(
  () => import('./domain/admin/program/display-order/DisplayOrderPage'),
);
const ProgramCategoryPage = lazy(
  () => import('./domain/admin/program/category/ProgramCategoryPage'),
);
const ChallengeCreate = lazy(() => import('./pages/pages/ChallengeCreate'));
const ChallengeEdit = lazy(() => import('./pages/pages/ChallengeEdit'));
const AllInOnePassList = lazy(
  () => import('./pages/pages/all-in-one-pass/AllInOnePassList'),
);
const AllInOnePassCreate = lazy(
  () => import('./pages/pages/all-in-one-pass/AllInOnePassCreate'),
);
const AllInOnePassEdit = lazy(
  () => import('./pages/pages/all-in-one-pass/AllInOnePassEdit'),
);
const AllInOnePassUsers = lazy(
  () => import('./pages/pages/all-in-one-pass/AllInOnePassUsers'),
);
const AllInOnePassMaterials = lazy(
  () => import('./pages/pages/all-in-one-pass/AllInOnePassMaterials'),
);
const AllInOnePassParticipants = lazy(
  () => import('./pages/pages/all-in-one-pass/AllInOnePassParticipants'),
);
const AllInOnePassNotices = lazy(
  () => import('./pages/pages/all-in-one-pass/AllInOnePassNotices'),
);
const AllInOnePassRetrospectives = lazy(
  () => import('./pages/pages/all-in-one-pass/AllInOnePassRetrospectives'),
);
const AllInOnePassRetrospectiveResponses = lazy(
  () =>
    import('./pages/pages/all-in-one-pass/AllInOnePassRetrospectiveResponses'),
);
const LiveCreate = lazy(() => import('./pages/pages/LiveCreate'));
const LiveEdit = lazy(() => import('./pages/pages/LiveEdit'));
const VodCreate = lazy(() => import('./pages/pages/VodCreate'));
const VodEdit = lazy(() => import('./pages/pages/VodEdit'));
const GuidebookCreate = lazy(() => import('./pages/pages/GuidebookCreate'));
const GuidebookEdit = lazy(() => import('./pages/pages/GuidebookEdit'));
const ProgramUsers = lazy(() => import('./pages/pages/program/ProgramUsers'));
const RefundHistoryPage = lazy(
  () => import('./pages/pages/refund/RefundHistoryPage'),
);
const UsageHistoryPage = lazy(
  () => import('./pages/pages/usage/UsageHistoryPage'),
);
const VodPassProductSettings = lazy(
  () => import('./pages/pages/vodpass/VodPassProductSettings'),
);
const VodPassApplications = lazy(
  () => import('./pages/pages/vodpass/VodPassApplications'),
);
const VodPassSaleSettings = lazy(
  () => import('./pages/pages/vodpass/VodPassSaleSettings'),
);

const ChallengeContents = lazy(
  () => import('./pages/pages/challenge/ChallengeContents'),
);
const ChallengeMissionManagement = lazy(
  () => import('./pages/pages/challenge/ChallengeMissionManagement'),
);
const ChallengeNoticesPage = lazy(
  () => import('./pages/pages/challenge/ChallengeNoticesPage'),
);
const ChallengeOperationOnboarding = lazy(
  () => import('./pages/pages/challenge/ChallengeOperationOnboarding'),
);
const ChallengeOperationHome = lazy(
  () => import('./pages/pages/challenge/ChallengeOperationHome'),
);
const ChallengeOperationAttendances = lazy(
  () => import('./pages/pages/challenge/ChallengeOperationAttendances'),
);
const ChallengeOperationParticipants = lazy(
  () => import('./pages/pages/challenge/ChallengeOperationParticipants'),
);
const ChallengeOperationPayback = lazy(
  () => import('./pages/pages/challenge/ChallengeOperationPayback'),
);
const ChallengeOperationRegisterMission = lazy(
  () => import('./pages/pages/challenge/ChallengeOperationRegisterMission'),
);
const ChallengeOperationFeedbackPage = lazy(
  () =>
    import('./pages/pages/challenge/feedback-operation/ChallengeOperationFeedbackPage'),
);
const FeedbackOperationPage = lazy(
  () => import('./pages/challenge/feedback-operation/FeedbackOperationPage'),
);
const ChallengeInquiryPage = lazy(
  () => import('./pages/pages/challenge/inquiry/ChallengeInquiryPage'),
);
const ChallengeInquiryAnswerPage = lazy(
  () => import('./pages/pages/challenge/inquiry/ChallengeInquiryAnswerPage'),
);
const AttendanceUserExperiencesPage = lazy(
  () =>
    import('./pages/pages/challenge/operation/AttendanceUserExperiencesPage'),
);
const ChallengeOperationLayout = lazy(
  () => import('./pages/pages/challenge/operation/ChallengeOperationLayout'),
);
const ChallengeFeedbackPage = lazy(
  () => import('./pages/pages/challenge/feedback/ChallengeFeedbackPage'),
);
const FeedbackParticipantPage = lazy(
  () => import('./pages/pages/challenge/feedback/FeedbackParticipantPage'),
);
const MentorMenteeAssignment = lazy(
  () =>
    import('./pages/pages/challenge/mentor-assignment/MentorMenteeAssignment'),
);

const AdminReportListPage = lazy(
  () => import('./pages/pages/report/AdminReportListPage'),
);
const AdminReportCreatePage = lazy(
  () => import('./pages/pages/report/AdminReportCreatePage'),
);
const AdminReportEditPage = lazy(
  () => import('./pages/pages/report/AdminReportEditPage'),
);
const ReportApplicationsPage = lazy(
  () => import('./pages/pages/report/ReportApplicationsPage'),
);

const UserDetail = lazy(() => import('./pages/pages/user/UserDetail'));
const UserEdit = lazy(() => import('./pages/pages/user/UserEdit'));
const AdminMentorPage = lazy(
  () => import('./pages/pages/user/AdminMentorPage'),
);
const AdminMentorDetailPage = lazy(
  () => import('./pages/pages/user/AdminMentorDetailPage'),
);
const AdminMentorRegisterPage = lazy(
  () => import('./pages/pages/user/AdminMentorRegisterPage'),
);
const AdminMentorKeywordPage = lazy(
  () => import('./pages/pages/user/AdminMentorKeywordPage'),
);
const AdminMentorPickPage = lazy(
  () => import('./pages/pages/user/AdminMentorPickPage'),
);
const AdminCompanyLogoPage = lazy(
  () => import('./pages/pages/user/AdminCompanyLogoPage'),
);
const AdminLiveMentoringPage = lazy(
  () => import('./pages/pages/live-mentoring/AdminLiveMentoringPage'),
);
const AdminLiveMentoringDetailPageEditPage = lazy(
  () =>
    import('./pages/pages/live-mentoring/AdminLiveMentoringDetailPageEditPage'),
);

const Coupons = lazy(() => import('./pages/pages/coupon/Coupons'));
const CouponEditor = lazy(() => import('./pages/coupon/CouponEditor'));

const BlogPostListPage = lazy(() => import('./pages/blog/BlogPostListPage'));
const BlogCreatePage = lazy(() => import('./pages/blog/BlogCreatePage'));
const BlogEditPage = lazy(() => import('./domain/admin/blog/BlogEditRoute'));
const BlogRatingListPage = lazy(
  () => import('./pages/blog/BlogRatingListPage'),
);
const BlogBannerListPage = lazy(
  () => import('./pages/blog/BlogBannerListPage'),
);
const BlogBannerCreatePage = lazy(
  () => import('./pages/blog/BlogBannerCreatePage'),
);
const BlogBannerEditPage = lazy(
  () => import('./pages/blog/BlogBannerEditPage'),
);
const BlogPopupListPage = lazy(() => import('./pages/blog/BlogPopupListPage'));
const BlogPopupCreatePage = lazy(
  () => import('./pages/blog/BlogPopupCreatePage'),
);
const BlogPopupEditPage = lazy(() => import('./pages/blog/BlogPopupEditPage'));
const StaticPageListPage = lazy(
  () => import('./domain/admin/static-page/StaticPageListPage'),
);

const MagnetListPage = lazy(() => import('./pages/magnet/MagnetListPage'));
const MagnetPostRoute = lazy(
  () => import('./pages/pages/magnet/MagnetPostRoute'),
);
const MagnetFormRoute = lazy(
  () => import('./pages/pages/magnet/MagnetFormRoute'),
);
const MagnetCommonFormPage = lazy(
  () => import('./pages/magnet/CommonFormPage'),
);

// 후기 관리
const AdminChallengeReviewListPage = lazy(
  () => import('./domain/admin/pages/review/AdminChallengeReviewListPage'),
);
const AdminLiveReviewListPage = lazy(
  () => import('./domain/admin/pages/review/AdminLiveReviewListPage'),
);
const AdminLiveMentoringReviewListPage = lazy(
  () => import('./domain/admin/pages/review/AdminLiveMentoringReviewListPage'),
);
const AdminOneOnOneMentoringReviewListPage = lazy(
  () =>
    import('./domain/admin/pages/review/AdminOneOnOneMentoringReviewListPage'),
);
const AdminMissionReviewListPage = lazy(
  () => import('./domain/admin/pages/review/AdminMissionReviewListPage'),
);
const AdminReportReviewListPage = lazy(
  () => import('./domain/admin/pages/review/AdminReportReviewListPage'),
);
const AdminBlogReviewListPage = lazy(
  () => import('./domain/admin/pages/review/AdminBlogReviewListPage'),
);

// SSO 리다이렉트 화이트리스트 (LC-3208)
const SsoRedirectWhitelists = lazy(
  () => import('./domain/admin/pages/sso/SsoRedirectWhitelists'),
);
const SsoRedirectWhitelistCreate = lazy(
  () => import('./domain/admin/pages/sso/SsoRedirectWhitelistCreate'),
);

// AI 계정 화이트리스트 (LC-3689)
const AiAccounts = lazy(
  () => import('./domain/admin/pages/ai-account/AiAccounts'),
);

// 회의 서버 (LC-3439)
const MeetingServers = lazy(
  () => import('./domain/admin/pages/meeting-server/MeetingServers'),
);
const MeetingServerForm = lazy(
  () => import('./domain/admin/pages/meeting-server/MeetingServerForm'),
);

// 커리어 DB (유저 목록)
const AdminUsersPage = lazy(
  () => import('./domain/admin/pages/user/AdminUsersPage'),
);

// 통합 배너
const CommonBanners = lazy(
  () => import('./pages/pages/banner/common-banner/CommonBanners'),
);
const CommonBannerCreate = lazy(
  () => import('./pages/pages/banner/common-banner/CommonBannerCreate'),
);
const CommonBannerEdit = lazy(
  () => import('./pages/pages/banner/common-banner/CommonBannerEdit'),
);

// 리드 관리
const LeadEventPage = lazy(() => import('./pages/lead/LeadEventPage'));
const LeadHistoryPage = lazy(() => import('./pages/lead/LeadHistoryPage'));
const LeadUserDetailPage = lazy(
  () => import('./pages/lead/LeadUserDetailPage'),
);

const MainBanners = lazy(
  () => import('./pages/pages/home/main-banner/MainBanners'),
);
const MainBannerCreate = lazy(
  () => import('./pages/pages/home/main-banner/MainBannerCreate'),
);
const MainBannerEdit = lazy(
  () => import('./pages/pages/home/main-banner/MainBannerEdit'),
);
const BottomBanners = lazy(
  () => import('./pages/pages/home/bottom-banner/BottomBanners'),
);
const BottomBannerCreate = lazy(
  () => import('./pages/pages/home/bottom-banner/BottomBannerCreate'),
);
const BottomBannerEdit = lazy(
  () => import('./pages/pages/home/bottom-banner/BottomBannerEdit'),
);
const HomeCurationListPage = lazy(
  () => import('./pages/pages/home/curation/HomeCurationListPage'),
);
const HomeCurationCreatePage = lazy(
  () => import('./pages/pages/home/curation/HomeCurationCreatePage'),
);
const HomeCurationEditPage = lazy(
  () => import('./pages/pages/home/curation/HomeCurationEditPage'),
);

const PopUpBanners = lazy(
  () => import('./pages/pages/banner/pop-up-banner/PopUpBanners'),
);
const PopUpBannerCreate = lazy(
  () => import('./pages/pages/banner/pop-up-banner/PopUpBannerCreate'),
);
const PopUpBannerEdit = lazy(
  () => import('./pages/pages/banner/pop-up-banner/PopUpBannerEdit'),
);
const TopBarBanners = lazy(
  () => import('./pages/pages/banner/top-bar-banner/TopBarBanners'),
);
const TopBarBannerCreate = lazy(
  () => import('./pages/pages/banner/top-bar-banner/TopBarBannerCreate'),
);
const TopBarBannerEdit = lazy(
  () => import('./pages/pages/banner/top-bar-banner/TopBarBannerEdit'),
);
const ProgramBanners = lazy(
  () => import('./pages/pages/banner/program-banner/ProgramBanners'),
);
const ProgramBannerCreate = lazy(
  () => import('./pages/pages/banner/program-banner/ProgramBannerCreate'),
);
const ProgramBannerEdit = lazy(
  () => import('./pages/pages/banner/program-banner/ProgramBannerEdit'),
);
const AdminPassCertificationPage = lazy(
  () => import('./pages/pages/pass-certification/AdminPassCertificationPage'),
);

const withSuspense = (node: React.ReactNode) => (
  <Suspense fallback={null}>{node}</Suspense>
);

export const router = createBrowserRouter([
  {
    element: (
      <AdminShell>
        <Outlet />
      </AdminShell>
    ),
    children: [
      { path: '/', element: withSuspense(<AdminHome />) },
      {
        path: '/pass-certification',
        element: withSuspense(<AdminPassCertificationPage />),
      },
      { path: '/stats', element: withSuspense(<Stats />) },
      { path: '/stats/:tab', element: withSuspense(<Stats />) },
      { path: '/programs', element: withSuspense(<Programs />) },
      // 개발자 테스트. 주소로만 들어온다 (domain/admin/dev-test/testNavData.ts)
      { path: '/test', element: withSuspense(<TestHomePage />) },
      {
        path: '/test/program-category',
        element: withSuspense(<ProgramCategoryPreviewPage />),
      },
      {
        path: '/test/program-category-bundle',
        element: withSuspense(<ProgramCategoryPreviewPage bundle />),
      },
      {
        path: '/test/program-category-grouped',
        element: withSuspense(
          <ProgramCategoryPreviewPage bundle groupChallenges />,
        ),
      },
      {
        path: '/program-category',
        element: withSuspense(<ProgramCategoryPage />),
      },
      {
        path: '/default-thumbnail',
        element: withSuspense(<DefaultThumbnailPage />),
      },
      {
        path: '/program-display-order',
        element: withSuspense(<DisplayOrderPage />),
      },
      { path: '/challenge/create', element: withSuspense(<ChallengeCreate />) },
      {
        path: '/challenge/:challengeId/edit',
        element: withSuspense(<ChallengeEdit />),
      },
      {
        path: '/all-in-one-pass',
        element: withSuspense(<AllInOnePassList />),
      },
      {
        path: '/all-in-one-pass/create',
        element: withSuspense(<AllInOnePassCreate />),
      },
      {
        path: '/all-in-one-pass/:passId/edit',
        element: withSuspense(<AllInOnePassEdit />),
      },
      {
        path: '/all-in-one-pass/:passId/users',
        element: withSuspense(<AllInOnePassUsers />),
      },
      {
        path: '/all-in-one-pass/materials',
        element: withSuspense(<AllInOnePassMaterials />),
      },
      {
        path: '/all-in-one-pass/participants',
        element: withSuspense(<AllInOnePassParticipants />),
      },
      {
        path: '/all-in-one-pass/notices',
        element: withSuspense(<AllInOnePassNotices />),
      },
      {
        path: '/all-in-one-pass/retrospectives',
        element: withSuspense(<AllInOnePassRetrospectives />),
      },
      {
        path: '/all-in-one-pass/retrospectives/:retrospectiveId/responses',
        element: withSuspense(<AllInOnePassRetrospectiveResponses />),
      },
      { path: '/live/create', element: withSuspense(<LiveCreate />) },
      { path: '/live/:liveId/edit', element: withSuspense(<LiveEdit />) },
      { path: '/vod/create', element: withSuspense(<VodCreate />) },
      { path: '/vod/:vodId/edit', element: withSuspense(<VodEdit />) },
      { path: '/guidebook/create', element: withSuspense(<GuidebookCreate />) },
      {
        path: '/guidebook/:guidebookId/edit',
        element: withSuspense(<GuidebookEdit />),
      },
      {
        path: '/programs/:programId/users',
        element: withSuspense(<ProgramUsers />),
      },
      {
        path: '/vod-pass-product',
        element: withSuspense(<VodPassProductSettings />),
      },
      {
        path: '/vod-pass-applications',
        element: withSuspense(<VodPassApplications />),
      },
      {
        path: '/vod-pass-sale-settings',
        element: withSuspense(<VodPassSaleSettings />),
      },

      // 챌린지 운영
      {
        path: '/challenge/contents',
        element: withSuspense(<ChallengeContents />),
      },
      {
        path: '/challenge/missions',
        element: withSuspense(<ChallengeMissionManagement />),
      },
      {
        path: '/challenge/notices',
        element: withSuspense(<ChallengeNoticesPage />),
      },
      {
        path: '/challenge/operation',
        element: withSuspense(<ChallengeOperationOnboarding />),
      },
      {
        path: '/challenge/feedback-operation',
        element: withSuspense(<FeedbackOperationPage />),
      },
      {
        path: '/challenge/inquiry',
        element: withSuspense(<ChallengeInquiryPage />),
      },
      {
        path: '/challenge/inquiry/:challengeId/:questionId/answer',
        element: withSuspense(<ChallengeInquiryAnswerPage />),
      },
      {
        path: '/challenge/operation/:programId',
        element: withSuspense(<ChallengeOperationLayout />),
        children: [
          {
            path: 'home',
            element: withSuspense(<ChallengeOperationHome />),
          },
          {
            path: 'attendances',
            element: withSuspense(<ChallengeOperationAttendances />),
          },
          {
            path: 'attendances/:missionId/:userId',
            element: withSuspense(<AttendanceUserExperiencesPage />),
          },
          {
            path: 'participants',
            element: withSuspense(<ChallengeOperationParticipants />),
          },
          {
            path: 'payback',
            element: withSuspense(<ChallengeOperationPayback />),
          },
          {
            path: 'register-mission',
            element: withSuspense(<ChallengeOperationRegisterMission />),
          },
          {
            path: 'missions',
            element: withSuspense(<ChallengeMissionManagement />),
          },
          {
            path: 'feedback',
            element: withSuspense(<ChallengeOperationFeedbackPage />),
          },
          {
            path: 'feedback/mission/:missionId/participants',
            element: withSuspense(<FeedbackParticipantPage />),
          },
          {
            path: 'mission/:missionId/participant/:userId/feedback',
            element: withSuspense(<ChallengeFeedbackPage />),
          },
        ],
      },
      {
        path: '/challenge/mentor-assignment/:programId',
        element: withSuspense(<MentorMenteeAssignment />),
      },

      // 리포트
      { path: '/report/list', element: withSuspense(<AdminReportListPage />) },
      {
        path: '/report/create',
        element: withSuspense(<AdminReportCreatePage />),
      },
      {
        path: '/report/edit/:id',
        element: withSuspense(<AdminReportEditPage />),
      },
      {
        path: '/report/applications',
        element: withSuspense(<ReportApplicationsPage />),
      },

      // 후기 관리
      {
        path: '/review/challenge',
        element: withSuspense(<AdminChallengeReviewListPage />),
      },
      {
        path: '/review/live',
        element: withSuspense(<AdminLiveReviewListPage />),
      },
      {
        path: '/review/live-mentoring',
        element: withSuspense(<AdminLiveMentoringReviewListPage />),
      },
      {
        path: '/review/live-mentoring-1on1',
        element: withSuspense(<AdminOneOnOneMentoringReviewListPage />),
      },
      {
        path: '/review/mission',
        element: withSuspense(<AdminMissionReviewListPage />),
      },
      {
        path: '/review/report',
        element: withSuspense(<AdminReportReviewListPage />),
      },
      {
        path: '/review/blog',
        element: withSuspense(<AdminBlogReviewListPage />),
      },

      // 유저/멘토
      {
        // 프로그램 하위가 아니라 최상위에 둔다. 통합 조회가 목적이라
        // 프로그램별로 흩으면 전체 현황을 볼 수 없다.
        path: '/refund-history',
        element: withSuspense(<RefundHistoryPage />),
      },
      {
        path: '/usage-history',
        element: withSuspense(<UsageHistoryPage />),
      },
      { path: '/users', element: withSuspense(<AdminUsersPage />) },
      { path: '/users/:userId', element: withSuspense(<UserDetail />) },
      { path: '/users/:userId/edit', element: withSuspense(<UserEdit />) },
      { path: '/mentors', element: withSuspense(<AdminMentorPage />) },
      {
        path: '/mentors/register',
        element: withSuspense(<AdminMentorRegisterPage />),
      },
      {
        path: '/mentors/keywords',
        element: withSuspense(<AdminMentorKeywordPage />),
      },
      {
        path: '/mentors/pick',
        element: withSuspense(<AdminMentorPickPage />),
      },
      {
        path: '/mentors/company-logos',
        element: withSuspense(<AdminCompanyLogoPage />),
      },
      {
        path: '/mentors/:mentorId',
        element: withSuspense(<AdminMentorDetailPage />),
      },
      {
        path: '/live-mentoring',
        element: withSuspense(<AdminLiveMentoringPage />),
      },
      {
        path: '/live-mentoring/:mentorId/detail-page',
        element: withSuspense(<AdminLiveMentoringDetailPageEditPage />),
      },

      // SSO
      {
        path: '/sso/redirect-whitelist',
        element: withSuspense(<SsoRedirectWhitelists />),
      },
      {
        path: '/sso/redirect-whitelist/new',
        element: withSuspense(<SsoRedirectWhitelistCreate />),
      },

      // AI 계정
      { path: '/ai-accounts', element: withSuspense(<AiAccounts />) },

      // 회의 서버
      { path: '/meeting-servers', element: withSuspense(<MeetingServers />) },
      {
        path: '/meeting-servers/new',
        element: withSuspense(<MeetingServerForm />),
      },
      {
        path: '/meeting-servers/:id/edit',
        element: withSuspense(<MeetingServerForm />),
      },

      // 쿠폰
      { path: '/coupons', element: withSuspense(<Coupons />) },
      {
        path: '/coupons/new',
        element: withSuspense(<CouponEditor editorMode="create" />),
      },
      {
        path: '/coupons/:couponId/edit',
        element: withSuspense(<CouponEditor editorMode="edit" />),
      },

      // 블로그
      { path: '/blog/list', element: withSuspense(<BlogPostListPage />) },
      { path: '/blog/create', element: withSuspense(<BlogCreatePage />) },
      { path: '/blog/edit/:id', element: withSuspense(<BlogEditPage />) },
      { path: '/blog/reviews', element: withSuspense(<BlogRatingListPage />) },
      { path: '/blog/banner', element: withSuspense(<BlogBannerListPage />) },
      {
        path: '/blog/banner/create',
        element: withSuspense(<BlogBannerCreatePage />),
      },
      {
        path: '/blog/banner/edit/:id',
        element: withSuspense(<BlogBannerEditPage />),
      },
      { path: '/blog/popup', element: withSuspense(<BlogPopupListPage />) },
      {
        path: '/blog/popup/create',
        element: withSuspense(<BlogPopupCreatePage />),
      },
      {
        path: '/blog/popup/edit/:id',
        element: withSuspense(<BlogPopupEditPage />),
      },

      { path: '/static-page', element: withSuspense(<StaticPageListPage />) },

      // 마그넷
      { path: '/magnet/list', element: withSuspense(<MagnetListPage />) },
      {
        path: '/magnet/:id/post',
        element: withSuspense(<MagnetPostRoute />),
      },
      {
        path: '/magnet/:id/form',
        element: withSuspense(<MagnetFormRoute />),
      },
      {
        path: '/magnet/form/common',
        element: withSuspense(<MagnetCommonFormPage />),
      },

      // 홈 배너/큐레이션
      { path: '/home/main-banners', element: withSuspense(<MainBanners />) },
      {
        path: '/home/main-banners/new',
        element: withSuspense(<MainBannerCreate />),
      },
      {
        path: '/home/main-banners/:bannerId/edit',
        element: withSuspense(<MainBannerEdit />),
      },
      {
        path: '/home/bottom-banners',
        element: withSuspense(<BottomBanners />),
      },
      {
        path: '/home/bottom-banners/new',
        element: withSuspense(<BottomBannerCreate />),
      },
      {
        path: '/home/bottom-banners/:bannerId/edit',
        element: withSuspense(<BottomBannerEdit />),
      },
      {
        path: '/home/curation',
        element: withSuspense(<HomeCurationListPage />),
      },
      {
        path: '/home/curation/create',
        element: withSuspense(<HomeCurationCreatePage />),
      },
      {
        path: '/home/curation/:id/edit',
        element: withSuspense(<HomeCurationEditPage />),
      },

      // 배너
      {
        path: '/banner/common-banners',
        element: withSuspense(<CommonBanners />),
      },
      {
        path: '/banner/common-banners/new',
        element: withSuspense(<CommonBannerCreate />),
      },
      {
        path: '/banner/common-banners/:id/edit',
        element: withSuspense(<CommonBannerEdit />),
      },
      { path: '/banner/pop-up', element: withSuspense(<PopUpBanners />) },
      {
        path: '/banner/pop-up/new',
        element: withSuspense(<PopUpBannerCreate />),
      },
      {
        path: '/banner/pop-up/:bannerId/edit',
        element: withSuspense(<PopUpBannerEdit />),
      },
      {
        path: '/banner/top-bar-banners',
        element: withSuspense(<TopBarBanners />),
      },
      {
        path: '/banner/top-bar-banners/new',
        element: withSuspense(<TopBarBannerCreate />),
      },
      {
        path: '/banner/top-bar-banners/:bannerId/edit',
        element: withSuspense(<TopBarBannerEdit />),
      },
      {
        path: '/banner/program-banners',
        element: withSuspense(<ProgramBanners />),
      },
      {
        path: '/banner/program-banners/new',
        element: withSuspense(<ProgramBannerCreate />),
      },
      {
        path: '/banner/program-banners/:bannerId/edit',
        element: withSuspense(<ProgramBannerEdit />),
      },
      // 리드 관리
      { path: '/leads/events', element: withSuspense(<LeadEventPage />) },
      {
        path: '/leads/managements',
        element: withSuspense(<LeadHistoryPage />),
      },
      {
        path: '/leads/managements/:id',
        element: withSuspense(<LeadUserDetailPage />),
      },

      { path: '*', element: <NotFound /> },
    ],
  },
]);
