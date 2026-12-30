# 동현의 개발일지

회사에서 문서와 글자를 인식하는 소프트웨어를 만들고, 퇴근 후에는 게임과 앱을 만듭니다. 직접 해 본 실험과 대회 이야기를 이곳에 기록합니다.

[블로그](https://gksmfahd78.github.io/) · [모든 글](https://gksmfahd78.github.io/posts/) · [회고록](https://gksmfahd78.github.io/retrospectives/) · [프로젝트 소개](https://gksmfahd78.github.io/projects/) · [수상 기록](https://gksmfahd78.github.io/awards/) · [소개](https://gksmfahd78.github.io/about/)

## 글 한 편 올리기

1. [새 글 작성](https://github.com/gksmfahd78/gksmfahd78.github.io/new/main/_posts)을 열고 파일 이름을 `YYYY-MM-DD-영문-제목.md` 형태로 입력합니다. 예를 들어 `2026-12-21-first-meetup.md`로 저장하면 주소는 `/posts/first-meetup/`입니다. 날짜가 달라도 주소가 겹치지 않게 영문 제목은 매번 다르게 씁니다.
2. 아래 양식이나 [대회 회고록](docs/contest.md) · [프로젝트 개발기](docs/project.md) 양식을 복사한 뒤 제목과 본문을 교체합니다.
3. `Commit changes`로 `main`에 저장합니다. [Pages 빌드](https://github.com/gksmfahd78/gksmfahd78.github.io/actions)가 끝나면 목록, 검색, 피드에 반영됩니다. 홈 맨 위에는 가장 최근 대회 회고가 올라옵니다. 그 아래에 다른 분류의 최신 글 여섯 편과 이전 회고 다섯 편이 이어집니다.

```markdown
---
title: "작은 화면에서 메뉴를 다시 배치한 이유"
kind: "개발 노트"
topic: "웹·앱"
description: "어떤 문제를 어떻게 해결했는지 한두 문장으로 소개합니다."
tags: ["프론트엔드", "모바일"]
---

첫 문단에 직접 겪은 상황을 적습니다.

## 처음 발견한 문제

## 바꾼 점과 확인한 결과
```

### 글에 덧붙일 수 있는 정보

- `kind`에 `대회 후기`를 쓰면 블로그에는 ‘회고록’으로, `프로젝트`를 쓰면 ‘개발기’로 표시됩니다. `실무 노트`와 `개발 노트`는 이름 그대로 표시됩니다.
- `topic`은 홈에서 최근 글을 골라 볼 때 쓰는 주제입니다. `영상 처리`, `게임`, `웹·앱`, `도구·실험` 중 하나를 적습니다. 주제를 생략한 새 글은 ‘전체’에서 볼 수 있습니다.
- 대회 회고록에 `teaser`를 쓰면 홈 맨 위에 소개 문구로 표시합니다. 생략하면 `description`을 사용합니다. 수상 기록이 없는 대회는 `home_event`에 대회 이름을 적으면 홈의 회고록 목록에 표시됩니다.
- `description`은 글 목록과 검색에서 쓰입니다. 본문 첫 문단은 제목만 읽은 독자도 이해할 수 있게 씁니다.
- 후속 글을 연결하려면 [이어서 읽기 목록](_data/reading.yml)에 현재 글의 영문 제목을 키로 적습니다. 그 아래 `slug`에는 연결할 글의 영문 제목을, `context`에는 두 글의 관계를 한 줄로 적습니다. 날짜와 확장자는 뺍니다. 지정하지 않으면 이전 글과 다음 글을 보여 줍니다.
- 글 목록과 제목 옆, 링크 미리보기에 표지를 쓰려면 `cover`에 `/assets/diary/파일명.webp`, `alt`에 그림 설명을 적습니다. 본문에 같은 이미지를 넣으면 제목 옆에서는 생략됩니다. 표지 없이도 발행할 수 있습니다.
- `repo: "ajoupj/OurRoad"`처럼 저장소를 지정하면 글 아래에 GitHub 링크가 붙습니다. [프로젝트 목록](_data/diary.yml)과 이름이 같으면 프로젝트 페이지에서도 해당 글로 연결됩니다.
- 보통은 파일명에 작성일을 씁니다. 과거 경험을 소급해 기록할 때는 파일명에 활동일을 쓰고 머리말에 `written: "2026-12-21"`처럼 실제 작성일을 따로 적습니다. 파일명에 배포일이나 커밋 날짜를 썼다면 `date_label: "배포일"` 또는 `date_label: "커밋일"`로 본문 상단에 표시할 수 있습니다.
- `published: false`는 사이트에서 글을 숨기지만 이 저장소의 파일은 공개됩니다. 비공개 초안이나 개인정보가 있는 사진은 올리기 전에 확인하세요.

## 대회 기록 연결하기

- [회고록](_posts)에는 대회에서 겪은 일과 선택한 이유를 씁니다. `kind: 대회 후기`로 저장하면 수상 여부와 관계없이 회고록 목록에 올라옵니다.
- [프로젝트 목록](_data/diary.yml)에 작품명과 기능 설명을 적습니다. 별도 소개 페이지가 필요하면 `slug`를 정하고 [3분-뉴스 소개](projects/three-line-news/index.md)처럼 `projects/영문이름/index.md`를 만듭니다. 폴더명과 머리말의 `project` 값은 `slug`와 맞춥니다. 공개 코드가 없으면 `repo`는 생략합니다.
- 프로젝트 사진은 `assets/diary/`에 넣고 목록의 `images`에 `file`과 `alt`를 한 쌍씩 적습니다. 여러 장은 나란히 표시합니다. `caption`으로 설명을 붙일 수 있습니다. `images`를 생략하면 같은 저장소를 다룬 최근 글의 표지를 사용합니다.
- [수상 기록](_data/awards.yml)은 수상한 작품만 추가합니다. `project`에는 작품의 `slug`를, `article`에는 회고록 주소를 씁니다. 팀 사진을 함께 올리려면 `assets/diary/award-아이디.webp`의 아이디를 `id`와 맞추고 `alt`, `width`, `height`를 적습니다. 다른 확장자는 `photo_ext`에, 현장 사진처럼 별도 설명이 필요하면 `photo_label`에 적습니다.

프로젝트 목록의 `field`에는 분야를 적습니다. 현재 분류는 `웹·앱`, `게임`, `도구`, `영상·AI`입니다. 팀 구성은 `team`, 직접 맡은 일은 `role`, 확인한 결과는 `result`에 적습니다. 확인할 수 없는 항목은 생략합니다.

수상작 소개 페이지는 소개 문구를 `summary`에, 바로가기를 `sections`에 적습니다. 개발 노트를 모으려면 목록의 `series`와 회고록의 `development`에 같은 묶음 제목을 적습니다. 각 개발 노트에는 소개 페이지의 `project` 값과 목록에 보일 `subject`, 순서인 `part`를 지정합니다.

## 사이트 구성

- [_posts](_posts)에서 글을 관리합니다. [소개](about/index.html)와 [프로젝트 목록](_data/diary.yml)은 각각 독립적으로 편집할 수 있습니다.
- [공통 화면](_layouts/default.html)과 [글 화면](_layouts/post.html)은 GitHub Pages의 Jekyll로 빌드됩니다. [스타일](assets/diary/journal.css)과 [검색 및 테마](assets/diary/journal.js)는 별도 번들 과정이 없습니다.
- [홈](index.html)에서만 [홈 전용 스타일](assets/diary/home.css)과 [주제 필터](assets/diary/home.js)를 불러옵니다. 기존 글의 주제는 홈 파일 맨 위의 `topics`에서 관리하며, 글에 직접 쓴 `topic`이 우선합니다.
- 검색은 브라우저 안에서 처리합니다. `Ctrl + K` 또는 `⌘ + K`로 열고 `Esc`로 닫습니다. [Atom 피드](https://gksmfahd78.github.io/feed.xml)로도 구독할 수 있습니다.
- 로컬에서 확인하려면 Ruby와 Bundler 환경에서 `bundle install` 후 `bundle exec jekyll serve`를 실행합니다.

## 출처

[문서 보정 실험](_includes/document-demo.html)에는 설명용으로 만든 가상의 영화표를 사용했습니다. 모서리를 옮길 때 [브라우저에서 계산하는 변환](assets/diary/document-demo.js)은 원근 보정의 원리를 보여 주는 예시입니다.

[황새의 점프 판정](https://gksmfahd78.github.io/posts/stork-cliff/#experiment)과 [객차의 적 배치](https://gksmfahd78.github.io/posts/railroad-spawn/#experiment)는 원본 코드의 동작을 고정된 입력으로 설명하는 예제입니다. 각 회고록에는 게임잼에서 했던 작업을, 개발 노트에는 조건을 바꿨을 때의 결과와 코드 출처를 적었습니다.

[모두의 길 소개](projects/ourroad/index.md)에는 앱 화면 네 장과 [시연 영상](assets/diary/ourroad-demo.mp4)을 실었습니다. 동영상은 웹 재생용 H.264로 변환했고, 시연과 무관한 휴대폰 알림은 같은 장면의 앱 상단으로 가렸습니다. 영상을 교체하면 [한국어 자막](assets/diary/ourroad-demo.ko.vtt)과 소개 페이지의 구간별 재생 시간도 함께 확인합니다.

3분-뉴스의 검색 결과와 PC·모바일 화면은 [당시 발표 자료](https://github.com/kbs4674/news-summary/blob/master/public/PPT_8_Team.pptx) 6~7쪽에 실린 캡처입니다. [서비스 흐름도](https://github.com/kbs4674/news-summary/blob/master/public/work_process.png)와 [시연 영상](https://youtu.be/XbJwVf-J9js)은 팀 저장소에 남아 있습니다.

대회 및 프로젝트 글은 공개 코드와 수상 기록을 바탕으로 작성했습니다. 표지에는 AI 삽화와 직접 그린 도식을 사용합니다. 수상 사진은 직접 참여한 대회에서 찍었고, 게임 소개와 본문에는 실제 실행 화면을 실었습니다. [Pretendard](assets/diary/LICENSE.txt)의 글꼴 라이선스와 기존 템플릿의 [MIT 라이선스](LICENSE)를 함께 보관합니다.

[모두의 길 개발 노트](https://gksmfahd78.github.io/projects/ourroad/#development)는 각 글의 `part` 순서로 정렬합니다. 토지피복 글의 도식은 표본 추출 원리를 설명하는 예시입니다. 구간별 막대그래프에는 [수원 공개 보행망 자료](https://github.com/ajoupj/OurRoad/tree/95ba92bb08c6e964f80022c24a595985c13b1165/apps/mobile/assets/offline)를 사용했습니다. 도보 경로와 버스 위치 실험은 테스트용 지도에서 작동합니다.

프로젝트 목록의 지문 확인 화면 세 장은 [FIDO 해커톤 팀의 초기 시안](https://github.com/lattemariadb/android-prototype/tree/16da7a430a297ad5b5235eafa40fd0da2cc230ac)입니다. 딥러닝 실습 그림은 [XOR 진리표와 그래프](https://github.com/gksmfahd78/deep-learning-study/blob/master/ch10/img/xorgraphandxorgate.png)를 사용했습니다. PUBG Total의 도식은 [세 명을 차례로 조회한 예시](_posts/2026-12-21-pubg-three-names.md)를 바탕으로 그렸습니다.
