import { twMerge } from '@/lib/twMerge';

// 질문 박스 그리드 컴포넌트
const QuestionBoxGrid = ({ boxes }: { boxes: string[] }) => (
  <div className="relative flex w-full flex-col items-center">
    <div className="grid w-full grid-cols-3 gap-2 md:grid-cols-4 md:gap-3">
      {boxes.map((box, index) => (
        <div
          key={index}
          className={twMerge(
            'h-20 whitespace-pre rounded-md bg-white px-2.5 py-3 text-[10px] font-semibold md:h-40 md:px-5 md:py-6 md:text-small20 min-[1025px]:whitespace-pre-line min-[1025px]:px-4 min-[1025px]:text-xsmall14 xl:text-xsmall16',
            box === '' && 'hidden md:invisible md:block',
          )}
        >
          {box}
        </div>
      ))}
    </div>
    {/* grid 양 옆에 회색 그라데이션 박스 */}
    <div className="absolute bottom-0 left-0 top-0 h-full w-40 bg-gradient-to-r from-neutral-90 to-transparent md:w-80 min-[1025px]:w-60" />
    <div className="absolute bottom-0 right-0 top-0 h-full w-40 bg-gradient-to-l from-neutral-90 to-transparent md:w-80 min-[1025px]:w-60" />
  </div>
);

export default QuestionBoxGrid;
