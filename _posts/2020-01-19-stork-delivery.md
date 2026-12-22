---
title: 하이톤 대상, 황새에게 길을 가르치는 Stork Delivery
kind: 대회 후기
description: 발판으로 길을 잇고 행동 블록으로 규칙을 만들어 황새가 잃어버린 아기를 찾도록 돕는 게임입니다.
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

제6회 하이톤에서 저희 팀은 블록 코딩 게임 **Stork Delivery**로 **하이톤 대상**(게임 부문 1위)을 받았습니다. 개발자 두 명과 디자이너 한 명이 함께 만들었고, 저는 황새의 이동을 맡았습니다. 플레이어가 절벽 앞에 발판을 놓으면 황새는 점프 규칙이 있어도 그 위를 걸어갑니다.

2020년 1월 18일부터 19일까지 열린 대회의 주제는 ‘복덩이’였습니다. 저희가 떠올린 복덩이는 새해 첫날 황새가 배달하던 아기였어요.

황새가 사고로 아기를 잃어버리면서 게임이 시작됩니다. 플레이어는 황새가 아기를 찾으러 갈 길을 만들고, 그 길에서 어떻게 움직일지 블록으로 가르쳐요. [당시 발표 자료](https://github.com/gksmfahd78/stork-delivery/blob/master/Public/ppt/3%EB%AA%85%EA%B0%99%EC%9D%802%EB%AA%85.pptx)에는 ‘Baby delivery’라는 제목과 마지막에 황새가 아기를 만나는 장면이 남아 있습니다.

## 점프를 가르칠까, 발판을 놓을까

황새 앞에 낭떠러지가 하나 있다고 해 볼게요. 평평한 발판과 빗면을 이어서 걸어갈 길을 만들어 줘도 되고, 틈을 그대로 두고 그 앞에서 뛰는 법을 가르쳐도 됩니다.

점프를 가르치려면 `Tab`을 눌러 편집기를 열고 ‘1m쯤 앞에 낭떠러지가 있으면’과 ‘점프한다’를 한 줄에 놓습니다. 그렇게 해 놓고 마음이 바뀌어 틈을 발판으로 메웠다면 어떨까요? 블록은 그대로인데 황새는 걸어서 건널 수 있습니다. 발판을 놓은 덕분에 ‘낭떠러지가 있으면’이라는 조건이 더는 맞지 않으니까요.

![황새가 서 있는 발판과 화면 아래의 블록들](/assets/diary/stork.png)

이렇게 발판을 놓은 자리를 알아보는 코드는 2018년 인디게임 위크엔드에서 만든 [Unity to Unity](https://github.com/gksmfahd78/unity-rule-platformer)에서 가져왔습니다. 이번에 [그때의 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)와 [황새의 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129)를 나란히 놓고 보니, 앞에 절벽이 있는지 확인하고 그 아래를 다시 살피는 부분까지 같더군요.

## 발밑에 땅이 있어도 한 번 더 살피는 곳

황새는 처음 땅에 닿으면 오른쪽으로 걷기 시작합니다. 땅에 닿았는지는 [GetIsGrounded](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L184)에서 황새의 몸 아래로 짧은 선을 쏴서 확인해요. Unity에서 이렇게 선을 따라 부딪히는 물체를 찾는 기능이 `Physics2D.Raycast`입니다.

발밑만 살피면 발판 끝을 벗어난 뒤에야 낭떠러지를 알아채겠죠. 그래서 걷는 동안에는 오른쪽으로도 선을 쏩니다. 지도에 미리 둔 절벽 표시가 잡히면 그 표시에서 아래로 다시 선을 쏘는 식입니다. [절벽을 감지하는 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129)에서 이 부분만 간추렸습니다.

```csharp
var below = Physics2D.Raycast(
    hit.collider.transform.position,
    Vector2.down, _cliffRecheckDistance, _groundMask
);
if (below.collider == null)
    MoveByAiPattern(CONDITION.ThereIsCliff, hit.distance, hit.collider);
```

틈을 메웠다면 절벽 표시에서 아래로 쏜 선이 발판에 닿습니다. 표시가 남아 있어도 황새가 걸어서 건너는 이유죠.

선이 아무것도 만나지 못하면 `MoveByAiPattern`에 낭떠러지까지의 거리와 그 절벽을 가리키는 충돌체를 넘깁니다. 거리는 지금 뛸 만큼 가까운지, 충돌체는 이미 뛰었던 절벽인지 확인할 때 씁니다.

## ‘1m쯤 앞’은 어디부터일까

틈을 그대로 둔 경우를 따라가 보겠습니다. 황새가 절벽을 발견하면 [GetWhatToDo](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)가 편집기에서 그 조건에 맞는 행동을 찾습니다.

[블록 편집기](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L35-L55)에는 규칙을 적을 자리가 16줄 있습니다. 칸 번호를 2로 나눠 정수 부분만 쓰기 때문에 0번과 1번 칸은 첫째 줄, 2번과 3번 칸은 둘째 줄에 들어가요. 조건과 행동이 한 줄에 있어야 한 쌍입니다. 낭떠러지는 첫째 줄에, 점프는 둘째 줄에 하나씩만 두면 두 줄 다 건너뛰죠.

둘을 첫째 줄에 나란히 놓았다면 이제 거리를 비교합니다. [편집기 장면의 설정](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)에 따라 감지한 거리를 120으로 나눠요. [가까운 절벽 조건](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L9210-L9215)의 최솟값은 0, 최댓값은 1.5입니다. [범위를 검사하는 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/CodeItem.cs#L75-L89)에서 양 끝값을 제외하므로 1.5에 정확히 걸쳐 있어도 아직 멀다고 봅니다.

| 감지 거리 | 120으로 나눈 값 | 거리 검사 |
| --- | --- | --- |
| 181 | 약 1.51 | 통과하지 않음 |
| 180 | 1.5 | 통과하지 않음 |
| 120 | 1 | 통과 |

## 같은 절벽에서 여러 번 판단하고 한 번만 뛰기

그렇다면 감지 거리가 180보다 조금 짧아지는 순간에 황새가 뛸까요? 한 가지가 더 남았습니다. 편집기는 조건이 맞는 줄에서 0부터 99까지 정수 하나를 뽑고, 그 값이 [설정값 30](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)보다 작을 때 그 줄의 행동을 고릅니다. 한 번 검사할 때마다 30%의 확률로 점프를 고르는 셈이죠.

점프 규칙이 한 줄만 있다고 해 볼게요. 조건을 만족한 첫 프레임에 52가 나오면 편집기는 `None`을 돌려주고 황새는 계속 걷습니다. 다음 프레임에도 절벽이 보이고 거리 조건이 맞으면 다시 뽑아요. 이번에 12가 나오면 그때 점프합니다.

[점프 함수](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L290-L294)는 블록에서 받은 강도에 따라 황새의 몸에 힘을 가합니다. 뛰어오르는 동안 같은 절벽이 계속 보인다고 힘까지 거듭 가하면 공중에서 한 번 더 뛰게 되겠죠. 그래서 [이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L186-L221)는 **어느 절벽에서 어떤 행동을 했는지** 한 쌍으로 기록합니다.

앞의 예에서 첫 프레임의 `None`은 기록에 남지 않습니다. 두 번째 프레임에 ‘이 절벽에서 점프함’이 남고 나서야 같은 절벽에서 다시 점프하는 걸 막아요. 다음 절벽에 다다르면 충돌체가 달라지니, 플레이어가 처음에 가르쳐 둔 한 줄로 거기서도 다시 뛸 수 있습니다.
