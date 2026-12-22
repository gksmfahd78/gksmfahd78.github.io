---
title: Once Human 거래 채팅에서 뒤늦게 도착한 응답을 처리한 방법
kind: 개발 노트
description: 후기를 쓰고 닫은 안내가 다시 뜨지 않도록, 같은 거래에서 이미 확인한 결과를 기억하게 했습니다. 채팅 메시지는 그 뒤에도 3초마다 불러옵니다.
cover: /assets/diary/memetics.webp
alt: 숲속 책상 위의 그림 노트를 돋보기로 살피는 고양이
repo: gksmfahd78/oncehuman-memeticnote
tags:
- React
- 비동기
- 채팅
- Once Human
date: 2026-12-21 16:52:48 +0900
series: 직접 해 보는 코드 실험
---

[Once Human 메메틱 기록장](https://gksmfahd78.github.io/posts/memetic-ocr/)에 거래 채팅을 만들면서 제가 정한 규칙이 하나 있습니다. **내가 이 거래에 후기를 썼다는 답을 한 번이라도 받았다면, 나중에 ‘아직 안 썼다’는 답이 와도 작성 안내를 다시 띄우지 않는다.** 서버에 먼저 물어본 내용이 가장 늦게 도착할 수도 있어서입니다.

## 다른 창에서 후기를 쓰는 사이

거래가 끝나면 메시지 입력칸 위에 [후기를 남기는 안내](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L507-L519)가 나타납니다. 거래 상대가 이미 후기를 썼어도 내 차례는 남아 있죠. 그래서 [서버에서 후기를 찾을 때](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/reviews.js#L246-L257) 거래 번호와 작성자 번호를 함께 씁니다.

같은 계정으로 두 창을 열어 둔 경우를 예로 들어 볼게요. 왼쪽에는 거래가 끝난 채팅을 띄워 두고, 오른쪽에서 그 거래의 후기를 씁니다. 왼쪽에서 보낸 첫 번째 요청에 대한 답이 4초 걸려 도착한다고 가정하겠습니다.

| 경과 시간 | 두 창에서 일어난 일 |
| --- | --- |
| 0초 | 후기 조회 A를 보냅니다. 서버가 조회한 시점에는 아직 후기가 없습니다. |
| 1초 | 오른쪽 창에서 후기를 등록합니다. |
| 3초 | 왼쪽 창이 메시지를 갱신하면서 후기 조회 B를 보냅니다. |
| 3.2초 | B의 답이 먼저 옵니다. 후기가 있어서 작성 안내를 숨깁니다. |
| 4초 | A의 답이 옵니다. 후기를 쓰기 전에 조회한 결과가 이제 도착했습니다. |

마지막에 도착한 대로 화면을 바꿨다면 사라진 안내가 0.8초 만에 다시 떴을 겁니다. 서버는 두 번 모두 조회 시점에 맞는 답을 돌려줬습니다. 그래서 채팅창에서 응답을 받는 순서만으로는 어느 쪽이 최신인지 알 수 없었어요.

## 후기를 한 번 썼는데 조회는 왜 두 번 나갔을까

제가 채팅창에서 3초마다 불러오도록 한 건 메시지입니다. [처음 채팅을 열 때](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L273-L290) 메시지를 가져오고, 처음부터 완료된 거래라면 내 후기가 있는지도 따로 조회합니다. 앞의 예에서 A가 이때 나갑니다.

이후 3초마다 메시지를 불러올 때는 함께 넘어오는 거래 상태를 봅니다. [거래는 끝났는데 내 후기가 있다는 답을 아직 못 받았다면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L78-L98) 메시지를 불러온 김에 후기 여부도 다시 묻습니다. 새로 온 대화가 한 줄도 없어도 이 조건은 성립합니다.

3초가 지났을 때 왼쪽 창은 오른쪽에서 글을 썼다는 사실을 아직 모릅니다. 첫 조회 A도 돌아오지 않았습니다. 그래서 B가 나갑니다. 이때부터는 두 요청 중 어느 쪽이 먼저 끝나도 화면이 맞아야 합니다.

## 이미 보낸 A와 6초에 보낼 요청은 따로 처리했습니다

[두 응답을 받는 곳](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L56-L76)에서는 React의 상태 변경 함수에 새 값만 건네는 대신, 바로 전 값 `prev`를 읽는 함수를 넘겼습니다. `reviewed`가 방금 도착한 답입니다.

```jsx
setHasReviewed(prev => {
  if (prev) return true;
  return reviewed;
});
```

B가 도착한 3.2초에는 `reviewed`가 참이라 안내를 숨깁니다. 4초에 A가 도착했을 때는 `prev`가 이미 참입니다. 첫 줄에서 곧장 참을 반환하니 A에 담긴 미작성 상태가 화면을 바꾸지 못합니다.

아래에서 A와 B의 도착 순서를 바꿔 보면, 두 방식의 차이는 B가 먼저 올 때만 드러납니다.

<div class="reading-demo" data-lab="reviews"></div>

이제 6초입니다. 채팅창은 메시지를 다시 불러옵니다. 이때 또 후기를 조회하지 않도록, 저는 B에서 작성 완료를 확인했을 때 `reviewCheckDoneRef.current`에도 참을 기록했습니다. 메시지를 받아 온 뒤 이 표시가 있으면 후기 조회를 건너뜁니다.

이 표시를 남길 때 A는 이미 서버로 떠난 뒤였습니다. 그래서 다음 요청을 막는 표시와 별개로, 앞서 보낸 A가 돌아왔을 때는 `hasReviewed`에 기억해 둔 값이 필요했습니다.

## 거래 17의 후기를 거래 18까지 기억하면 안 됩니다

한 번 참이 되면 그대로 두는 규칙은 같은 사람이 같은 거래를 보고 있을 때만 맞습니다. [채팅 목록](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/Chats.jsx#L223-L240)에서 다른 대화를 누르면 `ChatBox`에 전달하는 거래 번호도 바뀝니다.

여기서 한 가지 더 검증할 상황이 있습니다. 거래 17에서 후기를 쓴 뒤 바로 거래 18을 열었는데, 17의 ‘작성 완료’ 응답이 그제야 도착하는 경우입니다. 18에 아직 후기를 쓰지 않았다면 입력칸 위에 안내가 남아 있어야 합니다.

이 경우까지 처리하려면 거래나 작성자가 바뀌는 시점에 두 값을 초기화하고, 응답을 받을 때도 요청을 보낸 거래와 작성자가 지금 화면과 일치하는지 확인해야 합니다. 값만 비워 두면 17에서 뒤늦게 온 답이 18의 첫 번째 답으로 들어올 수 있기 때문입니다.
