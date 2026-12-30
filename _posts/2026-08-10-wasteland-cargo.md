---
title: "앱잼부터 NHN 해커톤까지, 7년 만에 다시 만든 열차 게임"
kind: 대회 후기
home_event: NHN NAN 해커톤
description: "예전에 짠 객차 생성 코드를 Unity 6로 옮겨 Wasteland Railroad를 만들었다. 다음 칸에 들어서자마자 문을 닫았더니 보안관이 문에 끼었다."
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

[NHN의 NAN 2026 Game × AI 해커톤](https://nan2026.nhn.com/)에 **Wasteland Railroad**를 냈다. 예선에서 떨어졌다. 이번에 제출한 건 2019년 앱잼에서 우리 팀이 장려상을 받았던 [Railroad](/posts/appjam-railroad/)를 7년 만에 다시 만든 게임이다.

앱잼 때 나는 객차를 무작위로 이어 붙이고 그 안에 적을 배치하는 일을 맡았다. 그 코드를 Unity 6로 옮겨서 다시 1인용 2D 액션 게임을 만들었다. 산타를 구하러 가던 보안관은 이번엔 사막 정착지 노을항으로 가는 마지막 보급열차에 탔다. 약탈단이 기관실에서 동력핵을 떼 가기 전에 열차를 되찾아야 한다.

이번에는 [객차마다 다른 임무](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/GAME_INTRODUCTION.md#L18-L28)를 넣었다. 정비칸에선 설비를 고치고 조리칸에선 전투 식량을 만든다. 출발칸과 승객칸을 지나면 화물칸이 나온다. 여기선 양쪽 끝에 있는 봉인을 하나씩 풀어야 한다.

<figure class="road-demo train-demo" id="demo">
  <video controls playsinline preload="none" width="1206" height="576" poster="/assets/diary/wasteland-railroad.jpg" aria-label="Wasteland Railroad 플레이 영상" aria-describedby="train-caption">
    <source src="/assets/diary/wasteland-railroad.mp4" type="video/mp4">
    <track kind="captions" srclang="ko" label="한국어" src="/assets/diary/wasteland-railroad.ko.vtt">
    <a href="/assets/diary/wasteland-railroad.mp4">플레이 영상 열기</a>
  </video>
  <figcaption>
    <div class="road-chapters" role="group" aria-label="객차별 장면 재생">
      <a href="/assets/diary/wasteland-railroad.mp4#t=8" data-video-time="8"><span>0:08</span> 화물칸 진입</a>
      <a href="/assets/diary/wasteland-railroad.mp4#t=23" data-video-time="23"><span>0:23</span> 설비 수리</a>
      <a href="/assets/diary/wasteland-railroad.mp4#t=31" data-video-time="31"><span>0:31</span> 무기고 전투</a>
    </div>
    <span id="train-caption">NAN 2026 예선 출품작 Wasteland Railroad 플레이 영상 · 1분 2초</span>
  </figcaption>
</figure>

영상 8초쯤, 보안관이 빨간 의자가 놓인 승객칸에서 화물칸으로 뛰어든다. 이때 등 뒤의 문을 언제 닫느냐가 문제였다.

## 화물칸 입구에 보안관이 끼었다

예전 게임에도 보안관이 옆 칸으로 넘어가는 순간을 알아내는 코드가 있었다. 바닥마다 [`groundIndex`](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L100-L163)라는 번호를 붙여 놓고 번호가 바뀌면 카메라를 옮겼다. [열차를 조립할 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MapSpawn.cs#L195-L243) 세 번째 칸에는 [3번이나 8번 프리팹](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/TrainRoomMetadata.cs#L111-L129)이 들어간다. 어느 쪽이 뽑혀도 화물칸이다. 출발칸을 0으로 세니까 바닥 번호가 2가 되는 순간부터 화물칸 임무를 시작하면 됐다.

번호가 2로 바뀔 때 양쪽 문까지 같이 닫았더니 보안관이 입구에 끼었다. 앱잼 때 정해 둔 ‘다음 칸에 들어왔다’는 기준을 그대로 쓴 탓이었다. 카메라를 옮길 때는 발 하나만 넘어오면 충분했지만, 문을 닫으려면 뒷발까지 기다려야 했다.

그래서 [객차에 발을 들였을 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L319-L344)는 일단 반대편 출구부터 막았다. 진입 시각을 기록하고 봉인 두 개도 이때 등록한다. [들어온 쪽 문](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L511-L545)만 나중에 닫았다.

왼쪽에서 들어올 때는 보안관의 충돌 영역에서 가장 왼쪽에 있는 점을 본다. Unity에선 `Collider2D.bounds.min.x`다. 문의 가로 좌표가 10이라면 이 값이 10.45가 될 때까지 기다린다. 반대쪽에서 들어오면 오른쪽 끝을 본다. 몸 전체가 문에서 0.45유닛 이상 안쪽에 있고, 들어온 지 0.15초 이상 지났을 때 문이 닫힌다. 0.2초가 지났어도 왼쪽 끝이 10.2에 있으면 아직 열려 있다.

문 앞에 멈춰서 기다리면 손해다. 화물칸에서 [추가 점수를 받을 수 있는 45초](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L816-L826)는 처음 바닥에 발을 디딜 때부터 줄어든다.

## 봉인을 풀다 바닥에 떨어진 아이템을 주우려면

왼쪽 봉인 바로 앞에 아이템이 떨어져 있다고 하자. 봉인을 푸는 키도 `E`, 아이템을 줍는 키도 `E`다. 같은 자리에서 두 번 누르면 봉인 하나를 풀고 아이템 하나를 주워야 한다.

화물칸 가운데서 좌우로 3.8유닛씩 떨어진 두 봉인은 이름이 똑같다. 둘 다 ‘화물 봉인 해제’다. [각자 위치와 완료 여부](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L620-L666)를 두고 한 번 푼 건 건너뛰게 했다. 여기서 입력 처리를 끝내면 발밑의 아이템을 주울 수 없다.

[`E`를 누를 때마다](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInventoryController.cs#L40-L57) 가까운 곳에 남은 작업이 있는지 보고, 없으면 아이템, 그다음은 상자 순으로 찾았다. 하나라도 처리하면 바로 함수를 빠져나온다. 처음 누르면 왼쪽 봉인이 풀리고 탄약을 받는다. 다시 누르면 방금 푼 봉인은 건너뛰고 아이템을 줍는다. 봉인은 두 개 중 하나만 풀렸다.

이제 오른쪽으로 7.6유닛을 건너가야 한다. 멀리 있을 땐 [화면에 점 하나](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/UI/TrainCombatOverlay.cs#L254-L303)만 보이고, 가로 거리가 4.5유닛 이내가 되면 ‘화물 봉인 해제’가 뜬다. 가로 1.35유닛, 세로 2.4유닛 안으로 들어와야 `E` 표시까지 뜬다. 표시가 뜨면 바로 누를 수 있게 [실제로 키를 받는 범위](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L547-L617)와 맞췄다.

## 마지막 적을 잡기 전에 봉인을 풀어도 된다

전투 중에 봉인을 풀면 거기서 얻은 탄약을 바로 쓸 수 있다. 총알이 넉넉하다면 적부터 다 잡아도 된다. [화물칸을 확보하는 조건](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L145-L176)은 어느 쪽을 먼저 하든 남은 적과 남은 봉인이 둘 다 0이 되는 거다.

<details markdown="1">
<summary>바로 전 승객칸에서는 적이 0명이어도 문을 못 여는 이유</summary>

승객칸에는 봉인을 푸는 것 같은 별도 작업이 없다. 적을 전부 잡았을 때와 첫 적이 아직 나오지 않았을 때, 어느 쪽이든 두 숫자가 0이다.

[앱잼 때](https://github.com/gksmfahd78/railroad-santa-rescue/blob/master/Assets/LeeDongHyun/Script/MonsterSpawn.cs#L51-L61) 적을 만들던 함수가 `yield return new WaitForSeconds(0.4f);`로 시작한다. [옮긴 코드에도](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Train/MonsterSpawn.cs#L22-L91) 이 0.4초가 남았다. 객차 확보는 들어온 지 0.35초가 지나면 가능하다. 만약 두 시간을 입장과 동시에 재기 시작한다면 첫 적이 나오기 전에 이미 승객칸을 통과할 수 있는 틈이 약 0.05초 생긴다.

두 함수가 꼭 동시에 시작한다는 보장도 없다. 그래서 적을 배치하는 쪽에서 객차에 원래 있던 적을 세고 새로 뽑은 적까지 전부 배치한 다음 `HasFinishedSpawning`을 켰다. 전투가 있는 일반 객차에서는 이 값을 먼저 본다.

```text
적 배치가 끝나지 않았다면 기다린다
남은 적이 있으면 전투를 이어 간다
적을 다 잡았고 미완료 작업이 있으면 작업 단계로 넘어간다
진입 후 0.35초를 넘겼고 처음 확보하는 칸이면 보상을 계산한다
```

</details>

화물칸에 들어와 왼쪽 봉인을 풀고 40초째에 마지막 적을 잡았다고 하자. 오른쪽 봉인이 남았다면 5초 안에 달려가야 ‘신속 확보’ 보너스를 받는다. [점수는](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Core/TrainRunDirector.cs#L709-L755) `250 + 객차 순번 × 25`라서 세 번째 칸인 여기선 `250 + 2 × 25 = 300`점이다.

| 오른쪽 봉인을 푼 시점 | 화물칸 확보 시각 | 추가 점수 |
| --- | --- | --- |
| 마지막 적을 잡고 6초 뒤 | 46초 | 0점 |
| 마지막 적을 잡고 5초 뒤 | 45초 | 300점 |
| 전투 중 | 40초 | 300점 |

45초에 딱 맞춰도 추가 탄약과 300점을 받는다. 넘어가도 기본 점수는 주고 세 가지 강화 중 하나를 고를 수 있다. 가장 편한 건 전투 중에 오른쪽으로 피할 일이 있을 때 `E`를 한 번 눌러 두는 거다. 그러면 마지막 적을 잡은 자리에서 그대로 끝난다.

## 예선 과제에 적어 낸 AI 활용 내역

모바일 화면에서 버튼을 눌러 봉인을 풀 때는 `PushThePickUpButton`이라는 함수가 불린다. [Codex를 써서 플레이어 코드를 나눌 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L19-L47) 이동은 `PlayerMovementController`로, 아이템을 줍고 봉인을 푸는 일은 `PlayerInventoryController`로 옮겼다. [`PlayerController`에는 이 함수](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerController.cs#L252-L262)를 남겼다.

```csharp
public void PushThePickUpButton()
{
    if (inventoryController != null)
        inventoryController.Interact();
}
```

Unity에서 모바일 상호작용 버튼이 이미 이 이름으로 연결돼 있었다. 안에서 `Interact()`를 호출하면 버튼을 다시 연결하지 않아도 PC에서 [`E`나 `F`를 누를 때](https://github.com/gksmfahd78/wasteland-railroad/blob/main/Assets/_Project/Scripts/Player/PlayerInputController.cs#L31-L32)와 똑같이 봉인부터 풀린다. 코드를 옮긴 뒤엔 공개 메서드를 호출하는 곳을 다시 찾고 Unity용 C# 코드를 컴파일해 빠진 참조가 없는지 확인했다.

열차 안과 주방 설비, 캐릭터 동작에 들어간 [픽셀 아트 원본](https://github.com/gksmfahd78/wasteland-railroad/blob/main/docs/submission/AI_TECHNICAL_REPORT.md#L79-L100)도 AI로 만들었다. 원본을 잘라 투명도를 조정하고 Unity에 넣으면 캐릭터가 가만히 서 있는 동작에서도 위아래로 튈 수 있다. 프레임을 넘길 때마다 발바닥 높이가 달라져서다. 한 장씩 자를 때 발이 바닥에 닿는 위치를 맞추고 게임 안에서 움직여 봤다.

## 문을 고치고 나니 적이 서 있는 자리가 보였다

문을 닫을 때는 보안관이 몇 번째 칸에 있는지만 보고 뒷발이 어디 있는지 놓쳤다. 앱잼 때 짠 [적 배치 코드](/posts/railroad-spawn/#experiment)에도 비슷한 구석이 있었다. Unity 6로 옮기면서 두 마리가 같은 자리 번호를 뽑지 않게 고쳤는데, 4번과 5번 자리가 바로 옆이면 둘은 여전히 붙어서 나온다.

객차 폭은 12유닛이다. 후보 열 곳을 내가 정한 간격대로 2유닛씩 띄우려면 18유닛이 필요하다. 정작 그 칸에 나올 적이 둘이라면 열 곳을 다 벌려 놓을 이유가 없다. 다음엔 한 마리를 먼저 놓고, 거기서 2유닛 이상 떨어진 자리 중에 두 번째 자리를 골라 볼 생각이다.
