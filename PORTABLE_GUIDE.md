# 삼천당제약 리서치 — 독립 실행 안내

전체 소스 제공일: 2026-12-09

## 이 파일 묶음에 포함된 것

기존 배포 소스의 HTML, CSS, JavaScript, 기업 분석 데이터 5종, 생성된 공개 데이터, SOTP/rNPV 계산기, 데이터 빌드·검증 스크립트, 11개 계산 테스트, 업데이트 가이드와 기존 검증 기록이 들어 있습니다. 프로그램 코드는 원본 커밋과 동일합니다. 이 안내서·출처 확인표·전달 검증 기록·체크섬만 별도로 추가했습니다.

ChatGPT 계정, Sites 호스팅, API 키, 데이터베이스, npm 패키지 설치 없이 웹사이트를 실행할 수 있습니다. 외부 원문 링크를 열 때는 인터넷 연결이 필요합니다.

## 1. 가장 빠른 실행

ZIP을 풀면 `scd-research` 폴더가 나옵니다. 터미널에서 이 폴더로 이동하세요.

### Ubuntu / Linux / macOS (Python 3 설치 환경)

```bash
cd scd-research
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

### Windows (Python Launcher 설치 환경)

```powershell
cd scd-research
py -3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

브라우저에서 **http://127.0.0.1:8000/** 을 엽니다. 종료할 때는 서버를 실행한 터미널에서 `Ctrl+C`를 누릅니다. Python 실행 명령이 없다는 오류가 나면 Python 3 설치 여부를 확인하세요. 이미 설치된 다른 정적 웹서버로 `dist` 폴더를 서비스해도 됩니다.

`index.html`을 더블클릭해 `file://`로 여는 방식은 지원하지 않습니다. ES 모듈과 JSON을 읽으므로 위처럼 HTTP 주소로 실행해야 합니다.

## 2. 소스 구조

| 경로 | 역할 |
|---|---|
| `dist/index.html` | 사이트 HTML 진입점 |
| `dist/app.js` | 10개 화면, 검색·필터·저장·내보내기 |
| `dist/styles.css` | PC·태블릿·모바일 스타일 |
| `dist/model.js` | SOTP·rNPV·희석·민감도 계산 |
| `dist/data/research.json` | 웹사이트가 읽는 통합 데이터 |
| `data/company.json` | 기업·사업·해자·위험 |
| `data/pipeline.json` | 파이프라인·임상·특허·변경 이력 |
| `data/global.json` | 지역별 사업 단계·가격·경쟁 자료 |
| `data/finance.json` | 재무·계약·주식 수·순차입금 |
| `data/editorial.json` | 시세·기준일·편집 정보 |
| `scripts/build-data.mjs` | 데이터 5종을 통합 데이터로 생성 |
| `scripts/validate.mjs` | 출처·숫자·기간·단계 정합성 검사 |
| `tests/model.test.mjs` | 계산 로직 테스트 |
| `dist/UPDATE_GUIDE.md` | 자료 갱신 절차와 계산 원칙 |
| `research/` | 참고 사이트 검토와 기존 검증 기록 |
| `SOURCE_PROVENANCE.json` | 원본 커밋·파일별 SHA-256·배포본 일치 기록 |
| `EXPORT_VERIFICATION.md` | 이번 ZIP 전달을 위한 별도 검증 기록 |
| `SHA256SUMS.txt` | 전달 파일 무결성 체크섬 |

## 3. 자료 수정과 검증

정적 사이트를 보는 데 Node.js는 필요하지 않습니다. 원본 데이터를 수정·재생성하거나 테스트를 실행하려면 Node.js를 사용합니다. 이번 전달 검증에 사용한 정확한 버전은 `EXPORT_VERIFICATION.md`에 기록했습니다. 별도 npm 설치 의존성은 없습니다.

프로젝트 루트에서 다음 순서로 실행합니다.

```bash
node scripts/build-data.mjs
node scripts/validate.mjs
node --test tests/model.test.mjs
```

원본 `package.json`의 명령을 사용하려면 `npm run check`, `npm test`도 가능합니다. 데이터 수정은 `data/*.json`에서 시작하고 빌드 스크립트를 실행하세요. 화면에 직접 작성된 설명과 기준일 문구도 변경 내용과 함께 확인해야 합니다. 데이터만 바꾸면 모든 설명이 자동 갱신된다고 가정하면 안 됩니다.

## 4. 독립 호스팅

배포 대상은 **`dist` 폴더의 내용**입니다. 정적 파일을 제공할 수 있는 웹서버나 정적 호스팅에서 사용할 수 있습니다. 화면 이동은 `#overview`, `#valuation` 같은 해시 주소를 사용하므로 화면마다 서버 라우트를 만들 필요가 없습니다.

개인 PC 실행용 Python 명령은 로컬 주소에만 바인딩합니다. Ubuntu 서버에서 외부에 서비스하려면 기존 Nginx·Caddy·Apache 등 정적 웹서버의 문서 루트에 `dist` 내용을 연결하고 도메인·HTTPS·접근 범위를 해당 서버에서 설정하세요. 제공 소스에는 로그인 기능이 없으므로 배포 환경에서 공개 범위를 결정합니다. 기존 ChatGPT 사이트의 로그인 화면은 이 프로그램 코드의 기능이 아니며, 이 독립 코드에서는 필요하지 않습니다.

Git 저장소에 올릴 때에는 ZIP 안의 프로젝트 파일을 사용하면 됩니다. 기존 저장소의 인증 정보나 플랫폼 전용 연결 정보는 포함하지 않았습니다.

## 5. 데이터·저장 범위

- 기업 자료와 시세는 **2026-12-09 기준 수동 검증 스냅샷**입니다. 이번 소스 전달을 위해 기업 자료를 새로 조사하거나 갱신한 것은 아닙니다.
- 실제 판매 수량·비공개 정산액 등 미확인 값은 그대로 남아 있습니다.
- 가치평가 프리셋은 예시 가정이며, 회사 전망이나 확정 목표주가가 아닙니다.
- 사용자 시나리오·체크리스트·메모는 현재 브라우저의 `localStorage`에 저장됩니다. 서버 데이터베이스와 동기화되지 않습니다.
- 기존 배포 주소와 로컬 주소는 서로 다른 저장 공간입니다. 기존 가정은 원래 사이트에서 JSON으로 내보낸 뒤 로컬 사이트에서 불러오세요. 개인 메모는 필요하면 별도로 복사해야 합니다.
- 최신 Chrome·Edge·Firefox·Safari 등 ES 모듈, fetch, structuredClone, dialog를 지원하는 브라우저가 필요합니다.

## 6. 원본 보존

기존 소스 커밋의 파일 21개 중 플랫폼 전용 `.openai/hosting.json` 1개를 제외한 **20개를 그대로 보존**했습니다. Git 내부 정보와 인증 토큰, 조사 중 임시 원문 다운로드는 포함하지 않았습니다. 원본과 동일한 파일 목록과 해시는 `SOURCE_PROVENANCE.json`에 있습니다.

이 압축 파일은 프로그램 전체 소스와 실행용 데이터를 포함합니다. README만 담긴 파일이 아닙니다.
