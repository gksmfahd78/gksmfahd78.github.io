---
title: 3초 기다리라고 했는데, 왜 0.6초 만에 움직일까?
kind: 개발 노트
description: 하이톤과 인디게임 위크엔드의 이동 코드를 비교했습니다. 달리기가 끝나는 순간 대기 중인 캐릭터의 속도와 자세가 어떻게 갈라지는지 따라갑니다.
cover: /assets/diary/storkgame.webp
alt: 초록 언덕 위 징검다리에서 마주 보고 있는 황새와 고양이
repo: gksmfahd78/stork-delivery
tags:
- Unity
- C#
- 상태 관리
- 하이톤
date: 2026-12-21 16:52:51 +0900
series: 코드를 다시 읽다
---

황새가 제자리에 서 있는 자세로 바닥을 미끄러져 간다면 어디부터 봐야 할까요? 애니메이션 파일을 열기 전에 확인해 볼 숫자가 두 개 있습니다. **달리기가 끝날 때까지 남은 시간과 기다리기가 끝날 때까지 남은 시간**입니다.

[하이톤에서 만든 Stork Delivery](https://gksmfahd78.github.io/posts/stork-delivery/)에서 저는 황새의 이동을 맡았습니다. 예전 코드를 다시 읽다가 2018년 인디게임 위크엔드 때 썼던 [Unity to Unity의 이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)와 [하이톤의 이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)를 나란히 놓아 봤습니다. 두 파일에서 공백을 빼고 비교하면 내용이 같습니다. 한 게임에서 만든 규칙이 다음 게임의 황새에게도 고스란히 이어졌습니다.

아래에서는 두 명령이 겹치는 상황을 가정해 프레임마다 코드가 어떤 값을 쓰는지 따라가 보겠습니다.

## 0.4초 간격으로 두 가지 명령이 들어오면

황새가 평지에서 달리기를 시작합니다. 달리는 시간은 1초입니다. 0.4초가 지났을 때 두 번째 표지판을 만나 3초 동안 기다리라는 명령을 받습니다. 다른 명령은 들어오지 않는다고 해 볼게요. 실제 [행동 편집기](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)는 조건을 확인하고 행동 값의 범위에서 수치를 뽑습니다. 여기서는 계산이 잘 보이도록 두 시간을 고정했습니다.

첫 번째 명령은 시작 후 1초에 끝납니다. 두 번째 명령은 3.4초에 끝나야 합니다. 둘 사이에 약 2.4초가 있습니다.

| 시작 후 | 일어난 일 | 다음 이동에 쓸 속도 | 지상에서 보이는 자세 |
| --- | --- | --- | --- |
| 0초 | 달리기 시작 | 달리기 | Run |
| 0.4초 | 기다리기 시작 | 0 | Stay |
| 1초 무렵 | 달리기만 종료 | 걷기 | Stay |
| 3.4초 무렵 | 기다리기도 종료 | 걷기 | Walk |

표에서 이상한 줄은 세 번째입니다. 황새가 기다리기 시작한 지 겨우 0.6초가 됐는데, 이미 다음 이동 속도는 걷기로 돌아와 있습니다.

<div class="reading-demo" data-lab="timers"></div>

## 달리기가 끝날 때 왜 걷게 했을까?

달리기만 놓고 보면 자연스럽습니다. 평소에는 걷다가 잠깐 빨라지고, 정해 둔 시간이 지나면 원래 속도로 돌아옵니다. 기다리기도 마찬가지입니다. 잠깐 멈췄다가 시간이 지나면 다시 걷습니다.

문제는 [두 행동이 끝날 때 실행하는 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L273-L288)가 각각 같은 변수에 값을 쓴다는 데 있습니다.

```csharp
void stopWaiting()
{
    AiMoveSpeed = AiWalkSpeed;
}

void StopDash()
{
    AiMoveSpeed = AiWalkSpeed;
}
```

[Wait가 호출되면](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L258) 속도를 0으로 만들고 대기 시간을 저장합니다. 그동안 달리기 타이머도 계속 줄어듭니다. 달리기가 끝나는 순간 `StopDash`는 남은 대기 시간을 확인하지 않고 바로 걷는 속도를 씁니다.

## 화면에서는 왜 가만히 있을까?

[Update의 앞부분](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L100)에서 먼저 가로 속도를 계산합니다. 그다음에 표지판을 확인하고 두 타이머를 줄입니다. 그래서 달리기 종료 함수가 바꾼 속도는 다음 `Update`부터 가로 이동에 쓰입니다.

자세는 [LateUpdate에서 따로 고릅니다](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L133-L164). 땅에 닿아 있다면 대기 시간이 남았는지부터 봅니다. 1.1초 시점에는 기다릴 시간이 약 2.3초나 남았으니 화면은 여전히 `Stay`입니다. 몸을 움직이는 쪽과 그림을 고르는 쪽이 서로 다른 질문에 답하고 있었습니다.

## 다시 만든다면 먼저 정할 규칙

기다리는 동안에도 달리기 시간이 흘러야 할까요? 이건 게임 규칙에 따라 달라집니다. 여기서는 기존처럼 두 시간을 계속 줄이되, **기다릴 시간이 남아 있는 동안에는 다른 행동이 이동을 재개할 수 없다**고 정해 보겠습니다.

지상에서 이미 걷기를 시작한 상태라면 다음처럼 속도와 자세를 한 번에 고를 수 있습니다. 지금 다시 설계해 본 의사코드입니다.

```text
대기 시간이 남았다면  → 속도 0, 대기 자세
달릴 시간이 남았다면  → 달리는 속도, 달리기 자세
나머지 경우           → 걷는 속도, 걷기 자세
```

이제 타이머가 시간을 다 썼을 때 할 일은 남은 시간을 0으로 만드는 것뿐입니다. 누가 마지막으로 속도 변수에 값을 썼는지 추적할 필요가 없어집니다.

테스트를 하나만 추가한다면 3.4초가 지난 뒤에 확인하지 않겠습니다. 그때는 두 방식 모두 멀쩡하게 걷고 있으니까요. **시작 후 1.1초에 대기 자세가 유지되고 가로 속도도 0인지**를 함께 확인하겠습니다. 두 타이머가 서로 다른 답을 내는 바로 그 순간입니다.
