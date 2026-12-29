---
title: 가로수길인데 녹지 0%가 나온다면
kind: 개발 노트
description: 항공사진에서 읽은 토지피복을 보행로에 맞추고, 사진 밖으로 벗어난 구간은 어떻게 처리했는지 수원 보행망 데이터로 살펴봤다.
cover: /assets/diary/road-land.svg
alt: 보행로 중앙과 양옆을 따라 세 점씩 찍은 토지피복 분류 예시
repo: ajoupj/OurRoad
project: ourroad
series: 모두의 길 개발 노트
part: 1
subject: 토지피복 모델
tags:
- 모두의 길
- 항공사진
- 토지피복
- C++
- U-Net
- ESA WorldCover
---

가로수길 한가운데를 따라 항공사진을 읽으면 녹지가 0%로 나올 수 있다. 나무는 보도 양옆에 있고, 지도에 그려진 선 아래에는 보도블록만 있기 때문이다. 그래서 ‘모두의 길’에서 토지피복 모델을 경로 탐색에 연결할 때는 길 한가운데와 양옆 8m 지점을 함께 봤다.

## 12m짜리 길에서 아홉 곳을 읽는 법

[보행로에서 좌표를 고를 때](https://github.com/ajoupj/OurRoad/blob/main/infra/scripts/data/build-offline-route-environment.py#L88-L121)는 지도에 있는 선분을 한 구간이 4m를 넘지 않게 등분했다. 각 구간의 한가운데에서 진행 방향과 직각으로 왼쪽과 오른쪽에 점을 하나씩 더 찍었다.

가령 길이가 12m인 직선 보행로라면 출발점에서 2m, 6m, 10m 떨어진 곳이 구간의 중심이다. 양쪽에 나무가 늘어선 길을 가정하고 모델이 각 지점을 다음과 같이 분류했다고 해 보자.

| 출발점에서 잰 거리 | 2m | 6m | 10m |
| --- | --- | --- | --- |
| 왼쪽 8m | 가로수 | 가로수 | 가로수 |
| 길 중앙 | 포장면 | 포장면 | 포장면 |
| 오른쪽 8m | 활엽수림 | 활엽수림 | 활엽수림 |

항공사진에서 [녹지로 분류한 항목](https://github.com/ajoupj/OurRoad/blob/main/infra/scripts/data/build-offline-route-environment.py#L62-L85)은 가로수, 활엽수림, 침엽수림이다. 가운데 세 점만 세면 녹지 비율은 0%다. 양옆까지 세면 아홉 점 중 여섯 점, 반올림해서 67%가 된다.

그렇다면 길의 67%에 그늘이 진다는 뜻일까? 오른쪽 8m에 찍은 점이 찻길 건너 나무 위에 있을 수도 있다. 나무가 길 건너에 있다는 사실만으로 내가 걷는 쪽에 그늘이 질지는 알 수 없다. 앱에서 ‘그늘 선호’를 따로 둔 이유다. [그늘을 추정할 때](https://github.com/ajoupj/OurRoad/blob/main/infra/scripts/data/build-offline-route-environment.py#L157-L170)는 나무와 건물의 높이도 썼다.

## 항공사진 오른쪽에 88픽셀이 남으면

앞에서 ‘가로수’라고 적은 한 칸은 어떻게 채웠을까? 나는 항공사진의 각 픽셀이 무엇으로 덮여 있는지 분류하는 모델을 만들었다. [안드로이드 테스트용 모델](https://github.com/ajoupj/OurRoad/blob/main/engines/models/android-qa.json#L35-L48)에는 U-Net과 ConvNeXt Femto를 조합했다. 가중치는 INT8로 저장하고 연산은 FP32로 했다.

[C++ 추론 코드](https://github.com/ajoupj/OurRoad/blob/main/engines/ourroad-native/src/SegmentationModel.cpp#L402-L417)에서는 큰 항공사진을 512×512픽셀씩 잘라 384×384로 줄여 넣었다. 모델이 각 픽셀에 매긴 점수 중 가장 높은 항목의 번호를 고르면, 사진과 같은 자리에 분류 번호가 적힌 격자가 생긴다. 이게 토지피복 마스크다.

사진이 가로 600픽셀이라면 첫 장을 자르고 오른쪽에 88픽셀만 남는다. 이 조각을 정사각형으로 늘리면 나무도 옆으로 퍼진다. [가장자리를 처리하는 부분](https://github.com/ajoupj/OurRoad/blob/main/engines/ourroad-native/src/SegmentationModel.cpp#L341-L361)을 가로 방향만 놓고 풀어 쓰면 이렇다.

```text
입력 조각    원본 88열 + 마지막 열을 424번 복제 = 512열
모델 입력    512열을 384열로 축소
분류 결과    384열의 분류 번호를 512열로 복원
원본에 병합  왼쪽 88열만 복사
```

복원할 때는 가장 가까운 픽셀의 번호를 그대로 가져왔다. 가로수와 포장면의 번호를 평균 내 봐야 그 경계에 어떤 물체가 있는지 알 수 없기 때문이다. 이렇게 원래 위치에 맞춰 놓은 마스크에 지도 좌표를 대입하면 앞에서 찍은 아홉 점을 읽을 수 있다.

## 길을 고를 때와 화면에 숫자를 쓸 때

수원에서는 길 옆으로 8m를 옮기다가 항공사진 밖에 점이 찍힐 수 있다. 앞의 예에서 아홉 번째 점만 사진 밖이라면 그곳에 나무가 있는지 없는지 모른다. 이때는 해당 선분의 모델 값을 비워 뒀다. [경로를 탐색할 때](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/offline/environment.ts#L13-L19)는 그 선분에 한해 위성 기반 토지피복 자료인 ESA WorldCover를 대신 쓸 수 있다.

그런데 화면에 ‘녹지 55%’라고 쓸 때는 얘기가 달라진다. WorldCover에서는 관목이나 풀밭도 녹지로 센다. 같은 길을 따라 걷는데 어느 지점부터 갑자기 풀밭이 녹지에 들어간다면, 55%가 무엇을 뜻하는지 설명하기 어렵다.

그래서 [화면에 표시할 녹지 비율](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/offline/environment.ts#L21-L66)은 한 가지 자료로 끝까지 계산했다. 항공사진으로 경로 전체를 읽을 수 있으면 그 값을 쓴다. 빈 구간이 있으면 처음부터 끝까지 WorldCover로 다시 계산한다. 둘 중 어느 쪽도 전체를 덮지 못하면 녹지 비율을 표시하지 않았다.

구간의 길이도 반영했다. 같은 자료에서 앞의 30m가 10%, 뒤의 90m가 70%라면 `(10 × 30 + 70 × 90) ÷ 120`으로 계산해 55%가 된다. 녹지가 많은 쪽이 세 배 더 길어서 그만큼 비중을 크게 뒀다.

[진주 보행망](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/assets/offline/README.md#L39-L41)에는 처음부터 항공사진 분류 결과와 그늘 추정치가 없었다. 진주에서는 WorldCover로 녹지 비율을 구하고 그늘 비율은 비워 뒀다. ‘그늘이 0%인 길’이라고 쓰면 그 길을 조사해서 그늘이 한 군데도 없었다는 뜻이 되기 때문이다.

<h2 id="samples">수원 보행망에서 꺼낸 0과 빈칸</h2>

공개한 [수원 보행망](https://github.com/ajoupj/OurRoad/blob/95ba92bb08c6e964f80022c24a595985c13b1165/apps/mobile/assets/offline/suwon-citywide.walkpack)에서 서로 이어지는 세 구간을 골라 [구간별 환경 자료](https://github.com/ajoupj/OurRoad/blob/95ba92bb08c6e964f80022c24a595985c13b1165/apps/mobile/assets/offline/suwon-route-environment.walkpack)를 읽어 봤다. 아래 번호는 파일에서 0부터 센 방향별 구간 번호다. 시연 영상과는 다른 길이고, 그래프의 녹지와 그늘 값은 지도에 저장된 추정치다.

<figure class="road-sample"><figcaption>수원 보행망 · 129.3m <span>녹지 자료 ESA WorldCover</span></figcaption>
<div class="sample-edge"><b>54.5m<small>#19714</small></b>
<div>녹지<span aria-hidden="true"><i style="width:21%"></i></span><strong>21%</strong></div>
<div>그늘<span aria-hidden="true"><i style="width:72%"></i></span><strong>72%</strong></div>
</div>
<div class="sample-edge"><b>31.8m<small>#20114</small></b>
<div>녹지<span aria-hidden="true"><i style="width:38%"></i></span><strong>38%</strong></div>
<div>그늘<span aria-hidden="true"><i style="width:94%"></i></span><strong>94%</strong></div>
</div>
<div class="sample-edge"><b>43.0m<small>#20286</small></b>
<div>녹지<span aria-hidden="true"><i style="width:88%"></i></span><strong>88%</strong></div>
<div>그늘<span aria-hidden="true"><i style="width:96%"></i></span><strong>96%</strong></div>
</div>
<div class="sample-total">거리 가중 평균 <b>녹지 47%</b><b>그늘 85%</b></div></figure>

세 구간 모두 항공사진으로 계산한 녹지 값이 비어 있었다. 그래서 이 구간의 녹지 비율은 ESA WorldCover 2021에서 가져왔다. 21%, 38%, 88%를 단순 평균하면 49%지만, 가장 긴 첫 구간에 녹지가 적어 거리로 가중하면 47%로 내려간다. 같은 길의 그늘 추정치는 85%다. 건물이 드리운 그늘도 계산에 들어간다.

이번엔 항공사진 모델 값이 들어 있는 다른 세 구간을 골랐다.

<figure class="road-sample"><figcaption>수원 보행망 · 121.9m <span>녹지 자료 항공사진 모델</span></figcaption>
<div class="sample-edge"><b>42.3m<small>#67649</small></b>
<div>녹지<span aria-hidden="true"><i style="width:0%"></i></span><strong>0%</strong></div>
<div>그늘<span aria-hidden="true"><i style="width:6%"></i></span><strong>6%</strong></div>
</div>
<div class="sample-edge"><b>41.0m<small>#67658</small></b>
<div>녹지<span aria-hidden="true"><i style="width:0%"></i></span><strong>0%</strong></div>
<div>그늘<span aria-hidden="true"><i style="width:0%"></i></span><strong>0%</strong></div>
</div>
<div class="sample-edge"><b>38.6m<small>#67664</small></b>
<div>녹지<span aria-hidden="true"><i style="width:0%"></i></span><strong>0%</strong></div>
<div>그늘<span aria-hidden="true"><i style="width:11%"></i></span><strong>11%</strong></div>
</div>
<div class="sample-total">거리 가중 평균 <b>녹지 0%</b><b>그늘 6%</b></div></figure>

여기서는 [파일을 읽어 보니](https://github.com/ajoupj/OurRoad/blob/95ba92bb08c6e964f80022c24a595985c13b1165/apps/mobile/src/features/offline/pack.ts#L142-L168) 녹지 값이 세 구간 모두 0이었다. [저장할 때](https://github.com/ajoupj/OurRoad/blob/95ba92bb08c6e964f80022c24a595985c13b1165/infra/scripts/data/build-offline-route-environment.py#L175-L177) 자료가 없는 칸에는 255를 넣는다. 이 둘을 같은 값으로 취급하면 모델이 녹지를 찾지 못한 곳과 애초에 결과가 없는 곳을 구별할 수 없게 된다.

두 그림은 서로 다른 구간을 골라 계산 과정을 보인 예다. 이 값으로 수원 전체의 녹지율이나 모델 정확도를 추정할 수는 없다.

[보행망·환경 자료 출처](https://github.com/ajoupj/OurRoad/blob/95ba92bb08c6e964f80022c24a595985c13b1165/apps/mobile/assets/offline/README.md#L75-L83) · © OpenStreetMap 기여자 · ESA WorldCover 2021 · VWorld · CHMv2
