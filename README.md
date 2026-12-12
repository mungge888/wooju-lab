# 우주랩 (WOOJU LAB) · 랜딩페이지 제작 대행

소상공인·자영업자용 랜딩페이지 제작 랜딩. `index.html` 한 장 + Vercel 서버리스 함수 하나로 돌아갑니다.

- 라이브: https://wooju-lab.vercel.app/
- 문의: 010-8098-4007 (전화) · 카톡 1:1 상담 https://open.kakao.com/o/smnwc70i

## 구성

- 히어로: "매출을 만드는 랜딩페이지, 9.9만 원부터"
- 업종별 예시 4탭: 뷰티·피부·네일 / 렌트카·사고대차 / 휴대폰 성지·대리점 / 옷가게·쇼룸 — 각 카드의 `예시 사이트 보기` 버튼으로 `/demo/*` 라이브 샘플 연결
- 데모(샘플) 사이트: `/demo/beauty/` 우주뷰티(베이직) · `/demo/rentcar/` 우주렌트카(스탠다드) · `/demo/mobile/` 우주모바일(스탠다드) · `/demo/shop/` 우주쇼룸(프리미엄) — 문의/주문은 데모 토스트만 띄우고 외부로 전송하지 않습니다.
- 제작 비용: 베이직 9.9만 원 · 스탠다드 39만 원(인기) · 프리미엄 79만 원~ · 커스텀(하이엔드) 299만 원~
- 도메인·호스팅: 베이직·스탠다드는 **실비 별도**(연결 세팅만 대행) · 프리미엄·커스텀은 **도메인·호스팅 1년 무료 지원**. PG 수수료·서버 증설은 별도.
- 무료 견적 폼: `POST /api/inquiry` → 텔레그램 알림 → 접수 완료 모달
- 상담 동선: 전화(`tel:01080984007`), 카톡 1:1 오픈채팅(`https://open.kakao.com/o/smnwc70i`, 새 창)

## 문의 알림 (`api/inquiry.js`)

폼이 보내는 JSON:

```json
{ "industry": "뷰티/미용", "shop": "글로우뷰티", "phone": "010-1234-5678", "memo": "…", "plan": "스탠다드 (39만 원)" }
```

응답: 성공 `200 {"ok":true}` / 검증 실패 `400 {"ok":false,"error":"invalid","fields":{…}}` /
텔레그램 거부 `502 {"ok":false,"error":"send_failed","reason":"…"}`.

Vercel 프로젝트 환경변수(Production)로만 설정합니다. 토큰은 HTML·JS에 절대 넣지 않습니다.

| 키 | 값 |
|---|---|
| `WOOJULAB_BOT_TOKEN` | `@woojulab_bot` 봇 토큰 (Secret) |
| `WOOJULAB_CHAT_ID` | 알림 받을 텔레그램 chat_id (Config) — 값은 Vercel 설정에만 둡니다 |

> 봇은 먼저 말을 걸 수 없습니다. 알림 받을 계정이 `@woojulab_bot`을 열어 **시작(/start)** 을 눌러야
> `sendMessage`가 동작합니다. 그 전에는 Telegram이 `400 chat not found`를 돌려주고 함수는 `502`를 반환합니다.

## 수정 방법

- 문구·디자인: `index.html` 안의 `<style>` / 마크업 직접 수정
- 전화번호: `tel:01080984007` 링크와 표시 텍스트를 함께 바꾸기
- 카톡 링크: `https://open.kakao.com/o/smnwc70i` (상담 섹션·폼 안내·푸터·모바일 하단바)

## 로고

- `assets/logo-mark.png` — 헤더·히어로·푸터에 쓰는 W 마크(투명 PNG, #010414 배경 제거·트리밍). HTML 안에 base64로 인라인되어 있어 추가 요청이 없습니다.
- `assets/favicon.png` — 256px 다크 라운드 사각형 파비콘(탭 아이콘은 64px base64 인라인).
