---
title: 디스코드 TTS에서 다음 문장은 언제 읽어야 할까
kind: 개발 노트
description: 두 문장을 연달아 요청하면 첫 음성의 재생과 파일 정리가 어디까지 끝나야 다음 문장을 합성할 수 있을까요? 모의 실험으로 순서를 짚었습니다.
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

디스코드 봇이 채팅을 읽어 주는 파이썬 라이브러리 Discord TTS를 만들었습니다. 0.2.0에서 손본 부분은 음량을 정하고 임시 MP3를 지우는 시점입니다. **재생을 요청하기 전에 음량을 정하고, 재생 종료 콜백을 받은 뒤에 파일을 지우도록 했습니다.** `play()`가 반환될 때쯤이면 첫 소리는 이미 나갔을 수 있고, FFmpeg는 아직 파일 뒷부분을 읽고 있을 수 있으니까요.

예를 들어 봇이 `Hello`를 읽는 도중에 `Again`을 읽어 달라는 요청이 들어왔다고 해 보죠. 0.2.0에서는 같은 `TTSManager`가 첫 파일의 삭제를 시도할 때까지 두 번째 문장의 합성도 미룹니다. 이때 파일을 지우다 오류가 나도 `Again`을 읽을 수 있습니다. 오히려 삭제 시도조차 못 한 경우에 두 요청이 함께 멈출 수 있습니다.

## 첫 음절이 나가기 전에 음량부터 맞추기

`Hello`는 `volume=0.5`로 작게, `Again`은 기본값인 `1.0`으로 읽어 보겠습니다. [처음 만든 버전](https://github.com/gksmfahd78/discord-tts/blob/b2d00193223b96395ed4813d2b9357a2fc481810/discord_tts/core.py#L119-L136)에서 종료 콜백과 속성을 확인하는 코드를 덜어 내면 음량을 바꾸는 순서가 보입니다.

```python
voice_client.play(discord.FFmpegPCMAudio(audio_file))
voice_client.source = discord.PCMVolumeTransformer(voice_client.source)
voice_client.source.volume = volume
```

첫 줄에서 재생을 요청합니다. 그 뒤에야 재생 중인 소스를 다시 꺼내 `PCMVolumeTransformer`로 감싸고 음량을 지정합니다. 소리를 읽어 가는 쪽에서는 이 세 줄이 다 실행될 때까지 기다릴 이유가 없습니다. 첫 줄 직후에 읽어 간 오디오에는 마지막 줄에서 지정한 0.5가 적용되지 않습니다.

그래서 [0.2.0에서는](https://github.com/gksmfahd78/discord-tts/commit/2312d873dd02daf69df8fe886eb0efa58bbde8c3) `play()`를 맨 아래로 내렸습니다.

```python
audio_source = discord.FFmpegPCMAudio(audio_file)
if volume != 1.0:
    audio_source = discord.PCMVolumeTransformer(audio_source, volume=volume)

voice_client.play(audio_source, after=after_playback)
```

이제 `Hello`의 첫 오디오 데이터부터 음량 조절기를 거칩니다. `Again`의 차례가 오면 기본 음량이니 새로 만든 FFmpeg 소스를 바로 넘깁니다. 앞 문장에 쓴 조절기를 다시 찾아서 음량을 1.0으로 되돌릴 필요도 없어졌습니다.

## 같은 문장을 두 번 읽으면 MP3도 두 개

소스는 매번 새로 만들어도 그 아래에서 읽는 파일은 경로가 겹칠 수 있었습니다. 이번에는 두 요청 모두 영어로 `Hello`를 읽되 두 번째만 천천히 읽어 달라고 해 보겠습니다.

처음에는 링크나 멘션을 걷어 낸 문장에 언어 코드를 붙이고 그 해시값으로 파일 이름을 지었습니다. 읽기 속도는 이름에 반영하지 않았습니다. 그러니 두 요청에 필요한 음성은 서로 다른데 경로는 같습니다. 두 번째 파일을 만든 뒤에 첫 번째 파일을 정리하면 방금 만든 음성까지 사라질 수 있습니다.

0.2.0에서는 [MP3 파일 이름](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L110-L139) 끝에 생성 시각을 마이크로초 단위로 붙여 경로가 겹칠 가능성을 줄였습니다. 같은 매니저 안에서 요청을 처리하는 순서도 정했습니다. `play_tts()`가 합성을 시작하기 전에 `_is_playing`을 켜고, 뒤에 들어온 요청은 0.1초마다 이 값이 꺼졌는지 확인합니다. 변수 이름만 보면 소리가 나는 동안에만 켜질 것 같지만, 실제로는 MP3를 만들 때부터 켜 둡니다.

그렇다고 MP3를 저장하는 동안 봇 전체가 기다릴 필요는 없습니다. 언어 코드를 확인한 뒤 정리한 문장과 언어, 읽기 속도를 gTTS에 넘기고 `tts.save()`는 `run_in_executor`로 별도 스레드에서 실행했습니다. 덕분에 파일 저장을 기다리는 동안에도 이벤트 루프는 다른 작업을 처리할 수 있습니다.

## 재생이 끝나고 0.5초 뒤에 파일을 지우기

다시 `Hello`를 읽는 동안 `Again`이 들어온 상황으로 돌아가 보겠습니다. `Hello` 재생이 끝나면 바로 `_is_playing`을 꺼도 될까요? 그러면 첫 MP3를 지우기도 전에 다음 파일을 만들 수 있습니다. 그래서 [파일을 정리하는 함수와 `play_tts()`](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L182-L226) 사이에 `playback_finished`라는 이벤트를 하나 뒀습니다.

재생이 끝나면 디스코드 쪽에서 `after_playback`을 호출합니다. 이 콜백이 비동기 정리 함수를 예약합니다. 정리 함수는 0.5초를 기다렸다가 MP3가 남아 있으면 삭제를 시도하고, 마지막에 `finally`에서 `playback_finished`를 설정합니다.

`play_tts()`는 `voice_client.is_playing()`이 `False`로 바뀌고 이 신호까지 와야 `_is_playing`을 끕니다. `playback_finished`라는 이름을 붙였지만 실제로 신호를 보내는 시점은 파일을 지우려고 시도한 뒤입니다. 삭제에 실패해도 `finally`는 실행되니 `Again`을 읽을 수 있습니다.

지우지 못한 MP3는 다음에 음성을 만들기 직전에 다시 정리할 수 있습니다. 기본 설정에서는 마지막으로 수정한 지 한 시간이 넘은 파일만 대상으로 삼습니다. 새 요청을 받을 때 검사하는 구조라 요청이 뜸하면 파일이 한 시간보다 오래 남기도 합니다.

## 같은 콜백을 다른 스레드에서 불러 보니

두 번째 요청이 정확히 어디에서 기다리는지 확인하려고 디스코드 음성 채널 대신 모의 클라이언트를 썼습니다. 합성 함수는 미리 정한 파일 경로만 반환하고, 클라이언트는 `play()`에 들어온 오디오 소스와 종료 콜백을 보관합니다. 삭제 함수도 실제 파일을 지우는 대신 언제 호출됐는지만 기록하게 했습니다.

먼저 한 문장이 끝날 때마다 재생 상태를 종료로 바꾸고 `play_tts()`가 실행 중인 이벤트 루프에서 콜백을 불렀습니다. 이때 기록에 남는 순서입니다.

```text
Hello 합성 → 음량 조절기를 붙여 재생 → Hello 파일 삭제 시도
Again 합성 → 원래 소스로 재생 → Again 파일 삭제 시도
```

`Hello` 파일을 삭제하는 곳에서 `PermissionError`가 나게 해도 `Again` 합성이 시작됐습니다. 이미 정리 함수에 들어왔으니 예상대로 `finally`까지 실행됩니다.

이번에는 파일 삭제 코드를 그대로 두고 `Hello`의 종료 콜백만 `asyncio.to_thread`로 이벤트 루프가 없는 작업 스레드에서 불렀습니다. [0.2.0의 콜백](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L185-L193)은 실행 중인 스레드에서 `asyncio.get_event_loop()`로 루프를 찾습니다. 여기서 예외가 나면 정리 함수를 예약할 기회가 없습니다. 당연히 삭제 기록도 남지 않습니다.

소리는 이미 끝났는데 `Hello`는 아무도 보내 주지 않는 `playback_finished`를 기다립니다. 그 뒤에서 `Again`은 `Hello`가 `_is_playing`을 꺼 주기를 기다리고요. 파일 삭제에 실패했을 때와 달리 두 요청이 모두 멈추는 지점입니다.

## 재생을 요청한 쪽에서 이벤트 루프를 기억해 두기

콜백이 어느 스레드에서 실행될지 모르더라도 `play_tts()` 안에서는 지금 어떤 루프를 쓰고 있는지 알 수 있습니다. 모의 실험에서는 그때 루프를 저장해 두고 콜백이 이 루프에 정리를 예약하도록 바꿨습니다. 아래는 오류 출력을 생략한 실험용 코드로, 배포한 0.2.0에는 들어 있지 않습니다.

```python
loop = asyncio.get_running_loop()

def after_playback(error):
    asyncio.run_coroutine_threadsafe(
        self._async_cleanup_file(audio_file, playback_finished),
        loop
    )
```

이렇게 하면 작업 스레드에서 콜백을 불러도 처음 요청을 받은 루프에서 정리 함수를 실행할 수 있습니다. 이제 모의 클라이언트에서 볼 건 두 번째 `play()`가 받은 소스입니다. `Hello` 파일을 지우려 한 기록이 `Again`의 합성보다 앞에 있어야 합니다. 그리고 `Again`은 첫 문장에만 지정한 음량 조절기를 거치지 않고 재생돼야 합니다.
