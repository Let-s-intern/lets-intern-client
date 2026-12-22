import { ChallengePricePlan } from '@/schema';
import { create } from 'zustand';

/**
 * 챌린지 상세의 결제 플랜 바텀시트 열림 상태.
 * 상단 가격 카드와 하단 고정 CTA 가 같은 시트를 연다.
 * plan 은 상단에서 고른 플랜으로, 시트가 그 플랜을 선택한 채 열리고
 * 하단 고정 바도 이 플랜의 금액을 보인다.
 */
interface ChallengeApplySheetState {
  isOpen: boolean;
  plan: ChallengePricePlan | null;
  open: (plan?: ChallengePricePlan | null) => void;
  close: () => void;
  setPlan: (plan: ChallengePricePlan | null) => void;
  /** '템플릿으로 혼자' 선택 여부. 가격·하단 바·상세 본문이 가이드북으로 바뀐다 (LC-3631) */
  isTemplateMode: boolean;
  setTemplateMode: (isTemplateMode: boolean) => void;
  /** 가이드북 모드에서 고른 가이드북 버전. null 이면 지금 챌린지 버전에 맞는 것을 보인다 */
  templateGuidebookId: number | null;
  setTemplateGuidebookId: (templateGuidebookId: number | null) => void;
  /**
   * 참여 대상·시작일을 바꿔 다음 페이지로 갈 때 맨 위로 올리지 않도록 표시한다.
   * 다음 페이지의 ChallengeScrollToTop 이 한 번 읽고 지운다 (LC-3632)
   */
  keepScroll: boolean;
  keepScrollOnNextPage: () => void;
  /** 출시 알림 신청 모달. 마감된 챌린지의 신청 영역과 하단 CTA 가 같은 모달을 연다 */
  isNotiOpen: boolean;
  openNoti: () => void;
  closeNoti: () => void;
  /**
   * 데스크톱 신청 영역에서 고른 VOD 이용권. 데스크톱은 시트 없이 바로 신청하므로
   * 시트가 이 값으로 결제 정보를 만든다. 모바일 시트는 자기 체크박스를 쓴다
   */
  isVodPassChecked: boolean;
  vodPassMonths: number;
  setVodPassChecked: (checked: boolean) => void;
  setVodPassMonths: (months: number) => void;
}

export const useChallengeApplySheetStore = create<ChallengeApplySheetState>(
  (set) => ({
    isOpen: false,
    plan: null,
    open: (plan) =>
      set((state) => ({ isOpen: true, plan: plan ?? state.plan })),
    close: () => set({ isOpen: false }),
    setPlan: (plan) => set({ plan }),
    isTemplateMode: false,
    // 모드를 바꾸면 고른 가이드북 버전을 비워, 다시 들어올 때 지금 챌린지 버전에 맞춘다
    setTemplateMode: (isTemplateMode) =>
      set({ isTemplateMode, templateGuidebookId: null }),
    templateGuidebookId: null,
    setTemplateGuidebookId: (templateGuidebookId) =>
      set({ templateGuidebookId }),
    keepScroll: false,
    keepScrollOnNextPage: () => set({ keepScroll: true }),
    isNotiOpen: false,
    openNoti: () => set({ isNotiOpen: true }),
    closeNoti: () => set({ isNotiOpen: false }),
    isVodPassChecked: false,
    vodPassMonths: 1,
    setVodPassChecked: (isVodPassChecked) => set({ isVodPassChecked }),
    setVodPassMonths: (vodPassMonths) => set({ vodPassMonths }),
  }),
);
