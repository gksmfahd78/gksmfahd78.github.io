---
title: "FIDO 해커톤 때 만든 안드로이드 로그인 앱"
kind: 대회 후기
home_event: FIDO 해커톤
description: "처음 그린 화면에는 기기 번호를 직접 적는 칸이 있었다. 시연할 때는 그 칸을 없애고 휴대폰으로 PC의 QR 코드를 찍게 했다."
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

2020년 FIDO 해커톤에 ‘라떼는 MariaDB’라는 팀으로 참가했다. 우리 팀 아이디어는 PC에서 시작한 로그인을 휴대폰에서 승인하자는 거였다. 내가 만든 [안드로이드 앱](https://github.com/lattemariadb/android-app)은 PC 화면의 QR 코드를 찍고, 휴대폰에 등록된 지문을 확인한 뒤 안내 문구를 띄우는 데까지 시연할 수 있었다.

처음에는 [앱 시안](https://github.com/lattemariadb/android-prototype) 맨 위에 기기 식별 번호를 적는 칸이 있었다. PC에 뜬 번호를 휴대폰으로 일일이 옮겨 적는 식이었다. 지문을 확인한 다음 화면에도 이 입력칸은 그대로 그려 뒀다.

[처음 그린 로그인 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8.png) · [지문 확인 후 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8%20%E2%80%93%20%EC%84%B1%EA%B3%B5.png)

## 번호를 입력하던 칸을 뺐다

시연 버전에서 ‘PC 로그인’을 누르면 바로 카메라가 열린다. 전에 번호를 적던 자리에 들어갈 값을 [PC 로그인 페이지](https://github.com/lattemariadb/web-app/blob/master/fido2/index.html)에 뜬 100×100픽셀짜리 QR 코드에서 읽어 오도록 바꿨다. QR 코드 안에 든 건 웹에서 영문 대소문자와 숫자를 섞어 만든 30자짜리 문자열이다. 나는 그걸 휴대폰에서 읽으려고 ZXing을 붙였다.

카메라에서 뒤로 가기를 누르면 스캔을 한 적이 없는데도 결과 객체가 넘어온다. 그 안의 `getContents()`만 `null`이다. 이 경우 ‘스캔 취소’라고 표시하고 메인 화면에 남겨 뒀다. 결과 객체 자체가 없는 경우에는 처리를 상위 클래스에 맡겼다. [`onActivityResult`](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/MainActivity.java#L40-L60)에 `null` 검사가 두 번 들어간 이유다.

스캔한 내용이 있으면 ‘스캔 완료’를 띄우고 지문 화면으로 넘어간다. 여기서 길이가 30자인지조차 확인하지 않아서 엉뚱한 QR 코드를 찍어도 아래 코드가 실행된다.

```java
variable.qrId = result.getContents();
Log.d("TEST", "qrId : " + variable.qrId);
//Todo FingerPrintActivity 시작
intent = new Intent(this, FingerPrintActivity.class);
startActivity(intent);
```

[처음 스캐너를 붙였을 때](https://github.com/lattemariadb/android-app/commit/4473160e9dbdadfa69f3bbec909a846fb83fb617)는 `qrId`만 저장하고 다음에 할 일을 주석으로 적어 뒀다. 나중에 그 밑에 지문 화면을 여는 두 줄을 추가했는데, `Todo`는 그대로 뒀다.

<details markdown="1">
<summary>웹에서 QR 코드를 만들고 안드로이드에서 지문 인증을 시작하기까지</summary>

웹에선 [요청마다 문자열을 만들고](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L50-L96) 그 값을 [QR 코드로 그렸다](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L80-L96).

메인 화면을 만들 때 `new IntentIntegrator(this)`로 스캐너를 준비했다. ZXing의 `CaptureActivity`와 앱의 `FingerPrintActivity`는 매니페스트에 둘 다 등록했다.

[지문 화면을 열면서](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintActivity.java#L46-L94) Android의 `FingerprintManager`를 가져오고 Android Keystore에 사용자 인증이 필요한 키를 준비했다. `cipherInit()`에 성공하면 초기화한 암호화 객체를 `CryptoObject`로 감싸 [지문 인증 핸들러](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L21-L56)에 넘겼다.

</details>

## 지문을 대기 전에는 화면에 아무것도 없었다

지문을 대고 나면 안내는 꽤 자세하다. 기기에서 보내는 도움말과 오류도 보여 주고, 지문이 맞지 않으면 ‘등록되지 않은 지문입니다.’라고 띄운다. 정작 손가락을 대야 하는 순간에는 화면이 비어 있다.

[레이아웃 파일](https://github.com/lattemariadb/android-app/blob/master/app/src/main/res/layout/activity_fingerprint.xml)을 열어 보니 화면을 꽉 채운 `ConstraintLayout` 하나가 전부였다. 시안에서 기기 번호 입력칸을 빼도 됐던 건 QR 코드로 대신할 수 있어서였다. 같이 빠진 지문 아이콘은 대신할 게 없었다.

시연 화면을 다시 만든다면 ‘센서에 손가락을 대 주세요’부터 적겠다. 앱은 이미 지문을 기다리는데, 처음 쓰는 사람은 스캔을 마치고 왜 빈 화면이 떴는지 알 길이 없다.

지문이 맞으면 메인 화면으로 돌아와 [이 안내](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L50-L56)를 띄웠다.

> 지문이 확인되었습니다.<br>
> 로그인 요청을 보냅니다.

## 휴대폰에 남은 `qrId`

‘로그인 요청을 보냅니다’까지 구현하고 [커밋 메시지](https://github.com/lattemariadb/android-app/commit/2587f3b79e8be2eb43a6f6a73160ee4a83c10298)에 ‘프로토타입 완성(기능 구현 완료)’이라고 썼다. 지금 보면 마지막 문구가 한발 앞서갔다. 지문을 확인한 뒤에 카메라로 읽어 둔 `qrId`를 한 번도 꺼내 쓰지 않는다. 어떤 PC의 로그인 요청을 승인했는지 서버로 보내거나, 그 결과로 PC를 로그인시키는 데까지는 연결하지 못했다.

이어서 만든다면 [PC의 60초 타이머](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L21-L41)가 1초 남았을 때 QR 코드를 찍어 보고 싶다. 시간이 다 되거나 ‘QRcode 재요청’을 누르면 PC에 새 코드가 뜬다. 휴대폰을 내려다보고 지문을 대는 사이에도 벌어질 수 있는 일이다.

그때 휴대폰의 `qrId`는 이미 PC에서 사라진 코드다. 내 지문이 맞더라도 새로 뜬 로그인 요청까지 승인돼서는 안 된다.
