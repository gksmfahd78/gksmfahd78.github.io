---
title: FIDO 해커톤에서 만든 QR 로그인 앱을 다시 열어 봤다
kind: 대회 후기
description: PC의 QR 코드를 스캔하고 지문을 대면 ‘로그인 요청을 보냅니다’가 떴다. 그때 내가 만든 안드로이드 앱은 거기서 멈췄다.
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

2020년 FIDO 해커톤에 ‘라떼는 MariaDB’ 팀으로 참가했다. PC에 뜬 QR 코드를 스마트폰으로 찍고 지문으로 로그인을 승인하는 게 우리 팀의 아이디어였다. 나는 [안드로이드 앱](https://github.com/lattemariadb/android-app)을 맡았다.

시연 버전에 이런 [커밋 메시지](https://github.com/lattemariadb/android-app/commit/2587f3b79e8be2eb43a6f6a73160ee4a83c10298)를 남겼다.

> 프로토타입 완성(기능 구현 완료)

그때 완성한 범위를 지금 다시 적으라면 ‘휴대폰에서 QR 코드를 읽고 등록된 지문을 확인하는 데까지’라고 쓰겠다. 앱에는 로그인 요청을 보낸다고 나오는데, PC 쪽에선 아무리 기다려도 로그인이 안 된다. 서버로 요청을 보내는 부분이 빠져 있다.

## 시안에 있던 번호 입력칸

[처음 그린 화면](https://github.com/lattemariadb/android-prototype)을 보면 [로그인 전](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8.png)에도 [지문 확인 후](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8%20%E2%80%93%20%EC%84%B1%EA%B3%B5.png)에도 위쪽에 기기 식별 번호를 적는 칸이 있다. PC에 뜬 번호를 보고 휴대폰에 옮겨 적는 방식이었다.

시연 버전에서는 이 입력칸을 없앴다. [PC 로그인 페이지](https://github.com/lattemariadb/web-app/blob/master/fido2/index.html)를 열면 [영문 대소문자와 숫자를 섞은 30자짜리 문자열](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L50-L96)이 생긴다. 웹에서는 이 값을 [100×100픽셀짜리 QR 코드](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L80-L96)로 그려 주고 앱에서는 ZXing으로 읽었다. 휴대폰에선 ‘PC 로그인’을 누르면 바로 카메라가 열렸다.

[처음 작성한 코드](https://github.com/lattemariadb/android-app/commit/4473160e9dbdadfa69f3bbec909a846fb83fb617)엔 스캔한 값을 저장하는 부분까지만 있고, 지문 화면을 띄울 자리에 `Todo`를 적어 뒀다. 그 자리를 나중에 이렇게 채웠다.

```java
variable.qrId = result.getContents();
Log.d("TEST", "qrId : " + variable.qrId);
//Todo FingerPrintActivity 시작
intent = new Intent(this, FingerPrintActivity.class);
startActivity(intent);
```

지문 화면을 여는 코드 바로 위에 그때 달아 둔 주석이 아직도 있다.

## 스캔을 취소한 경우

카메라에서 뒤로 가기를 누르면 ZXing이 결과 객체를 돌려준다. 객체는 있는데 `getContents()`만 `null`이다. [`onActivityResult`](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/MainActivity.java#L40-L60)에 `null` 검사가 두 번 들어간 게 이 때문이다.

결과 객체 자체가 없으면 상위 클래스에 처리를 넘겼다. 객체가 있고 내용만 비었으면 ‘스캔 취소’를 띄우고 메인 화면에 남는다. 나머지는 ‘스캔 완료’로 처리해서 앞의 코드가 실행된다. 스캐너는 메인 화면을 만들 때 `new IntentIntegrator(this)`로 준비해 뒀고, ZXing의 `CaptureActivity`와 앱의 `FingerPrintActivity`는 둘 다 매니페스트에 등록했다.

여기서 확인한 건 스캔한 값이 있느냐뿐이다. 30자라는 조건조차 안 걸어 둬서 PC 로그인과 상관없는 QR을 읽어도 지문 화면이 열린다.

## 지문을 기다리는 빈 화면

다시 보면서 제일 아쉬운 건 [지문 화면의 레이아웃](https://github.com/lattemariadb/android-app/blob/master/app/src/main/res/layout/activity_fingerprint.xml)이다. 화면을 꽉 채운 `ConstraintLayout` 안에 아무것도 없다. 시안에는 지문 아이콘이라도 있었는데 앱에는 ‘센서에 손가락을 대 주세요’라는 말 한 줄이 없다.

이때 앱은 이미 지문을 기다리고 있다. [화면이 열릴 때](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintActivity.java#L46-L94) Android의 `FingerprintManager`를 가져오고 Android Keystore에 사용자 인증이 필요한 키를 준비했다. `cipherInit()`이 성공하면 초기화한 암호화 객체를 `CryptoObject`로 감싸서 [지문 인증 핸들러](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L21-L56)에 넘겼다.

손가락을 대고 나면 오히려 안내가 잘 나온다. 기기에서 보내는 도움말과 오류 메시지도 표시하고 지문이 일치하지 않으면 ‘등록되지 않은 지문입니다.’라고 알려 준다. 성공했을 때는 메인 화면을 다시 열고 [이 문구를 띄웠다](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L50-L56).

> 지문이 확인되었습니다.<br>
> 로그인 요청을 보냅니다.

## `qrId`를 저장하고 다시 꺼내지 않았다

PC 화면에는 [60초 타이머](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L21-L41)가 있다. 시간이 다 되거나 ‘QRcode 재요청’을 누르면 페이지를 새로 불러와 다른 QR 코드를 만든다. 타이머가 1초 남았을 때 스캔하면 지문을 대는 사이에 PC 쪽 코드가 바뀔 수도 있다.

그런데 지문 인증에 성공한 쪽에서는 아까 저장한 `qrId`를 한 번도 읽지 않는다. PC에서 코드가 이미 바뀌었든 아직 그대로든 앱에 뜨는 안내는 같다.

남은 일은 휴대폰에서 어떤 요청을 승인했는지 서버에 보내고, 그 요청을 띄운 PC에 결과를 돌려주는 부분이다. 이어서 만든다면 타이머가 1초 남았을 때 QR을 찍고, PC에 새 코드가 뜬 다음에 손가락을 대 볼 것 같다. 이때 휴대폰에서 지문이 확인돼도 새로 뜬 요청까지 승인되면 안 된다.
