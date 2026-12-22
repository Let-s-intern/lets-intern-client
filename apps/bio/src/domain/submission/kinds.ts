export const SUBMISSION_KINDS = [
  { id: 'proposal', name: '협업제안' },
  { id: 'inquiry', name: '문의' },
  { id: 'file', name: '파일공유' },
  { id: 'customer', name: '고객정보' },
  { id: 'guestbook', name: '방명록' },
  { id: 'subscribe', name: '구독' },
] as const;

export type SubmissionKind = (typeof SUBMISSION_KINDS)[number]['id'];

export interface Submission {
  id: string;
  kind: SubmissionKind;
  item: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  marketing: boolean;
  reply: string;
  createdAt: number;
}
