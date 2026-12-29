---
title: "달리던 황새한테 3초만 기다리라고 했다"
kind: 개발 노트
description: "Stork Delivery의 이동 코드로 두 명령이 겹칠 때를 따져 봤다. 계산대로라면 황새는 0.6초만 서 있다가 발도 떼지 않고 미끄러진다."
cover: /assets/diary/storkgame.webp
alt: 초록 언덕 위 징검다리에서 마주 보고 있는 황새와 고양이
repo: gksmfahd78/stork-delivery
project: stork-delivery
subject: 달리기와 대기 타이머
part: 2
tags:
- Unity
- C#
- 상태 관리
- 하이톤
date: 2026-12-21 16:52:51 +0900
series: 직접 해 보는 코드 실험
---

황새에게 1초 동안 달리라고 했다. 출발한 지 0.4초 만에 ‘3초간 기다리기’ 명령을 받으면 얼마나 멈춰 있을까? 내가 짠 이동 코드대로 시간을 계산해 보니 **0.6초만 멈췄다가 남은 2.4초 동안은 서 있는 자세로 미끄러진다.**

2020년 하이톤에서 [Stork Delivery](https://gksmfahd78.github.io/posts/stork-delivery/)의 황새 이동을 맡으면서 [Unity to Unity의 이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)를 다시 썼다. [행동 편집기](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)는 행동을 고를 때 지속 시간도 뽑는다. 장면에 설정한 범위는 [달리기 0.5~1.5초](https://github.com/gksmfahd78/stork-delivery/blob/3c553bff14d156397699e150d1a52fadcc851253/Assets/Scenes/AiEditor.unity#L1296-L1301), [기다리기 2.5~3.5초](https://github.com/gksmfahd78/stork-delivery/blob/3c553bff14d156397699e150d1a52fadcc851253/Assets/Scenes/AiEditor.unity#L9470-L9475)다.

아래 예제에서는 두 범위의 가운데 값인 1초와 3초를 썼다. 평지에서 각 명령이 한 번씩만 들어온다고 가정하고, 속도가 반영되기까지 한 프레임 걸리는 시간은 생략했다.

<div class="reading-demo" data-lab="timers"></div>

## 걷게 만든 건 달리기 쪽이었다

기다리기를 시작하는 순간 [내가 해 둔 처리](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L258)는 이게 전부다.

```csharp
void Wait(float Duration)
{
    AiMoveSpeed = 0;
    _waitingTimer = Duration;
}
```

여기서 달리기까지 취소되면 좋겠는데, 달리기 타이머 `_aiDashTimer`에는 아직 0.6초가 남아 있다. 황새가 멈춰 있는 동안에도 [두 타이머](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)는 나란히 줄어든다. 그리고 달리기 시간이 다 되면 `StopDash`가 불린다.

[달리기와 기다리기를 끝내는 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L273-L288)를 붙여 놓고 보면 왜 그 자리에서 움직였는지 알 수 있다.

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

달리기가 끝나면 무조건 걸으라고 해 놨다.

자세를 고르는 [`UpdateGraphic`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L164)에서는 땅을 딛고 있는 황새에게 대기 시간이 얼마나 남았는지부터 확인한다. 출발한 지 1.1초가 됐을 때도 2.3초가 남아 있으니 `LateUpdate`에서 고르는 동작은 여전히 `Stay`다.

실제 움직임은 속도가 바뀐 다음 프레임부터다. [`Update` 앞부분](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)에서 가로 속도 `AiVelocity.x`를 계산한 뒤에 타이머를 처리하기 때문이다.

<h2 id="두-번째-표지판을-조금-더-멀리-옮기면">달리기가 끝난 뒤에 기다리라고 하면</h2>

달리기가 끝나고 기다리기 명령이 들어오면 황새는 3초를 꼬박 기다린다. 두 명령이 겹쳤을 때도, 따로 실행됐을 때도 대기 시간이 끝나고 나면 잘 걷는다. 마지막에 걷는지만 확인하는 테스트라면 지금 코드도 통과한다.

고친다면 두 종료 함수에서 각각 속도를 바꾸는 부분을 빼고, 타이머를 둘 다 갱신한 뒤 자세와 속도를 한 번에 정하겠다.

```text
기다릴 시간이 남아 있으면  → 속도 0, 대기 자세
그 밖에 달릴 시간이 남으면  → 달리기 속도, 달리기 자세
둘 다 끝났으면             → 걷기 속도, 걷기 자세
```

그래서 테스트를 하나 더 쓴다면 출발한 지 0.4초에 기다리라고 한 뒤 1.1초에 멈춰 보겠다. 이때 황새는 `Stay` 자세이고 가로 속도도 0이어야 한다. 3.4초가 지나면 `Walk`로 바뀌면서 걷기 시작한다.
