---
title: "Once Human 거래 채팅에서 후기 작성 버튼이 다시 뜨지 않게 하기"
kind: 개발 노트
description: "거래가 끝난 뒤에도 채팅창은 3초마다 갱신된다. 메메틱 기록장에서 후기 조회 두 건의 응답 순서가 뒤바뀌는 경우를 따로 처리했다."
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

[Once Human 메메틱 기록장](https://gksmfahd78.github.io/posts/memetic-ocr/)에는 거래 채팅이 있다. 거래가 끝나면 입력칸 바로 위에 [‘후기 작성하기’ 버튼](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L507-L519)이 뜬다. 상대방이 후기를 먼저 썼어도 내가 안 썼으면 그대로 둔다. 내가 쓴 기록이 있으면 그때부터는 다시 띄울 일이 없다.

그래서 후기 작성 여부를 저장할 때는 값을 한쪽 방향으로만 바꾸게 했다.

```jsx
setHasReviewed(prev => {
  if (prev) return true;
  return reviewed;
});
```

`reviewed`는 서버가 방금 알려 준 값이고 `prev`는 지금까지 화면에 반영한 값이다. 이미 후기를 썼다고 표시한 뒤에는 서버가 `false`를 보내도 무시한다. 나중에 온 응답이 더 오래된 조회 결과일 수 있어서다.

## 후기 조회가 두 번 나가는 곳

처음부터 거래가 끝난 채팅방을 열 때도 있고, 대화하는 도중에 거래를 마칠 때도 있다. 두 경우에 다 버튼이 필요하다 보니 조회하는 곳이 둘이 됐다.

[채팅창을 열면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L273-L290) 일단 메시지부터 가져온다. 이미 완료된 거래라면 후기 조회도 같이 보낸다. 이후에는 3초마다 메시지를 새로 받는데, 응답에 거래 상태가 딸려 올 수 있다. 이때도 [거래가 끝났고 아직 내 후기를 확인하지 못한 상태](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L78-L98)라면 한 번 더 조회한다. 그사이에 오간 대화가 없어도 마찬가지다.

같은 계정으로 열어 둔 창이 두 개고, 왼쪽에서 첫 조회를 기다리는 사이 오른쪽에서 후기를 썼다고 하자. 아래 시각은 두 응답의 순서를 바꿔 보려고 정한 예시다.

| 시각 | 왼쪽 채팅창 | 오른쪽 채팅창 |
| --- | --- | --- |
| 0초 | 조회 A. 서버가 조회한 시점에는 내 후기가 없다. | |
| 1초 | | 후기 등록 |
| 3초 | 메시지를 갱신하면서 다시 조회한다(B). | |
| 3.2초 | B 도착. 후기가 있어 버튼을 숨긴다. | |
| 4초 | A 도착. 아직 후기가 없을 때의 응답이다. | |

[서버가 찾는 건 해당 거래에서 내가 쓴 후기](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/server/routes/reviews.js#L246-L257)다. 0초에 조회하면 없고 3초에 조회하면 있다. 둘 다 맞는 답인데 `setHasReviewed(reviewed)`로 매번 덮어쓰면 왼쪽 창에서는 버튼이 사라졌다가 0.8초 만에 다시 나타난다.

<div class="reading-demo" data-lab="reviews"></div>

B가 도착하면 `reviewCheckDoneRef.current`를 켜 둔다. 6초째에 메시지를 받을 때는 이 표시를 보고 후기 조회를 건너뛴다. 다만 다음 조회를 생략해도 이미 보낸 A의 응답은 돌아온다. 그래서 [화면에 값을 반영하는 쪽](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/components/ChatBox.jsx#L56-L76)에서도 직전 상태를 확인했다. 위 코드의 `if (prev)`가 그 부분이다.

## 대화방을 바꾸면

여기까지는 줄곧 같은 거래를 보고 있을 때 얘기다. [채팅 목록에서 다른 대화를 고르면](https://github.com/gksmfahd78/oncehuman-memeticnote/blob/main/client/src/pages/Chats.jsx#L223-L240) `ChatBox`에 넘어오는 거래 번호가 바뀐다. 앞에서 쓴 후기 때문에 새로 연 거래의 버튼까지 숨겨지면 안 된다.

아직 확인해야 할 건 거래 17에서 후기를 쓰고 18로 넘어가자마자 17의 ‘작성 완료’가 도착하는 경우다. 18을 열 때 두 값을 초기화해도 그 직후에 17의 응답이 들어오면 다시 참이 될 수 있다.

수정안은 후기를 조회할 때 거래 번호와 작성자 번호를 같이 저장해 두는 것이다. 둘 중 하나라도 바뀌었다면 상태를 초기화하고, 응답을 반영할 때도 두 번호가 일치하는지 확인하는 식이다. 이 경우를 테스트하려면 18의 ‘미작성’을 먼저 보내고, 17의 ‘작성 완료’를 맨 나중에 보내면 된다. 그래도 18에는 후기 버튼이 남아 있어야 한다.
