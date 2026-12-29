---
title: 3분-뉴스의 세 줄 요약이 휴대폰에선 여섯 줄이었다
kind: 대회 후기
description: 단국대 소확행 해커톤 발표 자료에 같은 기사를 PC와 휴대폰에서 띄운 화면이 남아 있다. 두 화면을 나란히 놓고 우리가 세 줄을 어떻게 셌는지 코드를 다시 읽었다.
cover: /assets/diary/award-dankook.webp
alt: 제9회 단국대학교 소확행 해커톤에서 장려상을 받은 3분-뉴스 팀
repo: kbs4674/news-summary
tags:
- 소확행 해커톤
- 단국대학교
- 3분-뉴스
- 3줄 요약 뉴스
- Ruby on Rails
- 카카오톡 봇
written: '2026-12-29'
---

2019년 단국대학교 소확행 해커톤에서 우리 팀이 만든 **3분-뉴스**는 긴 기사를 세 줄로 줄여 주는 서비스였다. 그런데 [발표 자료](https://github.com/kbs4674/news-summary/blob/master/public/PPT_8_Team.pptx) 7쪽을 다시 보니 묘한 데가 있다. 같은 기사의 요약이 PC에서는 세 줄, 휴대폰에서는 여섯 줄이다.

<figure class="news-screens">
{% include project-image.html src="/assets/diary/news-desktop.png" alt="기사 사진 오른쪽에 세 줄로 요약이 표시된 PC 화면" %}
{% include project-image.html src="/assets/diary/news-mobile.jpg" alt="같은 기사를 사진 아래 여섯 줄로 보여 주는 모바일 화면" %}
<figcaption>같은 날, 같은 기사다. 제목 아래 본문이 몇 줄인지 세어 봤다.</figcaption>
</figure>

## 우리가 세 줄로 센 것

팀원이 올려 둔 [저장소](https://github.com/kbs4674/news-summary)에서 제일 먼저 찾아본 건 요약하는 부분이었다. 기사에서 문장 세 개를 어떻게 골랐을까?

[뉴스 수집 코드](https://github.com/kbs4674/news-summary/blob/master/lib/tasks/news_main.rake#L16-L32)를 보면 먼저 Nokogiri로 네이버 주요 기사 목록을 읽는다. 기사마다 제목과 본문, 사진 주소를 따로 담았다. 본문에 섞여 들어온 플래시 재생용 함수와 ‘동영상 뉴스’ 문구를 지우는 코드도 남아 있다.

그다음은 [Mechanize로 외부 요약 서비스에 본문을 보내는 부분](https://github.com/kbs4674/news-summary/blob/master/lib/tasks/news_main.rake#L35-L45)이다. 어떤 문장을 뽑을지는 그 서비스에 맡겼다. 우리가 세어 본 건 응답 페이지의 목록 항목이었다. 앞에서 세 개를 가져와 사이에 줄바꿈 태그 `<br/>`를 두 번 넣고 저장했다.

사진을 확대해서 첫 문장이 끝나는 곳을 찾아봤다. PC에서는 둘째 줄 끝에 있는 ‘밝혔다’가 휴대폰에선 넷째 줄에 나온다. 첫 문장을 다 읽기도 전에 이미 세 줄을 넘긴 셈이다.

## 두 화면에 똑같이 붙은 말줄임표

두 화면의 마지막은 똑같이 ‘추적 중이…’에서 끊긴다. 한쪽은 세 줄이고 다른 쪽은 여섯 줄인데, 읽을 수 있는 내용은 같았다.

화면에 뿌리기 직전에 글자 수를 한 번 더 제한하는 코드도 있었다. [PC용 화면](https://github.com/kbs4674/news-summary/blob/master/app/views/homes/index/_index_pc.html.erb#L5-L20)은 200자, [모바일용 화면](https://github.com/kbs4674/news-summary/blob/master/app/views/homes/index/_index_mobile.html.erb#L4-L24)은 250자였다. 이 기사가 두 화면에서 같은 곳까지 나온 이유는 사진만으로 알 수 없다. 다만 긴 기사를 끝까지 읽지 않아도 되게 하려고 만든 서비스에서 요약문마저 중간에 끊긴 건 아쉽다.

## 카카오톡으로 보내 보니

웹에 저장해 둔 요약을 [카카오톡 봇](https://github.com/kbs4674/news-summary/blob/master/KAKAO-BOT/kakao-bot.js#L21-L28)에서도 쓰려고 했다. 서버에서 기사 목록을 받아 `title`을 ‘제목’으로, `content`를 ‘컨텐츠’로 바꾸고 메시지로 보냈다.

![뉴스 수집, 외부 요약 서비스 연동, 데이터베이스 저장과 카카오톡 전송을 그린 당시 팀의 흐름도](/assets/diary/news-flow.png)

발표 자료 8쪽의 답장을 보면 문장 사이에 `\u003cbr/\u003e`가 찍혀 있다. 웹에서는 줄을 바꿔 주던 태그가 채팅창에서는 그대로 읽어야 하는 글자가 됐다.

지금 다시 만든다면 요약 세 항목을 따로 저장해 두겠다. 웹에서는 항목마다 문단을 나누고, 카카오톡에서는 엔터 키를 한 번씩 넣으면 된다. 그리고 발표 전에 같은 기사 하나를 세 화면에 다 띄워 놓고, 마지막 문장이 어디서 끝나는지부터 보겠다.

![제9회 단국대학교 소확행 해커톤 행사 배너 옆에서 장려상 팻말을 들고 찍은 팀 사진](/assets/diary/award-dankook.webp)

2019년 5월 31일부터 6월 1일까지 네 명이 함께 만든 3분-뉴스로 제9회 단국대학교 소확행 해커톤에서 **장려상**을 받았다. [당시 시연 영상](https://youtu.be/XbJwVf-J9js)에도 우리가 만든 화면이 남아 있다.
