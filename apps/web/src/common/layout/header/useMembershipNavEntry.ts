import { useGetMembershipHeader } from '@/domain/all-in-one-pass/api/header';
import { useGetAllInOnePassLanding } from '@/domain/all-in-one-pass/api/landing';
import { useGetOpenMembershipPrivilege } from '@/domain/all-in-one-pass/api/privilege';

export interface MembershipNavEntry {
  title: string;
  href: string;
  /** 활성 밑줄 판정용 경로 prefix (쿼리 제외) */
  activePath: string;
  /** 현재 판매 중인 패스가 있는지 */
  isOpen: boolean;
  /** 어드민이 "선택한 패스 노출"로 2개 이상 골랐을 때만 있다. 헤더는 드롭다운·여러 줄로 그린다 */
  items?: { title: string; href: string }[];
}

// 열린 패스가 없을 때: 문구는 "올인원패스", 클릭 시 프로그램 목록의 올인원패스 필터로 이동
const FALLBACK_ENTRY: MembershipNavEntry = {
  title: '올인원패스',
  href: '/program?type=MEMBERSHIP',
  activePath: '/program',
  isOpen: false,
};

const passHref = (membershipId: number) => `/all-in-one-pass/${membershipId}`;

const passEntry = (
  membershipId: number,
  title: string,
): MembershipNavEntry => ({
  title,
  href: passHref(membershipId),
  activePath: passHref(membershipId),
  isOpen: true,
});

/**
 * 현재 판매 중인(노출 ON + 판매기간 내) 패스가 1개면 그 패스의 제목을 띄우고 랜딩으로,
 * 0개면 "올인원패스" 문구로 프로그램 목록으로 연결.
 *
 * 2개 이상이면 어드민 헤더 설정(GET /membership/header, LC-3746)을 따른다.
 * 고른 패스가 2개 이상이면 "올인원패스" 드롭다운(items), 1개면 그 패스로 바로,
 * 없으면 "올인원패스" 문구로 프로그램 목록.
 */
export function useMembershipNavEntry(): MembershipNavEntry {
  const { data: open } = useGetOpenMembershipPrivilege();
  const multiOpen = (open?.openCount ?? 0) >= 2;
  const membershipId = open?.exists ? (open.membershipId ?? 0) : 0;
  const { data: landing } = useGetAllInOnePassLanding(
    multiOpen ? 0 : membershipId,
  );
  const { data: headerItems = [] } = useGetMembershipHeader({
    enabled: multiOpen,
  });

  if (!multiOpen) {
    return membershipId > 0 && landing?.title
      ? passEntry(membershipId, landing.title)
      : FALLBACK_ENTRY;
  }

  if (headerItems.length === 1) {
    return passEntry(headerItems[0].membershipId, headerItems[0].title);
  }

  if (headerItems.length >= 2) {
    return {
      ...FALLBACK_ENTRY,
      items: headerItems.map((item) => ({
        title: item.title,
        href: passHref(item.membershipId),
      })),
    };
  }

  return FALLBACK_ENTRY;
}
