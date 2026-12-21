---
title: 황새는 왜 점프하지 않았을까?
kind: 대회 후기
description: 하이톤 대상작 Stork Delivery에서 황새가 발판을 보고 걷거나 뛰도록 만든 과정입니다.
cover: /assets/diary/storkgame.webp
alt: 초록 언덕 위 징검다리에서 마주 보고 있는 황새와 고양이
repo: gksmfahd78/stork-delivery
tags:
- 하이톤
- Unity
- C#
- 게임잼
written: '2026-12-21'
---

황새 앞에 낭떠러지가 있습니다. 편집기를 열어 낭떠러지 앞에서 점프하라는 블록을 놓았습니다. 이번에는 같은 자리에 발판을 하나 더 놓고 황새를 출발시킵니다. 점프 블록을 그대로 뒀는데도 황새는 걸어서 건넙니다.

이 장면에서 바뀐 건 발판 하나입니다. 그런데 블록을 어디에 놓았는지, 황새가 무엇을 봤는지, 그 절벽에서 이미 뛰었는지에 따라 점프 한 번의 결과가 달라집니다. 제가 맡은 이동 코드에서 그 순서를 따라가 봤습니다.

## 길도 행동도 플레이어가 정하는 게임

2020년 1월, 제6회 하이톤의 주제는 ‘복덩이’였습니다. 저희 팀은 새해 첫날 황새가 배달하다 잃어버린 아기를 복덩이로 정했습니다. 개발자 두 명과 디자이너 한 명이 함께 아기를 다시 찾으러 가는 블록 코딩 게임 Stork Delivery를 만들었고, 게임 부문 대상(1위)을 받았습니다.

화면 아래에는 길이와 모양이 다른 발판이 있습니다. 발판을 끌어다 놓아 길을 잇고, `Tab`을 눌러 편집기를 엽니다. ‘1m쯤 앞에 낭떠러지가 있으면’과 ‘점프한다’를 한 줄에 놓으면 첫 번째 규칙이 생깁니다.

![황새가 서 있는 발판과 화면 아래의 블록들](/assets/diary/stork.png)

저는 2018년 인디게임 위크엔드에서 실험한 [캐릭터 이동 규칙](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)을 황새에게 적용했습니다. 처음 바닥에 착지하면 오른쪽으로 걷기 시작합니다. 그 뒤로는 한 걸음마다 앞에 무엇이 있고 얼마나 가까운지 살펴야 합니다.

## 황새 발밑과 절벽 아래는 다른 자리입니다

발밑이 비었는지 확인하는 코드가 이미 있습니다. [GetIsGrounded](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L184)는 황새 몸에서 아래로 짧은 선을 쏴서 바닥에 닿는지 봅니다. Unity에서 이렇게 선을 따라 충돌하는 물체를 찾는 기능을 `Physics2D.Raycast`라고 합니다.

발밑에 바닥이 사라질 때까지 기다리면 황새가 이미 발판 끝을 지났을 수 있습니다. 점프할 곳은 조금 앞에서 찾아야 합니다. 그래서 [절벽을 감지하는 부분](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129)에서는 오른쪽으로 먼저 선을 쏩니다. 절벽 표시를 만나면 이번에는 그 표시가 있는 자리에서 아래쪽으로 한 번 더 쏩니다.

아래는 절벽을 만난 경우만 남긴 축약 코드입니다.

```csharp
var below = Physics2D.Raycast(
    hit.collider.transform.position,
    Vector2.down, _cliffRecheckDistance, _groundMask
);
if (below.collider == null)
    MoveByAiPattern(CONDITION.ThereIsCliff, hit.distance, hit.collider);
```

중요한 건 두 번째 선이 출발하는 위치입니다. 황새가 서 있는 자리에는 두 경우 모두 바닥이 있습니다. 달라지는 곳은 절벽 표시 아래입니다. 플레이어가 거기에 발판을 놓아 두 번째 선이 닿으면 낭떠러지 조건을 편집기에 보낼 일이 없어집니다.

## 블록 두 개가 만나야 한 줄이 됩니다

틈이 그대로 남아 있다면 이제 편집기에서 행동을 찾아야 합니다. 팀의 [블록 편집기](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L35-L55)에는 규칙을 담는 자리가 16줄 있습니다. 화면에 나란히 놓인 두 칸에 같은 줄 번호를 부여합니다. 칸 번호를 2로 나눠 정수 부분만 쓰기 때문에 0번과 1번 칸은 첫째 줄, 2번과 3번 칸은 둘째 줄에 들어갑니다.

낭떠러지 블록은 첫째 줄에 두고 점프 블록을 둘째 줄로 옮기면 어떻게 될까요? 다른 블록이 없다면 첫째 줄에는 행동이 없고 둘째 줄에는 조건이 없습니다. [GetWhatToDo](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)는 두 칸이 모두 채워진 줄만 살피므로 두 줄 다 건너뜁니다.

줄을 맞춰도 거리 검사가 남습니다. [편집기 장면의 설정](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)을 보면 감지한 거리를 120으로 나눠 블록에 전달합니다. [가까운 절벽 조건](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L9210-L9215)의 범위는 0부터 1.5까지입니다. 여기서 경계값을 넣어 보면 ‘쯤’이라는 말이 코드에서 어떤 뜻인지 보입니다.

| 감지 거리 | 120으로 나눈 값 | 거리 검사 |
| --- | --- | --- |
| 120 | 1 | 통과 |
| 180 | 1.5 | 통과하지 않음 |
| 181 | 약 1.51 | 통과하지 않음 |

[범위를 검사하는 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/CodeItem.cs#L75-L89)는 최솟값보다 크고 최댓값보다 작은 경우만 통과시킵니다. 180에서 한 걸음 가까워지면 그때부터 행동을 고를 수 있습니다.

## 한 절벽에서 점프할 기회는 몇 번일까

조건이 맞아도 바로 점프가 결정되지는 않습니다. 편집기는 0부터 99까지 정수를 하나 뽑고, 그 값이 장면에 설정된 30보다 작을 때 해당 줄의 행동을 돌려줍니다. 이 숫자를 보고 절벽 열 개 중 세 개에서 뛴다고 해석하면 이상해집니다. 황새가 같은 절벽을 여러 프레임 동안 보고 있기 때문입니다.

규칙이 한 줄뿐이고 첫 프레임에 52가 나왔다고 가정해 보겠습니다. 행동은 `None`입니다. 그다음 프레임에도 거리 조건이 맞고 이번에는 12가 나오면 점프를 고릅니다. [이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L186-L221)는 그때 절벽의 충돌체와 점프를 한 쌍으로 기록합니다. 아무 행동도 고르지 못한 첫 프레임은 기록하지 않습니다.

[점프 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L290-L294)는 정해진 힘에 블록에서 받은 강도를 곱해 황새에게 가합니다. 이미 뛰었는데 같은 절벽에서 또 점프를 실행하면 공중에서 힘을 더 받습니다. 앞서 기록한 쌍을 확인하는 이유입니다. 다음 절벽은 충돌체가 다르므로 같은 블록으로 다시 뛸 수 있습니다.

황새가 뛰지 않는 장면을 살펴볼 때 저는 이 순서로 구분합니다. 발판이 틈을 메웠다면 편집기를 호출하기 전에 답이 나옵니다. 틈이 열려 있다면 블록이 같은 줄에 놓였는지, 거리가 범위 안에 들었는지, 이미 그 자리에서 한 번 뛰었는지를 차례로 보면 됩니다.
