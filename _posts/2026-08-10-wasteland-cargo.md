---
title: NHN 해커톤 예선, 화물칸을 되찾는 45초
kind: 대회 후기
description: NAN 2026 예선작 Wasteland Railroad에서 전투와 화물 봉인 해제를 한 칸의 임무로 묶었습니다.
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

**Wasteland Railroad**는 사막 정착지 노을항으로 향하는 마지막 보급열차를 되찾는 1인용 2D 액션 게임입니다. 보안관이 된 플레이어는 열차 맨 뒤에서 출발해 습격자를 상대하고, 고장 난 설비를 수리하고, 보급품을 확보합니다. 객차를 되찾을 때마다 세 가지 강화 중 하나를 골라 마지막에 기다리는 약탈대장과 싸울 준비를 합니다.

이 게임으로 [NHN의 NAN 2026 Game × AI 해커톤](https://nan2026.nhn.com/) 예선에 참가했지만 본선에는 진출하지 못했습니다. 예선 과제를 준비하면서 2019년 앱잼에서 만들었던 열차를 다시 꺼냈습니다. 가장 많이 고민한 건 플레이어가 언제 한 칸을 되찾았다고 볼 수 있느냐는 문제였습니다.

## 산타를 구하던 열차에 보급품을 실은 이유

[앱잼의 Railroad](/posts/appjam-railroad/)에서 선물 상자는 무기와 아이템을 얻는 곳이었습니다. 이번에는 열차가 정착지에 꼭 필요한 보급품을 싣고 있습니다. 적을 모두 쓰러뜨려도 설비가 고장 난 채라면 정착지에 무슨 도움이 될까요? 그래서 [객차마다 다른 임무](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/GAME_INTRODUCTION.md#L18-L28)를 넣었습니다. 정비칸에서는 설비를 수리하고 조리칸에서는 전투 식량을 만듭니다.

화물칸에 들어간 지 40초 만에 마지막 적을 쓰러뜨렸다고 해 볼게요. 화물 봉인 두 곳 중 한 곳만 풀어 둔 상태입니다. 반대편까지 뛰어가 두 번째 봉인을 푸는 데 6초가 더 걸렸다면, 신속 확보 보너스를 받을 수 있을까요?

Wasteland Railroad에서 화물칸의 [신속 확보 기준은 45초](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L816-L826)입니다. 위 상황에서는 46초에 객차를 되찾았으니 보너스를 놓칩니다. 그래도 다음 칸으로 갈 수 있고, 세 가지 강화 중 하나를 고를 수 있습니다.

이렇게 규칙을 정하고 나니 마지막 적이 쓰러지는 순간에 처리할 수 있는 일이 의외로 적었습니다. 아직 봉인이 남았을 수도 있고, 마지막 총알을 쏘기 한참 전에 두 봉인을 다 풀었을 수도 있거든요.

## 세 번째 칸에는 무엇을 놓을까

Unity 6로 옮긴 열차의 앞부분을 따라가 보겠습니다. 출발칸을 떠난 보안관은 승객칸에서 습격자를 처치하고, 세 번째 칸인 화물칸에서 보급품을 확보합니다.

이 순서를 코드에서 찾다 보면 숫자가 조금 헷갈립니다. [객차를 만드는 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L195-L243)는 세 번째 칸에서 동전을 한 번 던지듯 3번과 8번 중 하나를 뽑습니다. 세 번째 칸인데 왜 8번이 나올까요?

열차에서 몇 번째 칸인지 나타내는 번호와, 미리 만들어 둔 객차 중 어느 모양을 가져올지 정하는 번호가 따로 있습니다. 배열은 0부터 시작하므로 세 번째 칸의 순번은 2입니다. 여기서 고를 수 있는 [3번과 8번 프리팹](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/TrainRoomMetadata.cs#L111-L129)은 둘 다 화물칸입니다. 어느 쪽을 뽑아도 할 일은 같습니다.

## 봉인을 두 번 풀었는데 한쪽이 그대로라면

객차에 들어가면 [진행을 맡은 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L319-L344)에서 진입 시각을 기록하고 그 칸의 작업 목록을 새로 만듭니다. 조리대처럼 한 번만 쓰는 시설은 가운데에 둡니다. 화물 봉인처럼 두 곳을 찾아야 하는 작업은 객차 중심에서 왼쪽과 오른쪽으로 각각 3.8유닛 떨어뜨려 놓았습니다.

여기서 봉인을 푼 횟수만 세면 문제가 생깁니다. 왼쪽에서 같은 버튼을 두 번 누른 사람과 열차 양쪽을 한 번씩 뛰어다닌 사람을 구분할 수 없습니다.

그래서 [작업 목록](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L620-L666)에 위치와 이름, 완료 여부를 한 묶음으로 넣었습니다. 왼쪽 봉인을 풀면 왼쪽 항목에만 완료 표시를 합니다. 작업 진행도는 이 목록에서 완료한 항목을 세어 구합니다.

| 보안관의 행동 | 왼쪽 봉인 | 오른쪽 봉인 | 진행도 |
| --- | --- | --- | --- |
| 화물칸 진입 | 잠김 | 잠김 | 0/2 |
| 왼쪽에서 사용 | 해제 | 잠김 | 1/2 |
| 그 자리에서 한 번 더 사용 | 해제 | 잠김 | 1/2 |
| 오른쪽으로 이동해 사용 | 해제 | 해제 | 2/2 |

[화면에 그리는 표식](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/UI/TrainCombatOverlay.cs#L254-L303)도 같은 목록을 읽습니다. 왼쪽 작업이 끝나면 그쪽 표식은 사라집니다. 반대편에 남은 봉인은 멀리서 작은 점으로 보이다가, 가까이 가면 ‘화물 봉인 해제’라는 이름과 사용 키가 차례로 나타납니다.

## Codex로 코드를 분리할 때 버튼 함수를 남겨 둔 이유

[예선 과제의 AI 활용 기록](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L19-L47)에 플레이어 코드를 나눈 과정이 있습니다. 예전에는 입력과 이동, 체력, 무기, 아이템, 화면 표시를 한 파일에서 처리했습니다. Codex로 각 기능을 어디서 호출하는지 추적한 뒤, 이동은 `PlayerMovementController`에, 아이템과 상호작용은 `PlayerInventoryController`에 옮겼습니다.

그런데 Unity 화면의 버튼이 부르는 함수까지 옮겨 버리면 어떨까요? C# 코드가 정상적으로 컴파일돼도 화면에서 버튼을 눌렀을 때 아무 일도 안 일어날 수 있습니다. 기존 버튼에는 호출할 객체와 함수 이름이 이미 연결돼 있기 때문입니다.

그래서 [기존 플레이어 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerController.cs#L252-L262)에 아래 함수를 남겼습니다.

```csharp
public void PushThePickUpButton()
{
    if (inventoryController != null)
        inventoryController.Interact();
}
```

화면은 알고 있던 함수를 그대로 부릅니다. 그다음에 무엇을 주울지, 어떤 봉인을 풀지는 `Interact()`가 결정합니다. 이렇게 분리한 뒤 공개 메서드를 사용하는 곳을 다시 검색하고 Unity용 C# 코드를 컴파일해 빠진 참조가 있는지 확인했습니다.

그림에도 AI를 활용했습니다. 열차 내부와 주방 설비, 캐릭터 동작의 [픽셀 아트 원본](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L79-L100)을 생성하고, 게임에서 쓸 조각으로 나눠 기준점과 투명도, 애니메이션을 조정했습니다. 같은 캐릭터도 프레임마다 발밑 기준점이 다르면 제자리에서 위아래로 튀어 보일 수 있습니다. 이런 부분은 Unity의 실제 게임 화면에서 확인했습니다.

## 상자 위에 아이템까지 떨어졌다면

PC에서는 `E`나 `F`로 봉인을 풉니다. 그런데 이 키는 바닥에 떨어진 아이템을 줍거나 상자를 열 때도 씁니다. 세 가지가 손에 닿는 거리에 몰려 있을 때 한 번 눌러서 무엇을 해야 할까요?

저는 [입력을 처리하는 순서](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInventoryController.cs#L40-L57)를 정했습니다. 객차 작업을 먼저 시도합니다. 성공하면 여기서 입력 처리를 끝냅니다. 작업할 게 없으면 가까운 아이템을 줍고, 아이템도 없을 때 상자를 엽니다.

작업할 수 있는 거리는 가로와 세로로 나눠 확인합니다. 보안관과 봉인의 가로 차이가 1.35유닛 이내이고 세로 차이가 2.4유닛 이내여야 합니다. [가까운 작업을 찾는 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L547-L617)와 화면에 사용 키를 띄우는 함수가 같은 수치를 씁니다. 안내는 떴는데 눌러도 작동하지 않는 구간이 생기면 곤란하니까요.

봉인 하나를 풀 때마다 탄약도 바로 줍니다. 전투 중 총알이 바닥났다면 남은 봉인까지 달려가 탄약을 얻은 뒤 다시 싸울 수 있습니다. 앞의 표에서 왼쪽 버튼을 두 번째로 눌렀을 때는 탄약을 또 주지 않습니다. 대신 그 자리에 떨어진 아이템이 있다면 이번 입력으로 주울 수 있습니다.

## 적이 한 명도 없는 두 순간

보안관이 마지막 적을 잡았을 때와 아직 첫 적이 나타나지 않았을 때는 남은 적의 수가 똑같이 0일 수 있습니다. [적을 배치하는 코드](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L22-L91)는 시작한 다음 0.4초를 기다립니다. 이미 배치된 적을 세고, 추가로 적을 만들 위치를 고르고, 생성까지 끝낸 뒤에야 `HasFinishedSpawning`을 켭니다.

이 차이는 손댈 시설이 없는 승객칸에서 더 중요합니다. 작업 목록이 비어 있으면 미완료 작업도 없습니다. 적 숫자만 확인하면 첫 적이 나타나기도 전에 승객칸을 확보할 수 있습니다.

일반 객차에서 [매 프레임 확인하는 순서](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L145-L176)를 의사코드로 줄여 봤습니다.

```text
적 배치가 끝나지 않았다면 기다린다
남은 적이 있으면 전투를 이어 간다
미완료 작업이 있으면 작업 단계로 넘어간다
진입 후 0.35초가 지났고 처음 확보하는 칸이면 보상을 계산한다
```

전투 단계에도 봉인을 풀 수 있습니다. 여기서 작업 단계란 적을 다 잡고 작업만 남은 상태를 가리킵니다. 봉인을 먼저 다 풀었다면 마지막 적을 잡은 뒤 따로 작업할 일은 없습니다.

## 보너스 300점의 경계

[보상을 계산하는 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L709-L731)에서는 현재 시각에서 아까 기록한 진입 시각을 뺍니다. 그 값이 45초 이하면 신속 확보 점수와 탄약을 더합니다. 추가 점수는 `250 + 객차 순번 × 25`입니다. 처음에 따로 저장한 순번 2를 여기서 씁니다. 3번과 8번 중 어떤 화물칸이 나왔든 보너스는 300점입니다.

이 판정을 점검하려면 마지막 적을 잡는 시점은 40초로 고정하고 두 번째 봉인을 푸는 시점만 바꿔 보면 됩니다. 객차 확보를 판정한 순간의 경과 시간이 정확히 45초라면 보너스가 붙고, 한 프레임이라도 넘어가면 빠져야 합니다. 두 경우 모두 강화 선택은 한 번씩 열려야 합니다.

처음 이야기로 돌아가 보겠습니다. 마지막 적을 더 빨리 잡지 않아도 300점을 챙길 방법이 있습니다. 반대편까지 뛰어갈 일이 생겼을 때 그쪽 봉인을 미리 풀어 두는 겁니다. 돌아오는 길에 보충한 탄약으로 40초에 마지막 적을 잡으면 그 순간 화물칸도 되찾습니다.
