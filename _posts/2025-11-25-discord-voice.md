---
title: "Discord TTS 0.2.0에서 MP3를 지우는 시점"
kind: 개발 노트
description: "파일을 지우다 오류가 나도 다음 문장을 읽을 수 있었다. 정작 두 요청이 모두 멈춘 곳은 재생 종료 콜백 안이었다."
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

디스코드 봇이 채팅을 읽어 주는 파이썬 라이브러리를 만들었다. 0.2.0에서 손본 부분은 두 군데다. 재생을 요청하기 전에 음량부터 맞추고, 재생이 끝나면 임시 MP3를 지우고 나서 다음 문장을 처리하게 했다.

그런데 모의 클라이언트에 `Hello`와 `Again`을 차례로 넣어 보니, 첫 MP3를 지울 때 일부러 `PermissionError`를 내도 `Again`은 재생됐다. 오히려 파일을 지우는 코드는 그대로 두고 재생 종료 콜백을 부르는 스레드만 바꿨을 때 `Again`이 합성조차 시작하지 못했다.

## 첫 음절의 볼륨

`Hello`는 평소의 절반인 `volume=0.5`로, `Again`은 기본값인 `1.0`으로 읽는 설정이다. [처음 짠 코드](https://github.com/gksmfahd78/discord-tts/blob/b2d00193223b96395ed4813d2b9357a2fc481810/discord_tts/core.py#L119-L136)에서 콜백과 속성 확인 부분을 빼면 순서가 이랬다.

```python
voice_client.play(discord.FFmpegPCMAudio(audio_file))
voice_client.source = discord.PCMVolumeTransformer(voice_client.source)
voice_client.source.volume = volume
```

재생부터 시켜 놓고 재생 중인 소스를 다시 꺼내 음량을 바꿨다. `play()` 직후에 오디오를 읽어 가면 첫 부분에는 0.5가 적용되지 않을 수 있다.

[0.2.0](https://github.com/gksmfahd78/discord-tts/commit/2312d873dd02daf69df8fe886eb0efa58bbde8c3)에서는 아예 음량을 맞춘 소스를 만들고 마지막에 재생을 요청했다.

```python
audio_source = discord.FFmpegPCMAudio(audio_file)
if volume != 1.0:
    audio_source = discord.PCMVolumeTransformer(audio_source, volume=volume)

voice_client.play(audio_source, after=after_playback)
```

`Hello`는 첫 데이터부터 음량 조절기를 거친다. `Again`을 읽을 때는 새로 만든 FFmpeg 소스를 그대로 넘긴다. 앞 문장에서 바꿨던 음량을 원래대로 돌려놓는 코드도 필요 없다.

## 두 문장이 같은 파일을 쓰는 경우

처음에는 링크와 멘션을 걷어 낸 문장에 언어 코드를 붙이고 그 해시값을 파일 이름으로 썼다. 여기서 읽기 속도를 빼먹었다. 영어로 `Hello`를 두 번, 두 번째만 천천히 읽어 달라고 하면 내용이 다른 두 MP3의 경로가 같아진다. 파일을 새로 만든 직후 이전 요청의 파일 정리가 실행되면 방금 만든 음성이 지워질 수 있었다.

그래서 [파일 이름 끝에 생성 시각을 마이크로초 단위로 붙였다](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L110-L139). 경로가 겹칠 가능성을 줄이는 한편, 같은 `TTSManager`에 들어온 요청끼리는 앞 문장이 끝날 때까지 기다리도록 했다.

`_is_playing`은 이름만 보면 소리가 나는 동안에만 켜질 것 같은데, 실제로는 음성을 합성하기 전부터 켜 둔다. 뒤에 들어온 `play_tts()`는 0.1초마다 이 값이 꺼졌는지 확인한다. 그렇다고 파일 저장이 끝날 때까지 봇 전체가 기다리지는 않는다. 언어 코드를 확인한 뒤 정리한 문장과 언어, 속도를 gTTS에 넘기고 `tts.save()`는 `run_in_executor`로 별도 스레드에서 돌렸다.

## 재생이 끝나도 남아 있는 일

`play()` 호출이 끝났다고 MP3를 지우면 FFmpeg가 아직 읽는 중일 수 있다. 파일 정리는 디스코드가 재생 종료 콜백 `after_playback`을 불러 줄 때까지 미뤘다.

여기서 콜백이 하는 일은 비동기 정리 함수를 예약하는 것까지다. 정리 함수가 실제로 실행되면 0.5초 기다린 뒤 MP3가 남아 있으면 삭제를 시도한다. 끝으로 `finally`에서 `playback_finished` 이벤트를 설정한다.

[play_tts()가 기다리는 조건](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L182-L226)은 두 가지다. `voice_client.is_playing()`이 거짓이어야 하고 `playback_finished`도 받아야 한다. 그래야 `_is_playing`을 끈다. 결국 내가 `playback_finished`라고 이름 붙인 신호는 파일 정리까지 시도했다는 뜻이 됐다.

지우지 못한 파일은 다음에 음성을 만들기 직전에 다시 정리할 수 있다. 기본 설정에서는 마지막으로 수정한 지 한 시간이 넘은 파일만 정리한다. 새 요청이 올 때만 검사하니 한 시간이 지났다고 바로 없어지지는 않는다.

## 같은 콜백을 다른 스레드에서 호출해 봤다

디스코드 음성 채널에 실제로 접속하지 않고 순서만 확인하려고 합성 함수는 정해 둔 파일 경로만 반환하게 했다. 모의 클라이언트는 `play()`가 받은 오디오 소스와 종료 콜백을 보관했다. 삭제 함수도 파일을 실제로 지우는 대신 호출 순서를 기록했다.

문장이 끝날 때마다 재생 상태를 종료로 바꾸고, `play_tts()`가 실행 중인 이벤트 루프에서 콜백을 호출했을 때의 기록이다.

```text
Hello 합성 → 음량 조절기를 붙여 재생 → Hello 파일 삭제 시도
Again 합성 → 원래 소스로 재생 → Again 파일 삭제 시도
```

여기서 `Hello` 파일을 지우다 `PermissionError`가 나도 정리 함수의 `finally`까지는 간다. `Again`이 시작될 수 있었던 이유다.

반면 `asyncio.to_thread`로 콜백을 옮겨 실행한 작업 스레드에는 이벤트 루프가 없었다. [0.2.0의 콜백](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L185-L193)은 자신이 실행되는 스레드에서 `asyncio.get_event_loop()`로 루프를 찾는다. 그 자리에서 예외가 나니 정리 함수는 예약조차 못 했다. 로그에 파일 삭제 시도가 한 건도 남지 않았다.

`Hello` 쪽은 오지 않을 `playback_finished`를 계속 기다리고, `Again` 쪽은 `Hello`가 `_is_playing`을 꺼 주기만 기다린다.

실험에서는 루프를 구하는 줄을 콜백 밖으로 꺼냈다. `play_tts()`를 호출한 쪽에는 이미 실행 중인 루프가 있으니 그걸 기억해 두고, 어느 스레드에서 콜백이 불리든 원래 루프에 정리를 맡기는 식이다. 오류 출력을 덜어 낸 아래 코드는 배포한 0.2.0에는 들어 있지 않다.

```python
loop = asyncio.get_running_loop()

def after_playback(error):
    asyncio.run_coroutine_threadsafe(
        self._async_cleanup_file(audio_file, playback_finished),
        loop
    )
```

이대로 고칠 때 테스트에 남겨 둘 조건은 두 가지다. `Hello` 파일을 지우려 한 기록이 `Again` 합성보다 앞서야 한다. 두 번째 `play()`에는 첫 문장에 썼던 음량 조절기 없이 FFmpeg 소스가 그대로 들어가야 한다.
