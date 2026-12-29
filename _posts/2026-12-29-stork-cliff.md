---
title: 황새는 같은 절벽에서 왜 한 번만 뛸까
kind: 개발 노트
description: 황새가 한 걸음 가는 동안 같은 절벽이 여러 번 감지된다. 발판이 놓였을 때와 점프 명령이 이미 한 번 나갔을 때를 나눠 봤다.
cover: /assets/diary/stork-cliff.svg
alt: 절벽 표시에서 아래를 검사할 때 빈 공간과 발판을 만나는 두 경우
repo: gksmfahd78/stork-delivery
project: stork-delivery
subject: 지형 감지와 중복 점프
part: 1
tags: [Stork Delivery, 하이톤, Unity, C#, Raycast, 블록 코딩]
---

황새가 절벽에 다가가는 동안 같은 절벽이 여러 프레임에 걸쳐 보인다. 그때마다 점프하면 공중에서 또 위로 튀어 오른다. [Stork Delivery](/projects/stork-delivery/)에서 나는 황새가 **어느 절벽에서 무슨 행동을 했는지** 한 쌍으로 기억하게 했다. 여기서 까다로운 건 언제부터 ‘했다’고 칠지였다.

## 발밑이 비고 나면 늦다

[발밑을 검사하는 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L184)는 이미 있었다. 하지만 그 함수가 바닥을 못 찾을 때쯤이면 황새는 이미 발판 끝을 벗어났다. 뛰어야 할 곳을 미리 알기 위해 낭떠러지마다 표시를 두고, 황새가 그 표시까지 얼마나 남았는지 [앞으로 광선을 쏴서 쟀다](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129).

여기엔 함정이 하나 있다. 플레이어가 발판으로 구멍을 메워도 절벽 표시는 남는다. 그래서 표시가 보이면 그 자리에서 아래로 한 번 더 검사했다. 다음은 그 부분만 추린 코드다.

```csharp
var below = Physics2D.Raycast(
    hit.collider.transform.position,
    Vector2.down, _cliffRecheckDistance, _groundMask
);
if (below.collider == null)
    MoveByAiPattern(CONDITION.ThereIsCliff, hit.distance, hit.collider);
```

아래로 쏜 광선이 바닥에 닿으면 여기서 끝이다. 허공이라면 편집기에 낭떠러지까지의 거리를 넘긴다. 어떤 절벽을 봤는지 알려 주는 `hit.collider`는 이동 코드에서 잠시 뒤에 쓴다.

## ‘1m쯤’에 딱 1.5m도 들어갈까

`Tab`을 누르고 ‘1m쯤 앞에 낭떠러지가 있으면’ 옆에 ‘점프한다’를 놓았다. [편집기는 열여섯 줄](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L35-L55)이다. 칸 번호를 2로 나눈 몫이 같아야 한 줄이라서 0번에 조건을, 3번에 점프를 놓으면 서로 짝을 못 찾는다. 점프를 1번으로 옮기면 첫 줄이 완성된다.

[편집기의 거리 단위](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)에 맞춰 감지한 거리를 120으로 나눈다. [이 블록의 범위](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L9210-L9215)는 0부터 1.5까지인데, [비교식](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/CodeItem.cs#L75-L89)에서 양 끝은 빠진다. 감지 거리가 180이면 정확히 1.5라서 한 발 더 가야 한다. 179라면 통과한다.

통과해도 바로 뛰지는 않는다. [행동을 고르는 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)가 0부터 99까지 중 하나를 뽑아 30보다 작을 때만 그 줄의 행동을 돌려준다. 30%는 **조건에 맞는 한 줄을 한 번 검사할 때**의 확률이다. 절벽 하나를 건널 확률은 이 값만으로 알 수 없다.

<h2 id="experiment">52, 12, 8이 차례로 나왔다면</h2>

점프 규칙은 한 줄만 넣었다고 하자. 첫 두 번은 같은 절벽을 보고, 마지막엔 발판을 놓거나 다른 절벽을 만나는 경우도 비교해 보자. 거리는 모두 조건 안에 있다. 우선 세 번 다 같은 절벽이 보일 때다. 첫 번째엔 52가 나와 아무 행동도 고르지 않았다. 두 번째엔 12라서 뛴다. 세 번째에 나온 8도 30보다 작은데, 여기서 또 뛰면 곤란하다.

<div class="reading-demo" data-lab="cliff"></div>

내가 [이동 코드에 적어 둔 순서](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L186-L221)는 이렇다. 편집기에서 행동을 받아 오면 먼저 [절벽의 충돌체와 행동](https://github.com/gksmfahd78/stork-delivery/blob/3c553bff14d156397699e150d1a52fadcc851253/Assets/Donghyun/Script/MoveAi.cs#L331-L349)을 묶어 이전 기록을 찾는다. 처음에 받은 `None`은 남기지 않는다. 두 번째 검사에서 [점프하는 힘을 준 뒤](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L290-L294)에야 ‘절벽 A, 점프’가 기록된다.

그래서 8이 나왔을 때도 편집기는 점프를 고른다. 그 명령을 한 번 더 실행하지 않도록 막는 쪽이 이동 코드다. 예제에서 마지막에 만난 절벽만 B로 바꿔 보면, 똑같은 8로 이번엔 뛸 수 있다.
