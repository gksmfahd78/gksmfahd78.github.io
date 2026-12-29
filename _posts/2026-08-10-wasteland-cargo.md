---
title: 앱잼에서 만든 열차를 Unity 6로 옮겨 NHN 해커톤에 냈다
kind: 대회 후기
description: Wasteland Railroad로 NHN 해커톤 예선에 참가했다. 2019년에 내가 짠 객차 생성 코드에 객차별 임무를 추가하면서 문을 닫는 시점부터 다시 정했다.
cover: /assets/diary/cargo.webp
alt: 황야를 가로지르는 열차에서 자물쇠가 달린 두 상자를 마주한 검은 고양이
repo: gksmfahd78/wasteland-railroad
tags:
- NHN
- NAN 2026
- Game × AI 해커톤
- Wasteland Railroad
- Unity 6
- C#
- 게임 개발
date_label: 예선 과제 커밋일
written: '2026-12-21'
---

[NHN의 NAN 2026 Game × AI 해커톤](https://nan2026.nhn.com/)에 **Wasteland Railroad**를 냈고 예선에서 떨어졌다. 2019년 앱잼에서 우리 팀이 장려상을 받은 [Railroad](/posts/appjam-railroad/)를 바탕으로 만든 1인용 2D 액션 게임이다.

앱잼에서 내가 맡았던 게 열차를 만들고 객차 안에 적을 배치하는 일이었다. 그때 짠 코드를 Unity 6로 옮겼다. 보안관이 열차 맨 뒤에서 시작해서 한 칸씩 앞으로 가는 건 그대로다. 산타를 구하러 가던 보안관은 이번엔 사막 정착지 노을항으로 가는 마지막 보급열차에 탔다. 약탈단이 기관실에서 동력핵을 떼 가기 전에 열차를 되찾아야 한다.

예전에는 다음 칸에 어떤 객차가 나오고 적이 어디에 서 있을지를 무작위로 정했다. 이번에는 [객차마다 할 일](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/GAME_INTRODUCTION.md#L18-L28)도 넣었다. 정비칸에선 설비를 고치고 조리칸에선 전투 식량을 만든다. 첫 임무는 출발칸과 승객칸을 지난 뒤 나오는 화물칸에서 받는다. 객차 양쪽에 봉인된 화물이 하나씩 있다.

## 발을 들이자마자 문을 닫았더니

앱잼 때 객차 바닥에 `groundIndex`라는 번호를 붙여 뒀다. 보안관이 어느 칸에 있는지 카메라가 알아야 해서였다. 화물칸도 [바닥 번호](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L100-L163)로 찾는다. [열차를 만들 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L195-L243) 세 번째 자리에 [3번과 8번 프리팹](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/TrainRoomMetadata.cs#L111-L129) 중 하나를 뽑아 넣는데, 어느 쪽이 나와도 화물칸이고 바닥 번호는 2다. 맨 뒤 출발칸부터 0, 1, 2 순이다.

카메라를 옮길 때는 이 번호 하나로 충분했다. 같은 방식으로 문까지 닫아 보니 보안관이 끼었다. 승객칸에서 화물칸으로 건너면서 발이 화물칸 바닥에 닿는 순간 번호가 2로 바뀌는데, 그때는 몸이 아직 문에 걸쳐 있을 수 있다.

그래서 [`EnterRoom`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L319-L344)에서 진입 시각을 기록하고 두 봉인을 작업 목록에 넣을 때, 반대편 출구부터 막았다. [들어온 쪽 문](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L511-L545)은 좀 더 열어 뒀다.

왼쪽에서 들어올 때 기준은 캐릭터 충돌 영역의 왼쪽 끝인 `Collider2D.bounds.min.x`다. 문이 가로 좌표 10에 있다면 이 값이 10.45까지 와야 한다. 0.2초가 지나도 10.2라면 여전히 문을 열어 둔다. 반대쪽에서 들어올 때는 오른쪽 끝으로 계산한다. 진입 후 0.15초가 지나고, 몸 전체가 문에서 0.45유닛 이상 안쪽으로 들어와야 닫힌다.

이렇게 해도 화물칸의 [추가 점수를 받을 수 있는 45초](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L816-L826)는 처음 바닥을 밟은 순간부터 흐른다. 문이 닫힐 때까지 기다려 주진 않는다.

## 같은 자리에서 `E`를 두 번 누르는 경우

화물칸 가운데서 왼쪽으로 3.8유닛, 오른쪽으로 3.8유닛 떨어진 곳에 봉인을 하나씩 뒀다. 화면에 뜨는 이름은 둘 다 ‘화물 봉인 해제’다. 왼쪽에서 `E`를 두 번 연달아 누르면 한 번만 풀려야 한다. 거기까진 [봉인마다 위치와 완료 여부를 따로 저장](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L620-L666)하고, 끝난 작업을 건너뛰면 됐다.

그런데 봉인 바로 앞에 아이템이 떨어져 있을 수도 있다. 줍는 키도 `E`다. 두 번째 입력을 무시하면 이제 아이템을 못 줍는다.

[입력을 처리하는 순서](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInventoryController.cs#L40-L57)를 객차 작업, 아이템, 상자 순으로 정했다. 한 가지를 처리하고 나면 그 자리에서 함수를 빠져나온다. 첫 번째 입력에선 왼쪽 봉인을 풀고 탄약을 받는다. 다시 누르면 방금 푼 봉인은 건너뛰고 발밑의 아이템을 줍는다. 진행도는 여전히 1/2이다.

오른쪽 봉인까지는 7.6유닛이 남았다. [화면에는](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/UI/TrainCombatOverlay.cs#L254-L303) 점 하나만 보이다가 가로 거리가 4.5유닛 이내로 좁혀지면 작업 이름이 뜬다. 거기서 가로 1.35유닛, 세로 2.4유닛 안으로 들어오면 사용 키까지 표시한다. 이 마지막 두 숫자는 [실제로 입력을 받는 범위](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L547-L617)와 같다.

## 2019년 코드에 있던 0.4초

봉인을 풀 때 주는 탄약은 바로 쓸 수 있다. 그래서 싸우는 도중에 봉인을 둘 다 풀어 놓고 마지막 적을 잡을 수도 있고, 총알이 넉넉하면 일단 다 잡은 다음에 화물을 챙겨도 된다. [`TrainRunDirector`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L145-L176)에서는 살아 있는 적과 끝내지 않은 작업이 모두 0이 되면 그 칸을 확보한 걸로 처리하려고 했다.

바로 전 승객칸에는 봉인 같은 작업이 없다. 그러니 첫 적이 아직 나오지 않았다면 두 값이 벌써 0이다.

[앱잼 때 적을 만들던 함수](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L61)의 첫 줄은 `yield return new WaitForSeconds(0.4f);`였다. [이번에도 그 0.4초가 남아 있다.](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L22-L91) 반면 객차를 확보할 수 있는 건 들어온 지 0.35초를 넘긴 뒤부터다. 적 생성 함수가 진입과 동시에 시작한다면 첫 적이 나올 때까지 약 0.05초가 빈다.

시간을 더 기다리게 해도 두 함수가 언제 시작하느냐에 따라 또 달라진다. 적을 배치하는 쪽에서 원래 객차에 있던 적을 세고 새로 뽑은 적까지 배치한 다음 `HasFinishedSpawning`을 켰다. 전투가 있는 일반 객차에서는 이 값을 먼저 확인한다.

```text
적 배치가 끝나지 않았다면 기다린다
남은 적이 있으면 전투를 이어 간다
적을 다 잡았고 미완료 작업이 있으면 작업 단계로 넘어간다
진입 후 0.35초를 넘겼고 처음 확보하는 칸이면 보상을 계산한다
```

## 45초까지는 300점

[보상 계산](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L709-L755)에는 입구에서 적어 둔 시각과 객차 번호가 다시 쓰인다. ‘신속 확보’ 점수는 `250 + 객차 순번 × 25`라 화물칸에서는 `250 + 2 × 25 = 300`점이다. 제한 시간 안에 끝내면 추가 탄약도 준다.

왼쪽 봉인은 이미 풀었고 마지막 적을 잡는 데 40초가 걸린 경우를 예로 들면 이렇다.

| 오른쪽 봉인을 푼 시점 | 화물칸 확보 시각 | 추가 점수 |
| --- | --- | --- |
| 마지막 적을 잡고 6초 뒤 | 46초 | 0점 |
| 마지막 적을 잡고 5초 뒤 | 45초 | 300점 |
| 전투 중 | 40초 | 300점 |

딱 45초에 끝내도 보너스가 붙는다. 늦어도 기본 점수와 세 가지 강화 중 하나를 고를 기회는 남는다. 이 경우엔 싸우다 오른쪽으로 피할 때 `E`를 한 번 눌러 두는 게 제일 빠르다. 탄약도 얻고, 전투가 끝난 뒤에 반대편까지 다시 뛰어갈 일도 없다.

## 예선 과제에서 AI를 쓴 부분

[Codex로 플레이어 코드를 나누면서](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L19-L47) Unity에서 이미 연결해 둔 버튼이 어떤 함수를 부르는지 확인했다. 이동은 `PlayerMovementController`로, 아이템을 줍거나 봉인을 푸는 일은 `PlayerInventoryController`로 옮겼다. 그러고 나서도 [`PlayerController`에 이 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerController.cs#L252-L262)를 남겨 뒀다.

```csharp
public void PushThePickUpButton()
{
    if (inventoryController != null)
        inventoryController.Interact();
}
```

모바일 화면의 상호작용 버튼이 여전히 이 이름을 부른다. 버튼을 다시 연결할 필요 없이 안에서 `Interact()`만 호출하면 PC에서 [`E`나 `F`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInputController.cs#L31-L32)를 누를 때와 같은 순서로 처리된다. 코드를 나눈 뒤엔 공개 메서드를 부르는 곳을 다시 찾아보고 Unity용 C# 코드를 컴파일해 빠진 참조가 없는지 확인했다.

열차 내부와 주방 설비, 캐릭터 동작에 쓸 [픽셀 아트 원본](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L79-L100)도 AI로 만들었다. 이쪽은 이미지를 나누고 투명도를 조정한 다음 Unity에서 애니메이션을 돌려 봐야 했다. 가만히 서 있는 동작조차 프레임마다 발밑 기준점이 다르면 몸이 위아래로 튄다. 그래서 캐릭터를 잘라 쓸 때는 발이 닿는 위치를 맞추고 게임 안에서 움직임을 확인했다.
