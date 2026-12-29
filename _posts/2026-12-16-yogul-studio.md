---
title: 요굴스튜디오 첫 배포와 ‘나중에 받기’ 버튼
kind: 프로젝트
description: 게임을 녹화하고 대사로 장면을 찾는 Windows 앱을 만들었다. 클립 편집에 쓸 모델은 한 판 끝나고 받아도 된다.
cover: /assets/diary/studio.webp
alt: 노을이 지는 창가에서 헤드폰을 쓴 검은 고양이가 게임 영상을 편집하는 모습
repo: gksmfahd78/yogul-studio-releases
tags:
- 요굴스튜디오
- Windows
- 게임 녹화
- Whisper
date_label: 배포일
written: '2026-12-21'
---

요굴스튜디오 첫 버전은 설치 파일이 30MB쯤 된다. 설치하고 로그인하면 이번에는 2.01GB를 더 받겠냐고 묻는다. 여기서 ‘나중에 받기’를 눌러도 바로 녹화할 수 있다.

[요굴스튜디오](https://github.com/gksmfahd78/yogul-studio-releases/releases/tag/v0.0.1)는 게임을 방송하고 녹화한 뒤에 클립까지 만들 수 있는 Windows 앱이다. 편집기에 넣은 기능 중에 대사 검색이 있다. 같이 게임한 사람이 뭐라고 했는지는 기억나는데 그게 몇 분쯤이었는지 모를 때 쓰려고 만들었다.

용량을 많이 차지한 게 이런 편집 기능에 쓰는 모델들이었다. 게임 한 판 끝내고 녹화본을 열 때 받아도 되니까 설치 파일에서 뺐다.

## 녹화 버튼을 누르기 전에

방송을 준비할 때는 다음에 보여 줄 장면을 마음대로 만질 수 있어야 한다. 일단 방송에는 대기 화면을 띄워 놓고, 그동안 게임을 켜서 크기를 맞추고 마이크도 연결한다. 이걸 한 화면에서 전부 처리하면 창을 고르는 과정까지 그대로 나간다.

그래서 화면을 둘로 나눴다. 왼쪽은 다음 장면을 준비하는 곳이고 오른쪽이 실제 방송에 나가는 화면이다. [게임 창을 추가하고 ‘전환’을 눌러야](https://github.com/gksmfahd78/yogul-studio-releases#첫-녹화-시작하기) 오른쪽에 게임이 뜬다.

녹화만 할 때도 이 순서는 같다. 게임 창이 왼쪽에 보인다고 바로 녹화를 누르면 대기 화면이 고스란히 파일에 들어간다. 내 헤드폰에서 친구 목소리가 들려도 녹화본에 그 소리가 들어갔는지는 별개다. 게임 화면과 함께 녹음할 소리까지 잡아 둬야 나중에 대사로 찾을 게 생긴다.

방송과 녹화를 같이 할 때 기본 설정에서는 영상을 한 번 인코딩해서 송출과 리플레이, 방송 보관, 전체 녹화에 같이 쓴다. 게임 창을 닫아도 송출과 녹화는 계속된다. 이때 닫힌 창의 마지막 프레임이 계속 나가지 않게 했다. 같은 제목의 창이 다시 떠도 자동으로 연결하지 않고 직접 창을 고르게 뒀다.

## 대사가 들리는 곳과 클립을 자를 곳

말소리가 있는 구간을 찾는 일은 Silero VAD에, 거기서 무슨 말을 했는지 받아쓰는 일은 Whisper Small에 맡겼다. 예를 들어 ‘지금 들어가’라는 말이 몇 번 나왔으면 그 부분들부터 재생해 보면 된다.

문제는 대사를 찾았다고 그만큼만 잘라 두면 앞뒤가 영 어색하다는 점이다. ‘지금 들어가’까지 듣고 나서 정작 다 같이 뛰어드는 장면은 잘릴 수 있다.

예를 들어 원본에서 말소리가 12분 8초에 시작해서 12분 12초에 끝났다면, 앞을 3초 남기고 뒤로 5초를 더 붙였을 때 시간은 이렇게 바뀐다.

```text
원본에서 자른 구간    12:05 ───────────── 12:17
원본에서 대사 위치        12:08 ── 12:12
클립에서 대사 위치        00:03 ── 00:07
```

이 12초짜리 클립에서 대사가 나오는 시각은 원본의 대사 시각에서 클립 시작점을 빼면 나온다. 편집하다가 앞부분이 더 필요해서 시작점을 12분 3초로 당기면 대사는 클립의 5초 지점으로 밀린다. 원본에 남겨 둔 대사 시각을 그대로 쓰면 편집점을 옮길 때마다 음성을 다시 인식할 필요가 없다.

## 2.01GB 안에 들어 있는 것

대사 검색용 모델은 둘인데 [첫 버전에 연결한 모델](https://github.com/gksmfahd78/yogul-studio-releases#어떤-기능에-모델이-필요한가요)은 넷이다. 목소리를 따로 분리하는 데 Spleeter를 쓴다. 대사로 찾기 어려운 장면은 구간을 직접 표시한 다음 Qwen3-VL 2B로 화면을 분석할 수 있다. 방송 문구를 만드는 데도 이 모델을 쓴다.

네 모델은 각각 공식 저장소에서 내려받아 사용자 PC에서 실행한다. 방송 문구를 만들 때 따로 OpenAI를 선택한 경우에만 본인 API 키가 필요하다.

‘나중에 받기’를 눌러도 [로그인과 버전 확인](https://github.com/gksmfahd78/yogul-studio-releases#설치와-업데이트)은 거쳐야 한다. 앱을 켤 때와 사용 중에 확인하고, 버전을 확인하지 못했거나 필수 업데이트를 거절하면 앱을 쓸 수 없다. 설치 파일에는 Windows 11 x64용 실행 라이브러리를 포함했다. WebView2가 없는 PC에선 Microsoft 설치 도우미가 열린다.

## v0.0.1 배포 메모

[첫 릴리스](https://api.github.com/repos/gksmfahd78/yogul-studio-releases/releases/tags/v0.0.1)에 올린 파일은 두 개다. 설치 파일 `setup.exe`는 29,964,531바이트, 업데이트에 쓰는 `latest.json`은 470바이트다. 작은 쪽에 버전, 설치 파일 크기, SHA-256 값과 서명이 들어 있다.

배포한 버전 정보가 실제로 올린 설치 파일과 맞는지 확인할 때는 GitHub 쪽에서 주는 값도 쓸 수 있다. 아래 코드는 설치 파일을 받지 않고 릴리스 정보와 `latest.json`만 읽는다.

```python
import json
from urllib.request import urlopen

def read_json(url):
    with urlopen(url, timeout=15) as response:
        return json.load(response)

repo = "gksmfahd78/yogul-studio-releases"
url = f"https://api.github.com/repos/{repo}/releases/tags/v0.0.1"
release = read_json(url)
assets = {item["name"]: item for item in release["assets"]}
info = read_json(assets["latest.json"]["browser_download_url"])
setup = assets["setup.exe"]

assert release["tag_name"] == "v" + info["version"]
assert setup["size"] == info["size"]
assert setup["digest"] == "sha256:" + info["sha256"].lower()
```

v0.0.1은 세 값이 다 맞았다. 여기서 대조한 건 양쪽에 적힌 값이다. 사용자 PC에 내려받은 파일의 SHA-256과 버전 정보의 서명은 업데이트 프로그램에서 따로 확인한다.
