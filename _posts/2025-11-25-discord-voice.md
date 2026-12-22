---
title: 디스코드 봇이 첫마디를 마치고도 다음 말을 못 하는 이유
kind: 개발 노트
description: Discord TTS 0.2.0에서 두 문장을 시험했습니다. 첫 파일을 못 지워도 다음 문장이 시작되는데, 정리 작업을 예약하지 못하면 재생이 멈춥니다.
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

Discord TTS 0.2.0에 모의 음성 클라이언트를 연결해 보니 `Hello`가 끝났는데도 `Again`이 시작되지 않았습니다. 종료 콜백을 다른 스레드에서 부르자 임시 파일 정리를 예약할 이벤트 루프를 찾지 못했습니다. **첫 요청이 정리 완료 신호를 기다리는 동안 다음 요청도 멈춘 겁니다.**

두 요청은 음량도 다르게 설정했습니다. `Hello`는 첫 음절부터 작게 들리도록 `volume=0.5`를 주고, `Again`은 기본값인 `1.0`으로 두는 거죠. 0.2.0에서 음량을 정하는 순서를 바꾸면서 한 번에 한 문장씩 재생하도록 했는데, 두 번째 문장이 언제 시작되는지도 확인할 필요가 있었습니다.

## 첫 소리를 읽기 전에 음량부터 정하기

[첫 버전의 재생 함수](https://github.com/gksmfahd78/discord-tts/blob/b2d00193223b96395ed4813d2b9357a2fc481810/discord_tts/core.py#L119-L136)에서 종료 콜백과 속성 확인을 생략하고 음량을 설정하는 순서만 남기면 세 줄입니다.

```python
voice_client.play(discord.FFmpegPCMAudio(audio_file))
voice_client.source = discord.PCMVolumeTransformer(voice_client.source)
voice_client.source.volume = volume
```

첫 줄에서 MP3를 오디오 데이터로 바꿔 주는 FFmpeg 소스를 넘기고 재생을 요청합니다. 다음 두 줄은 그 소스를 다시 꺼내 음량 조절기를 붙이고 음량을 지정하는 코드입니다. 그사이에 재생 쪽이 첫 데이터를 읽어 갔다면 그 부분에는 0.5가 적용되지 않겠죠.

[0.2.0에서는 순서를 바꿨습니다](https://github.com/gksmfahd78/discord-tts/commit/2312d873dd02daf69df8fe886eb0efa58bbde8c3). 소스를 준비하고 재생하는 부분만 추렸습니다.

```python
audio_source = discord.FFmpegPCMAudio(audio_file)
if volume != 1.0:
    audio_source = discord.PCMVolumeTransformer(audio_source, volume=volume)

voice_client.play(audio_source, after=after_playback)
```

이제 `Hello`를 재생할 때 `play()`가 처음 받는 소스에는 이미 0.5로 설정한 음량 조절기가 붙어 있습니다. `Again` 차례에는 FFmpeg 소스를 그대로 넘기면 됩니다. 첫 문장에 붙인 조절기는 그 문장에서만 쓰이니까요.

## 두 번째 문장은 어디서 기다릴까?

`Hello` 재생 중에 `Again`을 요청하면 두 번째 MP3는 미리 만들어 둘까요? 같은 `TTSManager`에 들어온 요청이라면 **음성 합성을 시작하기 전부터** 기다립니다.

첫 버전에서는 두 요청이 같은 파일을 가리킬 수도 있었습니다. 문장에서 링크와 멘션 등을 걷어 낸 뒤 언어 코드를 합쳐 해시값을 구하고, 이 값으로 파일 이름을 지었습니다. 두 번째 문장도 영어로 `Hello`를 읽되 속도만 느리게 했다고 해 보죠. 속도는 이름에 반영되지 않으니 첫 요청이 끝나면서 다음 요청이 쓰려는 파일을 지울 수도 있었습니다.

지금은 [음성 파일을 만들 때](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L110-L139) 이름 끝에 생성 시각을 마이크로초 단위로 붙여 이름이 겹칠 가능성을 줄였습니다. 또 `play_tts()`는 합성을 시작하기 전에 매니저의 `_is_playing`을 켭니다. 첫 요청이 이 값을 끌 때까지 두 번째 요청은 0.1초마다 상태를 확인하죠.

이 순서는 서로 다른 문장인 `Hello`와 `Again`에도 똑같이 적용됩니다. 다만 봇 전체가 멈춰 있을 필요는 없습니다. 언어 코드를 확인하고 정리한 문장과 언어, 읽기 속도를 gTTS에 넘긴 뒤, MP3를 저장하는 `tts.save()`는 `run_in_executor`로 별도 스레드에 맡깁니다. `Hello`의 저장이 끝나기를 기다리는 동안 이벤트 루프는 다른 일을 할 수 있습니다.

## 재생이 끝나도 매니저가 바쁜 이유

`voice_client.play()`가 돌아온 직후에는 FFmpeg가 여전히 파일을 읽고 있을 수 있습니다. 그래서 저는 임시 MP3를 지우는 일을 재생 종료 콜백에 맡겼습니다. 여기서부터는 [두 가지가 끝나야](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L182-L226) `_is_playing`을 끌 수 있습니다.

1. `voice_client.is_playing()`이 `False`를 반환해야 합니다.
2. 파일 정리 함수가 `playback_finished`라는 이벤트에 완료 신호를 보내야 합니다.

`playback_finished`라는 이름만 보면 재생이 끝나자마자 신호가 올 것 같죠. 실제로는 종료 콜백이 정리 작업을 예약하고, 정리 함수가 0.5초를 기다린 뒤 파일이 남아 있으면 삭제를 시도합니다. 그 뒤 `finally`에서야 신호가 갑니다. 즉 **삭제 시도를 마쳤다**는 뜻입니다.

파일이 그대로 남았다면 다음 음성을 만들기 직전에 한 번 더 살펴봅니다. 기본 설정으로는 그 시점에 수정한 지 한 시간이 넘은 파일만 정리 대상입니다. 봇에 새 요청이 없다면 한 시간이 지나도 이 코드는 돌지 않죠.

## 파일을 못 지워도 다음 문장은 시작된다

이 순서를 확인하려고 음성 합성과 재생, 파일 삭제를 흉내 내는 테스트를 돌렸습니다. 디스코드에 접속하거나 실제 MP3를 만들지는 않았습니다. 합성 함수는 미리 정한 경로를 돌려주고, 가짜 음성 클라이언트는 받은 소스와 종료 콜백을 보관합니다. 파일 삭제도 호출 순서만 기록했고요.

먼저 `play_tts()`를 실행한 이벤트 루프에서 `Hello`의 종료 콜백을 불렀습니다.

```text
Hello 합성 → 음량 조절기를 붙여 재생 → Hello 파일 삭제 시도
Again 합성 → 원래 소스로 재생 → Again 파일 삭제 시도
```

파일 삭제 함수에서 일부러 `PermissionError`를 발생시켜도 순서는 같았습니다. `finally`에서 신호가 가니 첫 요청이 `_is_playing`을 끄고, 뒤이어 `Again`의 합성이 시작됐습니다.

## 다른 스레드에서 종료 콜백을 부르면

이번에는 `asyncio.to_thread`로 `Hello`의 종료 콜백만 다른 스레드에서 불렀습니다. 음성 클라이언트의 재생 상태를 종료로 바꿨는데도 첫 파일의 삭제 시도와 `Again`의 합성 기록이 모두 빠졌습니다.

[콜백 안에서](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L185-L193) `asyncio.get_event_loop()`로 정리 작업을 맡길 이벤트 루프를 찾다가 예외가 났습니다. 테스트에 쓴 작업 스레드에는 이벤트 루프가 없었거든요. 정리 함수에 들어가지도 못했으니 `finally`에서 신호를 보낼 기회도 없습니다. `Hello`는 신호를 기다리고, `Again`은 `Hello`가 끝나기를 기다립니다.

이 문제는 0.2.0에 남아 있습니다. 아래는 테스트에서만 바꿔 본 코드입니다. `play_tts()`를 실행하는 동안 루프를 미리 받아 두고, 콜백이 어느 스레드에서 불리든 그 루프에 정리를 예약하도록 했습니다. 오류 출력은 생략했습니다.

```python
loop = asyncio.get_running_loop()

def after_playback(error):
    asyncio.run_coroutine_threadsafe(
        self._async_cleanup_file(audio_file, playback_finished),
        loop
    )
```

이렇게 바꾸자 다른 스레드에서 콜백을 불러도 첫 파일을 지우려는 시도 다음에 `Again`의 합성이 시작됐습니다. 파일 삭제에서 다시 `PermissionError`를 내도 마찬가지였고요. 가짜 클라이언트가 받은 두 번째 소스에도 첫 문장의 음량 조절기가 붙어 있지 않았습니다.
