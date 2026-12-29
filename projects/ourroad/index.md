---
layout: project
project: ourroad
nav: projects
title: 모두의 길 (Our Road)
category: 이동약자 맞춤형 길안내
sections:
  - {id: demo, label: 시연 영상}
  - {id: screens, label: 앱 화면}
  - {id: architecture, label: 시스템 구성}
cover: /assets/diary/ourroad-poster.jpg
alt: 휴대폰에서 도보 경로를 고르는 모습과 모두의 길 앱을 나란히 보여 주는 시연 장면
summary: 휠체어가 지나갈 수 있는 보도를 찾고, 정류장에서 휴대폰 카메라로 버스 번호를 확인할 수 있는 이동약자 맞춤형 길안내 서비스입니다.
description: 위성데이터와 공공데이터, AI를 활용해 이동 조건에 맞는 보행 경로와 대중교통 정보를 안내하고 지자체에 보행환경 분석 자료를 제공합니다.
---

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

영상에서는 “경상국립대”를 음성으로 검색합니다. 도보 안내는 수원 효성초등학교를 목적지로 따로 시연했습니다. 마지막 장면에서 정류장에 들어오는 버스를 비추면 ‘7001번 버스로 읽었어요’가 화면에 뜹니다.

<h2 id="screens">어떤 길로 갈지 직접 고르기</h2>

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

<h2 id="architecture">하나의 동네를 두 가지 지도로</h2>

우리 팀은 수원과 진주를 대상으로 시민용 앱과 웹, 지자체용 대시보드를 만들었습니다. 시민이 길을 찾을 때는 내가 지나갈 수 있는지가 중요합니다. 지자체에서는 통행하기 어려운 구간이 어디에 몰려 있는지를 봅니다.

<figure class="road-flow" aria-label="모두의 길 시스템 구성">
<div><strong>시민용 길찾기</strong><ol>
<li><b>보행로와 주변 환경</b>보도 폭·경사도·계단<br>항공사진 또는 위성 토지피복 자료</li>
<li><b>보행 구간별 계산</b>통행 조건과 녹지·그늘 추정치</li>
<li><b>맞춤 경로 탐색</b>피할 구간 제외 → 선호 조건 반영</li>
<li><b>앱·웹</b>경로 비교와 길안내</li>
</ol></div>
<div><strong>지자체용 보행환경 분석</strong><ol>
<li><b>위성·공공데이터</b>위성 관측 자료와<br>지역별 보행환경 자료</li>
<li><b>위성 지표 계산</b>지표면 온도·식생 지수 등</li>
<li><b>지역별 현황 분석</b>보행 취약 구간과 주민 신고</li>
<li><b>대시보드</b>정비할 구간과 우선순위 검토</li>
</ol></div>
<figcaption>보행로 데이터를 활용하는 두 흐름입니다. 지역에 따라 사용할 수 있는 자료가 다릅니다.</figcaption>
</figure>

제가 만든 **토지피복 모델**은 항공사진에서 가로수와 포장면 등을 구분합니다. 길 한가운데와 양옆의 분류 결과를 읽어 구간별 녹지 비율을 구했습니다. 항공사진 분류 결과가 비어 있는 곳에서는 위성 토지피복 자료인 ESA WorldCover를 활용했습니다. [수원 보행로 두 곳의 그래프](/posts/ourroad-land/#samples)에서 어떤 경우에 어떤 자료를 썼는지 볼 수 있습니다.

**경로 탐색 모델**에서는 계단처럼 꼭 피해야 하는 구간을 먼저 제외했습니다. 그다음, 남은 길 중 얼마나 더 걸으면 녹지가 많은 길로 갈 수 있는지 비교했습니다. [두 갈래 길로 해 보는 경로 선택 실험](/posts/ourroad-walk/)에서 조건을 바꿔 볼 수 있습니다.

팀에서 만든 [지자체 대시보드](https://github.com/ajoupj/OurRoad/blob/main/apps/dashboard/src/app/r/%5BregionCode%5D/priorities/page.tsx)는 주민 신고와 보행 취약 구간을 한 지도에 보여 줍니다. 지표면 온도와 식생 지수를 계산하는 데는 [위성 자료](https://github.com/ajoupj/OurRoad/tree/main/workers-py/satellite)를 활용했습니다. 앱과 서버, 데이터 수집 작업의 코드는 [팀 저장소](https://github.com/ajoupj/OurRoad#구성)에서 볼 수 있습니다.
