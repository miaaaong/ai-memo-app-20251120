<!-- 5f4d4f20-8f43-4cb4-b6cc-7f49683a3a1a a4e46dfd-0fdc-4031-8ab4-739b9bc53ac3 -->
# Markdown Editor Upgrade Plan

1. 준비 작업

- `package.json`에 `@uiw/react-md-editor`와 미리보기 의존성(`@uiw/react-markdown-preview`) 추가 후 `package-lock.json`을 업데이트합니다.
- `src/app/globals.css`(또는 공용 스타일 엔트리)에 라이브러리에서 요구하는 기본 CSS(`@uiw/react-md-editor/dist/mdeditor.css`, `@uiw/react-markdown-preview/dist/markdown.css`)를 임포트해 편집기/프리뷰 기본 스타일을 활성화합니다.
- 참고: 공식 README 예제는 `preview` prop으로 편집 모드를 제어합니다(`preview="edit"` 사용 예시). 여기서는 `preview="live"`로 설정해 편집기-프리뷰 동시 표시를 구성합니다.

2. `MemoForm` 편집 UI 교체 (`src/components/MemoForm.tsx`)

- 기존 `<textarea>`를 `MDEditor`로 교체하고, 상태는 `formData.content`와 연결합니다.
- `preview="live"`를 기본으로 두고, 에디터 컨테이너에 배경/테두리 스타일을 맞춰 전체 폼 톤과 자연스럽게 통합합니다.
- 고정 높이, placeholder, required 처리 등 기존 UX 요건을 반영하고, 태그 로직 등 나머지 폼 동작과의 결합을 유지합니다.

3. 메모 상세 뷰어 마크다운 렌더링 (`src/components/MemoViewer.tsx`)

- plain text를 `MDEditor.Markdown` 또는 `@uiw/react-markdown-preview`로 교체해 저장된 메모를 동일한 마크다운 규칙으로 표시합니다.
- 래퍼에 `whitespace` 제어 및 색상/여백 스타일을 적용해 기존 카드형 UI를 유지하면서 마크다운 타이포를 위한 기본 스타일을 제공하고, 긴 콘텐츠에서도 overflow를 제어합니다.

4. 동작 검증

- 신규/편집 모달 모두에서 실시간 미리보기가 동작하는지, `MemoViewer`가 올바르게 마크다운을 렌더링하는지 수동 시나리오(메모 생성→저장→보기→편집)로 확인합니다.
- 필요 시 기본 markdown 샘플(헤더, 리스트, 코드)을 사용해 서식 적용 결과를 검증합니다.

### To-dos

- [ ] MDEditor 의존성과 CSS 임포트 추가
- [ ] MemoForm에 라이브 미리보기 지원 마크다운 편집기 적용
- [ ] MemoViewer에서 저장된 마크다운 렌더링