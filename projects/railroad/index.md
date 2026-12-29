---
layout: project
project: railroad
nav: projects
title: Railroad
category: 2D 로그라이크 액션 게임
summary: 악당들이 산타를 납치해 열차로 달아났습니다. 선물 상자에서 총을 구하고 객차를 한 칸씩 돌파해 산타를 구하는 2D 로그라이크 액션 게임입니다.
sections:
  - {id: play, label: 게임 화면}
  - {id: train, label: 열차 구성}
description: 선물 상자에서 무기를 얻고 열차를 한 칸씩 돌파해 납치된 산타를 구하는 게임입니다. 객차 생성과 적의 종류 및 위치를 정하는 시스템을 구현했습니다.
cover: /assets/diary/railroad.jpg
alt: 열차 안에서 적과 선물 상자를 만난 보안관
---

<figure id="play">
{% include project-image.html src=page.cover alt=page.alt eager="yes" %}
<figcaption>객차 안에서 보안관이 빨간 선물 상자와 초록 선물 상자를 발견한 장면입니다.</figcaption>
</figure>

<h2 id="train"><span id="열차-안에서-무기-구하기">보스 방은 언제나 조종실 바로 앞에</span></h2>

보안관은 열차 맨 뒤에서 출발합니다. 상자를 열어 무기를 얻고 적을 처치해 탄창을 채우며 앞 칸으로 갑니다. 아이템 중에는 갖고만 있어도 효과가 생기는 것과 필요할 때 직접 꺼내 쓰는 것이 있습니다.

<ol id="다시-시작할-때마다-달라지는-객차" class="train-order" aria-label="객차를 지나는 순서">
  <li>출발칸<small>고정</small></li>
  <li>중간 객차<small>무작위로 연결</small></li>
  <li>보스 방<small>고정</small></li>
  <li>조종실<small>고정</small></li>
</ol>

다시 시작하면 중간에 지나가는 객차가 바뀝니다. 같은 모양의 객차가 두 번 나와도 적의 종류와 등장 위치는 칸마다 따로 뽑습니다. 마지막 두 칸은 순서가 정해져 있습니다. 보스를 쓰러뜨려야 조종실에서 열차를 멈출 수 있습니다.

[적 배치 예제](/posts/railroad-spawn/#experiment) · [앱잼 발표 자료(PPTX)](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Public/%EA%B2%8C%EC%9E%84_%EB%B0%A9%ED%83%84%EC%86%8C%EB%85%84%EB%8B%A8_%EB%A0%88%EC%9D%BC%EB%A1%9C%EB%93%9C.pptx)
