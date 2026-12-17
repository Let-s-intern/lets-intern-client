import { handlers as sharedHandlers } from '@letscareer/mocks';
import { HttpResponse, http, type RequestHandler } from 'msw';

/** 서버 검증 범위. 30분 1,000~100,000원, 60분 1,000~200,000원. */
const MIN_PRICE = 1_000;
const MAX_PRICE_BY_DURATION: Record<number, number> = {
  30: 100_000,
  60: 200_000,
};

/**
 * PUT /admin/live-mentoring/mentors/:mentorId/prices — 멘토별 가격 조정.
 *
 * 공유 목에는 가격 조정이 없어 여기서 받는다. 서버와 같은 범위 검증만 흉내내고
 * 상태는 저장하지 않는다(목록 응답은 공유 목이 서빙한다).
 */
const adminLiveMentoringPriceHandlers: RequestHandler[] = [
  http.put(
    '*/admin/live-mentoring/mentors/:mentorId/prices',
    async ({ request }) => {
      const body = (await request.json().catch(() => ({}))) as {
        prices?: { duration: number; price: number }[];
      };
      const prices = body.prices ?? [];
      const durations = prices.map(({ duration }) => duration);
      const invalid =
        new Set(durations).size !== durations.length ||
        prices.some(
          ({ duration, price }) =>
            !(duration in MAX_PRICE_BY_DURATION) ||
            price < MIN_PRICE ||
            price > MAX_PRICE_BY_DURATION[duration],
        );
      if (invalid) {
        return HttpResponse.json(
          {
            status: 400,
            code: 'INVALID_VALUE',
            message: '가격 범위를 확인해주세요.',
          },
          { status: 400 },
        );
      }
      return HttpResponse.json({ status: 200, data: null });
    },
  ),
];

type SettingsBody = {
  title?: string;
  categories?: string[];
  durations?: number[];
  thumbnail?: string | null;
};

/** 멘토별로 저장한 상품 설정. 목은 새로고침하면 비어 상품 없는 멘토로 돌아간다. */
const settingsByMentorId = new Map<number, Required<SettingsBody>>();

const errorResponse = (status: number, code: string, message: string) =>
  HttpResponse.json({ status, code, message }, { status });

/** 서버 `UpdateLiveMentoringSettingsRequestDto` 검증과 같은 조건. */
const isInvalidSettings = (body: SettingsBody) =>
  !body.title?.trim() || !body.categories?.length || !body.durations?.length;

const settingsResponse = (mentorId: number) => {
  const saved = settingsByMentorId.get(mentorId);
  return {
    liveMentoringId: saved ? mentorId : null,
    nickname: `멘토 #${mentorId}`,
    profileImage: null,
    corpImage: null,
    introduction: null,
    description: null,
    careers: [],
    title: saved?.title ?? null,
    thumbnail: saved?.thumbnail ?? null,
    status: saved ? 'APPROVED' : null,
    categories: saved?.categories ?? [],
    durations: saved?.durations ?? [],
  };
};

/**
 * 어드민 대리 운영 — 멘토 상품 설정·강제 개설·슬롯 생성/삭제 (LC-3757).
 * 공유 목에는 멘토 본인 경로만 있어 어드민 경로를 여기서 받는다.
 */
const adminLiveMentoringProxyHandlers: RequestHandler[] = [
  http.get('*/admin/live-mentoring/mentors/:mentorId/settings', ({ params }) =>
    HttpResponse.json({
      status: 200,
      data: settingsResponse(Number(params.mentorId)),
    }),
  ),
  http.put(
    '*/admin/live-mentoring/mentors/:mentorId/settings',
    async ({ params, request }) => {
      const mentorId = Number(params.mentorId);
      const body = (await request.json().catch(() => ({}))) as SettingsBody;
      if (isInvalidSettings(body)) {
        return errorResponse(400, 'INVALID_VALUE', '입력값을 확인해주세요.');
      }
      settingsByMentorId.set(mentorId, {
        title: body.title ?? '',
        categories: body.categories ?? [],
        durations: body.durations ?? [],
        thumbnail: body.thumbnail ?? null,
      });
      return HttpResponse.json({
        status: 200,
        data: settingsResponse(mentorId),
      });
    },
  ),
  http.post(
    '*/admin/live-mentoring/mentors/:mentorId/openings',
    async ({ params, request }) => {
      const mentorId = Number(params.mentorId);
      const body = (await request.json().catch(() => ({}))) as SettingsBody;
      if (!settingsByMentorId.has(mentorId)) {
        return errorResponse(
          404,
          'LIVE_MENTORING_NOT_FOUND',
          '라이브 멘토링 상품이 없습니다.',
        );
      }
      if (isInvalidSettings(body)) {
        return errorResponse(400, 'INVALID_VALUE', '입력값을 확인해주세요.');
      }
      return HttpResponse.json({
        status: 200,
        data: { liveMentoringId: mentorId, openings: [] },
      });
    },
  ),
  http.post('*/admin/live-mentoring/mentors/:mentorId/slots', () =>
    HttpResponse.json({ status: 201, data: null }, { status: 201 }),
  ),
  http.delete('*/admin/live-mentoring/mentors/:mentorId/slots', () =>
    HttpResponse.json({ status: 200, data: null }),
  ),
];

/**
 * 1대1 라이브 멘토링 관리자 목 핸들러.
 *
 * 계약과 상태 전이(제출 → 승인 → 개설 → 종료)는 공유 목(`@letscareer/mocks`)이
 * 이미 갖고 있으므로, 여기서 픽스처를 다시 만들지 않고 **라이브 멘토링 경로만 골라** 쓴다.
 * 목을 두 벌 두면 한쪽만 계약을 따라가 어긋나기 시작한다.
 *
 * 전체를 펼치지 않는 이유: 공유 목에는 web/mentor 용 핸들러도 들어 있어
 * 어드민과 무관한 요청까지 가로챈다.
 */
export const adminLiveMentoringHandlers: RequestHandler[] = [
  ...adminLiveMentoringPriceHandlers,
  ...adminLiveMentoringProxyHandlers,
  ...sharedHandlers.filter((handler) =>
    String(
      (handler as { info?: { path?: unknown } }).info?.path ?? '',
    ).includes('live-mentoring'),
  ),
];
