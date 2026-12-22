---
title: FIDO 해커톤에서 만든 Android 앱, QR을 읽고 지문을 확인하기까지
kind: 대회 후기
description: PC에 뜬 기기 번호를 옮겨 적는 대신 QR 코드를 스캔하도록 만들었습니다. 지문을 확인한 뒤에도 PC에 로그인하려면 스캔한 값과 확인 결과를 연결하는 작업이 남아 있었습니다.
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

2020년 FIDO 해커톤에서 저희 **라떼는 MariaDB** 팀은 PC 로그인을 휴대폰으로 승인하는 서비스를 기획했습니다. 제가 맡은 [Android 시연 앱](https://github.com/lattemariadb/android-app)에서는 QR 스캔 결과에 문자열이 들어왔을 때만 지문 확인 화면을 열었습니다. 휴대폰에 등록된 지문을 확인하는 데까지 구현했고, 그 결과를 서버로 보내 PC 로그인을 마치는 단계는 남겨 뒀습니다.

시연 앱에서 지문 확인에 성공하면 제가 넣어 둔 안내가 두 줄 뜹니다.

> 지문이 확인되었습니다.
>
> 로그인 요청을 보냅니다.

첫 줄의 결과는 Android가 알려 줬습니다. 두 번째 줄에 적은 일을 하려면 앞서 카메라로 읽어 둔 값이 다시 필요했습니다.

## 기기 번호 입력칸을 카메라로 바꾼 과정

처음 [모바일 화면을 설계할 때](https://github.com/lattemariadb/android-prototype)는 사용자가 PC에서 기기 식별 번호를 읽고 휴대폰에 옮겨 적는 순서였습니다. [로그인을 시작하는 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8.png)에도, [지문이 일치한 뒤의 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8%20%E2%80%93%20%EC%84%B1%EA%B3%B5.png)에도 같은 자리에 번호 입력칸이 있습니다.

시연용으로 만든 [PC 로그인 화면](https://github.com/lattemariadb/web-app/blob/master/fido2/index.html)에선 같은 컴퓨터로 다시 시도해도 매번 다른 값이 뜹니다. [로그인 페이지를 열 때마다](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L50-L96) 영문 대소문자와 숫자를 섞어 30자짜리 문자열을 만들고 [`makeCode`](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L80-L96)에 넘겨 가로세로 100픽셀짜리 QR 코드로 그렸습니다.

QR 옆에선 [60초 타이머](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L21-L41)가 돌아갑니다. 0초가 되거나 사용자가 ‘QRcode 재요청’을 누르면 페이지를 다시 불러와 새 문자열로 코드를 그립니다. 이 30자를 옮겨 적는 일을 휴대폰 카메라에 맡겼습니다. 앱에서 **PC 로그인**을 누르고 화면에 뜬 QR을 비추면 ZXing이 문자열을 읽어 줍니다.

## 로그인 버튼은 카메라만 엽니다

제가 [처음 `MainActivity`에 작성한 부분](https://github.com/lattemariadb/android-app/commit/4473160e9dbdadfa69f3bbec909a846fb83fb617)은 로그인 버튼을 눌렀을 때 실행할 코드와 스캔 결과를 받아 저장하는 함수였습니다. 스캐너는 변수만 선언했고, 그 결과로 지문 화면을 여는 부분은 `Todo`로 남겨 뒀습니다.

두 화면을 이을 때 고려한 동작은 뒤로 가기였습니다. 카메라를 띄운 사용자는 QR을 찍을 수도 있고, 아무것도 찍지 않고 돌아올 수도 있습니다. 버튼을 누른 시점에는 둘을 구분할 수 없습니다.

그래서 [스캐너를 준비하는 곳과 지문 화면을 여는 곳](https://github.com/lattemariadb/android-app/commit/2587f3b79e8be2eb43a6f6a73160ee4a83c10298)을 나눴습니다. 아래 첫 줄은 메인 화면을 만들 때 실행합니다. 뒤의 두 줄은 카메라에서 결과가 돌아올 때까지 미뤘습니다.

```java
// 메인 화면을 만들 때
qrScan = new IntentIntegrator(this);

// 스캔으로 값을 얻었을 때
intent = new Intent(this, FingerPrintActivity.class);
startActivity(intent);
```

스캔에 쓰는 ZXing의 `CaptureActivity`와 제가 만든 `FingerPrintActivity`는 둘 다 `AndroidManifest.xml`에 등록했습니다.

## 스캔을 취소해도 결과가 돌아옵니다

카메라가 닫히면 [`onActivityResult`](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/MainActivity.java#L40-L60)에서 ZXing에 결과를 해석해 달라고 합니다. 여기서는 `null`을 두 번 확인했습니다. 결과 객체 자체가 없을 때와, 객체는 생겼는데 그 안에 읽은 내용이 없을 때 앱이 할 일이 다릅니다.

| ZXing이 돌려준 값 | 다음 동작 |
| --- | --- |
| 결과 객체가 없음 | 상위 클래스의 기본 처리에 넘김 |
| 객체가 있지만 내용이 `null` | ‘스캔 취소’를 띄우고 메인 화면에 머묾 |
| 내용이 `null`이 아님 | ‘스캔 완료’를 띄우고 값을 `qrId`에 저장한 뒤 지문 화면을 엶 |

예를 들어 카메라를 열었다가 바로 뒤로 가면 두 번째 경우입니다. ‘스캔 취소’만 띄우고 끝냅니다. PC의 QR을 읽었다면 세 번째 경우로 들어가 `result.getContents()`를 `qrId`에 넣고 지문을 묻습니다.

이때 제가 확인한 조건은 `result.getContents() != null`까지였습니다. 테스트용 문자열을 넣은 QR도 일단 읽히면 같은 화면으로 넘어갑니다. 스캔한 문자열이 30자인지, PC가 이번 로그인에 사용한 값인지 검사하는 과정은 넣지 않았습니다.

## 지문을 기다리는 동안 비어 있던 화면

[`FingerPrintActivity`를 열면서](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintActivity.java#L46-L94) Android의 `FingerprintManager`를 가져오고 Android Keystore에 키를 준비했습니다. 기기에서 사용자 확인을 거쳐야 키를 쓸 수 있게 설정했습니다. `cipherInit()`이 성공하면 초기화한 암호화 객체를 `CryptoObject`로 감싸 `FingerPrintHandler`에 넘겼습니다.

[핸들러에서 지문 확인을 요청한 뒤](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L21-L56)부터는 Android가 알려 주는 결과에 맞춰 안내했습니다. 지문이 일치하지 않으면 ‘등록되지 않은 지문입니다.’를 띄우고, 센서에서 도움말이나 오류 메시지를 보내면 해당 내용을 보여 줬습니다.

정작 첫 안내가 필요했던 때는 스캔을 마친 직후였습니다. [시연 앱의 지문 화면](https://github.com/lattemariadb/android-app/blob/master/app/src/main/res/layout/activity_fingerprint.xml)을 만들면서 시안에 있던 지문 아이콘을 빠뜨렸고, 센서에 손가락을 대라는 안내도 넣지 않았습니다. 카메라가 닫히면 앱은 이미 지문을 기다리고 있는데 사용자 눈에는 빈 화면만 보이는 상태였습니다.

## ‘로그인 요청을 보냅니다’에 남은 일

지문이 일치하면 [메인 화면을 다시 열고](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L50-L56) 처음의 두 줄을 띄웠습니다. 스캔할 때 `qrId`에 넣어 둔 값은 여기서 한 번도 꺼내 쓰지 않았습니다. 서버에 전달한 결과도 없으니 휴대폰에서 성공 안내를 읽는 동안에도 PC에서는 QR 옆의 초가 계속 줄어듭니다.

가령 타이머가 1초 남았을 때 QR을 읽고 손가락을 대는 사이에 PC가 새 코드를 그렸다고 해 보겠습니다. 이전 QR을 찍었든 방금 뜬 QR을 찍었든 휴대폰은 같은 지문에 똑같이 성공을 알려 줍니다. 어느 쪽 로그인을 승인할지는 그 결과만으로 정할 수 없습니다.

PC 로그인을 완성하려면 휴대폰에서 어떤 요청을 확인했는지 서버가 알아야 하고, 그 요청에 대한 승인 결과를 해당 PC에 돌려줘야 합니다. 제가 만든 시연 앱에서 실제로 마친 일을 가장 정확히 알린 건 첫 줄이었습니다. **“지문이 확인되었습니다.”**
