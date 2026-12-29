---
title: Stork Delivery에 남아 있는 달리기 타이머 버그
kind: 개발 노트
description: 달리던 황새를 멈춰 세우면 가만히 선 자세로 미끄러질 수 있다. 대기 시간이 남아 있는데도 걷는 속도로 돌아가는 구간을 따져 봤다.
cover: /assets/diary/storkgame.webp
alt: 초록 언덕 위 징검다리에서 마주 보고 있는 황새와 고양이
repo: gksmfahd78/stork-delivery
tags:
- Unity
- C#
- 상태 관리
- 하이톤
date: 2026-12-21 16:52:51 +0900
series: 직접 해 보는 코드 실험
---

[Stork Delivery](https://gksmfahd78.github.io/posts/stork-delivery/)에서 황새한테 3초 기다리라고 해도 0.6초쯤 지나면 다시 움직일 수 있다. 가만히 서 있는 자세로, 발도 안 떼고.

2020년 하이톤에서 황새의 이동을 맡으면서 [Unity to Unity에서 쓰던 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)를 가져왔다. 이번에 그 코드를 다시 읽다가 발견한 문제다. 달리기 도중 다른 명령을 받는 경우를 가정하고, 코드에 맞춰 시간을 계산해 봤다.

평지에 표지판을 두 개 놓고 [편집기](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)에서 고른 두 행동이 아래 시점에 한 번씩 실행되는 상황이다. 다른 명령은 없다.

- 0초에 첫 번째 표지판에서 1초간 달리기
- 0.4초에 두 번째 표지판에서 3초간 기다리기

두 번째 표지판이 좀 더 멀리 있어서 달리기를 끝내고 도착하면 황새는 3초를 꼬박 기다린다.

## 멈춘 뒤에도 달리기 시간은 줄고 있었다

[`Wait`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L258)에 써 둔 건 두 줄이다.

```csharp
void Wait(float Duration)
{
    AiMoveSpeed = 0;
    _waitingTimer = Duration;
}
```

속도는 0, 남은 대기 시간은 3초. 여기까지는 맞다. 그런데 달리기 타이머 `_aiDashTimer`에 아직 0.6초가 남아 있다. `Wait`에서는 이 값을 건드리지 않고 [두 타이머](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)는 계속 같이 줄어든다.

출발한 지 1초쯤 지나면 달리기가 끝나고 [종료 함수 둘](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L273-L288) 중 `StopDash`가 불린다.

```csharp
void StopDash()
{
    AiMoveSpeed = AiWalkSpeed;
}

void stopWaiting()
{
    AiMoveSpeed = AiWalkSpeed;
}
```

대기가 끝나려면 아직 2.4초나 남았는데 `StopDash`에서 걷는 속도를 넣어 버렸다. 둘 중 어느 타이머가 먼저 끝나든 걷게 짜 놓은 셈이다.

그렇다고 바로 그 프레임에 움직이진 않는다. [`Update` 앞부분](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)에서 이번 프레임에 쓸 `AiVelocity.x`를 이미 계산해 놨다. 타이머를 줄이고 `AiMoveSpeed`를 바꾸는 건 그 뒤라서, 새 속도로 계산하는 건 다음 프레임부터다.

## 1.1초에 멈춰서 보면

달리기가 끝난 지 0.1초가 지났다. 속도는 이미 걷는 속도다. 그런데 [`LateUpdate`에서 부르는 `UpdateGraphic`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L164)은 황새가 땅에 있으면 일단 대기 시간이 남았는지부터 본다. 아직 2.3초가 남았으니 애니메이션은 `Stay`다.

아래는 두 타이머를 0.1초 단위로 계산한 예시다. 앞에서 얘기한 한 프레임 차이는 생략했다. 처음 열면 속도와 자세가 엇갈리는 1.1초에 맞춰져 있다.

<div class="reading-demo" data-lab="timers"></div>

지금 고친다면 `StopDash`와 `stopWaiting`에 각각 써 놓은 속도 대입부터 빼겠다. 두 타이머를 먼저 갱신하고 애니메이션 쪽에서 이미 쓰고 있는 순서대로 속도까지 같이 정하면 된다.

```text
기다릴 시간이 남아 있으면  → 속도 0, 대기 자세
그 밖에 달릴 시간이 남으면  → 달리기 속도, 달리기 자세
둘 다 끝났으면             → 걷기 속도, 걷기 자세
```

테스트를 짠다면 중간에 한 번 끊어서 보겠다. 1.1초에는 `Stay`에 가로 속도 0, 3.4초가 지나면 `Walk`에 걷는 속도. 마지막에 잘 걷는지만 확인하면 지금 코드도 통과한다.
