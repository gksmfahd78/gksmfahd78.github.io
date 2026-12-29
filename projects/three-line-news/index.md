---
layout: project
project: three-line-news
nav: projects
title: 3분-뉴스(3줄 요약 뉴스)
category: 웹 · 카카오톡 뉴스 요약 서비스
summary: 긴 뉴스에서 핵심만 세 항목으로 추려 보여 주는 서비스입니다. 웹에서 관심 있는 기사를 검색하거나 카카오톡으로 주요 뉴스를 받아 볼 수 있습니다.
sections:
  - {id: screens, label: PC와 모바일}
  - {id: search, label: 기사 검색}
  - {id: bot, label: 카카오톡 봇}
cover: /assets/diary/news-desktop.png
alt: 고양이 배너 아래 검색창과 주요 기사가 보이는 3분-뉴스 PC 첫 화면
description: 2019년 단국대학교 소확행 해커톤에서 만든 뉴스 요약 서비스입니다. 웹에서 제목으로 뉴스를 찾거나 카카오톡으로 주요 기사의 요약을 받아볼 수 있습니다.
---

<figure class="news-screens" id="screens">
{% include project-image.html src=page.cover alt=page.alt eager="yes" %}
{% include project-image.html src="/assets/diary/news-mobile.jpg" alt="귀차나 뉴스 탭에 기사 사진과 제목, 요약을 세로로 배치한 모바일 화면" %}
<figcaption>발표 자료 7쪽에 실린 PC와 모바일 화면입니다. 두 화면에서 같은 기사를 열었습니다.</figcaption>
</figure>

[시연 영상](https://youtu.be/XbJwVf-J9js) · [발표 자료(PPTX)](https://github.com/kbs4674/news-summary/blob/master/public/PPT_8_Team.pptx) · [팀 저장소](https://github.com/kbs4674/news-summary)

<h2 id="search"><span id="제목을-검색하고-원문까지-읽기">제목을 검색하고 원문까지 읽기</span></h2>

첫 화면의 ‘귀차나 뉴스’ 탭에는 최근에 수집한 기사를 먼저 띄웠습니다. 검색창에 단어를 넣으면 제목에 그 단어가 들어간 기사만 모아 보여 줬습니다. 요약을 읽다가 뒷이야기가 궁금하면 ‘자세히 보기’를 눌러 원문으로 넘어갈 수 있었습니다.

<figure>
{% include project-image.html src="/assets/diary/news-search.png" alt="검색 결과에 기사 사진과 제목, 요약문, 날짜, 자세히 보기 링크가 나란히 놓인 화면" %}
<figcaption>2019년 6월 1일 발표 자료에 실린 검색 결과입니다.</figcaption>
</figure>

<h2 id="bot"><span id="카카오톡에서도-읽을-수-있게">채팅방에서 주요 기사 읽기</span></h2>

카카오톡 봇에도 같은 요약문을 연결했습니다. 뉴스 응답 기능을 켜고 채팅방에 메시지를 보내면 봇이 서버에 저장된 기사 목록을 한꺼번에 답장으로 보냈습니다. 제목으로 원하는 기사를 골라 읽는 기능은 웹에서 제공했습니다.

Rails 서버에서 네이버 주요 기사 본문을 외부 요약 서비스에 보내고, 응답에서 앞의 세 항목을 가져와 원문 주소와 함께 저장했습니다. [카카오톡 봇](https://github.com/kbs4674/news-summary/blob/master/KAKAO-BOT/kakao-bot.js#L21-L28)은 [서버에서 받은 기사 목록](https://github.com/kbs4674/news-summary/blob/master/app/controllers/homes_controller.rb#L19-L22)을 채팅창에 맞게 가공했습니다.
