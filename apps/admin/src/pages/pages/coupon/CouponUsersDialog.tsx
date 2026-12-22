import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import clsx from 'clsx';
import { useState } from 'react';
import { IoCloseOutline } from 'react-icons/io5';
import { Link } from 'react-router-dom';

import { useCouponUsersQuery } from '@/api/coupon/couponUsers';
import {
  COUPON_USER_FILTERS,
  type CouponUserFilter,
  downloadCouponUsersCsv,
  formatRegisteredAt,
  holdingPathToText,
  marketingAgreeToText,
  matchesCouponUserFilter,
  usedCountToText,
} from './couponUsersCsv';

interface Props {
  coupon: { id: number; name: string; code: string };
  onClose: () => void;
}

const HEAD_CELL = 'px-3 py-2 text-left font-medium text-[#717179]';
const BODY_CELL = 'px-3 py-2 text-zinc-600';
const BUTTON =
  'rounded-xxs border border-zinc-600 px-4 py-[2px] text-xs duration-200 hover:bg-neutral-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40';

/** 쿠폰 코드를 등록했거나, 자동 지급으로 가지고 있거나, 사용한 유저 목록. 자동 지급은 조회 시점 기준이다. */
const CouponUsersDialog = ({ coupon, onClose }: Props) => {
  const { data, isLoading, error } = useCouponUsersQuery(coupon.id);
  const [filter, setFilter] = useState<CouponUserFilter>('ALL');

  const users = data?.userList ?? [];
  const filteredUsers = users.filter((user) =>
    matchesCouponUserFilter(user, filter),
  );

  return (
    <Dialog open onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle className="border-b border-neutral-80">
        {coupon.name} 보유·사용 유저
      </DialogTitle>
      <IconButton
        aria-label="닫기"
        onClick={onClose}
        sx={{ position: 'absolute', right: 10, top: 12 }}
      >
        <IoCloseOutline size={20} />
      </IconButton>
      <DialogContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {COUPON_USER_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                className={clsx(
                  BUTTON,
                  filter === value ? 'bg-neutral-700 text-white' : 'bg-white',
                )}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
            <p className="ml-2 text-sm text-zinc-600">
              전체 {users.length}명 중 {filteredUsers.length}명 표시
            </p>
          </div>
          <button
            type="button"
            className={clsx(BUTTON, 'bg-white')}
            disabled={filteredUsers.length === 0}
            onClick={() => downloadCouponUsersCsv(coupon.code, filteredUsers)}
          >
            CSV 다운로드
          </button>
        </div>
        {data?.autoIssueOmitted ? (
          <p className="mt-2 text-xs text-zinc-500">
            발급 대상이 전체 조건인 쿠폰이라 자동 지급 유저는 목록에 넣지
            않았습니다
          </p>
        ) : null}
        {isLoading ? (
          <div className="py-6 text-center">로딩 중...</div>
        ) : error ? (
          <div className="py-6 text-center">에러 발생</div>
        ) : filteredUsers.length === 0 ? (
          <div className="py-6 text-center">
            {users.length === 0
              ? '보유하거나 사용한 유저가 없습니다.'
              : '조건에 맞는 유저가 없습니다.'}
          </div>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead className="bg-[#E5E5E5]">
              <tr>
                <th className={HEAD_CELL}>이름</th>
                <th className={HEAD_CELL}>이메일</th>
                <th className={HEAD_CELL}>전화번호</th>
                <th className={HEAD_CELL}>마케팅 수신 동의</th>
                <th className={HEAD_CELL}>보유 경로</th>
                <th className={HEAD_CELL}>등록 일시</th>
                <th className={HEAD_CELL}>사용</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.userId} className="border-b border-neutral-200">
                  <td className={BODY_CELL}>
                    <Link
                      to={`/users/${user.userId}`}
                      target="_blank"
                      className="text-blue-500 underline"
                    >
                      {user.name || '(이름 없음)'}
                    </Link>
                  </td>
                  <td className={BODY_CELL}>{user.email}</td>
                  <td className={BODY_CELL}>{user.phoneNum}</td>
                  <td className={BODY_CELL}>
                    {marketingAgreeToText(user.marketingAgree)}
                  </td>
                  <td className={BODY_CELL}>{holdingPathToText(user)}</td>
                  <td className={BODY_CELL}>
                    {formatRegisteredAt(user.registeredAt)}
                  </td>
                  <td className={BODY_CELL}>
                    {usedCountToText(user.usedCount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CouponUsersDialog;
