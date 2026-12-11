import { AiChatJobLink, AiChatRoom } from '../types/aiChat';

/** 답변 말풍선 아래 작은 톡방 카드와 오공고 채용공고 링크. 상품 카드 패널과 따로 둔다 */
const AnswerLinks = ({
  room,
  jobLink,
  onRoomClick,
  onJobLinkClick,
}: {
  room: AiChatRoom | null;
  jobLink: AiChatJobLink | null;
  onRoomClick: (room: AiChatRoom) => void;
  onJobLinkClick: (jobLink: AiChatJobLink) => void;
}) => {
  if (!room && !jobLink) return null;

  return (
    <div className="flex flex-col items-start gap-2 pl-9">
      {room && (
        <a
          href={room.link}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onRoomClick(room)}
          className="flex w-full max-w-[360px] items-center gap-2.5 rounded-md border border-primary-15 bg-white px-3 py-2.5"
        >
          <img
            src="/icons/kakao-circle.svg"
            alt=""
            aria-hidden
            className="h-7 w-7 shrink-0"
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-xsmall14 font-semibold text-neutral-0">
              {room.name}
            </span>
            <span className="truncate text-xxsmall12 text-neutral-40">
              {room.subtitle}
            </span>
          </span>
          <span className="shrink-0 text-xxsmall12 font-semibold text-primary">
            톡방 들어가기
          </span>
        </a>
      )}
      {jobLink && (
        <a
          href={jobLink.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onJobLinkClick(jobLink)}
          className="text-xsmall14 font-medium text-primary underline underline-offset-2"
        >
          오공고에서 {jobLink.company} 채용공고 보기
        </a>
      )}
    </div>
  );
};

export default AnswerLinks;
