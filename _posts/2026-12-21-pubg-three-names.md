---
title: "배그 전적 조회기에서 앞사람의 전적이 따라붙던 버그"
kind: 개발 노트
description: "중복 검사도 넣어 뒀는데 A, B, C를 한 번씩 읽으면 창에는 AABABC가 찍혔다. Windows Forms에서 문자열을 두 번 이어 붙이고 있었다."
cover: /assets/diary/replay.webp
alt: 섬 모형 위의 위치 표시를 앞발로 짚는 검은 고양이
repo: gksmfahd78/pubg-stats-ocr
tags:
- C#
- OCR
- Windows Forms
- PUBG
date: 2026-12-21 16:52:50 +0900
series: 직접 해 보는 코드 실험
---

2021년에 만든 배틀그라운드 전적 조회기 [PUBG Total](https://github.com/gksmfahd78/pubg-stats-ocr)에는 닉네임 중복 검사가 들어 있다. 같은 사람이 화면에 몇 초씩 떠 있으니 한 번 조회한 전적을 또 받아 올 필요가 없었다.

그런데 예전 코드를 다시 보니 첫 번째 사람의 전적이 자꾸 찍히는 경우가 있었다. A를 세 번 읽으면 제대로 한 번만 나온다. A, B, C를 한 번씩 읽으면 결과는 `AABABC`다. OCR을 거치지 않고 C#으로 짠 출력 부분만 떼어 내도 똑같이 나온다.

## 두 번 이어 붙였다

일반전과 경쟁전 전적에 닉네임까지 포함한 [한 사람 분량의 기록](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L58-L92)을 `newReport`로 줄여 썼다.

```csharp
textBoxStr += newReport;
textBox.AppendText(textBoxStr);
```

`textBoxStr`은 [폼에 선언해 둔 문자열](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L23-L29)이다. A를 조회하고 나면 이 문자열에도 A가 남고 결과 창에도 A가 남는다. B를 조회할 때 `+=`로 합친 `AB`를 다시 창에 이어 붙인다. 여기서 처음으로 A가 두 번 보인다.

| 이번에 찾은 사람 | 창에 보낸 내용 | 지금까지 표시한 전적 |
| --- | --- | --- |
| A | A | A |
| B | AB | AAB |
| C | ABC | AABABC |

서로 다른 열 명을 조회하면 첫 사람은 열 번, 마지막 사람은 한 번 나온다. 열 명의 전적을 보여 주는 데 55명분을 출력하는 셈이다.

당시 [디버그 모드](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L94-L128)에서는 코드에 적어 둔 닉네임 하나로 검색 함수를 호출했다. 빈 창에 첫 사람을 출력할 때는 두 번 이어 붙여도 티가 안 난다.

## 화면을 읽은 횟수와 서버에 물어본 횟수

실제로 게임 화면을 읽는 쪽은 닉네임이 뜨는 위치를 고정해 뒀다. 왼쪽 위에서 오른쪽으로 1,700픽셀, 아래로 120픽셀 지점부터 220×60픽셀을 잘라 320×120픽셀로 늘렸다. Tesseract 영어 모델로 읽은 문자열의 앞뒤 공백을 지우고 검색이 끝나면 1초 쉬었다가 다시 캡처했다.

`AAA`를 읽어도 전적이 한 번만 찍히니 서버에도 한 번만 물어봤을 것 같지만, [검색 함수](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L58-L89)에서 중복 검사는 `getPlayerID` 다음에 있다. ID가 없으면 바로 돌아오고, ID가 있어야 비로소 조회한 닉네임 목록을 확인한다. 처음 본 이름이면 일반전과 경쟁전 전적을 한 번씩 받아 온다.

그래서 모든 요청에 성공한다고 가정하면 `ABC`와 `AABAC`의 차이는 ID 조회가 세 번이냐 다섯 번이냐뿐이다. 어느 쪽이든 일반전과 경쟁전은 각각 세 번씩 조회한다. 결과 창에 찍히는 여섯 묶음도 같다.

<div class="reading-demo" data-lab="names"></div>

## 고친다면

결과 창 자체에 앞사람의 전적이 남아 있으니 `textBoxStr`을 없애고 `textBox.AppendText(newReport)`로 이번에 받은 한 사람만 넘기면 된다. 다만 [캡처는 별도 스레드에서 시작](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L34-L38)하므로 창에 쓰는 작업은 UI 스레드로 넘겨야 한다.

ID 요청까지 줄이려면 중복 검사를 함수 맨 앞으로 옮겨야 한다. 이때 ‘이미 본 이름’의 기준을 ‘전적을 화면에 표시한 이름’으로 잡아야 한다.

```text
이미 전적을 표시한 닉네임이면 건너뛴다
플레이어 ID를 받지 못하면 다음 캡처에서 다시 시도한다
두 전적을 모두 가져오면 그 사람의 기록만 표시하고 이름을 기억한다
```

수정한 뒤에 확인할 입력으로는 `AABAC`가 좋겠다. 첫 번째 A에서만 ID 조회가 실패하도록 해 둔다. 실패한 이름까지 기억해 버리면 두 번째 A를 그냥 지나친다. 제대로 처리했다면 두 번째 A에서 다시 조회하고, B 뒤의 A만 건너뛴다. 이때 ID 요청은 네 번, 창에 남는 건 `ABC`다.

나중에 만든 [Once Human 메메틱 기록장](https://gksmfahd78.github.io/posts/memetic-ocr/)에도 OCR 뒤에 중복을 걸러 내는 코드가 있다. 거기서는 특성 이름 두 개를 정확히 읽고도 한쪽을 저장하지 못하는 경우가 있어서 이름을 나누는 공백부터 살펴봤다.
