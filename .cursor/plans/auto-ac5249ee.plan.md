<!-- ac5249ee-1497-4515-9305-dbf3d7c4e1e3 569b89ba-c6c2-4f0b-bd3d-66dcb12ce273 -->
# 자동 태그 생성 계획

## 1. 데이터 및 타입 확장

- `src/types/memo.ts`: `MemoFormData`(및 필요 시 전송용 타입)에 `autoGenerateTags?: boolean` 플래그를 추가해 폼 → API까지 의도를 전달합니다.
- Supabase `memos` 테이블이 `tags text[]`를 이미 사용하고 있는지 확인하고, 누락 시 SQL 마이그레이션(예: `ALTER TABLE memos ADD COLUMN tags text[] DEFAULT '{}'::text[]`)을 추가합니다.

## 2. Gemini 기반 태그 생성 서비스

- `src/lib/tagGenerator.ts`(신규) 또는 유사 위치에 Gemini 클라이언트를 재사용하는 헬퍼를 만들고, 메모 제목·본문을 받아 최대 N개의 태그 문자열 배열을 반환하도록 구현합니다.
- 기존 요약 라우트(`src/app/api/memos/summarize/route.ts`)와 동일한 `GEMINI_API_KEY`를 재활용하고, 프롬프트/후처리(소문자화, 공백 제거, 중복 제거, 2~20자 제한 등)를 정의합니다.

## 3. API 라우트 보강

- `src/app/api/memos/route.ts`(`POST`)와 `src/app/api/memos/[id]/route.ts`(`PATCH`)에서 `autoGenerateTags` 플래그를 읽어, true일 때 새 헬퍼를 호출해 태그를 생성하고 저장합니다.
- 자동 생성이 꺼져 있을 때는 기존 `tags` 필드를 그대로 사용하되, 값이 비어 있으면 빈 배열을 저장하도록 기본값을 명확히 합니다.
- 에러 처리: Gemini 호출 실패 시 사용자에게 명확한 오류를 반환하거나, 폴백으로 수동 태그를 유지하는 분기를 둡니다.

## 4. 메모 폼 UI 흐름 개선

- `src/components/MemoForm.tsx`: `autoTagging` 상태와 토글 버튼(예: "자동 태그 생성" on/off)을 추가하고, onSubmit 시 `autoGenerateTags`를 포함해 전달합니다. 자동 모드일 땐 태그 입력창을 비활성화하거나 안내 문구를 표시합니다.
- `src/hooks/useMemos.ts`: `createMemo`/`updateMemo`에서 새 플래그를 수용하고, 서버 응답의 태그를 그대로 스토어에 반영합니다.
- 필요 시 `src/app/page.tsx` 등에서 MemoForm에 새 prop이 필요하지 않은지 점검합니다.

## 5. 검증 및 문서화

- 수동/자동 두 경로 모두 메모 생성·수정이 정상 동작하는지 확인하고, 자동 생성 실패 시 사용자 경험(알림/재시도)을 테스트합니다.
- `README.md`나 관련 문서에 자동 태그 생성 기능과 필요한 환경 변수(`GEMINI_API_KEY`)를 간단히 추가합니다.

### To-dos

- [ ] 타입/DB 스키마에 auto 태그 플래그 반영
- [ ] Gemini 태그 생성 헬퍼 추가
- [ ] 메모 생성/수정 API에 자동 생성 로직
- [ ] MemoForm 토글과 훅 데이터 플로우 업데이트
- [ ] 동작 검증 및 README 갱신