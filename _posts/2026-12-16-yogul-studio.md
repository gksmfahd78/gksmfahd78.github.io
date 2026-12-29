---
title: "요굴스튜디오에 대사 검색을 넣었다"
kind: 프로젝트
description: "게임 한 판을 녹화하고 나면 친구가 한 말은 기억나도 그게 몇 분쯤이었는지는 잘 모른다. 이제 그 말을 검색해서 클립을 자를 수 있다."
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

같이 게임한 친구가 무슨 말을 했는지는 기억나는데 그게 몇 분쯤이었는지는 도통 생각이 안 난다. 게임 녹화 앱 [요굴스튜디오](https://github.com/gksmfahd78/yogul-studio-releases/releases/tag/v0.0.1)를 만들면서 편집기에 대사 검색을 넣은 이유다.

예를 들어 “지금 들어가”라고 한 장면을 찾고 싶으면 그대로 입력하면 된다. 한 게임에서 그 말을 여러 번 했어도 일단 그 부분들만 돌려 보면 된다.

## 어디서부터 잘라야 할까

녹화본에서 말소리가 있는 구간을 Silero VAD로 찾고, 그 부분을 Whisper Small로 받아썼다. 이렇게 얻은 시간은 영상에서 그 말을 다시 찾아 듣기엔 딱 맞는다. 클립으로 잘라서 남기려면 얘기가 좀 달라진다. “지금 들어가”에서 끊으면 정작 다 같이 뛰어드는 장면이 빠진다.

가령 12분 8초부터 12분 12초까지 대화한 부분을 찾았다면 앞쪽으로 3초, 뒤쪽으로 5초를 더 남겨서 잘라 본다.

```text
원본에서 자른 구간    12:05 ───────────── 12:17
원본에서 대사 위치        12:08 ── 12:12
클립에서 대사 위치        00:03 ── 00:07
```

이제 친구 목소리는 12초짜리 클립에서 3초쯤에 나온다. 그 전에 무슨 일이 있었는지 조금 더 보여 주고 싶어서 시작점을 12분 3초까지 당기면 같은 말이 5초에 들린다.

편집을 몇 번 하든 원본에서 이 대사가 시작되는 시각은 12분 8초로 고정이다. 거기서 지금 클립의 시작 시각만 빼면 되니까, 앞을 2초 늘리려고 음성 인식을 다시 돌릴 필요가 없다.

## 게임 화면과 친구 목소리를 같이 녹화하려면

이렇게 대사로 찾으려면 녹화할 때부터 친구 목소리를 같이 담아야 한다. 게임 소리는 게임 창에서, 같이 하는 사람들 목소리는 다른 앱에서 들릴 수 있다. 헤드폰으론 둘이 섞여서 잘 들려도 어느 소리를 녹음할지는 따로 지정해야 한다.

화면도 하나 더 확인할 게 있다. 요굴스튜디오에서 [게임 창을 추가하면](https://github.com/gksmfahd78/yogul-studio-releases#첫-녹화-시작하기) 왼쪽에 먼저 뜬다. 이쪽은 방송에 대기 화면을 내보내는 동안 게임 창 크기도 맞추고 마이크도 연결하라고 둔 자리다. 실제로 내보낼 화면은 오른쪽이다. 가운데 ‘전환’을 눌러야 게임이 그쪽으로 넘어간다.

방송 없이 녹화만 할 때도 오른쪽을 녹화한다. 게임은 분명 왼쪽에 잘 보이는데 녹화본을 열어 보니 대기 화면만 들어 있다면 이 ‘전환’을 빠뜨린 경우다.

기본 설정에선 한 번 인코딩한 영상을 송출, 리플레이, 방송 보관, 전체 녹화에 같이 쓴다. 게임 창을 닫아도 방송이나 녹화까지 끝내지는 않는다. 대신 닫힌 창의 마지막 화면이 계속 나가지 않게 했고, 창을 다시 열었을 때도 제목만 같다고 바로 방송에 내보내지 않게 했다. 어떤 창을 쓸지는 직접 다시 고른다.

## 첫 배포 때 설치 파일에서 뺀 2.01GB

첫 버전의 Windows 설치 파일은 30MB 정도다. 그런데 설치를 마치고 처음 로그인하면 모델을 2.01GB 더 받겠냐고 묻는다.

이때 바로 게임을 시작하려면 ‘나중에 받기’를 눌러도 된다. 녹화할 때는 앞에서 얘기한 음성 인식 모델을 쓰지 않는다. 한 판 끝내고 영상을 편집하려고 열었을 때 받아도 되니 설치 파일에서 따로 뺐다.

[첫 버전에 넣은 모델](https://github.com/gksmfahd78/yogul-studio-releases#어떤-기능에-모델이-필요한가요)은 음성 인식에 쓰는 두 개 외에 목소리를 분리하는 Spleeter, 직접 표시한 구간의 화면을 분석하고 방송 문구도 만드는 Qwen3-VL 2B까지 넷이다. 각각 공식 저장소에서 내려받아 사용자 PC에서 실행한다. 방송 문구 생성에 OpenAI를 직접 선택한 경우에만 본인 API 키가 필요하다.

<details markdown="1">
<summary>v0.0.1 설치 조건과 배포 파일 확인 코드</summary>

Windows 11 x64용 실행 라이브러리는 설치 파일에 넣었다. WebView2가 없으면 Microsoft 설치 도우미가 열린다.

모델 다운로드를 미뤄도 [로그인과 버전 확인](https://github.com/gksmfahd78/yogul-studio-releases#설치와-업데이트)은 필요하다. 앱을 켤 때와 사용 중에 확인하며 버전을 확인하지 못하거나 필수 업데이트를 거절하면 앱을 쓸 수 없다.

[첫 릴리스](https://api.github.com/repos/gksmfahd78/yogul-studio-releases/releases/tags/v0.0.1)에 올린 `setup.exe`는 29,964,531바이트, `latest.json`은 470바이트다. `latest.json`에는 버전, 설치 파일 크기, SHA-256 값과 서명이 들어 있다. 설치 파일을 받지 않고 GitHub 릴리스 정보와 대조하는 데 쓴 코드다.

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

v0.0.1의 버전, 크기, SHA-256은 양쪽 기록이 일치했다. 사용자 PC에 내려받은 파일의 SHA-256과 버전 정보의 서명은 업데이트 프로그램에서 따로 확인한다.

</details>
