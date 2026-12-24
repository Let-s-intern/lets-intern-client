import { z } from 'zod';

/**
 * 1대1 라이브 멘토링 관리자 zod 스키마.
 *
 * 서버 `AdminLiveMentoringVo` / `GetAdminLiveMentoringsResponseDto` 를 파싱한다.
 * 상품(`liveMentoring`)과 개설(`opening`)은 서로 다른 상태 축이라 enum 도 분리해 둔다.
 */

export const liveMentoringCategorySchema = z.enum([
  'PERSONAL_STATEMENT',
  'RESUME',
  'PORTFOLIO',
  'CAREER_COFFEE_CHAT',
  'INTERVIEW',
  'EXPERIENCE',
]);
export type LiveMentoringCategory = z.infer<typeof liveMentoringCategorySchema>;

/** 상품 상태 — 서버 `LiveMentoringStatus`. */
export const liveMentoringStatusSchema = z.enum([
  'DRAFT',
  'APPROVED',
  'INACTIVE',
]);
export type LiveMentoringStatus = z.infer<typeof liveMentoringStatusSchema>;

/** 개설 상태 — 서버 `LiveMentoringOpeningStatus`. */
export const liveMentoringOpeningStatusSchema = z.enum(['OPEN', 'CLOSED']);

/** 개설 종료 사유 — 서버 `LiveMentoringCloseReason`. */
export const liveMentoringCloseReasonSchema = z.enum([
  'PERIOD_EXPIRED',
  'ADMIN_FORCED',
  'MENTOR_CANCELED',
]);
export type LiveMentoringCloseReason = z.infer<
  typeof liveMentoringCloseReasonSchema
>;

/** 진행시간(분)별 가격 — 서버 `LiveMentoringDurationPriceVo`. */
export const liveMentoringDurationPriceSchema = z.object({
  duration: z.number(),
  price: z.number(),
});
export type LiveMentoringDurationPrice = z.infer<
  typeof liveMentoringDurationPriceSchema
>;

/** 현재 개설. 상태가 `OPEN` 인 개설만 담긴다. */
export const adminCurrentOpeningSchema = z.object({
  openingId: z.number(),
  status: liveMentoringOpeningStatusSchema,
  durationPrices: z.array(liveMentoringDurationPriceSchema),
  openedAt: z.string(),
  closedAt: z.string().nullable(),
  closeReason: liveMentoringCloseReasonSchema.nullable(),
  closedByUserId: z.number().nullable(),
  createDate: z.string(),
  lastModifiedDate: z.string(),
});
export type AdminCurrentOpening = z.infer<typeof adminCurrentOpeningSchema>;

export const adminLiveMentoringSchema = z.object({
  liveMentoringId: z.number(),
  mentorId: z.number(),
  mentorNickname: z.string().nullable(),
  mentorProfileImage: z.string().nullable(),
  title: z.string().nullable(),
  /**
   * 멘토가 올린 썸네일 원본. 없으면 null — 공개 화면은 그때 프로필 사진을 쓴다.
   * 구 서버 응답에는 필드가 없어 nullish 로 받는다.
   */
  thumbnail: z.string().nullish(),
  status: liveMentoringStatusSchema,
  categories: z.array(liveMentoringCategorySchema),
  /** 상세 페이지 저장 여부. 정상 제출 상품은 서버가 기본 골격을 만들어 두므로 true 다. */
  hasDetailPage: z.boolean(),
  createDate: z.string(),
  lastModifiedDate: z.string(),
  /** 활성 개설이 없거나 이미 종료됐으면 null. */
  currentOpening: adminCurrentOpeningSchema.nullable(),
  /** 멘토 단위. 결제 확정이고 예약 시작 전인 참여자 수. 같은 멘토의 상품끼리 값이 같다. */
  upcomingParticipantCount: z.number(),
  /** 멘토 단위. 멘토 페이지 후기 수(숨긴 후기 포함). 후기 탭의 "전체" 와 같다. */
  mentorReviewCount: z.number(),
  /**
   * 어드민이 정한 진행시간별 가격. 조정하지 않았으면 빈 목록이다.
   * 서버 배포 전 응답에는 필드가 없어 optional 로 받는다.
   */
  priceOverrides: z.array(liveMentoringDurationPriceSchema).optional(),
  /** 조정하지 않은 진행시간에 쓰이는 기본 가격. 옛 응답에는 없다. */
  defaultPrices: z.array(liveMentoringDurationPriceSchema).optional(),
});
export type AdminLiveMentoring = z.infer<typeof adminLiveMentoringSchema>;

/** 서버 `PageInfo`. `pageNum` 은 0-based 다(요청 `page` 는 1-based). */
export const liveMentoringPageInfoSchema = z.object({
  pageNum: z.number(),
  pageSize: z.number(),
  totalElements: z.number(),
  totalPages: z.number(),
});

export const adminLiveMentoringListSchema = z.object({
  liveMentoringList: z.array(adminLiveMentoringSchema),
  pageInfo: liveMentoringPageInfoSchema,
});
export type AdminLiveMentoringList = z.infer<
  typeof adminLiveMentoringListSchema
>;

/** 신청 상태 — 서버 `LiveMentoringApplicationStatus`. */
export const liveMentoringApplicationStatusSchema = z.enum([
  'PAYMENT_PENDING',
  'EXPIRED',
  'CANCELED',
  'CONFIRMED',
]);
export type LiveMentoringApplicationStatus = z.infer<
  typeof liveMentoringApplicationStatusSchema
>;

/**
 * 어드민 예약 관리 표가 쓰는 1대1 예약 한 건 — 서버 `AdminLiveMentoringReservationVo`.
 *
 * `reservationStartAt`/`reservationEndAt` 은 신청이 점유한 슬롯의 시작과 끝이다.
 * 60분 플랜은 연속한 슬롯 두 개를 한 구간으로 합쳐 내려오고, 점유한 슬롯이 없으면 null 이다.
 * `contactEmail` 은 신청서에 적은 연락용 이메일이라 계정 이메일(`menteeEmail`)과 다를 수 있다.
 */
/**
 * 출석 상태 — 서버 `FeedbackAttendanceStatus` 와 같은 값이다. 라이브 피드백
 * (`FeedbackAdminVo.mentorStatus`)과 같은 세 값을 쓴다.
 */
export const liveMentoringAttendanceStatusSchema = z.enum([
  'PENDING',
  'PRESENT',
  'ABSENT',
]);
export type LiveMentoringAttendanceStatus = z.infer<
  typeof liveMentoringAttendanceStatusSchema
>;

/** 멘티가 낸 첨부의 종류 — 서버 `LiveMentoringAttachmentType`. */
export const liveMentoringAttachmentTypeSchema = z.enum([
  'NONE',
  'FILE',
  'URL',
]);
export type LiveMentoringAttachmentType = z.infer<
  typeof liveMentoringAttachmentTypeSchema
>;

/**
 * 멘티 제출 내역 중 첨부 부분 (LC-3638).
 *
 * `attachmentUrl` 은 URL 첨부면 멘티가 적은 주소, 파일 첨부면 서버가 만든 만료 있는
 * 내려받기 주소다. 어드민은 멘토 공유 동의와 상관없이 첨부를 본다.
 * 서버 배포 전 응답에는 키가 없어 nullish 로 연다. 막으면 목록 전체가 파싱에 실패한다.
 */
const submissionAttachmentShape = {
  attachmentType: liveMentoringAttachmentTypeSchema.nullish(),
  attachmentUrl: z.string().nullish(),
  /** 파일 첨부 목록(최대 5개). 없거나 비면 `attachmentUrl` 하나로 읽는다. */
  attachmentFileList: z
    .array(
      z.object({
        fileId: z.number(),
        fileName: z.string(),
        url: z.string(),
      }),
    )
    .nullish(),
  mentorShareAgreed: z.boolean().nullish(),
};

export const adminLiveMentoringReservationSchema = z.object({
  applicationId: z.number(),
  liveMentoringId: z.number(),
  productName: z.string().nullable(),
  mentorId: z.number(),
  mentorName: z.string().nullable(),
  mentorNickname: z.string().nullable(),
  mentorEmail: z.string().nullable(),
  menteeId: z.number(),
  menteeName: z.string().nullable(),
  menteeEmail: z.string().nullable(),
  menteePhoneNum: z.string().nullable(),
  contactEmail: z.string().nullable(),
  durationMinutes: z.number().nullable(),
  reservationStartAt: z.string().nullable(),
  reservationEndAt: z.string().nullable(),
  status: liveMentoringApplicationStatusSchema,
  createDate: z.string(),
  /** 사전 질문을 나중에 보내겠다고 미룬 신청. true 면 `questionContent` 는 비어 있다. */
  questionDeferred: z.boolean().nullable(),
  questionContent: z.string().nullable(),
  mentorStatus: liveMentoringAttendanceStatusSchema,
  menteeStatus: liveMentoringAttendanceStatusSchema,
  ...submissionAttachmentShape,
});
export type AdminLiveMentoringReservation = z.infer<
  typeof adminLiveMentoringReservationSchema
>;

export const adminLiveMentoringReservationListSchema = z.object({
  reservationList: z.array(adminLiveMentoringReservationSchema),
  pageInfo: liveMentoringPageInfoSchema,
});
export type AdminLiveMentoringReservationList = z.infer<
  typeof adminLiveMentoringReservationListSchema
>;

/**
 * 어드민 참여자 탭이 쓰는 결제자 한 명 — 서버 `AdminLiveMentoringParticipantVo`.
 *
 * `paidAmount` 는 신청 시 확정된 결제 금액이라 환불해도 그대로다. 반대로 `refundAmount` 는
 * 결제 엔티티의 금액이라 환불 시 환불액으로 덮이므로 `refunded` 가 true 일 때만 환불액으로 읽는다.
 * 라이브 멘토링 환불은 `payment.isRefunded` 를 세우지 않아 환불 여부는 `refunded` 로만 판단한다.
 */
export const adminLiveMentoringParticipantSchema = z.object({
  applicationId: z.number(),
  paymentId: z.number().nullable(),
  liveMentoringId: z.number(),
  productName: z.string().nullable(),
  mentorId: z.number(),
  mentorName: z.string().nullable(),
  mentorNickname: z.string().nullable(),
  menteeId: z.number(),
  menteeName: z.string().nullable(),
  menteeEmail: z.string().nullable(),
  menteePhoneNum: z.string().nullable(),
  durationMinutes: z.number().nullable(),
  reservationStartAt: z.string().nullable(),
  reservationEndAt: z.string().nullable(),
  originalPrice: z.number().nullable(),
  productDiscount: z.number().nullable(),
  couponDiscount: z.number().nullable(),
  paidAmount: z.number().nullable(),
  couponId: z.number().nullable(),
  couponName: z.string().nullable(),
  status: liveMentoringApplicationStatusSchema,
  refunded: z.boolean().nullable(),
  refundAmount: z.number().nullable(),
  createDate: z.string(),
  /**
   * 결제 시각 — 결제 엔티티의 생성 시각(LC-3336).
   * 이 필드를 싣기 전 서버 응답에는 키가 없어 nullish 로 연다. 막으면 목록 전체가 파싱에 실패한다.
   */
  paidAt: z.string().nullish(),
  /** 멘티 제출 내역 (LC-3638). 서버 배포 전 응답에는 키가 없어 nullish 로 연다. */
  questionDeferred: z.boolean().nullish(),
  questionContent: z.string().nullish(),
  ...submissionAttachmentShape,
});
export type AdminLiveMentoringParticipant = z.infer<
  typeof adminLiveMentoringParticipantSchema
>;

export const adminLiveMentoringParticipantListSchema = z.object({
  participantList: z.array(adminLiveMentoringParticipantSchema),
  pageInfo: liveMentoringPageInfoSchema,
});
export type AdminLiveMentoringParticipantList = z.infer<
  typeof adminLiveMentoringParticipantListSchema
>;

/**
 * 하루치 결제와 환불 — 서버 `LiveMentoringDailySalesVo`.
 *
 * 결제는 결제한 날, 환불은 환불한 날에 잡힌다. 0원 결제는 건수에 들어가지 않는다.
 */
export const adminLiveMentoringDailySalesSchema = z.object({
  date: z.string(),
  paidAmount: z.number(),
  paidCount: z.number(),
  refundAmount: z.number(),
  refundCount: z.number(),
});
export type AdminLiveMentoringDailySales = z.infer<
  typeof adminLiveMentoringDailySalesSchema
>;

/** 거래가 있던 날만 날짜 오름차순으로 온다. */
export const adminLiveMentoringSalesSchema = z.object({
  dailySalesList: z.array(adminLiveMentoringDailySalesSchema),
});

/**
 * 멘토 상품 설정 — `GET`/`PUT /admin/live-mentoring/mentors/{mentorId}/settings`.
 *
 * 멘토 앱 설정 화면과 같은 응답(`GetLiveMentoringSettingsResponseDto`)이다. 어드민 다이얼로그가
 * 쓰는 필드만 받는다. 상품을 한 번도 만들지 않은 멘토는 `liveMentoringId`·`title`·`status` 가
 * null 이고 배열이 비어 온다.
 */
export const adminLiveMentoringSettingsSchema = z.object({
  liveMentoringId: z.number().nullable(),
  nickname: z.string().nullable(),
  title: z.string().nullable(),
  thumbnail: z.string().nullish(),
  status: liveMentoringStatusSchema.nullable(),
  categories: z.array(liveMentoringCategorySchema),
  /** 진행시간(분). 서버 `LiveMentoringDuration` 은 30·60 이다. */
  durations: z.array(z.number()),
});
export type AdminLiveMentoringSettings = z.infer<
  typeof adminLiveMentoringSettingsSchema
>;

/**
 * 상품 설정 저장(`PUT .../settings`)과 강제 개설(`POST .../openings`) 공통 요청 바디.
 * 서버가 다시 검증한다(제목 필수, 카테고리·진행시간 1개 이상).
 */
export const adminLiveMentoringSettingsInputSchema = z.object({
  title: z.string(),
  categories: z.array(liveMentoringCategorySchema),
  durations: z.array(z.number()),
  /** null 이면 썸네일을 지운다. */
  thumbnail: z.string().nullable(),
});
export type AdminLiveMentoringSettingsInput = z.infer<
  typeof adminLiveMentoringSettingsInputSchema
>;

/** 슬롯 생성 요청 한 건. 서버 `LocalDateTime`(`YYYY-MM-DDTHH:mm:ss`, 타임존 없음). */
export interface AdminLiveMentoringSlotInput {
  startDate: string;
  endDate: string;
}
