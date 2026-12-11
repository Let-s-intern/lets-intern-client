import { AiChatJobLink, AiChatRoom } from '../types/aiChat';
import KakaoRoomCard from './KakaoRoomCard';
import OgonggoJobCard from './OgonggoJobCard';

/** 답변 말풍선 아래 오공고 채용공고 카드와, 추천 패널이 없는 답변의 톡방 카드 */
const AnswerLinks = ({
  room,
  jobLink,
  onRoomClick,
  onJobLinkClick,
}: {
  room: AiChatRoom | null;
  jobLink: AiChatJobLink | null;
  onRoomClick: (room: AiChatRoom) => void;
  onJobLinkClick: (
    jobLink: AiChatJobLink,
    href: string,
    position: number,
  ) => void;
}) => {
  if (!room && !jobLink) return null;

  return (
    <div className="flex flex-col items-start gap-2 pl-9">
      {room && (
        <div className="w-full max-w-[400px]">
          <KakaoRoomCard room={room} onClick={onRoomClick} />
        </div>
      )}
      {jobLink && <OgonggoJobCard jobLink={jobLink} onClick={onJobLinkClick} />}
    </div>
  );
};

export default AnswerLinks;
