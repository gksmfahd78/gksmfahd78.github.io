---
title: FIDO 해커톤, PC의 QR 코드에서 휴대폰 지문 확인까지
kind: 대회 후기
description: 라떼는 MariaDB 팀이 만든 PC 로그인 시연 앱에서 기기 번호를 입력하던 과정을 QR 스캔으로 바꿨습니다.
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

2020년 FIDO 해커톤에서 저희 **라떼는 MariaDB** 팀은 PC에서 시작한 로그인을 휴대폰으로 확인하는 서비스를 기획했습니다. PC에 표시된 기기 번호를 휴대폰에 옮겨 적는 과정을 줄이고, 사용자가 익숙한 휴대폰 지문 센서로 요청을 확인할 수 있게 하는 것이 목표였습니다.

팀은 [PC 로그인 화면](https://github.com/lattemariadb/web-app/blob/master/fido2/index.html), [모바일 화면 시안](https://github.com/lattemariadb/android-prototype), [Android 시연 앱](https://github.com/lattemariadb/android-app)을 만들었습니다. 저는 Android에서 QR 코드를 읽고 그 결과를 지문 확인 화면에 연결했습니다. 시연은 기기에서 지문을 확인하고 결과를 안내하는 단계까지 구현했습니다.

## 두 화면에서 한 번의 요청을 따라가기

PC의 로그인 버튼을 누르면 [웹 페이지](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L50-L96)가 영문자와 숫자로 30자 문자열을 만들고 QR 코드로 보여 줍니다. 옆에는 [60초부터 시작하는 타이머](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L21-L41)가 있습니다. 시간이 다 되거나 사용자가 다시 요청하면 페이지를 새로 불러와 코드를 다시 만듭니다.

휴대폰으로 그 코드를 읽고 등록한 손가락을 센서에 대면 앱에 두 줄이 뜹니다.

> 지문이 확인되었습니다.
>
> 로그인 요청을 보냅니다.

첫 줄을 읽으면 손가락을 떼고, 두 번째 줄을 읽으면 PC를 쳐다보게 됩니다. 그렇다면 PC 화면은 언제 바뀔까요? 당시 시안과 두 번의 커밋을 따라가 보면 이 두 문장 사이에 어떤 작업이 남았는지 알 수 있습니다.

## 화면 시안에서 사라진 입력칸

[처음 그린 로그인 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8.png)에는 기기 식별 번호를 적는 칸이 있었습니다. [지문이 일치한 화면](https://github.com/lattemariadb/android-prototype/blob/master/s10%20%E2%80%93%20%EB%A1%9C%EA%B7%B8%EC%9D%B8%20%E2%80%93%20%EC%84%B1%EA%B3%B5.png)에도 그 칸은 그대로 남아 있습니다. 지문을 확인해도 어떤 PC에서 시작한 요청인지 휴대폰에 알려 줘야 했기 때문입니다.

시연 앱을 만들 때는 사용자가 번호를 읽고 옮겨 적는 단계를 카메라에 맡겼습니다. 팀의 [PC 쪽 로그인 페이지](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp#L80-L96)는 전달할 문자열을 `makeCode`에 넘겨 가로세로 100픽셀짜리 QR 코드를 그립니다. 휴대폰의 **PC 로그인** 버튼을 누르면 ZXing이 카메라를 열어 그 문자열을 읽습니다.

여기서 알아야 할 건 두 가지였습니다. 어느 PC에서 시작한 요청인지, 그리고 휴대폰에 등록된 지문과 지금 댄 손가락이 일치하는지입니다. 이 둘을 확인하는 화면은 따로 만들었고, 다음 작업은 순서를 정해 연결하는 일이었습니다.

## 두 커밋 사이에 채운 세 줄

[스캔과 지문 처리 코드를 추가한 커밋](https://github.com/lattemariadb/android-app/commit/4473160e9dbdadfa69f3bbec909a846fb83fb617)의 `MainActivity`를 보면 카메라를 여는 버튼과 결과를 받는 함수가 있습니다. 그런데 스캐너 변수는 선언만 돼 있었고, 스캔한 값을 저장한 줄 아래에는 지문 화면을 시작하라는 `Todo`가 남아 있었습니다.

[시연 버전을 완성한 커밋](https://github.com/lattemariadb/android-app/commit/2587f3b79e8be2eb43a6f6a73160ee4a83c10298)에서 서로 다른 두 위치에 다음 세 줄을 넣었습니다. 위치를 설명하는 주석은 여기에 덧붙였습니다.

```java
// 메인 화면을 만들 때
qrScan = new IntentIntegrator(this);

// 스캔으로 값을 얻었을 때
intent = new Intent(this, FingerPrintActivity.class);
startActivity(intent);
```

첫 줄은 버튼을 누르기 전에 실행해야 합니다. 마지막 두 줄은 카메라를 닫고 값까지 받은 뒤에 실행해야 합니다. 이 셋을 버튼 안에 한꺼번에 두면 휴대폰을 QR 코드에 가져다 대기도 전에 지문 화면으로 넘어갈 수 있습니다.

같은 커밋에서 앱의 화면 목록인 `AndroidManifest.xml`에 카메라를 담당하는 `CaptureActivity`와 지문 확인용 `FingerPrintActivity`도 등록했습니다. 한쪽은 라이브러리에서 제공하는 화면이고, 다른 한쪽은 제가 만든 화면입니다.

## 스캔을 취소해도 결과 함수는 호출된다

앱으로 돌아온 뒤에는 [`onActivityResult`](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/MainActivity.java#L40-L60) 한 곳에서 세 가지 경우를 처리했습니다. 스캔 결과 자체가 없는 경우와, 결과는 있어도 내용이 비어 있는 경우를 구분하는 게 핵심입니다.

| ZXing이 돌려준 값 | 다음 동작 |
| --- | --- |
| 결과 객체가 없음 | 상위 화면의 기본 처리에 넘김 |
| 객체가 있지만 내용은 `null` | ‘스캔 취소’를 띄우고 메인 화면에 머묾 |
| 읽은 문자열이 있음 | `qrId`에 저장하고 지문 화면을 엶 |

예를 들어 카메라를 열었다가 뒤로 가기를 누른 사람에게 지문을 요구하면 이상합니다. 반대로 테스트용 문자열이 든 QR 코드를 비추면 ‘스캔 완료’ 안내와 함께 다음 화면으로 가야 합니다. 두 경우 모두 같은 메인 화면으로 돌아오지만, **사용자가 스캔을 마쳤다는 근거는 읽어 온 값**에 있습니다.

## 지문 화면을 여는 일과 센서를 켜는 일

[지문 화면의 시작 코드](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintActivity.java#L46-L62)는 Android의 `FingerprintManager`를 가져옵니다. 이어서 Android Keystore에 키를 준비하고, 키를 사용하려면 기기에서 사용자를 확인하도록 설정합니다. 이때 쓰던 Android API 기준의 흐름입니다.

`cipherInit()`이 성공하면 준비한 객체를 `CryptoObject`로 감싸서 `FingerPrintHandler`에 넘깁니다. [핸들러가 인증을 시작](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L21-L56)하면 이제 앱은 운영체제가 결과를 알려 주길 기다립니다. 지문이 맞지 않으면 ‘등록되지 않은 지문입니다’라고 띄우고, 센서가 도움말이나 오류를 보내면 그 문구를 보여 줍니다. 성공하면 메인 화면을 다시 엽니다.

코드를 다시 읽으면서 눈에 띈 건 대기 중의 화면입니다. [시연 앱의 레이아웃](https://github.com/lattemariadb/android-app/blob/master/app/src/main/res/layout/activity_fingerprint.xml)은 안쪽이 비어 있습니다. 시안에 있던 지문 아이콘도, 손가락을 어디에 대야 하는지 알려 주는 설명도 없습니다. 센서가 기다리는 동안 사용자는 화면만 보고 앱이 다음 입력을 기다리는지 알기 어렵습니다.

## 마지막 안내에서 확인할 수 있었던 것

PC 앞에서 이 앱을 시연한다면 카메라를 취소해 보고, 코드를 읽은 뒤에는 등록되지 않은 손가락과 등록한 손가락을 차례로 대 볼 수 있습니다. 앞의 두 경우에는 다음 단계로 넘어가지 않아야 하고, 마지막 경우에만 메인 화면에서 지문 확인 안내를 볼 수 있어야 합니다.

PC 쪽도 확인하려면 질문을 하나 더 해야 합니다. **처음 QR에 담겨 있던 값은 지문 확인 뒤 어디로 갔을까요?**

[성공 처리 함수](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L50-L56)는 메인 화면을 열고 안내 문구를 표시하는 데서 끝납니다. 여기서 `qrId`를 다시 꺼내 서버에 요청을 보내거나 PC 로그인 상태를 바꾸는 과정은 구현하지 않았습니다. 두 번째 커밋에서 마지막 안내에 “로그인 요청을 보냅니다”가 추가됐지만, 그 문장을 띄운 것만으로 PC에 요청이 도착하지는 않습니다.

다시 만든다면 이 마지막 두 줄을 서로 다른 화면에 놓겠습니다. 휴대폰에서는 ‘지문을 확인했습니다’까지만 알리고, 실제로 로그인이 끝났다는 결과는 요청을 시작한 PC에서 보여 주는 겁니다. 처음 시안에서 두 장으로 분리했던 화면이 왜 필요했는지, 코드를 따라가 보고 나니 더 분명해졌습니다.
