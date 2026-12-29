---
title: "앱잼에서 만든 Railroad, 선물 상자를 열면 총이 나온다"
kind: 대회 후기
description: "2019년 크리스마스 직전, 제19회 앱잼에서 다섯 명이 산타를 구하는 게임을 만들었다. 나는 객차를 이어 붙이고 그 안에 적을 배치했다."
cover: /assets/diary/railroad.webp
alt: 노을을 등지고 설원 위 다리를 건너는 증기기관차
repo: gksmfahd78/railroad-santa-rescue
tags:
- 로그라이크
- Railroad
- 앱잼
- Unity
- C#
- 게임잼
written: '2026-12-21'
development: Railroad 개발 노트
---

2019년 크리스마스를 나흘 앞두고 제19회 앱잼에 참가했다. 주제가 ‘선물’이었다. 우리 팀은 선물 상자에 총을 넣었다.

![객차에서 선물 상자를 발견한 보안관](/assets/diary/railroad.jpg)

악당들이 크리스마스를 없애겠다며 산타를 납치하고 선물까지 훔쳐 열차로 도망간다. 플레이어는 악당을 쫓아 열차에 올라탄 보안관이다. 상자를 열어 총을 구하고 적을 잡아 탄창을 채운다. 마지막엔 보스를 잡고 조종실에 들어가 폭주하는 열차를 멈춰야 한다.

그 밖에 상자에서 나오는 아이템은 [앱잼 발표 자료](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Public/%EA%B2%8C%EC%9E%84_%EB%B0%A9%ED%83%84%EC%86%8C%EB%85%84%EB%8B%A8_%EB%A0%88%EC%9D%BC%EB%A1%9C%EB%93%9C.pptx)에 두 종류로 나눠 적어 뒀다. 필요할 때 꺼내 쓰는 것과 갖고만 있어도 효과가 생기는 것.

12월 21일부터 22일까지 다섯 명이 24시간 동안 만든 게임이 [Railroad](/projects/railroad/)다. 내가 맡은 건 열차를 조립하고 그 안에 적을 배치하는 일이었다.

## 열차 한 대를 만드는 순서

보스 앞에서 죽으면 열차 맨 뒤부터 다시 시작한다. 다음 판에서도 같은 방을 지나 같은 자리의 적을 잡아야 한다면, 보스 방까지 가는 길이 금방 지루해진다.

그래도 순서를 바꿀 수 없는 곳이 있었다. 시작부터 조종실이 나와 버리면 산타를 구하기도 전에 열차를 세우게 된다. 그래서 [출발칸 하나와 마지막 두 칸](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L142-L190)은 고정했다. 나머지는 미리 만들어 둔 객차 중에서 한 칸씩 뽑아 통로로 이었다.

객차 중심에서 다음 칸 중심까지는 14.2유닛이다. 맨 뒤 객차의 중심을 0에 두고 다음 칸을 14.2에 놓았다. 그 사이 7.1에 통로를 붙였다. 같은 객차를 연달아 뽑으면 통로를 건넜는데 방금 있던 방으로 돌아온 것처럼 보인다. 가구 배치가 같아도 적은 다른 데서 튀어나올 수 있게 몬스터 종류와 등장 위치를 따로 뽑았다.

[카메라가 따라갈 곳](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L83-L87)은 바닥에 써 뒀다. 첫 칸부터 0, 1, 2 순서로 번호를 붙였다. 똑같은 객차를 두 번 지나도 발밑의 번호가 2에서 3으로 바뀌면 카메라는 네 번째 칸으로 이동한다.

<details markdown="1">
<summary>출발칸에서 이전 칸을 찾으면 어떻게 될까?</summary>

카메라 주변의 객차만 켜 두려고 현재 칸과 앞뒤 칸을 찾는 코드를 짰다. [앱잼 버전](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L100-L125)에서는 앞뒤 칸을 같은 `try` 안에서 찾았다. 출발칸에서 이전 칸인 `Trains[-1]`을 읽다가 예외가 나면 다음 칸을 읽는 줄도 건너뛴다. 예외 처리에서는 이전 칸만 출발칸으로 바꿨다.

그래도 처음에 두 번째 칸이 보였던 건 [열차를 만들 때](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L191-L197) 다음 칸에 미리 넣어 둔 `Trains[1]`이 남아 있어서다.

[Unity 6로 옮길 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L143-L163)는 양 끝에서 배열을 벗어나지 않게 번호부터 맞췄다. 열 칸짜리라면 이전·현재·다음이 출발할 때는 `0, 0, 1`, 끝에선 `8, 9, 9`가 된다. 양 끝에서는 두 칸만 켜진다.

</details>

이렇게 만든 게임으로 **제19회 앱잼 엔터테인먼트 부문 장려상(3위)**을 받았다. [당시 팀 사진](/awards/#appjam)도 남아 있다.

<h2 id="적이-나올-자리는-열-곳인데-쓴-건-아홉-곳">7년 뒤에 다시 탄 열차</h2>

2026년 NHN 해커톤 예선을 준비하면서 이 열차를 Unity 6로 옮겼다. 예전 코드에 남겨 둔 로그 하나가 눈에 들어왔다. `생성 + 9`. 적이 나올 자리를 0번부터 9번까지 잘 만들었다고 찍어 둔 줄이었다. 그런데 [정작 마지막 자리엔 적이 나올 수 없게 짜 놨다](/posts/railroad-spawn/).

앱잼 때 바닥에 붙인 번호는 새 게임에서도 요긴했다. 이번에는 번호가 바뀌면 카메라를 옮기면서 객차 양쪽 문도 닫았다. 그랬더니 [보안관이 문에 끼었다](/posts/wasteland-cargo/).
