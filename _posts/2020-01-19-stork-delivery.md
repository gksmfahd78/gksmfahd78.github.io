---
title: "하이톤에서 만든 Stork Delivery"
kind: 대회 후기
description: "플레이어가 황새에게 점프를 가르치는 게임을 만들었다. 황새를 움직이는 데는 2018년 인디게임 위크엔드에서 짠 코드를 다시 썼다."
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

> 처음 바닥에 착지하면 움직이기 시작하자. 시작은 위에서 떨어지는게 재미있음

2020년 하이톤에서 만든 **Stork Delivery**의 [황새 이동 코드](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L94)에 붙어 있는 주석이다. 그 아래엔 ‘일단 오른쪽으로 걷자’고 써 놨다. 주석을 쓴 건 2018년이다.

그해 인디게임 위크엔드에서 [Unity to Unity](https://github.com/gksmfahd78/unity-rule-platformer)를 만들 때, 블록을 조립해서 캐릭터한테 행동을 가르칠 수 있게 했다. 하이톤에서도 같은 방식으로 황새를 움직이기로 해서 [그때 짜 둔 이동 코드](https://github.com/gksmfahd78/unity-rule-platformer/blob/master/Assets/Donghyun/Script/MoveAi.cs#L78-L137)를 가져다 썼다.

## 새해 첫날, 아기를 잃어버린 황새

제6회 하이톤이 열린 건 1월 18일과 19일이었다. 주제는 ‘복덩이’. 우리 팀이 생각한 복덩이는 새해 첫날 황새가 배달하던 아기였다. 황새가 그 아기를 잃어버려서 다시 찾으러 가는 게임이다. [발표 자료](https://github.com/gksmfahd78/stork-delivery/blob/master/Public/ppt/3%EB%AA%85%EA%B0%99%EC%9D%802%EB%AA%85.pptx)에는 제목도 ‘Baby delivery’라고 적혀 있다.

개발자 둘에 디자이너 한 명, 셋이서 이 게임을 만들어 하이톤 대상(게임 부문 1위)을 받았다. 내가 맡은 건 황새의 움직임이었다.

![황새가 서 있는 발판과 화면 아래의 블록들](/assets/diary/stork.png)

`Tab`을 눌러 편집기를 열고 ‘1m쯤 앞에 낭떠러지가 있으면’ 옆에 ‘점프한다’를 붙인다. 그러면 황새는 걷다가 낭떠러지를 만날 때마다 점프를 시도한다. 멀리 뛰어야 하면 점프 강도를 바꾸면 된다.

화면 아래엔 행동 블록 말고도 평평한 발판이나 빗면이 있다. 발판 하나를 끌어다가 낭떠러지를 메우면, 점프 규칙은 그대로 둬도 황새가 걸어서 건너야 한다.

## 절벽 앞에서 아래를 한 번 더 본다

황새 발밑에 땅이 있는지는 [`GetIsGrounded`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L140-L184)에서 이미 확인하고 있었다. 발밑이 비는 순간에 점프를 시키기엔 늦다. 그땐 황새가 떨어지고 있다.

그래서 낭떠러지마다 미리 표시를 해 두고 황새 앞쪽으로 `Physics2D.Raycast`를 쏴서 [그 표시까지의 거리](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L95-L129)를 구했다. 문제는 플레이어가 그 위에 발판을 덮어도 표시가 남는다는 거다.

```csharp
var below = Physics2D.Raycast(
    hit.collider.transform.position,
    Vector2.down, _cliffRecheckDistance, _groundMask
);
if (below.collider == null)
    MoveByAiPattern(CONDITION.ThereIsCliff, hit.distance, hit.collider);
```

두 번째 `Raycast`는 절벽 표시가 있는 자리에서 아래로 쐈다. 발판이 걸리면 점프할 이유가 없어졌으니 그냥 지나간다. 아래가 비어 있을 때만 편집기에 절벽까지 남은 거리(`hit.distance`)와 어떤 절벽인지(`hit.collider`)를 넘겼다.

<details markdown="1">
<summary>편집기에서 ‘1m쯤’은 어디까지일까?</summary>

편집기에는 [한 줄에 두 칸씩 총 16줄](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L35-L55)이 있다. 칸 번호를 2로 나눈 몫이 같으면 한 쌍이다. 낭떠러지를 0번에 놓고 점프를 3번에 놓으면 두 줄 모두 짝이 없다. 점프를 1번으로 옮겨야 [`GetWhatToDo`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/AiEditor.cs#L89-L110)에서 첫 줄을 쓸 수 있다.

[장면에 설정한 값](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L8791-L8796)에 따라 감지한 거리를 120으로 나눠서 [낭떠러지 블록에 지정한 범위](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Scenes/AiEditor.unity#L9210-L9215)와 비교한다. [거리 비교식](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Jaehan/Scripts/CodeItem.cs#L75-L89)을 풀면 0보다 크고 1.5보다 작아야 한다. 181을 120으로 나누면 약 1.51이라 아직 멀고 180도 딱 1.5라 통과하지 못한다. 120이면 1이니 범위 안이다.

</details>

## 같은 절벽에서 두 번 뛰지 않게

낭떠러지가 1m 앞에 있어도 황새는 한 걸음 더 걸을 수 있다. 편집기에서 0부터 99까지 숫자를 하나 뽑아 30 미만일 때만 행동을 돌려주기 때문이다. 한 줄을 한 번 검사할 때의 확률이 30%다. 황새가 걸어가는 동안 같은 절벽을 여러 프레임에 걸쳐 검사하니 절벽 하나를 건널 때도 기회가 여러 번 있다.

첫 프레임에 52가 나오면 행동은 `None`이다. 이때 절벽을 한 번 봤다고 표시해 버리면 기회는 그걸로 끝이다. 그렇다고 매번 시키는 대로 다 뛰게 두면, 이미 떠 있는 황새한테 [점프하는 힘](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L290-L294)을 또 줄 수도 있다.

그래서 [`_checkedTriggers`](https://github.com/gksmfahd78/stork-delivery/blob/master/Assets/Donghyun/Script/MoveAi.cs#L186-L221)에 기록하는 건 실제로 한 행동과 그때 만난 절벽이다. 52가 나왔을 땐 아무것도 안 적는다. 다음 프레임에 12가 나와서 뛰면 그제야 이 절벽에서 점프했다고 적어 둔다.

다음 절벽에선 `hit.collider`가 바뀌니 아까 넣은 규칙 한 줄로 또 뛸 수 있다.

지금 이 게임으로 조건문을 설명한다면 절벽을 두 개 놓고 두 번째에만 발판을 깔아 볼 것 같다. ‘낭떠러지가 있으면 점프한다’는 블록은 그대로 뒀는데 황새는 첫 번째 절벽에선 점프를 시도하고 두 번째에선 걸어간다. 발판을 치우면 그 자리에서도 다시 점프를 시도한다.
