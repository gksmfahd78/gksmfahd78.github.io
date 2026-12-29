---
title: 다익스트라가 160m 대신 168.2m를 고른 이유
kind: 개발 노트
description: 녹지를 선호하면 추천 경로가 바뀌지만, 계단을 피해야 하는 사람에게는 다른 길이 없어도 계단을 안내하지 않는다. 두 갈래 길로 직접 시험해 봤다.
cover: /assets/diary/road-walk.svg
alt: 160m 직선길과 가로수가 많은 168.2m 우회로가 같은 목적지로 이어지는 지도
repo: ajoupj/OurRoad
project: ourroad
series: 모두의 길 개발 노트
part: 2
subject: 경로 탐색 모델
tags:
- 모두의 길
- 다익스트라
- 경로 탐색
- 휠체어
- TypeScript
- 보행망
---

‘모두의 길’에서 녹지를 선호하는 사람에게는 160m짜리 직선길을 두고 168.2m짜리 가로수길을 추천할 수 있다. 그런데 그 사람이 계단을 피해야 하고 가로수길에 계단이 하나라도 있다면? 그때는 나무가 얼마나 많은지 계산할 필요도 없다. 계단이 있는 구간을 탐색 대상에서 먼저 뺐다.

## 8.2m 더 걷는 길에 계단을 놓아 봤다

경로 탐색 모델을 만들면서 [테스트용 지도](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/test/offline-walking-profiles.test.tsx#L596-L609)에 두 갈래 길을 그렸다. 직선길의 녹지 비율은 10%, 돌아가는 길은 75%로 넣었다. 두 수치 모두 테스트를 위해 정한 값이다.

아래 예제에서 ‘거리만’을 눌렀다가 ‘녹지 선호’로 바꿔 보면 추천 경로가 바뀐다. 여기서 우회로에 계단을 추가해 보자. 녹지 선호를 그대로 켜 둬도 다시 직선길이 나온다.

<div data-lab="walk"></div>

이 예제에는 계단을 피해야 한다는 조건이 걸려 있다. 만약 계단이 있는 길에 벌점만 크게 줬다면 다른 길이 전혀 없을 때는 그 길이 1등이 된다. 휠체어를 타고 가다가 계단 앞에서 돌아와야 하는 건 똑같다. 그래서 [계단이 있는 길 하나만 남겨 둔 테스트](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/test/offline-walking-profiles.test.tsx#L302-L309)에서 기대한 결과도 빈 목록이다.

## 다익스트라가 더 긴 길을 고르는 계산

두 길을 만든 [테스트 데이터](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/test/offline-walking-profiles.test.tsx#L101-L108) 일부다. 직선길의 중간점을 옆으로 26m 옮겨 우회로를 만들었다. 그늘과 횡단보도 값도 들어 있지만 이번에는 녹지 선호만 켠다.

```ts
{ y: 0, green: 10, shade: 10, crossing: true },
{ y: 26, green: 75, shade: 80, crossing: false },
```

직선길을 반으로 나누면 한 구간이 80m다. 우회로는 한 구간이 `√(80² + 26²)`m가 된다. [테스트용 보행망](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/test/offline-walking-profiles.test.tsx#L73-L82)에는 각 구간의 길이를 0.1m 단위로 반올림해서 저장하므로 84.1m를 두 번 더해 168.2m가 나온다. 위의 `green`은 [보행망을 읽을 때](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/offline/pack.ts#L160-L167) ESA WorldCover의 녹지 비율이 들어갈 자리에 넣었다.

[다익스트라 알고리즘](https://github.com/ajoupj/OurRoad/blob/main/packages/nav-core/src/shortest-path.ts#L70-L113)은 출발점부터 각 지점까지 쌓인 비용이 작은 순서로 길을 살핀다. 이 테스트에서 선호 조건을 모두 끄면 비용은 거리와 같다. 경로를 하나만 요청하고 [녹지 선호](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/offline/route-profiles.ts#L208-L244)를 켜면 녹지가 적은 구간에 비용을 더한다. 직선길은 녹지가 10%이므로 나머지 90%에 가중치 0.65를 곱해 반영했다.

```text
직선길   160.0 × (1 + 0.65 × 0.90) = 253.60
우회로   168.2 × (1 + 0.65 × 0.25) ≈ 195.53
```

우회로의 비용이 더 낮다. 그런데 195.53을 그대로 거리로 표시하면 실제보다 27m 넘게 걷는 것처럼 보인다. 그래서 사용자에게 보여 줄 거리는 원래 구간 길이를 합한 168.2m로 남겨 뒀다.

일반 보행자의 부담을 추정하는 [LightGBM 모델](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/assets/offline/README.md#L25-L31)도 같은 방식으로 썼다. 사용자가 직접 매긴 평점이 없어서 학습 목표값은 규칙으로 계산했다. 이 점수로 탐색 비용이 최대 20% 늘어도 지도에 표시할 100m는 그대로 100m다. 보행망에 맞는 점수 파일이 없을 때는 거리로 기본 비용을 구했다.

## 10분 걸리는 길과 12분 걸리는 길

걷기 좋은 길이 얼마나 멀어져도 괜찮을까? [우회 한도](https://github.com/ajoupj/OurRoad/blob/main/packages/contracts/src/policy-defaults.ts#L3-L4)는 평소 30%, 사용자가 피곤하다고 설정했을 때 15%로 정했다. [선호 조건에 맞는 길을 따로 찾을 때](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/offline/solver.ts#L812-L825)는 기준 경로보다 거리가 얼마나 늘었는지 보고, 이미 찾은 여러 후보의 [추천 순서를 바꿀 때](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/offline/environment.ts#L84-L125)는 가장 빠른 길의 소요 시간을 기준으로 삼았다.

예를 들어 후보가 두 개이고 빠른 길은 10분, 나무가 많은 길은 12분이 걸린다고 하자. 평소에는 13분까지 허용하니 녹지가 많은 길을 맨 앞에 올릴 수 있다. 피곤하다고 설정하면 한도가 11분 30초로 줄어든다. 이때는 10분짜리를 먼저 보여 주고 12분짜리도 직접 고를 수 있게 뒀다.

여기서 한 가지 더 확인한다. 한쪽은 항공사진에서 나무만 셌고 다른 쪽은 위성 자료에서 풀밭까지 셌다면, 비율이 높다고 나무가 더 많다고 볼 수 있을까? 녹지로 순위를 바꿀 때는 두 비율을 같은 자료로 구한 경우만 비교했다.

<h2 id="width">보도 폭을 모르면 한 번 더 길을 찾는다</h2>

휠체어 폭이 95cm라면 보도 폭이 123cm인 곳을 지날 수 있을까? 앱에서 좁은 보도를 피할 때 쓰는 [기본 최소 폭](https://github.com/ajoupj/OurRoad/blob/main/packages/contracts/src/policy-defaults.ts#L12-L15)은 120cm다. 여기에 [휠체어 폭을 입력하면](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/offline/solver.ts#L321-L348) 그 폭에 여유 30cm를 더한 값과 기본값 중 큰 쪽을 쓴다. 이 경우 기준은 125cm라서 123cm인 길은 빠진다.

더 어려운 건 보도 폭을 재 본 적이 없는 길이었다. 사용자가 휠체어 폭을 입력했다면 측정값이 없는 길도 일단 뺐다. 그러고 나서 목적지까지 연결되는 경로가 없을 때만 [폭을 모르는 구간을 허용하고 다시 탐색했다](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/offline/solver.ts#L775-L796). 이미 폭이 123cm라고 확인한 구간은 두 번째에도 여전히 제외한다.

첫 탐색에서 길을 찾지 못하면 앱에 보내는 응답에 그 이유를 담았다.

```text
폭을 모르는 구간을 허용해야 길이 나온다   ONLY_UNVERIFIED
연결된 길은 있지만 전부 조건에 걸린다     ALL_CANDIDATES_VIOLATE
조건을 모두 풀어도 길이 연결되지 않는다   NO_NETWORK
```

두 번째 탐색에서 길을 찾고도 앱에는 그 길을 띄우지 않았다. 그때 알게 된 건 폭을 재지 않은 보도를 지나야만 목적지에 닿는다는 사실뿐이다. 125cm가 필요한 사람에게 그 길로 가도 된다고 말할 근거는 여전히 없었다.
