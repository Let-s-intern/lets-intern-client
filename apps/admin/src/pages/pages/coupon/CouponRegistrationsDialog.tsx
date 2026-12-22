import { Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';
import { IoCloseOutline } from 'react-icons/io5';
import { Link } from 'react-router-dom';

import { useCouponRegistrationsQuery } from '@/api/coupon/couponRegistrations';
import {
  downloadCouponRegistrationCsv,
  formatRegisteredAt,
  marketingAgreeToText,
} from './couponRegistrationCsv';

interface Props {
  coupon: { id: number; name: string; code: string };
  onClose: () => void;
}

const HEAD_CELL = 'px-3 py-2 text-left font-medium text-[#717179]';
const BODY_CELL = 'px-3 py-2 text-zinc-600';

/** 쿠폰 코드를 직접 등록한 유저 목록. 결제·수강 이력으로 발급 대상이 된 유저는 나오지 않는다. */
const CouponRegistrationsDialog = ({ coupon, onClose }: Props) => {
  const { data, isLoading, error } = useCouponRegistrationsQuery(coupon.id);
  const registrations = data ?? [];

  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle className="border-b border-neutral-80">
        {coupon.name} 등록 유저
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
          <p className="text-sm text-zinc-600">
            쿠폰 코드를 직접 등록한 유저 {registrations.length}명
          </p>
          <button
            type="button"
            className="rounded-xxs border border-zinc-600 bg-white px-4 py-[2px] text-xs duration-200 hover:bg-neutral-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            disabled={registrations.length === 0}
            onClick={() =>
              downloadCouponRegistrationCsv(coupon.code, registrations)
            }
          >
            CSV 다운로드
          </button>
        </div>
        {isLoading ? (
          <div className="py-6 text-center">로딩 중...</div>
        ) : error ? (
          <div className="py-6 text-center">에러 발생</div>
        ) : registrations.length === 0 ? (
          <div className="py-6 text-center">등록한 유저가 없습니다.</div>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead className="bg-[#E5E5E5]">
              <tr>
                <th className={HEAD_CELL}>이름</th>
                <th className={HEAD_CELL}>이메일</th>
                <th className={HEAD_CELL}>전화번호</th>
                <th className={HEAD_CELL}>마케팅 수신 동의</th>
                <th className={HEAD_CELL}>등록 일시</th>
                <th className={HEAD_CELL}>사용 횟수</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((registration) => (
                <tr
                  key={registration.userId}
                  className="border-b border-neutral-200"
                >
                  <td className={BODY_CELL}>
                    <Link
                      to={`/users/${registration.userId}`}
                      target="_blank"
                      className="text-blue-500 underline"
                    >
                      {registration.name || '(이름 없음)'}
                    </Link>
                  </td>
                  <td className={BODY_CELL}>{registration.email}</td>
                  <td className={BODY_CELL}>{registration.phoneNum}</td>
                  <td className={BODY_CELL}>
                    {marketingAgreeToText(registration.marketingAgree)}
                  </td>
                  <td className={BODY_CELL}>
                    {formatRegisteredAt(registration.registeredAt)}
                  </td>
                  <td className={BODY_CELL}>{registration.usedCount ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CouponRegistrationsDialog;
