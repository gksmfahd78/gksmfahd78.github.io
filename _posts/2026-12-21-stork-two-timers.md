---
title: 3초를 못 기다리는 황새, 두 타이머가 겹쳤다
kind: 개발 노트
description: 3초를 기다리라고 했는데 0.6초 만에 움직였습니다. 달리기와 기다리기의 남은 시간을 나란히 놓고 원인을 찾았습니다.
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

[Stork Delivery](https://gksmfahd78.github.io/posts/stork-delivery/)에서 황새에게 1초 동안 달리라고 한 뒤, 0.4초 만에 다시 3초 동안 기다리라고 하면 어떻게 될까요? 제가 짠 코드대로라면 황새는 **약 0.6초만 멈췄다가, 발은 가만히 둔 채 앞으로 미끄러집니다.** 기다리기 도중에 달리기 타이머가 끝나면서 이동 속도만 걷는 속도로 돌아가기 때문입니다.

## 표지판 하나를 옮기면 생기는 일

2020년 하이톤에서 황새의 움직임을 맡으면서, 2018년 인디게임 위크엔드에서 [Unity to Unity를 만들 때 쓴 이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)를 활용했습니다. 두 게임 모두 플레이어가 캐릭터에게 행동 규칙을 가르칩니다. 황새가 표지판을 만났을 때 무슨 행동을 할지도 플레이어가 정할 수 있습니다.

평지에 표지판을 두 개 놓고 [행동 편집기](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)에서 정한 명령이 차례로 한 번씩 실행된다고 해 볼게요. 첫 표지판에는 ‘1초간 달리기’, 둘째 표지판에는 ‘3초간 기다리기’를 넣었습니다.

두 표지판이 멀리 떨어져 있으면 황새는 달리기를 마치고 걸어서 두 번째 표지판에 도착합니다. 거기서 3초를 기다렸다가 다시 걷습니다.

이번엔 두 번째 표지판을 바짝 당겨서, 황새가 달리기 시작한 지 0.4초 만에 닿게 합니다. 제가 [기다리기 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L258)에 적어 둔 두 줄이 이때 실행됩니다.

```csharp
void Wait(float Duration)
{
    AiMoveSpeed = 0;
    _waitingTimer = Duration;
}
```

이동을 멈추고 대기 시간을 3초로 설정했습니다. 그런데 앞서 시작한 달리기에는 아직 0.6초가 남아 있죠. [두 명령을 처리하는 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L223-L288)에서 달리기 타이머는 건드리지 않았습니다. 이제부터는 황새가 서 있는 동안에도 두 타이머가 함께 줄어듭니다.

## 달리기를 끝내는 코드가 대기 중인 황새를 움직인다

황새는 평소에 걷습니다. 그래서 달리기가 끝나도, 기다리기가 끝나도 걷는 속도로 돌아가게 했습니다. 문제는 [두 종료 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L273-L288)가 저마다 속도를 직접 바꿀 수 있다는 데 있었습니다.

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

출발한 지 1초가 되면 `StopDash`가 실행됩니다. 아직 `stopWaiting`을 부르려면 2.4초가 더 남았는데, 위쪽 함수가 이미 속도를 바꿔 버렸습니다.

이때 황새가 실제로 움직이기 시작하는 건 다음 프레임입니다. [Update](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137) 앞부분에서 방향과 속도로 이번 프레임에 쓸 가로 속도를 먼저 계산하고, 그 뒤에 표지판과 타이머를 처리하도록 순서를 잡았거든요.

## 같은 순간에 발은 왜 멈춰 있을까

이동과 애니메이션을 한 프레임씩 나란히 놓고 보면 답이 보입니다. 출발한 지 1.1초가 된 순간을 예로 들면, 이동에 쓰는 `AiMoveSpeed`에는 이미 걷는 속도가 들어 있습니다.

반면 제가 [LateUpdate](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L164)에서 지상 동작을 고를 때 가장 먼저 확인한 값은 남은 대기 시간입니다. 2.3초나 남았으니 `Stay`를 재생합니다. 이 동작이 끝나기 전에는 걷는 애니메이션을 고를 차례가 오지 않습니다.

아래에서 시간을 1초 앞뒤로 옮겨 보세요. 두 타이머 중 하나가 먼저 멈추는 순간에 자세와 속도가 엇갈립니다. 아래쪽에는 대기를 우선하도록 바꿨을 때의 속도도 함께 표시했습니다. 0.1초 단위로 계산한 예시라 한 프레임의 시차는 생략했습니다.

<div class="reading-demo" data-lab="timers"></div>

## 속도와 자세를 같은 조건으로 정한다면

지금 이 부분을 고친다면 행동이 끝날 때마다 속도를 지정하는 두 줄을 빼겠습니다. 타이머는 남은 시간만 갱신하고, 그 뒤에 **속도와 자세를 한 번에** 고르는 겁니다. 기존 애니메이션에 쓴 순서대로 대기를 가장 먼저 처리하면 됩니다.

```text
기다릴 시간이 남아 있으면  → 속도 0, 대기 자세
그 밖에 달릴 시간이 남으면  → 달리기 속도, 달리기 자세
둘 다 끝났으면             → 걷기 속도, 걷기 자세
```

이 수정안이 제대로 작동하는지 보려면 **출발 후 1.1초**에 황새가 대기 자세인지 확인하면서 가로 속도도 함께 재야 합니다. 속도가 0이어야 첫 검사를 통과합니다. 그다음에는 대기가 끝나는 **3.4초를 지나서** 제 속도로 걷는지 봅니다.

마지막 모습만 확인한다면 지금 코드로도 별 문제가 없어 보일 겁니다. 두 번째 표지판에서 0.6초를 기다렸든 3초를 기다렸든, 그때쯤엔 황새가 다시 걷고 있을 테니까요.
