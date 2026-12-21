# 이동현의 개발 포트폴리오

[GitHub Pages](https://gksmfahd78.github.io/) · [개인 포트폴리오](https://leedonghyun.kr) · [GitHub 프로필](https://github.com/gksmfahd78) · [프로필 README](https://github.com/gksmfahd78/gksmfahd78)

게임잼에서 만든 열차 게임부터 게임 화면의 글자를 읽는 웹 도구, 터미널에서 쓰는 LLM 도구까지 작업 순서와 구현 내용을 모은 Jekyll 사이트입니다.

## 두 가지 순서로 읽기

**시간 순서로 보기** · [타임라인](_data/timeline.yml)은 2019년 앱잼에서 만든 Railroad, Discord 음성 도구, Once Human 기록장, AjouLLM CLI를 연도별로 소개합니다.

**구현 주제로 보기** · [대표 프로젝트 목록](_data/projects.yml)에는 합성 문서 데이터와 알고리즘 풀이도 함께 담았습니다. 게임 스크린샷을 기록으로 바꾸는 과정은 [Once Human 기록장](https://github.com/gksmfahd78/oncehuman-memeticnote), 3차원 종이 표면과 이미지 좌표의 관계는 [Doc3D Render](https://github.com/gksmfahd78/doc3d-render)에서 볼 수 있습니다.

## 사이트를 수정할 때

| 바꿀 내용 | 파일 |
| --- | --- |
| 소개 문구, 연락처, 표시할 섹션 | [_config.yml](_config.yml) |
| 언어, 프레임워크, 도구 | [언어](_data/skills-languages.yml) · [프레임워크](_data/skills-frameworks.yml) · [도구](_data/skills-tools.yml) |
| 타임라인과 프로젝트 표시 방식 | [타임라인 템플릿](_includes/section-timeline.html) · [프로젝트 템플릿](_includes/section-projects.html) |
| 첫 화면부터 푸터까지의 배치 | [기본 레이아웃](_layouts/default.html) |

직접 선정한 프로젝트와 GitHub에서 가져온 공개 저장소를 구분합니다. 공개 목록은 최근 푸시 순이며 포크, 보관한 저장소, 프로필 저장소는 제외합니다.

## 로컬 미리보기

Ruby와 Bundler가 있는 환경에서 저장소 루트의 [Gemfile](Gemfile)을 사용합니다.

```bash
bundle install
bundle exec jekyll serve
```

[로컬 사이트](http://localhost:4000)에서 프로젝트 카드와 링크를 확인합니다. `_config.yml`을 수정한 뒤에는 서버를 다시 시작합니다.

[Long Do](https://longpdo.github.io/)의 테마를 바탕으로 구성했습니다.
