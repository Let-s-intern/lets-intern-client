import { useGetUserProgramQuery } from '@/api/program';
import { seminarStatusToProgramStatus } from '../utils/seminarStatus';
import { useSeminarList } from './useSeminarList';

jest.mock('@/api/program', () => ({ useGetUserProgramQuery: jest.fn() }));

describe('useSeminarList', () => {
  it('두 탭 모두 무료 LIVE만 조회한다', () => {
    useSeminarList('recruiting');
    useSeminarList('closed');

    const { calls } = jest.mocked(useGetUserProgramQuery).mock;
    expect(calls.map(([args]) => args.searchParams.isFree)).toEqual([
      true,
      true,
    ]);
  });
});

describe('seminarStatusToProgramStatus', () => {
  it('모집 중(recruiting)은 PROCEEDING으로 매핑한다', () => {
    expect(seminarStatusToProgramStatus('recruiting')).toEqual(['PROCEEDING']);
  });

  it('모집 종료(closed)는 POST로 매핑한다', () => {
    expect(seminarStatusToProgramStatus('closed')).toEqual(['POST']);
  });
});
