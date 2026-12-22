---
title: 앱잼에서 만든 Railroad, 매번 달라지는 열차의 마지막 두 칸
kind: 대회 후기
description: 보안관이 다시 출발할 때마다 보스 방까지 가는 길을 바꿨습니다. 같은 모양의 객차가 연달아 나와도 적의 위치는 따로 뽑고 카메라는 한 칸씩 옮겼습니다.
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

2019년 제19회 앱잼에서 저희 팀은 2D 로그라이크 액션 게임 **Railroad**로 **엔터테인먼트 부문 장려상**(3위)을 받았습니다. 저는 열차를 만들고 객차마다 적을 배치했습니다. 다시 도전할 때마다 보스 방까지 가는 길이 달라지도록 출발칸과 마지막 두 칸만 자리를 정해 두고 그 사이를 매번 새로 조립했습니다.

## 보스에게 지면 선물 상자를 다시 엽니다

12월 21일부터 22일까지 저희 다섯 명에게 주어진 시간은 24시간이었습니다. 크리스마스를 앞두고 나온 주제는 ‘선물’이었어요. 저희는 크리스마스를 없애려는 악당들이 산타를 납치하고 선물까지 훔쳐 열차로 달아나는 이야기를 만들었습니다.

![객차에서 선물 상자를 발견한 보안관](/assets/diary/railroad.jpg)

뒤쫓아 온 보안관이 상자를 열면 악당들과 싸울 총이 나옵니다. [상자에 넣은 아이템](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Public/%EA%B2%8C%EC%9E%84_%EB%B0%A9%ED%83%84%EC%86%8C%EB%85%84%EB%8B%A8_%EB%A0%88%EC%9D%BC%EB%A1%9C%EB%93%9C.pptx) 중에는 필요할 때 직접 쓰는 것도 있고, 들고만 있어도 효과가 이어지는 것도 있습니다. 보안관은 적을 쓰러뜨려 탄창을 채우고, 보스를 지나 조종실까지 가서 폭주하는 열차를 멈춰야 합니다.

보스 방에서 쓰러지면 다시 첫 칸입니다. 이때 열차 전체를 섞어 버리면 보스를 만나기도 전에 조종실에 도착할 수 있습니다. 저는 산타를 구하러 가는 순서에 맞춰 열차를 세 구간으로 나눴습니다.

## 출발칸과 보스 방 사이에만 무작위로 객차 넣기

Unity에서 미리 만들어 둔 객차를 하나씩 꺼내 열차 배열 `Trains`에 넣었습니다. [첫 자리에는 출발칸, 끝에서 두 번째에는 보스 방, 맨 끝에는 조종실](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L142-L190)이 들어갑니다. 그 사이를 채울 때만 여러 종류의 객차 중 하나를 무작위로 뽑았습니다. 같은 객차가 연달아 나와도 그대로 둡니다.

어느 모양을 뽑아도 옆 칸으로 넘어갈 통로는 같은 곳에 있어야 했습니다. 객차 중심 간격은 14.2유닛입니다. 처음 세 칸의 중심이 가로 좌표 0, 14.2, 28.4라면 통로 두 개의 중심은 7.1과 21.3이 됩니다.

저는 객차와 통로에 쓸 좌표를 따로 두고, 통로 쪽은 절반인 7.1씩 두 번 옮겼습니다.

```csharp
TrainPrefabX += 14.2f;
BridgePrefabX += 7.1f;
GameObject bridge = Instantiate(middle_Bridge, new Vector2(BridgePrefabX, -1.75f), Quaternion.identity);
BridgePrefabX += 7.1f;
```

첫 칸을 놓고 이 네 줄을 실행하면 `TrainPrefabX`는 14.2로 먼저 갑니다. `BridgePrefabX`는 도중에 7.1에서 한 번 멈춰 통로를 놓고 14.2에 도착합니다. 다음 칸을 만들 때 두 좌표가 나란히 출발하니 똑같이 반 칸만 더 가면 두 번째 통로를 놓을 자리입니다.

## 같은 객차에 들어서도 적은 다른 자리에

세 번째와 네 번째에 같은 객차를 뽑았다고 해 보겠습니다. 적까지 객차에 미리 붙여 뒀다면 방금 치른 전투를 그대로 한 번 더 하게 됩니다. 저는 객차를 놓은 뒤 그 안에서 적의 위치와 종류를 따로 정했습니다.

먼저 [각 객차의 중심을 기준으로 가로 범위](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L24-L32)를 잡고, 그 안에 [적이 나타날 수 있는 지점 열 곳](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L45-L63)을 만듭니다. 열 곳을 전부 채우는 건 아닙니다. [적 하나를 생성할 때마다](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L80) 첫 줄에서 자리를 고르고 두 번째 줄에서 그 자리에 놓을 적을 고릅니다.

```csharp
int spawnpoint = Random.Range(0, monsterSpawnRule-1);
int monsterspawn = Random.Range(0, Monsters.Length);
```

여기서 제가 위치를 뽑는 범위를 하나 줄이는 실수를 했습니다. 정수형 `Random.Range`는 두 번째 인수를 결과에 포함하지 않습니다. 적의 종류에는 배열 길이를 그대로 넘겼으니 마지막 종류도 나옵니다. 위치에는 후보 수 10에서 1을 뺀 9를 넘겼습니다. 이 범위에서는 0번부터 8번까지만 뽑히고 **열 번째 자리인 9번은 비어 있게 됩니다.** 후보 열 곳을 다 쓰려면 상한에 목록 길이인 `monsterSpawnPoints.Count`를 그대로 넘겨야 합니다.

## 카메라가 따라갈 칸은 바닥에 적어 뒀습니다

똑같이 생긴 두 객차 사이를 건널 때도 화면은 한 칸씩 넘어가야 합니다. 그래서 `Trains`에 객차를 넣으면서 배열 인덱스를 그 칸 바닥의 `groundIndex`에 적었습니다. 보안관이 세 번째 칸을 밟으면 [카메라가 향하는 곳](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L83-L87)은 `Trains[2]`의 중심입니다. 다음 칸을 밟으면 같은 모양이라도 번호는 3으로 바뀝니다.

이 번호를 기준으로 지금 있는 칸과 앞뒤 한 칸씩만 켰습니다. 가령 2번 칸에 서 있으면 1, 2, 3번을 켜면 됩니다. 그런데 [앞뒤 칸을 한꺼번에 찾도록 짠 코드](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L100-L125)가 출발칸에서 문제를 일으켰습니다.

출발칸 번호는 0입니다. 이전 칸을 찾으려고 `Trains[-1]`을 읽으면 예외가 나고, 같은 `try` 안에서 다음 칸을 읽는 줄까지 건너뜁니다. 예외를 처리하면서 이전 칸 자리에 출발칸을 넣어 줘도 다음 칸은 갱신되지 않습니다. 출발할 때 두 번째 칸이 켜졌던 건 [열차를 조립한 직후](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L191-L197) 제가 다음 칸에 미리 넣어 둔 `Trains[1]`이 그대로 남아 있었기 때문입니다.

## 2026년 NHN 해커톤 예선에서 다시 쓴 객차 번호

7년 뒤 [Wasteland Railroad](/posts/wasteland-cargo/)를 만들 때 앱잼에서 짰던 열차 생성 코드를 Unity 6로 옮겼습니다. 바닥에 객차 번호를 적는 방식은 그대로 쓰고, [앞뒤 번호를 배열 범위 안으로 맞춘 다음 객차를 꺼내도록](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L143-L163) 순서를 바꿨습니다.

열 칸짜리 열차라면 이전·현재·다음 번호가 출발할 때는 `0, 0, 1`, 마지막에는 `8, 9, 9`가 됩니다. 양 끝에선 두 칸만, 중간에선 세 칸이 켜집니다. 이제 첫 칸에서도 다음 칸을 그 자리에서 정할 수 있습니다. 새 게임에선 이 바닥 번호가 바뀌는 순간을 기준으로 화물칸을 얼마나 빨리 되찾았는지도 계산합니다.
