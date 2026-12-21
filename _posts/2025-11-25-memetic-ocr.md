---
title: 스크린샷 한 장으로 메메틱 기록하기
kind: 프로젝트
description: Once Human에서 팀원이 배운 특성을 검색할 수 있도록 게임 화면에서 글자를 읽고 기록장을 채웠습니다.
cover: /assets/diary/memetics.webp
alt: 숲속 책상 위의 그림 노트를 돋보기로 살피는 고양이
repo: gksmfahd78/oncehuman-memeticnote
tags:
- Once Human
- OCR
- Tesseract.js
- React
written: '2026-12-21'
---

Once Human에서 연료를 만들려고 하이브 채팅에 묻습니다. “연료 정제 시설 강화, 누구한테 있었지?” 한 사람이 캐릭터를 여러 개 키우면 닉네임을 알아도 한 번 더 물어야 합니다. 어느 캐릭터로 들어와야 하는지도 알아야 하니까요.

그래서 하이브에서 특성 이름을 검색하면 **그 특성을 배운 캐릭터까지** 나오도록 기록장을 만들었습니다. 문제는 검색창에 첫 글자를 넣기 전에 있었습니다. 팀원들이 각자 5레벨부터 50레벨까지 배운 특성을 하나씩 옮겨 적어야 했습니다.

저는 특성 목록이 보이는 게임 화면을 붙여 넣으면 기록장이 채워지도록 했습니다. 여기서는 다음 두 이름이 한 줄에 찍힌 사진을 따라가 보겠습니다. 게임에서 이런 특성을 메메틱이라고 부릅니다.

```text
연료 정제 시설 강화   전기로: 비용 절감, 효율 증가
```

## 흰 글자를 검은 글자로 바꾸기

파일을 고르든, 끌어다 놓든, 클립보드에서 붙여 넣든 [같은 이미지 처리 함수](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L540-L595)로 들어옵니다. React 화면에서 사진을 미리 보여 주고, 브라우저의 Canvas에 글자를 읽기 위한 사본을 그립니다.

[전처리 코드](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L357-L445)에서 먼저 확인하는 건 사진의 가로세로 길이입니다. 긴 쪽이 제한을 넘으면 원래 비율을 유지한 채 1920×1080 안에 맞춥니다. 그 크기의 세 배로 캔버스를 만듭니다. 3840×2160 화면을 통째로 넣어도 작업할 크기는 5760×3240입니다. 가로와 세로를 세 배로 늘리면 훑어야 할 픽셀은 아홉 배가 되니, 확대 전에 상한을 둔 효과가 큽니다.

게임 화면의 밝은 글자를 어둡게 뒤집고, 각 픽셀의 밝기를 주변 아홉 칸의 평균과 비교합니다. 예를 들어 한 획의 밝기가 80이고 주변을 포함한 평균이 100이면 `80 + (80 − 100) × 1.5 = 50`이 됩니다. 주변보다 조금 어두웠던 획이 더 또렷해집니다.

그다음 [밝기별 픽셀 수를 센 뒤](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L447-L513) 어디까지를 검은색으로 볼지 정합니다. 기준을 한 칸씩 옮기며 어두운 쪽과 밝은 쪽이 가장 잘 갈리는 값을 찾는 오츠 방식입니다. 이 시점까지 이미지를 다듬고 나서야 Tesseract.js를 불러와 한국어와 영어를 읽습니다.

## 이름 두 개를 가르는 공백 한 칸

글자 인식 결과에는 제목 옆의 숫자나 다른 메뉴 문구도 섞일 수 있습니다. `findMemeticsWithPosition`이라는 함수 이름만 보면 화면 좌표를 쓸 것 같지만, [실제로 읽는 값](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L750-L784)은 `ocrData.text`입니다. 인식한 줄과 단어에 관한 정보가 비어 있어도 전체 문자열이 남아 있으면 작업할 수 있습니다.

```js
const segments = line.split(/\s{2,}/).filter(s => s.trim().length > 0);
```

줄바꿈으로 한 번 나누고, 한 줄 안에서는 공백 문자가 두 개 이상 이어져야 끊습니다. ‘연료 정제 시설 강화’ 안에 있는 띄어쓰기는 그대로 남습니다. 두 이름 사이의 간격까지 한 칸으로 좁혀지면 어떻게 될까요?

[특성 85개가 든 목록](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/data/memetics.json)과 [점수 계산 부분](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L784-L851)을 따로 꺼내, OCR이 돌려준다고 가정한 문자열을 넣어 봤습니다. 이 실험은 사진을 얼마나 잘 읽는지와 별개로, **이미 읽은 문자를 어떤 이름으로 해석하는지** 보여 줍니다.

| 넣은 문자열 | 선택한 특성 | 점수 |
| --- | --- | --- |
| 연료 정제 시설 강화 | 연료 정제 시설 강화 | 100 |
| 연료 정제 시설 | 연료 정제 시설 강화 | 85 |
| 연료 정제 시설 보강 | 연료 정제 시설 강화 | 52.5 |
| 정제 | 연료 정제 시설 강화 | 85 |

‘보강’은 네 단어 중 셋이 맞아 `3 ÷ 4 × 70`점을 받았습니다. 통과 기준은 50점입니다. 그런데 단 두 글자인 ‘정제’가 더 높은 점수를 받습니다. 이름에 통째로 포함된 문자열을 먼저 검사하기 때문입니다. ‘용광로: 고순도 정제’도 같은 점수지만, 기존 최고점보다 높을 때만 후보를 교체해서 목록 앞의 이름이 남습니다.

## 25레벨 자리를 두 번 쓰지 않으려면

이름을 골랐으니 이제 캐릭터의 어느 칸에 적을지 정해야 합니다. 연료 정제와 전기로 특성은 둘 다 20·25·30·35레벨 중 한 곳에 들어갑니다. 20레벨에 이미 ‘석유 공예’가 있다면 두 특성의 첫 빈칸은 똑같이 25레벨입니다.

[한 장을 처리하는 반복문](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L601-L666)은 한 건씩 저장 응답을 기다립니다. 아래는 그 순서를 줄여 쓴 의사코드입니다.

```text
인식 순서대로 특성을 하나씩 꺼낸다
  선택한 캐릭터가 같은 특성을 가졌으면 건너뛴다
  최소 레벨부터 5씩 올려 첫 빈칸을 찾는다
  빈칸이 없으면 다음 특성으로 넘어간다
  저장이 성공하면 지금 검사 중인 목록에도 그 칸을 채운다
```

마지막 줄이 빠지면 다음 특성도 비어 있던 25레벨을 고릅니다. 실제 반복문에서 저장 요청만 성공으로 대체해 보니 첫 번째 특성은 25레벨, 두 번째는 30레벨에 들어갔습니다. 입력을 거꾸로 주면 두 칸의 주인도 바뀝니다.

<div data-lab="memetic"></div>

두 이름 사이를 한 칸으로 줄이면 한 조각 안에 정식 명칭이 둘 다 들어갑니다. 두 후보 모두 90점입니다. 한 조각에서 한 이름만 고르기 때문에 이때도 목록 앞의 연료 정제만 남습니다. 사진에 두 이름이 멀쩡히 보이는데 하나만 등록됐다면, 인식한 문자열에서 먼저 확인해 볼 부분입니다.

## 저장한 캐릭터를 다른 팀원이 찾기까지

[서버에 보내는 정보](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/memetics.js#L111-L155)에는 선택한 캐릭터의 ID, 배정한 레벨, 정식 명칭과 분류, 설명이 들어갑니다. 서버는 로그인한 사용자의 캐릭터인지 확인한 뒤 SQLite에 기록합니다. 사진을 붙여 넣은 사람의 닉네임만 저장했다면 여러 캐릭터 중 누가 연료를 만들 수 있는지 여전히 알 수 없었을 겁니다.

하이브 화면을 열면 [조회 쿼리](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/memetics.js#L11-L53)가 특성에서 캐릭터로, 다시 계정과 하이브 구성원으로 이어집니다. 서버가 레벨별로 묶어 보낸 결과를 [React 화면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/ClanDetails.jsx#L155-L190)에서 좁힙니다. ‘연료’라고 쳐도 되고, 어떤 캐릭터가 가진 능력이 궁금하다면 그 이름을 넣어도 됩니다.

## 기록장이 추측한 부분을 되짚어 보기

‘정제’ 두 글자만으로 이름을 골랐다는 사실은 최종 기록에 남지 않습니다. 자동으로 넣은 25레벨도 실제 습득 순서를 보장하지 않습니다. 또 네 칸이 꽉 차서 건너뛴 경우와 같은 특성을 이미 가진 경우는 [같은 안내 문구](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L663-L673)로 표시됩니다.

지금은 [수정 화면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L855-L887)에서 직접 바로잡을 수 있습니다. 다음에 손볼 곳은 저장 직전입니다. ‘정제’처럼 공동 1위인 이름은 두 후보를 나란히 보여 주고, 비어 있는 레벨이 없을 때는 어느 칸에 무엇이 있는지 보여 주고 싶습니다. 그래야 틀린 이름을 나중에 하이브 전체가 검색하게 되는 일을 한 번 더 걸러낼 수 있습니다.
