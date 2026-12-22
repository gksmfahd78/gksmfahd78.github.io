# 동현의 개발일지

게임과 모바일 앱을 만들며 풀었던 문제와 대회 경험을 기록하는 개인 블로그입니다.

[블로그](https://gksmfahd78.github.io/) · [모든 글](https://gksmfahd78.github.io/posts/) · [프로젝트](https://gksmfahd78.github.io/projects/) · [소개](https://gksmfahd78.github.io/about/)

## 글 한 편 올리기

1. [새 글 작성](https://github.com/gksmfahd78/gksmfahd78.github.io/new/main/_posts)을 열고 파일 이름을 `YYYY-MM-DD-영문-제목.md` 형태로 입력합니다. 예를 들어 `2026-12-21-first-meetup.md`로 저장하면 주소는 `/posts/first-meetup/`입니다. 날짜가 달라도 주소가 겹치지 않게 영문 제목은 매번 다르게 씁니다.
2. 아래 양식이나 [대회 후기](docs/contest.md) · [프로젝트 기록](docs/project.md) 양식을 복사한 뒤 제목과 본문을 교체합니다.
3. `Commit changes`로 `main`에 저장합니다. [Pages 빌드](https://github.com/gksmfahd78/gksmfahd78.github.io/actions)가 끝나면 목록, 검색, 피드에 반영됩니다. 홈 맨 위에는 가장 최근 대회 후기가 올라옵니다. 그 아래에 다른 분류의 최신 글 여섯 편과 이전 대회 후기 네 편이 이어집니다.

```markdown
---
title: "작은 화면에서 메뉴를 다시 배치한 이유"
kind: "개발 노트"
description: "어떤 문제를 어떻게 해결했는지 한두 문장으로 소개합니다."
tags: ["프론트엔드", "모바일"]
---

첫 문단에 직접 겪은 상황을 적습니다.

## 처음 발견한 문제

## 바꾼 점과 확인한 결과
```

### 글에 덧붙일 수 있는 정보

- `kind`에 `대회 후기`, `프로젝트`, `개발 노트` 등을 적습니다. 새 분류도 목록에 자동으로 추가됩니다.
- `description`은 글 목록과 검색에서 쓰입니다. 본문 첫 문단은 제목만 읽은 독자도 이해할 수 있게 씁니다.
- 후속 글을 연결하려면 [이어서 읽기 목록](_data/reading.yml)에 현재 글의 영문 제목을 키로 적습니다. 그 아래 `slug`에는 연결할 글의 영문 제목을, `context`에는 두 글의 관계를 한 줄로 적습니다. 날짜와 확장자는 뺍니다. 지정하지 않으면 이전 글과 다음 글을 보여 줍니다.
- `cover`에 [삽화 폴더](assets/diary)의 이미지 경로를 씁니다. 예를 들어 `cover: "/assets/diary/ourroad.webp"`와 `alt: "강변을 따라가는 초록 버스"`를 머리말에 추가합니다. 표지를 생략하면 기본 일러스트가 사용됩니다. 글 안에는 `![설명](/assets/diary/파일명.png)`을 넣습니다.
- `repo: "ajoupj/OurRoad"`처럼 저장소를 지정하면 글 아래에 GitHub 링크가 붙습니다. [프로젝트 목록](_data/diary.yml)과 이름이 같으면 프로젝트 페이지에서도 해당 글로 연결됩니다.
- 보통은 파일명에 작성일을 씁니다. 과거 경험을 소급해 기록할 때는 파일명에 활동일을 쓰고 머리말에 `written: "2026-12-21"`처럼 실제 작성일을 따로 적습니다. 파일명에 배포일이나 커밋 날짜를 썼다면 `date_label: "배포일"` 또는 `date_label: "커밋일"`로 본문 상단에 표시할 수 있습니다.
- `published: false`는 사이트에서 글을 숨기지만 이 저장소의 파일은 공개됩니다. 비공개 초안이나 개인정보가 있는 사진은 올리기 전에 확인하세요.

## 사이트 구성

- [_posts](_posts)에서 글을 관리합니다. [소개](about/index.html)와 [프로젝트 목록](_data/diary.yml)은 각각 독립적으로 편집할 수 있습니다.
- [공통 화면](_layouts/default.html)과 [글 화면](_layouts/post.html)은 GitHub Pages의 Jekyll로 빌드됩니다. [스타일](assets/diary/journal.css)과 [검색 및 테마](assets/diary/journal.js)는 별도 번들 과정이 없습니다.
- 검색은 브라우저 안에서 처리합니다. `Ctrl + K` 또는 `⌘ + K`로 열고 `Esc`로 닫습니다. [Atom 피드](https://gksmfahd78.github.io/feed.xml)로도 구독할 수 있습니다.
- 로컬에서 확인하려면 Ruby와 Bundler 환경에서 `bundle install` 후 `bundle exec jekyll serve`를 실행합니다.

## 출처

대회 및 프로젝트 글은 공개 코드와 수상 기록을 바탕으로 작성했습니다. 표지는 AI로 제작한 삽화이며, 게임 글 본문의 캡처는 실제 프로젝트 화면입니다. [Pretendard](assets/diary/LICENSE.txt)의 글꼴 라이선스와 기존 템플릿의 [MIT 라이선스](LICENSE)를 함께 보관합니다.
