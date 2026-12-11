import { AiChatJobLink, AiChatOgonggoSite, AiChatRoom } from '../types/aiChat';
import KakaoRoomCard from './KakaoRoomCard';
import OgonggoJobCard from './OgonggoJobCard';
import OgonggoSiteCard from './OgonggoSiteCard';

/** 답변 말풍선 아래 오공고 카드(그 회사 공고 또는 첫 화면)와, 추천 패널이 없는 답변의 톡방 카드 */
const AnswerLinks = ({
  room,
  jobLink,
  ogonggoSite,
  onRoomClick,
  onJobLinkClick,
  onOgonggoSiteClick,
}: {
  room: AiChatRoom | null;
  jobLink: AiChatJobLink | null;
  ogonggoSite: AiChatOgonggoSite | null;
  onRoomClick: (room: AiChatRoom) => void;
  onJobLinkClick: (
    jobLink: AiChatJobLink,
    href: string,
    position: number,
  ) => void;
  onOgonggoSiteClick: (
    site: AiChatOgonggoSite,
    href: string,
    position: number,
  ) => void;
}) => {
  if (!room && !jobLink && !ogonggoSite) return null;

  return (
    <div className="flex flex-col items-start gap-2 pl-9">
      {ogonggoSite && (
        <OgonggoSiteCard site={ogonggoSite} onClick={onOgonggoSiteClick} />
      )}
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
