---
title: 음성 검색이 수원시청역을 수원시청녁으로 들었을 때
kind: 개발 노트
description: “수원시청녁까지 가는 길 알려 줘”에서 ‘까지’는 빼고 ‘녁’은 남겼다. 한글 자모를 비교해 역 이름을 제안하고, 사용자가 눌렀을 때만 검색어를 바꿨다.
cover: /assets/diary/road-voice.svg
alt: 음성 파형 아래에 나란히 놓인 두 초성 ㄴ과 ㅇ
repo: ajoupj/OurRoad
project: ourroad
series: 모두의 길 개발 노트
part: 4
subject: Android 음성 검색
tags:
- 모두의 길
- Android
- 음성 인식
- 한글
- 유니코드
- 지하철역
---

“수원시청녁까지 가는 길 알려 줘.” ‘모두의 길’에서 [안드로이드 음성 검색](https://github.com/ajoupj/OurRoad/commit/1bec1d46bf96b1d542561ebc5f2b6388f3361140)을 다듬을 때 쓴 예시다. 이 문장이 인식 결과로 들어오면 우선 ‘수원시청녁’으로 검색한다. ‘수원시청역’은 사용자가 눌러서 다시 검색할 수 있게 따로 띄웠다.

## ‘까지’는 지우고 ‘녁’은 남겨 둔 이유

‘가는 길 알려 줘’는 앱에 하는 부탁이다. 목적지 이름이 어디까지인지 가려내려면 이 부분부터 떼야 한다. 그래야 앞에 붙어 있던 ‘까지’가 맨 끝으로 나와서 [검색어를 정리하는 함수](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/search/place-voice-query.ts#L7-L19)가 한 번 더 잘라 낼 수 있다.

‘녁’을 ‘역’으로 고치는 일은 조금 다르다. 내가 찾던 장소가 지하철역이라고 앱이 먼저 정해 버리면 짐작이 틀렸을 때 원래 말한 곳을 다시 입력해야 한다. 그래서 검색창에 넣을 글자와 제안할 역 이름을 따로 구했다.

## ‘녁’과 ‘역’은 얼마나 비슷할까

두 글자 모두 모음은 ㅕ이고 받침은 ㄱ이다. 초성만 ㄴ과 ㅇ으로 다르다. 이 차이를 코드에서 세려고 [서로 다른 음절을 찾은 뒤](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/search/voice-station-suggestions.ts#L15-L41) 유니코드의 `NFD` 형식으로 분해했다. ‘녁’은 초성·중성·종성 세 자리로 나뉜다.

아래는 비교 함수에서 두 음절의 자모가 몇 자리나 다른지 세는 부분이다.

```ts
const first = a[index]!.normalize('NFD');
const second = b[index]!.normalize('NFD');
const jamoChanges = [0, 1, 2].filter((slot) => first[slot] !== second[slot]);
if (jamoChanges.length !== 1) return false;
```

‘수원시청녁’과 ‘수원시청역’은 여기서 한 자리만 다르다. ‘수원시청력’도 초성만 바뀌었으니 제안할까? 이 경우엔 비교 함수까지 가지 않는다.

## ‘수원녁’도 제안하지 않는다

비교하기 전에 공백을 걷어 내고 한글 네 글자 이상에 ‘역’이나 ‘녁’으로 끝나는지 확인한다. ‘수원시청력’은 끝 글자에서, ‘수원녁’은 길이에서 걸린다. 이미 역 이름이나 별칭과 일치해도 그대로 둔다. 예를 들어 ‘수원 시청’은 공백을 지우면 [수원시청역의 별칭](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/assets/offline/suwon-subway-stations.json#L98-L103)인 ‘수원시청’이다.

남은 검색어는 수원 지역 역 목록에서 길이가 같고 단 한 음절의 자모 한 자리만 다른 역을 찾는다. 후보가 딱 하나여도 앱에 담긴 [다른 노선의 역 이름](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/bus/subway-network.ts#L13-L144)까지 한 번 더 본다. 같은 조건에 맞는 다른 역이 있으면 제안을 접는다.

마지막으로 [검색창을 갱신하는 코드](https://github.com/ajoupj/OurRoad/blob/main/apps/mobile/src/features/search/PlaceVoiceInput.tsx#L74-L123)에도 조건을 하나 뒀다. ‘수원시청역’을 제안한 뒤 사용자가 새 음성 검색을 시작했다면, 앞서 띄웠던 버튼을 뒤늦게 눌러도 새 검색어가 ‘수원시청역’으로 바뀌지 않게 했다.
