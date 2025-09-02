# 테스트 게시판 (Static HTML)

파란~하늘색 톤의 깔끔한 **다중 HTML** 데모입니다. 서버 없이 `localStorage`로만 동작하며, 사용자관리/게시판/Todo **CRUD + 페이징 + 권한(사용자·관리자)** 를 포함합니다.

## 실행 방법
1. 압축을 해제하고 폴더를 연다.
2. `index.html`을 브라우저로 직접 연다 (더블클릭).
   - *로컬 파일에서 동작하도록 모든 링크를 상대경로로 구성했습니다.*

## 로그인 시드
- 관리자: **admin / admin123**
- 사용자: **user1 / user123**

## 폴더 구조
```
assets/
  css/style.css
  js/{common.js, storage.js, auth.js}
users/{list.html, form.html}
board/{list.html, form.html, view.html}
todos/{list.html}
index.html
```

## 권한 정책
- **사용자**: 로그인 시 게시글 작성 가능
- **관리자**: 사용자 관리 페이지 접근, 모든 글/사용자 삭제 가능

## 브라우저 저장소 초기화
테스트 데이터를 초기화하려면 개발자 도구에서 `localStorage.clear()` 실행 후 페이지 새로고침.

## 확장 아이디어
- 댓글/파일첨부
- 서버(API) 연동 (Spring Boot 등)
- 다크 모드 / i18n
