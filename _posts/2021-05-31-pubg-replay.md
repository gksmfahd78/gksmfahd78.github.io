---
title: "배틀그라운드 경기 기록으로 웹 리플레이 만들기"
kind: 프로젝트
description: "10배속으로 재생하면 한 화면에 경기 시간 2초가 지나간다. 그사이에 총을 맞은 플레이어와 쏜 사람을 지도에 선으로 이었다."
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

2021년에 만든 [배틀그라운드 웹 리플레이](https://github.com/gksmfahd78/pubg-map-replay/commit/95ddca116a140c4cfe014267e1c32fd7b4744df4)에서 교전 장면을 다시 보려면 보고 싶은 시각보다 조금 앞까지 되감아야 한다. 총에 맞은 시각까지만 되감으면 지도에 총격선이 안 보인다.

이건 10배속 재생을 기본으로 두면서 생긴 일이다. [지도를 갱신하는 간격](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L279-L281)은 0.2초다. [배속을 5로 나눈 값](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L311-L323)만큼 경기 시간을 더하니, 지도 한 장을 그릴 때마다 경기 안에서는 2초가 지난다. 128초 다음이 바로 130초다. 총에 맞은 게 129초라면 현재 시각의 기록만 찾아서는 몇 번을 돌려 봐도 그 한 발이 안 나온다.

그래서 총격선을 그릴 땐 직전 화면을 그린 뒤로 누가 누구에게 맞았는지 전부 모았다.

## 창고 앞에서 총에 맞은 장면

창고에 있던 팀원이 길을 건너다가 총을 맞았다고 가정한 예시다.

| 경기 시작 후 | 기록 |
| --- | --- |
| 128초 | 팀원 위치가 창고 안에 찍힘 |
| 129초 | 상대가 쏜 총에 팀원이 맞음 |
| 130초 | 창고 근처에 보급 상자 착지 |
| 132초 | 팀원의 다음 위치가 길 건너편에 찍힘 |

[총격선을 그리는 부분](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L648-L706)에서는 우선 이전에 그려 둔 선을 모두 숨긴다. 그러고 나서 이 조건에 맞는 선만 다시 켠다.

```javascript
if (vDamage.elapsed > vLastDisplayTime && vDamage.elapsed <= vNb)
```

`vLastDisplayTime`은 직전에 그린 시각이고 `vNb`는 이번 시각이다. 128초에서 130초로 넘어갈 때는 129초에 맞은 한 발이 표시된다. 정확히 130초에 한 발을 더 맞았다면 그 총격도 여기에 들어간다. 다음번에는 130초를 넘긴 기록부터 읽으니 같은 총격이 두 화면에 연달아 나올 일은 없다.

[보급 상자](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L454-L499)는 착지할 때부터 계속 띄워 둔다. 두 가지 표시가 어떻게 다른지는 2분 10초(130초)를 지났다가 다시 돌아올 때 드러난다.

| 재생 막대 이동 | 129초의 총격선 | 130초에 떨어진 상자 |
| --- | --- | --- |
| 128초 → 130초 | 표시 | 표시 |
| 130초 → 132초 | 숨김 | 표시 |
| 132초 → 130초 | 숨김 | 표시 |
| 130초 → 128초 | 숨김 | 숨김 |

두 번째로 130초에 왔을 때 총격선 쪽 조건은 `elapsed > 132 && elapsed <= 130`이 된다. 이 구간에 들어갈 기록은 하나도 없다. 그래도 상자는 130초에 착지했으니 그대로 보인다.

## 경기 시작을 0초로 맞추기

PHP에서 경기 기록을 정리하면서 먼저 할 일은 시간을 맞추는 거였다. 플레이어 위치에는 경기 시작 후 몇 초가 지났는지 `elapsedTime`이 들어 있는데, 보급 상자 착지 기록에는 날짜와 시각이 찍혀 있다.

[PathProvider](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L20-L47)에서는 `LogMatchStart`부터 찾아 경기 시작 시각을 잡았다. 시작 시각과 [상자 착지 시각](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L91-L138)에서 각각 초 미만을 버리고 둘 다 UTC로 읽은 뒤 차이를 구했다. 같은 날 15시 정각에 시작한 경기에서 15시 2분 10초에 상자가 떨어졌다면 `elapsed`에 130이 들어간다.

[총기 피해 기록](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L140-L164)도 경과 시간을 똑같이 계산했다. 여기에 `attackId`가 같은 공격 기록을 찾아서 쏜 사람이 확인되면 양쪽의 이름과 좌표를 함께 담았다. 피해 기록에서 출발했기 때문에 아무도 맞히지 못한 탄환은 지도에 그려지지 않는다.

## 선의 끝이 창고 안에 찍히는 이유

앞의 예시에선 피격 시각이 129초, 그 전후의 위치 기록이 128초와 132초다. 129초에 팀원이 창고 문 앞까지 나와서 맞았다고 해도 130초 화면의 노란 선은 창고 안을 가리킨다.

피해 기록에 좌표까지 챙겨 놓고 정작 처음 선을 만들 때는 지도에 이미 떠 있던 두 플레이어의 점을 이었다. 점을 찍는 주기가 피해 기록과 다르다는 게 여기서 드러난다.

서버는 `LogPlayerPosition` 중 경과 시간이 0보다 큰 것만 골라 [플레이어별로 시간순으로 묶는다](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/PathProvider.php#L166-L202). 브라우저의 [displayTime](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L583-L628)은 재생 시각까지 들어온 마지막 위치를 쓴다. 130초에 쓸 수 있는 마지막 점은 아직 창고 안에 있던 128초의 위치다. 132초가 돼야 점이 길 건너편으로 옮겨 간다.

선을 이으면서 맞은 쪽 점을 노란색으로 칠해 뒀다. 누가 누구를 쐈는지는 이걸로 구분할 수 있지만, 총을 쏠 때와 맞을 때의 위치는 `attackId`로 묶어 둔 좌표를 따로 봐야 한다.

점이 빨간색으로 바뀌는 건 그 플레이어의 마지막 위치 기록에 도달했을 때다. 당시 이 시각을 `kill`이라고 적어 놨는데, 위치 기록이 거기까지라는 이유만으로 그때 죽었다고 볼 수는 없다. 이 값 중 가장 늦은 시각을 재생 막대의 끝으로 썼다.

## 지도 크기를 바꿀 때

플레이어와 보급 상자는 좌표 하나로 위치를 옮기면 되는데 [자기장](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L514-L555)은 반지름도 같이 바꿔야 했다. 중심과 반지름 모두 재생 시각까지 나온 마지막 기록을 쓰고, 플레이어 위치를 바꿀 때 쓰던 [coordToPix](https://github.com/gksmfahd78/pubg-map-replay/blob/master/public/js/replay.js#L129-L164)에 각각 넣었다.

```javascript
function coordToPix(vCoord)
{
    return (vCoord / vMapDistance) * vSize;
}
```

`Savage_Main` 전장에서는 한 변의 길이로 408,000을 썼다. 계산을 단순하게 하려고 자기장 중심과 상자, 팀원을 한 수평선 위에 두고 가로 좌표를 각각 204,000, 255,000, 265,200으로 잡았다. 반지름이 51,000일 때 상자는 오른쪽 경계에 딱 걸치고 팀원은 10,200만큼 더 바깥에 있다.

| 지도 너비 | 중심 | 반지름 | 오른쪽 경계와 상자 | 팀원 |
| --- | ---: | ---: | ---: | ---: |
| 800픽셀 | 400 | 100 | 500 | 520 |
| 600픽셀 | 300 | 75 | 375 | 390 |

너비 600픽셀로 줄인 지도에서도 반지름을 100픽셀로 놔두면 원의 오른쪽 끝이 400까지 간다. 390에 서 있던 팀원이 지도를 줄였다는 이유만으로 자기장 안에 들어온다. 반지름까지 75픽셀로 줄여야 원래대로 상자는 경계에, 팀원은 원 밖에 남는다.

## 같은 경기를 상대편 닉네임으로 열면

[ReplayProvider](https://github.com/gksmfahd78/pubg-map-replay/blob/master/app/Classes/ReplayProvider.php#L24-L47)에서 경기 기록은 경기 ID별로 JSON 파일 하나에 저장해 뒀다. 한 경기 안에서 여러 사람의 닉네임을 검색할 수 있으니 어느 팀을 초록색으로 강조할지는 파일을 읽을 때 정했다. 검색한 닉네임이 속한 팀 번호를 찾으면 된다.

앞의 창고 장면에서 총을 쏜 사람의 닉네임으로 경기를 다시 열면 이번에는 상대 팀이 초록색이다. 128초로 돌려서 재생하면 130초에 창고 안쪽의 노란 점과 초록색 사수가 선 하나로 이어진다.
