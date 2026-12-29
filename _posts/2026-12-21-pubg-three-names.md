---
title: "배그 전적 조회기에 앞사람의 전적이 따라붙었다"
kind: 개발 노트
description: "디버그 모드에선 닉네임 하나로만 확인했다. A, B, C 세 명을 차례로 조회하니 결과 창에 AABABC가 찍혔다."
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

2021년에 만든 배틀그라운드 전적 조회기 [PUBG Total](https://github.com/gksmfahd78/pubg-stats-ocr)에는 [디버그 모드](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L94-L128)가 있다. 여기에 닉네임을 하나만 적어 뒀다. 같은 이름을 세 번 연달아 읽어도(`AAA`) 전적은 한 번만 찍힌다.

이름을 바꿔 가며 조회하면 두 번째 사람부터 앞사람의 전적이 따라붙는다. OCR을 건너뛰고 A, B, C를 딱 한 번씩 넣어도 창에 뜨는 순서는 `AABABC`다. 내가 Windows Forms에서 이미 출력한 내용까지 매번 다시 보내고 있었다.

## B의 전적을 받을 때

한 사람의 닉네임과 일반전, 경쟁전 전적을 묶어 `newReport`라고 쓰면 [출력 코드](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L58-L92)는 두 줄로 줄어든다.

```csharp
textBoxStr += newReport;
textBox.AppendText(textBoxStr);
```

A를 조회하고 나서 결과 창을 보면 A가 있다. [폼에 선언해 둔 `textBoxStr`](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L23-L29)에도 A가 있다. 여기에 B를 붙이고 `AppendText`를 부르면 A가 적힌 창에 AB가 추가된다.

| 새로 조회한 사람 | AppendText에 넘긴 값 | 결과 창 |
| --- | --- | --- |
| A | A | A |
| B | AB | AAB |
| C | ABC | AABABC |

이렇게 열 명을 조회하면 전적이 55명분 쌓인다. 첫 사람은 열 번, 마지막 사람은 한 번 나온다.

결과 창에서 이미 앞사람들 기록을 들고 있으니 `textBoxStr`을 없애고 `textBox.AppendText(newReport)`만 남기면 된다. 실제 앱에 반영할 때는 [캡처 스레드](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L34-L38)에서 UI 스레드로 출력 작업을 넘기는 것까지 챙겨야 한다.

## 같은 이름이 계속 보일 땐 서버에 몇 번 물어볼까

게임 화면에 닉네임이 몇 초씩 떠 있으니 같은 이름을 연달아 읽을 수 있다. 이걸 감안해 한 번 조회한 사람은 건너뛰도록 해 뒀다. 다만 [검색 함수](https://github.com/gksmfahd78/pubg-stats-ocr/blob/master/pubg_total/main.cs#L58-L89)에서 중복 검사보다 `getPlayerID`를 먼저 호출했다. 매번 ID부터 받아 오고, ID가 없으면 거기서 끝이다. ID를 받았고 목록에 없는 닉네임일 때만 일반전과 경쟁전 전적을 요청한다.

그래서 `ABC`와 `AABAC`를 번갈아 넣어 보면 결과 창은 그대로인데 ID 조회만 세 번에서 다섯 번으로 늘어난다. 모든 요청이 성공하면 양쪽 모두 일반전 세 번, 경쟁전 세 번을 조회한다.

<div class="reading-demo" data-lab="names"></div>

<details markdown="1">
<summary>당시 닉네임을 읽던 화면 범위와 주기</summary>

화면 왼쪽 위에서 오른쪽으로 1,700픽셀, 아래로 120픽셀 내려간 곳부터 220×60픽셀을 잘라 320×120픽셀로 늘렸다. Tesseract 영어 모델로 읽고 앞뒤 공백을 지운 뒤 검색했다. 검색이 끝나면 1초 쉬었다가 다시 캡처했다.

게임 화면에서 글자를 읽어 저장하는 기능은 나중에 [Once Human 메메틱 기록장](https://gksmfahd78.github.io/posts/memetic-ocr/)에도 넣었다.

</details>

다시 짠다면 ID를 요청하기 전에 중복부터 검사하겠다. 이때 이름을 **언제 목록에 넣을지**도 같이 바꿔야 한다.

```text
이미 전적을 표시한 닉네임이면 건너뛴다
플레이어 ID를 받지 못하면 다음 캡처에서 다시 시도한다
두 전적을 모두 가져오면 그 사람의 기록만 표시하고 이름을 기억한다
```

`AABAC`에서 첫 번째 A의 ID 조회만 실패하도록 해 두면 이 차이를 확인할 수 있다. 두 번째 A는 다시 시도하고, B 다음에 나온 A는 건너뛰어야 한다. 이 수정안대로라면 ID 요청은 네 번이고 결과 창에는 `ABC`가 남는다.
