---
title: "Discord TTS에서 두 번째 문장이 안 들릴 때"
kind: 개발 노트
description: "첫 문장 재생이 끝난 뒤에도 봇은 임시 MP3를 정리했다는 신호를 기다렸다. 재생 종료 콜백을 다른 스레드에서 불러 보고 알게 된 문제다."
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

디스코드 봇이 채팅을 읽어 주는 파이썬 라이브러리를 만들었다. 모의 클라이언트로 `Hello`와 `Again`을 차례로 재생해 봤더니 첫 문장이 끝나도 두 번째 문장은 합성조차 시작하지 않았다. 재생 종료 콜백을 부른 스레드에 이벤트 루프가 없었다.

내가 [0.2.0](https://github.com/gksmfahd78/discord-tts/commit/2312d873dd02daf69df8fe886eb0efa58bbde8c3)에서 고친 건 재생 전에 음량을 맞추는 순서와 임시 MP3를 지우는 시점이었다. 콜백 문제가 드러난 건 그 뒤에 파일 정리 순서를 따로 시험하면서다.

## Hello가 끝나면 무엇을 기다리나

같은 `TTSManager`에 두 문장이 들어오면 앞 문장을 합성하기 전부터 `_is_playing`을 켜 둔다. 뒤에서 기다리는 `Again`은 0.1초마다 이 값이 꺼졌는지 확인한다.

`Hello`의 MP3를 `play()` 호출 직후에 지우면 FFmpeg가 아직 읽고 있을 수 있다. 그래서 재생이 끝나면 `after_playback`에서 파일 정리를 예약했다. 정리 함수는 0.5초를 더 기다린 뒤 MP3가 있으면 삭제를 시도하고, `finally`에서 `playback_finished`를 보낸다.

[재생을 요청한 쪽](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L182-L226)은 `voice_client.is_playing()`이 거짓이 되고 이 신호까지 와야 `_is_playing`을 끈다. 내가 `playback_finished`라고 이름을 붙여 놓고 실제로는 파일 정리까지 기다리게 해 뒀다.

음성 채널에 접속하지 않고 이 순서만 시험했다. 합성 함수는 미리 정한 경로를 돌려주고 삭제 함수는 호출 기록만 남긴다. 모의 클라이언트가 `play()`에서 받은 소스와 콜백을 보관했다가 문장이 끝나면 재생 상태를 끄고 콜백을 부른다.

`play_tts()`를 실행하던 이벤트 루프에서 불렀을 때의 기록이다.

```text
Hello 합성 → 음량 조절기를 붙여 재생 → Hello 파일 삭제 시도
Again 합성 → 원래 소스로 재생 → Again 파일 삭제 시도
```

첫 번째 삭제에서 일부러 `PermissionError`를 내도 `Again`을 읽었다. 파일은 남겠지만 `finally`에서 신호를 보내는 데는 문제가 없었다.

## 파일 삭제 기록이 한 건도 없었다

같은 콜백을 이번엔 `asyncio.to_thread`로 작업 스레드에서 불렀다. 여기서는 `Hello`의 삭제 기록부터 빠졌다.

[0.2.0의 콜백](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L185-L193)은 `asyncio.get_event_loop()`로 자기가 실행 중인 스레드에서 루프를 구한다. 시험에 쓴 작업 스레드에는 루프가 없어 그 줄에서 예외가 났다. 정리 함수를 예약하기도 전이니 `finally`도 실행될 수 없다.

이 상태에서 `Hello`는 `playback_finished`를 기다리고, `Again`은 `Hello`가 `_is_playing`을 꺼 주기를 기다린다.

실험 코드에선 루프를 구하는 줄을 콜백 밖으로 옮겼다. `play_tts()`가 돌고 있는 루프를 기억해 뒀다가 다른 스레드에서 콜백을 불러도 그쪽으로 정리 작업을 보냈다.

```python
loop = asyncio.get_running_loop()

def after_playback(error):
    asyncio.run_coroutine_threadsafe(
        self._async_cleanup_file(audio_file, playback_finished),
        loop
    )
```

오류 출력은 생략했다. 이 수정은 **배포한 0.2.0에 들어 있지 않다.** 반영할 때는 `Hello`의 삭제 시도가 `Again`의 합성보다 앞서는지, 두 번째 재생에 첫 문장의 음량 설정이 따라오지 않는지 확인해야 한다.

<details markdown="1">
<summary>0.2.0에서 바꾼 음량 설정과 임시 파일 이름</summary>

시험에서 `Hello`는 `volume=0.5`, `Again`은 기본값 `1.0`을 썼다. [초기 버전](https://github.com/gksmfahd78/discord-tts/blob/b2d00193223b96395ed4813d2b9357a2fc481810/discord_tts/core.py#L119-L136)에서 콜백과 속성 확인을 생략하면 아래 순서다.

```python
voice_client.play(discord.FFmpegPCMAudio(audio_file))
voice_client.source = discord.PCMVolumeTransformer(voice_client.source)
voice_client.source.volume = volume
```

일단 재생하고 소스를 다시 꺼내 음량을 조절했다. `play()` 직후부터 오디오를 읽어 가면 첫 음절에는 0.5가 적용되지 않을 수 있다. 0.2.0에서는 음량을 먼저 맞췄다.

```python
audio_source = discord.FFmpegPCMAudio(audio_file)
if volume != 1.0:
    audio_source = discord.PCMVolumeTransformer(audio_source, volume=volume)

voice_client.play(audio_source, after=after_playback)
```

`Hello`는 첫 데이터부터 음량 조절기를 거친다. `Again`은 새 FFmpeg 소스를 그대로 넘긴다.

원래 파일 이름은 링크와 멘션을 걷어 낸 문장에 언어 코드를 붙여 해시로 만들었다. 읽는 속도를 빠뜨려 영어로 `Hello`를 두 번 읽되 두 번째만 천천히 읽으면 서로 다른 MP3가 같은 경로에 저장됐다. 뒤의 파일을 만들고 나서 앞의 파일을 정리하면 새로 만든 음성이 지워질 수 있었다.

[파일 이름 끝에 생성 시각을 마이크로초 단위로 붙여](https://github.com/gksmfahd78/discord-tts/blob/main/discord_tts/core.py#L110-L139) 경로가 겹칠 가능성을 줄였다. 언어 코드를 확인한 다음 정리한 문장과 언어, 속도를 gTTS에 넘긴다. `tts.save()`는 `run_in_executor`로 별도 스레드에서 실행해 봇이 파일 저장을 기다리는 동안 다른 일도 할 수 있게 했다.

삭제에 실패한 파일은 다음 음성을 만들기 직전에 다시 정리한다. 기본 설정에서는 마지막으로 수정한 지 한 시간이 넘은 파일만 지운다. 새 요청이 없으면 한 시간이 지나도 남는다.

</details>
