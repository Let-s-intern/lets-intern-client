import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from 'node:crypto';

const keyOf = (secret: string) => createHash('sha256').update(secret).digest();

/** DB 에 넣기 전에 암호화한다. 결과는 iv, 인증 태그, 본문을 이어 붙인 base64 다. */
export function encrypt(text: string, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyOf(secret), iv);
  const body = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64');
}

/** 서명 키가 바뀌었거나 값이 손상됐으면 빈 문자열을 돌려준다. */
export function decrypt(value: string, secret: string): string {
  try {
    const data = Buffer.from(value, 'base64');
    const decipher = createDecipheriv(
      'aes-256-gcm',
      keyOf(secret),
      data.subarray(0, 12),
    );
    decipher.setAuthTag(data.subarray(12, 28));
    return (
      decipher.update(data.subarray(28), undefined, 'utf8') +
      decipher.final('utf8')
    );
  } catch {
    return '';
  }
}
