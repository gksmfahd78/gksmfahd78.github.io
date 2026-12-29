---
layout: project
project: three-line-news
nav: projects
title: 3분-뉴스(3줄 요약 뉴스)
category: 웹 · 카카오톡 뉴스 요약 서비스
cover: /assets/diary/news-desktop.png
alt: 고양이 배너 아래 검색창과 주요 기사가 보이는 3분-뉴스 PC 첫 화면
description: 2019년 단국대학교 소확행 해커톤에서 만든 뉴스 요약 서비스입니다. 웹에서 제목으로 뉴스를 찾거나 카카오톡으로 주요 기사의 요약을 받아볼 수 있습니다.
---

**3분-뉴스**는 주요 기사의 핵심을 세 줄로 추려 웹과 카카오톡으로 전하는 서비스입니다. 2019년 단국대학교 소확행 해커톤에서 네 명이 함께 만들었습니다.

[시연 영상](https://youtu.be/XbJwVf-J9js) · [발표 자료(PPTX)](https://github.com/kbs4674/news-summary/blob/master/public/PPT_8_Team.pptx) · [팀 저장소](https://github.com/kbs4674/news-summary)

<figure class="news-screens">
{% include project-image.html src=page.cover alt=page.alt eager="yes" %}
{% include project-image.html src="/assets/diary/news-mobile.jpg" alt="귀차나 뉴스 탭에 기사 사진과 제목, 요약을 세로로 배치한 모바일 화면" %}
<figcaption>발표 자료 7쪽에 실린 PC와 모바일 화면입니다. 두 화면에서 같은 기사를 열었습니다.</figcaption>
</figure>

## 제목을 검색하고 원문까지 읽기

첫 화면의 ‘귀차나 뉴스’ 탭에는 최근에 수집한 기사를 먼저 띄웠습니다. 검색창에 단어를 넣으면 제목에 그 단어가 들어간 기사만 모아 보여 줬습니다. 요약을 읽다가 뒷이야기가 궁금하면 ‘자세히 보기’를 눌러 원문으로 넘어갈 수 있었습니다.

<figure>
{% include project-image.html src="/assets/diary/news-search.png" alt="검색 결과에 기사 사진과 제목, 요약문, 날짜, 자세히 보기 링크가 나란히 놓인 화면" %}
<figcaption>2019년 6월 1일 발표 자료에 실린 검색 결과입니다.</figcaption>
</figure>

## 카카오톡에서도 읽을 수 있게

사이트를 열지 않고도 주요 뉴스를 읽을 수 있게 카카오톡 봇을 붙였습니다. 채팅방에서 뉴스를 요청하면 봇이 기사 제목과 요약을 답장으로 보내는 방식입니다.

웹과 봇은 같은 요약문을 사용했습니다. Rails에서 네이버 주요 기사의 본문을 가져와 외부 요약 서비스에 보내고, 돌려받은 결과를 원문 주소와 함께 저장했습니다. [카카오톡 봇](https://github.com/kbs4674/news-summary/blob/master/KAKAO-BOT/kakao-bot.js#L21-L28)은 [서버가 보내 준 기사 목록](https://github.com/kbs4674/news-summary/blob/master/app/controllers/homes_controller.rb#L19-L22)을 읽어 채팅에 맞게 항목 이름을 바꿨습니다.
