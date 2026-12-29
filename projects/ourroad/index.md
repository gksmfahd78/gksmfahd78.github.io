---
layout: project
project: ourroad
nav: projects
title: 모두의 길 (Our Road)
category: 이동약자 맞춤형 길안내
cover: /assets/diary/ourroad-poster.jpg
alt: 휴대폰에서 도보 경로를 고르는 모습과 모두의 길 앱을 나란히 보여 주는 시연 장면
demo: walk
description: 위성데이터와 공공데이터, AI를 활용해 이동 조건에 맞는 보행 경로와 대중교통 정보를 안내하고 지자체에 보행환경 분석 자료를 제공합니다.
---

**모두의 길**은 계단이나 급경사처럼 지나가기 어려운 곳을 피해 길을 찾고, 정류장에 도착한 버스의 번호를 카메라로 읽어 주는 앱입니다. 우리 팀은 수원과 진주를 대상으로 시민용 앱과 웹, 지자체용 대시보드를 만들었습니다.

<figure class="road-demo" id="demo">
  <video controls playsinline preload="none" width="1280" height="720" poster="{{ page.cover }}" aria-label="모두의 길 앱 시연" aria-describedby="demo-caption">
    <source src="/assets/diary/ourroad-demo.mp4" type="video/mp4">
    <track kind="captions" srclang="ko" label="한국어" src="/assets/diary/ourroad-demo.ko.vtt">
    <a href="/assets/diary/ourroad-demo.mp4">시연 영상 열기</a>
  </video>
  <figcaption>
    <div class="road-chapters" role="group" aria-label="시연 영상 구간별 재생">
      <a href="/assets/diary/ourroad-demo.mp4#t=0" data-video-time="0"><span>0:00</span> 음성 검색</a>
      <a href="/assets/diary/ourroad-demo.mp4#t=4.9" data-video-time="4.9"><span>0:05</span> 도보 길안내</a>
      <a href="/assets/diary/ourroad-demo.mp4#t=13.6" data-video-time="13.6"><span>0:14</span> 버스 번호 인식</a>
    </div>
    <span id="demo-caption">21초 시연 영상 · 왼쪽은 실제 사용 모습, 오른쪽은 같은 순간의 앱 화면입니다.</span>
  </figcaption>
</figure>

영상 첫 장면에서 “경상국립대”라고 말하면 검색 결과가 뜹니다. 다음 장면에서는 효성초등학교까지 가는 길을 골라 안내를 시작합니다. 마지막으로 정류장에 들어오는 버스를 휴대폰으로 비추면 화면에 ‘7001번 버스로 읽었어요’가 표시됩니다.

## 어떤 길로 갈지 직접 고르기

처음 앱을 열면 ‘꼭 피할 곳’과 ‘있으면 좋은 길’을 정할 수 있습니다. 휠체어를 이용한다면 계단이나 턱이 있는 길을 먼저 거르고, 남은 길 중에서 그늘이나 녹지가 많은 쪽을 고를 수 있습니다. 저장한 조건은 다음 길찾기에도 적용됩니다.

<div class="road-screens">
  <figure>
    {% include project-image.html src="/assets/diary/ourroad-start.png" alt="모두의 길 시작 화면에서 직접 설정하거나 기본 설정으로 시작하는 두 버튼" %}
  <figcaption>시작 화면</figcaption>
  </figure>
  <figure>
    {% include project-image.html src="/assets/diary/ourroad-settings.png" alt="휠체어 이용 여부와 계단, 급경사, 턱, 좁은 보도를 피하도록 선택하는 경로 설정" %}
  <figcaption>이동 조건 설정</figcaption>
  </figure>
  <figure>
    {% include project-image.html src="/assets/diary/ourroad-routes.png" alt="수원 태장파출소에서 수원남부버스공영차고지까지 추천 경로와 대안 세 개를 비교하는 지도" %}
  <figcaption>수원 도보 경로</figcaption>
  </figure>
  <figure>
    {% include project-image.html src="/assets/diary/ourroad-buses.png" alt="진주 남강 주변 도로 위에 251번, 352번 등 운행 중인 버스의 번호와 위치가 표시된 지도" %}
  <figcaption>진주 버스 위치</figcaption>
  </figure>
</div>

수원 태장파출소에서 수원남부버스공영차고지까지 검색한 화면에는 추천 경로 하나와 대안 세 개가 나옵니다. 그중 ‘대안 3’을 선택했을 때 예상 시간은 약 61분, 거리는 3.6km입니다. 길을 따라 그늘과 녹지가 많은 구간, 횡단보도도 지도에 표시했습니다.

진주 대중교통 지도에서는 버스가 지금 어디쯤 왔는지 노선 번호로 찾을 수 있습니다. 저상버스 도착 정보와 버스 접근·하차 알림, 주변 편의시설 안내도 제공합니다.

## 8.2m 더 걸을 만한 길일까?

경로 탐색 모델을 시험할 때는 길이 두 개뿐인 작은 지도를 만들었습니다. 정류장까지 곧장 가면 160m, 나무가 많은 길로 돌아가면 168.2m입니다. 아래에서 ‘거리만’과 ‘녹지 선호’를 번갈아 누르면 선택한 길이 바뀝니다.

<div data-lab="walk"></div>

계단을 피해야 하는 사람에게는 돌아가는 길에 계단이 있는지가 더 중요합니다. 이 예제에서 우회로에 계단을 추가하면 녹지를 선호해도 직선길을 안내합니다.

## 보행환경을 분석하는 두 모델

제가 맡은 **토지피복 모델**은 항공사진에서 가로수와 숲, 포장면 등을 구분합니다. 보행로 주변을 따라 분류 결과를 읽어 길마다 녹지가 얼마나 있는지 계산했습니다.

**경로 탐색 모델**에서는 사용자가 지나갈 수 있는 구간을 먼저 고르고, 그중에서 녹지나 그늘 같은 선호 조건을 반영했습니다. 진주 버스의 위치 보정과 안드로이드 음성 검색도 개선했습니다.

## 지자체에서 보는 지도

지자체 대시보드에서는 주민 신고와 보행 취약 구간을 함께 살펴볼 수 있습니다. 위성데이터에서 계산한 지표면 온도와 식생 지수, 공공데이터를 활용해 보행환경을 분석하고 어느 곳부터 개선할지 판단하는 데 도움을 주고자 했습니다.
