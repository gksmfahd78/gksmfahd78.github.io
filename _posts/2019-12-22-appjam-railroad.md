---
title: 앱잼 장려상, 선물 상자로 산타를 구하는 Railroad
kind: 대회 후기
description: 제19회 앱잼에서 만든 Railroad의 객차를 어떻게 이어 붙이고 칸마다 적을 배치했는지 돌아봤습니다.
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

제19회 앱잼에서 저희 팀은 산타를 구하러 가는 2D 로그라이크 액션 게임 **Railroad**로 **엔터테인먼트 부문 장려상**(3위)을 받았습니다. 저는 열차를 구성하고 칸마다 적을 배치하는 일을 맡았습니다. 첫 칸과 보스 방, 조종실의 위치는 고정하고 그 사이만 매번 무작위로 채웠어요.

2019년 12월 21일부터 22일까지 다섯 명이 24시간 동안 만든 게임입니다. 당시 대회 주제는 ‘선물’이었죠.

## 산타의 선물 상자에서 총이 나옵니다

크리스마스를 없애려는 악당들이 산타를 납치하고 선물까지 훔쳐 열차에 올라탑니다. 플레이어는 보안관이 되어 그 뒤를 쫓습니다. 열차 안에서 선물 상자를 발견하면 뚜껑부터 열어 봐야 해요. 악당들과 싸울 총과 아이템이 그 안에 들어 있거든요.

![객차에서 선물 상자를 발견한 보안관](/assets/diary/railroad.jpg)

[앱잼 발표 자료](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Public/%EA%B2%8C%EC%9E%84_%EB%B0%A9%ED%83%84%EC%86%8C%EB%85%84%EB%8B%A8_%EB%A0%88%EC%9D%BC%EB%A1%9C%EB%93%9C.pptx)에 정리한 아이템 중에는 필요할 때 꺼내 쓰는 것도 있고, 가지고 있는 동안 효과가 이어지는 것도 있습니다. 적을 쓰러뜨리며 탄창을 보충하고 보스를 지나 조종실까지 가야 폭주하는 열차를 멈출 수 있죠. 보스 앞에서 쓰러지면 다시 첫 칸부터 출발합니다.

두 번째 판에도 같은 길을 지나 같은 자리에서 적을 만난다면 곧 위치를 외우겠죠. 그래서 저는 객차를 어떤 순서로 이을지, 각 칸 안에서 적이 어디에 나타날지를 따로 뽑았습니다.

## 출발칸과 조종실 사이를 채우는 법

매번 달라지는 열차에도 [자리를 정해 둔 칸](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L142-L190)이 세 곳 있습니다. 첫 칸은 출발 지점, 끝에서 두 번째는 보스 방, 마지막은 조종실입니다. 출발 지점에서 보스 방까지 가는 길은 미리 만들어 둔 여러 모양의 객차 중에서 무작위로 골라 채웠어요.

객차를 놓을 때마다 옆 칸으로 건너갈 통로도 함께 만들었습니다. 객차 중심 사이의 거리는 14.2유닛. 첫 세 칸의 중심이 가로 좌표 0, 14.2, 28.4에 있으면 그 사이를 잇는 두 통로는 7.1과 21.3에 놓여야 하죠.

그래서 당시 코드에는 통로의 좌표에 7.1을 더하는 줄이 두 번 나옵니다.

```csharp
TrainPrefabX += 14.2f;
BridgePrefabX += 7.1f;
GameObject bridge = Instantiate(middle_Bridge, new Vector2(BridgePrefabX, -1.75f), Quaternion.identity);
BridgePrefabX += 7.1f;
```

처음 7.1을 더하면 지금 만든 객차와 다음 객차의 한가운데에 닿습니다. 거기에 통로를 놓고 나머지 반 칸을 옮기면 두 좌표가 모두 다음 객차의 중심에 맞춰져요.

## 열 번째 자리에는 적이 나오지 않았다

한 열차에 같은 객차가 두 번 들어갈 수도 있습니다. 각 칸마다 [객차 중앙을 기준으로 가로 범위](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L24-L32)를 잡고 그 안에 적이 나타날 [후보 지점 열 곳](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L45-L63)을 만들었습니다. [배치 함수](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L80)는 적 하나를 만들 때마다 그중 한 곳과 적의 종류를 각각 뽑습니다.

이번에 코드를 다시 읽다가 실수를 하나 발견했습니다. 열 번째 지점은 애초에 뽑힐 수가 없더군요. 위치와 적의 종류를 고르는 두 줄을 나란히 보면 이유가 보입니다.

```csharp
int spawnpoint = Random.Range(0, monsterSpawnRule-1);
int monsterspawn = Random.Range(0, Monsters.Length);
```

정수형 `Random.Range`는 두 번째 인수보다 작은 값만 뽑습니다. 둘째 줄에는 적의 종류 수를 그대로 넘겼으니 마지막 종류도 나올 수 있죠. 그런데 첫 줄에서는 후보 수 10에서 1을 뺀 9를 넘겼습니다. 뽑히는 건 0번부터 8번까지예요. 지금 고친다면 첫 줄에도 `monsterSpawnPoints.Count`를 그대로 넘기고 9번이 나오는지 확인하겠습니다.

## 바닥에 객차 번호를 적어 둔 이유

같은 모양의 객차 두 칸을 지나더라도 보안관이 다음 칸에 들어서면 카메라도 한 칸 앞으로 움직여야 합니다. 저는 객차를 배열에 넣을 때 바닥의 `groundIndex`에 배열 번호를 적어 뒀습니다. 세 번째 칸을 밟으면 번호가 2가 되고, [카메라](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L83-L87)는 `Trains[2]`의 중심을 향해 움직입니다.

이 번호는 화면에 남겨 둘 객차를 고를 때도 씁니다. 현재 칸과 앞뒤로 한 칸씩만 켜 두려면 이웃한 두 칸의 번호도 알아야 하거든요. [당시 코드](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L100-L125)에서는 현재 번호에서 1을 뺀 칸을 먼저 읽고, 그다음에 1을 더한 칸을 읽어요. 첫 칸에서는 `Trains[-1]`을 읽다가 예외가 나서 뒤쪽 칸을 첫 칸으로 대신합니다. 같은 `try` 블록 안에 있던 다음 칸을 읽는 줄도 건너뛰죠.

그렇다면 출발할 때 두 번째 칸은 어떻게 켰을까요? [열차를 다 만든 직후](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L191-L197)에 이미 다음 칸을 `Trains[1]`로 지정해 두었습니다. 첫 칸에서 매번 예외가 나도 그 값이 그대로 남는 겁니다.

2026년에는 이 열차를 바탕으로 [Wasteland Railroad](/posts/wasteland-cargo/)라는 새 게임을 만들면서 앞뒤 칸을 찾는 부분을 손봤습니다. [새 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L143-L163)에서는 배열을 읽기 전에 양쪽 번호를 각각 범위 안으로 맞춥니다. 열 칸짜리 열차라면 이전·현재·다음 칸의 번호가 출발할 때는 0, 0, 1이고 조종실에 도착하면 8, 9, 9가 되는 식이죠. 현재 칸에서 한 칸 거리까지만 켜 두니 양 끝에서는 두 칸, 중간에서는 세 칸이 남습니다.
