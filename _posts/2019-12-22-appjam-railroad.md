---
title: "앱잼에서 만든 Railroad, 선물 상자를 열면 총이 나온다"
kind: 대회 후기
description: "2019년 크리스마스 직전, 제19회 앱잼에서 다섯 명이 산타를 구하는 게임을 만들었다. 나는 객차를 이어 붙이고 그 안에 적을 배치했다."
cover: /assets/diary/railroad.jpg
alt: Railroad의 보안관이 선물 상자를 발견한 열차 안 게임 화면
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

2019년 크리스마스를 나흘 앞두고 제19회 앱잼에 참가했다. 주제가 ‘선물’이었다. 우리 팀은 선물 상자에 총을 넣었다.

![객차에서 선물 상자를 발견한 보안관](/assets/diary/railroad.jpg)

악당들이 크리스마스를 없애겠다며 산타를 납치하고 선물까지 훔쳐 열차로 도망간다. 그 뒤를 쫓아 열차에 올라탄 보안관이 플레이어다. 상자를 열어 총을 구하고 적을 잡아 탄창을 채운다. 마지막엔 보스를 잡고 조종실에 들어가 폭주하는 열차를 멈춰야 한다.

총 말고도 아이템을 여럿 만들었다. [앱잼 발표 자료](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Public/%EA%B2%8C%EC%9E%84_%EB%B0%A9%ED%83%84%EC%86%8C%EB%85%84%EB%8B%A8_%EB%A0%88%EC%9D%BC%EB%A1%9C%EB%93%9C.pptx)에 필요할 때 꺼내 쓰는 것과 갖고만 있어도 효과가 있는 걸 나눠서 적어 뒀다.

그렇게 다섯 명이 12월 21일부터 22일까지 24시간 동안 2D 로그라이크 액션 게임 **Railroad**를 만들었다. 엔터테인먼트 부문 장려상(3위)을 받았다.

## 열차 한 대를 만드는 순서

내가 맡은 건 열차와 적 배치였다. 보스까지 갔다가 죽으면 열차 맨 뒤부터 다시 시작해야 한다. 어차피 다시 가야 할 길이라면 갈 때마다 조금씩 달라지게 해 봤다.

처음엔 [출발칸 하나, 보스 방, 조종실](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L142-L190)만 자리가 정해져 있다. 보스를 잡고 나면 바로 조종실로 가야 하니까 그 두 칸을 맨 끝에 붙였다. 출발칸에서 보스 방까지는 Unity에서 미리 만들어 둔 객차 중에 하나씩 무작위로 뽑아서 이어 붙인다.

연달아 같은 객차가 걸릴 때도 있다. 통로를 건넜는데 방금 잡은 적이 똑같은 자리에 또 서 있으면 옆 칸에 오긴 한 건지 헷갈릴 만하다. 그래서 객차를 다 붙인 다음에 적의 종류와 위치를 따로 뽑았다.

객차 사이에는 짧은 통로가 있다. 객차 중심에서 옆 칸 중심까지 14.2유닛이라 통로는 절반인 7.1유닛을 옮겨 붙였다.

```csharp
TrainPrefabX += 14.2f;
BridgePrefabX += 7.1f;
GameObject bridge = Instantiate(middle_Bridge, new Vector2(BridgePrefabX, -1.75f), Quaternion.identity);
BridgePrefabX += 7.1f;
```

처음 두 칸이 가로 좌표 0과 14.2에 있으면 통로가 7.1에 놓인다. 거기서 반 칸 더 가서 두 번째 객차 중심에 맞춰 놓은 게 마지막 줄이다. 다음에 같은 코드를 돌리면 두 번째 통로는 21.3에 생긴다.

객차가 생길 때마다 `Trains` 배열에 넣고 바닥에 순번을 붙였다. 세 번째 칸에서 네 번째 칸으로 넘어가면 바닥의 `groundIndex`가 2에서 3으로 바뀐다. 두 칸이 똑같이 생겨도 [카메라](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L83-L87)는 `Trains[3]`을 찾아가면 됐다.

## 적이 나올 자리는 열 곳인데 쓴 건 아홉 곳

2026년에 NHN 해커톤 예선을 준비하면서 내가 만들었던 열차를 Unity 6로 옮겼다. 앱잼 때 짠 적 배치 코드에는 이런 로그가 남아 있다.

`Debug.Log("생성 + " + i);`

객차 중심에서 [좌우로 범위](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L24-L32)를 잡고 그 안에 [적이 나올 자리](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawnPoint.cs#L45-L63)를 열 군데 만든다. 자리를 하나 만들 때마다 찍히니까 마지막 줄은 ‘생성 + 9’다. 여기까지는 열 자리가 다 있다. 내가 잘못 쓴 건 이 중에서 [한 자리를 고르는 첫 줄](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L80)이었다.

```csharp
int spawnpoint = Random.Range(0, monsterSpawnRule-1);
int monsterspawn = Random.Range(0, Monsters.Length);
```

아래 줄에서 적의 종류를 뽑을 땐 배열 길이를 그대로 썼는데, 바로 위에선 1을 더 뺐다. 정수로 `Random.Range(0, 9)`를 호출하면 0부터 8까지만 나온다. 9번 자리는 매번 비었고, 한 번 쓴 자리도 계속 후보에 남겨 둬서 나머지 아홉 곳엔 적이 겹쳐 나올 수 있었다.

지금이라면 로그를 한 줄 더 넣었을 것 같다. ‘생성 + 9’까지 찍히는 걸로 알 수 있는 건 자리가 열 개 만들어졌다는 것뿐이다. 실제로 적을 어디에 놓았는지는 그다음에 `spawnpoint`를 찍어 봐야 했다.

[새 게임에서는](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L57-L82) 쓸 수 있는 자리를 `pointBag`에 담고 `Random.Range(0, pointBag.Count)`로 뽑았다. 적 하나를 놓을 때마다 그 자리를 목록에서 빼면 마지막 자리까지 쓸 수 있고 겹칠 일도 없다.

<details markdown="1">
<summary>카메라가 출발칸에 있을 때 앞뒤 객차를 켜는 문제</summary>

카메라 주변의 객차만 켜 두려고 현재 칸과 앞뒤 칸을 찾는 코드를 짰다. [앱잼 버전](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L100-L125)에서는 앞뒤 칸을 같은 `try` 안에서 찾았다. 출발칸에서 이전 칸인 `Trains[-1]`을 읽다가 예외가 나면 다음 칸을 읽는 줄도 건너뛴다. 예외 처리에서는 이전 칸만 출발칸으로 바꿨다.

그래도 처음에 두 번째 칸이 보였던 건 [열차를 만들 때](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MapSpawn.cs#L191-L197) 다음 칸에 미리 넣어 둔 `Trains[1]`이 남아 있어서다.

[Unity 6로 옮길 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L143-L163)는 양 끝에서 배열을 벗어나지 않게 번호부터 맞췄다. 열 칸짜리라면 이전·현재·다음이 출발할 때는 `0, 0, 1`, 끝에선 `8, 9, 9`가 된다. 양 끝에서는 두 칸만 켜진다.

</details>

바닥에 붙인 번호는 [Wasteland Railroad](/posts/wasteland-cargo/)에서도 그대로 썼다. 이번엔 그 번호가 바뀔 때마다 객차 양쪽 문을 닫아 봤는데, 보안관이 문에 끼었다.
