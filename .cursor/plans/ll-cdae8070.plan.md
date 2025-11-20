<!-- cdae8070-b4e9-4e0b-b8c0-3004869a481c 66e6d2fb-5980-4117-aa7a-fbb90dede958 -->
# LLM Memo Summary

## 개요

- 메모 상세 보기에서 Gemini 모델(gemini-2.0-flash-001)을 호출해 요약을 생성하고, Context7 `/googleapis/js-genai` 문서의 `GoogleGenAI` 사용 예시처럼 서버 라우트에서 SDK를 초기화합니다.
- API 키는 `.env.example`에 정의하고 Next.js 서버 환경 변수로만 사용합니다.

## 구현 단계

1. **의존성 & 환경 변수**  

- `package.json`에 `@googleapis/js-genai` 추가 후 `.env.example`에 `GEMINI_API_KEY` 항목 문서화.

2. **요약 API 라우트**  

- `src/app/api/memos/summarize/route.ts` 생성, `POST` 요청에서 메모 콘텐츠와 제목을 받아 Context7 문서 예시대로 `GoogleGenAI` 인스턴스를 만들고 `models.generateContent`를 `gemini-2.0-flash-001`로 호출, 에러 처리 포함.

3. **UI 통합**  

- `src/components/MemoViewer.tsx`에 요약 상태/에러/로딩 UI 추가, "요약 생성" 버튼으로 위 API 호출, 응답 요약을 표시하고 실패 시 안내 문구 노출.

## Todos

- deps-env: SDK 의존성 및 `.env.example` 추가
- api-route: 요약 API 라우트 구현
- viewer-ui: MemoViewer에 요약 버튼·상태 UI 연동

### To-dos

- [ ] SDK 의존성 및 .env.example 추가
- [ ] LLM 요약 API 라우트 구현
- [ ] MemoViewer 요약 버튼·상태 UI