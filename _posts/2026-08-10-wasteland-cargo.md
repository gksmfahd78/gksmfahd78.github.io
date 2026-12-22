---
title: NHN 해커톤 예선에 다시 가져간 앱잼 열차
kind: 대회 후기
description: 앱잼에서 만든 열차를 Unity 6로 옮겼습니다. 이번엔 마지막 적을 40초 만에 쓰러뜨려도 화물칸 봉인을 언제 푸느냐에 따라 300점이 갈립니다.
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

2019년 앱잼에서 저희 팀이 만든 [Railroad](/posts/appjam-railroad/)에선 보안관이 선물 상자에서 총을 꺼내 들고 납치된 산타를 구하러 갑니다. 그때 제가 맡았던 게 열차를 만들고 객차마다 적을 배치하는 일이었습니다. 장려상을 받았던 그 게임의 열차 생성 코드를 7년 만에 다시 꺼내 Unity 6로 옮겼습니다.

이번에 보안관이 올라탄 건 사막 정착지 노을항으로 향하던 마지막 보급열차입니다. 약탈단이 기관실에서 정착지의 전력원인 동력핵을 떼어 내기 전에, 맨 뒤에서부터 한 칸씩 열차를 되찾아야 합니다. 이렇게 만든 1인용 2D 액션 게임 **Wasteland Railroad**로 [NHN의 NAN 2026 Game × AI 해커톤](https://nan2026.nhn.com/)에 참가했고, 예선에서 탈락했습니다.

## 보안관이 화물칸에서 할 일

앱잼에선 출발칸과 보스 방 사이에 어떤 모양의 객차가 나올지를 무작위로 정했습니다. 이번엔 거기에 [객차마다 할 일](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/GAME_INTRODUCTION.md#L18-L28)을 더했습니다. 정비칸에선 고장 난 설비를 손보고, 조리칸에선 전투 식량을 만듭니다. 전투가 있는 일반 객차를 되찾을 때마다 세 가지 강화 중 하나를 골라 약탈대장과의 싸움에 대비합니다.

가장 먼저 이런 임무를 만나는 곳이 출발칸과 승객칸 다음에 나오는 화물칸입니다. 여기서 **적을 전부 쓰러뜨리고 양쪽 화물 봉인을 풀기까지** [45초](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L816-L826)가 넘지 않으면 ‘신속 확보’ 보너스 300점을 받습니다.

왼쪽 봉인을 미리 풀고 40초 만에 마지막 적을 쓰러뜨렸다고 해 보죠. 이제 오른쪽 봉인까지 달려가 마저 푸는 데 6초가 걸리면 기록은 46초입니다. 다음 칸으로 갈 수는 있지만 300점은 놓쳤습니다. 같은 40초 동안 싸우고도 이 점수를 챙길 방법이 있습니다.

## 앱잼에서 바닥에 써 둔 번호를 다시 썼습니다

[열차의 세 번째 자리](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L195-L243)에 넣을 객차는 Unity에서 미리 만들어 둔 [3번과 8번 프리팹](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/TrainRoomMetadata.cs#L111-L129) 중 하나를 뽑습니다. 둘 다 화물칸으로 지정해 뒀기 때문에 모양은 달라도 봉인을 두 개 풀어야 하는 건 같습니다.

여기서 3과 8은 어떤 모양을 꺼내 쓸지 정할 때만 필요한 번호입니다. 보안관이 지금 몇 번째 칸에 있는지는 앱잼 때처럼 [바닥에 붙인 번호](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L100-L163)로 알아냅니다. 0부터 세니까 세 번째 칸의 바닥 번호는 어느 모양이 뽑히든 2입니다.

보안관이 승객칸에서 건너와 2번 바닥을 밟으면 [`EnterRoom`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L319-L344)에서 진입 시각을 적어 두고 봉인 두 곳을 작업 목록에 올립니다. 이때부터 45초가 흐릅니다. 그런데 등 뒤의 문은 아직 열려 있습니다.

발은 화물칸을 디뎠어도 몸이 문에 걸쳐 있을 수 있거든요. 그래서 출구부터 잠그고 [들어온 쪽 문을 닫을 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L511-L545)는 **들어온 지 0.15초가 지났는지, 몸 전체가 문에서 0.45유닛 이상 안쪽으로 들어왔는지** 둘 다 살폈습니다. 왼쪽에서 들어오면 몸의 왼쪽 끝, 오른쪽에서 들어오면 오른쪽 끝이 기준입니다.

왼쪽 문이 가로 좌표 10에 있다면 진입한 지 0.2초가 지나도 몸의 왼쪽 끝인 `Collider2D.bounds.min.x`가 10.2에 머무는 동안은 열어 둡니다. 10.45까지 들어와야 비로소 문이 닫힙니다. 이렇게 문턱에서 머뭇거린 시간도 기록에 들어갑니다.

## 왼쪽 봉인 앞에서 사용 키를 두 번 누르면

화물칸 한가운데서 좌우로 3.8유닛씩 떨어진 곳에 봉인을 하나씩 놓았습니다. 두 곳 모두 화면에 ‘화물 봉인 해제’라고 뜹니다. 같은 이름의 작업 두 개를 구별하려고 [각각의 위치와 완료 여부](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L620-L666)를 따로 저장하고, 그중 완료한 것만 세서 진행도를 표시했습니다.

| 보안관의 행동 | 왼쪽 봉인 | 오른쪽 봉인 | 진행도 |
| --- | --- | --- | --- |
| 화물칸 진입 | 잠김 | 잠김 | 0/2 |
| 왼쪽에서 사용 | 해제 | 잠김 | 1/2 |
| 그 자리에서 한 번 더 사용 | 해제 | 잠김 | 1/2 |
| 오른쪽으로 이동해 사용 | 해제 | 해제 | 2/2 |

왼쪽 봉인을 풀면 바로 탄약을 받습니다. 그 자리는 [화면에 표식을 그릴 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/UI/TrainCombatOverlay.cs#L254-L303) 건너뛰니 7.6유닛 떨어진 오른쪽에 작은 점 하나만 남습니다. 점을 향해 걸어가다 보면 가로 거리가 4.5유닛 이내로 좁혀졌을 때 ‘화물 봉인 해제’라는 이름이 보입니다. 가로 1.35유닛, 세로 2.4유닛 안으로 더 다가가면 그때 사용 키가 뜹니다. [실제로 봉인을 풀 수 있는 거리](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L547-L617)에 맞춘 안내입니다.

PC에서는 `E`나 `F`를 누르면 됩니다. 이 키로 아이템도 줍고 상자도 열 수 있습니다. 그럼 마침 왼쪽 봉인 앞에 아이템이 떨어져 있었다면, 같은 자리에서 키를 두 번 눌렀을 때 무슨 일이 벌어질까요?

저는 [객차 작업, 아이템, 상자 순서](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInventoryController.cs#L40-L57)로 입력을 처리했습니다. 한 번 누르면 왼쪽 봉인을 풀고 탄약을 받습니다. 또 누르면 방금 푼 봉인은 건너뛰고 바닥에 있는 아이템을 줍습니다. 탄약을 두 번 받는 일도, 왼쪽에서 오른쪽 봉인까지 풀리는 일도 없습니다.

## 화면 버튼과 키보드가 같은 일을 하도록

기능을 나누면서도 Unity에서 화면 버튼에 연결해 둔 함수들은 계속 쓸 수 있어야 했습니다. 예선 과제를 준비하며 [Codex로 기존 플레이어 코드가 어디서 호출되는지](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L19-L47) 찾아봤습니다. 이동은 `PlayerMovementController`로, 봉인을 풀고 아이템을 줍는 일은 `PlayerInventoryController`로 옮겼습니다.

화면의 상호작용 버튼에 연결돼 있던 [`PlayerController`의 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerController.cs#L252-L262)는 남겨 두고, 그 안에서 새 컴포넌트를 불렀습니다.

```csharp
public void PushThePickUpButton()
{
    if (inventoryController != null)
        inventoryController.Interact();
}
```

이제 화면 버튼을 터치해도 키보드에서 [`E`나 `F`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInputController.cs#L31-L32)를 눌러도 같은 `Interact()`가 실행됩니다. 어느 쪽이든 왼쪽 봉인 앞에서 두 번 누르면 봉인부터 풀고 아이템을 줍습니다. 작업을 마친 뒤에는 공개 메서드를 호출하는 곳을 다시 검색하고 Unity용 C# 코드를 컴파일해 빠뜨린 참조가 있는지 확인했습니다.

열차 내부와 주방 설비, 캐릭터 동작에는 AI로 만든 [픽셀 아트 원본](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L79-L100)을 썼습니다. 캐릭터의 경우 발밑 기준점이 프레임마다 조금씩만 달라도 가만히 서 있는 동작에서 몸이 위아래로 튑니다. 원본을 게임에서 쓸 크기로 나눠 기준점과 투명도, 애니메이션을 조정하고 Unity 게임 화면에서 움직임을 확인했습니다.

## 적이 한 명도 없는데 문을 열 수 없는 경우

봉인을 풀 때 받는 탄약은 그 자리에서 바로 쓸 수 있습니다. 총알이 떨어졌을 때 가까운 봉인부터 풀고 다시 싸우다 보면 마지막 적을 잡기 전에 이미 진행도가 2/2일 수도 있습니다. 반대로 적을 다 잡아 놓고 봉인을 풀러 다닐 수도 있고요.

그래서 [객차 진행을 맡은 `TrainRunDirector`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L145-L176)에서 매 프레임 살아 있는 적과 끝내지 않은 작업을 함께 세었습니다. 그런데 둘 다 0이 되는 순간이 한 번 더 있었습니다. **첫 적이 아직 나오지 않았을 때**입니다.

화물칸 바로 앞의 승객칸에는 별도 작업이 없습니다. 들어서자마자 미완료 작업이 0개입니다. 여기에 적까지 아직 없다면 첫 전투를 치르기도 전에 강화를 고르게 될 수 있습니다.

[`MonsterSpawn`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L22-L91)은 실행되고 0.4초 뒤에 미리 배치된 적을 세고 새 적을 만듭니다. 이 과정을 마쳤다는 신호로 `HasFinishedSpawning`을 켭니다. 전투가 있는 일반 객차에서는 이 신호를 가장 먼저 확인했습니다.

```text
적 배치가 끝나지 않았다면 기다린다
남은 적이 있으면 전투를 이어 간다
적을 다 잡았고 미완료 작업이 있으면 작업 단계로 넘어간다
진입 후 0.35초를 넘겼고 처음 확보하는 칸이면 보상을 계산한다
```

객차에 들어선 순간 적 생성 함수도 실행됐다고 치면, 진입 후 0.35초를 막 넘겼을 때도 적이 나오기까지 약 0.05초가 더 남습니다. 그사이 승객칸에서 보상을 받는 일을 이 신호가 막아 줍니다.

화물칸에선 적을 다 잡았을 때 봉인이 남아 있어야 작업 단계가 이어집니다. 싸우면서 두 곳을 미리 풀어 뒀다면 마지막 적이 쓰러지는 순간 화물칸을 되찾습니다.

## 마지막 적을 잡는 데 똑같이 40초가 걸린다면

[보상을 줄 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L709-L755)는 객차를 확보한 시각에서 `EnterRoom`에 적어 둔 진입 시각을 뺐습니다. 화물칸에선 **정확히 45초까지** 추가 탄약과 `250 + 객차 순번 × 25`점을 줍니다. 여기서 바닥 번호 2를 다시 씁니다. `250 + 2 × 25 = 300`점입니다. 한 프레임이라도 늦으면 기본 점수와 강화 선택만 남습니다.

처음 예로 돌아가 보죠. 왼쪽 봉인은 미리 풀었고, 마지막 적을 잡은 시각은 40초로 같습니다. 오른쪽 봉인을 푼 시점에 따라 점수가 이렇게 달라집니다.

| 오른쪽 봉인을 푼 시점 | 화물칸 확보 시각 | 추가 점수 |
| --- | --- | --- |
| 전투를 마치고 6초 뒤 | 46초 | 0점 |
| 전투를 마치고 5초 뒤 | 45초 | 300점 |
| 전투 중 오른쪽으로 피할 때 | 40초 | 300점 |

전투가 끝나고 부지런히 달려서 1초를 줄여도 됩니다. 제가 만든 화물칸에서는 싸우다 오른쪽으로 몸을 피하는 김에 `E`를 한 번 눌러도 됩니다. 방금 받은 탄약으로 남은 적을 상대하고 나면, 다시 객차를 가로지를 일 없이 300점까지 챙겨 다음 칸으로 갈 수 있습니다.
