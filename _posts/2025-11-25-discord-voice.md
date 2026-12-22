---
title: 디스코드 봇이 첫마디를 마치고도 다음 말을 못 하는 이유
kind: 개발 노트
description: 디스코드 음성 봇에서 한 문장씩 차례로 재생하도록 만들었습니다. 두 번째 문장이 언제 시작되는지는 첫 문장의 임시 파일을 정리하는 과정에 달려 있습니다.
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

Discord TTS 0.2.0을 만들 때 같은 매니저로 들어오는 요청은 한 번에 하나씩 처리하도록 했습니다. 먼저 읽던 문장의 임시 파일을 정리한 뒤 다음 문장을 합성하는 방식입니다. 여기서 **파일을 못 지워도 다음 문장은 시작되지만, 정리 작업 자체가 시작되지 않으면 두 번째 문장도 계속 기다립니다.**

봇에게 `Hello`와 `Again`을 차례로 읽어 달라고 해 볼게요. 첫 문장은 `volume=0.5`로 작게, 다음 문장은 기본값인 `1.0`으로 읽어야 합니다. 두 문장이 겹치지 않게 하려면 각 문장의 음량을 정하는 시점부터 재생을 마치는 시점까지 구분해야 합니다.

## 첫 소리를 읽기 전에 음량부터 정하기

[첫 버전](https://github.com/gksmfahd78/discord-tts/blob/b2d00193223b96395ed4813d2b9357a2fc481810/discord_tts/core.py#L119-L136)에서는 재생부터 시작하고 나서 음량을 조절했습니다. 종료 콜백과 속성 확인을 생략하면 순서가 잘 보입니다.

```python
voice_client.play(discord.FFmpegPCMAudio(audio_file))
voice_client.source = discord.PCMVolumeTransformer(voice_client.source)
voice_client.source.volume = volume
```

첫 줄에서 MP3를 오디오 데이터로 바꿔 주는 FFmpeg 소스를 넘기고 재생을 요청합니다. 다음 두 줄은 그 소스를 다시 꺼내 음량 조절기를 붙이고 음량을 지정하는 코드입니다. 그사이에 재생 쪽이 첫 데이터를 읽어 갔다면 그 부분에는 0.5가 적용되지 않겠죠.

[0.2.0에서는 이 순서를 바꿨습니다](https://github.com/gksmfahd78/discord-tts/commit/2312d873dd02daf69df8fe886eb0efa58bbde8c3). 기본 음량과 다르면 소스에 음량 조절기를 먼저 붙이고, 준비된 소스를 재생 함수에 넘겼습니다.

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

두 문장 사이에 어떤 일이 일어나는지 모의 클라이언트로 재현할 수 있습니다. 실제 디스코드 연결이나 MP3 파일은 필요 없습니다. 합성 함수는 정해 둔 경로를 돌려주고, 모의 클라이언트는 재생할 소스와 종료 콜백을 보관합니다. 파일 삭제는 호출 순서만 기록합니다.

`play_tts()`를 실행한 이벤트 루프에서 `Hello`의 종료 콜백을 부르면 다음 순서로 진행됩니다.

```text
Hello 합성 → 음량 조절기를 붙여 재생 → Hello 파일 삭제 시도
Again 합성 → 원래 소스로 재생 → Again 파일 삭제 시도
```

파일 삭제 함수에서 `PermissionError`가 나도 순서는 같습니다. `finally`에서 신호가 가기 때문에 첫 요청이 `_is_playing`을 끄고, 이어서 `Again`의 합성이 시작됩니다.

## 다른 스레드에서 종료 콜백을 부르면

같은 예시에서 `asyncio.to_thread`로 `Hello`의 종료 콜백만 다른 스레드에서 부르면 어떨까요? 이벤트 루프가 없는 작업 스레드에서는 재생 상태가 종료로 바뀌어도 파일 삭제와 `Again`의 합성까지 도달하지 못합니다.

[종료 콜백](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L185-L193)에서 `asyncio.get_event_loop()`로 정리 작업을 맡길 루프를 찾다가 예외가 나기 때문입니다. 정리 함수에 들어가지 못했으니 `finally`에서 신호를 보낼 기회도 없죠. `Hello`는 신호를 기다리고, `Again`은 `Hello`가 끝나기를 기다립니다.

여기서부터는 0.2.0에 적용할 수 있는 개선안입니다. `play_tts()`를 시작할 때 실행 중인 루프를 받아 두면 콜백이 어느 스레드에서 불리든 같은 루프에 정리를 맡길 수 있습니다. 예제에서는 오류 출력을 생략했습니다.

```python
loop = asyncio.get_running_loop()

def after_playback(error):
    asyncio.run_coroutine_threadsafe(
        self._async_cleanup_file(audio_file, playback_finished),
        loop
    )
```

이 방식으로 모의 클라이언트를 실행하면 다른 스레드에서 콜백을 불러도 첫 파일을 지우려는 시도 뒤에 `Again`의 합성이 시작됩니다. 삭제 중 `PermissionError`가 나도 마찬가지입니다. 첫 문장에 쓴 음량 조절기는 `Hello`와 함께 끝나고, `Again`에는 기본 음량의 소스가 전달됩니다.
