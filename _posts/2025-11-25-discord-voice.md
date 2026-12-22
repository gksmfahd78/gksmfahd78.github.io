---
title: 디스코드 TTS에서 두 문장 사이에 MP3를 정리하는 순서
kind: 개발 노트
description: 재생을 요청한 뒤에도 FFmpeg는 파일을 읽고 있습니다. Discord TTS 0.2.0에서 음량을 미리 설정하고, 파일 정리 시도가 끝나야 다음 문장을 합성하도록 바꾼 과정을 담았습니다.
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

디스코드 봇이 `Hello`를 읽는 동안 `Again`이 들어오면 제가 만든 Discord TTS 0.2.0은 두 번째 문장의 합성부터 미뤄 둡니다. `play()`가 반환된 뒤에도 FFmpeg는 첫 번째 MP3를 읽고 있을 수 있습니다. 그래서 같은 `TTSManager`에서는 **재생이 멈추고 임시 파일 삭제를 시도한 뒤에** 다음 문장 합성을 시작하도록 했습니다.

여기서 정리가 끝났다는 뜻은 파일을 지우려는 시도가 끝났다는 겁니다. 삭제에 실패해도 `Again`을 읽을 수 있습니다. 오히려 두 번째 문장이 계속 기다리게 되는 경우는 정리 함수를 호출할 기회조차 없을 때입니다.

## 같은 문장을 두 번 읽어도 파일은 따로 만들기

두 요청이 모두 `Hello`이고 두 번째 요청에서만 천천히 읽어 달라고 하면 서로 다른 음성이 필요합니다. 그런데 제가 처음에 지은 파일 이름으로는 이 둘을 구별할 수 없었습니다.

링크와 멘션 등을 걷어 낸 문장에 언어 코드를 합쳐 해시값을 구하고 그 값으로 이름을 붙였습니다. 읽기 속도는 이름에 들어가지 않았습니다. 같은 영어 문장이라 두 요청이 똑같은 경로를 쓰게 되고, 첫 요청을 정리하면서 다음 요청에 필요한 파일까지 지울 수 있었습니다.

0.2.0에서는 [MP3를 만들 때](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L110-L139) 이름 끝에 생성 시각을 마이크로초 단위로 붙여 경로가 겹칠 가능성을 줄였습니다. 같은 매니저가 처리하는 작업의 순서도 정했습니다. `play_tts()`가 음성 합성에 들어가기 전에 `_is_playing`을 켜고, 그동안 들어온 다른 요청은 0.1초마다 이 값이 꺼졌는지 확인합니다.

이름을 `_is_playing`이라고 지었지만 합성을 시작할 때부터 한 요청이 매니저를 쓰고 있는 셈입니다.

대신 파일을 만드는 동안 봇의 다른 작업까지 기다리게 할 필요는 없습니다. 언어 코드를 확인하고 정리한 문장과 언어, 읽기 속도를 gTTS에 넘긴 뒤 `tts.save()`는 `run_in_executor`로 별도 스레드에서 실행했습니다. MP3 저장을 기다리는 동안에도 이벤트 루프가 다른 일을 처리할 수 있게 했습니다.

## 첫 음절의 음량은 재생 전에 정했습니다

다시 `Hello`와 `Again`을 차례로 읽는 예로 돌아가겠습니다. 첫 문장은 `volume=0.5`로 작게 읽고 다음 문장은 기본값 `1.0`으로 읽는 요청입니다.

[처음 만든 버전](https://github.com/gksmfahd78/discord-tts/blob/b2d00193223b96395ed4813d2b9357a2fc481810/discord_tts/core.py#L119-L136)에서는 FFmpeg 소스를 넘겨 재생부터 시작했습니다. 종료 콜백과 속성 확인을 생략하면 순서가 이렇습니다.

```python
voice_client.play(discord.FFmpegPCMAudio(audio_file))
voice_client.source = discord.PCMVolumeTransformer(voice_client.source)
voice_client.source.volume = volume
```

소스를 다시 꺼내 `PCMVolumeTransformer`를 붙이고 음량을 설정할 때까지 재생 쪽이 기다려 주는 건 아닙니다. 첫 줄을 실행하자마자 첫 오디오 데이터를 읽어 가면, 그 부분에는 마지막 줄의 음량을 적용할 수 없습니다.

그래서 [0.2.0으로 올리면서](https://github.com/gksmfahd78/discord-tts/commit/2312d873dd02daf69df8fe886eb0efa58bbde8c3) 재생 함수에 넘길 소스를 먼저 완성했습니다.

```python
audio_source = discord.FFmpegPCMAudio(audio_file)
if volume != 1.0:
    audio_source = discord.PCMVolumeTransformer(audio_source, volume=volume)

voice_client.play(audio_source, after=after_playback)
```

`Hello`에서는 `play()`가 처음부터 0.5로 설정된 소스를 받습니다. `Again`의 차례가 오면 새로 만든 FFmpeg 소스를 그대로 넘깁니다. 앞 문장에 달아 둔 조절기를 찾아서 음량을 되돌리는 절차도 필요 없습니다.

## 재생 종료와 파일 정리 사이의 0.5초

`play()`를 호출하는 쪽에서는 MP3를 언제까지 읽을지 알 수 없으니 파일 삭제를 예약하는 일을 `after_playback`에 맡겼습니다. 이 콜백이 불리면 [정리 함수와 대기 중인 `play_tts()`](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L182-L226)가 이벤트 하나를 주고받습니다.

1. 재생 종료 콜백이 비동기 파일 정리 함수를 예약합니다.
2. 정리 함수는 0.5초를 기다렸다가 MP3가 남아 있으면 삭제를 시도합니다.
3. 삭제 성공 여부와 관계없이 `finally`에서 `playback_finished` 이벤트를 설정합니다.

`play_tts()`에서는 `voice_client.is_playing()`이 `False`가 되고 이 이벤트까지 도착해야 `_is_playing`을 끕니다. 이름만 보면 `playback_finished`는 마지막 소리가 난 시점처럼 보이지만, 제가 이 이벤트를 보내는 곳은 정리 함수의 맨 끝입니다.

지우지 못한 파일은 다음 음성을 만들기 직전에 다시 정리할 기회가 있습니다. 기본 설정의 정리 대상은 마지막 수정 시각이 한 시간 넘게 지난 파일입니다. 새 요청이 들어올 때 실행하는 코드라 한 시간이 지났다는 이유만으로 곧바로 파일이 사라지지는 않습니다.

## 모의 클라이언트로 두 번째 요청이 기다리는 지점 확인하기

여기서부터는 0.2.0의 동작을 따로 확인하기 위한 모의 예시입니다. 디스코드 음성 채널에 연결하지 않고도 종료 콜백을 호출하는 위치가 어떤 차이를 만드는지 구분할 수 있습니다.

합성 함수는 정해 둔 파일 경로만 돌려주고, 모의 클라이언트는 `play()`에 넘긴 소스와 종료 콜백을 보관하게 합니다. 파일 삭제 함수 역시 실제 MP3를 지우는 대신 호출 순서를 기록합니다.

두 문장이 각각 끝날 때 재생 상태를 종료로 바꾸고 해당 문장의 콜백을 `play_tts()`가 실행된 이벤트 루프에서 호출했습니다. 이때 작업 순서는 다음과 같습니다.

```text
Hello 합성 → 음량 조절기를 붙여 재생 → Hello 파일 삭제 시도
Again 합성 → 원래 소스로 재생 → Again 파일 삭제 시도
```

여기서 파일 삭제 함수가 `PermissionError`를 내도록 해도 `Again` 합성까지 진행합니다. 정리 함수에 이미 들어왔으므로 예외가 나도 `finally`를 거쳐 완료 신호를 보낼 수 있습니다.

이번에는 `Hello`의 종료 콜백만 `asyncio.to_thread`로 이벤트 루프가 없는 작업 스레드에서 부릅니다. [0.2.0의 종료 콜백](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L185-L193)은 자신이 실행되는 곳에서 `asyncio.get_event_loop()`로 루프를 찾습니다. 이 호출에서 예외가 나면 정리 함수를 예약하지 못합니다.

그러면 `Hello`는 `playback_finished`를 기다리고, `Again`은 `Hello`가 `_is_playing`을 꺼 주기를 기다립니다. 재생 상태는 이미 종료됐는데 첫 파일의 삭제 시도조차 기록에 남지 않는 경우입니다.

## 재생 요청을 받을 때 이벤트 루프를 미리 저장한다면

모의 실험에서는 `play_tts()`를 실행하는 순간에 이벤트 루프를 저장해 뒀습니다. 아래는 오류 출력을 생략한 실험용 코드입니다. 배포한 0.2.0에는 이 변경을 적용하지 않았습니다.

```python
loop = asyncio.get_running_loop()

def after_playback(error):
    asyncio.run_coroutine_threadsafe(
        self._async_cleanup_file(audio_file, playback_finished),
        loop
    )
```

이렇게 하면 다른 스레드에서 콜백을 호출해도 `play_tts()`를 시작했던 루프에 파일 정리를 맡길 수 있습니다. 이때 `Again`이 재생되기만 하면 파일 정리 순서를 놓칠 수 있습니다. 첫 MP3의 삭제를 시도한 다음에야 `Again` 합성이 시작됐는지, 두 번째 `play()`에는 첫 문장의 음량 조절기가 따라오지 않았는지까지 확인하면 됩니다.
