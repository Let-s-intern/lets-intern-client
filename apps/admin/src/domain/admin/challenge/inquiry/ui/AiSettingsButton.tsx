/**
 * 문의 AI 답변 설정 화면으로 가는 버튼 (LC-3690).
 *
 * 설정 화면은 별도 서버(lets-cs-mcp)에 있어 새 탭으로 연다.
 */
const AI_SETTINGS_URL = 'https://lets-cs-mcp.vercel.app/settings';

const AiSettingsButton = () => (
  <a
    href={AI_SETTINGS_URL}
    target="_blank"
    rel="noopener noreferrer"
    className="rounded-xxs border border-primary bg-white px-4 py-0.5 text-xsmall14 text-primary duration-200 hover:bg-primary-20 hover:font-semibold"
  >
    AI 답변 설정
  </a>
);

export default AiSettingsButton;
