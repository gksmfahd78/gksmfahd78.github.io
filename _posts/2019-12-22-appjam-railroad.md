---
title: 제19회 앱잼에서 만든 산타 구출 작전, Railroad
kind: 대회 후기
description: 산타를 구하러 가는 보안관이 선물 상자에서 총을 꺼냅니다. 매번 달라지는 열차에서 제가 꼭 같은 순서로 둔 두 칸이 있습니다.
cover: /assets/diary/railroad.webp
alt: 노을을 등지고 설원 위 다리를 건너는 증기기관차
repo: gksmfahd78/railroad-santa-rescue
award_photo: appjam
award_caption: 2019년 12월 · 제19회 앱잼 엔터테인먼트 부문 장려상을 받은 Railroad 팀
tags:
- 로그라이크
- Railroad
- 앱잼
- Unity
- C#
- 게임잼
written: '2026-12-21'
---

크리스마스를 나흘 앞둔 2019년 12월 21일, 제19회 앱잼에서 받은 주제는 ‘선물’이었습니다. 저희 다섯 명이 다음 날인 22일까지 24시간 동안 만든 게임에선 선물 상자를 열면 총이 나옵니다. 산타를 구하러 가는 보안관에게 줄 선물이거든요.

악당들이 크리스마스를 없애겠다며 산타를 납치하고 선물까지 훔쳐 열차로 달아났습니다. 그 뒤를 쫓아 폭주하는 열차에 올라타는 2D 로그라이크 액션 게임이 **Railroad**입니다. 저희 팀은 이 게임으로 **엔터테인먼트 부문 장려상**(3위)을 받았습니다.

![객차에서 선물 상자를 발견한 보안관](/assets/diary/railroad.jpg)

## 보스한테 지고 다시 올라탄 열차

보안관은 선물 상자에서 얻은 총으로 싸우고 적을 쓰러뜨려 탄창을 채웁니다. [선물 중에는](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Public/%EA%B2%8C%EC%9E%84_%EB%B0%A9%ED%83%84%EC%86%8C%EB%85%84%EB%8B%A8_%EB%A0%88%EC%9D%BC%EB%A1%9C%EB%93%9C.pptx) 필요할 때 꺼내 쓰는 아이템도, 들고만 있어도 효과가 이어지는 아이템도 있습니다. 그렇게 한 칸씩 전진해서 보스를 쓰러뜨리고 조종실까지 가야 열차를 멈출 수 있습니다.

제가 맡은 일은 **열차를 만들고 객차마다 적을 배치하는 것**이었습니다. 보스 방까지 갔다가 쓰러지면 다시 첫 칸에서 출발하니, 한 번 더 도전할 때는 그동안 지나온 객차도, 그 안에서 만나는 적도 달라지게 했습니다.

그렇다고 객차를 전부 섞으면 보스와 싸우기도 전에 조종실에 도착할 수 있습니다. Unity에서 미리 만들어 둔 객차들을 배열 `Trains`에 넣을 때 [세 칸은 자리를 정해 뒀습니다](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L142-L190). 맨 처음은 출발칸, 마지막 두 칸은 차례로 보스 방과 조종실입니다. 그 사이에 들어갈 객차는 한 칸씩 무작위로 뽑았습니다.

## 객차는 한 칸씩, 통로는 반 칸씩

어떤 객차 두 개를 뽑아도 그 사이에 보안관이 건너갈 통로가 딱 맞아야 했습니다. 객차 중심에서 다음 객차 중심까지 거리가 14.2유닛이니, 첫 세 칸을 가로 좌표 0, 14.2, 28.4에 놓으면 통로는 각각 7.1과 21.3에 놓아야 합니다.

이때 저는 객차를 놓을 좌표와 통로를 놓을 좌표를 따로 움직였습니다.

```csharp
TrainPrefabX += 14.2f;
BridgePrefabX += 7.1f;
GameObject bridge = Instantiate(middle_Bridge, new Vector2(BridgePrefabX, -1.75f), Quaternion.identity);
BridgePrefabX += 7.1f;
```

객차 쪽은 단번에 14.2만큼 옮기고, 통로 쪽은 절반인 7.1만큼 가서 통로를 하나 놓고 나머지 절반을 마저 갑니다. 이렇게 한 번 돌고 나면 두 좌표가 다시 나란해집니다. 열차가 몇 칸이든 다음 통로를 놓으려면 거기서 반 칸만 가면 됩니다.

## 방금 지나온 객차가 또 나와도

같은 모양의 객차가 두 번 연달아 뽑힐 수도 있습니다. 여기에 적까지 미리 붙여 뒀다면 통로 하나를 건넜더니 방금 싸운 적이 똑같은 자리에 서 있는 셈이죠. 그래서 객차를 다 놓은 다음에 그 안을 채웠습니다.

[객차 중심을 기준으로 가로 범위](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L24-L32)를 잡고 그 안에 [적이 나타날 후보 지점 열 곳](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L45-L63)을 만들었습니다. [적을 하나씩 배치할 때](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L80)마다 어디에 놓을지, 어떤 적을 놓을지 두 번 뽑았습니다.

```csharp
int spawnpoint = Random.Range(0, monsterSpawnRule-1);
int monsterspawn = Random.Range(0, Monsters.Length);
```

여기서 제가 첫 줄에 실수를 하나 했습니다. 정수를 뽑는 `Random.Range`는 두 번째 인수 **직전**까지만 뽑습니다. 두 번째 줄처럼 배열 길이를 그대로 넘기면 마지막 종류의 적까지 다 나올 수 있습니다.

그런데 위치를 뽑을 때는 후보 수 10에서 미리 1을 빼고 9를 넘겼습니다. 그러니 뽑히는 번호는 0부터 8까지, 열 군데나 마련해 놓고 정작 마지막 한 곳엔 적이 나올 수 없었습니다. 열 곳을 다 쓰려면 여기도 목록의 길이인 `monsterSpawnPoints.Count`를 그대로 넘기면 됩니다.

## 바닥에 적어 둔 객차 번호

세 번째 칸을 지나 네 번째 칸에 들어섰습니다. 둘이 똑같이 생겼더라도 [카메라](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L83-L87)는 한 칸 앞으로 가야 합니다. 저는 열차를 만들 때 `Trains`의 몇 번째 자리에 넣었는지 각 객차 바닥의 `groundIndex`에 적어 뒀습니다. 보안관이 밟은 바닥 번호가 2에서 3으로 바뀌면 카메라도 `Trains[2]`에서 `Trains[3]`의 중심으로 옮겨 갑니다.

이 번호로 지금 있는 칸과 앞뒤 한 칸씩만 켜 뒀습니다. 바닥 번호가 2라면 1, 2, 3번 칸입니다. 그런데 첫 칸에서 이 계산을 해 보면 이상한 점이 하나 있습니다. **0번 칸에는 이전 칸이 없는데 다음 칸은 어떻게 켜졌을까요?**

당시에는 [앞뒤 칸을 한꺼번에 찾는 코드](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L100-L125)를 같은 `try` 안에 넣었습니다. 먼저 이전 칸인 `Trains[-1]`을 읽다가 예외가 나면 다음 칸을 읽는 줄도 건너뜁니다. 예외를 처리할 때도 이전 칸 자리에 출발칸만 넣어 줬으니, 다음 칸은 한 번도 갱신하지 않은 셈입니다.

다행히 [열차를 다 만든 직후](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L191-L197)에 제가 다음 칸으로 미리 지정해 둔 `Trains[1]`이 그대로 남아 있었습니다. 덕분에 출발할 때 두 번째 칸까지 켜졌습니다.

## 7년 뒤, 같은 열차를 다시 만들며

2026년 NHN 해커톤 예선에서 [Wasteland Railroad](/posts/wasteland-cargo/)를 만들 때 앱잼에서 짠 열차 생성 코드를 Unity 6로 옮겨 썼습니다. 바닥 번호는 그대로 살리고, 이번에는 [앞뒤 칸 번호부터 배열 범위 안에 맞춘 뒤](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L143-L163) 객차를 꺼냈습니다.

열 칸짜리 열차라면 이전·현재·다음 번호가 출발할 때는 `0, 0, 1`, 맨 끝에선 `8, 9, 9`가 됩니다. 양 끝에서는 두 칸, 중간에서는 세 칸이 켜집니다. 출발할 때 두 번째 칸을 미리 기억해 둘 필요도 없어졌습니다.

산타를 구하러 다닐 때는 이 번호가 바뀌면 카메라가 한 칸 따라왔습니다. 이번에 보안관이 올라탄 건 약탈당한 보급열차입니다. 승객칸에서 화물칸으로 건너가는 순간, 같은 바닥 번호로 화물을 되찾는 데 얼마나 걸리는지까지 재기 시작합니다.
