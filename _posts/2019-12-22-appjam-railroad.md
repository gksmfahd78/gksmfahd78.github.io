---
title: 앱잼 장려상, 선물 상자로 산타를 구하는 Railroad
kind: 대회 후기
description: 다시 시작할 때마다 객차와 적 배치가 달라지는 열차에서 선물 상자를 열어 무기를 얻고 산타를 구합니다.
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
---

**Railroad**는 산타를 구하고 폭주하는 열차를 멈추는 2D 로그라이크 액션 게임입니다. 크리스마스를 없애려는 악당들이 산타를 납치하고 선물까지 훔쳐 달아납니다. 보안관이 된 플레이어는 열차에 올라 선물 상자에서 총과 아이템을 얻고, 적을 쓰러뜨려 탄창을 보충하며 조종실로 향합니다.

2019년 12월 21일부터 22일까지 제19회 앱잼에서 다섯 명이 24시간 동안 만든 게임입니다. 주제는 ‘선물’이었고, 저희 팀은 **엔터테인먼트 부문 장려상**(3위)을 받았습니다.

## 선물 상자를 열 때마다 다음 전투가 달라집니다

[앱잼 발표 자료](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Public/%EA%B2%8C%EC%9E%84_%EB%B0%A9%ED%83%84%EC%86%8C%EB%85%84%EB%8B%A8_%EB%A0%88%EC%9D%BC%EB%A1%9C%EB%93%9C.pptx)를 보면 선물 상자는 보안관이 싸울 수단을 얻는 곳입니다. 직접 꺼내 쓰는 아이템과 가지고 있는 동안 효과가 이어지는 아이템도 있습니다. 보스의 공격을 피하지 못하고 쓰러지면 첫 칸부터 다시 시작합니다.

다시 올라탄 열차에서 똑같은 객차의 똑같은 자리에 적이 기다린다면, 두 번째 플레이부터는 길과 적의 위치를 외울 수 있습니다. 그래서 객차의 순서와 각 칸에서 적이 나타날 위치를 따로 정했습니다.

![객차에서 선물 상자를 발견한 보안관](/assets/diary/railroad.jpg)

저는 객차를 이어 붙이고 적을 배치하는 작업을 맡았습니다. 매번 다른 길로 산타를 구하러 가더라도 열차의 시작과 끝은 같아야 했습니다. [객차를 만드는 함수](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L142-L190)에서 첫 칸은 출발 지점, 마지막 두 칸은 보스 방과 조종실로 정했습니다. 중간에는 미리 만들어 둔 여러 종류의 객차를 무작위로 끼워 넣었습니다.

객차 중심 사이의 거리는 14.2유닛입니다. 첫 세 칸의 중심을 가로 좌표 0, 14.2, 28.4에 놓으면 연결 통로는 그 중간인 7.1과 21.3에 와야 합니다. 코드에서 객차를 한 번 옮기는 동안 통로의 좌표를 반 칸씩 두 번 옮기는 이유입니다.

## 같은 객차가 뽑혀도 다른 곳에서 적이 나오도록

[객차 안의 위치를 만드는 코드](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L24-L32)에서는 객차 중앙을 기준으로 적이 나타날 수 있는 가로 범위를 잡았습니다. 그런 다음 [후보 지점 열 곳](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L45-L63)을 만들었습니다.

여기서 후보가 열 곳이라는 말은 적이 열 명이라는 뜻일까요? [배치 함수](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L80)는 후보를 모아 둔 뒤 생성할 때마다 위치와 적 종류를 각각 뽑습니다. 같은 모양의 객차를 두 번 지나더라도 적이 나타나는 쪽과 상대할 적의 조합이 달라질 수 있습니다.

다시 읽어 보니 당시 코드에 남은 실수도 보입니다. 정수형 `Random.Range`의 두 번째 인수는 뽑을 수 있는 범위에서 빠집니다. 후보가 열 곳일 때 `Random.Range(0, 10 - 1)`로 뽑으면 0번부터 8번까지만 나옵니다. 열 번째 지점을 만들어 놓고도 실제로는 선택하지 못했습니다. 이 부분을 고친다면 후보 목록의 개수를 그대로 상한으로 넘기고, 마지막 지점도 뽑히는지 확인하겠습니다.

## 모양이 같은 두 칸을 구별하기

열차에 같은 객차가 두 번 뽑혀도 보안관이 지금 어느 칸에 있는지 알아야 합니다. 저는 객차를 배열에 넣으면서 바닥의 `groundIndex`에 배열 번호를 적었습니다. 세 번째 칸의 바닥을 밟고 있다면 번호는 2입니다. 이 번호로 카메라가 향할 칸과 앞뒤 칸을 모두 찾습니다.

첫 칸에서 한 칸 뒤를 찾으면 번호가 −1이 됩니다. [앱잼 때의 코드](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L100-L125)에서는 배열 범위를 벗어나 예외가 생기면 첫 칸을 다시 가리키도록 했습니다. 그런데 뒤쪽 칸을 읽다가 예외가 나면 바로 다음 줄에서 앞쪽 칸을 읽을 기회까지 건너뜁니다.

## 몇 년 뒤, 같은 열차를 다시 만들며

여기부터는 앱잼 이후의 이야기입니다. [NHN 해커톤 예선을 준비하며 만든 Wasteland Railroad](/posts/wasteland-cargo/)에 이 열차를 다시 썼습니다. 객차 번호가 바뀌어서 카메라가 움직여도, 보안관의 몸은 아직 입구와 다음 칸 사이에 걸쳐 있었습니다. 그 순간 문을 닫으면 캐릭터가 끼는 문제가 생겼습니다.

[Unity 6 버전](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L143-L163)에서는 배열을 읽기 전에 양쪽 번호를 각각 계산합니다.

```csharp
preTrain = Trains[Mathf.Max(0, playerTrainIndex - 1)];
currTrain = Trains[playerTrainIndex];
fuTrain = Trains[Mathf.Min(Trains.Length - 1, playerTrainIndex + 1)];
```

열차가 열 칸이면 첫 칸에서 세 변수가 가리키는 번호는 0, 0, 1입니다. 끝에 도착하면 8, 9, 9가 됩니다. 현재 칸이 바뀔 때는 번호 차이가 1 이하인 객차만 켜 둡니다. 양 끝에서는 두 칸, 중간에서는 세 칸이 남습니다.

## 문을 마지막으로 통과하는 쪽은 어디일까

새 게임 [Wasteland Railroad](https://github.com/gksmfahd78/wasteland-railroad)에서는 보급열차를 한 칸씩 되찾습니다. 전투가 시작되면 앞쪽으로 빠져나가지 못하게 출구를 잠가야 합니다. 이때 들어오던 쪽의 문은 잠시 열어 두기로 했습니다.

[EnterRoom](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L319-L344)에서 직전 객차 번호와 새 번호를 비교합니다. 2에서 3으로 넘어왔다면 왼쪽 문으로 들어온 겁니다. 들어온 시각과 방향을 기록한 뒤, [입구를 닫는 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L511-L545)에서 0.15초가 지났는지 확인합니다.

시간만 기다리면 문턱에 가만히 서 있어도 문이 닫힙니다. 그래서 캐릭터와 문이 부딪히는 범위도 살폈습니다. 왼쪽 문을 지나 오른쪽으로 걷는 동안 맨 마지막에 문을 지나는 곳은 캐릭터의 왼쪽 끝입니다. Unity에서는 `Collider2D.bounds.min.x`로 그 위치를 읽을 수 있습니다.

왼쪽 문이 10에 있다고 가정해 보겠습니다. 진입한 지 0.2초가 지났어도 몸의 왼쪽 끝이 10.2라면 입구를 열어 둡니다. 여유를 0.45유닛으로 정했으니 10.45까지 들어와야 잠깁니다. 반대편에서 들어왔다면 몸의 오른쪽 끝이 문보다 0.45유닛 왼쪽으로 넘어왔는지 봅니다.

## 남은 적이 0명이어도 문이 닫혀 있는 이유

들어올 때만큼 나갈 때도 시점이 중요합니다. [적을 배치하는 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L22-L90)는 실행을 시작하고 0.4초를 기다렸다가 배치 후보를 읽습니다. 그 사이에도 화면에 보이는 적은 0명일 수 있습니다. 그래서 먼저 `HasFinishedSpawning`으로 배치가 끝났는지 확인합니다.

적이 다 나온 뒤에는 객차별로 할 일이 남습니다. 예를 들어 화물칸에서는 봉인 두 곳을 풀어야 합니다. [진행 조건](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L145-L176)을 확인할 때는 마지막 두 행동의 순서를 바꿔 보면 차이가 드러납니다.

- 적을 먼저 다 쓰러뜨리면 전투가 끝나고 남은 봉인을 푸는 단계로 넘어갑니다.
- 봉인 두 곳을 먼저 풀면 전투가 이어집니다. 마지막 적까지 쓰러뜨려야 강화를 고를 수 있습니다.

앱잼 때 붙여 둔 바닥 번호는 지금도 씁니다. 그 번호가 바뀌면 새 객차의 정보를 읽고, 몸이 다 들어오면 입구를 닫고, 전투와 작업이 끝나면 길을 엽니다. 열차 한 칸을 지나는 동안 카메라와 두 문이 각자 움직일 때를 이렇게 나눴습니다.

{% assign snapshot = site.data.awards | where: "id", "appjam" | first %}
<figure class="award-memory" id="award">
{% include award-photo.html %}
<figcaption>2019년 12월 · 제19회 앱잼 엔터테인먼트 부문 장려상을 받은 Railroad 팀<br><a href="/awards/#appjam">수상 사진 모아보기</a></figcaption>
</figure>
