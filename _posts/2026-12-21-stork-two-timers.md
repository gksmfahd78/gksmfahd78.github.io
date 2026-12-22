---
title: Stork Delivery에서 황새가 발을 멈춘 채 미끄러지는 이유
kind: 개발 노트
description: 1초 동안 달리라는 명령을 받은 황새가 0.4초 만에 다음 표지판을 만납니다. 여기서 3초를 기다려야 하는데, 왜 0.6초 만에 다시 움직일까요?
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

[하이톤에서 Stork Delivery를 만들 때](https://gksmfahd78.github.io/posts/stork-delivery/) 저는 달리기가 끝난 황새가 다시 걷도록 만들었습니다. 그때 걷는 속도로 되돌리는 코드 한 줄이 기다리기에도 영향을 줍니다. **달리기 타이머가 끝나면 기다릴 시간이 남아 있어도 황새가 다시 움직입니다.** 발은 가만히 있는데 위치만 바뀌니 화면에서는 미끄러지는 것처럼 보입니다.

황새의 움직임을 구현할 때는 2018년 인디게임 위크엔드에서 [Unity to Unity를 만들며 작성한 이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)를 활용했습니다. 플레이어가 블록으로 ‘몇 초 동안 달리기’나 ‘몇 초 동안 기다리기’를 지정할 수 있도록 행동마다 타이머를 하나씩 뒀습니다. 황새가 첫 명령을 다 수행하기 전에 두 번째 명령을 받으면 한동안 두 타이머가 같이 돌아갑니다.

## 두 번째 표지판을 0.4초 만에 만난다면

평지에 표지판을 두 개 놓고 [행동 편집기](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)에서 첫 번째에는 ‘1초 동안 달리기’, 두 번째에는 ‘3초 동안 기다리기’를 지정했다고 해 볼게요. 다른 명령은 없고 황새는 계속 땅에 발을 붙이고 있습니다.

두 표지판이 멀리 떨어져 있으면 황새는 두 번째 표지판에 닿기 전에 달리기를 마칩니다. 황새는 남은 거리를 걸어서 두 번째 표지판까지 가고, 거기서 3초를 꼬박 기다렸다가 출발합니다.

이번엔 두 번째 표지판을 당겨서 달리기 시작한 지 0.4초 만에 만나게 해 보죠. [기다리기를 처리하는 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L258)에서 제가 바꾼 값은 두 가지입니다.

```csharp
void Wait(float Duration)
{
    AiMoveSpeed = 0;
    _waitingTimer = Duration;
}
```

속도를 0으로 놓고 기다릴 시간 3초를 저장했습니다. 앞서 설정한 달리기 타이머에는 0.6초가 남아 있습니다. 황새가 멈춰 있는 동안에도 [이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)에서는 두 타이머에서 매 프레임이 걸린 시간을 뺍니다.

## 3초를 기다리려는데 0.6초 만에 출발합니다

황새는 기본적으로 걷습니다. 달리기가 끝나면 걸음 속도로 늦추고, 기다리기가 끝나면 다시 걷기 시작합니다. 그래서 [두 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L273-L288)를 이렇게 짰습니다.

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

첫 번째 표지판에서 출발한 지 1초가 되면 위쪽 함수가 실행됩니다. 그때까지 기다린 시간은 0.6초. 아래쪽 함수를 호출하려면 아직 2.4초를 더 기다려야 하는데, 이미 위쪽 함수가 황새에게 걸을 속도를 돌려줬습니다.

속도가 바뀌어도 바로 그 프레임에 움직이지는 않습니다. 저는 [Update](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137) 앞부분에서 진행 방향과 속도로 이번 프레임의 가로 이동을 계산한 뒤에 표지판과 타이머를 처리했습니다. 그래서 바뀐 값은 그다음 프레임에 가로 속도를 계산할 때부터 쓰입니다.

## 발은 왜 가만히 있을까

제가 황새의 자세를 고른 곳은 [LateUpdate](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L164)입니다. 황새가 땅에 닿아 있으면 먼저 기다릴 시간이 남았는지 봅니다. 남아 있으면 `Stay`를 재생하고, 기다리기가 끝나야 달리기와 걷기 중 하나를 고릅니다.

두 번째 표지판을 앞당긴 예에서 출발 후 1.1초에 화면을 멈춰 보면, 황새는 아직 2.3초를 기다려야 합니다. 자세를 고르는 쪽은 그 값을 보고 대기 동작을 재생합니다. 같은 시각에 이동을 맡은 쪽은 `AiMoveSpeed`에 들어 있는 걷기 속도를 그대로 씁니다. 그래서 발을 떼지 않고 앞으로 밀려가는 모습이 됩니다.

아래는 이 두 표지판을 지나는 과정을 시간에 따라 계산한 예시입니다. 1초 전후로 시간을 옮겨 보면 자세는 그대로인데 속도만 달라집니다. 프레임에 따라 생기는 짧은 시차는 생략했습니다.

<div class="reading-demo" data-lab="timers"></div>

## 속도와 자세를 한 번에 고른다면

지금 이 부분을 고친다면 타이머가 끝날 때마다 속도를 정하는 두 줄부터 빼겠습니다. 두 타이머의 시간을 먼저 갱신한 다음, 지상에서 재생할 동작과 이동 속도를 한곳에서 정하는 겁니다. 제가 애니메이션에 쓴 우선순위를 그대로 적용할 수 있습니다.

```text
기다릴 시간이 남았다  → 대기 자세와 속도 0
그 밖에 달릴 시간이 남았다  → 달리기 자세와 달리기 속도
두 시간이 모두 끝났다  → 걷기 자세와 걷기 속도
```

이렇게 바꾼 뒤에는 표지판 두 개를 가깝게 놓고 **출발 후 1.1초에 황새의 가로 속도가 0인지** 확인하면 됩니다. 그때 자세만 확인하면 기존 코드도 통과합니다. 3.4초를 다 기다린 뒤에 확인해도 차이를 놓칩니다. 그때쯤엔 어느 쪽이든 황새가 제 발로 잘 걷고 있을 테니까요.
