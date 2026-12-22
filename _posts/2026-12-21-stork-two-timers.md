---
title: Stork Delivery에서 황새가 대기 자세로 미끄러지는 이유
kind: 개발 노트
description: 황새에게 1초간 달리라고 한 뒤 0.4초가 지나서 3초간 기다리라고 하면, 멈춰 있는 시간은 약 0.6초입니다.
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

하이톤 출품작 [Stork Delivery](https://gksmfahd78.github.io/posts/stork-delivery/)에서 저는 황새의 움직임을 구현했습니다. 2018년 인디게임 위크엔드에서 [Unity to Unity](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)를 만들 때 작성한 캐릭터 이동 코드를 다시 활용했어요. 달리기와 기다리기에 각각 타이머를 뒀는데, **달리기가 먼저 끝나면 황새가 대기 자세로 미끄러질 수 있습니다.**

플레이어는 블록을 조합해 황새에게 행동 규칙을 가르칩니다. ‘표지판을 만나면 1초 동안 달려’ 같은 식이죠. [황새의 이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)에서는 달리기가 끝나면 걷는 속도로 돌아가게 했습니다. 그사이에 황새가 멈추라는 명령을 받았는지는 확인하지 않았고요.

## 달리던 황새에게 멈추라고 하면

평지에 표지판이 두 개 있다고 해 볼게요. 첫 표지판에서 황새는 1초 동안 달리라는 명령을 받습니다. 달리기 시작한 지 0.4초 만에 두 번째 표지판을 만납니다. 여기서는 3초 동안 기다려야 합니다. 이 예에서는 [행동 편집기](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)가 이 두 명령만 차례로 골랐다고 가정합니다.

두 번째 표지판에서 멈춘 순간, 달리기는 0.6초 남았습니다. [기다리기를 시작하는 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L258)는 이동 속도를 0으로 바꾸고 대기 시간 3초를 저장합니다. 앞서 시작한 달리기 타이머는 그대로 둡니다.

```csharp
void Wait(float Duration)
{
    AiMoveSpeed = 0;
    _waitingTimer = Duration;
}
```

이제 두 타이머가 함께 줄어듭니다. 달리기 시작 후 1초가 되면 기다릴 시간이 2.4초나 남아 있는데도 `StopDash`가 호출됩니다.

## 걷는 속도를 누가 먼저 돌려놓을까

황새가 잠깐 달리거나 멈췄다가 다시 걷게 하려고 [두 행동의 종료 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L273-L288)에서 모두 걷는 속도를 지정했습니다.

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

달리기만 시켰다면 첫 함수가, 기다리기만 시켰다면 둘째 함수가 황새를 다시 걷게 합니다. 두 명령이 겹친 이번 예에서는 **먼저 끝난 달리기가 대기 중인 황새를 움직이게 합니다.** 3초를 기다리라고 했는데 멈춰 있는 시간은 약 0.6초입니다.

그렇다면 황새는 이때 걷는 동작도 시작할까요?

## 시작 후 1.1초의 황새를 들여다보면

[Update](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)는 가로 속도를 먼저 계산하고, 그 뒤에 표지판을 읽고 타이머를 처리합니다. 그래서 `StopDash`가 바꾼 속도는 다음 프레임에 가로 이동을 계산할 때부터 쓰입니다.

반면 [LateUpdate에서 고르는 애니메이션](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L164)은 황새가 땅에 있으면 대기 시간부터 확인합니다. 시작 후 1.1초에는 대기가 약 2.3초 남아 있으니 여전히 `Stay`를 재생합니다. 황새의 위치는 걷는 속도로 바뀌는데 발은 가만히 있는 셈입니다.

| 달리기 시작 후 | 다음 이동에 쓸 속도 | 지상에서의 자세 |
| --- | --- | --- |
| 0초 | 달리기 | 달리기 |
| 0.4초 | 정지 | 대기 |
| 1초 무렵 | 걷기 | 대기 |
| 3.4초 무렵 | 걷기 | 걷기 |

아래에서 시간을 1초 앞뒤로 옮겨 보면 자세가 그대로인 채 속도만 바뀝니다. 3.4초에 대기까지 끝나면 두 값이 다시 맞습니다.

<div class="reading-demo" data-lab="timers"></div>

## 속도도 자세처럼 대기 시간부터 확인한다면

이 문제를 고치려면 이동 속도를 정할 때도 애니메이션처럼 대기 시간부터 확인하면 됩니다. 각 타이머는 남은 시간만 갱신하고, 두 타이머가 모두 갱신된 뒤에 속도와 자세를 함께 고르는 방식입니다. 지상에서의 동작을 의사코드로 쓰면 이렇습니다.

```text
대기 시간이 남아 있으면     → 정지, 대기 자세
그 외에 달릴 시간이 남으면  → 달리기 속도, 달리기 자세
둘 다 끝났으면             → 걷기 속도, 걷기 자세
```

이렇게 바꿨을 때 차이가 드러나는 시점은 **달리기를 시작한 지 1.1초가 됐을 때**입니다. 이때 대기 자세와 가로 속도 0을 함께 확인해야 합니다. 자세만 보면 원래 코드도 통과하고, 3.4초가 지난 뒤에는 어느 쪽이든 황새가 걷고 있으니까요.
