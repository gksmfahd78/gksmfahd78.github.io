---
title: 하이톤에서 만든 Stork Delivery, 발판이 있으면 뛰지 않는 황새
kind: 대회 후기
description: 플레이어는 황새에게 점프하는 법을 가르칠 수도, 길을 놓아 줄 수도 있습니다. 두 방법을 함께 쓰면 황새가 어떻게 움직여야 할지 정하는 게 제 일이었습니다.
cover: /assets/diary/storkgame.webp
alt: 초록 언덕 위 징검다리에서 마주 보고 있는 황새와 고양이
repo: gksmfahd78/stork-delivery
tags:
- 블록 코딩
- Stork Delivery
- 하이톤
- Unity
- C#
- 게임잼
written: '2026-12-21'
---

2020년 제6회 하이톤에 **Stork Delivery**로 참가해 황새의 이동을 맡았습니다. 플레이어가 블록을 조합해 캐릭터의 행동을 정하는 방식은 2018년 인디게임 위크엔드에서 만든 [Unity to Unity](https://github.com/gksmfahd78/unity-rule-platformer)에서도 썼습니다. 그때 작성한 [이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)를 활용해 황새가 절벽 앞에서 발판이 있는지 한 번 더 살피게 했습니다. 덕분에 ‘절벽 앞에서 점프하라’는 규칙을 넣어 둬도 발판을 놓아 길을 이으면 황새는 그대로 걸어갑니다.

## 한 줄짜리 규칙으로 두 가지 길 건너기

1월 18일부터 19일까지 개발자 두 명과 디자이너 한 명이 ‘복덩이’라는 주제로 이 블록 코딩 게임을 만들었습니다. 저희가 정한 복덩이는 새해 첫날 황새가 배달하던 아기입니다. 황새는 배달 도중 사고로 아기를 잃어버립니다. 둘이 다시 만나는 장면을 [발표 자료 ‘Baby delivery’의 마지막 장](https://github.com/gksmfahd78/stork-delivery/blob/master/Public/ppt/3%EB%AA%85%EA%B0%99%EC%9D%802%EB%AA%85.pptx)에 담았습니다. 황새가 아기에게 닿으려면 플레이어가 길도 만들고 그 길을 다니는 법도 가르쳐야 합니다. 저희 팀은 이 게임으로 **하이톤 대상**(게임 부문 1위)을 받았습니다.

황새가 가는 길에 틈이 하나 있습니다. `Tab`으로 편집기를 열고 블록 두 개를 한 줄에 나란히 놓습니다.

**1m쯤 앞에 낭떠러지가 있으면 → 점프한다**

![황새가 서 있는 발판과 화면 아래의 블록들](/assets/diary/stork.png)

틈을 남겨 두면 황새가 이 규칙으로 뛰어넘을 기회가 생깁니다. 이번엔 점프 블록을 그대로 두고, 화면 아래의 평평한 발판과 빗면을 끌어다 틈을 메웁니다. 황새는 아까와 같은 지점에 와서도 계속 걷습니다. 왼쪽 블록에 적어 둔 조건이 더는 맞지 않거든요.

[황새의 이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129)에서는 이 둘을 구분한 뒤에 편집기를 호출했습니다. 길이 이어져 있다면 점프할지 말지 편집기에 물을 필요도 없습니다.

## 황새의 발밑과 절벽 표시 아래를 따로 봤습니다

황새는 처음 땅에 닿으면 오른쪽으로 걷기 시작합니다. [`GetIsGrounded`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L184)에서 황새의 몸 바로 아래로 짧은 선을 쏴서 착지했는지 확인했습니다. 이렇게 선을 쏴서 처음 부딪히는 물체를 찾는 데 쓴 Unity 함수가 `Physics2D.Raycast`입니다.

발밑에서 땅이 사라질 때까지 기다리면 이미 발판을 벗어난 뒤입니다. 점프할 거리를 남겨 두려면 앞을 봐야 합니다. 이때 예전 게임에서 썼던 [절벽 감지 방식](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129)이 유용했습니다. 오른쪽으로 선을 쏴서 미리 배치한 절벽 표시를 찾고, 그 표시를 출발점 삼아 아래로 한 번 더 쏩니다.

```csharp
var below = Physics2D.Raycast(
    hit.collider.transform.position,
    Vector2.down, _cliffRecheckDistance, _groundMask
);
if (below.collider == null)
    MoveByAiPattern(CONDITION.ThereIsCliff, hit.distance, hit.collider);
```

플레이어가 놓은 발판과 부딪히면 `below.collider`에 그 발판의 충돌체가 들어옵니다. 이 경우에는 `if` 안으로 들어가지 않고 황새가 걸어갑니다. 절벽 표시는 그대로 둬도 됩니다.

아래가 비어 있을 때만 `MoveByAiPattern`에 낭떠러지를 발견했다고 알립니다. 이때 낭떠러지 조건과 함께 넘긴 거리와 충돌체는 서로 다른 시점에 씁니다. **절벽까지의 거리**로 지금 뛸 수 있는지 판단하고, **절벽 표시의 충돌체**로 방금 뛴 곳을 기억합니다.

## ‘1m쯤 앞’에 들어오는 거리

틈을 남겨 둔 쪽으로 가 보겠습니다. 제가 이동 코드에서 낭떠러지 조건과 거리를 보내면 [편집기의 `GetWhatToDo`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)가 플레이어가 만든 규칙에서 행동을 고릅니다.

[편집기에는 16줄](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L35-L55)이 있고 한 줄에 두 칸씩 씁니다. 칸 번호를 2로 나눈 몫이 줄 번호입니다. 0번과 1번 칸은 첫째 줄, 2번과 3번 칸은 둘째 줄입니다. 0번에 낭떠러지를 놓고 3번에 점프를 놓으면 화면에는 블록이 둘 다 있어도 한쪽은 행동이, 다른 쪽은 조건이 비어서 두 줄 모두 건너뜁니다.

점프를 1번 칸으로 옮겨 한 줄을 완성하면 그때부터 거리가 중요해집니다. [편집기 장면에서 설정한 값](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)에 맞춰 감지한 거리를 120으로 나눕니다. ‘1m쯤 앞’ 블록에 넣어 둔 [최솟값은 0, 최댓값은 1.5](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L9210-L9215)입니다. [거리 검사](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/CodeItem.cs#L75-L89)에서 양 끝을 제외하므로 결과가 0보다 크고 1.5보다 작아야 합니다.

| 감지 거리 | 120으로 나눈 값 | 거리 검사 |
| --- | --- | --- |
| 181 | 약 1.51 | 통과하지 않음 |
| 180 | 1.5 | 통과하지 않음 |
| 120 | 1 | 통과 |

황새가 가까워져서 감지 거리가 181에서 180으로 줄어도 아직 점프할 수 없습니다. 180보다 더 가까이 오면 점프를 고를 수 있고, 그때부터 몇 프레임 동안 같은 절벽이 계속 눈앞에 남습니다.

## 여러 번 기회를 주되 점프는 한 번만

점프 규칙 한 줄만 둔 경우에도 황새가 뛰는 위치는 조금씩 달라질 수 있습니다. 편집기가 조건에 맞는 줄에서 0부터 99까지 정수를 하나 뽑아 [설정값 30](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)보다 작을 때 그 행동을 고르기 때문입니다. **30%는 한 번 검사할 때의 확률**입니다. 같은 절벽 앞에서 다음 프레임에도 기회가 있습니다.

예를 들어 처음 거리가 맞았을 때 52가 나오면 편집기는 `None`을 돌려줍니다. 황새는 한 걸음 더 갑니다. 다음 프레임에도 조건이 맞고 이번에는 12가 나오면 [점프 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L290-L294)에서 블록에 정한 강도만큼 황새의 몸에 힘을 줍니다.

여기서 절벽을 처음 본 순간에 이미 처리했다고 표시하면 52가 나온 뒤 다시 뽑을 수 없습니다. 반대로 아무것도 기억하지 않으면 뛰어오르는 중에도 같은 절벽 때문에 또 힘을 받을 수 있습니다. 그래서 저는 [이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L186-L221)에 절벽의 충돌체와 실행한 행동을 한 쌍으로 남겼습니다.

52가 나온 프레임에는 기록이 비어 있습니다. 12가 나온 프레임에 비로소 ‘이 절벽에서 점프했다’고 남깁니다. 바로 다음 절벽에선 충돌체가 달라져 다시 뛸 수 있습니다. 플레이어는 길에 틈을 몇 군데 남기든 처음 만든 한 줄을 그대로 쓸 수 있습니다.
