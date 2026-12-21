// 헤더 시즌 이벤트 메뉴 이름. 공개 API GET /api/v1/season-event-setting.
// 어드민에서 바꾼다. 저장된 이름이 없거나 불러오기 전·실패하면 기본 이름을 쓴다.
import axios from '@/utils/axios';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

export const DEFAULT_SEASON_EVENT_NAV_LABEL = '시즌 이벤트';

const seasonEventSettingSchema = z.object({
  navLabel: z.string().nullable(),
});

export const useSeasonEventNavLabel = (options?: { enabled?: boolean }) => {
  const { data } = useQuery({
    queryKey: ['seasonEventSetting'],
    queryFn: async () => {
      const res = await axios.get('/season-event-setting');
      return seasonEventSettingSchema.parse(res.data.data);
    },
    enabled: options?.enabled ?? true,
    // 시즌마다 한 번 바뀌는 값이라 페이지를 옮길 때마다 다시 부르지 않는다
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
  return data?.navLabel || DEFAULT_SEASON_EVENT_NAV_LABEL;
};
