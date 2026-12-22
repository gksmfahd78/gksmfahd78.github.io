---
title: 하이톤에서 황새에게 점프를 가르친 방법
kind: 대회 후기
description: 2018년에 만든 이동 코드를 황새에 활용했습니다. 절벽 앞에서 뛰도록 가르친 황새도 발판을 하나 놓아 주면 그 위를 걸어서 건넙니다.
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

제6회 하이톤에서 저희 팀이 만든 **Stork Delivery**는 황새에게 길을 내 주고 그 길을 걷는 법도 가르치는 블록 코딩 게임입니다. 제가 맡은 건 황새의 움직임이었어요. 점프 규칙을 넣어 뒀더라도 플레이어가 절벽 사이에 발판을 놓았다면 황새는 걸어서 건너야 했습니다.

2020년 1월 18일과 19일, 개발자 두 명과 디자이너 한 명이 ‘복덩이’라는 주제로 모였습니다. 저희가 떠올린 복덩이는 새해 첫날 황새가 배달하던 아기였습니다. 배달 도중 잃어버린 아기를 찾아가는 이야기로 **하이톤 대상**(게임 부문 1위)을 받았습니다.

## Unity to Unity의 이동 코드를 황새에 활용했습니다

2018년 인디게임 위크엔드에서 만든 [Unity to Unity](https://github.com/gksmfahd78/unity-rule-platformer)에서도 플레이어가 블록을 조합해 캐릭터의 행동을 정할 수 있었습니다. 그때 작성한 [캐릭터 이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)를 [황새가 앞길을 살피는 데](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129) 활용했습니다.

가령 황새 앞에 틈이 하나 있다면, `Tab`으로 편집기를 열어 블록 두 개를 한 줄에 나란히 놓습니다.

**1m쯤 앞에 낭떠러지가 있으면 → 점프한다**

![황새가 서 있는 발판과 화면 아래의 블록들](/assets/diary/stork.png)

이제 황새를 출발시키면 틈 가까이에서 점프할 수 있습니다. 착지할 자리가 조금 멀다면 점프 강도를 바꿔 볼 수도 있고요.

그런데 이 게임에선 발판도 플레이어 손에 달려 있습니다. 화면 아래에서 평평한 발판과 빗면을 끌어다가 아예 틈을 메워 버리면 어떨까요? 점프 블록을 그대로 두고 출발시켜도 황새는 같은 자리에서 **그냥 걸어갑니다.**

## 발밑에 땅이 있을 때 앞을 봐야 합니다

황새는 처음 땅에 닿으면 오른쪽으로 걷기 시작합니다. 착지했는지는 [`GetIsGrounded`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L184)에서 몸 바로 아래로 짧은 선을 쏴서 확인했습니다. 선을 따라가다 처음 부딪히는 물체를 알려 주는 Unity 함수가 `Physics2D.Raycast`입니다.

그런데 이 선이 허공을 가리킬 때쯤이면 황새는 벌써 발판 밖으로 한 발 내디딘 뒤입니다. 제때 점프하려면 아직 두 발이 땅에 있을 때 앞에 난 틈을 알아봐야 했습니다.

황새가 앞을 살필 때도 예전 게임의 [절벽 감지 방식](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129)을 활용했습니다. 황새가 걷는 방향으로 선을 쏴서 미리 세워 둔 절벽 표시를 찾습니다. 이번엔 **그 표시가 있는 자리에서 아래로** 한 번 더 선을 쏩니다.

```csharp
var below = Physics2D.Raycast(
    hit.collider.transform.position,
    Vector2.down, _cliffRecheckDistance, _groundMask
);
if (below.collider == null)
    MoveByAiPattern(CONDITION.ThereIsCliff, hit.distance, hit.collider);
```

플레이어가 길을 이었다면 이 두 번째 선이 발판에 닿습니다. `below.collider`에 발판의 충돌체가 들어오니 `if` 안으로 들어가지 않고 그대로 걷습니다. 발판을 이리저리 옮길 때마다 절벽 표시까지 손볼 필요가 없습니다.

아래가 여전히 비어 있을 때만 `MoveByAiPattern`에 낭떠러지가 있다고 알립니다. 이때 함께 건넨 두 값 중 `hit.distance`는 언제 뛸지 정할 때, `hit.collider`는 나중에 어디서 뛰었는지 기억할 때 씁니다.

## ‘1m쯤 앞’은 어디부터일까

틈을 그대로 둔 길로 돌아가 보죠. 제가 맡은 이동 코드에서 절벽까지의 거리를 보내면 [편집기의 `GetWhatToDo`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)가 플레이어가 짜 둔 규칙을 읽습니다.

[편집기의 16줄](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L35-L55)은 한 줄에 두 칸씩입니다. 칸 번호를 2로 나눈 몫이 같아야 한 줄로 묶입니다. 0번에 낭떠러지 블록을 놓고 3번에 점프 블록을 놓으면 첫째 줄은 행동이 비고 둘째 줄은 조건이 빕니다. 화면에 블록이 둘 다 있어도 황새가 따라 할 규칙은 한 줄도 없는 셈입니다.

점프 블록을 1번으로 옮기면 첫 줄이 완성됩니다. 이제 황새가 어디까지 다가가야 ‘1m쯤 앞’일까요? 편집기는 감지 거리를 [장면에 설정한 값인 120](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)으로 나눕니다. 낭떠러지 블록에 정해 둔 [최솟값은 0, 최댓값은 1.5](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L9210-L9215)입니다. [거리를 비교할 때](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/CodeItem.cs#L75-L89) 양 끝을 빼고 그 사이만 인정했습니다.

| 감지 거리 | 120으로 나눈 값 | 거리 검사 |
| --- | --- | --- |
| 181 | 약 1.51 | 통과하지 않음 |
| 180 | 1.5 | 통과하지 않음 |
| 120 | 1 | 통과 |

그래서 감지 거리가 181에서 180으로 줄어도 황새는 한 발 더 걸어갑니다. 180보다 가까워져야 비로소 뛸 기회가 생깁니다.

## 한 절벽에서 뛸 기회는 여러 번

점프 한 줄만 넣고 같은 길로 황새를 보내도 뛰는 자리가 조금씩 달라질 수 있습니다. 조건에 맞는 줄을 찾으면 편집기가 0부터 99까지 정수 하나를 뽑아 [설정값 30](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)보다 작을 때만 그 행동을 고르거든요.

여기서 30%는 **한 번 검사할 때 점프를 고를 확률**입니다. 첫 번째로 52가 나오면 편집기가 `None`을 돌려주고 황새는 계속 걷습니다. 다음 프레임에도 절벽이 눈앞에 있고 거리도 맞으면 기회가 또 있습니다. 이번에 12가 나오면 [점프 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L290-L294)에서 블록에 정해 둔 강도만큼 황새의 몸에 힘을 줍니다.

절벽을 처음 본 순간에 처리했다고 기록하면 52가 나왔을 때 두 번째 기회가 사라집니다. 그렇다고 그냥 두면 이미 뛰어오른 황새가 같은 절벽을 보고 공중에서 또 점프할 수 있습니다.

그래서 [이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L186-L221)에 절벽 표시의 충돌체와 **실제로 한 행동**을 짝지어 남겼습니다. 52가 나왔을 땐 아무것도 적지 않고, 12가 나온 다음에야 ‘여기서 점프했다’고 기억합니다. 바로 다음 틈에서는 절벽 표시가 달라지니 다시 뛸 수 있습니다.

황새가 [발표 자료 ‘Baby delivery’의 마지막 장](https://github.com/gksmfahd78/stork-delivery/blob/master/Public/ppt/3%EB%AA%85%EA%B0%99%EC%9D%802%EB%AA%85.pptx)에서처럼 아기와 다시 만나기까지, 플레이어가 절벽마다 점프 블록을 새로 놓을 필요는 없습니다. 처음 만든 한 줄을 그대로 두고, 걸어가게 해 주고 싶은 곳에만 발판을 놓아 주면 됩니다.
