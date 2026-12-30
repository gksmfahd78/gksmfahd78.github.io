---
title: "하이톤에서 황새에게 점프를 가르친 방법"
kind: 대회 후기
description: "2018년에 만든 게임의 이동 코드를 하이톤에서 다시 썼다. 플레이어가 발판을 놓으면 같은 점프 규칙으로도 황새가 걸어간다."
cover: /assets/diary/storkgame.webp
alt: 초록 언덕 위 징검다리에서 마주 보고 있는 황새와 고양이
repo: gksmfahd78/stork-delivery
tags:
- 블록 코딩
- Stork Delivery
- 하이톤
- Unity
- C#
- 게임잼
written: '2026-12-21'
development: Stork Delivery 개발 노트
---

황새한테 점프를 가르치는 게임을 만들었다. 그런데 내가 이 게임을 보여 준다면, 황새가 절벽 앞에서 점프를 안 하는 장면을 꼭 보여 주고 싶다. 플레이어가 거기다 발판을 놓았을 때다.

## 새해 첫날, 아기를 잃어버린 황새

2020년 1월 18일과 19일, 제6회 하이톤의 주제는 ‘복덩이’였다. 우리 팀이 생각한 복덩이는 새해 첫날 황새가 배달하던 아기였다. 황새가 그만 아기를 잃어버리고 다시 찾으러 간다는 이야기로 [Stork Delivery](/projects/stork-delivery/)를 만들었다. [발표 자료](https://github.com/gksmfahd78/stork-delivery/blob/master/Public/ppt/3%EB%AA%85%EA%B0%99%EC%9D%802%EB%AA%85.pptx)에는 ‘Baby delivery’라는 제목이 남아 있다.

개발자 둘에 디자이너 한 명. 셋 중에 나는 황새를 움직이는 일을 맡았다. 황새는 바닥에 내려오면 알아서 오른쪽으로 걷는다. 플레이어가 할 일은 그 앞에 길을 만들어 주고, 걷다가 뭔가를 만났을 때 어떻게 할지 미리 알려 주는 거다.

![발판 위의 황새와 화면 아래에 놓인 발판, 빗면, 표지판](/assets/diary/stork.png)

## 2년 전에 써 둔 주석

> 처음 바닥에 착지하면 움직이기 시작하자. 시작은 위에서 떨어지는게 재미있음

[황새 이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L94)에 붙어 있는 주석이다. 바로 아래에는 ‘일단 오른쪽으로 걷자’고 써 놨다. 둘 다 하이톤보다 2년 앞서 쓴 주석이다.

2018년 인디게임 위크엔드에서 만든 [Unity to Unity](https://github.com/gksmfahd78/unity-rule-platformer)에서도 플레이어가 블록을 조립해 캐릭터한테 행동을 가르쳤다. 하이톤에서 [그때 짜 둔 이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)를 다시 꺼내 썼다. 플레이어가 길을 바꿨을 때 [절벽 아래에 바닥이 생겼는지 확인하는 부분](https://github.com/gksmfahd78/unity-rule-platformer/blob/ada14875a2ba61a2a15410e869c516c32906e098/Assets/Donghyun/Script/MoveAi.cs#L95-L115)도 이미 그때 만들어 뒀다.

## 절벽 앞에서 아래를 한 번 더 본다

편집기를 열고 ‘1m쯤 앞에 낭떠러지가 있으면’ 옆에 ‘점프한다’를 붙여 놓는다. 이제 황새가 뛸 차례다. 그런데 플레이어가 절벽을 발판으로 메웠다면 어떨까? 황새가 기껏 만든 길 위로 폴짝 뛰어 버리면 발판을 놓은 사람은 자기가 뭘 바꾼 건지 알기 어렵다.

황새가 앞을 보면 원래 있던 절벽 표시가 보인다. 그 자리에서 아래를 내려다보면 방금 놓은 발판도 보인다. 이땐 점프 규칙을 꺼내 볼 필요가 없다. 그냥 걸어가면 된다.

<p id="같은-절벽에서-두-번-뛰지-않게">발판을 치우면 이번엔 <a href="/posts/stork-cliff/#experiment">같은 절벽을 몇 번이나 마주치는 문제</a>가 남는다. 화면에서 보면 한 번 뛰고 끝나지만, 코드에선 황새가 절벽에 다가가는 내내 같은 질문을 받는다.</p>

셋이서 만든 이 게임으로 <strong>제6회 하이톤 대상(게임 부문 1위)</strong>을 받았다.

<figure class="event-photo" id="highthon">
  {% assign snapshot = site.data.awards | where: "id", "highthon" | first %}
  {% include award-photo.html %}
  <figcaption>2020년 1월, 제6회 하이톤 행사 현장과 참가자 단체 사진</figcaption>
</figure>

지금 누군가에게 조건문을 설명할 기회가 있다면 절벽을 두 개 놓고 두 번째에만 발판을 깔아 보고 싶다. 그리고 황새를 출발시키기 전에 먼저 물어볼 것 같다. “점프 블록은 하나인데, 어디서 뛸까?”
