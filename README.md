# SCD Research — 삼천당제약 투자 리서치

공시·정부·규제기관·파트너 원문과 계산 가정을 구분한 한국어 투자 대시보드. 2026-12-09 검증본.

## 실행

빌드와 의존성 설치가 필요 없는 HTML/CSS/ES module 사이트입니다. 정적 웹서버에서 `dist/`를 서비스합니다.

```sh
node scripts/build-data.mjs
node scripts/validate.mjs
node --test tests/model.test.mjs
python -m http.server 8000 --directory dist
```

## 구조와 기능

10개 리서치 화면: 종합 현황, 기업·해자, 파이프라인, 글로벌 진행, 판매·경쟁, 계약·재무, 가치평가, 임상·특허, 이벤트·메모, 근거·업데이트. 국가·출처·파이프라인 검색과 필터, 출처 상세, CSV/JSON 내보내기, 시나리오 저장·불러오기, SOTP/rNPV 민감도, 모바일 메뉴와 표 스크롤, 인쇄 지원.

자료와 버전 업데이트는 [UPDATE_GUIDE](dist/UPDATE_GUIDE.md)를 따릅니다. `research/`의 원문 다운로드와 중간 조사 파일은 배포·소스 동기화에서 제외합니다. 검증한 구조화 데이터만 `data/`와 `dist/data/`에 저장합니다.

## 사실과 가정

시세·재무·임상·계약은 출처와 날짜가 붙은 수동 검증 스냅샷입니다. 자동 수집·자동 갱신·실시간 시세는 구현하지 않았습니다. 비공개 판매 수량과 조건은 null/unknown입니다. 가치평가의 세 프리셋은 예시이며 실제 계약의 수익배분율이나 목표주가로 해석하지 않습니다.
