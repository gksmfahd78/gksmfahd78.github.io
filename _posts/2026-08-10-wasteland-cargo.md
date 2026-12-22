---
title: NHN 해커톤 예선, 화물칸을 45초 안에 되찾으려면
kind: 대회 후기
description: NAN 2026 예선작 Wasteland Railroad에서 마지막 적을 잡는 시간과 두 번째 봉인을 푸는 시간이 보너스에 어떻게 영향을 주는지 살펴봅니다.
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

저는 1인용 2D 액션 게임 **Wasteland Railroad**로 [NHN의 NAN 2026 Game × AI 해커톤](https://nan2026.nhn.com/) 예선에 참가했지만 본선에는 진출하지 못했습니다. 제가 만든 화물칸에서는 진입 후 [45초 안에](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L816-L826) **적을 모두 쓰러뜨리고 화물 봉인 두 곳을 풀어야** 신속 확보 보너스를 받습니다.

예를 들어 왼쪽 봉인을 풀고 40초 만에 마지막 적을 잡았다고 해 볼게요. 아직 5초 여유가 있죠. 그런데 오른쪽까지 뛰어가 나머지 봉인을 푸는 데 6초가 걸렸다면 화물칸을 되찾은 시각은 진입 후 46초입니다. 다음 칸으로 갈 수는 있어도 보너스는 놓치게 됩니다.

## 산타를 구하던 열차에 보급품을 실었습니다

2019년 [앱잼에서 만든 Railroad](/posts/appjam-railroad/)에서는 선물 상자에서 무기를 꺼내 납치된 산타를 구하러 갔습니다. 이번에는 그때 작성한 객차 생성 코드를 Unity 6로 옮겨 썼어요. 보안관이 올라탄 열차도 사막 정착지 노을항으로 가는 마지막 보급열차로 바뀌었습니다.

새 게임에서도 보안관은 열차 맨 뒤에서 출발해 한 칸씩 전진합니다. 그런데 습격자를 다 몰아내도 설비가 고장 나고 보급품이 잠겨 있다면 정착지에서 쓸 수 없겠죠. 그래서 [객차마다 다른 임무](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/GAME_INTRODUCTION.md#L18-L28)를 넣었어요. 정비칸에선 설비를 수리하고 조리칸에선 전투 식량을 만드는 식입니다. 전투를 치른 객차를 확보할 때마다 세 가지 강화 중 하나를 골라 약탈대장과의 싸움에 대비합니다.

황야를 달리는 열차 내부와 주방 설비, 캐릭터 동작에는 AI로 만든 [픽셀 아트 원본](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L79-L100)을 썼습니다. 같은 캐릭터도 프레임마다 발밑 기준점이 다르면 제자리에서 위아래로 튀어 보일 수 있어요. 원본을 게임에서 쓸 조각으로 나눠 기준점과 투명도, 애니메이션을 조정하고 Unity의 게임 화면에서 확인했습니다.

## 세 번째 칸에서 45초를 재기 시작하는 순간

출발칸과 승객칸을 지나면 첫 화물칸이 나옵니다. [객차를 만드는 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L195-L243)는 이 자리에 미리 만든 두 모형, [3번과 8번 프리팹](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/TrainRoomMetadata.cs#L111-L129) 중 하나를 뽑아 놓습니다. 둘 다 화물칸이라 어느 쪽이 나와도 봉인을 두 곳 풀어야 해요. 열차 안에서의 순번은 0부터 세므로 세 번째 칸의 번호는 2입니다. 보너스를 계산할 때 쓸 숫자죠.

예전처럼 보안관이 밟은 [바닥의 번호로 현재 칸을 찾습니다](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L100-L163). 승객칸에서 화물칸으로 넘어가면 [`EnterRoom`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L319-L344)에서 진입 시각을 기록하고 할 일을 정해요. 이때부터 45초를 잽니다.

45초를 재기 시작해도 입구는 바로 닫지 않습니다. 객차 번호가 바뀌는 순간에는 보안관의 몸이 아직 문에 걸쳐 있을 수 있거든요. 그래서 출구는 바로 잠그되 [들어오던 문은 잠시 열어 뒀습니다](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L511-L545). 왼쪽에서 들어왔다면 진입 후 0.15초가 지나고 몸의 왼쪽 끝이 문보다 0.45유닛 이상 안으로 들어와야 해요. 반대쪽에서 들어오면 몸의 오른쪽 끝을 봅니다.

왼쪽 문의 가로 좌표가 10이라면 0.2초가 지났어도 몸의 왼쪽 끝(`Collider2D.bounds.min.x`)이 10.2에 있을 때는 입구가 열려 있습니다. 10.45까지 들어와야 닫히죠. 문턱에 머문 시간도 45초에 포함됩니다.

## 왼쪽에서 두 번 눌러도 1/2인 이유

화물칸 중앙에서 왼쪽과 오른쪽으로 각각 3.8유닛 떨어진 곳에 봉인을 하나씩 뒀습니다. 입력 횟수만 세면 왼쪽에서 두 번 누르는 것만으로 두 봉인을 다 풀게 되겠죠. 그래서 [작업 목록](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L620-L666)에 봉인마다 위치와 이름, 완료 여부를 따로 저장했습니다.

| 보안관의 행동 | 왼쪽 봉인 | 오른쪽 봉인 | 진행도 |
| --- | --- | --- | --- |
| 화물칸 진입 | 잠김 | 잠김 | 0/2 |
| 왼쪽에서 사용 | 해제 | 잠김 | 1/2 |
| 그 자리에서 한 번 더 사용 | 해제 | 잠김 | 1/2 |
| 오른쪽으로 이동해 사용 | 해제 | 해제 | 2/2 |

[화면에 그리는 표식](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/UI/TrainCombatOverlay.cs#L254-L303)도 같은 목록을 읽습니다. 왼쪽 봉인을 풀면 그쪽 표식이 사라져요. 오른쪽 봉인은 멀리서 작은 점으로 보이다가 가로 거리가 4.5유닛 이내가 되면 ‘화물 봉인 해제’라는 이름이 뜹니다. 사용 키까지 보이려면 가로 1.35유닛, 세로 2.4유닛 이내로 다가가야 합니다. [가까운 작업을 찾는 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L547-L617)에서 확인하는 거리와 같죠.

## 봉인 앞에 아이템이 떨어져 있다면

PC에서는 `E`나 `F`로 봉인을 풉니다. 같은 키로 바닥의 아이템을 줍고 상자도 엽니다. 왼쪽 봉인 앞에 아이템이 떨어져 있다면 먼저 봉인을 풀어야 할까요, 아이템을 주워야 할까요?

[입력을 처리하는 순서](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInventoryController.cs#L40-L57)는 객차 작업, 아이템, 상자 순입니다. 처음 누르면 왼쪽 봉인이 풀리고 탄약을 받아요. 그 자리에서 한 번 더 누르면 왼쪽 작업은 이미 끝났으니 이번에는 아이템을 줍습니다. 봉인 진행도는 여전히 1/2. 봉인을 풀 때 받는 탄약도 한 번만 나옵니다.

이 순서를 처리하는 `PlayerInventoryController`는 예선 과제를 준비하며 기존 플레이어 코드에서 분리한 부분입니다. [Codex로 각 기능을 어디서 호출하는지 추적한 뒤](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L19-L47) 이동은 `PlayerMovementController`로, 아이템과 상호작용은 `PlayerInventoryController`로 옮겼어요. Unity에서 기존 버튼에 연결해 둔 [함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerController.cs#L252-L262)는 남겨 뒀습니다.

```csharp
public void PushThePickUpButton()
{
    if (inventoryController != null)
        inventoryController.Interact();
}
```

덕분에 [키보드 입력](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInputController.cs#L31-L32)과 화면 버튼이 모두 같은 `Interact()`로 이어집니다. 분리한 뒤에는 공개 메서드를 쓰는 곳을 다시 검색하고 Unity용 C# 코드를 컴파일해 빠진 참조가 있는지 확인했습니다.

## 전투와 봉인 해제, 어느 쪽을 먼저 끝내도 됩니다

싸우다가 총알이 떨어지면 남은 봉인 쪽으로 달려가는 것도 방법입니다. 전투 중에도 봉인을 풀고 탄약을 받을 수 있거든요. 두 봉인을 먼저 풀었다면 마지막 적을 잡는 것으로 임무가 끝납니다. 반대로 적을 먼저 잡았다면 남은 봉인을 마저 풀어야 합니다.

두 경우를 모두 처리하려고 [진행 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L145-L176)에서 남은 적과 미완료 작업을 함께 확인합니다. 여기서 한 가지 더 따져야 해요. 마지막 적을 잡았을 때와 첫 적이 나오기 전, 둘 다 남은 적이 0명일 수 있거든요.

[적을 배치하는 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L22-L91)는 실행되고 0.4초 뒤에 기존 적을 세고 추가로 적을 만듭니다. 그 과정이 끝나야 `HasFinishedSpawning`이 켜져요. 이 확인을 빼면 작업 목록이 비어 있는 승객칸에서는 첫 적이 나오기도 전에 두 조건을 모두 만족할 수 있습니다.

그래서 전투가 있는 일반 객차에서는 매 프레임 적 배치가 끝났는지부터 확인합니다. 확보 판정 순서를 의사코드로 나타내면 다음과 같습니다.

```text
적 배치가 끝나지 않았다면 기다린다
남은 적이 있으면 전투를 이어 간다
적을 다 잡았고 미완료 작업이 있으면 작업 단계로 넘어간다
진입 후 0.35초를 넘겼고 처음 확보하는 칸이면 보상을 계산한다
```

여기서 ‘작업 단계’는 적을 다 잡고 작업만 남은 상태를 가리킵니다. 전투 중에 두 봉인을 모두 풀었다면 이 단계에서 더 할 일은 없습니다.

## 300점 차이를 만든 6초

[보상을 계산할 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L709-L755)는 객차 확보를 판정한 시각에서 들어온 시각을 뺍니다. 화물칸은 **정확히 45초까지** 신속 확보 보너스로 탄약과 `250 + 객차 순번 × 25`점을 더 줘요. 세 번째 칸의 순번은 2이므로 추가 점수는 300점입니다. 45초를 한 프레임이라도 넘기면 보너스는 빠지고 기본 점수와 강화 선택은 그대로 남습니다.

처음 예에서 마지막 적을 잡는 시각은 40초로 두고 동선만 바꿔 보겠습니다. 싸우다가 오른쪽으로 피할 때 그쪽 봉인을 미리 풀고, 거기서 받은 탄약으로 남은 적을 상대해요. 왼쪽 봉인도 이미 풀어 뒀으니 마지막 적을 잡은 뒤 반대편까지 다시 뛸 필요가 없죠. 이렇게 아낀 6초로 보너스 300점을 챙길 수 있습니다.
