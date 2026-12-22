---
title: NHN 해커톤 예선, 앱잼에서 만든 열차에 화물칸 임무를 더했습니다
kind: 대회 후기
description: Wasteland Railroad의 첫 화물칸에서 40초 만에 마지막 적을 잡아도 300점을 놓칠 수 있습니다. 두 곳의 봉인까지 풀어야 객차를 확보한 것으로 판정했습니다.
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

1인용 2D 액션 게임 **Wasteland Railroad**로 [NHN의 NAN 2026 Game × AI 해커톤](https://nan2026.nhn.com/) 예선에 참가했습니다. 본선에는 진출하지 못했습니다. 저는 2019년 앱잼 장려상 작품 [Railroad](/posts/appjam-railroad/)에서 직접 짠 열차 생성 코드를 Unity 6로 옮기고, 객차마다 전투와 함께 완수할 임무를 넣었습니다. 화물칸에선 들어간 지 [45초 안에](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L816-L826) **적을 전부 쓰러뜨리고 양쪽 화물 봉인까지 풀어야** 신속 확보 보너스를 받습니다.

가령 왼쪽 봉인을 풀고 40초 만에 마지막 적을 잡았습니다. 오른쪽 봉인까지 달려가 마저 푸는 데 6초를 쓰면 기록은 46초입니다. 문은 열리지만 첫 화물칸에 걸린 보너스 300점은 놓칩니다. 전투 시간은 그대로 두고도 이 점수를 챙길 수 있게 만든 게 화물칸 임무의 특징입니다.

## 산타를 구하러 가던 열차를 보급열차로

앱잼 때 만든 게임에서는 보안관이 선물 상자에서 총을 꺼내 납치된 산타를 구하러 갔습니다. 이번에 보안관이 올라탄 열차는 사막 정착지 노을항으로 향하던 마지막 보급열차입니다. 맨 뒤에서 출발해 한 칸씩 나아가는 동안 정착지에 닿을 보급품과 설비도 되찾아야 합니다.

예전에는 미리 만들어 둔 여러 모양의 객차를 무작위로 이어 붙였습니다. 이번엔 [객차마다 할 일](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/GAME_INTRODUCTION.md#L18-L28)을 정했습니다. 정비칸에서는 설비를 수리하고 조리칸에서는 전투 식량을 만듭니다. 전투가 있는 일반 객차를 확보하면 세 가지 강화 중 하나를 골라 약탈대장과의 싸움에 대비합니다.

출발칸과 승객칸을 지나 처음 만나는 화물칸은 [열차의 세 번째 자리](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L195-L243)입니다. 이 자리에 놓을 객차는 [3번과 8번 프리팹](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/TrainRoomMetadata.cs#L111-L129) 중에서 뽑습니다. 모양은 둘 중 어느 쪽이 나와도 됩니다. 두 프리팹 모두 화물칸으로 지정해 뒀기 때문에 임무는 화물 봉인 두 곳을 푸는 것으로 같습니다.

여기서 제가 구분해 쓴 번호가 두 개입니다. 3과 8은 어떤 모양의 객차를 만들지 고르는 번호입니다. 보안관이 열차에서 얼마나 앞까지 왔는지는 앱잼 때처럼 [바닥에 붙인 번호](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L100-L163)로 알아냅니다. 0부터 세니까 세 번째 칸의 바닥 번호는 2입니다. 보너스 점수를 계산할 때도 이 2를 씁니다.

## 입구가 열려 있을 때도 45초는 흐릅니다

보안관이 승객칸을 벗어나 2번 바닥을 밟으면 [`EnterRoom`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L319-L344)에서 화물칸 진입 시각을 기록하고 봉인 두 곳을 작업 목록에 넣습니다. 여기서부터 시간을 잽니다. 그런데 이 순간 입구까지 닫아 버리면 아직 문에 걸쳐 있는 보안관의 몸이 끼일 수 있습니다.

그래서 출구부터 잠그고 [들어온 쪽 문을 닫을 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L511-L545)는 시간을 한 번 더 확인했습니다. 진입 후 0.15초가 지나야 하고, 보안관의 몸 전체가 문에서 0.45유닛 이상 안으로 들어와 있어야 합니다. 왼쪽에서 들어오면 몸의 왼쪽 끝을, 오른쪽에서 들어오면 오른쪽 끝을 기준으로 삼았습니다.

왼쪽 문이 가로 좌표 10에 있다면 진입한 지 0.2초가 지나도 몸의 왼쪽 끝인 `Collider2D.bounds.min.x`가 10.2에 머물러 있는 동안은 문을 열어 둡니다. 10.45에 이르면 그제야 닫습니다. 문턱을 넘는 데 쓴 시간도 객차 확보 기록에 들어갑니다.

## 왼쪽 봉인 앞에서 사용 키를 두 번 누르면

저는 객차 중심에서 양쪽으로 3.8유닛씩 떨어진 곳에 봉인을 하나씩 놓았습니다. 두 봉인에 똑같이 ‘화물 봉인 해제’라는 이름을 붙이고 [각각의 위치와 완료 여부](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L620-L666)를 따로 저장했습니다. 이 목록에서 완료로 표시된 봉인을 세면 진행도가 나옵니다.

| 보안관의 행동 | 왼쪽 봉인 | 오른쪽 봉인 | 진행도 |
| --- | --- | --- | --- |
| 화물칸 진입 | 잠김 | 잠김 | 0/2 |
| 왼쪽에서 사용 | 해제 | 잠김 | 1/2 |
| 그 자리에서 한 번 더 사용 | 해제 | 잠김 | 1/2 |
| 오른쪽으로 이동해 사용 | 해제 | 해제 | 2/2 |

한 번 푼 봉인은 [화면에 표식을 그릴 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/UI/TrainCombatOverlay.cs#L254-L303)도 건너뜁니다. 왼쪽 봉인을 풀면 그 자리에서 표식이 사라지고 7.6유닛 건너편에 있는 오른쪽 봉인만 작은 점으로 남습니다. 이 점을 향해 걸어가면 거리별로 안내가 바뀝니다.

- 가로 거리가 4.5유닛 이내로 좁혀지면 ‘화물 봉인 해제’라는 이름이 뜹니다.
- 가로 1.35유닛, 세로 2.4유닛 이내로 들어오면 사용 키가 표시됩니다. [실제로 봉인을 풀 수 있는 거리](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L547-L617)와 맞췄습니다.

PC에서는 `E`나 `F`로 봉인을 풉니다. 이 키로 아이템도 줍고 상자도 열 수 있어서 한자리에 여러 개가 겹칠 때를 고려해야 했습니다. 저는 [객차 작업, 아이템, 상자 순으로 입력을 처리했습니다](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInventoryController.cs#L40-L57).

예를 들어 왼쪽 봉인 앞에 아이템이 떨어져 있으면 첫 입력으로 봉인을 풀고 탄약을 받습니다. 그대로 한 번 더 누르면 방금 끝낸 작업을 건너뛰고 바닥의 아이템을 줍습니다. 진행도는 표의 세 번째 행처럼 1/2에 머물고 탄약도 중복해서 주지 않습니다.

## 남은 적이 0명인 두 순간

저는 전투 중에도 봉인을 풀 수 있게 했습니다. 싸우다가 총알이 떨어지면 가까운 봉인을 풀어 탄약을 받을 수 있습니다. 이렇게 두 곳에서 탄약을 챙기다 보면 아직 적이 남았는데 봉인부터 다 풀기도 합니다.

그래서 [객차 진행을 맡은 `TrainRunDirector`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L145-L176)에서 매 프레임 살아 있는 적과 끝내지 않은 작업을 함께 확인했습니다. 그런데 남은 적이 0명인 순간이 한 번 더 있습니다. 막 객차에 들어와 아직 첫 적이 나오지 않았을 때입니다.

[`MonsterSpawn`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L22-L91)은 실행된 뒤 0.4초를 기다렸다가 이미 배치된 적을 세고 새 적을 만듭니다. 이 과정이 끝나면 `HasFinishedSpawning`을 켭니다. 이 값이 필요한 이유는 화물칸 바로 앞의 승객칸에서 잘 드러납니다. 승객칸은 별도 작업이 없어 진입하자마자 미완료 작업이 0개입니다. 적 배치를 기다리지 않으면 첫 전투를 시작하기도 전에 보상을 줄 수 있습니다.

전투가 있는 일반 객차에서 제가 확보 여부를 판정하는 순서입니다.

```text
적 배치가 끝나지 않았다면 기다린다
남은 적이 있으면 전투를 이어 간다
적을 다 잡았고 미완료 작업이 있으면 작업 단계로 넘어간다
진입 후 0.35초를 넘겼고 처음 확보하는 칸이면 보상을 계산한다
```

객차에 들어서는 순간 적 생성 함수도 실행됐다고 가정해 보죠. 진입 후 0.35초가 지나도 적 배치가 시작되기까지 0.05초가 더 남습니다. 그래서 적 배치가 끝났다는 신호를 먼저 기다립니다. 적을 다 잡고도 봉인이 남았을 때만 ‘작업 단계’가 이어집니다. 두 봉인을 먼저 풀어 뒀다면 마지막 적이 쓰러질 때 바로 확보 판정을 받을 수 있습니다.

## 같은 40초에 마지막 적을 잡아도 달라지는 300점

[보상을 줄 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L709-L755) 제가 기록으로 쓴 시간은 객차를 확보한 시각에서 `EnterRoom`에 저장한 진입 시각을 뺀 값입니다. 화물칸에서는 **정확히 45초까지** 추가 탄약과 `250 + 객차 순번 × 25`점을 줍니다. 첫 화물칸은 순번이 2라서 `250 + 2 × 25 = 300`점입니다. 45초를 한 프레임이라도 넘기면 기본 점수와 강화 선택만 남습니다.

처음 예에서 마지막 적을 잡는 시각을 40초로 고정하고, 오른쪽 봉인을 푸는 순서만 바꿔 보겠습니다. 왼쪽은 이미 풀어 뒀습니다.

| 오른쪽 봉인을 푼 시점 | 화물칸 확보 시각 | 추가 점수 |
| --- | --- | --- |
| 전투를 마치고 6초 뒤 | 46초 | 0점 |
| 전투를 마치고 5초 뒤 | 45초 | 300점 |
| 전투 중 오른쪽으로 피할 때 | 40초 | 300점 |

마지막 경우에는 오른쪽에서 받은 탄약으로 남은 적과 싸울 수 있습니다. 전투가 끝나고 반대편으로 뛰어갈 6초도 아낍니다. 제가 봉인 하나를 풀 때마다 바로 탄약을 주고, 두 봉인을 모두 푼 시점까지 기록에 넣은 덕에 **전투 중 어디로 피하느냐도 점수에 영향을 줍니다.**

## 예선 작업 메모 · 버튼 연결과 픽셀 아트

예선 과제를 준비하면서 [Codex로 기존 플레이어 코드의 각 기능을 호출하는 곳을 추적했습니다](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L19-L47). 이동 처리는 `PlayerMovementController`로, 봉인을 풀고 아이템을 줍는 처리는 `PlayerInventoryController`로 옮겼습니다. Unity에서 화면 버튼에 이미 연결해 둔 [`PlayerController`의 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerController.cs#L252-L262)는 남겨 두고 새 컴포넌트에 처리를 맡겼습니다.

```csharp
public void PushThePickUpButton()
{
    if (inventoryController != null)
        inventoryController.Interact();
}
```

이렇게 해서 [키보드로 누른 `E`와 `F`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInputController.cs#L31-L32)도, 화면의 상호작용 버튼도 같은 `Interact()`를 호출합니다. 어느 쪽을 써도 봉인부터 풀고 다음 입력에 아이템을 줍습니다. 분리한 뒤에는 공개 메서드를 호출하는 곳을 다시 검색하고 Unity용 C# 코드를 컴파일해 빠진 참조가 있는지 확인했습니다.

열차 내부와 주방 설비, 캐릭터 동작에는 AI로 만든 [픽셀 아트 원본](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L79-L100)을 사용했습니다. 캐릭터의 발밑 기준점이 프레임마다 다르면 가만히 선 동작에서도 몸이 위아래로 튀어 보일 수 있습니다. 원본을 게임에 쓸 조각으로 나눈 뒤 기준점과 투명도, 애니메이션을 조정하고 Unity 게임 화면에서 움직임을 확인했습니다.
