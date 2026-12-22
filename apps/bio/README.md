# Let's Link in Bio (apps/bio)

직원이 링크 모음 페이지를 만들고 방문 통계를 보는 앱입니다.

## 로컬 실행

1. `apps/bio/.env.example` 을 `apps/bio/.env.local` 로 복사하고 로그인 계정과 서명 키를 채웁니다
2. 저장소 루트에서 `pnpm dev:bio` 를 실행하고 `http://localhost:3003/admin` 을 엽니다

DB 는 `apps/bio/local.db` 파일이며 테이블은 처음 접속할 때 만들어집니다.

## 배포

Vercel 프로젝트의 Root Directory 를 `apps/bio` 로 두고 `.env.example` 의 다섯 값을 넣습니다.
`TURSO_DATABASE_URL` 은 `libsql://` 로 시작하는 Turso 주소여야 합니다. Vercel 에서는 파일이 남지 않으므로 `file:` 주소를 쓰면 데이터가 사라집니다.

방문 국가와 도시는 Vercel 이 붙여 주는 헤더로 알아내므로 로컬에서는 `알 수 없음` 으로 기록됩니다.
이미지와 파일은 DB 에 저장하며 하나에 4MB 까지 올릴 수 있습니다.
