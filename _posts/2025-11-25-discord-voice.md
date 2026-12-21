---
title: 디스코드 봇의 첫 음절부터 음량 낮추기
kind: 개발 노트
description: 음량을 조절하는 순간부터 임시 MP3 파일을 지울 때까지, Discord TTS가 한 문장을 읽는 순서를 살펴봤습니다.
cover: /assets/diary/speech.webp
alt: 마이크와 음향 장비가 놓인 방에서 소리를 듣는 검은 고양이
repo: gksmfahd78/discord-tts
tags:
- Discord TTS
- Python
- FFmpeg
- asyncio
date_label: 커밋일
written: '2026-12-21'
---

디스코드 봇이 짧게 `Hello` 한마디를 읽습니다. 음량을 낮추려고 `volume=0.5`를 넘겼다면 첫 음절부터 그 설정이 적용돼야 합니다. 그런데 제가 만든 Discord TTS의 첫 버전은 재생을 시작한 다음에야 음량을 바꾸고 있었습니다.

## 첫 소리가 나기 전에

첫 버전에서는 FFmpeg가 만든 오디오 소스를 곧바로 `voice_client.play()`에 넘겼습니다. 그 뒤에 재생 중인 소스를 꺼내 음량을 조절했습니다. 이미 읽어 간 소리에는 새 설정을 적용할 수 없는 순서였습니다.

[0.2.0으로 바꾸면서](https://github.com/gksmfahd78/discord-tts/commit/2312d873dd02daf69df8fe886eb0efa58bbde8c3) 음량 조절을 재생 준비 단계로 옮겼습니다. 기본값인 1.0이면 원래 소스를 그대로 넘기고, 0.5라면 `PCMVolumeTransformer`로 먼저 감쌉니다. 이제는 재생 함수가 처음 받은 객체만 살펴봐도 설정이 전달됐는지 알 수 있습니다.

## 마지막 소리가 난 다음에

한 문장을 읽기 위해 만든 MP3 파일은 언제 지워도 될까요? `play()` 호출이 끝난 뒤에도 FFmpeg는 그 파일을 읽고 있을 수 있습니다.

저는 [재생 종료 콜백](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L174-L203)에서 파일 정리를 예약했습니다. [정리 함수](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L210-L226)는 0.5초 뒤에 파일이 남아 있으면 삭제를 시도하고, 성공하든 실패하든 대기 중인 쪽에 완료 신호를 보냅니다.

## 소리가 끝났는데 다음 요청이 기다리는 경우

이 순서는 실제 음성 채널 없이도 시험할 수 있습니다. 음성 합성과 재생, 파일 삭제를 대신할 가짜 함수를 두고 호출 순서를 남깁니다. 같은 이벤트 루프에서 종료 콜백을 호출하면 음량을 적용한 소스가 먼저 전달되고 그 뒤에 파일 삭제가 기록됩니다.

콜백을 별도 스레드에서 실행하면 한 가지 문제가 드러납니다. 그 스레드에 이벤트 루프가 없으면 `asyncio.get_event_loop()`가 실패합니다. 파일 정리를 예약하지 못해 완료 신호가 오지 않습니다. 같은 매니저를 쓰는 다음 요청도 앞선 작업이 끝나길 기다리게 됩니다. 그래서 이 코드를 점검할 때는 마지막 소리가 끝난 뒤 **다음 문장도 재생을 시작할 수 있는지**까지 확인해야 합니다.
