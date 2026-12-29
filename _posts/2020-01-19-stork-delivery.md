---
title: 하이톤에서 만든 황새 배달 게임 Stork Delivery
kind: 대회 후기
description: 플레이어가 발판을 옮길 때마다 황새가 뛸 자리도 달라진다. 2018년 인디게임 위크엔드에서 만든 캐릭터 이동 코드를 여기에 다시 썼다.
cover: /assets/diary/stork.png
alt: Stork Delivery에서 황새와 이동 규칙을 배치하는 게임 화면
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

2020년 1월 18일부터 19일까지 열린 제6회 하이톤에서 황새가 잃어버린 아기를 찾아가는 게임을 만들었다. 나는 황새를 움직이는 쪽을 맡았다. 당시 [이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L94)에 이런 주석이 남아 있다.

> 처음 바닥에 착지하면 움직이기 시작하자. 시작은 위에서 떨어지는게 재미있음

바로 밑에는 ‘일단 오른쪽으로 걷자’라고 적혀 있다. 여기까지는 내가 정했다. 걷다가 절벽을 만나면 어떻게 할지는 플레이어가 정한다.

![황새가 서 있는 발판과 화면 아래의 블록들](/assets/diary/stork.png)

개발자 두 명과 디자이너 한 명이 ‘복덩이’라는 주제로 만든 게임이다. 우리가 떠올린 복덩이는 새해 첫날 황새가 배달하던 아기였다. [발표 자료](https://github.com/gksmfahd78/stork-delivery/blob/master/Public/ppt/3%EB%AA%85%EA%B0%99%EC%9D%802%EB%AA%85.pptx)에는 제목이 ‘Baby delivery’로 남아 있다. 이 게임 **Stork Delivery**로 하이톤 대상(게임 부문 1위)을 받았다.

## 예전에 만든 캐릭터의 이동 코드

2018년 인디게임 위크엔드에서 [Unity to Unity](https://github.com/gksmfahd78/unity-rule-platformer)라는 게임을 만들었다. 그때도 블록으로 캐릭터에게 행동 규칙을 가르쳤다. 발밑에 땅이 있는지, 앞으로 얼마나 더 가면 벽이나 낭떠러지가 나오는지 알아내서 플레이어가 정한 대로 움직이는 부분이 필요했다. 하이톤에선 [그때 짠 이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)를 황새에 가져다 썼다. 위에 적은 주석도 그때부터 있던 거다.

`Tab`을 누르면 열리는 편집기에서 ‘1m쯤 앞에 낭떠러지가 있으면’ 옆에 ‘점프한다’를 놓는다. 한 줄이면 된다. 멀리 뛰어야 하는 곳이라면 점프 강도를 바꿀 수 있다.

그런데 화면 아래를 보면 행동 블록 말고도 평평한 발판과 빗면이 있다. 이걸 끌어다 놓으면 길 자체가 바뀐다. 아까는 뛰어야 건널 수 있던 곳을 발판으로 메웠다면, 점프 블록을 지우지 않아도 황새가 그냥 걸어서 건너야 한다.

## 발판 하나를 놓으면

황새 바로 밑에 땅이 있는지는 [`GetIsGrounded`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L184)에서 확인한다. 이걸로는 절벽 앞에서 뛸 시점을 잡을 수 없다. 발밑에 땅이 없다는 걸 알았을 때는 이미 떨어지고 있으니까.

그래서 [황새 앞쪽으로](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129) `Physics2D.Raycast`를 쏴서 미리 세워 둔 절벽 표시를 찾았다. 이 표시는 플레이어가 발판을 놓아도 그대로 남아 있다. [표시를 찾은 뒤에 하는 일](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129)을 줄여 쓰면 이렇다.

```csharp
var below = Physics2D.Raycast(
    hit.collider.transform.position,
    Vector2.down, _cliffRecheckDistance, _groundMask
);
if (below.collider == null)
    MoveByAiPattern(CONDITION.ThereIsCliff, hit.distance, hit.collider);
```

두 번째 선은 **절벽 표시가 있는 자리**에서 아래로 쐈다. 플레이어가 놓은 발판에 닿으면 여기서 끝이다. 낭떠러지가 있다는 얘기가 편집기까지 가지 않으니 황새도 계속 걷는다.

아래가 비어 있을 때만 편집기로 절벽까지의 거리인 `hit.distance`를 보냈다. 마지막 인자 `hit.collider`는 같은 절벽을 두 번 만났는지 구분하려고 넘겼다.

## 점프를 한 번만 시키려면

편집기 쪽에서는 [`GetWhatToDo`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)가 황새한테 시킬 행동을 골라 준다. [총 16줄](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L35-L55)에 한 줄당 두 칸씩, 칸 번호를 2로 나눈 몫이 같아야 조건과 행동이 한 쌍이다. 낭떠러지를 0번 칸에 놓고 점프를 3번 칸에 놓으면 두 줄 다 반쪽짜리다. 점프를 1번으로 옮겨야 첫 줄이 완성된다.

‘1m쯤’에서 ‘쯤’도 꽤 넓다. 감지한 거리를 [장면에 설정한 120](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)으로 나눈 뒤 [낭떠러지 블록의 범위](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L9210-L9215) 안에 드는지 본다. [거리 비교](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/CodeItem.cs#L75-L89)에서 허용하는 값은 0보다 크고 1.5보다 작은 수다. 감지 거리가 181일 때는 약 1.51이라 멀다. 180도 딱 1.5라서 한 발 더 가야 한다. 120이면 1이라 통과한다.

이 거리 안에 들어오고도 황새가 바로 안 뛸 수 있다. 편집기가 0부터 99까지 숫자를 하나 뽑아 [30 미만일 때](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)만 행동을 돌려준다. 여기서 30%는 **그 한 줄을 한 번 검사할 때**의 확률이다. 절벽을 열 번 만나면 세 번쯤 뛰도록 해 둔 게 아니다.

거리를 검사하는 동안에는 매 프레임 같은 절벽이 보인다. 처음 본 순간에 처리했다고 적어 두면 그때 52가 나온 황새는 더 이상 점프를 시도하지 못한다. 반대로 아무 기록도 남기지 않으면 뛰어오르는 중에도 같은 절벽이 보여서 [점프할 때 주는 힘](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L290-L294)이 또 들어갈 수 있다.

그래서 [`_checkedTriggers`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L186-L221)에는 절벽의 충돌체와 편집기가 고른 행동을 한 쌍으로 넣었다. 52가 나와서 `None`을 받으면 아무것도 안 적는다. 다음 프레임에 12가 나와서 점프하면 그제야 이 절벽에 점프를 썼다고 적는다.

다음 절벽에 가면 충돌체가 바뀐다. 처음에 써 둔 한 줄로 거기서도 뛸 수 있다. 그중 한 군데만 걸어서 지나가게 하고 싶으면 그 자리에 발판 하나 놓아 주면 된다.
