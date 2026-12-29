---
title: "원스휴먼 메메틱 기록장에 게임 화면을 붙여 넣으면"
kind: 프로젝트
description: "캐릭터 셋이면 특성을 적을 칸만 서른 개다. 한꺼번에 등록하려고 OCR을 붙였는데 ‘전기로’를 제대로 읽고도 저장하지 못하는 경우가 있었다."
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

원스휴먼(Once Human)에서 쓸 메메틱 기록장을 만들었다. 같이 게임하는 하이브 멤버끼리 ‘연료’만 쳐도 ‘연료 정제 시설 강화’를 배운 캐릭터를 찾을 수 있다. 한 사람이 캐릭터를 여러 개 키우기도 해서 누구한테 있는지만 알아서는 어느 캐릭터로 접속해야 할지 또 물어봐야 했다.

검색은 금방인데 특성(메메틱)을 하나하나 등록하는 게 일이었다. 5레벨부터 50레벨까지 다섯 레벨마다 하나씩, 캐릭터가 셋이면 서른 칸이다. 그중에는 ‘전기로: 비용 절감, 효율 증가’같이 긴 이름도 있다.

캐릭터만 고르고 게임 화면을 붙여 넣으면 특성을 한꺼번에 등록할 수 있게 했다. Tesseract.js로 한글과 영어를 읽은 뒤에는 **어디서부터가 다음 특성 이름인지** 내가 구분해 줘야 했다.

## 전기로를 앞에 써도 연료 정제만 남는다

아래 줄은 게임 화면에 나란히 뜬 두 이름을 OCR로 읽었다고 가정하고 [특성을 찾는 함수](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L750-L784)에 바로 넣어 본 예시다.

```text
연료 정제 시설 강화   전기로: 비용 절감, 효율 증가
```

‘강화’와 ‘전기로’ 사이에는 공백이 세 칸 있다. 화면에서야 두 이름이 떨어져 있다는 게 보이지만 내가 가져다 쓴 `ocrData.text`에는 글자 위치가 없다. 빈 줄을 걷어 내고 나면 한 줄 안에서 두 이름을 나눌 단서는 공백뿐이다.

띄어쓰기 한 칸마다 자르면 ‘연료 정제 시설 강화’만 네 조각이 된다. 두 칸 이상 붙은 곳에서 잘랐다.

```js
const segments = line.split(/\s{2,}/).filter(s => s.trim().length > 0);
```

공백이 세 칸이든 두 칸이든 [특성 85종](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/data/memetics.json)에서 두 이름을 각각 찾는다. 완전히 일치해서 둘 다 100점이다. 한 칸만 남겨 보면 두 이름을 붙여서 검색하게 된다.

내가 [이름을 고르는 코드](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L784-L851)에 적은 조건은 `score > bestScore && score >= 50`이다. 한 조각에서 50점 이상 받은 이름 중 점수가 가장 높은 것 하나만 남긴다. 위의 두 이름은 긴 문자열 안에 정식 명칭이 통째로 들어 있으니 둘 다 90점이다. 점수가 같으면 먼저 찾은 쪽을 그대로 둔다.

여기서 ‘먼저’는 내가 저장해 둔 85개 목록의 순서다. 화면에서 전기로가 왼쪽에 있든 오른쪽에 있든 연료 정제를 먼저 검사한다. 공백 한 칸을 사이에 두면 늘 전기로가 빠지는 이유다.

<details markdown="1">
<summary>‘정제’ 두 글자만 읽었을 때도 연료 정제가 등록된다</summary>

같은 함수에 한 줄씩 따로 넣어 본 값이다.

| 읽은 글자 | 선택된 특성 | 점수 |
| --- | --- | ---: |
| 연료 정제 시설 강화 | 연료 정제 시설 강화 | 100 |
| 연료 정제 시설 | 연료 정제 시설 강화 | 85 |
| 연료 정제 시설 보강 | 연료 정제 시설 강화 | 52.5 |
| 정제 | 연료 정제 시설 강화 | 85 |

마지막 ‘강화’를 ‘보강’으로 읽으면 네 단어 중 세 개가 일치해서 `3 ÷ 4 × 70 = 52.5`점이다. ‘정제’만 읽으면 정식 명칭에 그대로 들어 있으니 단어를 비교하기도 전에 85점을 받는다.

이때 ‘용광로: 고순도 정제’도 85점인데 목록에서 연료 정제가 앞선다. 용광로는 5∼15레벨, 연료 정제는 20∼35레벨이라 엉뚱한 이름이 엉뚱한 칸에 들어간다.

</details>

## 25레벨에 연료 정제를 넣으면 전기로는 30레벨로 간다

공백을 두 칸으로 되돌리면 두 특성이 다 등록된다. 둘 다 20, 25, 30, 35레벨에 배울 수 있다. 20레벨에 ‘석유 공예’가 들어 있는 캐릭터라면 첫 빈칸은 25레벨이다.

처음에 불러온 목록을 그대로 두고 빈칸을 두 번 찾으면 두 번 다 25레벨이 나온다. [캡처 한 장을 처리하는 동안](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L601-L666)에도 저장에 성공할 때마다 그 캐릭터의 목록을 고쳤다. 연료 정제를 25레벨에 넣고 나면 전기로 차례에는 30레벨부터 비어 있다.

```text
인식한 순서대로 특성을 하나씩 꺼낸다
  선택한 캐릭터가 이미 가진 특성이면 건너뛴다
  최소 레벨부터 5씩 올려 허용 범위에서 첫 빈칸을 찾는다
  빈칸이 없으면 다음 특성으로 넘어간다
  저장에 성공하면 지금 검사 중인 목록에도 그 칸을 채운다
```

아래 기록장에선 20레벨에 석유 공예만 넣어 뒀다. 이름 사이를 두 칸 띄우고 순서를 바꾸면 25레벨과 30레벨 칸이 서로 바뀐다. 한 칸만 띄우면 앞에서 봤던 대로 전기로가 사라진다.

<div data-lab="memetic"></div>

이렇게 등록한 25레벨은 **실제로 그 캐릭터가 특성을 배운 레벨과 다를 수 있다.** [수정 화면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L855-L887)에서 이름과 레벨을 직접 고칠 수 있게 해 뒀다.

## ‘전기로’가 검색에 안 잡힐 때

[등록 화면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L540-L595)에서 파일을 고르거나 끌어다 놓거나 붙여 넣으면 미리보기에 원본이 뜬다. 브라우저에서 글자를 읽을 때만 별도 캔버스에 흑백으로 그렸다.

<details markdown="1">
<summary>3840×2160 캡처 한 장을 OCR에 넘기기까지</summary>

[캔버스](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L357-L445)는 원본 비율을 유지해서 1920×1080 안에 맞춘 다음 가로세로를 세 배씩 키웠다. 처음부터 세 배로 늘리면 픽셀이 아홉 배가 된다. 3840×2160 캡처는 한 번 줄였다가 키워서 5760×3240으로 읽는다.

회색조로 바꾼 다음 밝기를 반전하면 게임 안에서 밝게 보이던 글자가 어두워진다. 획을 진하게 만들 때는 그 픽셀과 둘레 여덟 칸의 평균을 구했다. 밝기 80인 픽셀 주위의 평균이 자기 자신을 포함해 100이면 `80 + (80 − 100) × 1.5 = 50`으로 더 어두워진다. 마지막으로 대비를 높이고 [오츠 방식으로 밝기를 나눠 흑백으로 바꿨다](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L447-L513).

</details>

[서버로 보내는 값](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/memetics.js#L111-L155)은 처음에 고른 캐릭터 ID, 배정한 레벨, 특성의 정식 명칭과 분류, 설명이다. 로그인한 사람이 가진 캐릭터인지 확인한 뒤 SQLite에 저장했다. [하이브 목록](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/memetics.js#L11-L53)은 캐릭터 ID를 따라 계정과 하이브 구성원을 연결해서 레벨별로 묶었다. [검색창](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/ClanDetails.jsx#L155-L190)에서 사용자 이름과 캐릭터 이름, 특성 이름을 모두 찾을 수 있는 건 이때 세 이름을 같이 가져와서다.

여기까지 오면 검색하는 사람은 전기로가 등록 과정에서 빠진 건지, 정말 배운 사람이 없는 건지 알 길이 없다. 원본 화면과 대조할 수 있는 시점은 캡처를 붙여 넣은 직후다.

다시 손본다면 이때 ‘정제’ 옆에 연료 정제와 용광로를 같이 띄워 놓고 고르게 하고 싶다. 20레벨부터 35레벨까지 다 찼을 때도 지금은 [이미 배운 특성일 때와 같은 안내](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/MyMemetics.jsx#L663-L673)가 뜬다. 이 경우엔 네 칸에 뭐가 들어 있는지 원본 옆에 보여 주는 편이 낫겠다.
