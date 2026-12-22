---
title: FIDO 해커톤에서 만든 Android 앱의 마지막 두 줄
kind: 대회 후기
description: PC의 QR 코드를 휴대폰으로 읽고 지문을 확인했습니다. 시연 앱에 띄운 두 문장 중 어디까지 실제로 구현했는지 돌아봤습니다.
cover: /assets/diary/fido.webp
alt: QR 코드가 보이는 모니터 옆에서 지문 표시가 뜬 휴대폰을 든 검은 고양이
repo: lattemariadb/android-app
tags:
- 라떼는 MariaDB
- FIDO 해커톤
- Android
- Java
- ZXing
date_label: 시연 버전 커밋일
written: '2026-12-21'
---

2020년 FIDO 해커톤에서 저희 **라떼는 MariaDB** 팀은 PC에서 시작한 로그인을 휴대폰으로 승인하는 서비스를 기획했습니다. 제가 맡은 [Android 시연 앱](https://github.com/lattemariadb/android-app)에서는 PC 화면의 QR 코드를 찍은 뒤 지문 센서에 손가락을 댑니다. 등록된 지문과 일치하면 이런 안내가 뜹니다.

> 지문이 확인되었습니다.
>
> 로그인 요청을 보냅니다.

두 줄 다 제가 써 넣은 문구입니다. 그런데 시연 때 실제로 동작한 건 첫 줄까지였습니다. 두 번째 줄에 적힌 대로 로그인 요청을 보내려면 지문 화면을 열기 직전에 카메라로 읽어 둔 값이 다시 필요했습니다.

## 번호를 옮겨 적던 자리에 QR 코드가 들어왔습니다

처음 [모바일 화면을 설계할 때](https://github.com/lattemariadb/android-prototype)는 PC에 뜬 기기 식별 번호를 휴대폰에 직접 입력하게 돼 있었습니다. [로그인을 시작하는 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8.png)과 [지문이 일치한 뒤의 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8%20%E2%80%93%20%EC%84%B1%EA%B3%B5.png)을 나란히 보면 같은 자리에 번호 입력칸이 있습니다.

시연용 [PC 로그인 화면](https://github.com/lattemariadb/web-app/blob/master/fido2/index.html)에는 같은 컴퓨터에서 다시 로그인해도 매번 다른 값이 뜹니다. [로그인 페이지를 열 때마다](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L50-L96) 영문 대소문자와 숫자를 섞어 30자짜리 문자열을 만들었거든요. 이걸 [`makeCode`](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L80-L96)에 넘겨 가로세로 100픽셀짜리 QR 코드로 그렸습니다.

그 옆에선 [60초 타이머](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L21-L41)가 돌아갑니다. 0초가 되거나 사용자가 ‘QRcode 재요청’을 누르면 페이지를 새로 불러오면서 그 30자도 전부 새로 뽑습니다.

휴대폰에서 사용자가 할 일은 앱의 **PC 로그인**을 누르고 카메라를 모니터에 갖다 대는 겁니다. 30자를 옮겨 적는 일은 QR 코드를 읽는 라이브러리인 ZXing에 맡겼습니다.

## 카메라를 열었다가 그냥 닫으면

제가 [처음 `MainActivity`를 만들 때](https://github.com/lattemariadb/android-app/commit/4473160e9dbdadfa69f3bbec909a846fb83fb617)는 로그인 버튼을 눌렀을 때 실행할 코드와 스캔 결과를 받아 저장하는 함수를 먼저 작성했습니다. 스캐너는 변수만 선언해 두고 지문 화면으로 넘어갈 자리에 `Todo`를 남겼습니다.

두 화면을 이으려면 카메라를 열었다가 아무것도 찍지 않고 뒤로 가기를 눌렀을 때도 생각해야 했습니다. 로그인 버튼을 누르는 시점에는 사용자가 QR을 읽을지, 그냥 돌아올지 알 수 없으니까요.

그래서 [스캐너를 준비하는 시점과 지문 화면을 여는 시점](https://github.com/lattemariadb/android-app/commit/2587f3b79e8be2eb43a6f6a73160ee4a83c10298)을 나눴습니다. 아래 첫 줄은 메인 화면을 만들 때, 나머지 두 줄은 카메라에서 읽은 값이 돌아왔을 때 실행합니다.

```java
// 메인 화면을 만들 때
qrScan = new IntentIntegrator(this);

// 스캔으로 값을 얻었을 때
intent = new Intent(this, FingerPrintActivity.class);
startActivity(intent);
```

스캔을 맡은 ZXing의 `CaptureActivity`와 제가 만든 `FingerPrintActivity`는 둘 다 `AndroidManifest.xml`에 등록했습니다.

## 스캔을 취소해도 결과는 돌아옵니다

카메라가 닫히면 [`onActivityResult`](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/MainActivity.java#L40-L60)에서 ZXing이 돌려준 결과를 확인합니다. 여기서 `null`을 두 번 확인했습니다. 스캔을 취소해도 결과를 담는 객체는 돌아오고, 그 안에 읽은 내용만 비어 있습니다.

| ZXing이 돌려준 값 | 다음 동작 |
| --- | --- |
| 결과 객체가 없음 | 상위 클래스의 기본 처리에 넘김 |
| 객체가 있지만 내용이 `null` | ‘스캔 취소’를 띄우고 메인 화면에 머묾 |
| 내용이 `null`이 아님 | ‘스캔 완료’를 띄우고 값을 `qrId`에 저장한 뒤 지문 화면을 엶 |

뒤로 가기를 눌렀다면 ‘스캔 취소’ 안내를 보고 메인 화면에서 다시 시작할 수 있습니다. QR을 읽었다면 `result.getContents()`로 꺼낸 문자열을 `qrId`에 담아 두고 지문 화면을 엽니다.

다만 제가 걸어 둔 조건은 `result.getContents() != null` 하나였습니다. 종이에 테스트용 문구를 QR로 인쇄해서 비춰도 똑같이 ‘스캔 완료’가 뜨는 셈입니다. 문자열이 30자인지, PC가 이번 로그인에 쓰려고 만든 값인지는 확인하지 않았습니다.

## 지문 센서는 켜졌는데 화면은 비었습니다

이제 사용자가 할 일은 센서에 손가락을 대는 겁니다. 정작 제가 만든 [시연 앱의 지문 화면](https://github.com/lattemariadb/android-app/blob/master/app/src/main/res/layout/activity_fingerprint.xml)에는 그걸 알려 줄 단서가 없었습니다. 시안에 있던 지문 아이콘을 빠뜨린 데다 손가락을 대 달라는 설명도 넣지 않았거든요. 카메라가 닫히고 나면 빈 화면이 보였습니다.

그 뒤에서 앱은 이미 지문을 기다리고 있었습니다. [`FingerPrintActivity`를 열면서](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintActivity.java#L46-L94) Android의 `FingerprintManager`를 가져오고, 기기에서 사용자 확인을 거쳐야 쓸 수 있는 키를 Android Keystore에 준비했습니다. `cipherInit()`이 성공하면 초기화한 암호화 객체를 `CryptoObject`로 감싸 `FingerPrintHandler`에 넘겼습니다.

[핸들러에서 지문 확인을 요청한 뒤](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L21-L56)에는 Android가 보내 주는 도움말과 오류 메시지를 화면에 표시했습니다. 지문이 일치하지 않을 때 보여 줄 ‘등록되지 않은 지문입니다.’라는 문구도 써 뒀습니다. 손가락을 댄 다음에 보여 줄 말은 다 준비해 놓고 그 전에 필요한 한마디를 빠뜨린 겁니다.

## 타이머가 1초 남았을 때 QR을 찍었다면

지문이 일치하면 [메인 화면을 다시 열고](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L50-L56) 처음의 두 줄을 띄웠습니다. 그런데 여기까지 오는 동안 스캔할 때 `qrId`에 담아 둔 문자열을 한 번도 꺼내 쓰지 않았습니다. 서버로 보낸 결과도 없어서 휴대폰에 ‘로그인 요청을 보냅니다.’가 떠 있는 동안에도 PC의 타이머는 계속 돌아갑니다.

가령 PC에 1초가 남았을 때 QR을 찍었다고 해 보죠. 손가락을 센서에 대기도 전에 화면이 바뀌고 새 QR이 뜹니다. 방금 사라진 코드를 찍었든 새로 뜬 코드를 찍었든, 같은 손가락을 대면 휴대폰은 똑같이 지문이 일치한다고 알려 줍니다.

PC까지 로그인하려면 휴대폰으로 어느 요청을 읽고 승인했는지 서버에 전달하고, 서버가 해당 PC에 그 결과를 돌려줘야 했습니다. 이 부분까지는 연결하지 못했습니다. 시연 앱의 마지막 안내를 제가 구현한 데까지만 다시 쓴다면 한 줄이면 충분합니다.

**“지문이 확인되었습니다.”**
