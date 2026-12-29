---
title: 제19회 앱잼에서 만든 열차 게임 Railroad
kind: 대회 후기
description: 선물 상자에서 총을 꺼내 산타를 구하러 가는 게임을 만들었다. 내가 짠 코드에는 적이 나올 자리가 열 곳 있는데, 마지막 자리는 아무리 기다려도 비어 있다.
cover: /assets/diary/railroad.jpg
alt: Railroad의 보안관이 선물 상자를 발견한 열차 안 게임 화면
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

2019년 12월 21일, 제19회 앱잼에서 받은 주제는 ‘선물’이었다. 우리 게임에선 선물 상자를 열면 총이 나온다.

![객차에서 선물 상자를 발견한 보안관](/assets/diary/railroad.jpg)

크리스마스를 없애려는 악당들이 산타를 납치하고 선물까지 훔쳐서 열차로 도망갔다. 플레이어는 그 열차에 올라탄 보안관이다. 상자에서 나온 총으로 적을 잡아 탄창을 채우고, 보스를 지나 조종실까지 가서 폭주하는 열차를 멈춰야 한다. [당시 발표 자료](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Public/%EA%B2%8C%EC%9E%84_%EB%B0%A9%ED%83%84%EC%86%8C%EB%85%84%EB%8B%A8_%EB%A0%88%EC%9D%BC%EB%A1%9C%EB%93%9C.pptx)를 보면 총 말고도 직접 꺼내 쓰는 아이템과 갖고만 있어도 효과가 있는 아이템을 따로 만들어 뒀다.

다섯 명이 다음 날인 22일까지 24시간 동안 만든 2D 로그라이크 액션 게임 **Railroad**다. 앱잼 엔터테인먼트 부문 장려상(3위)을 받았다. 나는 열차를 만들고 그 안에 적을 배치했다.

## 같은 객차가 연달아 나오면

보스한테 죽으면 열차 맨 뒤에서부터 방금 지나온 객차를 전부 다시 거쳐야 한다. 그래서 새 게임을 시작할 때마다 중간에 들어갈 객차를 무작위로 골랐다. [출발칸, 보스 방, 조종실](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L142-L190)은 위치를 고정했다. 그래야 열차를 어떻게 조합하든 마지막엔 보스를 잡고 조종실로 들어간다.

Unity에서 객차를 종류별로 미리 만들어 두고 하나씩 뽑아 옆으로 붙였다. 객차 중심 사이의 거리는 14.2유닛. 객차 두 개를 가로 좌표 0과 14.2에 놓으면 통로가 들어갈 자리는 그 중간인 7.1이다.

```csharp
TrainPrefabX += 14.2f;
BridgePrefabX += 7.1f;
GameObject bridge = Instantiate(middle_Bridge, new Vector2(BridgePrefabX, -1.75f), Quaternion.identity);
BridgePrefabX += 7.1f;
```

통로를 놓을 땐 반 칸씩 두 번 움직였다. 반 칸 가서 통로를 만들고 반 칸 더 가면 다음 객차의 중심에 와 있다. 다음 통로도 거기서 7.1만큼 가면 되니까 21.3에 놓인다.

이렇게 뽑다 보면 똑같이 생긴 객차가 연달아 나오기도 한다. 객차 안에 적까지 넣어 뒀다면 통로를 건너자마자 방금 싸운 적을 같은 자리에서 또 만날 수 있다. 적은 객차가 정해진 뒤에 따로 뽑았다.

## `생성 + 9`

[객차의 중심을 기준으로 좌우 범위](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L24-L32)를 잡고, 그 안에서 [적이 나올 자리 열 곳](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L45-L63)을 만들었다. 한 곳 만들 때마다 로그도 한 줄씩 찍었다.

`Debug.Log("생성 + " + i);`

로그는 0부터 9까지 다 찍히는데 정작 9번 자리엔 적이 안 나온다. [적을 뽑는 코드](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L80)에서 내가 한 줄을 잘못 썼다.

```csharp
int spawnpoint = Random.Range(0, monsterSpawnRule-1);
int monsterspawn = Random.Range(0, Monsters.Length);
```

첫 줄은 위치를, 바로 다음 줄은 적의 종류를 뽑는다. 아래에서는 배열 길이를 그대로 넘겨 놓고 위에서만 굳이 1을 뺐다. 정수형 `Random.Range`는 끝값을 포함하지 않으니 `Random.Range(0, 9)`에서 나오는 건 0부터 8까지다. 로그를 아무리 들여다봐도 모를 일이다. 찍어 둔 건 자리를 **만든** 쪽이니까.

같은 자리를 여러 번 뽑을 수도 있었다. 앱잼 때 코드는 적 하나를 놓고 나서도 열 곳짜리 목록을 그대로 쓴다.

## 몇 년 뒤에 다시 쓴 코드

2026년 NHN 해커톤 예선을 준비하면서 이 열차를 Unity 6로 옮겼다. [이번에 적을 배치한 부분](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L57-L82)에서는 쓸 수 있는 자리만 `pointBag`에 담고 `Random.Range(0, pointBag.Count)`로 뽑는다. 하나를 쓰면 목록에서 바로 뺀다. 이제 마지막 자리도 뽑히고, 먼저 고른 자리에 다음 적이 겹쳐 나오지도 않는다.

그대로 가져간 것도 있다. 앱잼 때 나는 객차를 `Trains` 배열에 넣으면서 바닥에 배열 번호를 적어 뒀다. 이게 `groundIndex`다. 세 번째와 네 번째 객차가 똑같이 생겼더라도 바닥 번호는 2에서 3으로 바뀌니 [카메라](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L83-L87)는 `Trains[3]`의 중심을 따라가면 됐다.

이 번호로 지금 있는 칸과 앞뒤 한 칸씩을 켜는 코드가 유독 복잡했다. [당시엔 앞뒤 칸을 같은 `try` 안에서 찾았다.](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L100-L125) 출발칸에선 이전 칸인 `Trains[-1]`을 읽다가 예외가 나서 다음 칸을 읽는 줄까지 건너뛴다. 예외 처리에서도 이전 칸만 출발칸으로 바꿔 준다. 그런데 막상 게임을 시작하면 두 번째 칸은 켜져 있다. [열차를 만들자마자](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L191-L197) 다음 칸에 넣어 둔 `Trains[1]`이 그대로 남아 있었기 때문이다.

[Unity 6로 옮길 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L143-L163)는 맨 앞과 맨 뒤에서 번호만 조정했다. 열 칸짜리 열차라면 출발할 때는 이전·현재·다음이 `0, 0, 1`이고 마지막엔 `8, 9, 9`다. 양 끝에서는 두 칸만 켜진다.

새 게임 [Wasteland Railroad](/posts/wasteland-cargo/)에선 바닥 번호가 바뀌면 시간도 재고 양쪽 문도 닫아야 했다. 카메라는 바로 옮겨도 됐지만 문까지 바로 닫으면 보안관이 끼었다.
