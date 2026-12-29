---
title: GPS가 두 도로 한가운데 찍힌 버스는 어디로 갈까
kind: 개발 노트
description: 4m 간격의 순환 노선에서 방향을 판단할 때 쓴 정류장 정보와, 다음 신호를 기다리며 지도의 버스를 움직이는 방법.
cover: /assets/diary/road-bus.svg
alt: 반대 방향으로 달리는 두 길 사이의 GPS 좌표와 정류장을 지난 버스
repo: ajoupj/OurRoad
project: ourroad
series: 모두의 길 개발 노트
part: 3
subject: 버스 위치 보정
tags:
- 모두의 길
- 진주
- 시내버스
- GPS
- 위치 보정
- TypeScript
---

진주 시내버스가 한 바퀴 돌아서 아까 지나온 길 옆으로 온다. 지도에서 두 길이 거의 겹친다면 버스가 지금 가는 중인지 돌아오는 중인지 어떻게 알 수 있을까? ‘모두의 길’에서 [버스 위치를 보정할 때](https://github.com/ajoupj/OurRoad/commit/95ba92bb08c6e964f80022c24a595985c13b1165) 내가 GPS 좌표와 함께 본 건 마지막으로 지난 정류장이었다.

## 어느 쪽으로 가도 2m

[테스트용 순환 노선](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/test/vehicle-motion.test.tsx#L449-L494)에 평행한 도로 두 개를 4m 간격으로 놓았다. 아래쪽 길에선 동쪽으로, 위쪽 길에선 서쪽으로 달린다. GPS 좌표는 정확히 가운데다. 두 길까지 거리는 각각 2m지만 노선을 따라 아래쪽에서 위쪽까지 가려면 수백 미터를 더 달려야 한다.

아래에서 ‘정보 없음’과 ‘1001번 통과’를 번갈아 눌러 보자. GPS 좌표는 그대로다. 1001번 정류장을 지나 다음 정류장인 1002번까지 가는 구간만 보면 아래쪽 길이 남는다.

<div data-lab="bus"></div>

## 정류장 번호를 언제 믿을까

먼저 노선 위에서 GPS 좌표에 가장 가까운 점을 찾고, 다른 구간에도 비슷하게 가까운 곳이 있는지 본다. [두 거리를 비교할 때](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/bus/vehicle-motion.ts#L120-L156) 기준을 두 가지 뒀다. GPS 좌표에서 각 후보까지의 거리 차이는 [5m 이내](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/bus/vehicle-motion.ts#L72-L74)인데 노선을 따라 잰 두 후보 사이의 거리는 60m를 넘으면 판단을 미룬다.

이때 [마지막으로 지난 정류장](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/bus/vehicle-motion.ts#L158-L177)이 노선에 딱 한 번 나오는지 본다. 같은 번호가 두 번 나오면 어느 쪽을 지났다는 얘긴지 알 수 없다. 그 정류장과 다음 정류장의 위치도 노선 위에서 각각 하나로 정해지고 순서가 맞아야 한다.

이 예제에서 정류장 번호가 없거나 엉뚱한 번호가 들어오면 노선 위의 위치를 구하는 함수는 `undefined`를 돌려준다. 방향을 모르는 상태에서 아이콘이 한쪽으로 움직이지 않도록 [5초가 지나도 마지막 GPS 좌표에 그대로 있는지](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/test/vehicle-motion.test.tsx#L558-L570)도 따로 테스트했다.

## 5초 뒤, 버스 좌표가 두 개다

아래쪽 길에서 20초 동안 40m 지점에서 90m 지점까지 달렸다면 속도는 초속 2.5m다. 다음 신호를 기다리는 5초 동안 버스가 같은 속도로 간다고 보고 지도에서 아이콘을 12.5m 더 움직였다.

순환 노선 테스트에서 확인한 좌표를 미터 단위로 적으면 이렇다.

```text
20초 전 GPS       (40, 2)
마지막 GPS        (90, 2)
5초 뒤 지도 표시   (102.5, 0)
```

다음 신호가 110m 지점에서 온다고 해 보자. 화면에서 앞으로 옮길 거리는 7.5m다. 그런데 속도를 계산할 때는 90m부터 잰 20m를 써야 한다. 아이콘이 미리 움직인 12.5m를 여기서 빼 버리면 버스가 갑자기 느려진 셈이 된다.

마지막으로 받은 좌표를 지키려면 [새 기록을 받을 때](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/bus/vehicle-motion.ts#L534-L580)도 측정 시각을 봐야 한다. 뒤늦게 들어온 옛 좌표는 건너뛴다.

순환 노선 테스트는 아이콘이 102.5m까지 갔는지 확인하는 줄에서 끝나지 않는다. 그다음 줄에서 한 번 더 확인하는 게 있다. 버스가 보내온 마지막 좌표는 여전히 `(90, 2)`여야 한다.
