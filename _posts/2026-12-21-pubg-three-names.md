---
title: 닉네임 셋을 읽었는데 전적은 왜 여섯 번 찍힐까?
kind: 개발 노트
description: C#으로 만든 배틀그라운드 전적 조회 프로그램에서 닉네임을 읽은 횟수와 조회한 사람 수, 결과 창에 찍힌 전적 수를 따로 세어 봤습니다.
cover: /assets/diary/replay.webp
alt: 섬 모형 위의 위치 표시를 앞발로 짚는 검은 고양이
repo: gksmfahd78/pubg-stats-ocr
tags:
- C#
- OCR
- Windows Forms
- PUBG
date: 2026-12-21 16:52:50 +0900
series: 코드를 다시 읽다
---

닉네임 A, B, C를 한 번씩만 읽어도 결과 창에는 **A, A, B, A, B, C**가 찍힙니다. 새 전적이 생길 때마다 예전 것까지 한데 모아 결과 창 맨 뒤에 다시 붙였기 때문입니다. B를 찾았을 때 A가 한 번 더, C를 찾았을 때는 A와 B가 한 번씩 더 붙습니다.

2021년에 만든 [PUBG Total](https://github.com/gksmfahd78/pubg-stats-ocr)은 게임 화면에 뜨는 닉네임을 읽어 일반전과 경쟁전 전적을 보여 주는 Windows 프로그램입니다. 여기서는 닉네임과 두 종류의 전적을 통틀어 한 묶음으로 셌습니다. 게임을 켜고 API에 접속하는 대신, 세 사람 모두 조회에 성공했다고 두고 [결과를 출력하는 코드](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L58-L92)를 따라가 봤습니다.

## A 한 명만 테스트하면 보이지 않는 문제

[디버그 빌드](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L94-L128)에서는 미리 적어 둔 닉네임 하나를 검색하고 끝납니다. 결과 창은 비어 있고, 처음 받은 전적 한 묶음이 거기에 한 번 들어갑니다. 여기까지는 예상대로죠.

디버그 모드를 끄면 같은 검색 함수가 계속 호출됩니다. 화면의 (1700, 120)에서 시작하는 220×60픽셀 영역을 캡처하고, 320×120픽셀로 바꾼 다음 Tesseract 영어 모델로 글자를 읽습니다. 인식한 문자열 앞뒤의 공백을 잘라 검색하고, 1초를 쉰 뒤 다시 캡처합니다.

첫 번째 캡처에서 A를 읽고 두 번째에 B를 읽었다면, 두 번째 검색이 시작될 때 어디에 A가 남아 있을까요?

## A가 남아 있는 곳은 두 군데

눈에 보이는 곳은 결과 창입니다. 또 한 군데는 [폼에 선언한 문자열 변수](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L23-L29) `textBoxStr`입니다. 검색 함수가 끝나도 이 변수에는 앞서 찾은 전적이 남습니다. 새로 가져온 한 사람의 전적을 `newReport`라고 부르면, 출력 코드는 두 줄로 줄일 수 있습니다.

```csharp
textBoxStr += newReport;
textBox.AppendText(textBoxStr);
```

B를 찾는 순간 첫 줄에서 `textBoxStr`은 `AB`가 됩니다. 둘째 줄의 `AppendText`는 결과 창에 이미 있던 A 뒤에 이 `AB`를 붙입니다. 두 사람을 조회했는데 벌써 세 묶음입니다.

| 이번에 찾은 사람 | 창에 붙인 문자열 | 붙인 뒤 화면 전체 |
| --- | --- | --- |
| A | A | A |
| B | AB | AAB |
| C | ABC | AABABC |

서로 다른 열 명을 차례로 찾았다면 1부터 10까지 더한 55묶음이 찍힙니다. 이 계산에는 같은 닉네임을 두 번 읽는 경우가 한 번도 없었습니다.

## A를 세 번 읽어도 결과 창은 같다

실제 캡처에서는 화면에 같은 이름이 오래 남을 수도 있습니다. 이번에는 순서를 `AABAC`로 바꿔 봤습니다. A를 세 번 읽었으니 아까보다 더 많이 출력될 것 같지만, 이번에도 결과는 `AABABC`입니다.

[검색 함수](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L58-L89)는 먼저 `getPlayerID`로 사용자 ID를 찾습니다. ID를 얻은 다음에야 닉네임을 목록과 대조합니다. 이미 찾은 A라면 거기서 멈춥니다. 일반전과 경쟁전 전적을 가져와 화면에 붙이는 건 처음 본 이름일 때뿐입니다.

| 인식한 순서 | ID 조회 | 일반전 조회 | 경쟁전 조회 | 화면 |
| --- | ---: | ---: | ---: | --- |
| ABC | 3회 | 3회 | 3회 | AABABC |
| AABAC | 5회 | 3회 | 3회 | AABABC |

아래에서 `ABC`와 `AABAC`를 번갈아 누르면 바뀌는 건 ID 조회 횟수뿐입니다. `AAA`도 넣어 보세요. A의 전적이 딱 한 번만 표시됩니다. 다른 이름이 들어와야 앞선 기록이 다시 붙습니다.

<div class="reading-demo" data-lab="names"></div>

## 출력과 조회를 따로 고친다면

먼저 `AppendText`에는 이번에 만든 `newReport`만 넘기겠습니다. 그러면 결과 창이 알아서 A 뒤에 B를, B 뒤에 C를 붙입니다. [캡처를 별도 스레드에서 시작](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L34-L38)하므로 실제로 창을 갱신하는 작업은 UI 스레드에 넘겨야 합니다.

아직 `AABAC`에서 ID를 다섯 번 찾는 문제는 남습니다. 같은 실행 중에 조회를 마친 이름은 ID를 찾기 전에 걸러 내면 세 번으로 줄일 수 있습니다. 단, 성공한 이름만 목록에 넣어야 합니다. 첫 A에서 ID를 받지 못했다면 바로 다음 A가 다시 시도할 기회니까요.

수정한 코드를 시험할 때는 `AABAC`에서 첫 A의 조회만 실패하도록 해 볼 생각입니다. 기대하는 값은 **ID 조회 네 번, 결과 창에는 ABC**입니다. 첫 A와 재시도한 A, 그리고 B와 C까지 네 번입니다.

이후 만든 Once Human 기록장에서는 반대로 [이름 두 개를 정확히 읽고도 하나만 등록하는 경우](https://gksmfahd78.github.io/posts/memetic-ocr/)가 생깁니다. 그쪽에서는 이름 사이에 남은 공백이 관건이었습니다.
