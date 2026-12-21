---
title: 지문을 확인하면 PC 로그인도 끝난 걸까?
kind: 대회 후기
description: 2020 FIDO 해커톤에서 QR 스캔과 지문 확인을 연결한 시연 앱의 마지막 안내를 돌아봤습니다.
cover: /assets/diary/fido.webp
alt: QR 코드가 보이는 모니터 옆에서 지문 표시가 뜬 휴대폰을 든 검은 고양이
repo: lattemariadb/android-app
tags:
- FIDO 해커톤
- Android
- Java
- ZXing
date_label: 시연 버전 커밋일
written: '2026-12-21'
---

“지문이 확인되었습니다. 로그인 요청을 보냅니다.”

2020년 FIDO 해커톤 때 만든 Android 앱에서 마지막으로 뜨는 문구입니다. 휴대폰에서 이 안내를 본 사람이 다음으로 쳐다볼 곳은 아마 PC 화면일 겁니다. 과연 그 화면도 바뀌었을까요?

## 키보드에서 카메라로

저희 팀 ‘라떼는 MariaDB’의 [초기 화면 시안](https://github.com/lattemariadb/android-prototype)에는 기기 식별 번호를 직접 입력하는 칸이 있었습니다. PC에 뜬 번호를 읽고, 휴대폰으로 옮겨 적고, 두 화면을 번갈아 보며 맞게 썼는지 확인하는 방식입니다.

제가 맡은 Android 앱에서는 **PC 로그인**을 누르면 카메라가 열립니다. [PC 화면의 QR 코드](https://github.com/lattemariadb/web-app/blob/master/fido2/send_num_1.jsp)를 카메라에 비추면 ZXing이 값을 읽어 줍니다. 이때 앱이 다음 화면으로 넘어가는 조건을 어디에 둘지가 중요했습니다.

## 뒤로 가기를 누른 사람도 메인 화면으로 돌아온다

카메라를 열었다가 그냥 닫아도 앱에 결과가 돌아옵니다. 스캔을 끝낸 사람과 취소한 사람이 같은 함수를 거치는 셈입니다.

[스캔 결과를 받는 곳](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/MainActivity.java#L31-L56)에서 먼저 읽은 값이 있는지 확인했습니다. 값이 없으면 ‘스캔 취소’라는 안내를 띄우고 그대로 멈춥니다. 값이 있으면 `qrId`에 담아 두고 지문 확인 화면을 엽니다. QR 코드를 읽기도 전에 손가락을 대라는 화면을 만날 일은 없습니다.

## 마지막 두 문장 사이

등록된 지문과 다르면 ‘등록되지 않은 지문입니다’라는 안내가 뜹니다. [지문이 일치했을 때 실행되는 코드](https://github.com/lattemariadb/android-app/blob/master/app/src/main/java/com/dt/lattedb/fido/FingerPrintHandler.java#L43-L56)는 메인 화면을 다시 열고 글 첫머리의 두 문장을 보여 줍니다.

첫 문장은 그때 휴대폰에서 확인한 사실입니다. 두 번째 문장은 시연에서 보여 주려던 다음 동작이었습니다. 이 버전의 앱에는 서버로 요청을 보내거나 PC에 로그인 세션을 만드는 코드가 없어 PC 화면은 그대로입니다.

지금 다시 시연한다면 마지막 안내는 ‘휴대폰에서 지문을 확인했습니다’에서 끊고 싶습니다. ‘로그인 완료’는 PC에서 실제로 로그인한 화면을 보여 줄 수 있을 때 쓰는 편이 자연스럽습니다.
