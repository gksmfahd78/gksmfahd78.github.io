---
title: "Once Human 메메틱 기록장에 스크린샷으로 특성 등록하기"
kind: 프로젝트
description: "게임 화면을 붙여 넣으면 특성 85종 가운데 일치하는 이름을 찾아 빈 레벨에 등록한다. 글자를 정확히 읽어도 이름 사이에 남은 공백에 따라 저장되는 개수가 달라진다."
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

Once Human에서 같은 하이브 사람에게 ‘연료 정제 시설 강화’가 있다는 걸 알아도, 그 사람이 캐릭터를 셋 키우면 결국 어느 캐릭터로 접속해야 하는지 다시 물어봐야 한다. 그래서 메메틱 기록장에서는 ‘연료’라고 검색하면 그걸 배운 캐릭터 이름까지 같이 나오게 했다.

정작 번거로운 건 검색할 내용을 채우는 일이었다. 캐릭터 하나에 5레벨부터 50레벨까지 다섯 레벨 간격으로 열 칸. ‘전기로: 비용 절감, 효율 증가’ 같은 이름을 한 칸씩 옮겨 적느니 게임 화면을 그대로 붙여 넣는 게 편하다. 캐릭터만 골라 두면 나머지는 스크린샷에서 읽어 오도록 만들었다.

## 미리보기에는 원본을, OCR에는 흑백 이미지를

[파일을 고르거나 끌어다 놓거나 붙여 넣으면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L540-L595) 미리보기에는 원본을 띄운다. 한글과 영어를 읽는 Tesseract.js에는 [별도 캔버스에서 처리한 이미지](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L357-L445)를 넘겼다.

우선 원본 비율을 유지한 채 1920×1080 안에 들어가는 크기를 구한다. 그 크기를 기준으로 가로세로를 세 배씩 늘렸다. 3840×2160으로 캡처한 화면이라면 실제로 글자를 읽을 캔버스는 5760×3240이다. 가로세로를 세 배로 늘리면 픽셀 수는 아홉 배가 되니 큰 이미지는 확대 전에 크기를 제한했다.

게임 화면의 밝은 글자는 회색조로 바꾼 다음 밝기를 반전해 어둡게 만들었다. 획을 살릴 때는 픽셀 하나와 그 주위 여덟 칸까지 포함한 평균을 썼다. 해당 픽셀 밝기가 80이고 평균이 100이면 `80 + (80 − 100) × 1.5 = 50`. 주변보다 어두운 획은 더 짙어진다. 여기에 대비를 높이고 [밝기별 픽셀 수를 세어 오츠 방식으로 이진화](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L447-L513)했다.

## ‘전기로’가 빠지는 한 줄

글자를 다 맞혀도 특성 하나가 통째로 빠지는 경우가 있다. 이미지 처리를 거치지 않고 [이름을 찾는 함수](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L750-L784)에 아래 한 줄을 직접 넣어 보면 원인이 잘 보인다.

```text
연료 정제 시설 강화   전기로: 비용 절감, 효율 증가
```

‘강화’와 ‘전기로’ 사이를 세 칸 띄웠다. 게임 화면에서는 두 이름이 서로 멀찍이 떨어져 있어도 내가 쓰는 `ocrData.text`에는 좌표가 없다. 줄바꿈과 공백만 남는다. 그렇다고 공백마다 자르면 ‘연료 정제 시설 강화’부터 네 조각이 난다. 일단 빈 줄을 빼고 한 줄 안에서는 이렇게 나눴다.

```js
const segments = line.split(/\s{2,}/).filter(s => s.trim().length > 0);
```

두 칸 이상 띄운 곳에서 잘라 각 조각을 [특성 85종의 이름](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/data/memetics.json)과 대조한다. 위 예시는 두 이름이 따로 들어오고 각각 100점으로 일치한다. 세 칸을 두 칸으로 줄여도 같다.

한 칸일 때가 문제다. 두 이름이 한 조각에 들어가고, [내가 짠 채점 규칙](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L784-L851)에 따르면 그 안에 정식 명칭이 온전히 들어 있는 후보는 둘 다 90점이다. 한 조각에서는 하나만 뽑는데 후보를 교체하는 조건이 `score > bestScore && score >= 50`이다. 최소 50점은 돼야 하고 동점이면 먼저 찾은 쪽이 남는다. 그래서 전기로를 앞에 써도 목록에서 먼저 검사하는 연료 정제가 뽑힌다.

이 규칙에는 또 묘한 구석이 있다. 다음 네 줄을 한 줄씩 따로 넣은 결과다.

| OCR이 읽은 문자열 | 기록장에 들어가는 이름 | 점수 |
| --- | --- | ---: |
| 연료 정제 시설 강화 | 연료 정제 시설 강화 | 100 |
| 연료 정제 시설 | 연료 정제 시설 강화 | 85 |
| 연료 정제 시설 보강 | 연료 정제 시설 강화 | 52.5 |
| 정제 | 연료 정제 시설 강화 | 85 |

마지막 단어만 잘못 읽은 ‘연료 정제 시설 보강’은 단어 네 개 중 세 개가 맞아서 `3 ÷ 4 × 70 = 52.5`점이다. 그런데 ‘정제’ 두 글자만 남으면 정식 명칭에 그대로 포함된다는 이유로 단어 비교를 건너뛰고 85점을 받는다.

‘용광로: 고순도 정제’도 똑같이 85점이다. 이번에도 목록에 먼저 있는 연료 정제가 남는다. 용광로는 5∼15레벨에, 연료 정제는 20∼35레벨에 배운다. 이름을 잘못 고르면 전혀 다른 레벨을 채워 버린다.

## 두 특성이 같은 자리를 고를 때

연료 정제와 전기로를 배울 수 있는 레벨은 둘 다 20, 25, 30, 35다. 캐릭터가 20레벨에만 ‘석유 공예’를 배워 둔 상태라면 둘 다 첫 빈칸이 25레벨이다.

처음 읽어 온 캐릭터 정보만 계속 참조하면 25레벨을 두 번 고르게 된다. [스크린샷 한 장을 처리하는 동안](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L601-L666) 서버 저장에 성공할 때마다 지금 보고 있는 목록도 같이 바꾼 이유다.

```text
인식한 순서대로 특성을 하나씩 꺼낸다
  선택한 캐릭터가 이미 가진 특성이면 건너뛴다
  최소 레벨부터 5씩 올려 허용 범위에서 첫 빈칸을 찾는다
  빈칸이 없으면 다음 특성으로 넘어간다
  저장에 성공하면 지금 검사 중인 목록에도 그 칸을 채운다
```

연료 정제를 25레벨에 저장한 뒤 전기로 차례가 오면 첫 빈칸은 30레벨로 바뀌어 있다. 전기로를 먼저 읽으면 둘의 자리가 뒤집힌다. 아래 예시도 20레벨에 석유 공예가 들어 있는 상태에서 시작한다. 공백이 한 칸일 때는 순서를 바꿔도 전기로가 빠지고, 두 칸부터는 순서에 따라 두 특성의 레벨이 바뀐다.

<div data-lab="memetic"></div>

여기서 25레벨은 어디까지나 기록장의 첫 빈칸이다. 게임 화면에서 그 특성을 몇 레벨에 배웠는지까지 읽어 낸 건 아니다.

## 하이브에서 검색할 때

[저장 요청](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/memetics.js#L111-L155)에는 처음 고른 캐릭터 ID와 배정한 레벨, 정식 명칭, 분류, 설명을 담았다. 서버는 로그인한 사용자가 소유한 캐릭터인지 확인하고 SQLite에 저장한다. 하이브 화면에서는 [캐릭터 ID로 계정과 하이브 구성원 정보를 연결해](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/memetics.js#L11-L53) 레벨별로 묶어 내려준다. [검색창](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/ClanDetails.jsx#L155-L190)에서는 특성 이름과 사용자 이름, 캐릭터 이름을 모두 찾을 수 있다.

앞에서 공백이 한 칸이라 ‘전기로’가 빠진 캐릭터는 ‘연료’로 검색하면 나오고 ‘전기로’로는 찾을 수 없다. 지금은 등록한 뒤 [수정 화면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L855-L887)에서 이름과 레벨을 고칠 수 있다.

다시 손본다면 원본이 바로 옆에 떠 있는 등록 화면에서 먼저 확인하게 하고 싶다. ‘정제’처럼 짧게 읽힌 글자 옆에는 동점인 연료 정제와 용광로를 나란히 띄워 두고, 들어갈 자리가 없을 때는 [이미 가진 특성과 같은 안내](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L663-L673)를 띄우는 대신 어느 레벨에 뭐가 들어 있는지 보여 주는 식으로.
