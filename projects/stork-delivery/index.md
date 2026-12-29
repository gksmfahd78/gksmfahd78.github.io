---
layout: project
project: stork-delivery
nav: projects
title: Stork Delivery
category: 블록 코딩 교육용 게임
role_anchor: 제가-맡은-부분
summary: 새해 첫날 황새가 잃어버린 아기를 찾으러 갑니다. 플레이어가 발판을 놓고 황새에게 언제 점프할지 블록으로 알려 주는 코딩 게임입니다.
sections:
  - {id: play, label: 게임 화면}
  - {id: rules, label: 블록 조립}
description: 발판을 배치하고 황새에게 행동 규칙을 가르치는 Unity 기반 블록 코딩 교육용 게임입니다. 지형 감지와 조건별 캐릭터 이동을 구현했습니다.
cover: /assets/diary/stork.png
alt: 황새 앞에 놓인 발판과 화면 아래의 행동 블록
---

<figure id="play">
{% include project-image.html src=page.cover alt=page.alt eager="yes" %}
<figcaption>화면 아래에서 발판을 골라 황새 앞에 놓습니다. 행동 편집기는 Tab 키로 엽니다.</figcaption>
</figure>

<h2 id="rules"><span id="블록으로-만드는-조건문">점프 블록을 그대로 두고 길을 바꾸면</span></h2>

편집기 한 줄에 블록 두 개를 놓습니다. 왼쪽에서 ‘1m쯤 앞에 낭떠러지가 있으면’을 고르고 오른쪽에 ‘점프한다’를 붙여 보세요. 이제 황새가 낭떠러지에 가까워지면 점프를 시도합니다. 건너편에 못 미치면 점프 강도를 바꿀 수 있습니다.

이번에는 블록을 그대로 두고 빈 곳에 발판을 깔아 봅니다. 황새가 같은 자리에 와도 걸어서 지나갑니다. 발판 하나로 왼쪽 블록의 조건이 달라졌기 때문입니다.

그 차이를 [점프 판정 예제](/posts/stork-cliff/#experiment)에서 직접 확인할 수 있습니다. 발판을 놓거나 치우면 어느 단계에서 황새의 행동이 달라지는지 표시됩니다.

[하이톤 발표 자료(PPTX)](https://github.com/gksmfahd78/stork-delivery/blob/master/Public/ppt/3%EB%AA%85%EA%B0%99%EC%9D%802%EB%AA%85.pptx) · [Unity에서 실행하기](https://github.com/gksmfahd78/stork-delivery#unity에서-실행하기)
