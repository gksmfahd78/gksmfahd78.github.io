---
title: "배그 지도 리플레이에서 총격 장면 되감기"
kind: 프로젝트
description: "2분 9초에 맞은 총알이 10배속으로 볼 땐 보이는데, 2분 10초로 되감으면 안 보인다. 내가 총격선을 그린 조건에 두 시각을 넣어 봤다."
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

총에 맞은 순간으로 되감으면 지도에서 총격선이 사라진다. 그보다 조금 더 전으로 돌렸다가 재생하면 다시 보인다. 2021년에 내가 만든 [배틀그라운드 웹 리플레이](https://github.com/gksmfahd78/pubg-map-replay/commit/95ddca116a140c4cfe014267e1c32fd7b4744df4) 얘기다.

닉네임으로 경기를 열면 우리 팀은 지도에 초록색 점으로 나온다. 한 판을 빠르게 훑어보면서 어디서 교전이 있었는지 알 수 있게, 팀원이 총을 맞으면 그 점을 노란색으로 바꾸고 쏜 사람까지 선을 하나 그었다.

## 2분 9초에 맞은 총알

예를 들어 팀원 한 명이 창고에서 나와 길을 건너다가 경기 시작 2분 9초 만에 총을 맞았다고 하자. 기본 속도인 10배속으로 틀면 화면에 2분 9초가 뜰 일이 없다. 2분 8초 다음은 바로 2분 10초다.

지도를 0.2초마다 한 번씩 다시 그리면서 경기 시간에 재생 배속을 5로 나눈 값을 더했다. 10배속이면 한 번에 2초씩 넘어간다. 지금 화면에 뜬 시각만 조회해선 이 한 발을 놓친다. 그래서 총격선을 그릴 때 이렇게 범위를 잡았다.

```javascript
if (vDamage.elapsed > vLastDisplayTime && vDamage.elapsed <= vNb)
```

이전 화면에 그린 선을 다 숨기고, 직전에 그린 시각(`vLastDisplayTime`)을 지나 지금(`vNb`)까지 맞은 것만 표시한다. 128초에서 130초로 넘어갈 때 129초에 맞은 한 발이 여기 걸린다. 정확히 130초에 한 발을 더 맞아도 두 발 다 이번 화면에 뜨고 다음 화면에선 사라진다.

같은 장면에 [보급 상자](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L454-L499) 하나를 더 놓아 보자. 상자는 130초에 떨어졌고, 그때부터 지도에 계속 남겨 둔다.

| 재생 막대를 움직인 구간 | 129초에 맞은 총격선 | 130초에 떨어진 보급 상자 |
| --- | --- | --- |
| 128초 → 130초 | 보임 | 보임 |
| 130초 → 132초 | 안 보임 | 보임 |
| 132초 → 130초 | 안 보임 | 보임 |
| 130초 → 128초 | 안 보임 | 안 보임 |

세 번째 줄에서 재생을 멈추면 상자 옆에 총격선이 있어야 할 것 같다. 그런데 내가 쓴 조건에 시간을 넣어 보면 `elapsed > 132 && elapsed <= 130`이다. 이 조건을 만족하는 기록은 없다. 이 한 발을 다시 보려면 128초까지 갔다가 앞으로 재생해야 한다.

[화면 갱신 주기](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L279-L281) · [배속 계산](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L311-L323) · [총격선 표시 조건](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L648-L706)

## 길에서 맞았는데 노란 점은 창고 안에 있다

서버에서 총에 맞은 좌표까지 구해 두고도 나는 처음 선을 그릴 때 지도에 떠 있는 두 사람의 점을 그냥 이었다.

팀원 위치가 128초엔 창고 안, 132초엔 길 건너편으로 찍혔다고 하자. 그 사이에 위치 기록이 없으면 130초에 쓸 수 있는 마지막 좌표는 128초에 찍은 창고 안이다. 점이 길 건너편으로 넘어가는 건 132초가 돼서다.

PHP에서 경기 기록을 읽을 때 플레이어 위치에는 이미 경기 시작 후 몇 초가 지났는지(`elapsedTime`) 들어 있었다. `LogPlayerPosition` 중에서 경과 시간이 0보다 큰 것만 골라 플레이어별로 시간순으로 정리했다. 브라우저의 `displayTime`은 재생 시각까지 들어온 마지막 좌표에 점을 찍는다.

총에 맞거나 보급 상자가 떨어진 기록에는 날짜와 시각이 적혀 있었다. 경기 시작(`LogMatchStart`)과 상자 착지 시각에서 각각 초 미만을 버리고 UTC 기준으로 차이를 구했다. 15시 정각에 시작해 같은 날 15시 2분 10초에 상자가 떨어졌으면 이게 앞에서 쓴 130초다.

총기 피해 기록도 시간을 맞추고 `attackId`가 같은 공격을 찾았다. 누가 쐈는지 확인되면 그때 양쪽의 이름과 좌표를 같이 저장했다. 피해가 있어야 선을 그리기 때문에 빗나간 총알은 몇 발을 쏴도 보이지 않는다.

점이 빨갛게 바뀌는 시각에는 내가 `kill`이라는 이름을 붙여 놨다. 이건 지금 보면 이름을 잘못 지었다. 그 사람의 마지막 위치가 기록된 시각이라서 그때 죽었는지까지는 알 수 없다. 모든 플레이어 중 가장 늦게 찍힌 시각을 재생 막대 끝으로 썼다.

서버에서 [경기 시작](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L20-L47), [보급 상자](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L91-L138), [총기 피해](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L140-L164), [플레이어 위치](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L166-L202)를 정리한 코드는 `PathProvider.php`에 있다. 지도에 점을 찍은 곳은 [replay.js의 displayTime](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L583-L628)이다.

## 지도를 줄이면 자기장도 줄어야 한다

지도를 줄이면서 자기장의 중심만 옮기고 반지름을 그대로 두면 밖에 있던 팀원이 원 안에 들어와 버린다. 그래서 [자기장 기록](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L514-L555)에서 재생 시각까지 나온 마지막 중심 좌표와 반지름을 가져와 둘 다 [플레이어 좌표에 쓰던 함수](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L129-L164)에 넣었다.

```javascript
function coordToPix(vCoord)
{
    return (vCoord / vMapDistance) * vSize;
}
```

<details markdown="1">
<summary>800픽셀 지도를 600픽셀로 줄인 계산 예시</summary>

`Savage_Main`에 쓴 한 변의 길이는 408,000이다. 자기장 중심, 보급 상자, 팀원을 한 수평선 위에 놓고 가로 좌표를 각각 204,000, 255,000, 265,200으로 잡았다. 자기장 반지름이 51,000이면 상자는 경계에 있고 팀원은 그보다 10,200만큼 바깥에 있다.

| 지도 너비 | 중심 | 반지름 | 오른쪽 경계와 상자 | 팀원 |
| --- | ---: | ---: | ---: | ---: |
| 800픽셀 | 400 | 100 | 500 | 520 |
| 600픽셀 | 300 | 75 | 375 | 390 |

600픽셀 지도에서 반지름을 100픽셀로 두면 오른쪽 경계가 400까지 간다. 390에 있는 팀원이 원 안으로 들어온다. 반지름도 75픽셀로 줄이면 다시 상자까지만 원이 닿는다.

</details>

## 상대 팀 시점으로 다시 보기

한 경기에서 뽑은 기록은 [경기 ID를 붙인 JSON 파일](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/ReplayProvider.php#L24-L47)에 모아 뒀다. 상대편 닉네임으로 같은 경기를 열어도 이 파일을 읽는다. 어느 팀을 초록색으로 칠할지는 불러올 때 검색한 사람의 팀 번호를 보고 정했다. 창고 앞에서 총을 쏜 사람의 닉네임으로 다시 열면 그쪽이 초록색이다. 128초에 재생을 누르면 130초에 그 초록색 점에서 창고 안으로 선이 하나 그어진다.
