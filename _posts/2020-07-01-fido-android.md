---
title: FIDO 해커톤, PC의 QR 코드에서 휴대폰 지문 확인까지
kind: 대회 후기
description: 라떼는 MariaDB 팀의 Android 시연 앱에서 기기 번호 입력을 QR 스캔으로 바꾸고 지문 확인 화면까지 연결했습니다.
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

2020년 FIDO 해커톤에서 저희 **라떼는 MariaDB** 팀은 PC 로그인 요청을 휴대폰으로 승인하는 서비스를 기획했습니다. 저는 [Android 시연 앱](https://github.com/lattemariadb/android-app)에서 PC의 QR 코드를 스캔한 뒤 휴대폰으로 지문을 확인하는 과정까지 구현했습니다. 지문 확인 결과를 서버로 보내 PC 로그인을 마치는 단계는 남아 있었어요.

시연 앱으로 [PC 로그인 화면](https://github.com/lattemariadb/web-app/blob/master/fido2/index.html)의 QR 코드를 읽고 지문을 확인하면 휴대폰에는 이런 안내가 떴습니다.

> 지문이 확인되었습니다.
>
> 로그인 요청을 보냅니다.

두 번째 줄은 저희가 계획했던 다음 단계를 미리 적어 둔 셈입니다.

## 기기 번호를 적던 칸이 사라진 이유

[모바일 화면을 처음 설계할 때](https://github.com/lattemariadb/android-prototype)는 PC에 뜬 기기 식별 번호를 사용자가 휴대폰에 옮겨 적는 방식이었습니다. [로그인 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8.png)과 [지문 확인이 끝난 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8%20%E2%80%93%20%EC%84%B1%EA%B3%B5.png)에 모두 기기 번호 입력칸을 뒀어요.

시연 앱에서는 카메라로 QR 코드를 읽도록 바꿨습니다. QR에 담을 값은 같은 PC에서도 [로그인 페이지](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L50-L96)를 열 때마다 새로 만들었어요. 영문 대소문자와 숫자를 섞은 30자 문자열을 [`makeCode`](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L80-L96)에 넘겨 가로세로 100픽셀짜리 QR 코드를 그립니다.

코드 옆에는 [60초부터 시작하는 타이머](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L21-L41)가 있습니다. 시간이 다 되거나 사용자가 ‘QRcode 재요청’을 누르면 페이지를 다시 불러오면서 문자열도 바뀝니다. 휴대폰의 **PC 로그인** 버튼을 누르면 ZXing이 카메라를 열어 그때 화면에 떠 있는 값을 읽습니다.

## 카메라를 열 때와 스캔을 마쳤을 때

[처음에는](https://github.com/lattemariadb/android-app/commit/4473160e9dbdadfa69f3bbec909a846fb83fb617) `MainActivity`에 로그인 버튼을 눌렀을 때 실행할 코드와 스캔 결과를 받아 저장하는 함수를 작성했습니다. 스캐너는 변수만 선언해 둔 상태였고, 스캔 뒤 지문 화면을 여는 일은 `Todo`로 남겨 뒀습니다.

[스캐너와 지문 화면을 연결할 때](https://github.com/lattemariadb/android-app/commit/2587f3b79e8be2eb43a6f6a73160ee4a83c10298)는 두 작업의 실행 시점을 나눴습니다. 메인 화면이 열리면 스캐너를 준비해 두고, QR 코드에서 값을 읽었을 때만 지문 화면을 띄웠어요.

```java
// 메인 화면을 만들 때
qrScan = new IntentIntegrator(this);

// 스캔으로 값을 얻었을 때
intent = new Intent(this, FingerPrintActivity.class);
startActivity(intent);
```

사용자가 카메라를 열었다가 아무것도 찍지 않고 뒤로 가기를 누를 수도 있습니다. 그래서 지문 화면을 여는 두 줄은 스캔 결과가 돌아오는 [`onActivityResult`](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/MainActivity.java#L40-L60) 안에 넣었습니다.

Android가 두 화면을 열 수 있도록 `AndroidManifest.xml`에 ZXing의 `CaptureActivity`와 제가 만든 `FingerPrintActivity`도 등록했습니다.

## 취소하고 돌아오면 지문을 묻지 않습니다

`onActivityResult`에서는 먼저 ZXing에 결과 해석을 맡깁니다. 결과 객체를 받았다고 해서 스캔이 끝난 건 아니에요. 그 안에 읽어 온 값이 있는지 한 번 더 확인해야 합니다.

| ZXing이 돌려준 값 | 다음 동작 |
| --- | --- |
| 결과 객체가 없음 | 상위 클래스의 기본 처리에 넘김 |
| 객체가 있지만 내용이 `null` | ‘스캔 취소’를 띄우고 메인 화면에 머묾 |
| 내용이 `null`이 아님 | ‘스캔 완료’를 띄우고 값을 `qrId`에 저장한 뒤 지문 화면을 엶 |

앱은 `result.getContents()`가 `null`인지만 검사했습니다. 테스트용 문자열을 담은 QR을 비춰도 지문 화면이 열리는 셈이죠. 30자짜리 값인지, 지금 PC에 떠 있는 코드와 일치하는지 확인하는 절차는 없었습니다.

## 지문을 기다리는 빈 화면

[지문 화면을 열 때](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintActivity.java#L46-L94) Android의 `FingerprintManager`를 가져오고 Android Keystore에 키를 준비했습니다. 키를 쓰려면 기기에서 사용자를 확인하도록 설정했어요. `cipherInit()`이 성공하면 준비한 객체를 `CryptoObject`로 감싸 `FingerPrintHandler`에 넘겼습니다.

[핸들러가 지문 확인을 요청하면](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L21-L56) 운영체제가 결과를 알려 줄 때까지 기다립니다. 지문이 일치하지 않으면 ‘등록되지 않은 지문입니다.’를 띄우고, 센서에서 도움말이나 오류가 오면 해당 문구를 보여 줬습니다.

여기서 한 가지 빠뜨린 게 있습니다. [시연 앱의 지문 화면](https://github.com/lattemariadb/android-app/blob/master/app/src/main/res/layout/activity_fingerprint.xml)에는 시안에 그려 둔 지문 아이콘도, 센서에 손가락을 대라는 안내도 없었어요. 스캔이 끝난 직후, 앱은 지문을 기다리는데 사용자는 빈 화면만 보는 셈입니다.

## 스캔한 값은 지문 확인 뒤 어디로 갔을까

지문이 일치하면 [메인 화면으로 돌아가](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L50-L56) ‘지문이 확인되었습니다. 로그인 요청을 보냅니다.’라는 안내를 띄웠습니다. 앞에서 스캔한 값은 `qrId`에 저장했지만 이 단계에서 그 값을 다시 꺼내거나 서버로 보내지는 않았습니다. 그래서 휴대폰에 안내가 뜬 뒤에도 PC에는 QR 코드와 타이머가 계속 보였습니다.

지금 시연 화면을 손본다면 빈 화면에 ‘지문 센서에 손가락을 대 주세요’를 넣고, 성공했을 때는 ‘지문이 확인되었습니다’까지만 띄우겠습니다. PC 로그인을 승인하려면 휴대폰의 확인 결과가 어느 요청에 대한 것인지 서버에서 확인하고 그 결과를 PC에 돌려주는 작업이 더 필요합니다.
