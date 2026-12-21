---
title: 앱잼에서 만든 열차를 다시 달리게 하기
kind: 대회 후기
description: 산타를 구하러 가는 열차를 Unity 6로 옮겼습니다. 객차 사이에 캐릭터가 끼는 문제부터 풀었습니다.
cover: /assets/diary/railroad.webp
alt: 노을을 등지고 설원 위 다리를 건너는 증기기관차
repo: gksmfahd78/railroad-santa-rescue
tags:
- 앱잼
- Unity
- C#
- 게임잼
written: '2026-12-21'
---

보안관이 다음 객차를 밟자 카메라가 따라 움직입니다. 이때 등 뒤의 문을 닫아도 될까요? 발은 다음 칸에 있어도 몸은 아직 문에 걸쳐 있을 수 있습니다.

## 객차 바닥에 번호를 붙인 이유

2019년 12월, 제19회 앱잼에서 다섯 명이 모여 24시간 동안 Railroad를 만들었습니다. 주제는 ‘선물’이었습니다. 폭주하는 열차에 올라탄 보안관이 선물 상자에서 무기를 꺼내 들고 납치된 산타를 구하러 갑니다. 저희 팀은 이 게임으로 엔터테인먼트 부문 장려상(3위)을 받았습니다.

저는 객차를 이어 붙이고 적을 배치했습니다. 출발하는 칸과 마지막 두 칸은 고정했습니다. 중간에 어떤 객차가 뽑히든 마지막에는 보스 방을 지나 조종실에 도착해야 했거든요.

같은 모양의 객차가 여러 번 나올 수 있으니 [객차를 만드는 코드](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs)에서 바닥마다 순서대로 번호를 붙였습니다. 보안관이 밟은 바닥 번호를 읽으면 지금 있는 칸과 앞뒤 칸을 찾을 수 있고, 카메라가 향할 위치도 정해집니다.

![객차에서 선물 상자를 발견한 보안관](/assets/diary/railroad.jpg)

## 입구와 출구를 따로 닫기

몇 년 뒤, 앱잼 때 만든 열차를 [Unity 6로 옮겼습니다](https://github.com/gksmfahd78/wasteland-railroad). 새 게임 Wasteland Railroad에서는 보안관이 적과 싸우며 보급열차를 한 칸씩 되찾습니다. 그런데 객차 경계를 넘자마자 양쪽 문을 잠그면 보안관이 입구에 끼는 문제가 생겼습니다.

그래서 [객차 진행을 맡은 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs)에서 출구부터 잠그고 입구는 열어 뒀습니다. 입구를 닫을 때는 두 가지를 확인합니다. 진입한 지 0.15초가 지나야 하고, 캐릭터의 충돌 영역 전체가 문 안쪽으로 0.45유닛 이상 들어와야 합니다.

둘 중 거리 조건이 필요한 이유는 문턱에서 멈춰 보면 분명합니다. 가만히 있어도 0.15초는 지나갑니다. 카메라를 옮길 때는 새로 밟은 바닥이 어디인지 알면 됐지만, 문을 닫을 때는 뒤에 남은 몸까지 살펴야 했습니다.
