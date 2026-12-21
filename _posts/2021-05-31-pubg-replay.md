---
title: 배틀그라운드의 130초를 지도 위에 옮기기
kind: 프로젝트
description: 보급 상자가 땅에 닿은 순간, 우리 팀은 어디에 있었을까요? 서로 다른 시각에 기록된 좌표를 한 장의 지도에 그렸습니다.
cover: /assets/diary/replay.webp
alt: 섬 모형 위의 위치 표시를 앞발로 짚는 검은 고양이
repo: gksmfahd78/pubg-map-replay
tags:
- PUBG
- 배틀그라운드
- PHP
- JavaScript
- 리플레이
date_label: 커밋일
written: '2026-12-21'
---

경기 시작 2분 10초에 보급 상자가 떨어집니다. 바로 직전에 총을 맞은 우리 팀원은 그때 상자에서 얼마나 멀리 있었을까요? 마침 경기 기록에는 이 팀원의 위치가 2분 8초와 2분 12초에만 남아 있습니다.

2021년에 저는 배틀그라운드 경기 기록을 지도에서 다시 보는 [웹 리플레이](https://github.com/gksmfahd78/pubg-map-replay/commit/95ddca116a140c4cfe014267e1c32fd7b4744df4)를 만들었습니다. 위와 같은 상황을 예로 들어 재생 막대가 130초를 지날 때 화면에 무엇을 그리는지 따라가 보겠습니다.

## 보급 상자에 착지 시간을 적어 두기

경기 중에 일어난 일은 사건별로 나뉘어 들어옵니다. PHP로 작성한 [PathProvider](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L20-L47)에서 제일 먼저 찾는 사건은 경기 시작을 알리는 `LogMatchStart`입니다. 여기에 적힌 날짜와 시각에서 초 아래 소수 부분을 잘라 내고 UTC로 읽습니다. 이 시각이 지도에서 0초가 됩니다.

플레이어의 위치 기록에는 경기 시작 후 몇 초가 지났는지 `elapsedTime`이 들어 있습니다. 보급 상자를 다루는 [LogCarePackageLand](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L91-L138)에서는 착지한 시각을 읽어 경기 시작 시각과의 차이를 구했습니다. 같은 날 15시에 시작한 경기에서 15시 2분 10초에 도착한 상자라면 `elapsed`에 130을 적습니다.

총을 맞은 사건에는 한 가지 일이 더 남습니다. 지도에 선을 그으려면 누가 쐈는지도 필요합니다. [피해 기록](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L140-L164) 중 총기로 피해를 입은 것만 골라 `attackId`가 같은 공격 기록을 찾습니다. 여기서 공격자의 이름까지 알아낼 수 있을 때 피해를 입은 사람과 시각을 한 묶음으로 저장합니다. 아무도 맞히지 못한 총알은 이 과정에서 지도에 그릴 선이 생기지 않습니다.

## 두 위치 사이에 재생을 멈추면

이제 플레이어마다 [좌표 목록](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L166-L202)을 만듭니다. 이름으로 위치 기록을 모아 시간순으로 정렬하고, 경과 시간이 0보다 큰 점의 가로와 세로 좌표, 시각을 담습니다. 모든 플레이어를 통틀어 가장 늦게 찍힌 점의 시각이 재생 막대의 끝입니다.

브라우저에서는 [displayTime](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L583-L628)이 각 목록을 처음부터 읽습니다. 현재 시각까지 읽은 점 중 마지막 점을 남기고, 미래의 점을 만나면 거기서 멈춥니다.

128초에 창고 안에 있고 132초에 길 건너편에 있는 팀원이라면 130초에도 창고 안에 표시됩니다. 두 점의 중간에 벽이 있을 수도 있고, 창고를 나선 시각도 알 수 없습니다. 그래서 지도의 점은 132초에 길 건너편으로 한 번에 옮겨 갑니다. 처음 질문에 답할 때도 상자와 팀원 사이의 거리는 **2초 전에 확인한 위치에서 잰 값**이라는 점을 감안해야 합니다.

마지막 위치에도 주의할 점이 있습니다. 저는 각 플레이어의 마지막 기록 시각을 `kill`이라는 이름으로 저장했습니다. 이 시각을 지나면 마지막 자리에 빨간 점을 찍습니다. 위치 기록이 끊긴 이유까지 확인한 값은 아니어서 이 표시만 보고 정확한 사망 시각을 알기는 어렵습니다.

## 129초에 맞은 총은 언제 보일까

브라우저는 [0.2초마다](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L279-L281) 재생 시각을 [속도의 5분의 1만큼](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L311-L323) 늘립니다. 기본 설정인 10배속에서는 한 번에 경기 시간 2초가 흐릅니다. 128초 다음에 바로 130초를 그리니 현재 시각과 정확히 일치하는 피해 기록만 찾으면 129초에 맞은 총은 놓칩니다.

그래서 [총격을 표시하는 조건](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L648-L706)에 직전에 그린 시각도 넣었습니다.

```javascript
if (vDamage.elapsed > vLastDisplayTime && vDamage.elapsed <= vNb)
```

왼쪽 경계는 빼고 오른쪽 경계는 포함합니다. 130초에 맞은 총도 이번에 표시하고 다음에는 건너뜁니다. 두 사람의 점을 찾아 피해를 입은 쪽을 노랗게 바꾸고 두 점 사이에 선을 긋습니다. 이때 선의 양 끝은 화면에 떠 있는 점의 위치입니다. 앞의 예라면 선은 창고 안까지 이어집니다.

반면 [보급 상자](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L454-L499)는 착지 시각만 지나면 계속 보입니다. 129초에 한 발을 맞고 130초에 상자가 떨어졌다고 놓고 두 조건을 함께 계산해 봤습니다.

| 재생 구간 | 총격선 | 상자 |
| --- | --- | --- |
| 128초 → 130초 | 표시 | 표시 |
| 130초 → 132초 | 숨김 | 표시 |
| 132초 → 130초 | 숨김 | 표시 |
| 130초 → 128초 | 숨김 | 숨김 |

같은 130초에 멈춰도 되감아 도착하면 총격선은 보이지 않습니다. 132초보다 늦고 130초 이하여야 한다는 조건을 만족하는 사건은 없으니까요. 총을 맞은 장면을 다시 보려면 그 직전으로 돌아가 재생해야 합니다.

## 지도를 줄여도 원 밖에 있어야 하는 점

자기장도 플레이어처럼 현재 시각까지 들어온 마지막 기록을 씁니다. 여기서 [중심과 반지름](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L514-L555)을 모두 플레이어 위치와 같은 [변환 함수](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L129-L164)에 넣었습니다.

```javascript
function coordToPix(vCoord)
{
    return (vCoord / vMapDistance) * vSize;
}
```

한 변의 길이가 408,000인 전장 `Savage_Main`에서 원의 중심을 가로 204,000, 반지름을 51,000으로 잡았습니다. 플레이어의 가로 좌표는 265,200이고 세로 좌표는 원의 중심과 같다고 해 보겠습니다.

함수에 지도 너비 800픽셀을 넣으면 중심은 400, 반지름은 100, 플레이어는 520에 놓입니다. 원 밖으로 20픽셀 나가 있습니다. 너비를 600으로 바꾸면 각각 300, 75, 390이 됩니다. 여전히 원 밖이고 거리는 15픽셀로 줄어듭니다. 만약 반지름만 처음의 100픽셀로 남겨 둔다면 원이 400까지 뻗어 플레이어가 안에 들어가 버립니다.

## 상대 팀에서 같은 장면 보기

한 번 정리한 경기 기록은 [ReplayProvider](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/ReplayProvider.php#L24-L47)에서 경기 ID별로 JSON 파일에 저장합니다. 다음에 같은 경기를 열면 이 파일을 읽은 뒤 검색한 닉네임의 팀 번호를 찾아 점의 색을 다시 정합니다.

창고 쪽으로 총을 쏜 사람의 닉네임으로 같은 경기를 열면 이번에는 그쪽 팀이 초록색입니다. 재생 막대를 130초 직전으로 옮기면 상대 팀이 어디에서 창고 쪽을 향해 쐈는지, 그때 그 팀도 자기장 밖에 있었는지를 한 화면에서 짚어 볼 수 있습니다.
